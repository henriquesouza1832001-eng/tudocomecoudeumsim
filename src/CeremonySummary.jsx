import { Download } from 'lucide-react'
import { AttendanceTiles } from './AttendanceCounts.jsx'
import { daysUntil, finalAttendanceSheet } from './final-attendance-sheet.js'

function countdownText(days) {
  if (days === null) return ['', 'Data ainda não definida']
  if (days > 1) return [days, 'dias para o grande dia']
  if (days === 1) return [1, 'dia para o grande dia']
  if (days === 0) return ['', 'É hoje!']
  return ['', days === -1 ? 'O evento foi ontem' : `O evento foi há ${-days} dias`]
}

export default function CeremonySummary({ event, guests, walkIns }) {
  const [number, label] = countdownText(daysUntil(event.starts_at || event.wedding_date))

  function download() {
    const url = URL.createObjectURL(new Blob([finalAttendanceSheet(guests, walkIns)], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'planilha-final-de-presenca.csv'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <section className="role-card ceremony-summary">
    <h2>{event.name}</h2>
    <p className="ceremony-countdown">{number !== '' && <strong>{number}</strong>}<span>{label}</span></p>
    <AttendanceTiles confirmed={guests.length} arrived={guests.filter((guest) => guest.checked_in_at).length} extras={walkIns.reduce((total, entry) => total + entry.party_size, 0)} showMissing={false} />
    <button type="button" className="button-primary" onClick={download}><Download size={16} /> Baixar planilha final</button>
    <small>A planilha abre no Excel e mostra quem chegou até o momento em que for baixada.</small>
  </section>
}
