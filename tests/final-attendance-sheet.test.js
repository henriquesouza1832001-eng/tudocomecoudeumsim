import test from 'node:test'
import assert from 'node:assert/strict'
import { daysUntil, finalAttendanceSheet } from '../src/final-attendance-sheet.js'

test('days until the event ignore the time of day', () => {
  const today = new Date(2026, 10, 29, 23, 50)
  assert.equal(daysUntil('2026-11-30T08:00', today), 1)
  assert.equal(daysUntil('2026-11-29', today), 0)
  assert.equal(daysUntil('2026-11-27', today), -2)
  assert.equal(daysUntil('', today), null)
})

test('final sheet lists arrivals, absences, extra people and totals without running formulas', () => {
  const sheet = finalAttendanceSheet(
    [{ name: 'Marina', checked_in_at: '2027-10-16 19:00:00' }, { name: '=Caio', checked_in_at: null }],
    [{ name: 'Visitante', party_size: 2, checked_in_at: '2027-10-16 20:00:00' }],
  )
  assert.ok(sheet.startsWith('\uFEFF"Nome";"Situação";"Entrada";"Pessoas"'))
  assert.match(sheet, /"Marina";"Chegou"/)
  assert.match(sheet, /"'=Caio";"Não chegou";"";"1"/)
  assert.match(sheet, /"Visitante";"Chegou sem confirmação"/)
  assert.match(sheet, /"Confirmados";"2"/)
  assert.match(sheet, /"Total na festa";"3"/)
})
