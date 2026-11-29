import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, MessageCircle, QrCode } from 'lucide-react'
import { weddingSiteUrl } from './wedding-host.js'

function remainingTime(date, time, now) {
  if (!date) return null
  const target = new Date(`${date}T${time || '00:00'}:00`).getTime()
  if (!Number.isFinite(target) || target <= now) return null
  const seconds = Math.floor((target - now) / 1000)
  return [[Math.floor(seconds / 86400), 'dias'], [Math.floor((seconds % 86400) / 3600), 'horas'], [Math.floor((seconds % 3600) / 60), 'min'], [seconds % 60, 'seg']]
}

export default function HomeDashboard({ wedding, publishedAt, coverPhotoId, cover: look, cards, onOpen, onEditSite, notify }) {
  const [now, setNow] = useState(() => Date.now())
  const [cover, setCover] = useState('')
  const [qr, setQr] = useState('')
  const url = publishedAt && wedding?.slug ? weddingSiteUrl(wedding.slug) : ''
  const names = [wedding?.partner_one_name, wedding?.partner_two_name].filter(Boolean).join(' & ')
  const countdown = remainingTime(wedding?.event_date, wedding?.event_time, now)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let active = true
    let objectUrl = ''
    setCover('')
    if (!coverPhotoId) return undefined
    fetch(`/api/site-media/${coverPhotoId}`).then(async (response) => {
      if (!response.ok) return
      const blob = await response.blob()
      if (!active) return
      objectUrl = URL.createObjectURL(blob)
      setCover(objectUrl)
    }).catch(() => {})
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [coverPhotoId])

  useEffect(() => setQr(''), [url])

  const photo = cover || '/images/fotos/album-buque.webp'
  const date = wedding?.event_date ? new Date(`${wedding.event_date}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const when = [date, wedding?.event_time].filter(Boolean).join(' · ')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      notify('Link público copiado.')
    } catch {
      notify('Selecione o endereço para copiá-lo.')
    }
  }

  async function toggleQr() {
    if (qr) {
      setQr('')
      return
    }
    try {
      setQr(await QRCode.toDataURL(url, { width: 220, margin: 1, errorCorrectionLevel: 'M' }))
    } catch {
      notify('Não foi possível gerar o QR code.')
    }
  }

  return <div className="home-dashboard">
    <section className="home-hero" style={{ '--home-heading': look.headingFont, '--home-body': look.bodyFont, '--home-shade': look.shade, '--home-position-desktop': look.positionDesktop, '--home-position-mobile': look.positionMobile }}>
      <div className={`home-cover home-cover-${look.textPosition} home-cover-text-${look.textAlign}`}>
        <img src={photo} alt={cover ? 'Foto de capa escolhida pelo casal' : ''} style={cover ? look.imageStyle : undefined} />
        <div className="home-cover-names">
          <h2 className={look.script ? 'home-script' : undefined}><span>{wedding?.partner_one_name || 'Seus nomes'}</span><i>&amp;</i><span>{wedding?.partner_two_name || 'seu par'}</span></h2>
          {when && <p>{when}</p>}
        </div>
      </div>
      <div className="home-hero-bar">
        {countdown && <dl className="home-countdown">{countdown.map(([value, label]) => <div key={label}><dd>{value}</dd><dt>{label}</dt></div>)}</dl>}
        {url ? <>
          <p className="home-link">Seu site <a href={url} target="_blank" rel="noreferrer">{url.replace(/^https:\/\//, '')}</a></p>
          <div className="home-share">
            <a href={`https://wa.me/?text=${encodeURIComponent(`${names}\n${url}`)}`} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden="true" /> WhatsApp</a>
            <button type="button" onClick={copyLink}><Copy size={16} aria-hidden="true" /> Copiar link</button>
            <button type="button" onClick={toggleQr} aria-expanded={Boolean(qr)}><QrCode size={16} aria-hidden="true" /> QR code</button>
          </div>
        </> : <>
          <p className="home-link">O convite ainda não foi publicado.</p>
          <div className="home-share"><button type="button" onClick={onEditSite}>Preparar o convite</button></div>
        </>}
      </div>
    </section>
    {qr && <figure className="home-qr"><img src={qr} alt="QR code do convite" width="220" height="220" /><figcaption>Aponte a câmera do celular para abrir o convite.</figcaption></figure>}
    <ul className="home-cards">{cards.map((card) => <li key={card.id}><button type="button" className={card.id === 'memories' ? 'home-card home-card-photo' : 'home-card'} onClick={() => onOpen(card.id)}>
      <strong>{card.title}</strong>
      {card.value !== undefined && <span className="home-card-value"><b>{card.value}</b> {card.unit}</span>}
      <span className="home-card-note">{card.note}</span>
      <span className="home-card-action">{card.action}</span>
    </button></li>)}</ul>
  </div>
}
