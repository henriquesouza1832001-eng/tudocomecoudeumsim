import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AttendanceTiles } from './AttendanceCounts.jsx'
import { checkinMoment } from './checkin-time.js'
import { finalAttendanceSheet } from './final-attendance-sheet.js'

function download(event) {
  const url = URL.createObjectURL(new Blob([finalAttendanceSheet(event.guests, event.walkIns)], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'planilha-final-de-presenca.csv'
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function AttendanceSheet({ weddingId }) {
  const [events, setEvents] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setEvents(null)
    const load = () => fetch(`/api/couple/weddings/${weddingId}/attendance-summary?names=1`).then(async (response) => {
      if (!response.ok) throw new Error('attendance_unavailable')
      const result = await response.json()
      if (!active) return
      setEvents((result.events || []).map((event) => ({ ...event, guests: event.guests || [], walkIns: event.walkIns || [] })))
      setFailed(false)
    }).catch(() => { if (active) setFailed(true) })
    load()
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') load() }, 20000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [weddingId])

  if (!events) return <section className="role-card attendance-sheet"><p>{failed ? 'Não foi possível carregar a presença agora. Tentaremos de novo sozinhos.' : 'Carregando a presença…'}</p></section>
  if (!events.length) return <section className="role-card attendance-sheet"><p>Cadastrem um evento para acompanhar a presença.</p></section>
  return events.map((event) => {
    const rows = [
      ...event.guests.map((guest, index) => ({ key: `g${index}`, name: guest.name, at: guest.checked_in_at, status: guest.checked_in_at ? 'Chegou' : 'Não chegou' })),
      ...event.walkIns.map((entry, index) => ({ key: `w${index}`, name: entry.name, at: entry.checked_in_at, status: entry.party_size > 1 ? `Última hora · ${entry.party_size} pessoas` : 'Última hora' })),
    ]
    return <section className="role-card attendance-sheet" key={event.id}>
      <h2>{event.name}</h2>
      <AttendanceTiles confirmed={event.confirmed} arrived={event.arrived} extras={event.extras} />
      {event.extras === 0 && <p className="attendance-total">Total na festa agora: <strong>{event.arrived}</strong></p>}
      <button type="button" className="button-primary" onClick={() => download(event)}><Download size={16} /> Baixar planilha</button>
      {rows.length ? <ul className="attendance-rows">{rows.map((row) => <li key={row.key} className={row.at ? 'attendance-row-in' : undefined}><strong>{row.name}</strong><span>{row.status}{row.at ? ` · ${checkinMoment(row.at)}` : ''}</span></li>)}</ul> : <p>Ninguém confirmou presença ou entrou até agora.</p>}
    </section>
  })
}
