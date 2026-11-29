import test from 'node:test'
import assert from 'node:assert/strict'
import { checkinDate } from '../src/checkin-time.js'

test('database timestamps without zone are read as UTC and zoned values are kept', () => {
  assert.equal(checkinDate('2026-11-29 14:52:06').toISOString(), '2026-11-29T14:52:06.000Z')
  assert.equal(checkinDate('2026-11-29T14:52:06.000Z').toISOString(), '2026-11-29T14:52:06.000Z')
  assert.equal(checkinDate('2026-11-29T11:52:06-03:00').toISOString(), '2026-11-29T14:52:06.000Z')
  assert.equal(checkinDate(''), null)
  assert.equal(checkinDate('sem data'), null)
})
