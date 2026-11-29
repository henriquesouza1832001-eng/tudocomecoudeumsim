import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sharedWeddingSlug, withSharePreview } from '../src/server/share-preview.js'

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const photo = '123e4567-e89b-42d3-a456-426614174000'
const wedding = { slug: 'ana-e-caio', partner_one_name: 'Ana "<3"', partner_two_name: 'Caio', event_date: '2027-07-24', event_time: '15:30', published_site_config_json: JSON.stringify({ coverPhotoId: photo }) }
const env = (result) => ({ DB: { prepare: () => ({ bind: () => ({ first: async () => result }) }) } })
const html = () => new Response(page, { headers: { 'Content-Type': 'text/html; charset=utf-8', ETag: 'x' } })

test('share preview finds the wedding on its own address, public page and guest link only', () => {
  const slug = (address) => sharedWeddingSlug(new URL(address), 'meualtar.date')
  assert.equal(slug('https://ana-e-caio.meualtar.date/'), 'ana-e-caio')
  assert.equal(slug('https://meualtar.date/casamento/ana-e-caio'), 'ana-e-caio')
  assert.equal(slug('https://meualtar.date/convidado?casamento=ana-e-caio'), 'ana-e-caio')
  assert.equal(slug('https://meualtar.date/painel?casamento=ana-e-caio'), null)
  assert.equal(slug('https://meualtar.date/'), null)
})

test('published wedding replaces the generic preview with names, date and cover photo', async () => {
  const response = await withSharePreview(new Request('https://ana-e-caio.meualtar.date/'), env(wedding), html())
  const result = await response.text()
  assert.match(result, /<title>Ana &quot;&lt;3&quot; &amp; Caio \| Convite de casamento<\/title>/)
  assert.match(result, /og:description" content="24 de julho de 2027 às 15:30\./)
  assert.ok(result.includes(`og:image" content="https://ana-e-caio.meualtar.date/api/public/weddings/ana-e-caio/media/${photo}"`))
  assert.equal(result.match(/<title>/g).length, 1)
  assert.equal(result.match(/property="og:title"/g).length, 1)
  assert.doesNotMatch(result, /__PRODUCT_/)
  assert.equal(response.headers.get('ETag'), null)
})

test('unpublished wedding and database failure keep the original page', async () => {
  const request = new Request('https://meualtar.date/casamento/ana-e-caio')
  assert.equal(await (await withSharePreview(request, env(null), html())).text(), page)
  const broken = { DB: { prepare: () => { throw new Error('indisponível') } } }
  const original = console.error
  console.error = () => {}
  try {
    assert.equal(await (await withSharePreview(request, broken, html())).text(), page)
  } finally {
    console.error = original
  }
})
