import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { onRequest } from '../functions/api/[[route]].js'

const origin = 'https://meualtar.date'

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
  return { DB, sqlite }
}

test('entry pass shows confirmation, accepts only the right token and reflects the check-in', async (context) => {
  const { DB, sqlite } = database()
  context.after(() => sqlite.close())
  const token = 'a'.repeat(43)
  const hash = createHash('sha256').update(token).digest('base64url')
  sqlite.prepare("INSERT INTO accounts (id,email,password_hash,status,email_verified_at) VALUES ('couple','couple@example.test','test-only','active',CURRENT_TIMESTAMP)").run()
  sqlite.prepare("INSERT INTO accounts (id,email,password_hash,status,email_verified_at) VALUES ('entry','entry@example.test','test-only','active',CURRENT_TIMESTAMP)").run()
  const events = [{ id: 'event-1', name: 'Casamento', starts_at: '2027-07-24T18:30:00.000Z', venue_name: 'Colonial', group_ids: [] }]
  sqlite.prepare("INSERT INTO weddings (id,slug,owner_account_id,status,partner_one_name,partner_two_name,published_partner_one_name,published_partner_two_name,published_events_json,site_published_at) VALUES ('wedding-1','casal','couple','active','Ana','Caio','Ana','Caio',?,CURRENT_TIMESTAMP)").run(JSON.stringify(events))
  sqlite.prepare("INSERT INTO events (id,wedding_id,name,event_type) VALUES ('event-1','wedding-1','Casamento','other')").run()
  sqlite.prepare("INSERT INTO guests (id,wedding_id,name,access_token_hash,party_size,rsvp_status) VALUES ('guest-1','wedding-1','Marina',?,1,'pending')").run(hash)

  async function call(value) {
    const response = await onRequest({ request: new Request(`${origin}/api/invitation/pass`, { headers: value ? { Authorization: `Bearer ${value}` } : {} }), env: { DB } })
    return { status: response.status, result: await response.json() }
  }

  assert.equal((await call()).status, 401)
  assert.equal((await call('b'.repeat(43))).status, 401)
  const pending = await call(token)
  assert.equal(pending.status, 200)
  assert.equal(pending.result.name, 'Marina')
  assert.equal(pending.result.couple, 'Ana e Caio')
  assert.equal(pending.result.events[0].status, 'pending')
  assert.equal(JSON.stringify(pending.result).includes('@'), false)

  sqlite.prepare("INSERT INTO guest_rsvps (id,wedding_id,event_id,guest_id,status,party_size) VALUES ('rsvp-1','wedding-1','event-1','guest-1','confirmed',1)").run()
  assert.equal((await call(token)).result.events[0].status, 'confirmed')
  assert.equal((await call(token)).result.events[0].checkedInAt, null)

  sqlite.prepare("INSERT INTO check_ins (id,wedding_id,event_id,guest_id,checked_in_by) VALUES ('check-1','wedding-1','event-1','guest-1','entry')").run()
  assert.ok((await call(token)).result.events[0].checkedInAt)

  sqlite.prepare("INSERT INTO guest_event_authorizations (wedding_id,event_id,guest_id,status,decided_by) VALUES ('wedding-1','event-1','guest-1','revoked','couple')").run()
  assert.equal((await call(token)).result.events.length, 0)
})
