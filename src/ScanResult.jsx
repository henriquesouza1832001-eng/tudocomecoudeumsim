import { useEffect, useRef } from 'react'
import { Camera, Check, Clock, X } from 'lucide-react'
import { checkinClock } from './checkin-time.js'
import './scan-result.css'

const BLOCKED = {
  invitation_declined: ['Não liberar', 'Esta pessoa informou que não vai a este evento.'],
  invitation_not_confirmed: ['Não liberar', 'A presença ainda não foi confirmada.'],
  invitation_not_found: ['Não liberar', 'Este convite não vale para este evento.'],
  invalid_invitation: ['QR code inválido', 'Este código não é de um convite.'],
}

export function scanOutcome(error, { name = '', checkedInAt = '' } = {}) {
  if (error === 'already_checked_in') {
    const time = checkinClock(checkedInAt)
    return { tone: 'repeat', title: 'Já entrou', name, detail: time ? `A entrada foi registrada às ${time}. Confira antes de liberar.` : 'A entrada já foi registrada. Confira antes de liberar.' }
  }
  const [title, detail] = BLOCKED[error] || ['Não foi possível registrar', 'Tente ler novamente ou procure o nome na lista.']
  return { tone: 'blocked', title, name, detail }
}

export function scanApproved(name, { people = 1, offline = false } = {}) {
  const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const group = people > 1 ? ` · ${people} pessoas` : ''
  return { tone: 'ok', title: 'Entrada liberada', name, detail: offline ? `Salva neste aparelho às ${time}${group}. Será enviada quando a internet voltar.` : `Registrada às ${time}${group}.` }
}

const ICONS = { ok: Check, repeat: Clock, blocked: X }

export default function ScanResult({ result, checking, onNext, onClose }) {
  const nextRef = useRef(null)

  useEffect(() => {
    if (!result) return undefined
    nextRef.current?.focus()
    navigator.vibrate?.(result.tone === 'ok' ? 120 : [120, 80, 120])
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
    }
  }, [result])

  if (checking && !result) return <div className="scan-result scan-result-checking" role="status"><p className="scan-result-title">Conferindo o QR code…</p></div>
  if (!result) return null
  const Icon = ICONS[result.tone]

  return <div className={`scan-result scan-result-${result.tone}`} role="alertdialog" aria-modal="true" aria-labelledby="scan-result-title" aria-describedby="scan-result-detail">
    <span className="scan-result-icon" aria-hidden="true"><Icon size={64} strokeWidth={3} /></span>
    <p className="scan-result-title" id="scan-result-title">{result.title}</p>
    {result.name && <p className="scan-result-name">{result.name}</p>}
    <p className="scan-result-detail" id="scan-result-detail">{result.detail}</p>
    <div className="scan-result-actions">
      <button type="button" ref={nextRef} onClick={onNext}><Camera size={20} aria-hidden="true" /> Ler próximo QR code</button>
      <button type="button" className="scan-result-close" onClick={onClose}>Voltar à lista</button>
    </div>
  </div>
}
