import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, Download, QrCode } from 'lucide-react'
import { PRODUCT_NAME } from './product-config.js'
import './open-camera.css'

function fitText(context, text, font, size, maxWidth) {
  let current = size
  do {
    context.font = font(current)
    if (context.measureText(text).width <= maxWidth) return
    current -= 4
  } while (current > 36)
}

function archPath(context, x, y, width, height) {
  const radius = width / 2
  context.beginPath()
  context.moveTo(x, y + height)
  context.lineTo(x, y + radius)
  context.arc(x + radius, y + radius, radius, Math.PI, 0)
  context.lineTo(x + width, y + height)
  context.closePath()
}

async function loadCover(photoId) {
  if (!photoId) return null
  try {
    const response = await fetch(`/api/site-media/${photoId}`)
    if (!response.ok) return null
    return await createImageBitmap(await response.blob())
  } catch {
    return null
  }
}

async function buildPoster(url, names, date, style) {
  const [ink, accent, paper] = style.palette
  const heading = (size) => `${size}px ${style.headingFont}`
  const body = (size, weight = 400) => `${weight} ${size}px ${style.bodyFont}`
  await Promise.all([document.fonts?.load(heading(120), names), document.fonts?.load(body(50), names), document.fonts?.load(body(50, 700), names)]).catch(() => {})
  const canvas = document.createElement('canvas')
  canvas.width = 1748
  canvas.height = 2480
  const context = canvas.getContext('2d')
  context.fillStyle = paper
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.strokeStyle = accent
  context.lineWidth = 5
  context.strokeRect(62, 62, canvas.width - 124, canvas.height - 124)
  context.lineWidth = 2
  context.strokeRect(86, 86, canvas.width - 172, canvas.height - 172)
  context.textAlign = 'center'

  const photo = await loadCover(style.photoId)
  if (photo) {
    const box = { x: 454, y: 140, width: 840, height: 850 }
    const scale = Math.max(box.width / photo.width, box.height / photo.height)
    const width = photo.width * scale
    const height = photo.height * scale
    context.save()
    archPath(context, box.x, box.y, box.width, box.height)
    context.clip()
    context.drawImage(photo, box.x - (width - box.width) * style.focusX, box.y - (height - box.height) * style.focusY, width, height)
    context.restore()
    context.lineWidth = 4
    archPath(context, box.x - 18, box.y - 18, box.width + 36, box.height + 36)
    context.stroke()
  }

  const top = photo ? 1000 : 380
  context.fillStyle = ink
  fitText(context, names, heading, photo ? 150 : 190, 1480)
  context.fillText(names, 874, top + 130)
  context.fillStyle = accent
  if (date) {
    context.font = body(46, 700)
    context.fillText(date.toLocaleUpperCase('pt-BR'), 874, top + 220)
  }
  context.fillStyle = ink
  context.font = body(66, 700)
  context.fillText('Registre a nossa festa', 874, top + 330)

  const size = photo ? 680 : 960
  const left = 874 - size / 2
  const codeTop = top + 380
  context.fillStyle = '#ffffff'
  context.beginPath()
  context.roundRect(left - 24, codeTop, size + 48, size + 48, 36)
  context.fill()
  const code = new Image()
  code.src = await QRCode.toDataURL(url, { width: size, margin: 2, errorCorrectionLevel: 'M', color: { dark: ink, light: '#ffffff' } })
  await code.decode()
  context.drawImage(code, left, codeTop + 24, size, size)

  const below = codeTop + size + (photo ? 138 : 190)
  context.fillStyle = ink
  context.font = body(50, 700)
  context.fillText('Aponte a câmera, ative e fotografe', 874, below)
  context.font = body(42)
  context.fillText('Suas fotos vão direto para o álbum dos noivos.', 874, below + 72)
  context.fillStyle = accent
  context.font = body(30)
  context.fillText(PRODUCT_NAME, 874, 2370)
  return canvas.toDataURL('image/png')
}

export default function CameraQrCard({ weddingId, wedding, style, notify, confirmAction, onEditSite }) {
  const [state, setState] = useState(null)
  const [poster, setPoster] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const url = state?.token ? `${window.location.origin}/fotos#${state.token}` : ''
  const names = [wedding?.partner_one_name, wedding?.partner_two_name].filter(Boolean).join(' & ') || 'Nosso casamento'
  const date = wedding?.event_date ? new Date(`${wedding.event_date}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const styleKey = JSON.stringify(style)
  const endpoint = `/api/couple/weddings/${weddingId}/camera-link`

  useEffect(() => {
    let active = true
    fetch(endpoint).then(async (response) => {
      if (!response.ok) throw new Error('unavailable')
      const result = await response.json()
      if (active) setState(result)
    }).catch(() => { if (active) setError('Não foi possível carregar o QR code agora.') })
    return () => { active = false }
  }, [endpoint])

  useEffect(() => {
    let active = true
    setPoster('')
    if (!url || !state?.enabled) return undefined
    buildPoster(url, names, date, JSON.parse(styleKey)).then((image) => { if (active) setPoster(image) }).catch(() => { if (active) setError('Não foi possível montar a arte para impressão.') })
    return () => { active = false }
  }, [url, names, date, styleKey, state?.enabled])

  async function createCode() {
    if (state?.token && !await confirmAction('O QR code que já foi impresso deixa de funcionar. Gerar um novo?', 'Gerar novo QR code', 'Gerar novo', true)) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      const result = await response.json()
      if (!response.ok || !result.token) throw new Error('unavailable')
      setState((current) => ({ ...current, token: result.token }))
      notify('QR code pronto para imprimir.')
    } catch {
      setError('Não foi possível gerar o QR code. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      notify('Link da câmera copiado.')
    } catch {
      notify('Não foi possível copiar o link.')
    }
  }

  const ready = Boolean(state?.enabled && state.token)

  return <section className="role-card camera-qr-card">
    {ready && (poster ? <img className="camera-qr-poster" src={poster} alt="Arte para impressão com o QR code da câmera" width="1748" height="2480" /> : <span className="camera-qr-poster" role="status">Montando a arte…</span>)}
    <div className="camera-qr-body">
      <h2>QR code das fotos</h2>
      {!ready && <p>Imprimam e deixem na festa: os convidados fotografam e as fotos chegam neste álbum.</p>}
      {!state && !error && <p role="status">Carregando…</p>}
      {state && !state.enabled && <>
        <p><strong>Falta ativar a câmera.</strong> Em Personalizar, abram Detalhes, marquem “Ativar a câmera do casamento” e publiquem o convite.</p>
        <div className="camera-qr-actions"><button type="button" className="button-primary" onClick={onEditSite}>Abrir Personalizar</button></div>
      </>}
      {state?.enabled && !state.token && <div className="camera-qr-actions"><button type="button" className="button-primary" disabled={busy} onClick={createCode}><QrCode size={16} aria-hidden="true" /> {busy ? 'Gerando…' : 'Gerar QR code'}</button></div>}
      {ready && <>
        <p>{state.saved} de {state.limit} fotos no álbum. Imprimam em A5 e testem com um celular.</p>
        <div className="camera-qr-actions">
          {poster && <a className="button-primary" href={poster} download="qr-code-fotos-do-casamento.png"><Download size={16} aria-hidden="true" /> Baixar para imprimir</a>}
          <button type="button" className="button-outline" onClick={copyLink}><Copy size={16} aria-hidden="true" /> Copiar link</button>
          <button type="button" className="button-outline" disabled={busy} onClick={createCode}>Novo código</button>
        </div>
      </>}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
    </div>
  </section>
}
