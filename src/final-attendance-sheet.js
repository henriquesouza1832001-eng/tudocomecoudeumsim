import { checkinMoment } from './checkin-time.js'

export function csvCell(value) {
  const source = String(value ?? '')
  const text = /^(?:\s|\uFEFF)*[=+\-@]/.test(source) || /^[\t\r\n]/.test(source) ? `'${source}` : source
  return `"${text.replace(/"/g, '""')}"`
}

export function daysUntil(value, today = new Date()) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  const target = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Math.round((target - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000)
}

export function finalAttendanceSheet(guests, walkIns) {
  const arrived = guests.filter((guest) => guest.checked_in_at).length
  const extras = walkIns.reduce((total, entry) => total + entry.party_size, 0)
  const rows = [
    ['Nome', 'Situação', 'Entrada', 'Pessoas'],
    ...guests.map((guest) => [guest.name, guest.checked_in_at ? 'Chegou' : 'Não chegou', guest.checked_in_at ? checkinMoment(guest.checked_in_at) : '', 1]),
    ...walkIns.map((entry) => [entry.name, 'Chegou sem confirmação', entry.checked_in_at ? checkinMoment(entry.checked_in_at) : '', entry.party_size]),
    [],
    ['Confirmados', guests.length],
    ['Confirmados que chegaram', arrived],
    ['Confirmados que não chegaram', guests.length - arrived],
    ['Entraram sem confirmação', extras],
    ['Total na festa', arrived + extras],
  ]
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(';')).join('\r\n')}`
}
