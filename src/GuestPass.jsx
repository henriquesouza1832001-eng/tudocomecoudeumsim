import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Check, Clock, Download, X } from 'lucide-react'
import { PRODUCT_BASE_URL } from './product-config.js'
import { weddingSlug } from './wedding-host.js'
import './guest-pass.css'

export function guestPassUrl(token) {
  const origin = weddingSlug(window.location.hostname) ? PRODUCT_BASE_URL : window.location.origin
  return `${origin}/passe#convite/${token}`
}

export function usePassQr(token) {
  const [qr, setQr] = useState('')
  useEffect(() => {
    let active = true
    setQr('')
    if (!token) return undefined
    QRCode.toDataURL(guestPassUrl(token), { width: 440, margin: 1, errorCorrectionLevel: 'M' }).then((value) => { if (active) setQr(value) }).catch(() => {})
    return () => { active = false }
  }, [token])
  return qr
}

const fileName = (name) => `qr-${String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`

export function GuestEntryCard({ token, name, events }) {
  const qr = usePassQr(token)
  const confirmed = events.filter((event) => event.rsvp?.status === 'confirmed')
  if (!confirmed.length) return null
  return <section className="guest-entry-card" aria-label="Sua entrada">
    <p className="guest-entry-status"><Check size={18} aria-hidden="true" /> Presença confirmada</p>
    <h2>{name}</h2>
    <p>{confirmed.map((event) => event.name).join(' · ')}</p>
    {qr ? <img src={qr} alt={`QR code de entrada de ${name}`} width="220" height="220" /> : <p role="status">Gerando o QR code…</p>}
    <p>Mostre este QR code na entrada. Ele vale somente para esta pessoa.</p>
    {qr && <a href={qr} download={fileName(name)}><Download size={16} aria-hidden="true" /> Salvar QR code</a>}
  </section>
}

const STATUS = {
  confirmed: ['ok', 'Presença confirmada', Check],
  declined: ['no', 'Informou que não vai', X],
  pending: ['wait', 'Presença não confirmada', Clock],
}

const SCAN_MESSAGES = {
  already_checked_in: 'Atenção: a entrada desta pessoa já tinha sido registrada.',
  invitation_declined: 'Esta pessoa informou que não vai.',
  invitation_not_confirmed: 'Esta pessoa não confirmou presença.',
  invitation_not_found: 'Este convite não vale para este evento.',
}

export default function GuestPass() {
  const [token] = useState(() => window.location.hash.match(/^#convite\/([A-Za-z0-9_-]{40,60})$/)?.[1] || '')
  const [pass, setPass] = useState(null)
  const [staffEvents, setStaffEvents] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState('')
  const [now, setNow] = useState(() => new Date())

  async function load() {
    const response = await fetch('/api/invitation/pass', { headers: { Authorization: `Bearer ${token}` } })
    if (!response.ok) throw new Error('invalid')
    setPass(await response.json())
  }

  useEffect(() => {
    load().catch(() => setError('Este QR code não é válido. Confiram o convite com os noivos.'))
    fetch('/api/staff/events').then((response) => response.ok ? response.json() : null).then((result) => setStaffEvents((result?.events || []).map((event) => event.id))).catch(() => {})
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  async function register(eventId) {
    setBusy(eventId)
    setNotice('')
    try {
      const response = await fetch(`/api/staff/events/${eventId}/scan`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
      const result = await response.json().catch(() => ({}))
      setNotice(response.ok ? 'Entrada registrada.' : SCAN_MESSAGES[result.error] || 'Não foi possível registrar a entrada. Use o leitor da equipe.')
      await load()
    } catch {
      setNotice('Sem conexão. Use o leitor da equipe, que funciona sem internet.')
    } finally {
      setBusy('')
    }
  }

  const time = (value) => new Date(`${String(value).replace(' ', 'T')}${/Z|[+-]\d\d:\d\d$/.test(value) ? '' : 'Z'}`).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  return <main className="guest-pass">
    <section className="guest-pass-card-view">
      <p className="guest-pass-title">Conferência de entrada</p>
      {!pass && !error && <p role="status">Conferindo…</p>}
      {error && <p className="guest-pass-banner guest-pass-no" role="alert"><X size={26} aria-hidden="true" /> {error}</p>}
      {pass && <>
        <h1>{pass.name}</h1>
        <p>Casamento de {pass.couple}</p>
        {pass.events.length ? pass.events.map((event) => {
          const [tone, label, Icon] = event.checkedInAt ? ['wait', `Já entrou às ${time(event.checkedInAt)}`, Clock] : STATUS[event.status] || STATUS.pending
          return <article key={event.id}>
            <p className={`guest-pass-banner guest-pass-${tone}`}><Icon size={26} aria-hidden="true" /> {label}</p>
            <strong>{event.name}</strong>
            {event.venueName && <span>{event.venueName}</span>}
            {staffEvents.includes(event.id) && event.status === 'confirmed' && !event.checkedInAt && <button type="button" disabled={busy === event.id} onClick={() => register(event.id)}>{busy === event.id ? 'Registrando…' : 'Registrar entrada'}</button>}
          </article>
        }) : <p className="guest-pass-banner guest-pass-no">Sem evento liberado para este convite.</p>}
        {notice && <p className="guest-pass-notice" role="status">{notice}</p>}
        <p className="guest-pass-clock">Conferido agora, {now.toLocaleTimeString('pt-BR')}</p>
        {!staffEvents.length && <p className="guest-pass-help">Equipe: para registrar a entrada, usem o leitor em <a href={`${PRODUCT_BASE_URL}/equipe`}>meualtar.date/equipe</a>.</p>}
      </>}
    </section>
    <footer>Feito com Meu Altar · <a href="https://henriquesouzas.com" target="_blank" rel="noreferrer">henriquesouzas.com</a></footer>
  </main>
}
