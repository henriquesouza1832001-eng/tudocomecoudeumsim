import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Images } from 'lucide-react'
import './open-camera.css'

async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, 2000 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) throw new Error('empty')
    return new File([blob], 'momento.jpg', { type: 'image/jpeg' })
  } finally {
    URL.revokeObjectURL(url)
  }
}

const MESSAGES = {
  guest_camera_unavailable: 'A câmera deste casamento não está disponível. Peçam aos noivos um QR code atualizado.',
  photo_limit_reached: 'O álbum já atingiu o limite de fotos. Obrigado por participar.',
  session_photo_limit: 'Você atingiu o limite de fotos neste celular. Obrigado por participar.',
  too_many_requests: 'Muitos acessos agora. Aguarde alguns minutos e tente de novo.',
  security_challenge_failed: 'Não conseguimos confirmar a verificação de segurança. Tente de novo.',
}

export default function OpenCamera({ Challenge }) {
  const [key] = useState(() => window.location.hash.slice(1))
  const [wedding, setWedding] = useState(null)
  const [session, setSession] = useState(() => {
    try {
      return window.sessionStorage.getItem(`camera:${window.location.hash.slice(1)}`) || ''
    } catch {
      return ''
    }
  })
  const [name, setName] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(0)
  const [pending, setPending] = useState(null)
  const cameraInput = useRef(null)
  const galleryInput = useRef(null)

  async function call(path, options) {
    const response = await fetch(path, options)
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      const failure = new Error(MESSAGES[result.error] || 'Não foi possível concluir. Confira a internet e tente de novo.')
      failure.code = result.error
      throw failure
    }
    return result
  }

  function rememberSession(value) {
    setSession(value)
    try {
      if (value) window.sessionStorage.setItem(`camera:${key}`, value)
      else window.sessionStorage.removeItem(`camera:${key}`)
    } catch {
      return
    }
  }

  useEffect(() => {
    let active = true
    call('/api/public/camera/open', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) })
      .then((result) => { if (active) setWedding(result) })
      .catch((cause) => { if (active) setError(cause.message) })
    return () => { active = false }
  }, [key])

  async function start(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await call('/api/public/camera/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, name, accepted, turnstileToken }) })
      rememberSession(result.session)
    } catch (cause) {
      setError(cause.message)
      setTurnstileToken('')
      setTurnstileReset((value) => value + 1)
    } finally {
      setBusy(false)
    }
  }

  async function send(file) {
    if (!file) return
    setBusy(true)
    setError('')
    setPending(file)
    try {
      const body = new FormData()
      body.set('photo', await shrinkPhoto(file))
      const result = await call('/api/public/camera/photos', { method: 'POST', headers: { Authorization: `Bearer ${session}` }, body })
      setSent((value) => value + 1)
      setWedding((current) => current ? { ...current, remaining: result.remaining } : current)
      setPending(null)
    } catch (cause) {
      if (cause.code === 'camera_session_invalid') {
        rememberSession('')
        setError('Seu acesso expirou. Confirme novamente para continuar.')
      } else {
        setError(cause.message)
      }
      if (['photo_limit_reached', 'session_photo_limit'].includes(cause.code)) setPending(null)
    } finally {
      setBusy(false)
    }
  }

  const names = wedding ? [wedding.partnerOneName, wedding.partnerTwoName].filter(Boolean).join(' & ') : ''

  return <main className="open-camera">
    <section className="open-camera-card">
      <h1>{names || 'Fotos do casamento'}</h1>
      {!wedding && !error && <p role="status">Abrindo a câmera…</p>}
      {wedding && wedding.remaining < 1 && <p>{MESSAGES.photo_limit_reached}</p>}
      {wedding && wedding.remaining > 0 && !session && <form onSubmit={start}>
        <p>Fotografe a festa. As fotos vão direto para o álbum dos noivos.</p>
        <label>Seu nome (opcional)<input value={name} onChange={(event) => setName(event.target.value)} maxLength="80" autoComplete="name" /></label>
        <label className="open-camera-consent"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} required /><span>Autorizo o envio das fotos que eu tirar ou escolher para o álbum privado dos noivos, e tenho cuidado com quem aparece nelas.</span></label>
        <Challenge action="camera" onToken={setTurnstileToken} resetKey={turnstileReset} />
        <button type="submit" className="open-camera-primary" disabled={busy || !accepted || !turnstileToken}>{busy ? 'Ativando…' : 'Ativar câmera'}</button>
      </form>}
      {wedding && wedding.remaining > 0 && session && <div className="open-camera-actions">
        <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={(event) => { send(event.target.files?.[0]); event.target.value = '' }} />
        <input ref={galleryInput} type="file" accept="image/*" hidden onChange={(event) => { send(event.target.files?.[0]); event.target.value = '' }} />
        <button type="button" className="open-camera-shutter" disabled={busy} onClick={() => cameraInput.current?.click()}><Camera size={34} aria-hidden="true" /> {busy ? 'Enviando…' : 'Tirar foto'}</button>
        <button type="button" className="open-camera-secondary" disabled={busy} onClick={() => galleryInput.current?.click()}><Images size={18} aria-hidden="true" /> Escolher da galeria</button>
        {sent > 0 && <p className="open-camera-sent" role="status"><Check size={18} aria-hidden="true" /> {sent === 1 ? '1 foto enviada' : `${sent} fotos enviadas`}</p>}
        {pending && !busy && <button type="button" className="open-camera-secondary" onClick={() => send(pending)}>Tentar enviar de novo</button>}
      </div>}
      {error && <p className="open-camera-error" role="alert">{error}</p>}
    </section>
    <footer>Feito com Meu Altar · <a href="https://henriquesouzas.com" target="_blank" rel="noreferrer">henriquesouzas.com</a></footer>
  </main>
}
