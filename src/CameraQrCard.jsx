import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, Download, QrCode } from 'lucide-react'
import { PRODUCT_NAME } from './product-config.js'
import './open-camera.css'

function wrapText(context, text, x, y, width, lineHeight) {
  let line = ''
  let top = y
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && context.measureText(next).width > width) {
      context.fillText(line, x, top)
      line = word
      top += lineHeight
    } else {
      line = next
    }
  }
  context.fillText(line, x, top)
  return top + lineHeight
}

async function buildPoster(url, names) {
  await document.fonts?.load("600 130px 'Cormorant Garamond'")
  await document.fonts?.load("500 56px 'DM Sans'")
  const canvas = document.createElement('canvas')
  canvas.width = 1748
  canvas.height = 2480
  const context = canvas.getContext('2d')
  context.fillStyle = '#fffdf8'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.strokeStyle = '#3f6455'
  context.lineWidth = 6
  context.strokeRect(70, 70, canvas.width - 140, canvas.height - 140)
  context.textAlign = 'center'
  context.fillStyle = '#263b31'
  let size = 140
  do {
    context.font = `600 ${size}px 'Cormorant Garamond', Georgia, serif`
    size -= 6
  } while (context.measureText(names).width > 1480 && size > 60)
  context.fillText(names, 874, 360)
  context.font = "700 84px 'DM Sans', Arial, sans-serif"
  context.fillText('Registre a nossa festa', 874, 540)
  context.font = "400 54px 'DM Sans', Arial, sans-serif"
  wrapText(context, 'Suas fotos vão direto para o álbum dos noivos.', 874, 650, 1400, 72)
  const code = new Image()
  code.src = await QRCode.toDataURL(url, { width: 1000, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#1f2d26', light: '#ffffff' } })
  await code.decode()
  context.drawImage(code, 374, 780, 1000, 1000)
  context.font = "500 58px 'DM Sans', Arial, sans-serif"
  const steps = ['1. Aponte a câmera do celular para o código', '2. Toque no link e ative a câmera', '3. Fotografe e pronto']
  steps.forEach((step, index) => context.fillText(step, 874, 1930 + index * 110))
  context.fillStyle = '#6d726b'
  context.font = "400 40px 'DM Sans', Arial, sans-serif"
  context.fillText(PRODUCT_NAME, 874, 2340)
  return canvas.toDataURL('image/png')
}

export default function CameraQrCard({ weddingId, wedding, notify, confirmAction, onEditSite }) {
  const [state, setState] = useState(null)
  const [poster, setPoster] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const url = state?.token ? `${window.location.origin}/fotos#${state.token}` : ''
  const names = [wedding?.partner_one_name, wedding?.partner_two_name].filter(Boolean).join(' & ') || 'Nosso casamento'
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
    buildPoster(url, names).then((image) => { if (active) setPoster(image) }).catch(() => { if (active) setError('Não foi possível montar a arte para impressão.') })
    return () => { active = false }
  }, [url, names, state?.enabled])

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

  return <section className="role-card camera-qr-card">
    <h2>QR code para o dia do casamento</h2>
    <p>Imprimam e deixem nas mesas e na entrada. O convidado aponta a câmera, ativa e as fotos chegam neste álbum.</p>
    {!state && !error && <p role="status">Carregando…</p>}
    {state && !state.enabled && <>
      <p><strong>Falta ativar a câmera.</strong> Em Personalizar, abram Detalhes, marquem “Ativar a câmera do casamento” e publiquem o convite.</p>
      <button type="button" className="button-primary" onClick={onEditSite}>Abrir Personalizar</button>
    </>}
    {state?.enabled && !state.token && <button type="button" className="button-primary" disabled={busy} onClick={createCode}><QrCode size={16} aria-hidden="true" /> {busy ? 'Gerando…' : 'Gerar QR code'}</button>}
    {state?.enabled && state.token && <div className="camera-qr-ready">
      {poster ? <img src={poster} alt="Arte para impressão com o QR code da câmera" width="1748" height="2480" /> : <p role="status">Montando a arte…</p>}
      <div>
        <p>{state.saved} de {state.limit} fotos no álbum.</p>
        {poster && <a className="button-primary" href={poster} download="qr-code-fotos-do-casamento.png"><Download size={16} aria-hidden="true" /> Baixar para imprimir</a>}
        <button type="button" className="button-outline" onClick={copyLink}><Copy size={16} aria-hidden="true" /> Copiar link</button>
        <button type="button" className="button-outline" disabled={busy} onClick={createCode}>Gerar novo código</button>
        <small>Formato A5. Antes do casamento, testem o código impresso com um celular.</small>
      </div>
    </div>}
    {error && <p className="admin-form-error" role="alert">{error}</p>}
  </section>
}
