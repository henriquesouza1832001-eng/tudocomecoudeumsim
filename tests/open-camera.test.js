import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { onRequest } from '../functions/api/[[route]].js'

const origin = 'https://meualtar.date'
const jpeg = new Uint8Array([255, 216, 255, 224, 0, 16, 74, 70])

function database() {
  const sqlite = new DatabaseSync(':memory:')
  const directory = new URL('../migrations/', import.meta.url)
  for (const name of readdirSync(directory).filter((file) => file.endsWith('.sql')).sort()) sqlite.exec(readFileSync(new URL(name, directory), 'utf8'))
  const DB = {
    prepare(sql) {
      const statement = sqlite.prepare(sql)
      let args = []
      return {
        bind(...values) { args = values; return this },
        async first() { return statement.get(...args) ?? null },
        async all() { return { results: statement.all(...args), success: true } },
        async run() { const result = statement.run(...args); return { success: true, meta: { changes: Number(result.changes) } } },
      }
    },
    async batch(statements) {
      const results = []
      for (const statement of statements) results.push(await statement.run())
      return results
    },
  }
  for (const [account, wedding] of [['couple', 'wedding-1'], ['other', 'wedding-2']]) {
    sqlite.prepare("INSERT INTO accounts (id,email,password_hash,status,email_verified_at) VALUES (?,?,?,'active',CURRENT_TIMESTAMP)").run(account, `${account}@example.test`, 'test-only')
    sqlite.prepare('INSERT INTO auth_sessions (id,account_id,token_hash,expires_at) VALUES (?,?,?,?)').run(account, account, createHash('sha256').update(`${account}-session`).digest('base64url'), new Date(Date.now() + 3600000).toISOString())
    sqlite.prepare("INSERT INTO weddings (id,slug,owner_account_id,status,partner_one_name,partner_two_name) VALUES (?,?,?,'active','Ana','Caio')").run(wedding, `${account}-wedding`, account)
    sqlite.prepare("INSERT INTO wedding_memberships (id,wedding_id,account_id,role) VALUES (?,?,?,'couple_admin')").run(account, wedding, account)
  }
  return { DB, sqlite }
}

function storage() {
  const objects = new Map()
  return {
    objects,
    async put(key, value) { objects.set(key, value) },
    async get(key) { return objects.has(key) ? { body: objects.get(key) } : null },
    async delete(key) { objects.delete(key) },
  }
}

test('printed QR code lets a guest send photos to the private album within the couple limit', async (context) => {
  const { DB, sqlite } = database()
  const bucket = storage()
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => Response.json({ success: true, action: 'camera', hostname: 'meualtar.date' })
  context.after(() => { globalThis.fetch = originalFetch; sqlite.close() })
  const env = { DB, GUEST_PHOTOS: bucket, TURNSTILE_SECRET_KEY: 'local-test-only', GUEST_CREDENTIALS_ENCRYPTION_KEY: 'local-test-only-credential-encryption-key' }

  async function call(path, { method = 'GET', body, form, account, token } = {}) {
    const response = await onRequest({ request: new Request(`${origin}${path}`, { method, headers: { Origin: origin, ...(account ? { Cookie: `__Host-wedding-session=${account}-session` } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: form || (body ? JSON.stringify(body) : undefined) }), env })
    const type = response.headers.get('Content-Type') || ''
    return { status: response.status, result: type.includes('json') ? await response.json() : null }
  }
  const upload = (session, bytes = jpeg) => {
    const form = new FormData()
    form.set('photo', new File([bytes], 'momento.jpg', { type: 'image/jpeg' }))
    return call('/api/public/camera/photos', { method: 'POST', form, token: session })
  }
  const base = '/api/couple/weddings/wedding-1'

  assert.equal((await call(`${base}/camera-link`, { account: 'other' })).status, 404)
  assert.equal((await call(`${base}/camera-link`, { method: 'POST', body: {}, account: 'other' })).status, 404)
  const created = await call(`${base}/camera-link`, { method: 'POST', body: {}, account: 'couple' })
  assert.equal(created.status, 201)
  const key = created.result.token
  assert.equal((await call(`${base}/camera-link`, { account: 'couple' })).result.token, key)
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS total FROM open_camera_links WHERE token_hash = ? OR token_ciphertext = ?').get(key, key).total, 0)

  assert.equal((await call('/api/public/camera/open', { method: 'POST', body: { key } })).status, 404)
  const config = { theme: 'garden', paletteIndex: 0, coverLayout: 'full', enabledSections: [], animationPreset: 'Elegante', fontPair: 'Clássico editorial', language: 'pt-BR', guestCamera: { enabled: true, photoLimit: 2 } }
  sqlite.prepare('UPDATE weddings SET published_site_config_json = ?, site_published_at = CURRENT_TIMESTAMP WHERE id = ?').run(JSON.stringify(config), 'wedding-1')

  assert.equal((await call('/api/public/camera/open', { method: 'POST', body: { key: 'x'.repeat(32) } })).status, 404)
  assert.equal((await call('/api/public/camera/open', { method: 'POST', body: { key } })).result.remaining, 2)
  assert.equal((await call('/api/public/camera/session', { method: 'POST', body: { key, accepted: false, turnstileToken: 'ok' } })).status, 400)
  assert.equal((await call('/api/public/camera/session', { method: 'POST', body: { key, accepted: true } })).status, 403)
  const session = (await call('/api/public/camera/session', { method: 'POST', body: { key, name: 'Marina', accepted: true, turnstileToken: 'ok' } })).result.session
  assert.ok(session)

  assert.equal((await upload('invalid-session')).status, 401)
  assert.equal((await upload(session, new Uint8Array([1, 2, 3, 4]))).status, 400)
  assert.equal((await upload(session)).status, 201)
  assert.equal((await upload(session)).status, 201)
  assert.equal((await upload(session)).status, 409)
  assert.equal(bucket.objects.size, 2)

  const album = await call(`${base}/photos`, { account: 'couple' })
  assert.equal(album.result.photos.length, 2)
  assert.equal(album.result.photos[0].guest_name, 'Marina')
  assert.equal((await call('/api/couple/weddings/wedding-2/photos', { account: 'other' })).result.photos.length, 0)
  const photoId = album.result.photos[0].id
  assert.equal((await call(`${base}/photos/${photoId}`, { method: 'DELETE', account: 'other' })).status, 404)
  assert.equal((await call(`${base}/photos/${photoId}`, { method: 'DELETE', account: 'couple' })).status, 200)
  assert.equal(bucket.objects.size, 1)

  const renewed = await call(`${base}/camera-link`, { method: 'POST', body: {}, account: 'couple' })
  assert.notEqual(renewed.result.token, key)
  assert.equal((await call('/api/public/camera/open', { method: 'POST', body: { key } })).status, 404)
  assert.equal((await upload(session)).status, 401)
  assert.equal((await call(`${base}/photos`, { account: 'couple' })).result.photos.length, 1)
})
