import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { onRequest } from '../functions/api/[[route]].js'

const origin = 'https://meualtar.date'
const eventId = '123e4567-e89b-42d3-a456-426614174000'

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
  sqlite.prepare("INSERT INTO accounts (id,email,password_hash,status,email_verified_at) VALUES ('couple','couple@example.test','test-only','active',CURRENT_TIMESTAMP)").run()
  sqlite.prepare('INSERT INTO auth_sessions (id,account_id,token_hash,expires_at) VALUES (?,?,?,?)').run('couple', 'couple', createHash('sha256').update('couple-session').digest('base64url'), new Date(Date.now() + 3600000).toISOString())
  sqlite.prepare("INSERT INTO weddings (id,slug,owner_account_id,status,partner_one_name,partner_two_name) VALUES ('wedding-1','casal','couple','active','Ana','Caio')").run()
  sqlite.prepare("INSERT INTO wedding_memberships (id,wedding_id,account_id,role) VALUES ('couple','wedding-1','couple','couple_admin')").run()
  sqlite.prepare("INSERT INTO events (id,wedding_id,name,event_type) VALUES (?,'wedding-1','Casamento','other')").run(eventId)
  return { DB, sqlite }
}

test('team link stays usable by several people until the couple turns it off, and guest links stay the same', async (context) => {
  const { DB, sqlite } = database()
  context.after(() => sqlite.close())
  const env = { DB, GUEST_CREDENTIALS_ENCRYPTION_KEY: 'local-test-only-credential-encryption-key', TURNSTILE_SECRET_KEY: 'local-test-only' }
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => Response.json({ success: true, action: 'account', hostname: 'meualtar.date' })
  context.after(() => { globalThis.fetch = originalFetch })

  async function call(path, { method = 'GET', body, cookie } = {}) {
    const response = await onRequest({ request: new Request(`${origin}${path}`, { method, headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }), env })
    const result = await response.json()
    assert.notEqual(response.status, 500, `${method} ${path}: ${JSON.stringify(result)}`)
    return { status: response.status, result, cookie: response.headers.get('Set-Cookie') || '' }
  }
  const couple = '__Host-wedding-session=couple-session'
  const base = '/api/couple/weddings/wedding-1'

  const created = await call(`${base}/members/team-invitations`, { method: 'POST', cookie: couple, body: { name: 'Portaria', email: 'portaria@example.test', profession: 'seguranca', eventIds: [eventId] } })
  assert.equal(created.status, 201)
  assert.ok(Date.parse(created.result.expiresAt) > Date.now() + 2 * 365 * 24 * 60 * 60 * 1000)
  const token = created.result.invitationUrl.split('#aceitar-equipe/')[1]
  sqlite.prepare("UPDATE auth_challenges SET expires_at = '2000-01-01T00:00:00.000Z' WHERE membership_id = ?").run(created.result.id)

  const before = await call('/api/auth/team-invitation-preview', { method: 'POST', body: { token } })
  assert.equal(before.status, 200)
  assert.equal(before.result.activated, false)
  const accepted = await call('/api/auth/accept-team-invitation', { method: 'POST', body: { token, password: 'senha-da-portaria-2027' } })
  assert.equal(accepted.status, 200)
  assert.match(accepted.cookie, /Max-Age=2592000/)

  const again = await call('/api/auth/team-invitation-preview', { method: 'POST', body: { token } })
  assert.equal(again.status, 200)
  assert.equal(again.result.activated, true)
  assert.equal((await call('/api/auth/accept-team-invitation', { method: 'POST', body: { token, password: 'outra-senha-qualquer-1' } })).status, 400)

  const login = () => call('/api/auth/login', { method: 'POST', body: { email: 'portaria@example.test', password: 'senha-da-portaria-2027', turnstileToken: 'ok' } })
  const first = await login()
  const second = await login()
  assert.equal(first.status, 200)
  assert.equal(second.status, 200)
  assert.match(second.cookie, /Max-Age=2592000/)
  const firstCookie = first.cookie.split(';')[0]
  const secondCookie = second.cookie.split(';')[0]
  assert.notEqual(firstCookie, secondCookie)
  for (const cookie of [firstCookie, secondCookie]) assert.equal((await call(`/api/staff/events/${eventId}/guests`, { cookie })).status, 200)

  const guest = await call(`${base}/guests`, { method: 'POST', cookie: couple, body: { name: 'Marina', partySize: 1, guestType: 'guest', groupId: null } })
  const guestId = guest.result.guest.id
  const link = await call(`${base}/guests/${guestId}/invitation-token`, { method: 'POST', cookie: couple, body: {} })
  assert.equal(link.result.accessUrl, guest.result.accessUrl)
  assert.equal(link.result.renewed, false)
  assert.equal((await call(`${base}/guests/${guestId}/invitation-token`, { method: 'POST', cookie: couple, body: {} })).result.accessUrl, guest.result.accessUrl)
  const renewed = await call(`${base}/guests/${guestId}/invitation-token`, { method: 'POST', cookie: couple, body: { renew: true } })
  assert.notEqual(renewed.result.accessUrl, guest.result.accessUrl)
  assert.equal(renewed.result.renewed, true)

  assert.equal((await call(`${base}/rsvps`, { method: 'POST', cookie: couple, body: { guestId, eventId, status: 'confirmed', partySize: 1 } })).status, 201)
  let summary = await call(`${base}/attendance-summary`, { cookie: couple })
  assert.deepEqual(summary.result.events[0], { id: eventId, name: 'Casamento', confirmed: 1, arrived: 0, extras: 0 })
  assert.equal((await call(`/api/staff/events/${eventId}/checkins`, { method: 'POST', cookie: firstCookie, body: { guestId } })).status, 201)
  assert.equal((await call(`/api/staff/events/${eventId}/checkins`, { method: 'POST', cookie: secondCookie, body: { guestId } })).status, 409)
  assert.equal((await call(`/api/staff/events/${eventId}/checkins`, { method: 'POST', cookie: secondCookie, body: { name: 'Visitante', partySize: 2 } })).status, 201)
  summary = await call(`${base}/attendance-summary`, { cookie: couple })
  assert.equal(summary.result.events[0].arrived, 1)
  assert.equal(summary.result.events[0].extras, 2)
  assert.equal(summary.result.events[0].guests, undefined)
  const sheet = (await call(`${base}/attendance-summary?names=1`, { cookie: couple })).result.events[0]
  assert.deepEqual(sheet.guests.map((entry) => [entry.name, Boolean(entry.checked_in_at)]), [['Marina', true]])
  assert.deepEqual(sheet.walkIns.map((entry) => [entry.name, entry.party_size]), [['Visitante', 2]])
  assert.equal((await call(`${base}/attendance-summary`, { cookie: firstCookie })).status, 404)

  assert.equal((await call(`${base}/members/${created.result.id}`, { method: 'PATCH', cookie: couple, body: { status: 'revoked' } })).status, 200)
  assert.equal((await call('/api/auth/team-invitation-preview', { method: 'POST', body: { token } })).status, 404)
  for (const cookie of [firstCookie, secondCookie]) assert.notEqual((await call(`/api/staff/events/${eventId}/guests`, { cookie })).status, 200)
})

