import { useEffect, useState } from 'react'
import './attendance-counts.css'

export function AttendanceTiles({ confirmed, arrived, extras = 0, showMissing = true }) {
  const items = [[confirmed, confirmed === 1 ? 'confirmou' : 'confirmaram'], [arrived, arrived === 1 ? 'chegou' : 'chegaram'], [Math.max(0, confirmed - arrived), 'faltam chegar']].slice(0, showMissing ? 3 : 2)
  return <>
    <ul className={showMissing ? 'attendance-tiles' : 'attendance-tiles attendance-tiles-pair'}>{items.map(([value, label], index) => <li key={label} className={index === 1 ? 'attendance-arrived' : undefined}><strong>{value}</strong><span>{label}</span></li>)}</ul>
    {extras > 0 && <p className="attendance-extras">Mais {extras} {extras === 1 ? 'pessoa entrou' : 'pessoas entraram'} sem confirmação (última hora). Total na festa: {arrived + extras}.</p>}
  </>
}

export default function AttendanceCounts({ weddingId }) {
  const [events, setEvents] = useState([])
  const [updatedAt, setUpdatedAt] = useState(null)

  useEffect(() => {
    let active = true
    setEvents([])
    const load = () => fetch(`/api/couple/weddings/${weddingId}/attendance-summary`).then(async (response) => {
      if (!response.ok) return
      const result = await response.json()
      if (!active) return
      setEvents(result.events || [])
      setUpdatedAt(new Date())
    }).catch(() => {})
    load()
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') load() }, 20000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [weddingId])

  if (!events.length) return null
  return <section className="role-card attendance-counts">
    <h2>Presença na festa</h2>
    {events.map((event) => <div key={event.id}>
      {events.length > 1 && <h4>{event.name}</h4>}
      <AttendanceTiles confirmed={event.confirmed} arrived={event.arrived} extras={event.extras} />
    </div>)}
    {updatedAt && <small>Atualizado às {updatedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. Muda sozinho conforme a portaria registra as entradas.</small>}
  </section>
}
