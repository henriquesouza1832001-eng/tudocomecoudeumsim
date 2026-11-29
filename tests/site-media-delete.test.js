import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { onRequest } from '../functions/api/[[route]].js'

const origin = 'https://meualtar.date'
const photo = '123e4567-e89b-42d3-a456-426614174000'
const other = '223e4567-e89b-42d3-a456-426614174000'

test('a photo in use is removed from draft and published invitation only after confirmation', async (context) => {
  const sqlite = new DatabaseSync(':memory:')
  context.after(() => sqlite.close())
  const directory = new URL('../migrations/', import.meta.url)
  for (const name of readdirSync(directory).filter((file) => file.endsWith('.sql')).sort()) sqlite.exec(readFileSync(new URL(name, directory), 'utf8'))
  const DB = { prepare(sql) { const statement = sqlite.prepare(sql); let args = []; return { bind(...values) { args = values; return this }, async first() { return statement.get(...args) ?? null }, async all() { return { results: statement.all(...args) } }, async run() { return { success: true, meta: { changes: Number(statement.run(...args).changes) } } } } }, async batch(statements) { const results = []; for (const statement of statements) results.push(await statement.run()); return results } }
  const base = { theme: 'garden', paletteIndex: 0, coverLayout: 'full', enabledSections: ['Galeria de fotos'], animationPreset: 'Elegante', fontPair: 'Clássico editorial', language: 'pt-BR' }
  const published = { ...base, coverPhotoId: photo, siteGallery: [photo, other], siteCarouselEnabled: true, siteCarouselPhotos: [photo], imageAltTexts: { [photo]: { 'pt-BR': 'Casal' } } }
  const draft = { ...published, coverMessage: 'rascunho', textSize: 110 }
  sqlite.prepare("INSERT INTO accounts (id,email,password_hash,status,email_verified_at) VALUES ('couple','couple@example.test','test-only','active',CURRENT_TIMESTAMP)").run()
  sqlite.prepare('INSERT INTO auth_sessions (id,account_id,token_hash,expires_at) VALUES (?,?,?,?)').run('couple', 'couple', createHash('sha256').update('couple-session').digest('base64url'), new Date(Date.now() + 3600000).toISOString())
  sqlite.prepare("INSERT INTO weddings (id,slug,owner_account_id,status,partner_one_name,partner_two_name,site_config_json,published_site_config_json,site_published_at) VALUES ('wedding-1','casal','couple','active','Ana','Caio',?,?,CURRENT_TIMESTAMP)").run(JSON.stringify(draft), JSON.stringify(published))
  sqlite.prepare("INSERT INTO wedding_memberships (id,wedding_id,account_id,role) VALUES ('couple','wedding-1','couple','couple_admin')").run()
  const objects = new Map([[`wedding-1/site/${photo}.webp`, { customMetadata: { weddingId: 'wedding-1' } }]])
  const env = { DB, GUEST_PHOTOS: { async get(key) { return objects.get(key) || null }, async delete(key) { objects.delete(key) } } }
  const remove = (query) => onRequest({ request: new Request(`${origin}/api/couple/weddings/wedding-1/site-media/${photo}${query}`, { method: 'DELETE', headers: { Origin: origin, Cookie: '__Host-wedding-session=couple-session' } }), env })
  const stored = () => sqlite.prepare('SELECT site_config_json AS draft, published_site_config_json AS published FROM weddings').get()

  assert.equal((await remove('')).status, 409)
  assert.equal(objects.size, 1)
  assert.equal(JSON.parse(stored().published).coverPhotoId, photo)

  assert.equal((await remove('?remove=1')).status, 200)
  assert.equal(objects.size, 0)
  for (const value of Object.values(stored())) {
    assert.ok(!value.includes(photo))
    const config = JSON.parse(value)
    assert.deepEqual(config.siteGallery, [other])
    assert.equal(config.siteCarouselEnabled, false)
  }
  assert.equal(JSON.parse(stored().published).coverMessage, undefined)
  const page = await onRequest({ request: new Request(`${origin}/api/public/weddings/casal`), env })
  assert.equal(page.status, 200)
  assert.deepEqual((await page.json()).siteConfig.siteGallery, [other])
})