test('ceremonialist access shows the attendance summary and cannot register entries', async (context) => {
  const { DB, sqlite } = database()
  context.after(() => sqlite.close())
  const env = { DB, GUEST_CREDENTIALS_ENCRYPTION_KEY: 'local-test-only-credential-encryption-key' }
  sqlite.prepare("UPDATE weddings SET event_date = '2027-10-16' WHERE id = 'wedding-1'").run()

  async function call(path, { method = 'GET', body, cookie } = {}) {
    const response = await onRequest({ request: new Request(`${origin}${path}`, { method, headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }), env })
    return { status: response.status, result: await response.json(), cookie: (response.headers.get('Set-Cookie') || '').split(';')[0] }
  }
  const couple = '__Host-wedding-session=couple-session'
  const base = '/api/couple/weddings/wedding-1'
  const created = await call(`${base}/members/team-invitations`, { method: 'POST', cookie: couple, body: { name: 'Cerimonial', email: 'cerimonial@example.test', profession: 'cerimonialista', eventIds: [eventId] } })
  const accepted = await call('/api/auth/accept-team-invitation', { method: 'POST', body: { token: created.result.invitationUrl.split('#aceitar-equipe/')[1], password: 'senha-do-cerimonial-2027' } })
  assert.equal(accepted.status, 200)
  const cookie = accepted.cookie

  const guest = await call(`${base}/guests`, { method: 'POST', cookie: couple, body: { name: 'Marina', email: 'marina@example.test', partySize: 1, guestType: 'guest', groupId: null } })
  await call(`${base}/rsvps`, { method: 'POST', cookie: couple, body: { guestId: guest.result.guest.id, eventId, status: 'confirmed', partySize: 1 } })

  const events = await call('/api/staff/events', { cookie })
  assert.equal(events.result.events[0].profession, 'cerimonialista')
  assert.equal(events.result.events[0].wedding_date, '2027-10-16')
  const roster = await call(`/api/staff/events/${eventId}/guests`, { cookie })
  assert.deepEqual(roster.result.guests, [{ id: guest.result.guest.id, name: 'Marina', checked_in_at: null, party_size: 1 }])

  const blocked = [
    ['scan', 'POST', { token: 'a'.repeat(43) }],
    ['checkins', 'POST', { guestId: guest.result.guest.id }],
    ['offline-roster', 'GET'],
    ['checkins/sync', 'POST', { entries: [] }],
  ]
  for (const [path, method, body] of blocked) assert.equal((await call(`/api/staff/events/${eventId}/${path}`, { method, body, cookie })).status, 404, path)
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS total FROM check_ins').get().total, 0)
})
