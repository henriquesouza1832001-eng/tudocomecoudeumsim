import './styles.css'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import InvitePhone from './InvitePhone.jsx'
import GiftHub from './GiftHub.jsx'
import './signup-v2.css'
import './redesign-panel.css'
import './redesign-invite.css'
import './gift-checkout.css'
import './mobile-visual.css'
import './panel-layout.css'
import './invite-mobile.css'
import './panel-type.css'
import './cover-controls.css'
import './responsive.css'
import HomeDashboard from './HomeDashboard.jsx'
import PanelBackdrop, { useCoverPhoto } from './PanelBackdrop.jsx'
import OpenCamera from './OpenCamera.jsx'
import GuestSections from './GuestSections.jsx'
import AttendanceCounts, { AttendanceTiles } from './AttendanceCounts.jsx'
import CeremonySummary from './CeremonySummary.jsx'
import AttendanceSheet from './AttendanceSheet.jsx'
import PanelMenu from './PanelMenu.jsx'
import { csvCell } from './final-attendance-sheet.js'
import ScanResult, { scanApproved, scanOutcome } from './ScanResult.jsx'
import { checkinMoment } from './checkin-time.js'
import GuestPass, { GuestEntryCard, usePassQr } from './GuestPass.jsx'
import CameraQrCard from './CameraQrCard.jsx'
import PublicGiftList from './PublicGiftList.jsx'
import { GiftPicture } from './gift-images.jsx'
import { PRODUCT_DOMAIN, PRODUCT_NAME } from './product-config.js'
import { weddingSiteUrl, weddingSlug } from './wedding-host.js'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { SITE_MEDIA_LIMITS } from './site-media-config.js'
import { ORDERABLE_SITE_SECTIONS, moveSiteSection as moveSiteSectionOrder, orderedSiteSections, sortEventsByStartTime } from './site-sections.js'
import { SITE_SECTION_LAYOUT_OPTIONS } from './site-section-layouts.js'
import { shouldAutoplayWeddingCoverVideo } from './site-motion.js'
import { getThemePaletteNames, getThemePalettes, isValidCustomAccent } from './site-style.js'
import { extractPhotoColorSuggestions } from './photo-palette.js'
import { COVER_ZOOM_MAX, COVER_ZOOM_MIN, coverImageStyle, resolveCoverFraming } from './cover-framing.js'
import { HEADING_PT_DEFAULT, HEADING_PT_OPTIONS, SITE_FONT_CHOICES, TEXT_PT_DEFAULT, TEXT_PT_OPTIONS, coverMessageStyle, headingScaleValue, resolveHeadingPt, resolveSiteFonts, resolveTextPt, textScaleValue } from './site-fonts.js'
import { checkSitePublication } from './site-publication-check.js'
import { resolveImageAlt } from './photo-alt.js'
import { isValidPixKey } from './pix-key.js'
import { createSiteDraftHistory, recordSiteDraftChange, redoSiteDraft, undoSiteDraft } from './site-draft-history.js'
import { EDITABLE_SITE_SECTION_TITLES, getSiteSectionTitle, safeHttpsLink, setSiteSectionTitle } from './site-section-content.js'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Flower2,
  Gift,
  GripVertical,
  Heart,
  House,
  ListChecks,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  Monitor,
  MessageCircle,
  Paintbrush,
  Pencil,
  Printer,
  QrCode,
  Search,
  Shield,
  Settings2,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Redo2,
  Users,
  UserRound,
  Video,
  Wallet,
  X, LayoutGrid, Palette, Crop, Type, FileText, ListOrdered, SlidersHorizontal, Share2 } from 'lucide-react'

const THEMES = [
  { id: 'garden', name: 'Jardim', note: 'Natural e acolhedor', colors: ['#405447', '#e4b98c', '#f4f0e8'] },
  { id: 'editorial', name: 'Editorial', note: 'Clássico e sofisticado', colors: ['#4e5b51', '#c98f78', '#f7f4ef'] },
  { id: 'minimal', name: 'Essencial', note: 'Leve e contemporâneo', colors: ['#586575', '#d7a7a0', '#f5f4f1'] },
  { id: 'floral', name: 'Floral', note: 'Romântico e delicado', colors: ['#765965', '#c88d9c', '#f8f3f3'] },
  { id: 'rustic', name: 'Rústico', note: 'Terroso e intimista', colors: ['#754f3e', '#bd8b56', '#f6f0e7'] },
  { id: 'beach', name: 'Praia', note: 'Claro e sereno', colors: ['#3d6970', '#c68e68', '#f4f7f4'] },
  { id: 'tropical', name: 'Festa no jardim', note: 'Cor, música e movimento', colors: ['#4f6040', '#d38a68', '#f5f3e9'] },
  { id: 'night', name: 'Rock & romance', note: 'Vinho, carvão e cobre', colors: ['#302b31', '#b84b55', '#f1e9e5'] },
  { id: 'bordado', name: 'Bordado', note: 'Marsala, creme e flores bordadas', colors: ['#2f4466', '#a33a45', '#fbf4ea'] },
]
const THEME_PRESETS = {
  garden: { fontPair: 'Clássico editorial', coverLayout: 'split', coverComposition: 'side' },
  editorial: { fontPair: 'Elegante de alto contraste', coverLayout: 'full', coverComposition: 'overlay' },
  minimal: { fontPair: 'Minimalista geométrico', coverLayout: 'split', coverComposition: 'editorial' },
  floral: { fontPair: 'Floral delicado', coverLayout: 'arch', coverComposition: 'editorial' },
  rustic: { fontPair: 'Rústico acolhedor', coverLayout: 'split', coverComposition: 'side' },
  beach: { fontPair: 'Romântico leve', coverLayout: 'full', coverComposition: 'overlay' },
  tropical: { fontPair: 'Contemporâneo humanista', coverLayout: 'full', coverComposition: 'editorial' },
  night: { fontPair: 'Moderno sem serifa', coverLayout: 'full', coverComposition: 'overlay' },
  bordado: { fontPair: 'Caligráfico bordado', coverLayout: 'full', coverComposition: 'editorial' },
}
const SITE_FONT_PAIRS = {
  'Clássico editorial': ["'Playfair Display', Georgia, serif", "'DM Sans', Arial, sans-serif"],
  'Romântico leve': ["'Cormorant Garamond', Georgia, serif", "'Lora', Georgia, serif"],
  'Moderno sem serifa': ["'Montserrat', Arial, sans-serif", "'Montserrat', Arial, sans-serif"],
  'Elegante de alto contraste': ["'Libre Baskerville', Georgia, serif", "'Manrope', Arial, sans-serif"],
  'Contemporâneo humanista': ["'Manrope', Arial, sans-serif", "'DM Sans', Arial, sans-serif"],
  'Floral delicado': ["'Lora', Georgia, serif", "'Raleway', Arial, sans-serif"],
  'Minimalista geométrico': ["'Montserrat', Arial, sans-serif", "'Manrope', Arial, sans-serif"],
  'Rústico acolhedor': ["'Libre Baskerville', Georgia, serif", "'Lora', Georgia, serif"],
  'Caligráfico bordado': ["'Pinyon Script', 'Great Vibes', cursive", "'Lora', Georgia, serif"],
}
function stepPt(options, value, direction) {
  const index = options.indexOf(value)
  const next = Math.min(options.length - 1, Math.max(0, (index < 0 ? 0 : index) + direction))
  return options[next]
}
function PtSizeControl({ label, options, value, onChange }) {
  return <div className="pt-size-control" role="group" aria-label={label}>
    <select value={value} aria-label={label} onChange={(event) => onChange(Number(event.target.value))}>{options.map((option) => <option key={option} value={option}>{option} pt</option>)}</select>
    <button type="button" aria-label={`Aumentar ${label.toLowerCase()}`} title="Aumentar" disabled={value === options[options.length - 1]} onClick={() => onChange(stepPt(options, value, 1))}>A<sup>+</sup></button>
    <button type="button" aria-label={`Diminuir ${label.toLowerCase()}`} title="Diminuir" disabled={value === options[0]} onClick={() => onChange(stepPt(options, value, -1))}>A<sup>−</sup></button>
  </div>
}
function CoverMessageStylePicker({ config, onChange }) {
  return <div className="cover-message-style" role="group" aria-label="Estilo da mensagem para os convidados">
    <label>Letra do recado<select value={config.coverMessageFont || ''} onChange={(event) => onChange({ coverMessageFont: event.target.value || null })}><option value="">Automática (do tema)</option>{SITE_FONT_CHOICES.map((font) => <option key={font.id} value={font.id}>{font.id}{font.script ? ' (caligráfica)' : ''}</option>)}</select></label>
    <label>Tamanho do recado<select value={config.coverMessagePt || ''} onChange={(event) => onChange({ coverMessagePt: event.target.value ? Number(event.target.value) : null })}><option value="">Automático</option>{TEXT_PT_OPTIONS.map((option) => <option key={option} value={option}>{option} pt</option>)}</select></label>
  </div>
}

function FontStylePicker({ config, onChange }) {
  const headingPt = resolveHeadingPt(config)
  const textPt = resolveTextPt(config)
  const [headingCss, bodyCss] = resolveSiteFonts(config, SITE_FONT_PAIRS, config.fontPair || 'Clássico editorial')
  const customized = Boolean(config.headingFont || config.bodyFont || headingPt !== HEADING_PT_DEFAULT || textPt !== TEXT_PT_DEFAULT)
  return <div className="font-style-picker" role="group" aria-label="Fonte e tamanho da letra do convite">
    <span className="font-style-title">Fonte e tamanho da letra</span>
    <div className="font-style-row">
      <label>Títulos (nomes e seções)<select value={config.headingFont || ''} onChange={(event) => onChange({ headingFont: event.target.value || null })}><option value="">Padrão do tema</option>{SITE_FONT_CHOICES.map((font) => <option key={font.id} value={font.id}>{font.id}{font.script ? ' (caligráfica)' : ''}</option>)}</select></label>
      <PtSizeControl label="Tamanho dos títulos" options={HEADING_PT_OPTIONS} value={headingPt} onChange={(value) => onChange({ headingPt: value })} />
    </div>
    <div className="font-style-row">
      <label>Texto (datas, locais e mensagens)<select value={config.bodyFont || ''} onChange={(event) => onChange({ bodyFont: event.target.value || null })}><option value="">Padrão do tema</option>{SITE_FONT_CHOICES.filter((font) => !font.script).map((font) => <option key={font.id} value={font.id}>{font.id}</option>)}</select></label>
      <PtSizeControl label="Tamanho do texto" options={TEXT_PT_OPTIONS} value={textPt} onChange={(value) => onChange({ textPt: value })} />
    </div>
    <div className="font-style-sample" aria-label="Exemplo das fontes escolhidas"><strong style={{ fontFamily: headingCss }}>Ana &amp; Caio</strong><p style={{ fontFamily: bodyCss }}>Sábado, 19 de dezembro, às 17h.</p></div>
    <small className="customizer-control-help">O tamanho muda no convite e na prévia ao lado. O exemplo acima só mostra as fontes.</small>
    {customized && <button type="button" className="font-style-reset" onClick={() => onChange({ headingFont: null, bodyFont: null, headingPt: HEADING_PT_DEFAULT, textPt: TEXT_PT_DEFAULT, textSize: null })}>Voltar ao padrão do tema</button>}
  </div>
}
function CoverFramingPicker({ config, onChange }) {
  const { fit, zoom, x, y } = resolveCoverFraming(config)
  const customized = fit !== 'cover' || zoom !== 100 || x !== null || y !== null
  const moveDisabled = fit === 'contain' && zoom === 100
  return <div className="cover-framing-picker" role="group" aria-label="Enquadramento da foto da capa">
    <span className="font-style-title">Enquadramento da foto</span>
    <div className="font-style-presets">
      <button type="button" className={fit === 'contain' ? 'active' : ''} aria-pressed={fit === 'contain'} onClick={() => onChange({ coverFit: 'contain' })}>Foto inteira (sem cortar)</button>
      <button type="button" className={fit === 'cover' ? 'active' : ''} aria-pressed={fit === 'cover'} onClick={() => onChange({ coverFit: 'cover' })}>Preencher a capa</button>
    </div>
    <p className="customizer-control-help">{fit === 'contain' ? 'A foto aparece completa, sem nenhum corte. Onde sobrar espaço, aparece a cor do tema. Use o zoom se quiserem aproximar.' : 'A foto preenche toda a capa e as bordas podem ser cortadas. Usem o zoom e a posição para escolher o que aparece.'}</p>
    <label className="font-style-size"><span>Zoom: <strong>{zoom}%</strong></span><input type="range" min={COVER_ZOOM_MIN} max={COVER_ZOOM_MAX} step="5" value={zoom} onChange={(event) => onChange({ coverZoom: Number(event.target.value) })} aria-valuetext={`${zoom} por cento`} /></label>
    <label className="font-style-size"><span>Posição horizontal: <strong>{x ?? 50}%</strong></span><input type="range" min="0" max="100" step="1" value={x ?? 50} disabled={moveDisabled} onChange={(event) => onChange({ coverFocusX: Number(event.target.value) })} /></label>
    <label className="font-style-size"><span>Posição vertical: <strong>{y ?? 50}%</strong></span><input type="range" min="0" max="100" step="1" value={y ?? 50} disabled={moveDisabled} onChange={(event) => onChange({ coverFocusY: Number(event.target.value) })} /></label>
    {moveDisabled && <small className="customizer-control-help">A posição só muda quando há zoom, porque a foto inteira já cabe na capa.</small>}
    {customized && <button type="button" className="font-style-reset" onClick={() => onChange({ coverFit: 'cover', coverZoom: 100, coverFocusX: null, coverFocusY: null })}>Restaurar enquadramento</button>}
  </div>
}
function SiteAccentPicker({ value, appliedValue, onChange }) {
  const customAccent = isValidCustomAccent(value) ? value : null
  const adjusted = Boolean(customAccent && customAccent.toLowerCase() !== appliedValue.toLowerCase())
  return <div className="site-accent-picker"><label>Cor de destaque personalizada<input type="color" value={customAccent || appliedValue} onChange={(event) => onChange(event.target.value)} /></label><small>Opcional. O sistema ajusta a cor quando necessário para manter contraste com o fundo.</small>{adjusted && <small role="status">A cor foi escurecida para manter o contraste mínimo.</small>}{customAccent && <button type="button" className="button-outline" onClick={() => onChange(null)}>Usar cor da paleta</button>}</div>
}
const DEFAULT_SITE_CONFIG = { theme: 'garden', paletteIndex: 0, customAccent: null, coverLayout: 'full', coverComposition: null, coverTextAlign: 'left', coverTextPosition: 'center', coverOverlayOpacity: 45, coverImagePosition: 'center', coverImagePositionDesktop: 'center', coverImagePositionMobile: 'center', giftDisplayMode: 'hidden', pixDisplayMode: 'hidden', giftPreferences: 'undecided', coverImage: 'none', coverPhotoId: null, coverCarouselEnabled: false, coverGallery: [], siteGallery: [], imageAltTexts: {}, siteCarouselEnabled: false, siteCarouselPhotos: [], siteCarouselAutoplay: false, fontScale: 'medium', headingFont: null, bodyFont: null, textSize: 100, textPt: 12, headingPt: 36, coverFit: 'cover', coverZoom: 100, coverFocusX: null, coverFocusY: null, enabledSections: ['Nossa história', 'Eventos', 'Confirmação de presença'], animationPreset: 'Elegante', fontPair: 'Clássico editorial', language: 'pt-BR', coverMessages: { 'pt-BR': 'Com alegria, convidamos você.' }, storyMessages: { 'pt-BR': '' }, shareMessage: '', timeline: [], godparents: [], giftPresentation: {}, sectionContent: {}, sectionLayouts: {}, weddingDetails: { schedule: '', menu: '', dressCode: '' }, guestCamera: { enabled: false, photoLimit: 200 }, pix: { enabled: false, key: '', holderName: '' } }
function imageAltText(config, id, fallback) {
  return resolveImageAlt(config?.imageAltTexts?.[id]?.[config?.language || 'pt-BR'], fallback)
}

function siteSectionTitle(section) {
  return ({ 'Contagem regressiva': 'Contagem regressiva', 'Nossa história': 'Nossa história', 'Linha do tempo': 'Linha do tempo', Eventos: 'Programação dos eventos', Cronograma: 'Cronograma do dia', 'Dress code': 'Traje sugerido', 'Padrinhos e madrinhas': 'Padrinhos e madrinhas', 'Galeria de fotos': 'Fotos do casal', 'Lista de presentes': 'Presentes e Pix', 'Confirmação de presença': 'Confirmação de presença', 'Hospedagem e dicas': 'Hospedagem e dicas', 'Perguntas frequentes': 'Perguntas frequentes', Playlist: 'Playlist', Vídeo: 'Vídeo', Contato: 'Contato' })[section] || section
}

const EVENT_TYPE_LABELS = { ceremony: 'Cerimônia', reception: 'Recepção', rehearsal: 'Ensaio', brunch: 'Brunch', other: 'Outro' }
const GIFT_CATEGORIES = ['Cozinha', 'Eletrodomésticos', 'Casa e decoração', 'Quarto e banho', 'Experiências', 'Lua de mel', 'Outros']

function formatInviteEventDate(value, locale = 'pt-BR', timezone = 'America/Sao_Paulo') {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short', timeZone: timezone }).format(date)
  } catch {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short' }).format(date)
  }
}

function eventMapUrl(address) {
  return address?.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}` : ''
}

function weddingDateTime(dateValue, timeValue, timezone = 'America/Sao_Paulo') {
  if (!dateValue) return null
  const [year, month, day] = dateValue.split('-').map(Number)
  const [hour = 0, minute = 0] = (timeValue || '00:00').split(':').map(Number)
  if (![year, month, day, hour, minute].every(Number.isFinite)) return null
  const desiredUtc = Date.UTC(year, month - 1, day, hour, minute)
  let timestamp = desiredUtc
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(timestamp))
      const values = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]))
      timestamp = desiredUtc - (Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute) - timestamp)
    }
  } catch {
    return new Date(desiredUtc)
  }
  const target = new Date(timestamp)
  return Number.isNaN(target.getTime()) ? null : target
}

function WeddingCountdown({ date, time, timezone, title }) {
  const target = weddingDateTime(date, time, timezone)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!target) return undefined
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [date, time, timezone])
  if (!target) return null
  const remaining = Math.max(0, target.getTime() - now)
  const values = { days: Math.floor(remaining / 86400000), hours: Math.floor(remaining / 3600000) % 24, minutes: Math.floor(remaining / 60000) % 60, seconds: Math.floor(remaining / 1000) % 60 }
  return <section className="public-wedding-countdown" id="contagem-regressiva" aria-live="off"><span className="eyebrow">CONTAGEM REGRESSIVA</span><h2>{title || (remaining ? 'O grande dia se aproxima' : 'Hoje é o grande dia!')}</h2>{remaining > 0 && <div className="public-wedding-countdown-values">{Object.entries(values).map(([unit, value]) => <div key={unit}><strong>{String(value).padStart(unit === 'days' ? 1 : 2, '0')}</strong><small>{{ days: 'dias', hours: 'horas', minutes: 'minutos', seconds: 'segundos' }[unit]}</small></div>)}</div>}</section>
}

function WeddingTimelineSection({ items = [], mediaUrl = () => '', imageAltTexts = {}, title }) {
  const visibleItems = items.filter((item) => item.title?.trim())
  if (!visibleItems.length) return null
  return <section className="public-wedding-timeline" id="historia-marcos"><span className="eyebrow">Nossa história</span><h2>{title || 'Alguns capítulos de nós'}</h2><div>{visibleItems.map((item) => <article key={item.id}>{item.photoId && mediaUrl(item.photoId) && <img src={mediaUrl(item.photoId)} alt={resolveImageAlt(imageAltTexts[item.photoId]?.['pt-BR'], `Foto de ${item.title}`)} /> }<div>{item.date && <time dateTime={item.date}>{new Date(`${item.date}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</time>}<h3>{item.title}</h3>{item.description && <p>{item.description}</p>}</div></article>)}</div></section>
}

function WeddingGodparentsSection({ people = [], mediaUrl = () => '', imageAltTexts = {}, title }) {
  const visiblePeople = people.filter((person) => person.name?.trim() && person.photoId && mediaUrl(person.photoId))
  if (!visiblePeople.length) return null
  return <section className="public-wedding-godparents" id="padrinhos"><span className="eyebrow">PADRINHOS E MADRINHAS</span><h2>{title}</h2><div>{visiblePeople.map((person) => <article key={person.id}><img src={mediaUrl(person.photoId)} alt={resolveImageAlt(imageAltTexts[person.photoId]?.['pt-BR'], `Foto de ${person.name}`)} /><h3>{person.name}</h3>{person.message && <p>{person.message}</p>}</article>)}</div></section>
}

function WeddingEditorialSection({ id, label, title, body }) {
  const paragraphs = String(body || '').split(/\r?\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
  if (!paragraphs.length) return null
  return <section className="public-wedding-editorial-section" id={id}><span className="eyebrow">{label}</span><h2>{title}</h2>{paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph}`}>{paragraph}</p>)}</section>
}

function WeddingPlaylistSection({ title, url }) {
  const href = safeHttpsLink(url)
  if (!href) return null
  return <section className="public-wedding-editorial-section" id="playlist"><span className="eyebrow">TRILHA SONORA</span><h2>{title}</h2><p>Ouçam a playlist escolhida pelo casal.</p><a className="button-outline" href={href} target="_blank" rel="noopener noreferrer">Abrir playlist <ExternalLink size={14} /></a></section>
}

function WeddingVideoSection({ title, videoUrl, externalUrl }) {
  const href = safeHttpsLink(externalUrl)
  if (!videoUrl && !href) return null
  return <section className="public-wedding-editorial-section" id="video"><span className="eyebrow">VÍDEO DO CASAL</span><h2>{title}</h2>{videoUrl ? <video className="public-wedding-section-video" src={videoUrl} controls playsInline preload="metadata" /> : <a className="button-outline" href={href} target="_blank" rel="noopener noreferrer">Assistir vídeo <ExternalLink size={14} /></a>}</section>
}

function pluralize(count, singular, plural) {
  return `${count} ${Number(count) === 1 ? singular : plural}`
}

function AlignGlyph({ kind }) {
  const widths = kind === 'center' ? [14, 8, 12] : [14, 9, 12]
  return <svg viewBox="0 0 20 16" width="20" height="16" aria-hidden="true" focusable="false">{widths.map((width, index) => <rect key={index} y={2 + index * 5} height="2" rx="1" width={width} x={kind === 'left' ? 2 : kind === 'right' ? 18 - width : (20 - width) / 2} fill="currentColor" />)}</svg>
}

function PositionGlyph({ kind }) {
  return <svg viewBox="0 0 20 16" width="20" height="16" aria-hidden="true" focusable="false"><rect x="1.5" y="1.5" width="17" height="13" rx="1.5" fill="none" stroke="currentColor" /><rect x="5" y={kind === 'top' ? 3.5 : kind === 'bottom' ? 9.5 : 6.5} width="10" height="3" rx="1" fill="currentColor" /></svg>
}

function ChoiceButtons({ label, value, options, onChange, glyph }) {
  return <div className="choice-buttons" role="radiogroup" aria-label={label}>
    <span className="choice-buttons-label">{label}</span>
    <div>{options.map(([id, text]) => <button key={id} type="button" role="radio" aria-checked={value === id} className={value === id ? 'selected' : ''} onClick={() => onChange(id)}>{glyph === 'align' ? <AlignGlyph kind={id} /> : <PositionGlyph kind={id} />}<span>{text}</span></button>)}</div>
  </div>
}

function FocalPicker({ label, value, onChange }) {
  const cells = [[null, 'top', null], ['left', 'center', 'right'], [null, 'bottom', null]]
  const names = { top: 'parte superior', bottom: 'parte inferior', left: 'lado esquerdo', right: 'lado direito', center: 'centro' }
  return <div className="choice-buttons focal-picker" role="radiogroup" aria-label={label}>
    <span className="choice-buttons-label">{label}</span>
    <div className="focal-picker-grid">{cells.flat().map((id, index) => id ? <button key={id} type="button" role="radio" aria-checked={value === id} aria-label={'Priorizar ' + names[id]} className={value === id ? 'selected' : ''} onClick={() => onChange(id)}><i /></button> : <span key={'empty-' + index} aria-hidden="true" />)}</div>
    <small>A capa preenche toda a área. Escolha qual parte da foto deve ficar visível.</small>
  </div>
}

function GiftThumb({ photoId, title }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!photoId) {
      setUrl('')
      return undefined
    }
    let active = true
    let objectUrl = ''
    fetch('/api/site-media/' + photoId).then(async (response) => {
      if (!response.ok) return
      objectUrl = URL.createObjectURL(await response.blob())
      if (active) setUrl(objectUrl)
      else URL.revokeObjectURL(objectUrl)
    }).catch(() => {})
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [photoId])
  return <span className="gift-list-thumb">{url ? <img src={url} alt={'Foto de ' + title} /> : <GiftPicture title={title} />}</span>
}

function BrandMark() {
  return <img className="brand-mark" src="/images/branding/marca-meu-altar.png" width="44" height="44" alt="" aria-hidden="true" />
}

function WeddingInvitationCover({ theme = 'garden', layout = 'full', composition = null, textAlign = 'left', textPosition = 'center', overlayOpacity = 45, imagePosition = 'center', mobileImagePosition = imagePosition, partnerOneName, partnerTwoName, date, time, message, photoUrl, photoAlt = 'Foto escolhida pelo casal', videoUrl, animationPreset = 'Elegante', showRsvp = true, preview = false, imageStyle = undefined, carouselCount = 0, carouselIndex = 0 }) {
  const coverLayout = ['full', 'split', 'arch', 'type', 'video', 'collage'].includes(layout) ? layout : 'full'
  const selectedComposition = ['side', 'overlay', 'editorial'].includes(composition) ? composition : null
  const legacyLayoutClass = selectedComposition ? '' : ` public-wedding-cover-${coverLayout}`
  const objectPositions = { center: 'center center', top: 'center top', bottom: 'center bottom', left: 'left center', right: 'right center' }
  const coverStyle = { '--cover-text-align': textAlign, '--cover-copy-align': ({ left: 'flex-start', center: 'center', right: 'flex-end' })[textAlign] || 'flex-start', '--cover-copy-justify': ({ top: 'flex-start', center: 'center', bottom: 'flex-end' })[textPosition] || 'center', '--cover-overlay-opacity': String(Math.max(10, Math.min(75, overlayOpacity)) / 100), '--cover-image-position-desktop': objectPositions[imagePosition] || 'center center', '--cover-image-position-mobile': objectPositions[mobileImagePosition] || objectPositions[imagePosition] || 'center center' }
  const autoplayVideo = shouldAutoplayWeddingCoverVideo(animationPreset, globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false, globalThis.navigator?.connection?.saveData || false)
  return <section id="inicio" className={`public-wedding-cover${legacyLayoutClass} public-cover-theme-${theme}${selectedComposition ? ` public-wedding-cover-composition-${selectedComposition}` : ''} public-wedding-cover-position-${textPosition} public-wedding-cover-align-${textAlign}${preview ? ' invitation-cover-preview' : ''}`} style={coverStyle}>
    <div className="public-wedding-cover-media">{videoUrl ? <video key={videoUrl} src={videoUrl} poster={photoUrl || undefined} autoPlay={autoplayVideo} controls={!autoplayVideo} muted loop playsInline aria-label="Vídeo do casal" /> : photoUrl ? <img key={photoUrl} src={photoUrl} alt={photoAlt} style={imageStyle} /> : <div className="public-wedding-cover-placeholder" />}</div>
    {carouselCount > 1 && <span className="invite-gallery-dots" aria-label={`Foto ${carouselIndex + 1} de ${carouselCount}`}>{Array.from({ length: carouselCount }, (_, index) => <i className={index === carouselIndex ? 'active' : ''} key={index} />)}</span>}
    <span className="public-wedding-cover-ornament" aria-hidden="true" />
    <div className="public-wedding-cover-copy"><span className="public-wedding-cover-kicker">Com alegria, convidamos</span><h1><span>{partnerOneName || 'Nome'}</span><i aria-hidden="true">&amp;</i><span>{partnerTwoName || 'Nome'}</span></h1><p className="public-wedding-cover-date">{date || 'Data a confirmar'}{time ? ` · ${time}` : ''}</p>{message && <div className="public-wedding-cover-message">{message}</div>}{showRsvp && <a className="button-primary" href="#confirmar-presenca">Confirmar presença <ArrowRight size={15} /></a>}</div>
  </section>
}

function WeddingNavigation({ items, givingOptions = [] }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [givingOpen, setGivingOpen] = useState(false)
  const toggleRef = useRef(null)
  const activate = (event, action) => {
    setMenuOpen(false)
    setGivingOpen(false)
    if (!action) return
    event.preventDefault()
    action()
  }
  return <><button ref={toggleRef} type="button" className="public-wedding-menu-toggle" aria-controls="public-wedding-navigation-links" aria-expanded={menuOpen} onClick={() => setMenuOpen((current) => !current)}>{menuOpen ? <X size={18} /> : <Menu size={18} />}<span>{menuOpen ? 'Fechar menu' : 'Menu'}</span></button><nav id="public-wedding-navigation-links" className={menuOpen ? 'is-open' : ''} aria-label="Navegação do convite" onKeyDown={(event) => { if (event.key === 'Escape') { setMenuOpen(false); setGivingOpen(false); toggleRef.current?.focus() } }}>{items.map((item) => <a key={item.label} href={item.href} onClick={(event) => activate(event, item.onSelect)}>{item.label}</a>)}{givingOptions.length > 0 && <div className={`public-wedding-giving-menu${givingOpen ? ' is-open' : ''}`}><button type="button" aria-expanded={givingOpen} onClick={() => setGivingOpen((current) => !current)}>Presentear <ChevronDown size={14} /></button>{givingOpen && <div className="public-wedding-giving-options">{givingOptions.map((option) => <a key={option.label} href={option.href} onClick={(event) => activate(event, option.onSelect)}>{option.label}</a>)}</div>}</div>}</nav></>
}

function WeddingInvitationDocument({ theme, animationPreset, style, partnerOneName, partnerTwoName, navigation, children }) {
  const motionClass = ({ Suave: 'motion-suave', Elegante: 'motion-elegante', Festivo: 'motion-festivo', Nenhum: 'motion-none' })[animationPreset] || 'motion-elegante'
  return <main className={`public-wedding-page theme-${theme || 'garden'} ${motionClass}`} style={style}>
    <header className="public-wedding-header"><a href="#inicio" aria-label="Início do convite">{partnerOneName} <i>&amp;</i> {partnerTwoName}</a>{navigation}</header>
    {children}
    <footer className="public-wedding-footer"><span>Com carinho, {partnerOneName} &amp; {partnerTwoName}</span></footer>
  </main>
}

function WeddingGalleryGrid({ photos }) {
  const [openId, setOpenId] = useState(null)
  const gridRef = useRef(null)
  const closeRef = useRef(null)
  const opened = photos.find((photo) => photo.id === openId)

  useEffect(() => {
    if (!openId) return undefined
    const owner = gridRef.current?.ownerDocument
    if (!owner) return undefined
    const previous = owner.activeElement
    const overflow = owner.body.style.overflow
    owner.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event) => { if (event.key === 'Escape') setOpenId(null) }
    owner.addEventListener('keydown', onKey)
    return () => {
      owner.removeEventListener('keydown', onKey)
      owner.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [openId])

  return <div className="gallery-grid" ref={gridRef}>
    {photos.map((photo) => <button type="button" key={photo.id} onClick={() => setOpenId(photo.id)} aria-label={`Ampliar: ${photo.alt}`}><img src={photo.url} alt={photo.alt} loading="lazy" /></button>)}
    {opened && gridRef.current && createPortal(<div className="gallery-viewer" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={() => setOpenId(null)}><button type="button" ref={closeRef} onClick={() => setOpenId(null)}>Fechar</button><img src={opened.url} alt={opened.alt} /></div>, gridRef.current.ownerDocument.body)}
  </div>
}

function WeddingInvitationContent({ config, eventDate, eventTime, events, gifts, giftPresentation, mediaUrl, timezone, showGifts, showPix, rsvpSection, wallSection, preview = false, onOpenGifts, onOpenPix, onCopyPix, weddingUrl = '' }) {
  const giftMode = ['inline', 'page', 'hidden'].includes(config?.giftDisplayMode) ? config.giftDisplayMode : 'hidden'
  const pixMode = ['inline', 'page', 'hidden'].includes(config?.pixDisplayMode) ? config.pixDisplayMode : 'hidden'
  const story = config?.storyMessages?.[config?.language] || config?.storyMessages?.['pt-BR'] || ''
  const details = config?.weddingDetails || {}
  const mergedDressCode = Boolean(details.dressCode && (config?.enabledSections || []).includes('Dress code') && (details.schedule || details.menu))
  const gallery = config?.siteGallery || []
  const carouselPhotos = config?.siteCarouselPhotos || []
  const sectionTitle = (section, fallback) => getSiteSectionTitle(config, section, fallback)
  const orderedSections = orderedSiteSections(config).filter((section) => ORDERABLE_SITE_SECTIONS.includes(section) && (section !== 'Lista de presentes' || showGifts || showPix))
  const sectionContent = {
    'Contagem regressiva': <WeddingCountdown date={eventDate} time={eventTime} timezone={timezone} title={config?.sectionContent?.['Contagem regressiva']?.['pt-BR']?.title} preview={preview} />,
    'Nossa história': story && <section className="public-wedding-story" id="nossa-historia"><span className="eyebrow">{sectionTitle('Nossa história', 'NOSSA HISTÓRIA')}</span><p>{story}</p></section>,
    'Linha do tempo': <WeddingTimelineSection items={config?.timeline || []} mediaUrl={mediaUrl} imageAltTexts={config?.imageAltTexts} title={sectionTitle('Linha do tempo', 'Alguns capítulos de nós')} preview={preview} />,
    'Padrinhos e madrinhas': <WeddingGodparentsSection people={config?.godparents || []} mediaUrl={mediaUrl} imageAltTexts={config?.imageAltTexts} title={sectionTitle('Padrinhos e madrinhas')} />,
    'Mural de recados': wallSection,
    Eventos: <>
      <WeddingEventsSection events={events} timezone={timezone} title={sectionTitle('Eventos', 'Esperamos vocês')} preview={preview} />
      {(details.schedule || details.menu || mergedDressCode) && <section className="public-wedding-details">{details.schedule && <article><span className="eyebrow">ORIENTAÇÕES</span><p>{details.schedule}</p></article>}{mergedDressCode && <article id="dress-code"><span className="eyebrow">{sectionTitle('Dress code', 'TRAJE SUGERIDO')}</span><p>{details.dressCode}</p></article>}{details.menu && <article><span className="eyebrow">CARDÁPIO</span><p>{details.menu}</p></article>}</section>}
    </>,
    Cronograma: events.length > 0 && <WeddingDayScheduleSection events={events} timezone={timezone} title={sectionTitle('Cronograma', 'Momentos da celebração')} />,
    'Dress code': (config?.enabledSections || []).includes('Eventos')
      ? details.dressCode && !(details.schedule || details.menu) && <section className="public-wedding-details" id="dress-code"><article><span className="eyebrow">{sectionTitle('Dress code', 'TRAJE SUGERIDO')}</span><p>{details.dressCode}</p></article></section>
      : (details.dressCode || details.schedule || details.menu) && <section className="public-wedding-details" id="dress-code">{details.dressCode && <article><span className="eyebrow">{sectionTitle('Dress code', 'TRAJE SUGERIDO')}</span><p>{details.dressCode}</p></article>}{details.schedule && <article><span className="eyebrow">ORIENTAÇÕES</span><p>{details.schedule}</p></article>}{details.menu && <article><span className="eyebrow">CARDÁPIO</span><p>{details.menu}</p></article>}</section>,
    'Galeria de fotos': <div id="fotos-do-casal">{config?.siteCarouselEnabled && carouselPhotos.length > 0 && <WeddingPhotoCarousel photos={carouselPhotos} mediaUrl={mediaUrl} autoplay={Boolean(config.siteCarouselAutoplay)} imageAltTexts={config.imageAltTexts} title={sectionTitle('Galeria de fotos', 'Alguns instantes nossos')} />}{gallery.length > 0 && <section className="public-wedding-gallery">{!config?.siteCarouselEnabled && <span className="eyebrow">{sectionTitle('Galeria de fotos', 'FOTOS DO CASAL')}</span>}<WeddingGalleryGrid photos={gallery.map((id) => ({ id, url: mediaUrl(id), alt: imageAltText(config, id, 'Foto do casal') })).filter((photo) => photo.url)} /></section>}</div>,
    'Lista de presentes': (showGifts || showPix) && <div className="public-wedding-giving-sections">{showGifts && (giftMode === 'inline' ? <PublicGiftList gifts={gifts} presentation={giftPresentation} mediaUrl={mediaUrl} imageAltTexts={config?.imageAltTexts} title={sectionTitle('Lista de presentes', 'Um carinho para os noivos')} pix={config?.pix} preview={preview} /> : <section className="public-wedding-display-cta"><span className="eyebrow">LISTA DE PRESENTES</span><h2>{sectionTitle('Lista de presentes', 'Um carinho para os noivos')}</h2>{preview ? <button className="button-primary" type="button" onClick={onOpenGifts}>Ver lista de presentes <ArrowRight size={15} /></button> : <a className="button-primary" href={`${weddingUrl}?pagina=presentes`}>Ver lista de presentes <ArrowRight size={15} /></a>}</section>)}{showPix && (pixMode === 'inline' ? <WeddingPixSection pix={config?.pix || {}} title={sectionTitle('Lista de presentes', 'Um presente com carinho')} preview={preview} onCopy={onCopyPix} /> : <section className="public-wedding-display-cta"><span className="eyebrow">UM PRESENTE COM CARINHO</span><h2>{sectionTitle('Lista de presentes', 'Um presente com carinho')}</h2>{preview ? <button className="button-primary" type="button" onClick={onOpenPix}>Presentear via Pix <ArrowRight size={15} /></button> : <a className="button-primary" href={`${weddingUrl}?pagina=pix`}>Presentear via Pix <ArrowRight size={15} /></a>}</section>)}</div>,
    'Hospedagem e dicas': <WeddingEditorialSection id="hospedagem" label="HOSPEDAGEM E DICAS" title={sectionTitle('Hospedagem e dicas')} body={config?.sectionContent?.['Hospedagem e dicas']?.['pt-BR']?.body} />,
    'Perguntas frequentes': <WeddingEditorialSection id="perguntas-frequentes" label="PERGUNTAS FREQUENTES" title={sectionTitle('Perguntas frequentes')} body={config?.sectionContent?.['Perguntas frequentes']?.['pt-BR']?.body} />,
    Playlist: <WeddingPlaylistSection title={sectionTitle('Playlist')} url={config?.sectionContent?.Playlist?.['pt-BR']?.body} />,
    Vídeo: <WeddingVideoSection title={sectionTitle('Vídeo')} videoUrl={config?.coverVideoId ? mediaUrl(config.coverVideoId) : ''} externalUrl={config?.sectionContent?.Vídeo?.['pt-BR']?.body} />,
    Contato: <WeddingEditorialSection id="contato" label="CONTATO" title={sectionTitle('Contato')} body={config?.sectionContent?.Contato?.['pt-BR']?.body} />,
    'Confirmação de presença': rsvpSection,
  }
  return <>
    {orderedSections.map((section) => <div className={`public-wedding-section-group section-layout-${config?.sectionLayouts?.[section] || 'classic'}`} key={section}>{sectionContent[section]}</div>)}
  </>
}

function WeddingWallSection({ messages = [], slug, preview = false, title = 'Deixe um recado para os noivos' }) {
  const [authorName, setAuthorName] = useState('')
  const [message, setMessage] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/public/weddings/${encodeURIComponent(slug)}/wall-messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorName, message, turnstileToken }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error === 'too_many_requests' ? 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' : result.error === 'security_challenge_unavailable' ? 'O envio está temporariamente indisponível. Tente novamente mais tarde.' : result.error === 'security_challenge_failed' ? 'A verificação de segurança não foi concluída. Tente novamente.' : 'Não foi possível enviar o recado. Tente novamente.')
      setSubmitted(true)
      setAuthorName('')
      setMessage('')
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }

  return <section className="public-wedding-wall" id="mural-de-recados"><span className="eyebrow">MENSAGENS DE CARINHO</span><h2>{title}</h2><p>Os recados passam pela aprovação dos noivos antes de aparecerem aqui.</p>{messages.length > 0 && <div className="public-wedding-wall-list">{messages.map((item) => <article key={item.id}><p>{item.message}</p><strong>{item.authorName}</strong></article>)}</div>}{preview ? <div className="public-wedding-wall-preview"><strong>Uma mensagem de carinho aparecerá aqui</strong><span>Prévia da seção publicada</span></div> : submitted ? <p className="public-wedding-wall-success" role="status">Obrigado pelo carinho. Seu recado foi enviado para aprovação.</p> : <form onSubmit={submit}><label>Seu nome<input value={authorName} onChange={(event) => setAuthorName(event.target.value)} maxLength="80" required /></label><label>Recado<textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength="1200" rows="3" required /></label><TurnstileChallenge action="wedding_message" onToken={setTurnstileToken} resetKey={turnstileReset} />{error && <p className="admin-form-error" role="alert">{error}</p>}<button type="submit" className="button-primary" disabled={busy || !TURNSTILE_SITE_KEY || !turnstileToken}>{busy ? 'Enviando…' : 'Enviar recado'} <MessageCircle size={15} /></button></form>}</section>
}

function WeddingWallModeration({ weddingId }) {
  const [messages, setMessages] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const response = await fetch(`/api/couple/weddings/${encodeURIComponent(weddingId)}/wall-messages`)
    const result = await response.json()
    if (!response.ok) throw new Error('Não foi possível carregar os recados.')
    setMessages(result.messages || [])
  }

  useEffect(() => { load().catch((cause) => setError(friendlyErrorMessage(cause))) }, [weddingId])

  async function updateMessage(messageId, status) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/couple/weddings/${encodeURIComponent(weddingId)}/wall-messages/${encodeURIComponent(messageId)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
      if (!response.ok) throw new Error('Não foi possível atualizar o recado.')
      await load()
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return <section className="role-card guest-wall-moderation"><div className="role-card-heading"><div><span className="eyebrow">MURAL DO SITE</span><h2>Recados dos convidados</h2></div><span className="task-count">{messages.filter((item) => item.status === 'pending').length} aguardando</span></div><p className="team-access-note">Aprovem os recados que desejam exibir no site publicado. Os demais ficam privados.</p>{error && <p className="admin-form-error" role="alert">{error}</p>}{messages.length ? <div className="guest-wall-message-list">{messages.map((item) => <article key={item.id}><div><strong>{item.authorName}</strong><p>{item.message}</p><small>{item.status === 'pending' ? 'Aguardando aprovação' : item.status === 'approved' ? 'Publicado' : 'Recusado'}</small></div>{item.status !== 'approved' && <button type="button" className="button-primary" disabled={busy} onClick={() => updateMessage(item.id, 'approved')}>Aprovar</button>}{item.status !== 'rejected' && <button type="button" className="button-outline" disabled={busy} onClick={() => updateMessage(item.id, 'rejected')}>Recusar</button>}</article>)}</div> : <p className="buffet-empty">Nenhum recado recebido ainda.</p>}</section>
}

function WeddingInvitationRsvp({ title, requestUrl, publicRsvpStatus, publicCredential, rsvpEmailSent, error, eventList, eventId, setEventId, name, setName, email, setEmail, phone, setPhone, attendanceStatus, setAttendanceStatus, companions, maxCompanions, changeCompanion, setCompanions, setTurnstileToken, turnstileToken, turnstileReset, submitRsvp, busy }) {
  return <section className="public-wedding-rsvp" id="confirmar-presenca"><span className="eyebrow">RESPOSTA AO CONVITE</span><h2>{title || 'Vocês poderão estar conosco?'}</h2><p>Respondam para cada evento. O QR individual aparece após a confirmação; acompanhantes precisam de aprovação dos noivos.</p>{requestUrl ? <div className="public-wedding-request-success"><strong>{publicRsvpStatus === 'confirmed' ? 'Presença confirmada' : 'Resposta registrada'}</strong><p>{publicCredential ? rsvpEmailSent ? 'Enviamos seu link individual por e-mail.' : 'Baixe o QR e guarde o link privado para consultar sua confirmação depois.' : 'Sua resposta foi salva. O link abaixo permite consultá-la mais tarde.'}</p>{publicCredential && <CredentialCard credential={publicCredential} />}{error && <p className="admin-form-error" role="alert">{error}</p>}<a className="button-outline" href={requestUrl}>Consultar confirmação e recuperar QR <ArrowRight size={15} /></a><input readOnly value={requestUrl} aria-label="Link privado para consultar a confirmação" onFocus={(event) => event.target.select()} /></div> : <form onSubmit={submitRsvp}>
    <label>Evento<select value={eventId} onChange={(event) => setEventId(event.target.value)} required><option value="">Selecione um evento</option>{eventList.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label>Nome completo<input value={name} onChange={(event) => setName(event.target.value)} maxLength="160" autoComplete="name" required /></label>
    <div className="public-wedding-contact-fields"><label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength="254" autoComplete="email" /></label><label>Telefone<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength="40" autoComplete="tel" /></label><small>Preencham pelo menos um contato para receber e recuperar o QR individual.</small></div>
    <label>Você poderá comparecer?<select value={attendanceStatus} onChange={(event) => { setAttendanceStatus(event.target.value); if (event.target.value === 'declined') setCompanions([]) }}><option value="confirmed">Vou comparecer</option><option value="declined">Não poderei comparecer</option></select></label>
    {attendanceStatus === 'confirmed' && maxCompanions > 0 && <div className="public-wedding-companions"><div><strong>Acompanhantes</strong><span>Os noivos analisarão cada solicitação. O nome é necessário antes da emissão do QR individual.</span></div>{companions.map((person, index) => <fieldset key={index}><legend>Acompanhante {index + 1}</legend><label>Nome, se já souber<input value={person.name} onChange={(event) => changeCompanion(index, { name: event.target.value })} maxLength="160" /></label><div className="public-wedding-contact-fields"><label>E-mail opcional<input value={person.email} onChange={(event) => changeCompanion(index, { email: event.target.value })} maxLength="254" /></label><label>Telefone opcional<input value={person.phone} onChange={(event) => changeCompanion(index, { phone: event.target.value })} maxLength="40" /></label></div></fieldset>)}{companions.length < maxCompanions && <button type="button" className="button-outline" onClick={() => setCompanions((current) => [...current, { name: '', email: '', phone: '' }])}>Solicitar acompanhante</button>}</div>}
    <p className="public-rsvp-credential-note">Após confirmar, seu QR será exibido aqui. Informe um e-mail válido para também receber o link individual.</p><TurnstileChallenge action="rsvp" onToken={setTurnstileToken} resetKey={turnstileReset} />{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary" type="submit" disabled={busy || !eventId || !TURNSTILE_SITE_KEY || !turnstileToken}>{busy ? 'Enviando…' : 'Registrar resposta'} <Check size={15} /></button>
  </form>}</section>
}

function WeddingInvitationRsvpPreview({ events, title }) {
  return <section className="public-wedding-rsvp" id="confirmar-presenca"><span className="eyebrow">RESPOSTA AO CONVITE</span><h2>{title || 'Vocês poderão estar conosco?'}</h2><p>Respondam para cada evento. O QR individual aparece após a confirmação; acompanhantes precisam de aprovação dos noivos.</p><label>Evento<select disabled><option>{events[0]?.name || 'Evento publicado pelos noivos'}</option></select></label><label>Nome completo<input disabled placeholder="Nome do convidado" /></label><div className="public-wedding-contact-fields"><label>E-mail<input disabled placeholder="E-mail" /></label><label>Telefone<input disabled placeholder="Telefone" /></label></div><p className="public-rsvp-credential-note">Informem e-mail ou telefone para receber o link individual e recuperar o QR.</p><label>Você poderá comparecer?<select disabled><option>Vou comparecer</option></select></label><button className="button-primary" type="button" disabled>Registrar resposta <Check size={15} /></button></section>
}

function WeddingPhotoCarousel({ photos, mediaUrl, autoplay, imageAltTexts = {}, title }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const pointerStart = useRef(null)
  const resumeTimer = useRef(null)
  const slideCount = photos.length
  const activePhoto = photos[index % Math.max(slideCount, 1)]
  const activePhotoUrl = activePhoto ? mediaUrl(activePhoto) : ''
  const moveTo = (nextIndex) => setIndex((nextIndex + slideCount) % slideCount)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(media.matches)
    updatePreference()
    media.addEventListener?.('change', updatePreference)
    return () => media.removeEventListener?.('change', updatePreference)
  }, [])

  useEffect(() => {
    setIndex((current) => current % Math.max(slideCount, 1))
    if (!autoplay || reducedMotion || paused || slideCount < 2) return undefined
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slideCount), 5000)
    return () => window.clearInterval(timer)
  }, [autoplay, paused, reducedMotion, slideCount])

  useEffect(() => () => window.clearTimeout(resumeTimer.current), [])

  if (!slideCount || !activePhotoUrl) return null

  const pauseForInteraction = () => {
    if (!autoplay) return
    setPaused(true)
    window.clearTimeout(resumeTimer.current)
    resumeTimer.current = window.setTimeout(() => setPaused(false), 5000)
  }

  const handlePointerDown = (event) => {
    pointerStart.current = event.clientX
    pauseForInteraction()
  }

  const handlePointerUp = (event) => {
    if (pointerStart.current === null) return
    const distance = event.clientX - pointerStart.current
    pointerStart.current = null
    if (Math.abs(distance) > 45) moveTo(index + (distance < 0 ? 1 : -1))
  }

  return <section className="public-wedding-photo-carousel" aria-label="Carrossel de fotos do casal" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onPointerCancel={() => { pointerStart.current = null }} onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.preventDefault(); pauseForInteraction(); moveTo(index - 1) } if (event.key === 'ArrowRight') { event.preventDefault(); pauseForInteraction(); moveTo(index + 1) } }}>
    <span className="eyebrow">FOTOS DO CASAL</span>
    <h2>{title || 'Alguns instantes nossos'}</h2>
    <div className="public-wedding-photo-carousel-stage" aria-live="off">
      <img key={activePhoto} src={activePhotoUrl} alt={resolveImageAlt(imageAltTexts[activePhoto]?.['pt-BR'], `Foto ${index + 1} de ${slideCount}`)} draggable="false" />
      {slideCount > 1 && <><button className="public-wedding-photo-carousel-arrow is-previous" type="button" aria-label="Foto anterior" onClick={() => { pauseForInteraction(); moveTo(index - 1) }}><ArrowLeft size={19} /></button><button className="public-wedding-photo-carousel-arrow is-next" type="button" aria-label="Próxima foto" onClick={() => { pauseForInteraction(); moveTo(index + 1) }}><ArrowRight size={19} /></button></>}
    </div>
    {slideCount > 1 && <div className="public-wedding-photo-carousel-indicators" role="group" aria-label="Escolher foto">{photos.map((photo, photoIndex) => <button key={photo} type="button" className={photoIndex === index ? 'active' : ''} aria-label={`Mostrar foto ${photoIndex + 1}`} aria-current={photoIndex === index ? 'true' : undefined} onClick={() => { pauseForInteraction(); moveTo(photoIndex) }} />)}</div>}
  </section>
}

function WeddingEventsSection({ events, timezone, title, preview = false }) {
  return <section className="public-wedding-events" id="eventos"><span className="eyebrow">A celebração</span><h2>{title || 'Esperamos vocês'}</h2>{events.length ? events.map((event) => <article key={event.id}><div>{event.event_type !== 'other' && <small>{EVENT_TYPE_LABELS[event.event_type] || 'Evento'}</small>}<h3>{event.name}</h3></div><p>{event.starts_at ? formatInviteEventDate(event.starts_at, 'pt-BR', timezone) : 'Data a definir'}</p>{(event.venue_name || event.address) && <div className="public-wedding-event-location">{event.venue_name && <strong>{event.venue_name}</strong>}{event.address && <><span>{event.address}</span><a href={eventMapUrl(event.address)} target={preview ? undefined : '_blank'} rel={preview ? undefined : 'noreferrer'} onClick={preview ? (eventObject) => eventObject.preventDefault() : undefined}>Ver localização <ExternalLink size={14} /></a></>}</div>}</article>) : <p>Os detalhes dos eventos ainda não foram publicados.</p>}</section>
}

function WeddingDayScheduleSection({ events, timezone, title }) {
  const scheduledEvents = sortEventsByStartTime(events)
  return <section className="public-wedding-schedule" id="cronograma-do-dia"><span className="eyebrow">CRONOGRAMA DO DIA</span><h2>{title || 'Momentos da celebração'}</h2><div>{scheduledEvents.map((event) => <article key={event.id}><time dateTime={event.starts_at || undefined}>{event.starts_at ? formatInviteEventDate(event.starts_at, 'pt-BR', timezone) : 'Horário a confirmar'}</time><div><small>{EVENT_TYPE_LABELS[event.event_type] || 'Evento'}</small><h3>{event.name}</h3>{event.venue_name && <p>{event.venue_name}</p>}</div></article>)}</div></section>
}

function WeddingPixSection({ pix, title, preview = false, onCopy }) {
  return <section className="public-wedding-pix" id="pix"><span className="eyebrow">Um presente para celebrar</span><h2>{title || 'Um presente com carinho'}</h2><p>Se desejarem, vocês podem enviar um presente diretamente aos noivos. Copiem a chave e façam a transferência pelo aplicativo do próprio banco.</p>{pix.holderName && <p>Titular: {pix.holderName}</p>}<div className={preview ? 'public-wedding-pix-copy' : ''}><input readOnly aria-label={preview ? 'Prévia da chave Pix' : 'Chave Pix dos noivos'} value={pix.key} onFocus={(event) => event.target.select()} /><button className="button-primary" type="button" disabled={preview} onClick={onCopy}><Copy size={15} /> Copiar chave</button></div><small>A transferência é feita diretamente ao casal; a plataforma não processa pagamentos.</small></section>
}

function WeddingDisplayPage({ kind, href, weddingName, gifts, presentation, mediaUrl, imageAltTexts, pix, preview = false, onBack, onCopy }) {
  return <section className="public-wedding-display-page"><a className="public-wedding-back-link" href={preview ? undefined : href} onClick={preview ? onBack : undefined}><ArrowLeft size={15} /> Voltar ao convite</a><span className="eyebrow">{kind === 'gifts' ? 'LISTA DO CASAMENTO' : 'UM PRESENTE DIRETO AOS NOIVOS'}</span><h1>{kind === 'gifts' ? 'Um carinho para ' : 'Um gesto de carinho para '}{weddingName}</h1>{kind === 'gifts' ? <PublicGiftList gifts={gifts} presentation={presentation} mediaUrl={mediaUrl} imageAltTexts={imageAltTexts} pix={pix} preview={preview} /> : <WeddingPixSection pix={pix} preview={preview} onCopy={onCopy} />}</section>
}

function InvitationPreviewWindow({ device, animationPreset, expanded = false, children }) {
  const frameRef = useRef(null)
  const viewportRef = useRef(null)
  const [frameDocument, setFrameDocument] = useState(null)
  const [scale, setScale] = useState(1)
  const dimensions = { desktop: [1440, 1000], tablet: [820, 1180], mobile: [390, 844] }[device] || [1440, 1000]

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return undefined
    const updateScale = () => {
      const bounds = viewport.getBoundingClientRect()
      setScale(expanded ? Math.min(bounds.width / dimensions[0], bounds.height / dimensions[1], 1) : Math.min(bounds.width / dimensions[0], Math.min(window.innerHeight * (window.innerWidth <= 700 ? 0.55 : 0.76), 760) / dimensions[1], 1))
    }
    const observer = new ResizeObserver(updateScale)
    observer.observe(viewport)
    updateScale()
    return () => observer.disconnect()
  }, [dimensions[0], dimensions[1], expanded])

  useEffect(() => {
    if (!frameDocument || animationPreset === 'Nenhum' || frameDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in frameDocument.defaultView)) return undefined
    const sections = frameDocument.querySelectorAll('.public-wedding-story, .public-wedding-timeline, .public-wedding-countdown, .public-wedding-events, .public-wedding-details, .public-wedding-gallery, .public-wedding-gifts, .public-wedding-pix, .public-wedding-rsvp')
    sections.forEach((section) => section.classList.add('invite-section-reveal'))
    const observer = new frameDocument.defaultView.IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }), { threshold: 0.12 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [frameDocument, animationPreset, children])

  function prepareFrame() {
    const frame = frameRef.current
    const doc = frame?.contentDocument
    if (!doc) return
    doc.querySelectorAll('[data-preview-styles]').forEach((node) => node.remove())
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((source) => {
      const copy = source.cloneNode(true)
      copy.setAttribute('data-preview-styles', '')
      doc.head.appendChild(copy)
    })
    setFrameDocument(doc.getElementById('invitation-preview-root') ? doc : null)
  }

  const width = dimensions[0] * scale
  const height = dimensions[1] * scale
  const frameStyle = { width: `${dimensions[0]}px`, height: `${dimensions[1]}px`, transform: `scale(${scale})`, transformOrigin: 'top left' }
  const srcDoc = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><base href="${window.location.origin}/"></head><body style="margin:0;overflow-x:hidden"><div id="invitation-preview-root"></div></body></html>`

  return <div ref={viewportRef} className="invitation-preview-viewport" style={expanded ? undefined : { height: `${Math.max(Math.round(height), 120)}px`, minHeight: 0 }} aria-label={`Prévia do convite em ${device === 'mobile' ? 'celular' : device === 'tablet' ? 'tablet' : 'desktop'}`}><div className="invitation-preview-scaled-frame" style={{ width: `${width}px`, height: `${height}px` }}><iframe ref={frameRef} title={`Prévia do convite em ${device}`} srcDoc={srcDoc} onLoad={prepareFrame} style={frameStyle} /></div>{frameDocument && createPortal(<div className={`invitation-preview-document browser-frame device-${device}`}><div className="browser-bar"><span /><span /><span /><div>convite do casal</div><ExternalLink size={12} /></div>{children}</div>, frameDocument.getElementById('invitation-preview-root'))}</div>
}

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAFZgkIUFzXNjKhsH'
const ACCOUNT_EMAIL_SESSION_KEY = 'wedding-account-email'

function readRememberedAccountEmail() {
  try {
    return window.sessionStorage.getItem(ACCOUNT_EMAIL_SESSION_KEY) || ''
  } catch {
    return ''
  }
}

function rememberAccountEmail(email) {
  try {
    if (email.trim()) window.sessionStorage.setItem(ACCOUNT_EMAIL_SESSION_KEY, email.trim())
    else window.sessionStorage.removeItem(ACCOUNT_EMAIL_SESSION_KEY)
  } catch {
    return
  }
}

function friendlyErrorMessage(error, fallback = 'Não foi possível concluir esta etapa. Confira a conexão e tente novamente.') {
  const message = String(error?.message || '').trim()
  if (!message || /^[a-z][a-z0-9_-]*$/i.test(message) || /^(not found|internal server error|bad gateway|service unavailable|failed to fetch|load failed|networkerror|unexpected token|unexpected end of json)/i.test(message) || /\b(400|401|403|404|409|422|429|500|502|503)\b/.test(message)) return fallback
  return message
}
// Deixa no console do navegador o código real do erro (a tela mostra só a mensagem amigável).
function reportClientError(scope, error) {
  console.error(`[Meu Altar] erro em ${scope}`, { codigo: String(error?.message || error).slice(0, 200), tipo: error?.name || typeof error })
}
let turnstileScriptPromise

function loadTurnstileScript() {
  if (window.turnstile) return Promise.resolve()
  if (turnstileScriptPromise) return turnstileScriptPromise
  turnstileScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.defer = true
    script.onload = resolve
    script.onerror = () => {
      turnstileScriptPromise = null
      reject(new Error('turnstile_script_unavailable'))
    }
    document.head.append(script)
  })
  return turnstileScriptPromise
}

function parseGuestCsv(source) {
  const text = source.replace(/^\uFEFF/, '')
  const firstLine = text.split(/\r?\n/, 1)[0] || ''
  let commaCount = 0
  let semicolonCount = 0
  let quoted = false
  for (let index = 0; index < firstLine.length; index += 1) {
    if (firstLine[index] === '"' && firstLine[index + 1] === '"' && quoted) index += 1
    else if (firstLine[index] === '"') quoted = !quoted
    else if (!quoted && firstLine[index] === ',') commaCount += 1
    else if (!quoted && firstLine[index] === ';') semicolonCount += 1
  }
  const delimiter = semicolonCount > commaCount ? ';' : ','
  const records = []
  let row = []
  let field = ''
  quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (character === '"' && quoted && text[index + 1] === '"') {
      field += '"'
      index += 1
    } else if (character === '"') {
      quoted = !quoted
    } else if (!quoted && character === delimiter) {
      row.push(field)
      field = ''
    } else if (!quoted && (character === '\n' || character === '\r')) {
      if (character === '\r' && text[index + 1] === '\n') index += 1
      row.push(field)
      if (row.some((value) => value.trim())) records.push(row)
      row = []
      field = ''
    } else {
      field += character
    }
  }
  if (quoted) throw new Error('O CSV contém aspas sem fechamento.')
  row.push(field)
  if (row.some((value) => value.trim())) records.push(row)
  if (records.length < 2) throw new Error('O CSV precisa ter um cabeçalho e ao menos um convidado.')
  const normalizeHeader = (value) => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
  const headers = records[0].map(normalizeHeader)
  const columns = {
    name: ['nome', 'name'],
    email: ['email', 'e_mail'],
    phone: ['telefone', 'phone', 'celular'],
    groupName: ['grupo', 'group', 'group_name'],
    partySize: ['pessoas', 'party_size', 'acompanhantes'],
    guestType: ['perfil', 'tipo', 'guest_type'],
    dietaryNotes: ['restricao_alimentar', 'restricoes_alimentares', 'dietary_notes'],
  }
  const indexes = Object.fromEntries(Object.entries(columns).map(([key, aliases]) => [key, headers.findIndex((header) => aliases.includes(header))]))
  if (indexes.name < 0) throw new Error('Inclua uma coluna nome ou name no cabeçalho.')
  return records.slice(1).map((record) => {
    const read = (key) => indexes[key] < 0 ? '' : record[indexes[key]]?.trim() || ''
    const profile = read('guestType').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    const count = read('partySize')
    return {
      name: read('name'),
      email: read('email'),
      phone: read('phone'),
      groupName: read('groupName'),
      partySize: count ? Number(count) : 1,
      guestType: profile.includes('padr') || profile === 'godparent' ? 'godparent' : profile && !['convidado', 'guest'].includes(profile) ? profile : 'guest',
      dietaryNotes: read('dietaryNotes'),
    }
  })
}

function createOpaqueToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

async function requestWithRecentMfa(request, path, options, requestPrompt) {
  try {
    return await request(path, options)
  } catch (cause) {
    if (cause.message !== 'recent_mfa_required') throw cause
    const code = await requestPrompt({ title: 'Confirme sua identidade', message: 'Digite o código de seis dígitos do autenticador para continuar.', label: 'Código do autenticador', type: 'text', confirmLabel: 'Confirmar código' })
    if (!code) throw new Error('mfa_reauthentication_cancelled')
    await request('/api/auth/mfa/reauth', { method: 'POST', body: JSON.stringify({ code }) })
    return request(path, options)
  }
}

function parseBrlCents(value) {
  const source = String(value ?? '').trim()
  const normalized = source.includes(',') ? source.replace(/\./g, '').replace(',', '.') : source
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null
  const [reais, cents = ''] = normalized.split('.')
  const total = Number(reais) * 100 + Number(cents.padEnd(2, '0'))
  return Number.isSafeInteger(total) ? total : null
}

function formatBrlCents(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value / 100)
}

function openCheckinStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('wedding-checkin', 2)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains('rosters')) database.createObjectStore('rosters', { keyPath: 'eventId' })
      if (!database.objectStoreNames.contains('entries')) {
        const entries = database.createObjectStore('entries', { keyPath: 'id' })
        entries.createIndex('eventId', 'eventId')
      }
      if (!database.objectStoreNames.contains('staff')) database.createObjectStore('staff', { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function deleteOfflineRecord(storeName, id) {
  const database = await openCheckinStore()
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).delete(id)
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

async function storeOfflineRoster(eventId, guests, walkIns) {
  const database = await openCheckinStore()
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('rosters', 'readwrite')
    transaction.objectStore('rosters').put({ eventId, guests, walkIns, savedAt: Date.now() })
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

async function readOfflineRoster(eventId) {
  const database = await openCheckinStore()
  const result = await new Promise((resolve, reject) => {
    const request = database.transaction('rosters').objectStore('rosters').get(eventId)
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
  database.close()
  if (!result) return null
  if (Date.now() - result.savedAt > 7 * 24 * 60 * 60 * 1000) {
    await deleteOfflineRecord('rosters', eventId)
    return null
  }
  return result
}

async function storeOfflineEvents(events) {
  const database = await openCheckinStore()
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('staff', 'readwrite')
    transaction.objectStore('staff').put({ id: 'event-list', events, savedAt: Date.now() })
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

async function readOfflineEvents() {
  const database = await openCheckinStore()
  const result = await new Promise((resolve, reject) => {
    const request = database.transaction('staff').objectStore('staff').get('event-list')
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
  database.close()
  if (!result) return null
  if (Date.now() - result.savedAt > 7 * 24 * 60 * 60 * 1000) {
    await deleteOfflineRecord('staff', 'event-list')
    return null
  }
  return result
}

async function storeOfflineCheckin(entry) {
  const database = await openCheckinStore()
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('entries', 'readwrite')
    transaction.objectStore('entries').put(entry)
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

async function readOfflineCheckins(eventId) {
  const database = await openCheckinStore()
  const result = await new Promise((resolve, reject) => {
    const request = database.transaction('entries').objectStore('entries').index('eventId').getAll(eventId)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  database.close()
  return result
}

async function readAllOfflineCheckins() {
  const database = await openCheckinStore()
  const result = await new Promise((resolve, reject) => {
    const request = database.transaction('entries').objectStore('entries').getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  database.close()
  return result
}

function clearOfflineCheckinData() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase('wedding-checkin')
    request.onsuccess = resolve
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('offline_data_in_use'))
  })
}

async function removeOfflineCheckins(ids) {
  if (!ids.length) return
  const database = await openCheckinStore()
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('entries', 'readwrite')
    ids.forEach((id) => transaction.objectStore('entries').delete(id))
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

async function hashInvitationToken(token) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))
  let binary = ''
  digest.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function IdentityDialog({ config, onResolve }) {
  const [value, setValue] = useState('')
  const input = useRef(null)
  const [message, supplementalMessage] = config.message.split('\n\n', 2)

  useEffect(() => {
    if (config.type === 'prompt') input.current?.focus()
    const handleKey = (event) => {
      if (event.key === 'Escape') onResolve(config.type === 'prompt' ? null : false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [config.type, onResolve])

  function submit(event) {
    event.preventDefault()
    onResolve(config.type === 'prompt' ? value.trim() || null : true)
  }

  return <div className="identity-dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onResolve(config.type === 'prompt' ? null : false)}><form className={`identity-dialog${config.type === 'confirm' ? ' identity-dialog-confirm' : ''}`} role="alertdialog" aria-modal="true" aria-labelledby="identity-dialog-title" onSubmit={submit}>
    <h2 id="identity-dialog-title">{config.title}</h2>
    <p>{message}</p>
    {supplementalMessage && <p className="identity-dialog-notice">{supplementalMessage}</p>}
    {config.type === 'prompt' && <label className="identity-dialog-field">{config.label}<input ref={input} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" value={value} onChange={(event) => setValue(event.target.value.replace(/\D/g, '').slice(0, 6))} required /></label>}
    <div className="identity-dialog-actions"><button type="button" className="button-outline" onClick={() => onResolve(config.type === 'prompt' ? null : false)}>Cancelar</button><button type="submit" className={config.danger ? 'identity-dialog-danger' : 'button-primary'}>{config.confirmLabel || 'Continuar'}</button></div>
  </form></div>
}

function App() {
  const [view, setView] = useState(resolveCurrentView)

  useEffect(() => {
    const robotsMeta = document.querySelector('meta[name="robots"]')
    if (view !== 'public-wedding') {
      robotsMeta?.remove()
      return
    }
    const meta = robotsMeta || document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    if (!robotsMeta) document.head.append(meta)
    return () => meta.remove()
  }, [view])
  const [toast, setToast] = useState('')
  const [dialog, setDialog] = useState(null)
  const dialogResolver = useRef(null)

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2400)
  }

  function askDialog(options) {
    return new Promise((resolve) => {
      dialogResolver.current = resolve
      setDialog(options)
    })
  }

  function finishDialog(value) {
    dialogResolver.current?.(value)
    dialogResolver.current = null
    setDialog(null)
  }

  function confirmAction(message, title = 'Confirmar ação', confirmLabel = 'Confirmar', danger = false) {
    return askDialog({ type: 'confirm', title, message, confirmLabel, danger })
  }

  function promptAction(options) {
    return askDialog({ ...options, type: 'prompt' })
  }

  function navigateView(nextView) {
    const keepLocalTest = window.__APP_DEMO_MODE__ === true && new URLSearchParams(window.location.search).has('teste-local')
    const paths = { dashboard: '/painel', 'guest-portal': '/convidado', godparent: '/padrinhos', 'event-staff': '/equipe', superadmin: '/superadmin', 'public-wedding': '/casamento/ana-e-caio' }
    const path = paths[nextView]
    const keepInvitation = ['guest-portal', 'godparent'].includes(nextView) && window.location.hash.startsWith('#convite/')
    const testQuery = keepLocalTest ? '?teste-local=1' : ''
    const invitationHash = keepInvitation ? window.location.hash : keepLocalTest && ['guest-portal', 'godparent'].includes(nextView) ? '#convite/convite-de-teste-local' : ''
    if (path) window.history.pushState({}, '', `${path}${testQuery}${invitationHash}`)
    setView(nextView)
  }

  useEffect(() => {
    const syncView = () => setView(resolveCurrentView())
    window.addEventListener('popstate', syncView)
    return () => window.removeEventListener('popstate', syncView)
  }, [])

  return (
    <main className="app-shell">
      {view === 'dashboard' && <CouplePanel notify={notify} confirmAction={confirmAction} />}
      {view === 'public-customizer' && <PublicSiteCustomizer />}
      {view === 'help-center' && <HelpCenter />}
      {view === 'couple-signup' && <CoupleSignup />}
      {view === 'email-confirmation' && <CoupleEmailConfirmation />}
      {view === 'password-reset-request' && <PasswordResetRequest />}
      {view === 'password-reset' && <PasswordReset />}
      {view === 'team-invitation' && <TeamInvitationAcceptance />}
      {view === 'customization-study' && <CustomizationStudy />}
      {view === 'guest-portal' && <GuestPortal notify={notify} setView={navigateView} />}
      {view === 'public-wedding' && <GeneralWeddingSite notify={notify} />}
      {view === 'open-camera' && <OpenCamera Challenge={TurnstileChallenge} />}
      {view === 'guest-pass' && <GuestPass />}
      {view === 'attendance-request' && <AttendanceRequestPortal notify={notify} confirmAction={confirmAction} />}
      {view === 'godparent' && <GodparentPortal notify={notify} />}
      {view === 'event-staff' && <EventStaffPanel notify={notify} />}
      {view === 'superadmin' && <SuperAdminPanel notify={notify} promptAction={promptAction} />}
      {view === 'not-found' && <RoleFrame icon={CircleHelp} eyebrow="PÁGINA NÃO ENCONTRADA" title="Vamos voltar ao caminho." description="Este endereço não está disponível. Acesse o início ou entre na sua conta para continuar." publicPage secureName={PRODUCT_NAME} secureFooter="Acesso seguro" headerAction={<a className="button-outline" href="/">Ir para o início</a>}><section className="role-card"><a className="button-primary" href="/painel">Entrar no painel <ArrowRight size={15} /></a></section></RoleFrame>}
      {toast && <div className="toast" role="status"><Check size={16} /> {toast}</div>}
      {dialog && <IdentityDialog key={`${dialog.title}-${dialog.type}`} config={dialog} onResolve={finishDialog} />}
    </main>
  )
}

function CustomizationStudy() {
  const [option, setOption] = useState('atelier')
  const [device, setDevice] = useState('desktop')
  const isAtelier = option === 'atelier'
  const steps = ['Foto e vídeo', 'Identidade visual', 'Texto do convite', 'Detalhes do site']
  const preview = <div className={'study-preview-device study-device-' + device}>
    <div className="study-browser-bar"><i /><i /><i /><span>convite-do-casal</span></div>
    <div className="study-cover">
      <div className="study-cover-image-placeholder"><Flower2 size={25} /><span>Área da foto escolhida pelo casal</span></div>
      <div><small>Data e horário do casamento</small><h3>Nome do casal</h3><p>Uma mensagem escrita por vocês.</p><span className="study-preview-action">Ver detalhes do convite <ArrowRight size={14} /></span></div>
    </div>
    <div className="study-preview-links"><span>Evento</span><i>·</i><span>Nossa história</span><i>·</i><span>Presença</span></div>
  </div>
  const sectionCards = <>
    <section className="study-paper-card study-photo-card">
      <div className="study-card-heading"><span className="study-number">01</span><div><small>PRIMEIRO PASSO</small><h3>Foto e mídia</h3></div><Camera size={19} /></div>
      <p>Escolham as imagens e definam onde cada foto aparece no convite.</p>
      <a className="study-upload" href="/criar-site"><Camera size={17} /> Abrir o personalizador real <ArrowRight size={14} /></a>
      <div className="study-mini-gallery" aria-label="Destinos de fotos no convite"><span>Capa</span><span>Carrossel da capa</span><span>Carrossel interno</span><span>Galeria</span></div>
    </section>
    <section className="study-paper-card">
      <div className="study-card-heading"><span className="study-number">02</span><div><small>IDENTIDADE</small><h3>Jardim editorial</h3></div><Flower2 size={19} /></div>
      <p>Direção visual aprovada para o piloto, com tons suaves e leitura confortável.</p>
      <div className="study-theme-row" aria-label="Tema visual aprovado"><div className="study-theme selected"><span className="study-theme-art study-theme-garden">A <i>&</i> B</span><strong>Jardim editorial</strong><Check size={16} /></div></div>
      <span className="study-field-label">Paleta do jardim</span><div className="study-swatches"><i /><i /><i /><i /><i /><span>Oliva e areia</span></div>
    </section>
    <section className="study-paper-card study-copy-card">
      <div className="study-card-heading"><span className="study-number">03</span><div><small>RECADO DE ABERTURA</small><h3>Mensagem do casal</h3></div><Pencil size={18} /></div>
      <p>O personalizador real permite escrever o texto que aparece no convite.</p>
      <div className="study-input-preview">Exemplo de mensagem escolhida pelo casal.</div>
      <span className="study-inline-hint"><Check size={14} /> Texto ilustrativo; esta página não salva alterações</span>
    </section>
    <section className="study-paper-card study-details-card">
      <div className="study-card-heading"><span className="study-number">04</span><div><small>SEÇÕES DO SITE</small><h3>Escolham o que mostrar</h3></div><Heart size={18} /></div>
      <p>Ativem as partes que fazem sentido para vocês. Data e horário vêm dos eventos cadastrados.</p>
      <div className="study-content-chips" aria-label="Exemplos de seções"><span>Nossa história</span><span>Eventos</span><span>Fotos</span><span>Presença</span></div>
    </section>
  </>
  const previewControls = <div>{[['desktop', Monitor], ['tablet', Tablet], ['mobile', Smartphone]].map(([size, Icon]) => <button key={size} className={device === size ? 'selected' : ''} type="button" aria-label={'Prévia ' + size} aria-pressed={device === size} onClick={() => setDevice(size)}><Icon size={16} /></button>)}</div>
  return <div className="customization-study">
    <header className="study-header"><a className="study-brand" href="/"><span>e<span>&</span>t</span><strong>Estudo do editor</strong></a><span>DEMONSTRAÇÃO ILUSTRATIVA</span><a href="/painel">Voltar ao painel <ArrowRight size={15} /></a></header>
    <main className="study-main">
      <div className="study-intro"><span className="study-kicker"><Flower2 size={15} /> JARDIM EDITORIAL · PERSONALIZAÇÃO</span><h1>Um editor com cara de celebração.</h1><p>Esta demonstração mostra a organização do personalizador, sem enviar fotos nem salvar alterações. A direção visual segue a identidade aprovada.</p></div>
      <div className="study-option-tabs" role="group" aria-label="Alternativas de organização do editor"><button type="button" aria-pressed={isAtelier} className={isAtelier ? 'selected' : ''} onClick={() => setOption('atelier')}><span>01</span><strong>Ateliê do convite</strong><small>Etapas e prévia ao lado</small></button><button type="button" aria-pressed={!isAtelier} className={!isAtelier ? 'selected' : ''} onClick={() => setOption('caderno')}><span>02</span><strong>Caderno do casal</strong><small>Blocos agrupados por tema</small></button></div>
      {isAtelier ? <section className="study-editor study-editor-atelier" aria-label="Demonstração Ateliê do convite">
        <aside className="study-steps"><span className="study-kicker">MONTEM A CELEBRAÇÃO</span><h2>Seu convite,<br />do seu jeito.</h2><nav>{steps.map((step, index) => <div className={index === 0 ? 'current' : ''} key={step}><span>{index + 1}</span>{step}{index === 0 && <i>Exemplo</i>}</div>)}</nav><div className="study-steps-note"><Flower2 size={18} /><span>No personalizador real, revisem a prévia antes de publicar.</span></div></aside>
        <div className="study-controls"><div className="study-controls-heading"><div><span className="study-kicker">ETAPA 1 DE 4</span><h2>Comecem pelas fotos</h2></div><span>Prévia sem salvar</span></div><div className="study-control-grid">{sectionCards}</div><div className="study-next-row"><span><Check size={15} /> A foto pode ser adicionada depois</span><a href="/criar-site">Abrir personalizador <ArrowRight size={15} /></a></div></div>
        <aside className="study-live-preview"><div className="study-live-heading"><span><i /> PRÉVIA DEMONSTRATIVA</span>{previewControls}</div>{preview}<p>A tela do convite é ilustrativa. Use o personalizador para ver os dados reais do casal.</p></aside>
      </section> : <section className="study-editor study-editor-notebook" aria-label="Demonstração Caderno do casal">
        <div className="study-notebook-top"><div><span className="study-kicker"><Flower2 size={14} /> ORGANIZAÇÃO DO CONVITE</span><h2>Uma história que começa<br />pelo convite.</h2><p>Os dados reais do casamento são configurados no personalizador, não nesta demonstração.</p></div><div className="study-notebook-cover">{preview}</div></div>
        <div className="study-notebook-progress"><span>Etapas do personalizador</span><div><i /></div><small>Exemplo · etapa 1 de 4</small></div>
        <div className="study-notebook-grid">{sectionCards}</div>
        <div className="study-next-row"><span><Check size={15} /> Esta demonstração não salva alterações</span><a href="/criar-site">Abrir personalizador <ArrowRight size={15} /></a></div>
      </section>}
      <p className="study-footer">Demonstração ilustrativa do editor</p>
    </main>
  </div>
}

function resolveCurrentView() {
  const path = window.location.pathname
  if (path === '/estudo-personalizacao') return 'customization-study'
  if (path === '/superadmin' || path.startsWith('/superadmin/')) return 'superadmin'
  if (path === '/cadastro') return 'couple-signup'
  if (path === '/criar-site') return 'public-customizer'
  if (path === '/ajuda') return 'help-center'
  if (path === '/painel/demo' || path === '/site-casal-demo') return 'not-found'
  if (path === '/confirmar-email' || window.location.hash.startsWith('#confirmar-email/')) return 'email-confirmation'
  if (path === '/confirmar-presenca') return 'attendance-request'
  if (path === '/fotos') return 'open-camera'
  if (path === '/passe') return 'guest-pass'
  if (path.startsWith('/casamento/') || (path === '/' && weddingSlug(window.location.hostname))) return 'public-wedding'
  if (path === '/recuperar-senha') return 'password-reset-request'
  if (path === '/redefinir-senha' || window.location.hash.startsWith('#redefinir-senha/')) return 'password-reset'
  if (path === '/painel') return 'dashboard'
  if (path === '/equipe' || path === '/entrada') return 'event-staff'
  if (path === '/convidado' || path === '/convidados') return 'guest-portal'
  if (path === '/padrinho' || path === '/padrinhos') return 'godparent'
  if (path === '/pre-entrada') {
    window.history.replaceState({}, '', `/equipe${window.location.search}${window.location.hash}`)
    return 'event-staff'
  }
  if (window.location.hash.startsWith('#aceitar-equipe/')) return 'team-invitation'
  if (window.location.hash.startsWith('#convite/')) return 'guest-portal'
  return 'not-found'
}

function HelpCenter() {
  return <RoleFrame icon={CircleHelp} eyebrow="AJUDA" title="O que você precisa fazer?" description="Atalhos diretos para as etapas mais comuns." className="help-center-page" publicPage secureName="Ajuda" secureFooter="Suporte da plataforma" headerAction={<a className="button-outline" href="/">Voltar ao início</a>}>
    <section className="role-card help-center-directory" aria-label="Ações da conta">
      <span className="eyebrow">ATALHOS DA CONTA</span>
    <nav className="help-center-links"><a href="/cadastro"><span><strong>Criar acesso do casal</strong><small>Começar a montar o convite</small></span><ArrowRight size={17} /></a><a href="/painel"><span><strong>Entrar no painel</strong><small>Abrir o espaço do casamento</small></span><ArrowRight size={17} /></a><a href="/painel#tour"><span><strong>Reabrir o tour do painel</strong><small>Rever cada área com avançar e voltar</small></span><ArrowRight size={17} /></a><a href="/recuperar-senha"><span><strong>Recuperar senha</strong><small>Receber um link por e-mail</small></span><ArrowRight size={17} /></a></nav>
    </section>
    <section className="role-card help-center-topics" id="tutorial-inicial"><span className="eyebrow">TUTORIAL INICIAL · PODE SER REABERTO</span><h2>Preparem o convite em etapas</h2><ol><li><strong>Comecem o rascunho.</strong> Escolham foto, tema e mensagem em <a href="/criar-site">Criar meu site</a>. Vocês podem continuar sem foto e voltar depois.</li><li><strong>Completem os dados do casal.</strong> No painel, abram Aparência para conferir os nomes e Eventos para completar datas e horários.</li><li><strong>Organizem a celebração.</strong> Cadastrem eventos, convidados e grupos; orientações de padrinhos ficam junto dos convidados.</li><li><strong>Revisem antes de compartilhar.</strong> Salvem o rascunho, confiram a prévia e publiquem quando estiver pronta. Cada convidado usa o próprio link.</li><li><strong>Voltem à Ajuda quando precisarem.</strong> Este tutorial permanece disponível nesta página.</li></ol><a className="button-primary" href="/criar-site">Começar meu rascunho <ArrowRight size={15} /></a></section>
    <section className="role-card help-center-support"><span className="eyebrow">AINDA PRECISA DE AJUDA?</span><p>Envie o endereço da página e diga em que etapa parou.</p><div className="help-center-actions"><a className="button-outline" href="mailto:henriquesouza1832001@gmail.com"><Mail size={15} /> E-mail</a><a className="button-outline" href="https://wa.me/5531988924409" target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a></div></section>
  </RoleFrame>
}

function ThemePicker({ theme, setTheme, compact = false, limit = THEMES.length, partnerOneName = 'Seus nomes', partnerTwoName = 'seu par' }) {
  const [showAll, setShowAll] = useState(false)
  const visibleThemes = showAll ? THEMES : THEMES.slice(0, limit)
  return (
    <div className={`theme-picker ${compact ? 'theme-picker-compact' : ''}`} aria-label="Escolha uma opção visual">
      {!compact && <div className="theme-picker-intro"><span className="eyebrow">NOVE TEMAS DE PARTIDA</span><span className="theme-picker-caption">A estrutura é a mesma; cores, tipografia e detalhes mudam.</span></div>}
      <div className="theme-options">
        {visibleThemes.map((item, index) => (
          <button className={`theme-option ${theme === item.id ? 'active' : ''}`} key={item.id} onClick={() => setTheme(item.id)} aria-pressed={theme === item.id}>
            <span className={`theme-option-preview preview-${item.id}`} style={{ '--theme-ink': item.colors[0], '--theme-accent': item.colors[1], '--theme-paper': item.colors[2], '--theme-font-heading': SITE_FONT_PAIRS[THEME_PRESETS[item.id]?.fontPair]?.[0] || SITE_FONT_PAIRS['Clássico editorial'][0] }}><b>{coupleMonogram(partnerOneName, partnerTwoName)}</b><em /></span>
            <span className="theme-option-copy"><strong>{item.name}</strong>{!compact && <small>{item.note}</small>}</span>
            {theme === item.id && <Check size={15} className="theme-option-check" />}
            {index === 0 && compact && <span className="theme-popular">Base</span>}
          </button>
        ))}
      </div>
      {THEMES.length > limit && <button type="button" className="theme-picker-more" onClick={() => setShowAll((current) => !current)}>{showAll ? 'Mostrar menos estilos' : 'Ver todos os estilos'}</button>}
    </div>
  )
}

function homeCoverLook(config) {
  const theme = THEMES.find((item) => item.id === config?.theme) || THEMES[0]
  const [headingFont, bodyFont] = resolveSiteFonts(config, SITE_FONT_PAIRS, THEME_PRESETS[theme.id]?.fontPair || 'Clássico editorial')
  const desktop = config?.coverImagePositionDesktop || config?.coverImagePosition || 'center'
  return {
    headingFont,
    bodyFont,
    script: headingFont.includes('cursive'),
    shade: (config?.coverOverlayOpacity ?? 45) / 130,
    positionDesktop: desktop,
    positionMobile: config?.coverImagePositionMobile || desktop,
    imageStyle: coverImageStyle(config || {}),
    textAlign: config?.coverTextAlign || 'center',
    textPosition: config?.coverTextPosition || 'center',
  }
}

function cameraPosterStyle(config) {
  const theme = THEMES.find((item) => item.id === config?.theme) || THEMES[0]
  const palettes = getThemePalettes(theme, config?.customAccent)
  const [headingFont, bodyFont] = resolveSiteFonts(config, SITE_FONT_PAIRS, THEME_PRESETS[theme.id]?.fontPair || 'Clássico editorial')
  const { x, y } = resolveCoverFraming(config)
  return { palette: palettes[config?.paletteIndex] || palettes[0], headingFont, bodyFont, photoId: config?.coverPhotoId || null, focusX: (x ?? 50) / 100, focusY: (y ?? 50) / 100 }
}

function coupleMonogram(partnerOneName, partnerTwoName) {
  const initial = (name, fallback) => {
    const value = String(name || '').trim()
    if (!value || ['seus nomes', 'seu par', 'nome'].includes(value.toLocaleLowerCase('pt-BR'))) return fallback
    return Array.from(value)[0].toLocaleUpperCase('pt-BR')
  }
  return `${initial(partnerOneName, 'A')} & ${initial(partnerTwoName, 'R')}`
}

function TotpSetupQr({ enrollment }) {
  const [qrCode, setQrCode] = useState('')

  useEffect(() => {
    let active = true
    setQrCode('')
    QRCode.toDataURL(enrollment.uri, { width: 224, margin: 2, errorCorrectionLevel: 'M' }).then((value) => {
      if (active) setQrCode(value)
    }).catch(() => {
      if (active) setQrCode('')
    })
    return () => { active = false }
  }, [enrollment.uri])

  return <div className="totp-setup-qr">
    <p className="admin-mfa-instructions">Escaneie este QR code com Google Authenticator, Microsoft Authenticator ou outro aplicativo compatível.</p>
    {qrCode ? <img src={qrCode} alt="QR code para configurar o autenticador" width="224" height="224" /> : <p className="admin-mfa-instructions">Preparando o QR code…</p>}
    <details><summary>Precisa configurar manualmente?</summary><div><p className="admin-mfa-instructions">Digite esta chave no aplicativo autenticador.</p><code>{enrollment.secret}</code></div></details>
  </div>
}

const PUBLIC_SITE_DRAFT_KEY = 'wedding-site-customizer-draft'

function readPublicSiteDraft() {
  try {
    const draft = JSON.parse(window.localStorage.getItem(PUBLIC_SITE_DRAFT_KEY) || '{}')
    return draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : {}
  } catch {
    return {}
  }
}

function GuestCameraSettings({ settings = DEFAULT_SITE_CONFIG.guestCamera, onChange, id }) {
  const camera = { ...DEFAULT_SITE_CONFIG.guestCamera, ...settings }
  return <section className="guest-camera-settings" id={id}><div><span className="eyebrow">LEMBRANÇAS DOS CONVIDADOS</span><h3>Uma câmera para o álbum</h3><p>As fotos são espontâneas: ao tirar, cada imagem é enviada direto para o álbum compartilhado. O limite é total para o casamento, sem cota por convidado.</p></div><label className="guest-camera-toggle"><input type="checkbox" checked={camera.enabled} onChange={(event) => onChange({ ...camera, enabled: event.target.checked })} /><span>Ativar a câmera do casamento</span></label>{camera.enabled && <label className="font-pair-label">Limite total do álbum<input type="number" min="1" max="300" step="1" value={camera.photoLimit} onChange={(event) => { const photoLimit = Number(event.target.value); if (Number.isInteger(photoLimit) && photoLimit >= 1 && photoLimit <= 300) onChange({ ...camera, photoLimit }) }} /><small>Escolham o total que desejam, até 300 fotos. Todos os convidados compartilham esse limite.</small></label>}<small>Antes da primeira foto, cada convidado autoriza o envio automático. As fotos ficam privadas para o casal.</small></section>
}

function PublicSiteCustomizer() {
  const savedDraft = readPublicSiteDraft()
  const [draft, setDraft] = useState(() => ({
    partnerOneName: '',
    partnerTwoName: '',
    eventDate: '',
    ...savedDraft,
    siteConfig: { ...DEFAULT_SITE_CONFIG, ...savedDraft.siteConfig, customAccent: isValidCustomAccent(savedDraft.siteConfig?.customAccent) ? savedDraft.siteConfig.customAccent : null, coverLayout: ['full', 'split', 'arch'].includes(savedDraft.siteConfig?.coverLayout) ? savedDraft.siteConfig.coverLayout : (THEME_PRESETS[savedDraft.siteConfig?.theme] || THEME_PRESETS.garden).coverLayout, coverMessages: { ...DEFAULT_SITE_CONFIG.coverMessages, ...savedDraft.siteConfig?.coverMessages }, storyMessages: { ...DEFAULT_SITE_CONFIG.storyMessages, ...savedDraft.siteConfig?.storyMessages }, weddingDetails: { schedule: savedDraft.siteConfig?.weddingDetails?.schedule || '', menu: savedDraft.siteConfig?.weddingDetails?.menu || '', dressCode: savedDraft.siteConfig?.weddingDetails?.dressCode || '' } },
  }))
  const [saved, setSaved] = useState(true)
  const [device, setDevice] = useState('desktop')
  const [wizardStep, setWizardStep] = useState('invite')
  const [showAllThemes, setShowAllThemes] = useState(false)
  const theme = THEMES.find((item) => item.id === draft.siteConfig.theme) || THEMES[0]
  const palettes = getThemePalettes(theme, draft.siteConfig.customAccent)
  const paletteNames = getThemePaletteNames(theme)
  const selectedPalette = palettes[draft.siteConfig.paletteIndex] || palettes[0]
  const fontPair = resolveSiteFonts(draft.siteConfig, SITE_FONT_PAIRS, 'Clássico editorial')
  const coverMessage = draft.siteConfig.coverMessages?.['pt-BR'] || ''
  const storyMessage = draft.siteConfig.storyMessages?.['pt-BR'] || ''
  const dateLabel = draft.eventDate ? new Date(`${draft.eventDate}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Data a definir'
  const layoutOptions = [{ id: 'full', label: 'Foto em destaque' }, { id: 'split', label: 'Foto ao lado' }, { id: 'arch', label: 'Moldura em arco' }]
  const initialThemes = THEMES.slice(0, 4)
  const visibleThemes = showAllThemes ? THEMES : initialThemes.some((item) => item.id === theme.id) ? initialThemes : [...initialThemes, theme]
  const activeStory = storyMessage.trim()
  const style = {
    '--customizer-ink': selectedPalette[0],
    '--customizer-accent': selectedPalette[1],
    '--customizer-paper': selectedPalette[2],
    '--customizer-font-heading': fontPair[0],
    '--customizer-font-body': fontPair[1],
    '--customizer-text-scale': textScaleValue(draft.siteConfig),
  }

  useEffect(() => {
    setSaved(false)
    const timeout = window.setTimeout(() => {
      window.localStorage.setItem(PUBLIC_SITE_DRAFT_KEY, JSON.stringify(draft))
      setSaved(true)
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [draft])

  function updateDraft(key, value) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function updateConfig(key, value) {
    setDraft((current) => ({ ...current, siteConfig: { ...current.siteConfig, [key]: value } }))
  }

  function updateStory(value) {
    setDraft((current) => ({ ...current, siteConfig: { ...current.siteConfig, storyMessages: { ...DEFAULT_SITE_CONFIG.storyMessages, ...current.siteConfig.storyMessages, 'pt-BR': value }, enabledSections: value.trim() ? [...new Set([...(current.siteConfig.enabledSections || []), 'Nossa história'])] : current.siteConfig.enabledSections } }))
  }

  function selectTheme(themeId) {
    const preset = THEME_PRESETS[themeId] || THEME_PRESETS.garden
    setDraft((current) => ({ ...current, siteConfig: { ...current.siteConfig, theme: themeId, paletteIndex: 0, fontPair: preset.fontPair, headingFont: null, bodyFont: null, coverLayout: preset.coverLayout, coverComposition: preset.coverComposition } }))
  }

  function goToWizardStep(step) {
    setWizardStep(step)
  }

  return <div className={`public-customizer customizer-theme-${theme.id}`} style={style}>
    <header className="customizer-header"><a className="customizer-brand" href="/" aria-label={PRODUCT_NAME}>{PRODUCT_NAME}</a><div><a href="/ajuda">Central de ajuda</a><span role="status">{saved ? 'Rascunho salvo neste aparelho' : 'Salvando…'}</span><a href="/painel">Entrar</a></div></header>
    <main className="customizer-main">
      <section className="customizer-intro"><span className="marketing-kicker">Convite do casamento</span><h1>Comecem pela foto.</h1><p>Escolham como ela vai aparecer no convite. Nomes, data e o restante podem vir depois.</p></section>
      <nav className="customizer-stage-nav customizer-stage-nav-two" aria-label="Etapas da criação do convite"><button className={wizardStep === 'invite' ? 'active' : 'complete'} type="button" aria-current={wizardStep === 'invite' ? 'step' : undefined} onClick={() => goToWizardStep('invite')}>Foto e convite</button><button className={wizardStep === 'start' ? 'active' : ''} type="button" aria-current={wizardStep === 'start' ? 'step' : undefined} onClick={() => goToWizardStep('start')}>Nomes e identidade</button></nav>
      <div className="customizer-workspace">
        <section className="customizer-controls" aria-label="Personalização do convite">
          {wizardStep === 'start' ? <section className="customizer-wizard-panel customizer-start-panel" aria-labelledby="customizer-wizard-title"><h2 className="customizer-wizard-title" id="customizer-wizard-title">Vamos começar</h2>
            <div className="customizer-step" id="customizer-couple"><span>Quem vai celebrar?</span><div className="customizer-name-fields"><label>Primeiro nome<input autoComplete="given-name" maxLength="100" value={draft.partnerOneName} onChange={(event) => updateDraft('partnerOneName', event.target.value)} placeholder="Nome" /></label><label>Segundo nome<input autoComplete="additional-name" maxLength="100" value={draft.partnerTwoName} onChange={(event) => updateDraft('partnerTwoName', event.target.value)} placeholder="Nome" /></label></div><label>Data do casamento<input type="date" value={draft.eventDate} onChange={(event) => updateDraft('eventDate', event.target.value)} /></label></div>
            <div className="customizer-step" id="customizer-style"><span>Escolham a identidade</span><p className="customizer-control-help">O tema e a paleta mudam as cores e as letras do convite.</p><div className="customizer-theme-grid" role="group" aria-label="Temas do convite">{visibleThemes.map((item) => <button type="button" className={'customizer-theme-option' + (theme.id === item.id ? ' active' : '')} key={item.id} onClick={() => selectTheme(item.id)} aria-pressed={theme.id === item.id}><span className={`customizer-theme-mini mini-${item.id}`} style={{ '--theme-ink': item.colors[0], '--theme-accent': item.colors[1], '--theme-paper': item.colors[2], '--theme-font-heading': SITE_FONT_PAIRS[THEME_PRESETS[item.id]?.fontPair]?.[0] || SITE_FONT_PAIRS['Clássico editorial'][0] }}><b>{coupleMonogram(draft.partnerOneName, draft.partnerTwoName)}</b><em /></span><strong>{item.name}</strong></button>)}</div>{!showAllThemes && <button className="customizer-more-themes" type="button" onClick={() => setShowAllThemes(true)}>Ver outros estilos</button>}</div>
            <div className="customizer-choice-group customizer-public-palettes"><strong>Paleta de cores</strong><div className="customizer-palette-options">{palettes.map((colors, index) => <button type="button" className={draft.siteConfig.paletteIndex === index ? 'active' : ''} key={paletteNames[index]} onClick={() => updateConfig('paletteIndex', index)} aria-label={`Paleta ${paletteNames[index]}`} aria-pressed={draft.siteConfig.paletteIndex === index}><span>{colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}</span><small>{paletteNames[index]}</small></button>)}</div><SiteAccentPicker value={draft.siteConfig.customAccent} appliedValue={selectedPalette[1]} onChange={(value) => updateConfig('customAccent', value)} /></div>
            <FontStylePicker config={draft.siteConfig} onChange={(patch) => setDraft((current) => ({ ...current, siteConfig: { ...current.siteConfig, ...patch } }))} />
            <div className="customizer-wizard-actions"><button type="button" className="customizer-back" onClick={() => goToWizardStep('invite')}><ArrowLeft size={16} /> Voltar à foto</button><a className="customizer-next customizer-continue" href="/cadastro" onClick={() => window.localStorage.setItem(PUBLIC_SITE_DRAFT_KEY, JSON.stringify(draft))}>Guardar e criar acesso <ArrowRight size={16} /></a></div>
          </section> : <section className="customizer-wizard-panel customizer-invite-panel" aria-labelledby="customizer-wizard-title"><h2 className="customizer-wizard-title" id="customizer-wizard-title">Deixem com a cara de vocês</h2>
            <div className="customizer-step" id="customizer-cover"><span>Foto do casal</span><div className="customizer-photo-placeholder"><Camera size={23} /><strong>A foto principal será de vocês.</strong><p>Depois de criar o acesso, enviem a foto escolhida no painel. Não usamos fotos de modelo no convite.</p></div><div className="customizer-layout-options" role="group" aria-label="Composição da foto"><span>Como a foto aparece</span><div>{layoutOptions.map((layout) => <button type="button" className={draft.siteConfig.coverLayout === layout.id ? 'active' : ''} key={layout.id} onClick={() => updateConfig('coverLayout', layout.id)} aria-pressed={draft.siteConfig.coverLayout === layout.id}>{layout.label}</button>)}</div></div></div>
            <div className="customizer-step"><span>Um recado breve</span><label>Mensagem para os convidados<textarea maxLength="300" rows="2" value={coverMessage} onChange={(event) => updateConfig('coverMessages', { ...DEFAULT_SITE_CONFIG.coverMessages, ...draft.siteConfig.coverMessages, 'pt-BR': event.target.value })} placeholder="Ex.: Vai ser uma alegria celebrar com vocês." /><small>{coverMessage.length}/300 caracteres</small></label></div>
            <details className="customizer-extra-fields"><summary>Adicionar uma lembrança ou orientações</summary><div><label className="font-pair-label">Uma história curta, se quiserem<textarea rows="3" maxLength="1200" value={storyMessage} onChange={(event) => updateStory(event.target.value)} placeholder="Uma ou duas frases sobre vocês." /><small>{storyMessage.length}/1200 caracteres</small></label><label className="font-pair-label">Cardápio<textarea rows="2" maxLength="1200" value={draft.siteConfig.weddingDetails.menu} onChange={(event) => updateConfig('weddingDetails', { ...draft.siteConfig.weddingDetails, menu: event.target.value })} placeholder="Opcional" /></label><label className="font-pair-label">Traje sugerido<input maxLength="250" value={draft.siteConfig.weddingDetails.dressCode} onChange={(event) => updateConfig('weddingDetails', { ...draft.siteConfig.weddingDetails, dressCode: event.target.value })} placeholder="Ex.: esporte fino" /></label></div></details>
            <div className="customizer-wizard-actions"><button type="button" className="customizer-next" onClick={() => goToWizardStep('start')}>Continuar sem foto por agora <ArrowRight size={16} /></button></div>
            <p className="customizer-note">A foto será escolhida no painel depois que vocês criarem acesso. O convite não usa fotos de modelo.</p>
          </section>}
        </section>
        <section className="customizer-preview" aria-label="Prévia do site dos noivos">
          <div className="customizer-preview-heading"><span>Prévia do convite</span><div role="group" aria-label="Tamanho da prévia">{[['desktop', Monitor, 'Computador'], ['tablet', Tablet, 'Tablet'], ['mobile', Smartphone, 'Celular']].map(([size, Icon, label]) => <button key={size} className={device === size ? 'selected' : ''} type="button" aria-label={label} aria-pressed={device === size} onClick={() => setDevice(size)}><Icon size={17} /></button>)}</div></div>
          <div className={`customizer-browser customizer-${device} customizer-cover-${draft.siteConfig.coverLayout}`} style={style}>
            <div className="customizer-browser-bar"><i /><i /><i /><span>convite do casal</span></div>
            <div className="customizer-live-cover customizer-live-cover-empty"><div><span>{dateLabel}</span><h2>{draft.partnerOneName || 'Nome'} <i>&amp;</i><br />{draft.partnerTwoName || 'Nome'}</h2><p>{coverMessage || 'Uma mensagem curta para receber quem vocês amam.'}</p><a href="#customizer-preview-summary">Ver detalhes do convite <ArrowDown size={14} /></a></div></div>
            <div className="customizer-invite-summary" id="customizer-preview-summary"><span>Detalhes do dia</span><strong>{dateLabel}</strong><p>Local, horário e confirmação de presença podem ser organizados depois.</p></div>
            {activeStory && <div className="customizer-invite-story"><span>Um pouco sobre vocês</span><p>{storyMessage}</p></div>}
            {(draft.siteConfig.weddingDetails.menu || draft.siteConfig.weddingDetails.dressCode) && <div className="customizer-invite-details"><span>Orientações para os convidados</span>{draft.siteConfig.weddingDetails.menu && <p><strong>Cardápio</strong>{draft.siteConfig.weddingDetails.menu}</p>}{draft.siteConfig.weddingDetails.dressCode && <p><strong>Traje</strong>{draft.siteConfig.weddingDetails.dressCode}</p>}</div>}
            <div className="customizer-live-footer"><span>{draft.partnerOneName || 'Nome'} &amp; {draft.partnerTwoName || 'Nome'}</span></div>
          </div>
          <p className="customizer-preview-caption">A prévia acompanha as escolhas. Sem foto, ela mostra as cores e a composição do tema sem imagem de modelo.</p>
        </section>
      </div>
    </main>
    <footer className="customizer-footer"></footer>
  </div>
}
function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)
  const inputRef = useRef(null)

  function updateCapsLock(event) {
    setCapsLockOn(Boolean(event.getModifierState?.('CapsLock')))
  }

  function toggleVisibility(event) {
    event.preventDefault()
    event.stopPropagation()
    const nextVisible = !visible
    if (inputRef.current) {
      const input = inputRef.current
      const selectionStart = input.selectionStart
      const selectionEnd = input.selectionEnd
      input.type = nextVisible ? 'text' : 'password'
      input.focus({ preventScroll: true })
      if (selectionStart !== null && selectionEnd !== null) input.setSelectionRange(selectionStart, selectionEnd)
    }
    setVisible(nextVisible)
  }

  return <span className="password-input-wrap" onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setCapsLockOn(false) }}>
    <input {...props} ref={inputRef} type={visible ? 'text' : 'password'} onKeyDown={(event) => { updateCapsLock(event); props.onKeyDown?.(event) }} onKeyUp={(event) => { updateCapsLock(event); props.onKeyUp?.(event) }} onBlur={(event) => props.onBlur?.(event)} />
    <button className="password-visibility-toggle" type="button" onMouseDown={(event) => event.preventDefault()} onClick={toggleVisibility} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={visible}><span className="sr-only">{visible ? 'Ocultar senha' : 'Mostrar senha'}</span>{visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
    {capsLockOn && <small className="password-capslock" role="status" aria-live="polite">Caps Lock ativado. As letras serão digitadas em maiúsculo.</small>}
  </span>
}

const COUPLE_SIGNUP_DRAFT_KEY = 'couple-signup-draft'
const SIGNUP_SECTIONS = ['Nossa história', 'Linha do tempo', 'Eventos', 'Dress code', 'Padrinhos e madrinhas', 'Lista de presentes', 'Confirmação de presença', 'Galeria de fotos', 'Mural de recados']
const SIGNUP_ADDRESS_SUFFIX = `.${PRODUCT_DOMAIN}`
function slugSuggestions(slug, eventDate) {
  const year = /^\d{4}/.test(eventDate || '') ? eventDate.slice(0, 4) : String(new Date().getFullYear() + 1)
  const options = [`${slug}-2`, `${slug}-casamento`, `${slug}-${year}`].map((value) => value.slice(0, 30).replace(/-+$/, ''))
  return [...new Set(options)].filter((value) => value.length >= 3 && value !== slug)
}
const SIGNUP_GIFT_PREFERENCES = { pix: 'Pix direto aos noivos', undecided: 'Vamos decidir depois' }

function readCoupleSignupDraft() {
  try {
    const draft = JSON.parse(window.localStorage.getItem(COUPLE_SIGNUP_DRAFT_KEY) || '{}')
    return draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : {}
  } catch {
    return {}
  }
}

function coupleSignupSlug(firstName, secondName) {
  return `${firstName}-${secondName}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30).replace(/-$/g, '')
}

function CoupleSignup() {
  const publicDraft = readPublicSiteDraft()
  const savedDraft = readCoupleSignupDraft()
  const initialConfig = { ...DEFAULT_SITE_CONFIG, ...publicDraft.siteConfig, ...savedDraft.siteConfig, coverMessages: { ...DEFAULT_SITE_CONFIG.coverMessages, ...publicDraft.siteConfig?.coverMessages, ...savedDraft.siteConfig?.coverMessages }, storyMessages: { ...DEFAULT_SITE_CONFIG.storyMessages, ...publicDraft.siteConfig?.storyMessages, ...savedDraft.siteConfig?.storyMessages }, weddingDetails: { ...DEFAULT_SITE_CONFIG.weddingDetails, ...publicDraft.siteConfig?.weddingDetails, ...savedDraft.siteConfig?.weddingDetails }, coverImage: 'none' }
  const [step, setStep] = useState(() => Math.min(3, Math.max(1, Number(savedDraft.step) || 1)))
  const [email, setEmail] = useState(savedDraft.email || '')
  const [partnerOneName, setPartnerOneName] = useState(savedDraft.partnerOneName || publicDraft.partnerOneName || '')
  const [partnerTwoName, setPartnerTwoName] = useState(savedDraft.partnerTwoName || publicDraft.partnerTwoName || '')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [eventDate, setEventDate] = useState(savedDraft.eventDate || publicDraft.eventDate || '')
  const [eventTime, setEventTime] = useState(savedDraft.eventTime || publicDraft.eventTime || '')
  const [takenSlug, setTakenSlug] = useState('')
  const [slug, setSlug] = useState(savedDraft.slug || coupleSignupSlug(publicDraft.partnerOneName || '', publicDraft.partnerTwoName || ''))
  const [slugEdited, setSlugEdited] = useState(savedDraft.slugEdited === true)
  const [siteConfig, setSiteConfig] = useState(initialConfig)
  const [giftPreference, setGiftPreference] = useState((savedDraft.giftPreference || initialConfig.giftPreferences) === 'pix' ? 'pix' : 'undecided')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem(COUPLE_SIGNUP_DRAFT_KEY, JSON.stringify({ step, email, partnerOneName, partnerTwoName, eventDate, eventTime, slug, slugEdited, siteConfig, giftPreference }))
    } catch {
      setError('Não foi possível salvar este rascunho neste navegador. Vocês ainda podem continuar o cadastro.')
    }
  }, [step, email, partnerOneName, partnerTwoName, eventDate, eventTime, slug, slugEdited, siteConfig, giftPreference])

  function updatePartnerNames(first, second) {
    setPartnerOneName(first)
    setPartnerTwoName(second)
    if (!slugEdited) setSlug(coupleSignupSlug(first, second))
  }

  function updateSignupSection(section, enabled) {
    setSiteConfig((current) => {
      const enabledSections = new Set(current.enabledSections || [])
      if (enabled) enabledSections.add(section)
      else enabledSections.delete(section)
      return { ...current, enabledSections: [...enabledSections], ...(section === 'Lista de presentes' ? { giftDisplayMode: enabled ? 'inline' : 'hidden' } : {}) }
    })
  }

  function continueTo(nextStep) {
    setError('')
    if (nextStep === 3 && slug && !/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(slug)) {
      setStep(2)
      setError('O endereço precisa ter de 3 a 30 caracteres: letras minúsculas, números e hífen, sem hífen no início ou no fim.')
      return
    }
    setStep(nextStep)
  }

  async function signup(event) {
    event.preventDefault()
    if (password !== confirmation) {
      setError('As senhas não coincidem.')
      return
    }
    setBusy(true)
    setError('')
    const config = { ...siteConfig, giftPreferences: giftPreference }
    try {
      const response = await fetch('/api/auth/couple-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, eventDate: eventDate || null, eventTime: eventTime || null, partnerOneName, partnerTwoName, slug: slug || null, siteConfig: config, turnstileToken }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        const retryAfter = response.headers.get('Retry-After')
        throw new Error(result.error === 'too_many_attempts' ? `too_many_attempts:${retryAfter || 3600}` : result.error || `http_${response.status}`)
      }
      window.localStorage.removeItem(COUPLE_SIGNUP_DRAFT_KEY)
      if (publicDraft.siteConfig) window.localStorage.removeItem(PUBLIC_SITE_DRAFT_KEY)
      setSubmitted(true)
      setPassword('')
      setConfirmation('')
    } catch (cause) {
      reportClientError('cadastro', cause)
      if (cause.message === 'wedding_slug_unavailable') {
        setTakenSlug(slug)
        setError('')
        setStep(2)
        window.setTimeout(() => document.getElementById('su-slug')?.focus(), 80)
        return
      }
      setError(cause.message === 'invalid_signup_email' ? 'Digite um e-mail válido.'
        : cause.message === 'invalid_signup_password' ? 'A senha precisa ter pelo menos 12 caracteres.'
          : cause.message === 'invalid_signup_slug' ? 'Confira o endereço curto escolhido.'
            : cause.message === 'wedding_slug_unavailable' ? `O endereço “${slug}${SIGNUP_ADDRESS_SUFFIX}” já pertence a outro casal. Troquem o endereço do site (por exemplo, “${slug}-2”); o e-mail não é o problema.`
              : cause.message === 'invalid_signup_event_date' ? 'Confira a data do casamento ou deixe o campo vazio.'
                : cause.message === 'invalid_signup_event_time' ? 'Confira o horário do casamento ou deixe o campo vazio.'
                  : cause.message === 'invalid_signup_profile' ? 'Confira os nomes informados no convite.'
                    : cause.message === 'invalid_signup_site_config' ? 'O rascunho do convite está inválido. Voltem à personalização e salvem novamente.'
                      : cause.message === 'email_service_unconfigured' ? 'O envio de e-mails ainda está sendo configurado. Tentem novamente em breve.'
                        : cause.message === 'turnstile_unavailable' ? 'A verificação de segurança ainda não foi configurada neste site.'
                          : cause.message === 'turnstile_verification_failed' ? 'Concluam novamente a verificação de segurança.'
                            : cause.message === 'email_unavailable' ? 'Já existe um cadastro com este e-mail. Se foram vocês, entrem com ele ou procurem o e-mail de confirmação (veja também o spam).'
                              : cause.message.startsWith('too_many_attempts:') ? `O limite de segurança foi atingido nesta rede. Tentem novamente em cerca de ${Math.max(1, Math.ceil(Number(cause.message.split(':')[1]) / 60))} minutos.`
                                : cause.message === 'verification_email_failed' ? 'Não foi possível enviar o e-mail de confirmação. Confiram os dados e tentem novamente.'
                                  : cause.message === 'signup_unavailable' ? 'O cadastro não pôde ser salvo por um erro temporário. Tentem novamente em instantes.'
                                    : cause.message === 'invalid_origin' ? 'Acessem o site pelo endereço oficial (meualtar.date) e tentem novamente.'
                                      : cause instanceof TypeError ? 'Sem conexão com o servidor. Verifiquem a internet e tentem novamente.'
                                        : /^http_5\d\d$|^internal_error$/.test(cause.message) ? 'O servidor teve um problema temporário. Tentem novamente em instantes; se continuar, avisem o suporte.'
                                          : 'Não foi possível criar o acesso. Confiram os campos e tentem novamente.')
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }

  const displayDate = eventDate ? new Date(`${eventDate}T12:00:00`).toLocaleDateString('pt-BR') : 'A definir'
  const stepTitles = ['O casal e a data', 'Convite e preferências', 'Acesso e revisão']
  const stepSupport = ['Preencham o que já sabem. O resto pode ficar para depois.', 'Escolham o que aparece no convite. Dá para mudar depois no painel.', 'Criem o acesso e confiram os dados antes de finalizar.']
  const giftShort = { pix: 'Pix direto', undecided: 'Decidir depois' }
  const enabledAreas = siteConfig.enabledSections || []
  const passwordStrength = password.length === 0 ? '' : password.length < 12 ? `Muito curta: faltam ${12 - password.length} caracteres.` : (/[a-z]/.test(password) + /[A-Z]/.test(password) + /\d/.test(password) + /[^A-Za-z0-9]/.test(password)) >= 3 ? 'Senha forte.' : 'Senha aceitável. Misture letras, números e símbolos para reforçar.'
  const passwordMismatch = confirmation.length > 0 && confirmation !== password
  const previewDate = eventDate ? new Date(`${eventDate}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Data a definir'
  const previewNames = partnerOneName.trim() || partnerTwoName.trim() ? `${partnerOneName.trim() || '…'} & ${partnerTwoName.trim() || '…'}` : 'Lívia & Caio'
  const reviewRows = [
    ['Casal', `${partnerOneName || 'Nome a definir'} & ${partnerTwoName || 'nome a definir'}`, 1, 'Editar'],
    ['Data e horário', eventDate ? `${displayDate}${eventTime ? ` · ${eventTime}` : ''}` : 'A definir', 1, eventDate ? 'Editar' : 'Adicionar'],
    ['Endereço curto', slug ? `${slug}${SIGNUP_ADDRESS_SUFFIX}` : 'Gerado automaticamente', 2, 'Editar'],
    ['Áreas do convite', enabledAreas.length ? enabledAreas.join(', ') : 'Nenhuma selecionada', 2, 'Editar'],
    ['Presentes', SIGNUP_GIFT_PREFERENCES[giftPreference], 2, 'Editar'],
  ]
  return <RoleFrame icon={Heart} eyebrow="ESPAÇO DOS NOIVOS" title={stepTitles[step - 1]} compactIntro secure secureName="Cadastro dos noivos" secureFooter="Acesso individual" className="signup-v2">
    <div className="su-layout">
      <aside className="su-aside" aria-label="Prévia do convite">
        <img className="su-photo" src="/images/fotos/hero-casal.webp" alt="Noivos de mãos dadas em um jardim no dia do casamento" width="880" height="1173" fetchPriority="high" decoding="async" />
        <span className="su-photo-credit">Fotos: <a href="https://www.pexels.com/pt-br/foto/cerimonia-de-casamento-elegante-ao-ar-livre-com-um-casal-feliz-40144234/" target="_blank" rel="noreferrer">Albino Sambo</a> · <a href="https://www.pexels.com/photo/bride-and-groom-kissing-passionately-7119190/" target="_blank" rel="noreferrer">Pavel Danilyuk</a> · <a href="https://www.pexels.com/pt-br/" target="_blank" rel="noreferrer">Pexels</a></span>
        <div className="su-strip-text" aria-hidden="true"><strong>{previewNames}</strong><span>{previewDate}</span></div>
        <div className="su-phone"><InvitePhone scale={0.72} live photoSrc="/images/fotos/convite-casal.webp" names={[partnerOneName, partnerTwoName]} date={eventDate} time={eventTime} areas={enabledAreas} gifts={giftShort[giftPreference]} /></div>
      </aside>
      <div className="su-main">
        {submitted ? <section className="su-card" aria-labelledby="su-title">
          <h2 id="su-title" className="su-title">Confira seu e-mail.</h2>
          <p className="su-support">Enviamos um link de confirmação para {email}. Ele vale por 24 horas.</p>
          <p className="su-support">Depois de confirmar, vocês poderão abrir o painel. O rascunho e o endereço escolhidos já estarão salvos.</p>
          <div className="su-actions"><a className="su-btn" href="/painel">Ir para o painel</a><a className="su-textbtn" href="/cadastro">Usar outro e-mail</a></div>
        </section> : <>
          <ol className="su-steps" aria-label="Etapas do cadastro">{stepTitles.map((title, index) => <li key={title}>{index + 1 < step ? <button type="button" className="su-step su-step-done" aria-label={`Voltar à etapa ${index + 1}: ${title}`} onClick={() => continueTo(index + 1)}>{`0${index + 1}`}</button> : <span className={`su-step${index + 1 === step ? ' su-step-active' : ''}`} aria-current={index + 1 === step ? 'step' : undefined} aria-label={`Etapa ${index + 1} de 3: ${title}`}>{`0${index + 1}`}</span>}</li>)}</ol>
          <h2 className="su-title">{stepTitles[step - 1]}</h2>
          <p className="su-support">{stepSupport[step - 1]}</p>
          <form className="su-card signup-form" onSubmit={signup}>
            {step === 1 && <div className="su-fields">
              <div className="su-row"><label className="su-field"><span className="su-label">Nome do primeiro noivo(a)</span><input autoComplete="given-name" maxLength="100" value={partnerOneName} onChange={(event) => updatePartnerNames(event.target.value, partnerTwoName)} /></label><label className="su-field"><span className="su-label">Nome do segundo noivo(a)</span><input autoComplete="additional-name" maxLength="100" value={partnerTwoName} onChange={(event) => updatePartnerNames(partnerOneName, event.target.value)} /></label></div>
              <div className="su-row"><label className="su-field"><span className="su-label">Data do casamento <em>opcional</em></span><input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} /></label><label className="su-field"><span className="su-label">Horário <em>opcional</em></span><input type="time" value={eventTime} onChange={(event) => setEventTime(event.target.value)} /></label></div>
            </div>}
            {step === 2 && <div className="su-fields">
              <div className="su-field"><label className="su-label" htmlFor="su-slug">Endereço curto <em>opcional</em></label><div className="su-slug"><input id="su-slug" autoComplete="off" inputMode="url" maxLength="30" minLength="3" value={slug} onChange={(event) => { setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30)); setSlugEdited(true) }} aria-describedby={takenSlug && takenSlug === slug ? 'su-slug-help su-slug-taken' : 'su-slug-help'} aria-invalid={takenSlug && takenSlug === slug ? true : undefined} /><span className="su-prefix">{SIGNUP_ADDRESS_SUFFIX}</span></div><small id="su-slug-help" className="su-help">Deixem em branco para gerar um automaticamente.</small>{takenSlug && takenSlug === slug && <div id="su-slug-taken" className="su-slug-taken" role="alert"><p>O endereço “{slug}{SIGNUP_ADDRESS_SUFFIX}” já pertence a outro casal. O e-mail não é o problema: escolham outro endereço.</p><div className="su-slug-suggestions"><span>Sugestões:</span>{slugSuggestions(slug, eventDate).map((option) => <button type="button" key={option} onClick={() => { setSlug(option); setSlugEdited(true) }}>{option}</button>)}</div></div>}</div>
              <fieldset className="su-group"><legend className="su-label">Quais áreas querem no convite?</legend><div className="su-chips">{SIGNUP_SECTIONS.map((section) => <label key={section} className="su-chip"><input type="checkbox" checked={enabledAreas.includes(section)} onChange={(event) => updateSignupSection(section, event.target.checked)} /><span>{section}</span></label>)}</div></fieldset>
              <fieldset className="su-group"><legend className="su-label">Como vão receber presentes?</legend><div className="su-segment">{Object.keys(SIGNUP_GIFT_PREFERENCES).map((value) => <label key={value}><input type="radio" name="gift-preference" checked={giftPreference === value} onChange={() => { setGiftPreference(value); setSiteConfig((current) => ({ ...current, giftPreferences: value, ...(value === 'pix' ? { giftDisplayMode: 'inline' } : {}), ...(value !== 'undecided' ? { enabledSections: [...new Set([...(current.enabledSections || []), 'Lista de presentes'])] } : {}) })) }} /><span>{giftShort[value]}</span></label>)}</div><p className="su-help">Os convidados transferem o valor diretamente para a chave Pix de vocês.</p></fieldset>
            </div>}
            {step === 3 && <div className="su-fields">
              <label className="su-field"><span className="su-label">E-mail</span><input type="email" autoComplete="email" maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
              <label className="su-field"><span className="su-label">Crie uma senha <em>mínimo de 12 caracteres</em></span><PasswordInput autoComplete="new-password" minLength="12" maxLength="1024" value={password} onChange={(event) => setPassword(event.target.value)} aria-describedby="su-strength" required /></label>
              <p id="su-strength" className="su-help" role="status" aria-live="polite">{passwordStrength}</p>
              <label className="su-field"><span className="su-label">Confirme a senha</span><PasswordInput autoComplete="new-password" minLength="12" maxLength="1024" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} aria-invalid={passwordMismatch || undefined} aria-describedby={passwordMismatch ? 'su-mismatch' : undefined} required /></label>
              {passwordMismatch && <p id="su-mismatch" className="su-error" role="alert">As senhas não são iguais.</p>}
              <section className="su-review" aria-labelledby="su-review-title"><h3 id="su-review-title">Revisão do casamento</h3><dl>{reviewRows.map(([label, value, target, action]) => <div key={label}><dt>{label}</dt><dd>{value}</dd><dd className="su-edit"><button type="button" className="su-textbtn" onClick={() => { setError(''); setStep(target) }}>{action}<span className="sr-only"> {label.toLowerCase()}</span></button></dd></div>)}</dl></section>
              <div className="su-security" role="group" aria-labelledby="su-security-label"><p id="su-security-label" className="su-label">Verificação de segurança</p><TurnstileChallenge onToken={setTurnstileToken} resetKey={turnstileReset} />{!TURNSTILE_SITE_KEY && <p className="su-error" role="status">O cadastro está indisponível porque a verificação de segurança não foi configurada.</p>}</div>
              <p className="su-help">A senha e a verificação não ficam no rascunho. Se fecharem a página, será preciso digitá-las de novo.</p>
            </div>}
            {error && <p className="su-error" role="alert">{error}</p>}
            <div className="su-actions">
              {step < 3 ? <button type="button" className="su-btn" onClick={() => continueTo(step + 1)}>Continuar</button> : <button className="su-btn signup-submit" type="submit" disabled={busy || !TURNSTILE_SITE_KEY || !turnstileToken}>{busy ? 'Criando…' : 'Criar meu site'}</button>}
              <div className="su-links">
                {step > 1 && <button type="button" className="su-textbtn" onClick={() => { setError(''); setStep(step - 1) }} disabled={busy}>Voltar</button>}
                {step === 1 && <button type="button" className="su-textbtn" onClick={() => continueTo(2)}>Pular por enquanto</button>}
                {step === 2 && <button type="button" className="su-textbtn" onClick={() => continueTo(3)}>Pular personalização</button>}
              </div>
            </div>
          </form>
          <p className="su-login">Já têm uma conta? <a className="su-textbtn" href="/painel">Entrar no painel</a></p>
        </>}
      </div>
    </div>
  </RoleFrame>
}
function CoupleEmailConfirmation() {
  const [status, setStatus] = useState('confirming')
  const token = window.location.hash.match(/^#confirmar-email\/([A-Za-z0-9_-]{40,60})$/)?.[1] || ''

  useEffect(() => {
    if (!token) {
      setStatus('invalid')
      return
    }
    fetch('/api/auth/verify-couple-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) }).then(async (response) => {
      if (!response.ok) throw new Error('invalid')
      setStatus('verified')
    }).catch(() => setStatus('invalid'))
  }, [token])

  const verified = status === 'verified'
  return <RoleFrame icon={verified ? Check : Shield} eyebrow="CONFIRMAÇÃO DE E-MAIL" title={status === 'confirming' ? 'Validando seu cadastro.' : verified ? 'Cadastro confirmado.' : 'Este link não está mais válido.'} description={status === 'confirming' ? 'Só um instante enquanto ativamos o acesso do casal.' : verified ? 'Seu espaço está pronto. Entre com seu e-mail e sua senha para abrir o painel.' : 'O link pode ter expirado ou já ter sido utilizado. Volte ao cadastro para começar novamente.'} secure secureName="Cadastro dos noivos" secureFooter="Acesso individual">
    <section className="role-card admin-login-form">{status === 'confirming' && <p>Confirmando endereço de e-mail…</p>}{verified && <a className="button-primary signup-submit" href="/painel">Abrir painel dos noivos <ArrowRight size={15} /></a>}{status === 'invalid' && <a className="button-primary signup-submit" href="/cadastro">Voltar ao cadastro <ArrowRight size={15} /></a>}</section>
  </RoleFrame>
}

function PasswordResetRequest() {
  const [email, setEmail] = useState(readRememberedAccountEmail)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function requestReset(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/auth/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, turnstileToken }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'request_failed')
      setSubmitted(true)
    } catch (cause) {
      setError(cause.message === 'email_service_unconfigured'
        ? 'O envio de e-mails está sendo configurado. Tente novamente em breve.'
        : cause.message === 'turnstile_unavailable'
          ? 'A verificação de segurança ainda não foi configurada neste site.'
          : cause.message === 'turnstile_verification_failed'
            ? 'Conclua novamente a verificação de segurança.'
        : cause.message === 'too_many_attempts'
          ? 'Muitas solicitações neste aparelho. Aguarde e tente novamente.'
          : 'Não foi possível solicitar a recuperação agora. Tente novamente mais tarde.')
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }

  return <RoleFrame icon={LockKeyhole} eyebrow="SEGURANÇA DA CONTA" title={submitted ? 'Confira sua caixa de entrada.' : 'Recupere seu acesso.'} description={submitted ? 'Se houver uma conta ativa com esse endereço, enviaremos um link válido por 30 minutos.' : 'Informe o e-mail da conta para receber um link de redefinição de senha.'} secure className="account-auth-page" secureName="Recuperação de conta" secureFooter="Acesso individual">
    <form className="role-card admin-login-form" onSubmit={requestReset}><label>E-mail da conta<input type="email" autoComplete="email" maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={submitted} /></label>{!submitted && <TurnstileChallenge onToken={setTurnstileToken} resetKey={turnstileReset} />}{error && <p className="admin-form-error" role="alert">{error}</p>}{submitted ? <a className="button-primary signup-submit" href="/painel">Voltar para entrar <ArrowRight size={15} /></a> : <button className="button-primary signup-submit" type="submit" disabled={busy || !TURNSTILE_SITE_KEY || !turnstileToken}>{busy ? 'Solicitando…' : 'Enviar link de recuperação'} <ArrowRight size={15} /></button>}</form>
  </RoleFrame>
}

function PasswordReset() {
  const token = window.location.hash.match(/^#redefinir-senha\/([A-Za-z0-9_-]{40,60})$/)?.[1] || ''
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [complete, setComplete] = useState(false)
  const [invalid, setInvalid] = useState(!token)

  async function resetPassword(event) {
    event.preventDefault()
    if (password !== confirmation) {
      setError('As senhas não coincidem.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/auth/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'reset_failed')
      setComplete(true)
      setPassword('')
      setConfirmation('')
    } catch (cause) {
      setInvalid(cause.message === 'password_reset_expired_or_used')
      setError(cause.message === 'password_reset_expired_or_used' ? 'Este link expirou ou já foi usado. Solicite outro link.' : 'Não foi possível redefinir a senha. Confira os campos e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return <RoleFrame icon={LockKeyhole} eyebrow="SEGURANÇA DA CONTA" title={complete ? 'Senha atualizada.' : invalid ? 'Solicite um novo link.' : 'Escolha uma nova senha.'} description={complete ? 'As sessões anteriores foram encerradas. Entre novamente e use seu e-mail e sua senha.' : invalid ? 'O link informado expirou, já foi utilizado ou está incompleto.' : 'O link é de uso único e válido por 30 minutos.'} secure className="account-auth-page" secureName="Recuperação de conta" secureFooter="Acesso individual">
    {complete ? <section className="role-card admin-login-form"><a className="button-primary signup-submit" href="/painel">Entrar no painel dos noivos <ArrowRight size={15} /></a></section> : invalid ? <section className="role-card admin-login-form"><a className="button-primary signup-submit" href="/recuperar-senha">Solicitar outro link <ArrowRight size={15} /></a></section> : <form className="role-card admin-login-form" onSubmit={resetPassword}><label>Nova senha<PasswordInput autoComplete="new-password" minLength="12" maxLength="1024" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><label>Confirme a senha<PasswordInput autoComplete="new-password" minLength="12" maxLength="1024" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label>{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary signup-submit" type="submit" disabled={busy}>{busy ? 'Atualizando…' : 'Redefinir senha'} <Shield size={15} /></button></form>}
  </RoleFrame>
}

function CouplePanel({ notify, confirmAction }) {
  const [stage, setStage] = useState('checking')
  const [account, setAccount] = useState(null)
  const [email, setEmail] = useState(readRememberedAccountEmail)
  const [password, setPassword] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [sessionRestoreFailed, setSessionRestoreFailed] = useState(false)
  const [weddings, setWeddings] = useState([])
  const [weddingId, setWeddingId] = useState('')
  const [loadedWeddingId, setLoadedWeddingId] = useState('')
  const [dataLoadError, setDataLoadError] = useState('')
  const [guests, setGuests] = useState([])
  const [guestPolicy, setGuestPolicy] = useState({ companionsAllowed: false, maxCompanions: 0 })
  const [attendanceRequests, setAttendanceRequests] = useState([])
  const [companionRequests, setCompanionRequests] = useState([])
  const [guestAuthorizations, setGuestAuthorizations] = useState([])
  const [companionNameDrafts, setCompanionNameDrafts] = useState({})
  const [guestImportResults, setGuestImportResults] = useState([])
  const [guestImportErrors, setGuestImportErrors] = useState([])
  const [groups, setGroups] = useState([])
  const [groupName, setGroupName] = useState('')
  const [groupType, setGroupType] = useState('family')
  const [editingGuestGroup, setEditingGuestGroup] = useState(null)
  const [events, setEvents] = useState([])
  const totalPeople = guests.reduce((sum, guest) => sum + (Number(guest.party_size) || 1), 0)
  const activeEvents = events.filter((item) => item.status !== 'archived')
  const [rsvps, setRsvps] = useState([])
  const [gifts, setGifts] = useState([])
  const [expenses, setExpenses] = useState([])
  const [editingGift, setEditingGift] = useState(null)
  const [giftFormOpen, setGiftFormOpen] = useState(false)
  const [giftListQuery, setGiftListQuery] = useState('')
  const [giftListStatus, setGiftListStatus] = useState('active')
  const [giftListSort, setGiftListSort] = useState('name')
  const [giftType, setGiftType] = useState('fixed')
  const [giftTitle, setGiftTitle] = useState('')
  const [giftDescription, setGiftDescription] = useState('')
  const [giftAmount, setGiftAmount] = useState('')
  const [giftGoal, setGiftGoal] = useState('')
  const [manualEventId, setManualEventId] = useState('')
  const [manualGuestId, setManualGuestId] = useState('')
  const [manualRsvpStatus, setManualRsvpStatus] = useState('confirmed')
  const [manualRsvpPartySize, setManualRsvpPartySize] = useState('1')
  const [manualRsvpDietaryNotes, setManualRsvpDietaryNotes] = useState('')
  const [editingRsvp, setEditingRsvp] = useState(null)
  const [rsvpExportEventId, setRsvpExportEventId] = useState('')
  const [rsvpPrintActive, setRsvpPrintActive] = useState(false)
  const [members, setMembers] = useState([])
  const [assignments, setAssignments] = useState([])
  const [teamName, setTeamName] = useState('')
  const [teamEmail, setTeamEmail] = useState('')
  const [teamProfession, setTeamProfession] = useState('seguranca')
  const [teamEventIds, setTeamEventIds] = useState([])
  const [teamInvitation, setTeamInvitation] = useState(null)
  const [godparentTasks, setGodparentTasks] = useState([])
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG)
  const [savedSiteConfig, setSavedSiteConfig] = useState(DEFAULT_SITE_CONFIG)
  const [publishedSiteConfig, setPublishedSiteConfig] = useState(null)
  const [sitePublishedAt, setSitePublishedAt] = useState(null)
  const [siteConfigLoading, setSiteConfigLoading] = useState(false)
  const [tab, setTab] = useState(() => window.location.hash === '#equipe' ? 'team' : 'home')
  const panelCoverUrl = useCoverPhoto(siteConfig.coverPhotoId)
  const [guestSection, setGuestSection] = useState('list')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)
  const mobileNavToggleRef = useRef(null)
  const mobileNavRef = useRef(null)
  const [guestName, setGuestName] = useState('')
  const [guestListQuery, setGuestListQuery] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestGroup, setGuestGroup] = useState('')
  const [guestPartySize, setGuestPartySize] = useState('1')
  const [guestType, setGuestType] = useState('guest')
  const [guestDietaryNotes, setGuestDietaryNotes] = useState('')
  const [taskGuestId, setTaskGuestId] = useState('')
  const [editingGodparentTask, setEditingGodparentTask] = useState(null)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDetails, setTaskDetails] = useState('')
  const [taskDueAt, setTaskDueAt] = useState('')
  const [eventName, setEventName] = useState('')
  const [eventType, setEventType] = useState('ceremony')
  const [eventStartsAt, setEventStartsAt] = useState('')
  const [eventVenue, setEventVenue] = useState('')
  const [eventAddress, setEventAddress] = useState('')
  const [eventGroupIds, setEventGroupIds] = useState([])
  const [editingEventId, setEditingEventId] = useState('')
  const [eventFormOpen, setEventFormOpen] = useState(false)
  const [eventListStatus, setEventListStatus] = useState('active')
  const [share, setShare] = useState(null)
  const [editingGuest, setEditingGuest] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const wedding = weddings.find((item) => item.id === weddingId)
  const dataReady = loadedWeddingId === weddingId && Boolean(weddingId)
  const isReader = wedding?.role === 'reader'
  const isEditor = wedding?.role === 'editor'
  const selectedManualEvent = events.find((item) => item.id === manualEventId)
  const godparentGuests = guests.filter((guest) => guest.guest_type === 'godparent')
  const availableManualGuests = guests.filter((guest) => {
    const allowedGroups = selectedManualEvent?.group_ids || []
    const eventAllowsGuest = !allowedGroups.length || allowedGroups.includes(guest.group_id)
    const hasResponse = rsvps.some((item) => item.event_id === manualEventId && item.guest_id === guest.id)
    return manualEventId && eventAllowsGuest && !hasResponse
  })
  const rsvpExportRows = rsvps.filter((item) => !rsvpExportEventId || item.event_id === rsvpExportEventId)
  const guestRsvpStatus = (guest) => {
    const responses = rsvps.filter((item) => item.guest_id === guest.id)
    if (!responses.length) return guest.rsvp_status === 'confirmed' ? 'Confirmado' : guest.rsvp_status === 'declined' ? 'Não poderá ir' : 'Sem resposta'
    const confirmed = responses.filter((item) => item.status === 'confirmed').length
    const declined = responses.filter((item) => item.status === 'declined').length
    if (!confirmed && !declined) return 'Sem resposta'
    const status = confirmed && declined ? `${confirmed} evento(s) confirmado(s) · ${declined} sem presença` : confirmed ? `Confirmado em ${confirmed} evento(s)` : `Não poderá ir a ${declined} evento(s)`
    return responses.some((item) => item.source === 'manual') ? `${status} · registrado pelo casal` : status
  }

  function exportRsvpPdf() {
    setRsvpPrintActive(true)
    window.setTimeout(() => {
      window.print()
      setRsvpPrintActive(false)
    }, 120)
  }

  async function request(path, options = {}) {
    const response = await fetch(path, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'request_failed')
    return result
  }

  async function loadWeddings() {
    const result = await request('/api/couple/weddings')
    const accessible = result.weddings
    if (!accessible.length) throw new Error('Esta conta não possui acesso a um casamento.')
    setWeddings(accessible)
    if (!weddingId || !accessible.some((item) => item.id === weddingId)) {
      setWeddingId(accessible[0].id)
      setTab('home')
    }
    setStage('ready')
  }

  async function loadWeddingData(id) {
    if (!id) return
    setDataLoadError('')
    try {
      await fetchWeddingData(id)
      setLoadedWeddingId(id)
    } catch (cause) {
      setDataLoadError('Não foi possível carregar os dados deste casamento. Os registros não foram removidos. Tente carregar novamente.')
      throw cause
    }
  }

  async function refreshAfterConfirmedMutation(id = weddingId) {
    try {
      await loadWeddingData(id)
    } catch {
      setDataLoadError('A gravação foi confirmada, mas a lista não atualizou. Os dados anteriores continuam na tela; tente carregar novamente antes de repetir a ação.')
    }
  }

  async function fetchWeddingData(id) {
    if (!id) return
    const base = `/api/couple/weddings/${id}`
    const selectedWedding = weddings.find((item) => item.id === id)
    if (selectedWedding?.role === 'reader') {
      const result = await request(`${base}/published`)
      const config = result.siteConfig || DEFAULT_SITE_CONFIG
      setGuests([])
      setGuestPolicy({ companionsAllowed: false, maxCompanions: 0 })
      setAttendanceRequests([])
      setCompanionRequests([])
      setGuestAuthorizations([])
      setGroups([])
      setEvents(result.events)
      setRsvps([])
      setGifts([])
      setExpenses([])
      setMembers([])
      setAssignments([])
      setGodparentTasks([])
      setSiteConfig(config)
      setSavedSiteConfig(config)
      setPublishedSiteConfig(config)
      setSitePublishedAt(result.publishedAt)
      setSiteConfigLoading(false)
      return
    }
    if (selectedWedding?.role === 'editor') {
      const [groupResult, eventResult, siteConfigResult] = await Promise.all([
        request(`${base}/groups`),
        request(`${base}/events`),
        request(`${base}/site-config`),
      ])
      setGuests([])
      setGuestPolicy({ companionsAllowed: false, maxCompanions: 0 })
      setAttendanceRequests([])
      setCompanionRequests([])
      setGuestAuthorizations([])
      setGroups(groupResult.groups)
      setEvents(eventResult.events)
      setRsvps([])
      setGifts([])
      setExpenses([])
      setMembers([])
      setAssignments([])
      setGodparentTasks([])
      setSiteConfig(siteConfigResult.draft)
      setSavedSiteConfig(siteConfigResult.draft)
      setPublishedSiteConfig(siteConfigResult.published)
      setSitePublishedAt(siteConfigResult.publishedAt)
      setSiteConfigLoading(false)
      return
    }
    const [guestResult, groupResult, eventResult, rsvpResult, giftResult, expenseResult, memberResult, assignmentResult, taskResult, siteConfigResult, guestPolicyResult, attendanceResult, authorizationResult] = await Promise.all([
      request(`${base}/guests`),
      request(`${base}/groups`),
      request(`${base}/events`),
      request(`${base}/rsvps`),
      request(`${base}/gifts`),
      request(`${base}/expenses`),
      request(`${base}/members`),
      request(`${base}/event-assignments`),
      request(`${base}/godparent-tasks`),
      request(`${base}/site-config`),
      request(`${base}/guest-policy`),
      request(`${base}/attendance-requests`),
      request(`${base}/guest-authorizations`),
    ])
    setGuests(guestResult.guests)
    setGuestPolicy(guestPolicyResult.policy)
    setAttendanceRequests(attendanceResult.requests)
    setCompanionRequests(attendanceResult.companions)
    setGuestAuthorizations(authorizationResult.authorizations)
    setGroups(groupResult.groups)
    setEvents(eventResult.events)
    setRsvps(rsvpResult.rsvps)
    setGifts(giftResult.gifts)
    setExpenses(expenseResult.expenses)
    setMembers(memberResult.members)
    setAssignments(assignmentResult.assignments)
    setGodparentTasks(taskResult.tasks)
    setSiteConfig(siteConfigResult.draft)
    setSavedSiteConfig(siteConfigResult.draft)
    setPublishedSiteConfig(siteConfigResult.published)
    setSitePublishedAt(siteConfigResult.publishedAt)
    setSiteConfigLoading(false)
  }

  async function saveWeddingProfile(profile) {
    const result = await request(`/api/couple/weddings/${weddingId}/profile`, { method: 'PATCH', body: JSON.stringify(profile) })
    setWeddings((current) => current.map((item) => item.id === weddingId ? { ...item, ...result.wedding } : item))
    return result.wedding
  }

  async function saveSiteDraft(profile, configOverride = siteConfig, { silent = false } = {}) {
    setSiteConfigLoading(true)
    setError('')
    try {
      if (profile) await saveWeddingProfile(profile)
      const result = await request(`/api/couple/weddings/${weddingId}/site-config`, { method: 'PUT', body: JSON.stringify(configOverride) })
      setSiteConfig((current) => JSON.stringify(current) === JSON.stringify(configOverride) ? result.draft : current)
      setSavedSiteConfig(result.draft)
      if (!silent) notify('Rascunho do site salvo')
      return true
    } catch (cause) {
      reportClientError('salvar rascunho', cause)
      setError(cause.message === 'site_media_not_found' ? 'Uma foto do convite não está mais disponível. Remova-a ou envie novamente antes de salvar.' : cause.message === 'media_storage_unavailable' ? 'O armazenamento de fotos está indisponível no momento.' : 'Não foi possível salvar o rascunho do site. Tente novamente.')
      return false
    } finally {
      setSiteConfigLoading(false)
    }
  }

  async function publishSite(profile, configOverride = siteConfig) {
    if (siteConfigLoading) return
    setSiteConfigLoading(true)
    setError('')
    try {
      const publicationCheck = checkSitePublication(configOverride, activeEvents, gifts)
      if (publicationCheck.blockers.length) {
        setError(publicationCheck.blockers.join(' '))
        return
      }
      const warningText = publicationCheck.warnings.length ? ` Antes de publicar, confira: ${publicationCheck.warnings.join(' ')}` : ''
      if (!await confirmAction(`Seu convite ficará disponível para os convidados que receberem o link individual. Deseja continuar?${warningText}`, 'Publicar convite', 'Publicar convite')) return
      if (profile) await saveWeddingProfile(profile)
      let draft = configOverride
      if (JSON.stringify(configOverride) !== JSON.stringify(savedSiteConfig)) {
        const saved = await request(`/api/couple/weddings/${weddingId}/site-config`, { method: 'PUT', body: JSON.stringify(configOverride) })
        draft = saved.draft
        setSiteConfig(draft)
        setSavedSiteConfig(draft)
      }
      const result = await request(`/api/couple/weddings/${weddingId}/site-config/publish`, { method: 'POST' })
      setPublishedSiteConfig(result.published)
      setSitePublishedAt(result.publishedAt)
      setWeddings((current) => current.map((item) => item.id === weddingId ? { ...item, status: result.status } : item))
      notify('Site publicado para os convites individuais')
    } catch (cause) {
      reportClientError('publicar convite', cause)
      setError(cause.message === 'wedding_profile_incomplete' ? 'Preencha os nomes do casal na etapa Aparência antes de publicar.' : cause.message === 'wedding_not_publishable' ? 'Este casamento está encerrado e não pode ser publicado.' : cause.message === 'wedding_suspended' ? 'Este casamento está suspenso e não pode ser publicado.' : cause.message === 'site_media_not_found' ? 'Uma foto do convite não está mais disponível. Remova-a ou envie novamente antes de publicar.' : cause.message === 'invalid_site_config' ? 'Revise os dados do convite e tente publicar novamente.' : cause.message === 'media_storage_unavailable' ? 'O armazenamento de fotos está indisponível no momento.' : 'Não foi possível publicar o convite. Tente novamente.')
    } finally {
      setSiteConfigLoading(false)
    }
  }

  async function restoreCoupleSession() {
    setStage('checking')
    setError('')
    setSessionRestoreFailed(false)
    let failure
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const response = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
        if (response.status === 401) throw new Error('authentication_required')
        if (!response.ok) throw new Error('session_check_failed')
        const session = await response.json()
        setAccount(session.account)
        if (!session.mfaVerified) {
          setError('Sua sessão precisa ser renovada com o código do autenticador.')
          setStage('login')
          return
        }
        await loadWeddings()
        return
      } catch (cause) {
        if (cause.message === 'authentication_required') {
          setError('Sua sessão expirou ou não é mais válida. Entre novamente para continuar.')
          setStage('login')
          return
        }
        failure = cause
        if (attempt < 2) await new Promise((resolve) => window.setTimeout(resolve, 400 * (attempt + 1)))
      }
    }
    setError(failure instanceof TypeError ? 'Não foi possível conectar para retomar sua sessão. Confira a conexão e tente novamente.' : 'O servidor não conseguiu retomar sua sessão agora. Tente novamente; sua sessão não foi encerrada.')
    setSessionRestoreFailed(true)
    setStage('login')
  }

  useEffect(() => {
    restoreCoupleSession()
  }, [])

  useEffect(() => {
    if (stage === 'ready' && weddingId) loadWeddingData(weddingId).catch(() => {})
  }, [stage, weddingId])

  async function login(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, turnstileToken }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'invalid_credentials')
      setSessionRestoreFailed(false)
      setAccount(result.account)
      await loadWeddings()
    } catch (cause) {
      setError(cause.message === 'invalid_credentials' ? 'E-mail, senha ou código inválido.' : cause.message === 'turnstile_verification_failed' ? 'Conclua novamente a verificação de segurança.' : cause.message === 'turnstile_unavailable' ? 'A verificação de segurança ainda não foi configurada neste site.' : friendlyErrorMessage(cause))
      setStage('login')
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }

  async function createGuest(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await request(`/api/couple/weddings/${weddingId}/guests`, {
        method: 'POST',
        body: JSON.stringify({ name: guestName, email: guestEmail, phone: guestPhone, groupId: guestGroup || null, partySize: Number(guestPartySize), guestType, dietaryNotes: guestDietaryNotes }),
      })
      setShare({ name: result.guest.name, email: result.guest.email || '', phone: result.guest.phone || '', url: result.accessUrl, published: Boolean(sitePublishedAt) })
      setGuestName('')
      setGuestEmail('')
      setGuestPhone('')
      setGuestPartySize('1')
      setGuestDietaryNotes('')
      await refreshAfterConfirmedMutation(weddingId)
      notify('Convidado salvo no D1. O link individual foi gerado.')
    } catch {
      setError('Não foi possível salvar o convidado. Confira os campos e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  async function createGuestGroup(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/groups${editingGuestGroup ? `/${editingGuestGroup.id}` : ''}`, {
        method: editingGuestGroup ? 'PUT' : 'POST',
        body: JSON.stringify({ name: groupName, groupType }),
      })
      setGroupName('')
      setGroupType('family')
      setEditingGuestGroup(null)
      await refreshAfterConfirmedMutation(weddingId)
      notify(editingGuestGroup ? 'Grupo atualizado.' : 'Grupo criado para organizar os convites.')
    } catch (cause) {
      setError(cause.message === 'guest_group_already_exists' ? 'Já existe um grupo com esse nome.' : 'Não foi possível criar o grupo. Confira o nome e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  function editGuestGroup(group) {
    setEditingGuestGroup(group)
    setGroupName(group.name)
    setGroupType(group.group_type)
  }

  function cancelGuestGroupEdit() {
    setEditingGuestGroup(null)
    setGroupName('')
    setGroupType('family')
  }

  async function deleteGuestGroup(group) {
    if (!await confirmAction(`Excluir o grupo “${group.name}”? Convidados vinculados precisam ser transferidos para outro grupo antes.`, 'Excluir grupo', 'Excluir grupo', true)) return
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/groups/${group.id}`, { method: 'DELETE' })
      await refreshAfterConfirmedMutation(weddingId)
      notify('Grupo excluído.')
    } catch (cause) {
      setError(cause.message === 'guest_group_has_guests' ? 'Transfiram os convidados deste grupo para outro antes de excluí-lo.' : 'Não foi possível excluir este grupo.')
    } finally {
      setBusy(false)
    }
  }

  async function saveGuestPolicy(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await request(`/api/couple/weddings/${weddingId}/guest-policy`, { method: 'PUT', body: JSON.stringify(guestPolicy) })
      setGuestPolicy(result.policy)
      notify('Limites de acompanhantes atualizados.')
    } catch {
      setError('Não foi possível salvar os limites de acompanhantes.')
    } finally {
      setBusy(false)
    }
  }

  async function reviewAttendanceRequest(item, decision) {
    const action = decision === 'approved' ? 'aprovar' : 'recusar'
    if (!await confirmAction(`Deseja ${action} a solicitação de ${item.name} para ${item.event_name}?`, decision === 'approved' ? 'Aprovar solicitação' : 'Recusar solicitação', decision === 'approved' ? 'Aprovar' : 'Recusar', decision === 'rejected')) return
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/attendance-requests/${item.id}`, { method: 'PATCH', body: JSON.stringify({ decision }) })
      await refreshAfterConfirmedMutation(weddingId)
      notify(decision === 'approved' ? 'Registro antigo aprovado. A credencial individual está disponível na lista de convidados.' : 'Registro antigo recusado; a resposta foi mantida.')
    } catch (cause) {
      setError(cause.message === 'matching_guest_requires_individual_invitation' ? 'Este contato já está em um convite. Para evitar duplicidade, envie o link individual já criado para essa pessoa.' : 'Não foi possível analisar esta solicitação.')
    } finally {
      setBusy(false)
    }
  }

  async function reviewCompanionRequest(item, decision) {
    const action = decision === 'approved' ? 'aprovar' : 'recusar'
    const name = companionNameDrafts[item.id] ?? item.name
    if (decision === 'approved' && !name?.trim()) {
      setError('Informe o nome da pessoa antes de aprovar e emitir a credencial individual.')
      return
    }
    if (!await confirmAction(`Deseja ${action} ${name?.trim() || 'este acompanhante'} para ${item.event_name}?`, decision === 'approved' ? 'Aprovar acompanhante' : 'Recusar acompanhante', decision === 'approved' ? 'Aprovar' : 'Recusar', decision === 'rejected')) return
    setBusy(true)
    setError('')
    try {
      const result = await request(`/api/couple/weddings/${weddingId}/companion-requests/${item.id}`, { method: 'PATCH', body: JSON.stringify({ decision, name }) })
      setCompanionNameDrafts((current) => { const next = { ...current }; delete next[item.id]; return next })
      await refreshAfterConfirmedMutation(weddingId)
      notify(decision === 'approved' ? result.emailSent ? 'Acompanhante aprovado. O link individual foi enviado por e-mail.' : 'Acompanhante aprovado. Gere o link individual na lista de convidados para compartilhá-lo.' : 'Acompanhante recusado; a solicitação foi mantida.')
    } catch (cause) {
      const messages = { companion_limit_reached: 'O limite de acompanhantes definido para este convite foi atingido.', attendance_request_not_approved: 'Aprove primeiro a solicitação principal.', companion_not_ready: 'Confirme a solicitação principal e identifique o acompanhante antes de aprovar.', host_not_confirmed: 'O convidado responsável precisa confirmar presença neste evento.' }
      setError(messages[cause.message] || 'Não foi possível analisar esta solicitação de acompanhante.')
    } finally {
      setBusy(false)
    }
  }

  async function importGuestCsv(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setGuestImportErrors([])
    setGuestImportResults([])
    if (file.size > 1024 * 1024) {
      setError('O arquivo deve ter no máximo 1 MB.')
      return
    }
    setBusy(true)
    try {
      const isExcelFile = file.name.toLocaleLowerCase('pt-BR').endsWith('.xlsx')
      const source = isExcelFile
        ? (await import('read-excel-file/browser')).readSheet(file).then((rows) => rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(';')).join('\n'))
        : file.text()
      const importedGuests = parseGuestCsv(await source)
      if (!importedGuests.length || importedGuests.length > 100) throw new Error('Importe de 1 a 100 convidados por arquivo.')
      const response = await fetch(`/api/couple/weddings/${weddingId}/guests/import`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ guests: importedGuests }) })
      const result = await response.json()
      if (!response.ok) {
        if (Array.isArray(result.rows)) setGuestImportErrors(result.rows)
        throw new Error(result.error === 'guest_import_validation_failed' ? 'Revise as linhas indicadas. Nenhum convidado foi importado.' : 'Não foi possível importar o arquivo CSV.')
      }
      setGuestImportResults(result.guests)
      await refreshAfterConfirmedMutation(weddingId)
      notify(`${result.guests.length} convidados importados. Baixe os links para compartilhar os convites.`)
    } catch (cause) {
      setError(cause.message === 'O CSV precisa ter um cabeçalho e ao menos um convidado.' || cause.message === 'Inclua uma coluna nome ou name no cabeçalho.' || cause.message === 'O CSV contém aspas sem fechamento.' ? cause.message : 'Não foi possível ler o arquivo. Use um CSV ou uma planilha Excel .xlsx válida.')
    } finally {
      setBusy(false)
    }
  }

  function downloadGuestCsvTemplate() {
    const blob = new Blob(['\uFEFFnome;email;telefone;grupo;pessoas;perfil;restricao_alimentar\r\n'], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'modelo-convidados.csv'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function downloadImportedGuestLinks() {
    const rows = [['nome', 'email', 'grupo', 'link_individual'], ...guestImportResults.map((guest) => [guest.name, guest.email || '', guest.groupName || '', guest.accessUrl])]
    const content = `\uFEFF${rows.map((row) => row.map(csvCell).join(';')).join('\r\n')}`
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'links-dos-convidados.csv'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function saveGuest(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/guests/${editingGuest.id}`, { method: 'PATCH', body: JSON.stringify({
        name: editingGuest.name,
        email: editingGuest.email,
        phone: editingGuest.phone,
        groupId: editingGuest.group_id || null,
        partySize: Number(editingGuest.party_size),
        guestType: editingGuest.guest_type,
        dietaryNotes: editingGuest.dietary_notes,
      }) })
      setEditingGuest(null)
      await refreshAfterConfirmedMutation(weddingId)
      notify('Dados do convidado atualizados')
    } catch {
      setError('Não foi possível atualizar este convidado. Confira os campos e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  async function rotateGuestLink(guest, renew = false) {
    if (renew && !await confirmAction(`Gerar um link novo para ${guest.name}? O link e o QR code que a pessoa já recebeu deixam de funcionar.`, 'Gerar link novo', 'Gerar link novo', true)) return
    setBusy(true)
    setError('')
    try {
      const result = await request(`/api/couple/weddings/${weddingId}/guests/${guest.id}/invitation-token`, { method: 'POST', body: JSON.stringify({ renew }) })
      setShare({ id: guest.id, name: guest.name, email: guest.email || '', phone: guest.phone || '', url: result.accessUrl, published: Boolean(sitePublishedAt) })
      notify(result.renewed ? 'Link novo gerado. O anterior deixou de funcionar.' : 'Este é o mesmo link de sempre. Podem enviar de novo quando quiserem.')
    } catch (cause) {
      if (cause.message === 'guest_link_unrecoverable') {
        setBusy(false)
        await rotateGuestLink(guest, true)
        return
      }
      setError('Não foi possível abrir o link deste convite.')
    } finally {
      setBusy(false)
    }
  }

  async function removeGuest(guest) {
    if (!await confirmAction(`Remover ${guest.name}? Os dados pessoais e o link serão apagados; RSVP e check-in serão preservados sem identificação.`, 'Remover convidado', 'Remover', true)) return
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/guests/${guest.id}`, { method: 'DELETE' })
      setEditingGuest(null)
      setShare(null)
      await refreshAfterConfirmedMutation(weddingId)
      notify('Dados pessoais removidos; histórico de RSVP e entrada preservado')
    } catch (cause) {
      setError(cause.message === 'invalid_mfa_code' ? 'O c\u00f3digo do autenticador n\u00e3o foi aceito.' : cause.message === 'mfa_reauthentication_cancelled' ? 'A confirmação do autenticador foi cancelada.' : cause.message === 'recent_mfa_required' ? 'Confirme novamente o segundo fator antes de remover os dados.' : 'N\u00e3o foi poss\u00edvel remover este convidado.')
    } finally {
      setBusy(false)
    }
  }

  function resetGiftForm() {
    setEditingGift(null)
    setGiftFormOpen(false)
    setGiftType('fixed')
    setGiftTitle('')
    setGiftDescription('')
    setGiftAmount('')
    setGiftGoal('')
  }

  function startGiftEdit(gift) {
    setGiftFormOpen(true)
    setEditingGift(gift)
    setGiftType(gift.gift_type === 'fixed' && gift.amount_cents ? 'fixed' : 'custom')
    setGiftTitle(gift.title)
    setGiftDescription(gift.description || '')
    setGiftAmount(gift.amount_cents === null ? '' : (gift.amount_cents / 100).toFixed(2))
    setGiftGoal(gift.goal_cents === null ? '' : (gift.goal_cents / 100).toFixed(2))
  }

  function startGift(kind) {
    resetGiftForm()
    setGiftFormOpen(true)
    if (kind === 'free') {
      setGiftType('custom')
    } else {
      setGiftType('fixed')
    }
    window.setTimeout(() => {
      const card = document.getElementById('gift-form-card')
      card?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      card?.querySelector('input, select, textarea')?.focus({ preventScroll: true })
    }, 80)
  }

  async function addGiftPreset(preset) {
    setBusy(true)
    setError('')
    let added = 0
    try {
      for (const item of preset.items) {
        await request(`/api/couple/weddings/${weddingId}/gifts`, {
          method: 'POST',
          body: JSON.stringify({ giftType: 'fixed', fulfillmentType: 'pix_direct', storeUrl: '', title: item.title, description: item.description, amountCents: item.amountCents, goalCents: null }),
        })
        added += 1
      }
      await refreshAfterConfirmedMutation(weddingId)
      notify(added === 1 ? 'Presente adicionado à lista.' : `${added} presentes adicionados. Ajuste valores e descrições quando quiser.`)
      return true
    } catch (cause) {
      if (added) await refreshAfterConfirmedMutation(weddingId)
      setError(cause.message === 'gift_limit_reached' ? `O limite é de 60 presentes ativos. ${added} da lista foram adicionados antes de atingir o limite.` : `Não foi possível adicionar a lista inteira (${added} de ${preset.items.length} foram adicionados). Tente novamente.`)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function saveGift(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = {
        giftType,
        fulfillmentType: 'pix_direct',
        storeUrl: '',
        title: giftTitle,
        description: giftDescription,
        amountCents: giftType === 'fixed' ? parseBrlCents(giftAmount) : null,
        goalCents: giftGoal.trim() ? parseBrlCents(giftGoal) : null,
        status: editingGift?.status || 'active',
      }
      await request(`/api/couple/weddings/${weddingId}/gifts${editingGift ? `/${editingGift.id}` : ''}`, {
        method: editingGift ? 'PATCH' : 'POST',
        body: JSON.stringify(body),
      })
      resetGiftForm()
      await refreshAfterConfirmedMutation(weddingId)
      notify(editingGift ? 'Presente atualizado.' : 'Presente adicionado à lista.')
    } catch (cause) {
      setError(cause.message === 'gift_limit_reached' ? 'O limite atual é de 60 presentes ativos por casamento.' : 'Não foi possível salvar o presente. Confira o título e os valores em reais.')
    } finally {
      setBusy(false)
    }
  }

  async function archiveGift(gift) {
    if (!await confirmAction(`Arquivar “${gift.title}”? O presente deixa de ficar ativo na lista.`, 'Arquivar presente', 'Arquivar', true)) return
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/gifts/${gift.id}`, { method: 'DELETE' })
      await refreshAfterConfirmedMutation(weddingId)
      notify('Presente arquivado; o registro foi preservado.')
    } catch {
      setError('Não foi possível arquivar este presente.')
    } finally {
      setBusy(false)
    }
  }

  async function restoreGift(gift) {
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/gifts/${gift.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ giftType: gift.gift_type, fulfillmentType: 'pix_direct', storeUrl: '', title: gift.title, description: gift.description || '', amountCents: gift.amount_cents, goalCents: gift.goal_cents, status: 'active' }),
      })
      await refreshAfterConfirmedMutation(weddingId)
      notify('Presente restaurado à lista.')
    } catch {
      setError('Não foi possível restaurar este presente.')
    } finally {
      setBusy(false)
    }
  }

  async function saveManualRsvp(event) {
    event.preventDefault()
    const isEditing = Boolean(editingRsvp)
    const targetEventId = isEditing ? editingRsvp.event_id : manualEventId
    const targetGuestId = isEditing ? editingRsvp.guest_id : manualGuestId
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/rsvps${isEditing ? `/${editingRsvp.id}` : ''}`, {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify({
          eventId: targetEventId,
          guestId: targetGuestId,
          status: isEditing ? editingRsvp.status : manualRsvpStatus,
          partySize: Number(isEditing ? editingRsvp.party_size : manualRsvpPartySize),
          dietaryNotes: isEditing ? editingRsvp.dietary_notes : manualRsvpDietaryNotes,
        }),
      })
      setEditingRsvp(null)
      setManualGuestId('')
      setManualRsvpStatus('confirmed')
      setManualRsvpPartySize('1')
      setManualRsvpDietaryNotes('')
      await refreshAfterConfirmedMutation(weddingId)
      notify(isEditing ? 'Confirmação atualizada manualmente.' : 'Confirmação registrada manualmente.')
    } catch (cause) {
      setError(cause.message === 'party_size_exceeds_invitation' ? 'O número de pessoas excede o limite deste convite.' : 'Não foi possível salvar a confirmação para este convidado e evento.')
    } finally {
      setBusy(false)
    }
  }

  function editRsvp(item) {
    setEditingRsvp({ ...item, party_size: String(item.party_size), dietary_notes: item.dietary_notes || '' })
  }

  function resetWeddingEventForm() {
    setEditingEventId('')
    setEventName(EVENT_TYPE_LABELS.ceremony)
    setEventType('ceremony')
    setEventStartsAt('')
    setEventVenue('')
    setEventAddress('')
    setEventGroupIds([])
    setEventFormOpen(false)
  }

  function openWeddingEventForm() {
    setEditingEventId('')
    setEventType('ceremony')
    setEventName(EVENT_TYPE_LABELS.ceremony)
    setEventStartsAt(wedding?.event_date && wedding?.event_time ? `${wedding.event_date}T${wedding.event_time}` : '')
    setEventVenue('')
    setEventAddress('')
    setEventGroupIds([])
    setError('')
    setEventFormOpen(true)
  }

  function changeWeddingEventType(nextType) {
    const previousDefaultName = EVENT_TYPE_LABELS[eventType]
    setEventType(nextType)
    setEventName((current) => !current || current === previousDefaultName ? EVENT_TYPE_LABELS[nextType] : current)
  }

  function editWeddingEvent(item) {
    setEditingEventId(item.id)
    setEventName(item.name)
    setEventType(item.event_type)
    setEventStartsAt(item.starts_at ? new Date(new Date(item.starts_at).getTime() - new Date(item.starts_at).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '')
    setEventVenue(item.venue_name || '')
    setEventAddress(item.address || '')
    setEventGroupIds(item.group_ids || [])
    setEventFormOpen(true)
  }

  async function saveWeddingEvent(event) {
    event.preventDefault()
    const wasEditing = Boolean(editingEventId)
    setBusy(true)
    setError('')
    try {
      const eventData = {
        name: eventName,
        eventType,
        startsAt: eventStartsAt ? new Date(eventStartsAt).toISOString() : null,
        venueName: eventVenue,
        address: eventAddress,
        groupIds: eventGroupIds,
      }
      await request(`/api/couple/weddings/${weddingId}/events${editingEventId ? `/${editingEventId}` : ''}`, { method: editingEventId ? 'PATCH' : 'POST', body: JSON.stringify(eventData) })
      resetWeddingEventForm()
      await refreshAfterConfirmedMutation(weddingId)
      notify(wasEditing ? 'Evento atualizado.' : 'Evento criado. Agora você pode atribuir pessoas da equipe a ele.')
    } catch (cause) {
      setError(cause.message === 'event_limit_reached' ? 'Cada casamento pode ter até seis eventos.' : 'Não foi possível criar o evento. Confira os campos e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  async function deleteWeddingEvent(item) {
    if (!await confirmAction(`Excluir o evento “${item.name}”? Confirmações, entradas, fotos ou acessos de equipe vinculados impedem a exclusão. Para manter o histórico, arquive o evento em vez de excluí-lo.`, 'Excluir evento', 'Excluir evento', true)) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/couple/weddings/${weddingId}/events/${item.id}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) {
        if (result.error === 'event_has_related_data') {
          const labels = { rsvps: 'confirmações de presença', checkins: 'entradas registradas', photos: 'fotos enviadas', staff: 'acessos de equipe' }
          const related = Object.entries(result.relatedData || {}).filter(([, count]) => count > 0).map(([key, count]) => `${count} ${labels[key]}`)
          setError(`Não foi possível excluir “${item.name}” porque há ${related.join(', ')} vinculadas.`)
          return
        }
        throw new Error(result.error || 'event_delete_failed')
      }
      if (editingEventId === item.id) resetWeddingEventForm()
      setManualEventId((current) => current === item.id ? '' : current)
      setRsvpExportEventId((current) => current === item.id ? '' : current)
      await refreshAfterConfirmedMutation(weddingId)
      notify('Evento excluído.')
    } catch {
      setError('Não foi possível excluir este evento. Atualize a página e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  async function setWeddingEventStatus(item, status) {
    const action = status === 'archived' ? 'arquivar' : 'restaurar'
    if (!await confirmAction(`${status === 'archived' ? `O evento “${item.name}” sairá do convite publicado e ficará no histórico.` : `O evento “${item.name}” voltará aos eventos ativos e ficará disponível para publicar novamente.`} Deseja ${action}?`, status === 'archived' ? 'Arquivar evento' : 'Restaurar evento', status === 'archived' ? 'Arquivar evento' : 'Restaurar evento', status === 'archived')) return
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/events/${item.id}/status`, { method: 'POST', body: JSON.stringify({ status }) })
      await refreshAfterConfirmedMutation(weddingId)
      notify(status === 'archived' ? 'Evento arquivado; confirmações e entradas foram preservadas.' : 'Evento restaurado. Publique o site para mostrá-lo novamente aos convidados.')
    } catch (cause) {
      setError(cause.message === 'event_limit_reached' ? 'Restaure ou exclua um evento ativo antes. O limite é de seis eventos ativos.' : 'Não foi possível atualizar o estado deste evento.')
    } finally {
      setBusy(false)
    }
  }

  async function updateMember(membership, changes) {
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/members/${membership.id}`, { method: 'PATCH', body: JSON.stringify(changes) })
      if (changes.status === 'revoked' && teamInvitation?.email === membership.email) setTeamInvitation(null)
      await refreshAfterConfirmedMutation(weddingId)
      notify('Permissão da equipe atualizada')
    } catch (cause) {
      setError(cause.message === 'cannot_remove_last_couple_admin' ? 'Não é possível remover o último administrador deste casamento.' : 'Não foi possível alterar este acesso.')
    } finally {
      setBusy(false)
    }
  }

  async function createTeamInvitation(event) {
    event.preventDefault()
    const permittedEventIds = teamEventIds.filter((id) => activeEvents.some((item) => item.id === id))
    if (!permittedEventIds.length) return
    setBusy(true)
    setError('')
    try {
      const invitation = await request(`/api/couple/weddings/${weddingId}/members/team-invitations`, {
        method: 'POST',
        body: JSON.stringify({ name: teamName, email: teamEmail, profession: teamProfession, eventIds: permittedEventIds }),
      })
      setTeamInvitation(invitation)
      setTeamName('')
      setTeamEmail('')
      setTeamEventIds([])
      await refreshAfterConfirmedMutation(weddingId)
      notify('Acesso individual criado. Compartilhe o link com o profissional.')
    } catch (cause) {
      const messages = {
        account_already_member: 'Este e-mail já possui acesso a este casamento.',
        account_not_ready: 'A conta deste e-mail ainda não está ativa. Tente novamente depois que ela for confirmada.',
        invalid_team_events: 'Revise os eventos selecionados.',
      }
      setError(messages[cause.message] || 'Não foi possível criar o acesso da equipe.')
    } finally {
      setBusy(false)
    }
  }

  async function deleteTeamMember(member) {
    if (!await confirmAction(`Excluir o acesso de ${member.display_name || member.email}? A pessoa perderá imediatamente o acesso a todos os eventos deste casamento.`, 'Excluir acesso da equipe', 'Excluir acesso', true)) return
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/members/${member.id}`, { method: 'DELETE' })
      if (teamInvitation?.email === member.email) setTeamInvitation(null)
      await refreshAfterConfirmedMutation(weddingId)
      notify('Acesso da equipe excluído')
    } catch {
      setError('Não foi possível excluir este acesso.')
    } finally {
      setBusy(false)
    }
  }

  async function copyTeamInvitation() {
    if (!teamInvitation?.invitationUrl) return
    try {
      await navigator.clipboard.writeText(teamInvitation.invitationUrl)
      notify('Link individual copiado')
    } catch {
      setError('Não foi possível copiar o link. Selecione e copie o endereço exibido.')
    }
  }

  async function assignMember(eventId, membership, assigned) {
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/events/${eventId}/members/${membership.id}`, { method: 'PUT', body: JSON.stringify({ assigned }) })
      await refreshAfterConfirmedMutation(weddingId)
      notify(assigned ? 'Membro atribuído ao evento' : 'Acesso ao evento removido')
    } catch {
      setError('Não foi possível atualizar a atribuição deste evento.')
    } finally {
      setBusy(false)
    }
  }

  async function createGodparentTask(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const groupId = taskGuestId.startsWith('group:') ? taskGuestId.slice('group:'.length) : null
    try {
      await request(`/api/couple/weddings/${weddingId}/godparent-tasks${editingGodparentTask ? `/${editingGodparentTask.id}` : ''}`, {
        method: editingGodparentTask ? 'PUT' : 'POST',
        body: JSON.stringify({ ...(groupId && !editingGodparentTask ? { groupId } : { guestId: taskGuestId }), title: taskTitle, details: taskDetails, dueAt: taskDueAt || null }),
      })
      setTaskGuestId('')
      setTaskTitle('')
      setTaskDetails('')
      setTaskDueAt('')
      setEditingGodparentTask(null)
      await refreshAfterConfirmedMutation(weddingId)
      notify(editingGodparentTask ? 'Orientação atualizada no convite individual.' : groupId ? 'Orientação adicionada aos convites dos padrinhos deste grupo.' : 'Tarefa individual atribuída ao padrinho')
    } catch {
      setError('Não foi possível salvar a tarefa para este padrinho.')
    } finally {
      setBusy(false)
    }
  }

  function editGodparentTask(task) {
    setEditingGodparentTask(task)
    setTaskGuestId(task.guest_id)
    setTaskTitle(task.title)
    setTaskDetails(task.details || '')
    setTaskDueAt(task.due_at ? new Date(new Date(task.due_at).getTime() - new Date(task.due_at).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '')
  }

  function cancelGodparentTaskEdit() {
    setEditingGodparentTask(null)
    setTaskGuestId('')
    setTaskTitle('')
    setTaskDetails('')
    setTaskDueAt('')
  }

  async function deleteGodparentTask(task) {
    if (!await confirmAction(`Excluir a orientação “${task.title}” de ${task.guest_name}? Ela deixará de aparecer no convite individual.`, 'Excluir orientação', 'Excluir orientação', true)) return
    setBusy(true)
    setError('')
    try {
      await request(`/api/couple/weddings/${weddingId}/godparent-tasks/${task.id}`, { method: 'DELETE' })
      await refreshAfterConfirmedMutation(weddingId)
      if (editingGodparentTask?.id === task.id) cancelGodparentTaskEdit()
      notify('Orientação excluída do convite individual.')
    } catch {
      setError('Não foi possível excluir esta orientação.')
    } finally {
      setBusy(false)
    }
  }

  function closeMobileNav() {
    setMobileNavOpen(false)
    if (window.matchMedia('(max-width: 760px)').matches) mobileNavToggleRef.current?.focus()
  }

  function selectPanelTab(nextTab) {
    if (nextTab !== tab) window.scrollTo({ top: 0, behavior: 'instant' })
    setTab(nextTab)
    closeMobileNav()
  }

  useEffect(() => {
    if (!mobileNavOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    mobileNavRef.current?.querySelector('button.selected')?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeMobileNav()
      if (event.key !== 'Tab' || !window.matchMedia('(max-width: 760px)').matches) return
      const focusable = [...(mobileNavRef.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])') || [])].filter((element) => element.getClientRects().length)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !mobileNavRef.current?.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !mobileNavRef.current?.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileNavOpen])

  const pendingApprovals = attendanceRequests.filter((item) => item.review_status === 'pending').length + companionRequests.filter((item) => item.status === 'pending').length

  function guestSummary() {
    const statuses = guests.map(guestRsvpStatus)
    return [
      { label: totalPeople === 1 ? 'pessoa na lista' : 'pessoas na lista', value: totalPeople, section: 'list' },
      { label: 'confirmaram', value: statuses.filter((status) => /confirmad/i.test(status)).length, section: 'answers' },
      { label: 'sem resposta', value: statuses.filter((status) => status.startsWith('Sem resposta')).length, section: 'answers' },
      { label: 'para aprovar', value: pendingApprovals, section: 'answers', highlight: pendingApprovals > 0 },
    ]
  }

  function homeCards() {
    const events = { id: 'events', title: 'Eventos', value: activeEvents.length, unit: activeEvents.length === 1 ? 'ativo' : 'ativos', note: 'Datas, locais e programação', action: 'Ver eventos' }
    const site = { id: 'site', title: 'Convite', note: 'Fotos, temas, textos e seções', action: 'Personalizar' }
    if (isEditor) return [site, events]
    const statuses = guests.map(guestRsvpStatus)
    const confirmed = statuses.filter((status) => /confirmad/i.test(status)).length
    const unanswered = statuses.filter((status) => status.startsWith('Sem resposta')).length
    const activeGifts = gifts.filter((gift) => gift.status === 'active').length
    const open = expenses.filter((item) => item.status !== 'archived').reduce((sum, item) => sum + Math.max(0, (item.total_amount_cents || 0) - (item.paid_amount_cents || 0)), 0)
    const staff = members.filter((member) => ['event_staff', 'checkin_staff'].includes(member.role)).length
    return [
      { id: 'guests', title: 'Convidados', value: confirmed, unit: confirmed === 1 ? 'confirmado' : 'confirmados', note: `${pluralize(guests.length, 'convite', 'convites')} · ${unanswered} sem resposta`, action: 'Ver lista' },
      { id: 'gifts', title: 'Presentes', value: activeGifts, unit: 'na lista', note: siteConfig.pix?.enabled && siteConfig.pix.key?.trim() ? 'Pix configurado' : 'Pix ainda não configurado', action: 'Ver presentes' },
      events,
      ...(isReader ? [] : [{ id: 'expenses', title: 'Despesas', value: formatBrlCents(open), unit: '', note: 'falta pagar', action: 'Ver despesas' }]),
      { id: 'team', title: 'Equipe', value: staff, unit: staff === 1 ? 'pessoa' : 'pessoas', note: 'Cerimonial e entrada', action: 'Ver equipe' },
      { id: 'memories', title: 'Álbum', note: 'Fotos enviadas pelos convidados.', action: 'Abrir álbum' },
    ]
  }

  const onboardingSteps = [
    { tab: 'site', title: 'Personalizem o convite', description: 'Escolham tema, paleta e seções. A prévia acompanha as alterações e o rascunho pode ser salvo antes de publicar.' },
    { tab: 'events', title: 'Organizem os eventos', description: 'Cadastrem cerimônia, recepção e outros momentos, com data, horário e local.' },
    { tab: 'guests', title: 'Preparem os convites', description: 'Importem a lista, organizem grupos e acompanhem as confirmações de presença.' },
    { tab: 'site', title: 'Revisem antes de publicar', description: 'Confiram o convite e as informações para os convidados. A publicação libera a versão atual do site.' },
  ]

  useEffect(() => {
    if (!dataReady || isEditor || isReader) return
    const tourKey = `couple-panel-tour-complete:${account?.id || account?.email || 'account'}`
    let shouldOpen = window.location.hash === '#tour'
    try {
      shouldOpen ||= window.localStorage.getItem(tourKey) !== 'true'
    } catch {
      shouldOpen = true
    }
    if (!shouldOpen) return
    setOnboardingOpen(true)
    setOnboardingStep(0)
    if (window.location.hash === '#tour') window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
  }, [dataReady, weddingId, isEditor, isReader, account?.id, account?.email])

  function finishOnboarding() {
    try {
      window.localStorage.setItem(`couple-panel-tour-complete:${account?.id || account?.email || 'account'}`, 'true')
    } catch {
      setError('Não foi possível salvar a conclusão do tutorial neste navegador.')
    }
    setOnboardingOpen(false)
  }

  if (stage === 'checking') return <SuperAdminAccessFrame couple title="Retomando seu acesso." description="Vamos verificar sua sessão antes de pedir que você entre novamente." eyebrow="ÁREA DOS NOIVOS" brand="Painel dos noivos"><p className="su-support" role="status">Verificando sua sessão segura…</p></SuperAdminAccessFrame>

  if (stage !== 'ready') return <SuperAdminAccessFrame couple title="Painel dos noivos." description="Entre com o e-mail e a senha da conta vinculada ao seu casamento." eyebrow="ÁREA DOS NOIVOS" brand="Painel dos noivos">
    <form className="su-card" onSubmit={login}><div className="su-fields"><label className="su-field"><span className="su-label">E-mail</span><input type="email" autoComplete="username" value={email} onChange={(event) => { setEmail(event.target.value); rememberAccountEmail(event.target.value) }} required /></label><label className="su-field"><span className="su-label">Senha</span><PasswordInput autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><div className="su-security" role="group" aria-labelledby="su-security-label"><p id="su-security-label" className="su-label">Verificação de segurança</p><TurnstileChallenge onToken={setTurnstileToken} resetKey={turnstileReset} /></div></div>{error && <p className="su-error" role="alert">{error}</p>}<div className="su-actions"><button className="su-btn" type="submit" disabled={busy || !TURNSTILE_SITE_KEY || !turnstileToken}>Entrar</button><div className="su-links">{sessionRestoreFailed && <button type="button" className="su-textbtn" disabled={busy} onClick={restoreCoupleSession}>Tentar retomar a sessão</button>}<a className="su-textbtn" href="/recuperar-senha">Esqueci minha senha</a></div></div><p className="su-login">Ainda não têm uma conta? <a className="su-textbtn" href="/cadastro">Criar meu site</a></p></form>
  </SuperAdminAccessFrame>

  if (isReader && !dataReady) return <div className="role-page couple-role-page"><header className="role-header"><a className="role-brand" href="/" aria-label={PRODUCT_NAME}><BrandMark /><strong>{PRODUCT_NAME} | Conteúdo publicado</strong></a><button className="button-outline" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.assign('/') }}>Sair</button></header><main className="role-main"><section className="role-card" role={dataLoadError ? 'alert' : 'status'}><p>{dataLoadError || 'Carregando os dados deste casamento…'}</p>{dataLoadError && <button type="button" className="button-outline" onClick={() => loadWeddingData(weddingId).catch(() => {})}>Tentar carregar novamente</button>}</section></main></div>
  const activeGiftItems = gifts.filter((gift) => gift.status === 'active')
  const giftTotalCents = activeGiftItems.reduce((sum, gift) => sum + (gift.gift_type === 'fixed' && gift.amount_cents ? gift.amount_cents : 0), 0)
  const filteredGifts = gifts.filter((gift) => (giftListStatus === 'all' || gift.status === giftListStatus) && gift.title.toLocaleLowerCase('pt-BR').includes(giftListQuery.trim().toLocaleLowerCase('pt-BR')))
    .sort((first, second) => giftListSort === 'price-asc' ? (first.amount_cents || 0) - (second.amount_cents || 0) : giftListSort === 'price-desc' ? (second.amount_cents || 0) - (first.amount_cents || 0) : first.title.localeCompare(second.title, 'pt-BR'))
  const visibleEvents = events.filter((item) => eventListStatus === 'all' || item.status === eventListStatus)

  if (isReader) return <PublishedOnlyDashboard account={account} wedding={wedding} config={siteConfig} events={activeEvents} publishedAt={sitePublishedAt} onLogout={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.assign('/') }} />

  return <div className={`role-page couple-role-page couple-tab-${tab}${panelCoverUrl ? ' couple-has-backdrop' : ''}${rsvpPrintActive ? ' couple-print-rsvps' : ''}`}><PanelBackdrop url={panelCoverUrl} look={homeCoverLook(siteConfig)} />{!dataReady && <header className="role-header"><a className="role-brand" href="/" aria-label={PRODUCT_NAME}><BrandMark /><strong>{PRODUCT_NAME} | Painel dos noivos</strong></a><div className="couple-header-actions"><span className="role-preview">{account?.email}</span><a className="button-outline couple-header-help" href="/ajuda">Ajuda</a>{!isEditor && <button className="button-outline" type="button" onClick={() => { setOnboardingStep(0); setOnboardingOpen(true); selectPanelTab('site') }}>Tour do painel</button>}<button className="button-outline" onClick={() => selectPanelTab('site')}>Editar site</button>{sitePublishedAt && wedding?.slug && <a className="button-outline" href={`/casamento/${encodeURIComponent(wedding.slug)}`} target="_blank" rel="noreferrer">Ver convite publicado</a>}<button className="button-outline" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.assign('/') }}>Sair</button></div></header>}<main className={`role-main${tab === 'site' ? ' couple-customizing' : ''}`}><div className="role-intro"><span className="role-icon"><Settings2 size={19} /></span><span className="eyebrow">{isEditor ? 'EDITOR DO CASAMENTO' : 'ÁREA DOS NOIVOS'}</span><h1>{wedding ? `${wedding.partner_one_name} & ${wedding.partner_two_name}` : 'Seu casamento'}</h1><p>{isEditor ? 'Você pode alterar o site e os eventos deste casamento.' : 'Convidados e respostas ficam limitados ao casamento autorizado nesta sessão.'}</p></div>
    {weddings.length > 1 && <label className="staff-event-select">Casamento<select value={weddingId} onChange={(event) => { setWeddingId(event.target.value); setTab('home') }}>{weddings.map((item) => <option key={item.id} value={item.id}>{item.partner_one_name} & {item.partner_two_name}</option>)}</select></label>}
    {error && <p className="admin-form-error" role="alert">{error}</p>}
     {dataLoadError && dataReady && <p className="admin-form-error" role="alert">{dataLoadError} <button type="button" className="button-outline" onClick={() => loadWeddingData(weddingId).catch(() => {})}>Tentar carregar novamente</button></p>}
     {!dataReady && <section className="role-card" role={dataLoadError ? 'alert' : 'status'}><p>{dataLoadError || 'Carregando os dados deste casamento…'}</p>{dataLoadError && <button type="button" className="button-outline" onClick={() => loadWeddingData(weddingId).catch(() => {})}>Tentar novamente</button>}</section>}
    {dataReady && <>
    <button ref={mobileNavToggleRef} type="button" className="couple-mobile-menu-toggle" aria-expanded={mobileNavOpen} aria-controls="couple-panel-tabs" onClick={() => setMobileNavOpen(true)}><Menu size={19} />Navegação do casamento</button>
    {mobileNavOpen && <button type="button" className="couple-mobile-nav-backdrop" aria-label="Fechar navegação" onClick={closeMobileNav} />}
    <nav id="couple-panel-tabs" ref={mobileNavRef} className={`couple-panel-tabs${mobileNavOpen ? ' mobile-open' : ''}`} aria-label="Áreas do casamento">
      <a className="panel-logo" href="/" aria-label={PRODUCT_NAME}><BrandMark /></a>
      <div className="couple-mobile-nav-heading"><strong>Áreas do casamento</strong><button type="button" aria-label="Fechar menu" onClick={closeMobileNav}><X size={20} /></button></div>
      <div className="couple-nav-guide"><strong>Organize por etapa</strong><span>Escolha uma área para continuar. Seus dados ficam salvos no casamento.</span></div>
      <button className={tab === 'home' ? 'selected' : ''} aria-current={tab === 'home' ? 'page' : undefined} onClick={() => selectPanelTab('home')}><LayoutGrid size={18} /><span>Início</span></button>
      <button className={tab === 'site' ? 'selected' : ''} aria-current={tab === 'site' ? 'page' : undefined} onClick={() => selectPanelTab('site')}><Paintbrush size={18} /><span>Personalizar</span></button>

      {(isEditor || !isReader) && <button className={tab === 'events' ? 'selected' : ''} aria-current={tab === 'events' ? 'page' : undefined} onClick={() => selectPanelTab('events')}><CalendarDays size={18} /><span>Eventos</span></button>}
      {!isEditor && <>
        <button className={tab === 'guests' ? 'selected' : ''} aria-current={tab === 'guests' ? 'page' : undefined} onClick={() => selectPanelTab('guests')}><Users size={18} /><span>Convidados</span></button>
        <button className={tab === 'team' ? 'selected' : ''} aria-current={tab === 'team' ? 'page' : undefined} onClick={() => selectPanelTab('team')}><Shield size={18} /><span>Equipe</span></button>
        <button className={tab === 'memories' ? 'selected' : ''} aria-current={tab === 'memories' ? 'page' : undefined} onClick={() => selectPanelTab('memories')}><Camera size={18} /><span>Álbum</span></button>
        {!isReader && <button className={tab === 'expenses' ? 'selected' : ''} aria-current={tab === 'expenses' ? 'page' : undefined} onClick={() => selectPanelTab('expenses')}><Wallet size={18} /><span>Despesas</span></button>}
        <button className={tab === 'gifts' ? 'selected' : ''} aria-current={tab === 'gifts' ? 'page' : undefined} onClick={() => selectPanelTab('gifts')}><Gift size={18} /><span>Presentes</span></button>
      </>}
    <PanelMenu email={account?.email} onTour={isEditor ? null : () => { setOnboardingStep(0); setOnboardingOpen(true); selectPanelTab('site') }} onEditSite={() => selectPanelTab('site')} publishedUrl={sitePublishedAt && wedding?.slug ? `/casamento/${encodeURIComponent(wedding.slug)}` : ''} onLogout={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.assign('/') }} />
    </nav><div className="couple-panel-content">{tab !== 'gifts' && <PanelHero tab={tab} {...{ site: { title: 'Convite', status: sitePublishedAt ? 'Publicado' : 'Rascunho, ainda não publicado' }, events: { title: 'Eventos', status: `${activeEvents.length} de 6 ativos` }, guests: { title: 'Convidados', status: `${pluralize(guests.length, 'convite', 'convites')} · ${pluralize(totalPeople, 'pessoa', 'pessoas')}` }, team: { title: 'Equipe do evento', status: pluralize(members.filter((member) => ['event_staff', 'checkin_staff'].includes(member.role)).length, 'profissional', 'profissionais') }, memories: { title: 'Álbum', status: 'Fotos enviadas pelos convidados' }, expenses: { title: 'Despesas', status: pluralize(expenses.length, 'despesa cadastrada', 'despesas cadastradas') } }[tab]} />}{tab === 'guests' && !isEditor && <GuestSections value={guestSection} onChange={setGuestSection} pending={pendingApprovals} summary={guestSummary()} />}{tab === 'guests' && !isEditor && guestSection === 'messages' && <WeddingWallModeration weddingId={weddingId} />}{tab === 'guests' && <>
      {share && <InvitationShare share={share} onClose={() => setShare(null)} onRenew={share.id ? () => { const current = share; setShare(null); rotateGuestLink(current, true) } : null} notify={notify} />}
      {guestSection === 'list' && <>
      {editingGuest && <section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">EDITAR CONVITE</span><h2>{editingGuest.name}</h2></div></div><form className="couple-guest-form" onSubmit={saveGuest}><label>Nome<input value={editingGuest.name} onChange={(event) => setEditingGuest({ ...editingGuest, name: event.target.value })} maxLength="160" required /></label><label>Telefone<input type="tel" value={editingGuest.phone || ''} onChange={(event) => setEditingGuest({ ...editingGuest, phone: event.target.value })} /></label><label>Grupo<select value={editingGuest.group_id || ''} onChange={(event) => setEditingGuest({ ...editingGuest, group_id: event.target.value })}><option value="">Sem grupo</option>{groups.map((group) => <option value={group.id} key={group.id}>{group.name}</option>)}</select></label><label>E-mail opcional<input type="email" value={editingGuest.email || ''} onChange={(event) => setEditingGuest({ ...editingGuest, email: event.target.value })} /></label><label>Pessoas<input type="number" min="1" max="20" value={editingGuest.party_size} onChange={(event) => setEditingGuest({ ...editingGuest, party_size: event.target.value })} required /></label><label>Perfil<select value={editingGuest.guest_type} onChange={(event) => setEditingGuest({ ...editingGuest, guest_type: event.target.value })}><option value="guest">Convidado</option><option value="godparent">Padrinho ou madrinha</option></select></label><label className="couple-guest-wide">Restrição alimentar<input value={editingGuest.dietary_notes || ''} maxLength="1000" onChange={(event) => setEditingGuest({ ...editingGuest, dietary_notes: event.target.value })} /></label><button type="submit" className="button-primary" disabled={busy}>Salvar alterações <Check size={15} /></button><button type="button" className="button-outline" disabled={busy} onClick={() => setEditingGuest(null)}>Cancelar</button></form></section>}
      <section className="role-card superadmin-card couple-guest-list-card"><div className="role-card-heading"><div><span className="eyebrow">LISTA PRIVADA</span><h2>Convidados</h2></div><span className="task-count">{pluralize(guests.length, 'convite', 'convites')} · {pluralize(totalPeople, 'pessoa', 'pessoas')}</span></div><label className="guest-list-search">Localizar pessoa<input type="search" value={guestListQuery} onChange={(event) => setGuestListQuery(event.target.value)} placeholder="Digite um nome" /></label><div className="couple-guest-card-grid">{guests.filter((guest) => guest.name.toLocaleLowerCase('pt-BR').includes(guestListQuery.trim().toLocaleLowerCase('pt-BR'))).map((guest) => <article className="couple-guest-card" key={guest.id}><div className="couple-guest-card-heading"><strong>{guest.name}</strong><span>{guest.guest_type === 'godparent' ? 'Padrinho' : guest.group_name || 'Convidado'}</span></div><div className="couple-guest-card-facts"><span>{guest.party_size} {guest.party_size === 1 ? 'pessoa' : 'pessoas'}</span><span>{guestRsvpStatus(guest)}</span></div><small>{guest.email || guest.phone || 'Sem contato cadastrado'}</small><div className="guest-admin-actions"><button className="button-outline" disabled={busy} onClick={() => setEditingGuest({ ...guest })} aria-label={`Editar ${guest.name}`}><Pencil size={14} /> Editar</button><button className="button-outline" disabled={busy} onClick={() => rotateGuestLink(guest)} aria-label={`Ver o link do convite de ${guest.name}`}><QrCode size={14} /> Convite</button><button className="button-outline guest-remove-button" disabled={busy} onClick={() => removeGuest(guest)} aria-label={`Remover ${guest.name}`}><Trash2 size={14} /> Remover</button></div></article>)}{!guests.length && <p className="buffet-empty">Importe uma lista ou cadastre a primeira pessoa.</p>}{guests.length > 0 && !guests.some((guest) => guest.name.toLocaleLowerCase('pt-BR').includes(guestListQuery.trim().toLocaleLowerCase('pt-BR'))) && <p className="buffet-empty">Nenhuma pessoa encontrada.</p>}</div></section>
      <EditorGroup title="Adicionar uma pessoa" defaultOpen={guests.length === 0}><section className="role-card guest-manual-card"><div className="role-card-heading"><div><span className="eyebrow">CADASTRO RÁPIDO</span><h2>Adicionar uma pessoa</h2></div></div><form className="couple-guest-form" onSubmit={createGuest}><label>Nome<input value={guestName} onChange={(event) => setGuestName(event.target.value)} maxLength="160" required /></label><label>Pessoas<input type="number" min="1" max="20" value={guestPartySize} onChange={(event) => setGuestPartySize(event.target.value)} required /></label><label>Grupo<select value={guestGroup} onChange={(event) => setGuestGroup(event.target.value)}><option value="">Sem grupo</option>{groups.map((group) => <option value={group.id} key={group.id}>{group.name}</option>)}</select></label><details className="guest-extra-fields"><summary>Contato e detalhes opcionais</summary><div><label>Telefone<input type="tel" value={guestPhone} onChange={(event) => setGuestPhone(event.target.value)} /></label><label>E-mail<input type="email" value={guestEmail} onChange={(event) => setGuestEmail(event.target.value)} /></label><label>Perfil<select value={guestType} onChange={(event) => setGuestType(event.target.value)}><option value="guest">Convidado</option><option value="godparent">Padrinho ou madrinha</option></select></label><label className="couple-guest-wide">Restrição alimentar<input value={guestDietaryNotes} maxLength="1000" onChange={(event) => setGuestDietaryNotes(event.target.value)} /></label><small>O e-mail é opcional. Ele poderá ser usado em notificações quando esse recurso estiver disponível.</small></div></details><button type="submit" className="button-primary" disabled={busy}>Salvar pessoa e criar convite <QrCode size={15} /></button></form></section></EditorGroup>
      <EditorGroup title="Adicionar várias pessoas por arquivo"><section className="role-card guest-import-card"><h2>Adicionar várias pessoas por arquivo</h2><div className="guest-import-content"><p className="team-access-note">Importe até 100 pessoas por CSV ou Excel (.xlsx). Se houver erro, a planilha não será importada.</p>{!isEditor && <details className="guest-group-tools"><summary>Preparar grupos para a lista <span>{groups.length} grupos</span></summary><div><form className="couple-group-form guest-group-create-form" onSubmit={createGuestGroup}><label>Nome do grupo<input value={groupName} onChange={(event) => setGroupName(event.target.value)} maxLength="100" placeholder="Ex.: Família da noiva" required /></label><label>Categoria<select value={groupType} onChange={(event) => setGroupType(event.target.value)}><option value="family">Família</option><option value="friends">Amigos</option><option value="godparent">Padrinhos</option><option value="guest">Convidados</option><option value="other">Outro</option></select></label><button type="submit" className="button-outline" disabled={busy}>{editingGuestGroup ? 'Salvar grupo' : 'Criar grupo'}</button>{editingGuestGroup && <button type="button" className="button-outline" disabled={busy} onClick={cancelGuestGroupEdit}>Cancelar</button>}</form>{groups.length > 0 && <ul className="guest-group-list" aria-label="Grupos cadastrados">{groups.map((group) => <li key={group.id}><span>{group.name}</span><div><button type="button" className="button-outline" disabled={busy} onClick={() => editGuestGroup(group)}>Editar</button><button type="button" className="button-outline guest-remove-button" disabled={busy} onClick={() => deleteGuestGroup(group)}>Excluir</button></div></li>)}</ul>}<small>Os grupos ajudam a importar a planilha e definir quais eventos cada pessoa pode ver.</small></div></details>}<div className="guest-import-actions"><button type="button" className="button-outline" onClick={downloadGuestCsvTemplate}>Baixar modelo CSV</button><label className="button-primary guest-import-file">{busy ? 'Importando…' : 'Importar lista'}<input type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={importGuestCsv} disabled={busy} /></label></div>{guestImportErrors.length > 0 && <div className="guest-import-errors" role="alert"><strong>Revise o arquivo</strong>{guestImportErrors.map((item) => <span key={item.row}>Linha {item.row}: {item.fields.join(', ')}</span>)}</div>}{guestImportResults.length > 0 && <div className="guest-import-success"><span>{guestImportResults.length} convidados importados. Os links individuais foram criados.</span><button type="button" className="button-outline" onClick={downloadImportedGuestLinks}>Baixar links dos convites <QrCode size={14} /></button></div>}</div></section></EditorGroup>
      </>}{guestSection === 'sheet' && (!isEditor && !isReader ? <AttendanceSheet weddingId={weddingId} /> : <section className="role-card"><p>Somente os noivos veem a planilha de presença.</p></section>)}
    </>}
    {tab === 'guests' && guestSection === 'rules' && <>
      <AttendanceRequestManager view="policy" policy={guestPolicy} setPolicy={setGuestPolicy} requests={attendanceRequests} companions={companionRequests} companionNameDrafts={companionNameDrafts} setCompanionNameDrafts={setCompanionNameDrafts} onSavePolicy={saveGuestPolicy} onReviewRequest={reviewAttendanceRequest} onReviewCompanion={reviewCompanionRequest} busy={busy} />
      <GuestAuthorizationManager weddingId={weddingId} guests={guests} events={activeEvents} authorizations={guestAuthorizations} onReload={() => refreshAfterConfirmedMutation(weddingId)} confirmAction={confirmAction} notify={notify} busy={busy} />
    </>}
    {tab === 'guests' && guestSection === 'answers' && <>
      {!isEditor && !isReader && <AttendanceCounts weddingId={weddingId} />}
      <AttendanceRequestManager view="requests" policy={guestPolicy} setPolicy={setGuestPolicy} requests={attendanceRequests} companions={companionRequests} companionNameDrafts={companionNameDrafts} setCompanionNameDrafts={setCompanionNameDrafts} onSavePolicy={saveGuestPolicy} onReviewRequest={reviewAttendanceRequest} onReviewCompanion={reviewCompanionRequest} busy={busy} />
      <section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">REGISTRO MANUAL</span><h2>{editingRsvp ? 'Corrigir confirmação' : 'Anotar uma resposta'}</h2></div><ListChecks size={18} /></div><p className="team-access-note">Use quando o convidado responder por telefone ou mensagem. A alteração fica registrada na auditoria do casamento.</p><form className="couple-guest-form" onSubmit={saveManualRsvp}>
        {!editingRsvp && <><label>Evento<select value={manualEventId} onChange={(event) => { setManualEventId(event.target.value); setManualGuestId('') }} required><option value="">Selecione um evento</option>{activeEvents.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="couple-guest-wide">Convidado sem resposta neste evento<select value={manualGuestId} onChange={(event) => { const guest = guests.find((item) => item.id === event.target.value); setManualGuestId(event.target.value); setManualRsvpPartySize(String(guest?.party_size || 1)) }} required disabled={!manualEventId}><option value="">Selecione um convidado</option>{availableManualGuests.map((guest) => <option key={guest.id} value={guest.id}>{guest.name} · até {guest.party_size} pessoa(s)</option>)}</select></label></>}
        {editingRsvp && <><label>Convidado<input value={editingRsvp.guest_name} readOnly /></label><label>Evento<input value={editingRsvp.event_name} readOnly /></label></>}
        <label>Resposta<select value={editingRsvp ? editingRsvp.status : manualRsvpStatus} onChange={(event) => editingRsvp ? setEditingRsvp({ ...editingRsvp, status: event.target.value }) : setManualRsvpStatus(event.target.value)}><option value="confirmed">Confirmou presença</option><option value="declined">Não poderá comparecer</option></select></label>
        <label>Pessoas<input type="number" min="1" max={editingRsvp?.invited_party_size || guests.find((item) => item.id === manualGuestId)?.party_size || 20} value={editingRsvp ? editingRsvp.party_size : manualRsvpPartySize} onChange={(event) => editingRsvp ? setEditingRsvp({ ...editingRsvp, party_size: event.target.value }) : setManualRsvpPartySize(event.target.value)} required /></label>
        <label className="couple-guest-wide">Restrições alimentares<textarea rows="2" maxLength="1000" value={editingRsvp ? editingRsvp.dietary_notes : manualRsvpDietaryNotes} onChange={(event) => editingRsvp ? setEditingRsvp({ ...editingRsvp, dietary_notes: event.target.value }) : setManualRsvpDietaryNotes(event.target.value)} /></label>
        <button type="submit" className="button-primary" disabled={busy || (!editingRsvp && (!manualGuestId || !activeEvents.length))}>{editingRsvp ? 'Salvar correção' : 'Registrar confirmação'} <Check size={15} /></button>{editingRsvp && <button type="button" className="button-outline" disabled={busy} onClick={() => setEditingRsvp(null)}>Cancelar</button>}
      </form>{manualEventId && !availableManualGuests.length && !editingRsvp && <p className="buffet-empty">Todos os convidados elegíveis já têm resposta para este evento.</p>}</section>
      <section className="role-card superadmin-card couple-rsvp-print"><div className="role-card-heading"><div><span className="eyebrow">RESPOSTAS POR EVENTO</span><h2>Lista de quem respondeu</h2></div><span className="task-count">{pluralize(rsvpExportRows.length, 'resposta', 'respostas')}</span></div><div className="couple-rsvp-toolbar"><label>Filtrar relatório<select value={rsvpExportEventId} onChange={(event) => setRsvpExportEventId(event.target.value)}><option value="">Todos os eventos</option>{events.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button className="button-outline print-button" disabled={!rsvpExportRows.length} onClick={exportRsvpPdf}><Printer size={15} /> Exportar relatório em PDF</button></div><div className="superadmin-table-wrap"><table className="superadmin-table"><thead><tr><th>CONVIDADO</th><th>EVENTO</th><th>RESPOSTA</th><th>CANAL</th><th>PESSOAS</th><th>RESTRIÇÕES</th><th>AÇÃO</th></tr></thead><tbody>{rsvpExportRows.map((item) => <tr key={item.id}><td><strong>{item.guest_name}</strong></td><td>{item.event_name}</td><td>{item.status === 'confirmed' ? 'Confirmou' : 'Não poderá comparecer'}</td><td>{item.is_anonymized ? 'Histórico preservado' : item.source === 'manual' ? 'Registrado pelo casal' : 'Resposta do convidado'}</td><td>{item.party_size}</td><td>{item.dietary_notes || '—'}</td><td><button className="button-outline print-button" disabled={busy || Boolean(item.is_anonymized)} title={item.is_anonymized ? 'Histórico preservado sem dados pessoais e sem possibilidade de edição.' : undefined} onClick={() => editRsvp(item)} aria-label={`Corrigir resposta de ${item.guest_name} para ${item.event_name}`}><Pencil size={14} /> Corrigir</button></td></tr>)}</tbody></table></div>{!rsvpExportRows.length && <p className="buffet-empty">As respostas dos convidados aparecerão aqui.</p>}</section>
    </>}    {tab === 'events' && <div className="couple-events-tab">
      <section className="role-card event-management-card"><div className="role-card-heading"><div><h2>Eventos</h2></div><div className="event-management-actions"><span className="task-count">{activeEvents.length}/6 ativos</span>{!eventFormOpen && activeEvents.length < 6 && <button className="button-primary" type="button" onClick={openWeddingEventForm}>Adicionar evento <CalendarDays size={15} /></button>}</div></div><p className="team-access-note">O nome, a data e os dados do local aparecem no convite depois que vocês salvam o evento e publicam as alterações do site.</p>
        {eventFormOpen && <div className="event-editor-panel"><div className="event-editor-heading"><div><h3>{editingEventId ? 'Editar evento' : 'Novo evento'}</h3><p>Selecione os grupos que terão acesso. Sem seleção, todos os convidados poderão ver o evento.</p></div><button className="button-outline" type="button" onClick={resetWeddingEventForm} disabled={busy}>Fechar</button></div><form className="wedding-event-form" onSubmit={saveWeddingEvent}><label>Tipo<select value={eventType} onChange={(event) => changeWeddingEventType(event.target.value)}><option value="ceremony">Cerimônia</option><option value="reception">Recepção</option><option value="rehearsal">Ensaio</option><option value="brunch">Brunch</option><option value="other">Outro</option></select></label><label>Nome do evento<input value={eventName} onChange={(event) => setEventName(event.target.value)} maxLength="120" required placeholder="Nome que aparecerá para os convidados" /></label><label>Data e hora<input type="datetime-local" value={eventStartsAt} onChange={(event) => setEventStartsAt(event.target.value)} />{!editingEventId && wedding?.event_date && !wedding?.event_time && <small className="event-date-note">O casamento tem uma data, mas não um horário cadastrado. Informe a data e o horário deste evento.</small>}</label><label>Local<input value={eventVenue} onChange={(event) => setEventVenue(event.target.value)} maxLength="160" /></label><label className="event-form-wide">Endereço<input value={eventAddress} onChange={(event) => setEventAddress(event.target.value)} maxLength="500" /></label>{groups.length > 0 && <fieldset className="event-group-access"><legend>Quem pode acessar este evento?</legend><p>Se nenhum grupo for selecionado, todos os convidados poderão acessar.</p><div>{groups.map((group) => <label key={group.id}><input type="checkbox" checked={eventGroupIds.includes(group.id)} onChange={(change) => setEventGroupIds((current) => change.target.checked ? [...current, group.id] : current.filter((id) => id !== group.id))} />{group.name}</label>)}</div></fieldset>}<div className="event-form-actions"><button className="button-primary" type="submit" disabled={busy || (!editingEventId && events.filter((item) => item.status !== 'archived').length >= 6)}>{editingEventId ? 'Salvar alterações' : 'Criar evento'} <CalendarDays size={15} /></button><button className="button-outline" type="button" disabled={busy} onClick={resetWeddingEventForm}>Cancelar</button></div></form></div>}
        {error && <p className="admin-form-error event-page-error" role="alert">{error}</p>}
        <label className="panel-list-filter">Exibir<select value={eventListStatus} onChange={(event) => setEventListStatus(event.target.value)}><option value="active">Ativos</option><option value="archived">Arquivados</option><option value="all">Todos</option></select></label><div className="wedding-event-list">{visibleEvents.length ? visibleEvents.map((item) => <article key={item.id}><div className="event-list-details"><strong>{item.name}</strong><small>{item.starts_at ? new Date(item.starts_at).toLocaleString('pt-BR') : 'Data a definir'} · {item.venue_name || 'Local a definir'}</small><small>{item.group_ids?.length ? `Acesso: ${groups.filter((group) => item.group_ids.includes(group.id)).map((group) => group.name).join(', ')}` : 'Acesso: todos os convidados'}</small></div><div className="wedding-event-actions"><span className={`admin-state ${item.status === 'archived' ? '' : 'admin-state-active'}`}>{EVENT_TYPE_LABELS[item.event_type] || EVENT_TYPE_LABELS.other} · {item.status === 'archived' ? 'Arquivado' : 'Ativo'}</span><button className="button-outline" disabled={busy} onClick={() => editWeddingEvent(item)}>Editar</button><button className="button-outline" disabled={busy || (item.status === 'archived' && events.filter((event) => event.status !== 'archived').length >= 6)} onClick={() => setWeddingEventStatus(item, item.status === 'archived' ? 'active' : 'archived')}>{item.status === 'archived' ? 'Restaurar' : 'Arquivar'}</button><button className="button-outline event-delete-button" disabled={busy} onClick={() => deleteWeddingEvent(item)}>Excluir</button></div></article>) : <p className="buffet-empty event-empty-state">{eventListStatus === 'archived' ? 'Nenhum evento arquivado.' : 'Nenhum evento cadastrado.'}</p>}</div>
      </section>
    </div>}
    {tab === 'team' && <>
      <EditorGroup title="Adicionar à equipe"><section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">ACESSO PROFISSIONAL</span><h2>Adicionar à equipe</h2></div><Shield size={18} /></div><p className="team-access-note">Segurança lê os QR codes e registra as entradas. Cerimonialista vê somente os dias que faltam, quantos confirmaram, quantos chegaram e baixa a planilha final. Nenhum dos dois acessa o painel do casal. Várias pessoas podem usar o mesmo link e a mesma senha, e ele vale até vocês desativarem.</p><form className="team-invitation-form" onSubmit={createTeamInvitation}><label>Nome<input value={teamName} onChange={(event) => setTeamName(event.target.value)} maxLength="160" required /></label><label>E-mail<input type="email" value={teamEmail} onChange={(event) => setTeamEmail(event.target.value)} maxLength="254" required /></label><label>Função<select value={teamProfession} onChange={(event) => setTeamProfession(event.target.value)}><option value="cerimonialista">Cerimonialista</option><option value="seguranca">Segurança</option></select></label><fieldset><legend>Eventos autorizados</legend>{activeEvents.map((event) => <label key={event.id}><input type="checkbox" checked={teamEventIds.includes(event.id)} disabled={busy} onChange={(input) => setTeamEventIds((current) => input.target.checked ? [...current, event.id] : current.filter((id) => id !== event.id))} />{event.name}</label>)}{!activeEvents.length && <span>Cadastre um evento ativo antes de convidar a equipe.</span>}</fieldset><button type="submit" className="button-primary" disabled={busy || !activeEvents.length || !teamEventIds.some((id) => activeEvents.some((item) => item.id === id))}>{busy ? 'Criando acesso…' : 'Gerar link da equipe'} <ArrowRight size={15} /></button></form>{teamInvitation && <div className="team-invitation-result"><strong>Convite de {teamInvitation.name}</strong><span>{teamInvitation.email} · {teamInvitation.profession === 'seguranca' ? 'Segurança' : 'Cerimonialista'} · não precisa renovar</span>{teamInvitation.requiresLogin && <span>Este e-mail já tem conta no Meu Altar: a pessoa entra com a senha dessa conta. Se não lembrar, usa “Não lembro a senha” na tela do link.</span>}<div><input readOnly value={teamInvitation.invitationUrl} aria-label="Link individual para acesso da equipe" onFocus={(event) => event.target.select()} /><button type="button" className="button-outline" onClick={copyTeamInvitation}><Copy size={14} /> Copiar link</button><a className="button-outline" href={`https://wa.me/?text=${encodeURIComponent(`Acesse a área segura da equipe do casamento: ${teamInvitation.invitationUrl}`)}`} target="_blank" rel="noreferrer"><MessageCircle size={14} /> Enviar pelo WhatsApp</a></div></div>}</section></EditorGroup>
      <section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">MEMBROS DO CASAMENTO</span><h2>Equipe cadastrada</h2></div><span className="task-count">{members.filter((member) => ['event_staff', 'checkin_staff'].includes(member.role)).length} profissionais</span></div><p className="team-access-note">Os acessos não vencem e podem ser desativados ou excluídos a qualquer momento.</p><p className="team-entry-address">Depois do primeiro acesso, a equipe entra em <strong>{`${window.location.origin}/equipe`}</strong> com o e-mail e a senha cadastrados.<button type="button" className="button-outline" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/equipe`).then(() => notify('Endereço da equipe copiado.')).catch(() => notify('Não foi possível copiar o endereço.'))}><Copy size={14} /> Copiar endereço</button></p><div className="team-member-list">{members.filter((member) => ['event_staff', 'checkin_staff'].includes(member.role)).map((member) => <article className="team-member-row" key={member.id}><div><strong>{member.display_name || member.email}</strong><small>{member.email} · {member.profession === 'seguranca' ? 'Segurança' : member.profession === 'cerimonialista' ? 'Cerimonialista' : 'Equipe de entrada'}</small></div><label>Status<select value={member.status} disabled={busy || member.status === 'pending'} onChange={(event) => updateMember(member, { status: event.target.value })}><option value="active">Ativo</option><option value="revoked">Desativado</option><option value="pending" disabled>Pendente</option></select></label><button type="button" className="button-outline guest-remove-button" disabled={busy} onClick={() => deleteTeamMember(member)}><Trash2 size={14} /> Excluir</button></article>)}{!members.some((member) => ['event_staff', 'checkin_staff'].includes(member.role)) && <p className="buffet-empty">Nenhum profissional foi adicionado à equipe.</p>}</div></section>
      {activeEvents.length > 0 && members.some((member) => ['event_staff', 'checkin_staff'].includes(member.role)) && <section className="role-card"><details className="team-event-permissions"><summary>Gerenciar eventos autorizados</summary><div className="team-assignment-list">{members.filter((member) => ['event_staff', 'checkin_staff'].includes(member.role)).map((member) => <article key={member.id}><strong>{member.display_name || member.email}<small>{member.email}</small></strong><div>{activeEvents.map((event) => { const assigned = assignments.some((item) => item.membership_id === member.id && item.event_id === event.id); return <label key={event.id}><input type="checkbox" checked={assigned} disabled={busy || member.status !== 'active'} onChange={(input) => assignMember(event.id, member, input.target.checked)} />{event.name}</label> })}</div></article>)}</div></details></section>}
    </>}
    {tab === 'gifts' && <>
      <GiftHub gifts={gifts} pixEnabled={Boolean(siteConfig.pix?.enabled && siteConfig.pix.key?.trim())} displayLabel={({ inline: 'Na página do convite', page: 'Em página própria', hidden: 'Oculta' })[['inline', 'page', 'hidden'].includes(siteConfig.giftDisplayMode) ? siteConfig.giftDisplayMode : ((siteConfig.enabledSections || []).includes('Lista de presentes') ? 'inline' : 'hidden')]} busy={busy} onStart={startGift} onAddPreset={addGiftPreset} pix={siteConfig.pix || {}} pixValid={isValidPixKey(siteConfig.pix?.key)} saving={siteConfigLoading} onPixChange={(patch) => setSiteConfig((current) => { const next = { key: current.pix?.key || '', holderName: current.pix?.holderName || '', ...patch }; return { ...current, pix: { ...next, enabled: isValidPixKey(next.key) } } })} onSavePix={() => publishSite(null, { ...siteConfig, pix: { ...siteConfig.pix, enabled: isValidPixKey(siteConfig.pix?.key) } })} onShowList={() => document.getElementById('gift-list-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
      {giftFormOpen && <section className="role-card" id="gift-form-card"><div className="role-card-heading"><h2>{editingGift ? 'Editar presente' : 'Adicionar presente'}</h2><button type="button" className="button-outline" disabled={busy} onClick={resetGiftForm}>Fechar</button></div><p className="team-access-note">O convidado escolhe o presente e transfere o valor diretamente para a chave Pix de vocês.</p><form className="gift-management-form" onSubmit={saveGift}><label>Nome do presente<input value={giftTitle} onChange={(event) => setGiftTitle(event.target.value)} maxLength="120" required /></label><label>Valor para sugerir<select value={giftType} onChange={(event) => setGiftType(event.target.value)}><option value="fixed">Sugerir um valor</option><option value="custom">Deixar livre</option></select></label>{giftType === 'fixed' && <label>Valor sugerido (R$)<input inputMode="decimal" value={giftAmount} onChange={(event) => setGiftAmount(event.target.value)} placeholder="150,00" required /></label>}<label className="gift-form-wide">Descrição<textarea rows="3" maxLength="500" value={giftDescription} onChange={(event) => setGiftDescription(event.target.value)} /></label>{editingGift && <label>Status<select value={editingGift.status} onChange={(event) => setEditingGift({ ...editingGift, status: event.target.value })}><option value="active">Ativo</option><option value="archived">Arquivado</option></select></label>}<div className="gift-form-actions"><button type="submit" className="button-primary" disabled={busy || (!editingGift && gifts.filter((item) => item.status === 'active').length >= 60)}>{editingGift ? 'Salvar presente' : 'Adicionar à lista'} <Check size={15} /></button></div></form></section>}

      <section className="role-card gift-list-card" id="gift-list-card"><div className="role-card-heading"><div><span className="eyebrow">PASSO 2 · SUA LISTA</span><h2>Presentes da lista</h2></div><span className="task-count">{activeGiftItems.length}/60 ativos</span></div>{gifts.length > 0 && <div className="gift-list-overview"><div><span>Sua lista tem</span><strong>{activeGiftItems.length} {activeGiftItems.length === 1 ? 'presente' : 'presentes'}</strong></div><div><span>Valor total</span><strong>{formatBrlCents(giftTotalCents)}</strong></div><label>Filtrar por<select value={giftListStatus} onChange={(event) => setGiftListStatus(event.target.value)}><option value="active">Ativos</option><option value="archived">Arquivados</option><option value="all">Todos</option></select></label><label>Ordenar por<select value={giftListSort} onChange={(event) => setGiftListSort(event.target.value)}><option value="name">Nome</option><option value="price-asc">Menor valor</option><option value="price-desc">Maior valor</option></select></label><label>Buscar<input type="search" value={giftListQuery} onChange={(event) => setGiftListQuery(event.target.value)} placeholder="Nome do presente" /></label></div>}{gifts.length === 0 ? <div className="gift-empty"><Gift size={30} aria-hidden="true" /><h3>Sua lista ainda está vazia</h3><p>Comecem por uma lista pronta e ajustem os valores depois, ou criem os presentes do seu jeito. Todo pagamento vai para a chave Pix de vocês.</p><div className="gift-empty-actions"><button type="button" className="button-primary" onClick={() => document.getElementById('gift-open-preset')?.click()}>Escolher uma lista pronta</button><button type="button" className="button-outline" onClick={() => startGift('fixed')}>Criar um presente</button></div></div> : <div className="couple-gift-list">{filteredGifts.map((gift) => <article className="couple-gift-card" key={gift.id}><div className="couple-gift-card-photo"><GiftThumb photoId={siteConfig.giftPresentation?.[gift.id]?.photoId} title={gift.title} /><span className={'admin-state ' + (gift.status === 'active' ? 'admin-state-active' : '')}>{gift.status === 'active' ? 'Ativo' : 'Arquivado'}</span><button type="button" className="button-outline" disabled={busy} onClick={() => startGiftEdit(gift)} aria-label={'Editar ' + gift.title}><Pencil size={14} /></button></div><div className="couple-gift-card-content"><strong>{gift.title}</strong><small>{gift.gift_type === 'custom' || !gift.amount_cents ? 'Contribuição · valor livre' : 'Pix direto · ' + formatBrlCents(gift.amount_cents)}{siteConfig.giftPresentation?.[gift.id]?.category ? ' · ' + siteConfig.giftPresentation[gift.id].category : ''}</small>{gift.description && <p>{gift.description}</p>}<div className="couple-gift-card-footer"><strong>{gift.gift_type === 'fixed' && gift.amount_cents ? formatBrlCents(gift.amount_cents) : 'Valor livre'}</strong>{gift.status === 'active' ? <button type="button" className="button-outline guest-remove-button" disabled={busy} onClick={() => archiveGift(gift)}>Remover</button> : <button type="button" className="button-outline" disabled={busy || activeGiftItems.length >= 60} onClick={() => restoreGift(gift)}>Restaurar</button>}</div></div></article>)}{!filteredGifts.length && <p className="buffet-empty">Nenhum presente encontrado com esse filtro.</p>}</div>}</section>
      <details className="gift-advanced"><summary><span className="eyebrow">PASSO 3 · OPCIONAL</span><strong>Categorias, fotos e como a lista aparece no convite</strong></summary><GiftPresentationManager weddingId={weddingId} gifts={gifts} config={siteConfig} setConfig={setSiteConfig} onSave={saveSiteDraft} onPublish={publishSite} saving={siteConfigLoading} /></details>
    </>}
    {tab === 'guests' && !isEditor && guestSection === 'godparents' && <>
      <section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">ORIENTAÇÕES INDIVIDUAIS</span><h2>{editingGodparentTask ? 'Editar orientação' : 'Enviar orientação'}</h2></div></div><p className="team-access-note">Defina o perfil como padrinho ou madrinha no convite da pessoa para enviar orientações individuais.</p><form className="godparent-task-form" id="godparent-task-form" onSubmit={createGodparentTask}><label>Padrinho ou madrinha<select value={taskGuestId} onChange={(event) => setTaskGuestId(event.target.value)} required><option value="">Selecione um convite ou grupo</option><optgroup label="Padrinhos individuais">{godparentGuests.map((guest) => <option value={guest.id} key={guest.id}>{guest.name}</option>)}</optgroup><optgroup label="Grupos de padrinhos">{groups.filter((group) => godparentGuests.some((guest) => guest.group_id === group.id)).map((group) => <option value={`group:${group.id}`} key={`group:${group.id}`}>{group.name}</option>)}</optgroup></select></label><label>Tarefa<input value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} maxLength="160" required /></label><label>Prazo<input type="datetime-local" value={taskDueAt} onChange={(event) => setTaskDueAt(event.target.value)} /></label><label className="godparent-task-wide">Detalhes<textarea value={taskDetails} onChange={(event) => setTaskDetails(event.target.value)} maxLength="2000" rows="3" /></label><button className="button-primary" disabled={busy || !godparentGuests.length} type="submit">{editingGodparentTask ? 'Salvar alterações' : 'Atribuir orientação'} <Heart size={15} /></button>{editingGodparentTask && <button className="button-outline" type="button" disabled={busy} onClick={cancelGodparentTaskEdit}>Cancelar</button>}</form>{!godparentGuests.length && <p className="buffet-empty">Edite um convite na lista acima e escolha o perfil de padrinho ou madrinha para liberar tarefas.</p>}</section>
      <section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">TAREFAS ENVIADAS</span><h2>Orientações por convite</h2></div><span className="task-count">{godparentTasks.length} tarefas</span></div><div className="godparent-admin-task-list">{godparentTasks.map((task) => <article key={task.id}><div><strong>{task.title}</strong><small>{task.guest_name} · {task.due_at ? new Date(task.due_at).toLocaleString('pt-BR') : 'Sem prazo'}</small>{task.details && <p>{task.details}</p>}</div><div className="godparent-task-actions"><span className={`admin-state ${task.status === 'done' ? 'admin-state-active' : ''}`}>{task.status === 'done' ? 'Concluída' : 'Pendente'}</span><button type="button" className="button-outline" disabled={busy} onClick={() => editGodparentTask(task)}>Editar</button><button type="button" className="button-outline guest-remove-button" disabled={busy} onClick={() => deleteGodparentTask(task)}>Excluir</button></div></article>)}{!godparentTasks.length && <p className="buffet-empty">As tarefas atribuídas aparecerão aqui.</p>}</div></section>
    </>}
    {tab === 'memories' && <><CameraQrCard key={weddingId} weddingId={weddingId} wedding={weddings.find((item) => item.id === weddingId)} style={cameraPosterStyle(publishedSiteConfig || siteConfig)} notify={notify} confirmAction={confirmAction} onEditSite={() => selectPanelTab('site')} /><GuestPhotoAlbum weddingId={weddingId} notify={notify} confirmAction={confirmAction} /></>}
    {tab === 'expenses' && !isReader && !isEditor && <WeddingExpenseManager weddingId={weddingId} expenses={expenses} onReload={() => refreshAfterConfirmedMutation(weddingId)} />}
    {tab === 'home' && <HomeDashboard key={weddingId} wedding={weddings.find((item) => item.id === weddingId)} publishedAt={sitePublishedAt} coverUrl={panelCoverUrl} cover={homeCoverLook(siteConfig)} notify={notify} onOpen={selectPanelTab} onEditSite={() => selectPanelTab('site')} cards={homeCards()} />}
    {tab === 'home' && !isEditor && !isReader && <AttendanceCounts key={`counts-${weddingId}`} weddingId={weddingId} />}
    {tab === 'site' && <CoupleSiteEditor key={weddingId} wedding={wedding} events={activeEvents} gifts={gifts} config={siteConfig} savedConfig={savedSiteConfig} publishedConfig={publishedSiteConfig} publishedAt={sitePublishedAt} setConfig={setSiteConfig} onSave={saveSiteDraft} onPublish={publishSite} saving={siteConfigLoading} confirmAction={confirmAction} notify={notify} />}
   </div>
     </>}</main>{onboardingOpen && <div className="couple-tour-backdrop"><section className="couple-tour-dialog" role="dialog" aria-modal="true" aria-labelledby="couple-tour-title"><span className="eyebrow">PASSO {onboardingStep + 1} DE {onboardingSteps.length}</span><h2 id="couple-tour-title">{onboardingSteps[onboardingStep].title}</h2><p>{onboardingSteps[onboardingStep].description}</p><div className="couple-tour-actions">{onboardingStep > 0 && <button className="button-outline" type="button" onClick={() => { const previous = onboardingStep - 1; setOnboardingStep(previous); selectPanelTab(onboardingSteps[previous].tab) }}>Voltar</button>}<button className="button-outline" type="button" onClick={finishOnboarding}>Pular tour</button><button className="button-primary" type="button" onClick={() => { if (onboardingStep === onboardingSteps.length - 1) { finishOnboarding(); return } const next = onboardingStep + 1; setOnboardingStep(next); selectPanelTab(onboardingSteps[next].tab) }}>{onboardingStep === onboardingSteps.length - 1 ? 'Concluir' : 'Próximo'}</button></div></section></div>}<footer className="role-footer"><span>Área dos noivos</span></footer></div>
}

function WeddingExpenseManager({ weddingId, expenses, onReload }) {
  const [draft, setDraft] = useState({ supplierName: '', supplierContact: '', category: '', description: '', totalAmount: '', dueDate: '', reminderEnabled: false })
  const [editingId, setEditingId] = useState('')
  const [expenseQuery, setExpenseQuery] = useState('')
  const [expenseStatus, setExpenseStatus] = useState('active')
  const [payments, setPayments] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const activeExpenses = expenses.filter((expense) => expense.status === 'active')
  const filteredExpenses = expenses.filter((expense) => (expenseStatus === 'all' || expense.status === expenseStatus) && (expense.supplier_name + ' ' + (expense.category || '') + ' ' + (expense.description || '')).toLocaleLowerCase('pt-BR').includes(expenseQuery.trim().toLocaleLowerCase('pt-BR')))
  const totals = activeExpenses.reduce((sum, expense) => ({
    total: sum.total + expense.total_amount_cents,
    paid: sum.paid + expense.paid_amount_cents,
  }), { total: 0, paid: 0 })

  function resetDraft() {
    document.getElementById('wedding-expense-form')?.closest('details')?.removeAttribute('open')
    setDraft({ supplierName: '', supplierContact: '', category: '', description: '', totalAmount: '', dueDate: '', reminderEnabled: false })
    setEditingId('')
  }

  async function submit(event) {
    event.preventDefault()
    const totalAmountCents = parseBrlCents(draft.totalAmount)
    if (totalAmountCents === null || totalAmountCents < 1) {
      setError('Informem um valor total válido em reais.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/couple/weddings/${weddingId}/expenses${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, totalAmountCents, dueDate: draft.dueDate || null }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'expense_save_failed')
      resetDraft()
      try {
        await onReload()
      } catch {
        setError('O registro foi salvo, mas a lista não atualizou. Recarreguem a página para conferir.')
      }
    } catch (cause) {
      setError(cause.message === 'expense_total_below_paid_amount' ? 'O valor do contrato não pode ficar abaixo do que já foi pago.' : cause.message === 'wedding_expense_not_found' ? 'Esta despesa não está mais disponível. Atualizem a lista e tentem novamente.' : 'Não foi possível salvar esta despesa. Confiram os dados e tentem novamente.')
    } finally {
      setBusy(false)
    }
  }

  function startEdit(expense) {
    document.getElementById('wedding-expense-form')?.closest('details')?.setAttribute('open', '')
    setEditingId(expense.id)
    setDraft({ supplierName: expense.supplier_name, supplierContact: expense.supplier_contact, category: expense.category, description: expense.description, totalAmount: (expense.total_amount_cents / 100).toFixed(2), dueDate: expense.due_date || '', reminderEnabled: expense.reminder_enabled })
    document.getElementById('wedding-expense-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function archive(expense) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/couple/weddings/${weddingId}/expenses/${expense.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'archived' }) })
      if (!response.ok) throw new Error('expense_archive_failed')
      try {
        await onReload()
      } catch {
        setError('A despesa foi arquivada, mas a lista não atualizou. Recarreguem a página para conferir.')
      }
    } catch {
      setError('Não foi possível arquivar este registro.')
    } finally {
      setBusy(false)
    }
  }

  async function restore(expense) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/couple/weddings/${weddingId}/expenses/${expense.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'active' }) })
      if (!response.ok) throw new Error('expense_restore_failed')
      await onReload()
    } catch {
      setError('Não foi possível restaurar este registro.')
    } finally {
      setBusy(false)
    }
  }

  async function addPayment(expense) {
    const payment = payments[expense.id] || { amount: '', paidAt: new Date().toISOString().slice(0, 10), notes: '' }
    const amountCents = parseBrlCents(payment.amount)
    if (amountCents === null || amountCents < 1) {
      setError('Informem um valor válido para registrar o pagamento.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/couple/weddings/${weddingId}/expenses/${expense.id}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountCents, paidAt: payment.paidAt, notes: payment.notes }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'expense_payment_failed')
      setPayments((current) => ({ ...current, [expense.id]: { amount: '', paidAt: new Date().toISOString().slice(0, 10), notes: '' } }))
      try {
        await onReload()
      } catch {
        setError('O pagamento foi anotado, mas a lista não atualizou. Recarreguem a página para conferir.')
      }
    } catch (cause) {
      setError(cause.message === 'expense_payment_exceeds_balance' ? 'Esse valor ultrapassa o saldo que falta pagar.' : 'Não foi possível registrar o pagamento.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="wedding-expense-manager">
    <section className="role-card"><div className="role-card-heading"><h2>Despesas</h2><button type="button" className="button-primary" onClick={() => document.getElementById('wedding-expense-form')?.closest('details')?.setAttribute('open', '')}>Adicionar despesa</button></div><div className="expense-summary-grid"><article><span>Total contratado</span><strong>{formatBrlCents(totals.total)}</strong></article><article><span>Total já pago</span><strong>{formatBrlCents(totals.paid)}</strong></article><article><span>Falta pagar</span><strong>{formatBrlCents(totals.total - totals.paid)}</strong></article></div></section>
      <section className="role-card expense-form-card"><details className="expense-form-details"><summary>{editingId ? 'Editar fornecedor ou despesa' : 'Adicionar fornecedor ou despesa'}</summary><form id="wedding-expense-form" className="wedding-expense-form" onSubmit={submit}><label>Fornecedor<input value={draft.supplierName} maxLength="160" onChange={(event) => setDraft((current) => ({ ...current, supplierName: event.target.value }))} required /></label><label>Contato do fornecedor, opcional<input value={draft.supplierContact} maxLength="254" onChange={(event) => setDraft((current) => ({ ...current, supplierContact: event.target.value }))} /></label><label>Categoria, opcional<input value={draft.category} maxLength="80" onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} placeholder="Ex.: decoração" /></label><label>Valor do contrato (R$)<input inputMode="decimal" value={draft.totalAmount} onChange={(event) => setDraft((current) => ({ ...current, totalAmount: event.target.value }))} placeholder="0,00" required /></label><label>Vencimento da próxima parcela<input type="date" value={draft.dueDate} onChange={(event) => setDraft((current) => ({ ...current, dueDate: event.target.value, reminderEnabled: event.target.value ? current.reminderEnabled : false }))} /></label><label className="expense-reminder-toggle"><input type="checkbox" checked={draft.reminderEnabled} disabled={!draft.dueDate} onChange={(event) => setDraft((current) => ({ ...current, reminderEnabled: event.target.checked }))} /><span>Receber lembrete mensal por e-mail{!draft.dueDate && <small>Adicione um vencimento para ativar.</small>}</span></label><label className="expense-description-field">Descrição e observações<textarea rows="3" maxLength="2000" value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} /></label><div className="expense-form-actions"><button className="button-primary" disabled={busy} type="submit">{busy ? 'Salvando…' : editingId ? 'Salvar alterações' : 'Adicionar registro'} <Check size={15} /></button>{editingId && <button className="button-outline" disabled={busy} type="button" onClick={resetDraft}>Cancelar</button>}</div></form></details>{error && <p className="admin-form-error" role="alert">{error}</p>}</section>
    <section className="role-card"><div className="role-card-heading"><h2>Despesas cadastradas</h2><span className="task-count">{activeExpenses.length} ativas</span></div><div className="panel-list-toolbar"><label>Buscar despesa<input type="search" value={expenseQuery} onChange={(event) => setExpenseQuery(event.target.value)} placeholder="Fornecedor, categoria ou descrição" /></label><label>Exibir<select value={expenseStatus} onChange={(event) => setExpenseStatus(event.target.value)}><option value="active">Ativas</option><option value="archived">Arquivadas</option><option value="all">Todas</option></select></label></div><div className="wedding-expense-list">{filteredExpenses.map((expense) => { const remaining = expense.total_amount_cents - expense.paid_amount_cents; const payment = payments[expense.id] || { amount: '', paidAt: new Date().toISOString().slice(0, 10), notes: '' }; return <article className={expense.status === 'archived' ? 'is-archived' : ''} key={expense.id}><div className="wedding-expense-heading"><div><strong>{expense.supplier_name}</strong><small>{[expense.category, expense.description].filter(Boolean).join(' · ') || 'Sem descrição adicional'}</small></div><span className={`admin-state ${expense.status === 'active' ? 'admin-state-active' : ''}`}>{expense.status === 'active' ? 'Ativa' : 'Arquivada'}</span></div><div className="wedding-expense-values"><span>Contrato <strong>{formatBrlCents(expense.total_amount_cents)}</strong></span><span>Pago <strong>{formatBrlCents(expense.paid_amount_cents)}</strong></span><span>Saldo <strong>{formatBrlCents(remaining)}</strong></span><span>Vencimento <strong>{expense.due_date ? new Date(`${expense.due_date}T12:00:00`).toLocaleDateString('pt-BR') : 'Não informado'}</strong></span></div>{expense.supplier_contact && <p className="team-access-note">Contato: {expense.supplier_contact}</p>}{expense.status === 'active' && <><details className="expense-payment-details"><summary>Registrar pagamento</summary><div className="expense-payment-form"><label>Valor pago (R$)<input inputMode="decimal" value={payment.amount} onChange={(event) => setPayments((current) => ({ ...current, [expense.id]: { ...payment, amount: event.target.value } }))} placeholder="0,00" /></label><label>Data<input type="date" value={payment.paidAt} onChange={(event) => setPayments((current) => ({ ...current, [expense.id]: { ...payment, paidAt: event.target.value } }))} /></label><label>Observação<input value={payment.notes} maxLength="500" onChange={(event) => setPayments((current) => ({ ...current, [expense.id]: { ...payment, notes: event.target.value } }))} /></label><button className="button-outline" type="button" disabled={busy || remaining === 0} onClick={() => addPayment(expense)}>Salvar pagamento</button></div></details><div className="wedding-expense-actions"><button className="button-outline" type="button" disabled={busy} onClick={() => startEdit(expense)}>Editar</button><button className="button-outline" type="button" disabled={busy} onClick={() => archive(expense)}>Arquivar</button></div></>}{expense.status === 'archived' && <div className="wedding-expense-actions"><button className="button-outline" type="button" disabled={busy} onClick={() => restore(expense)}>Restaurar despesa</button></div>}{expense.payments.length > 0 && <details className="expense-payment-history"><summary>Histórico de pagamentos ({expense.payments.length})</summary><ul>{expense.payments.map((item) => <li key={item.id}><span>{new Date(`${item.paid_at}T12:00:00`).toLocaleDateString('pt-BR')} · {item.notes || 'Pagamento registrado'}</span><strong>{formatBrlCents(item.amount_cents)}</strong></li>)}</ul></details>}</article> })}{!filteredExpenses.length && <p className="buffet-empty">{expenses.length ? 'Nenhuma despesa encontrada com esse filtro.' : 'Adicione a primeira despesa para acompanhar valores e vencimentos.'}</p>}</div></section>
  </div>
}

function GiftPresentationManager({ weddingId, gifts, config, setConfig, onSave, onPublish, saving }) {
  const [media, setMedia] = useState([])
  const [mediaUrls, setMediaUrls] = useState({})
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const photoInputs = useRef({})
  const mediaUrlRegistry = useRef(new Set())
  const selectedPhotos = Object.values(config.giftPresentation || {}).map((item) => item?.photoId).filter(Boolean)
  const giftDisplayMode = ['inline', 'page', 'hidden'].includes(config.giftDisplayMode) ? config.giftDisplayMode : (config.enabledSections || []).includes('Lista de presentes') ? 'inline' : 'hidden'
  const pixDisplayMode = ['inline', 'page', 'hidden'].includes(config.pixDisplayMode) ? config.pixDisplayMode : config.pix?.enabled ? 'inline' : 'hidden'

  useEffect(() => {
    let active = true
    fetch(`/api/couple/weddings/${weddingId}/site-media`).then(async (response) => {
      if (!response.ok) throw new Error('Não foi possível carregar as fotos do casamento.')
      return response.json()
    }).then((result) => {
      if (active) setMedia(result.media || [])
    }).catch((cause) => {
      if (active) setError(friendlyErrorMessage(cause))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [weddingId])

  useEffect(() => {
    let active = true
    const ids = [...new Set([...selectedPhotos, ...media.filter((item) => item.mediaType === 'image').map((item) => item.id)])].filter((id) => !mediaUrls[id])
    if (!ids.length) return undefined
      Promise.all(ids.map(async (id) => {
      const response = await fetch(`/api/site-media/${id}`)
      if (!response.ok) return [id, null]
      const url = URL.createObjectURL(await response.blob())
      mediaUrlRegistry.current.add(url)
      return [id, url]
    })).then((entries) => {
      if (active) setMediaUrls((current) => ({ ...current, ...Object.fromEntries(entries.filter(([, url]) => url)) }))
    }).catch(() => {})
    return () => { active = false }
  }, [weddingId, JSON.stringify(selectedPhotos), JSON.stringify(Object.keys(mediaUrls)), media.length])

  useEffect(() => () => mediaUrlRegistry.current.forEach((url) => URL.revokeObjectURL(url)), [])

  function updateGiftPresentation(giftId, values) {
    setConfig((current) => ({ ...current, giftPresentation: { ...current.giftPresentation, [giftId]: { category: 'Outros', ...current.giftPresentation?.[giftId], ...values } } }))
  }

  async function uploadGiftPhoto(file, giftId) {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem compatível com o navegador.')
      let bitmap
      try {
        bitmap = await createImageBitmap(file)
      } catch {
        throw new Error('Não foi possível abrir esta imagem. Salve-a como JPG, PNG ou WebP e tente novamente.')
      }
      const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const context = canvas.getContext('2d')
      if (!context) {
        bitmap.close()
        throw new Error('Não foi possível preparar esta imagem. Tente outra vez.')
      }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.84))
      if (!blob) throw new Error('Não foi possível preparar esta imagem. Tente outra vez.')
      const upload = new File([blob], 'foto.webp', { type: 'image/webp' })
      const body = new FormData()
      body.set('file', upload)
      body.set('mediaType', 'image')
      const response = await fetch(`/api/couple/weddings/${weddingId}/site-media`, { method: 'POST', body })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error === 'gallery_limit_reached' ? `O casamento já atingiu o limite de ${SITE_MEDIA_LIMITS.photosPerWedding} fotos.` : result.error === 'media_storage_unavailable' || result.error === 'media_storage_write_failed' ? 'O armazenamento está indisponível agora. Tente novamente em alguns minutos.' : 'Não foi possível guardar esta foto. Tente novamente.')
      setMedia((current) => [...current, result])
      updateGiftPresentation(giftId, { photoId: result.id })
    } catch (cause) {
      setError(friendlyErrorMessage(cause, 'Não foi possível guardar esta foto.'))
    } finally {
      setBusy(false)
      Object.values(photoInputs.current).forEach((input) => { if (input) input.value = '' })
    }
  }

  return <section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">APRESENTAÇÃO DOS PRESENTES</span><h2>Organizar presentes</h2></div><Gift size={19} /></div><p className="team-access-note">Categorias, fotos e formas de exibir a lista ficam nesta área. As alterações são aplicadas ao convite quando salvas ou publicadas.</p><div className="customizer-section-toggles"><label><input type="checkbox" checked={giftDisplayMode !== 'hidden'} onChange={(event) => setConfig((current) => ({ ...current, giftDisplayMode: event.target.checked ? 'inline' : 'hidden' }))} /><span>Mostrar presentes no convite</span></label></div>{giftDisplayMode !== 'hidden' && <label className="font-pair-label">Como os presentes aparecem<select value={giftDisplayMode} onChange={(event) => setConfig((current) => ({ ...current, giftDisplayMode: event.target.value }))}><option value="inline">Exibir presentes diretamente no convite</option><option value="page">Mostrar somente o botão “Ver lista de presentes”</option></select></label>}<div className="customizer-section-toggles"><label><input type="checkbox" checked={pixDisplayMode !== 'hidden'} disabled={!config.pix?.key?.trim() && pixDisplayMode === 'hidden'} onChange={(event) => setConfig((current) => ({ ...current, pixDisplayMode: event.target.checked ? 'inline' : 'hidden', pix: { ...current.pix, enabled: event.target.checked && Boolean(current.pix?.key?.trim()) } }))} /><span>Mostrar Pix no convite</span></label></div>{pixDisplayMode !== 'hidden' && <label className="font-pair-label">Como o Pix aparece<select value={pixDisplayMode} onChange={(event) => setConfig((current) => ({ ...current, pixDisplayMode: event.target.value, pix: { ...current.pix, enabled: event.target.value === 'hidden' ? Boolean(current.pix?.enabled) : Boolean(current.pix?.key?.trim()) } }))}><option value="inline">Exibir chave Pix diretamente no convite</option><option value="page" disabled={!config.pix?.key?.trim()}>Mostrar somente o botão “Presentear via Pix”</option></select>{!config.pix?.key?.trim() && <small>Cadastrem a chave Pix abaixo para ativar esta opção.</small>}</label>}{loading ? <p className="team-access-note">Carregando as fotos do casamento…</p> : gifts.some((gift) => gift.status === 'active') ? <div className="customizer-gift-presentation-editor">{gifts.filter((gift) => gift.status === 'active').map((gift) => { const photoId = config.giftPresentation?.[gift.id]?.photoId || ''; const photo = mediaUrls[photoId]; const imageMedia = media.filter((item) => item.mediaType === 'image'); return <article className="gift-catalog-card" key={gift.id}><div className="gift-catalog-thumb">{photo ? <img src={photo} alt={`Foto escolhida para ${gift.title}`} /> : <span>Sem foto</span>}</div><div className="gift-catalog-body"><strong>{gift.title}</strong><small>Contribuição paga via Pix</small><label className="font-pair-label">Categoria<select value={config.giftPresentation?.[gift.id]?.category || 'Outros'} onChange={(event) => updateGiftPresentation(gift.id, { category: event.target.value })}>{GIFT_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></label><div className="choice-buttons gift-photo-choice" role="radiogroup" aria-label={`Foto de ${gift.title}`}><span className="choice-buttons-label">Foto do presente</span><div className="gift-photo-choice-grid"><button type="button" role="radio" aria-checked={!photoId} className={!photoId ? 'selected' : ''} onClick={() => updateGiftPresentation(gift.id, { photoId: null })}>Sem foto</button>{imageMedia.map((image, imageIndex) => <button key={image.id} type="button" role="radio" aria-checked={photoId === image.id} aria-label={`Foto ${imageIndex + 1}`} className={`gift-photo-thumb${photoId === image.id ? ' selected' : ''}`} onClick={() => updateGiftPresentation(gift.id, { photoId: image.id })}>{mediaUrls[image.id] ? <img src={mediaUrls[image.id]} alt="" /> : <span>{imageIndex + 1}</span>}</button>)}</div></div><input ref={(element) => { photoInputs.current[gift.id] = element }} type="file" accept="image/*" hidden onChange={(event) => uploadGiftPhoto(event.target.files?.[0], gift.id)} /><button type="button" className="button-outline" disabled={busy || imageMedia.length >= SITE_MEDIA_LIMITS.photosPerWedding} onClick={() => photoInputs.current[gift.id]?.click()}><Camera size={15} /> Enviar foto do presente</button></div></article> })}</div> : <p className="team-access-note">Cadastrem presentes acima para escolher categorias e fotos para cada item.</p>}{error && <p className="admin-form-error" role="alert">{error}</p>}<div className="gift-form-actions"><button type="button" className="button-outline" disabled={saving} onClick={() => onSave(null, config)}>{saving ? 'Salvando…' : 'Salvar rascunho'}</button><button type="button" className="button-primary" disabled={saving} onClick={() => onPublish(null, config)}>{saving ? 'Publicando…' : 'Salvar e publicar no convite'} <Check size={15} /></button></div></section>
}

function GuestPhotoAlbum({ weddingId, notify, confirmAction }) {
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyPhoto, setBusyPhoto] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true
    async function loadAlbum() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch('/api/couple/weddings/' + weddingId + '/photos')
        const result = await response.json()
        if (!response.ok) throw new Error('Não foi possível carregar as fotos.')
        if (active) setPhotos(result.photos || [])
      } catch (cause) {
        if (active) { setPhotos([]); setError(friendlyErrorMessage(cause)) }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadAlbum()
    return () => { active = false }
  }, [weddingId, retryCount])

  async function removePhoto(photo) {
    if (!await confirmAction('Remover a foto enviada por ' + photo.guest_name + '?', 'Remover foto', 'Remover', true)) return
    setBusyPhoto(photo.id)
    try {
      const response = await fetch('/api/couple/weddings/' + weddingId + '/photos/' + photo.id, { method: 'DELETE' })
      if (!response.ok) throw new Error('Não foi possível remover esta foto.')
      setPhotos((current) => current.filter((item) => item.id !== photo.id))
      notify('Foto removida do álbum')
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusyPhoto('')
    }
  }

  return <section className="role-card guest-photo-album"><div className="role-card-heading"><div><h2>Álbum dos convidados</h2></div><div className="photo-album-heading-actions"><span className="task-count">{photos.length} fotos</span><button type="button" className="button-outline photo-album-print-button" onClick={() => window.print()} disabled={!photos.length}><Printer size={15} /> Salvar em PDF</button></div></div>{loading ? <p>Carregando o álbum…</p> : error ? <div className="album-load-error" role="alert"><p>{error}</p><button type="button" className="button-outline" onClick={() => setRetryCount((count) => count + 1)}>Tentar novamente</button></div> : photos.length ? <div className="guest-photo-grid">{photos.map((photo) => <figure key={photo.id}><img src={'/api/couple/weddings/' + weddingId + '/photos/' + photo.id + '/image'} alt={'Foto enviada por ' + photo.guest_name + ' no evento ' + photo.event_name} loading="lazy" /><figcaption><span><strong>{photo.guest_name}</strong><small>{photo.event_name} · {new Date(photo.created_at).toLocaleDateString('pt-BR')}</small></span><button type="button" className="button-outline guest-remove-button photo-remove-button" onClick={() => removePhoto(photo)} disabled={busyPhoto === photo.id} aria-label={'Remover foto enviada por ' + photo.guest_name}><Trash2 size={14} /></button></figcaption></figure>)}</div> : <div className="guest-photo-empty"><Camera size={23} /><strong>O álbum ainda está vazio.</strong><span>As fotos enviadas pelos convidados aparecerão aqui.</span></div>}</section>
}
function PublishedOnlyDashboard({ account, wedding, config, events, publishedAt, onLogout }) {
  const published = publishedAt ? new Date(publishedAt).toLocaleString('pt-BR') : 'Ainda não publicado'
  return <div className="role-page couple-role-page"><header className="role-header"><a className="role-brand" href="/" aria-label={PRODUCT_NAME}><BrandMark /><strong>{PRODUCT_NAME} | Conteúdo publicado</strong></a><span className="role-preview">Acesso: {account?.email}</span><button className="button-outline" onClick={onLogout}>Sair</button></header><main className="role-main"><div className="role-intro"><span className="role-icon"><Eye size={19} /></span><span className="eyebrow">ACESSO DE LEITURA</span><h1>{wedding.partner_one_name} & {wedding.partner_two_name}</h1><p>Esta área mostra apenas a última versão publicada do site e dos eventos.</p></div><section className="role-card published-reader-card"><div className="role-card-heading"><div><span className="eyebrow">SITE DOS NOIVOS</span><h2>{config?.coverMessages?.['pt-BR'] || 'Convite do casamento'}</h2></div><span className="admin-state admin-state-active">Publicado</span></div><p>Endereço curto: {wedding.slug}</p><p>Estilo: {config?.theme || 'garden'} · Capa: {config?.coverLayout || 'full'} · Idioma: {config?.language || 'pt-BR'}</p><div className="browser-below published-reader-sections">{(config?.enabledSections || []).map((section) => <span key={section}>{section}</span>)}</div><small>Última publicação: {published}</small></section><section className="role-card"><div className="role-card-heading"><div><span className="eyebrow">PROGRAMAÇÃO PUBLICADA</span><h2>Eventos</h2></div><span className="task-count">{events.length} eventos</span></div>{events.length ? <div className="wedding-event-list">{events.map((event) => <article key={event.id}><div><strong>{event.name}</strong><small>{event.starts_at ? new Date(event.starts_at).toLocaleString('pt-BR') : 'Data a definir'} · {event.venue_name || 'Local a definir'}</small>{event.address && <small>{event.address}</small>}</div><span className="admin-state admin-state-active">{event.event_type}</span></article>)}</div> : <p className="buffet-empty">Nenhum evento está publicado.</p>}</section></main><footer className="role-footer"><span>Leitura do site publicado</span></footer></div>
}

function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 700px)').matches === true)
  useEffect(() => {
    const media = window.matchMedia?.('(max-width: 700px)')
    if (!media) return undefined
    const sync = () => setPhone(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return phone
}

const EditorCategory = createContext(null)

const EDITOR_CATEGORIES = [['photos', 'Fotos', Camera], ['theme', 'Temas e cores', Palette], ['cover', 'Capa', Crop], ['fonts', 'Letras', Type], ['text', 'Textos', FileText], ['sections', 'Seções', ListOrdered], ['extras', 'Detalhes', SlidersHorizontal], ['share', 'Compartilhar', Share2]]

function EditorGroup({ id, title, defaultOpen = false, children }) {
  const category = useContext(EditorCategory)
  const phone = useIsPhone()
  if (category !== null && id) return <div className="editor-category" role="group" aria-label={title} hidden={category !== id}>{children}</div>
  if (!phone) return children
  return <details className="editor-group" open={defaultOpen || undefined}><summary>{title}</summary><div className="editor-group-body">{children}</div></details>
}

const PANEL_HERO_ART = { site: 'hero-casal', events: 'album-cerimonia', guests: 'painel-convidados', team: 'painel-entrada', memories: 'fechamento', expenses: 'album-mesa' }

function PanelHero({ tab, title, status }) {
  const phone = useIsPhone()
  if (!phone || !PANEL_HERO_ART[tab]) return null
  return <header className="panel-hero" style={{ backgroundImage: `linear-gradient(110deg, rgba(27, 34, 28, .86), rgba(27, 34, 28, .3)), url('/images/fotos/${PANEL_HERO_ART[tab]}.webp')` }}><h2>{title}</h2><p>{status}</p></header>
}

function SitePhotoLibrary({ images, totalImages = images.length, mediaUrls, mediaLoadErrors, coverPhotoId, coverGallery, siteGallery, siteCarouselPhotos, siteCarouselEnabled, siteCarouselAutoplay, coverCarouselEnabled, mediaBusy, mediaUploadProgress, mediaError, failedPhotoUpload, onRetryUpload, remaining, coverInput, onUpload, onCoverSelect, onCarouselToggle, onCarouselPhotoToggle, onSitePhotoToggle, onSiteCarouselToggle, onSiteCarouselPhotoToggle, onReorderSiteCarousel, onSiteCarouselAutoplayToggle, onImageError, onDelete }) {
  return <section className="customizer-photo-library" aria-labelledby="customizer-photo-library-title">
    <div className="customizer-photo-library-heading"><div><span className="eyebrow">FOTOS DO CASAL</span><h4 id="customizer-photo-library-title">Capa, carrossel e galeria do site</h4><p>Enviem cada foto uma vez e escolham onde ela aparece. Até {SITE_MEDIA_LIMITS.photosPerWedding} imagens no total.</p></div><span className="customizer-photo-count">{totalImages}/{SITE_MEDIA_LIMITS.photosPerWedding} fotos</span></div>
    <div className="customizer-photo-upload-actions"><input ref={coverInput} type="file" accept="image/*" multiple hidden onChange={(event) => onUpload(event, 'cover')} /><button type="button" className="button-outline" disabled={mediaBusy || remaining < 1} onClick={() => coverInput.current?.click()}><Camera size={17} /> Adicionar fotos</button></div>
    {mediaBusy && <div className="customizer-photo-upload-progress" role="status"><span>{mediaUploadProgress === null ? 'Preparando foto…' : `Enviando arquivo… ${mediaUploadProgress}%`}</span>{mediaUploadProgress !== null && <progress max="100" value={mediaUploadProgress} aria-label="Progresso do envio da foto" />}</div>}
    <small>As fotos são reduzidas para facilitar o envio pelo celular. MP4 até 15 MB; imagens até 8 MB após a redução.</small>
    {mediaError && <p className="admin-form-error" role="alert">{mediaError}{failedPhotoUpload && <button type="button" className="button-outline" disabled={mediaBusy} onClick={onRetryUpload}>Tentar enviar esta foto novamente</button>}</p>}
    <label className="customizer-carousel-toggle"><input type="checkbox" checked={coverCarouselEnabled} disabled={coverGallery.length < 2} onChange={(event) => onCarouselToggle(event.target.checked)} /><span><strong>Ativar carrossel na capa</strong><small>{coverGallery.length < 2 ? 'Marquem pelo menos duas fotos como carrossel.' : 'As fotos escolhidas alternam na abertura do convite.'}</small></span></label>
    <label className="customizer-carousel-toggle"><input type="checkbox" checked={siteCarouselEnabled} disabled={siteCarouselPhotos.length === 0} onChange={(event) => onSiteCarouselToggle(event.target.checked)} /><span><strong>Exibir carrossel no convite</strong><small>{siteCarouselPhotos.length ? `${siteCarouselPhotos.length} foto(s) selecionada(s), em uma seção após a história e antes dos eventos.` : 'Escolham pelo menos uma foto abaixo para exibir o carrossel.'}</small></span></label>
    {siteCarouselEnabled && <label className="customizer-carousel-toggle customizer-carousel-autoplay"><input type="checkbox" checked={siteCarouselAutoplay} disabled={siteCarouselPhotos.length < 2} onChange={(event) => onSiteCarouselAutoplayToggle(event.target.checked)} /><span><strong>Reproduzir automaticamente</strong><small>{siteCarouselPhotos.length < 2 ? 'Selecionem duas ou mais fotos para ativar a reprodução.' : 'Avança suavemente a cada 5 segundos.'}</small></span></label>}
    {siteCarouselPhotos.length > 0 && <ol className="customizer-photo-carousel-order" aria-label="Ordem das fotos do carrossel">{siteCarouselPhotos.map((id, index) => <li key={id}><span>{mediaUrls[id] ? <img src={mediaUrls[id]} alt="" /> : <span className="customizer-photo-loading">{index + 1}</span>}<strong>Foto {index + 1}</strong></span><div><button type="button" className="button-outline" aria-label={`Mover foto ${index + 1} para antes`} disabled={index === 0} onClick={() => onReorderSiteCarousel(id, -1)}><ArrowLeft size={14} /></button><button type="button" className="button-outline" aria-label={`Mover foto ${index + 1} para depois`} disabled={index === siteCarouselPhotos.length - 1} onClick={() => onReorderSiteCarousel(id, 1)}><ArrowRight size={14} /></button></div></li>)}</ol>}
    {images.length > 0 ? <div className="customizer-photo-library-grid">{images.map((item) => { const carouselIndex = siteCarouselPhotos.indexOf(item.id); return <article className="customizer-photo-library-item" key={item.id}>{mediaUrls[item.id] && !mediaLoadErrors.includes(item.id) ? <img src={mediaUrls[item.id]} alt="Foto enviada pelo casal" onError={() => onImageError(item.id)} /> : <span className="customizer-photo-loading">{mediaLoadErrors.includes(item.id) ? 'Foto indisponível' : 'Carregando foto…'}</span>}<div className="customizer-photo-roles"><label><input type="radio" name="cover-photo-choice" checked={coverPhotoId === item.id} onChange={() => onCoverSelect(item.id)} /> Foto principal</label><label><input type="checkbox" checked={coverGallery.includes(item.id)} disabled={coverCarouselEnabled && coverPhotoId === item.id} onChange={(event) => onCarouselPhotoToggle(item.id, event.target.checked)} /> No carrossel da capa</label><label><input type="checkbox" checked={siteGallery.includes(item.id)} onChange={(event) => onSitePhotoToggle(item.id, event.target.checked)} /> Galeria do site</label><label><input type="checkbox" checked={carouselIndex >= 0} onChange={(event) => onSiteCarouselPhotoToggle(item.id, event.target.checked)} /> No carrossel do convite</label>{carouselIndex >= 0 && <small>Posição: {carouselIndex + 1}</small>}</div><button type="button" className="customizer-delete-photo-button" disabled={mediaBusy} onClick={() => onDelete(item)}><Trash2 size={14} /> Excluir foto</button></article> })}</div> : <div className="customizer-photo-library-empty"><Camera size={23} /><strong>{totalImages ? 'As fotos dos produtos ficam organizadas na aba Presentes.' : 'Adicionem as fotos que querem compartilhar.'}</strong><span>{totalImages ? 'Enviem ou escolham fotos para a capa e a galeria nesta etapa.' : 'As imagens ficam privadas no rascunho até vocês publicarem o site.'}</span></div>}
  </section>
}

function CoupleSiteEditor({ wedding, events = [], gifts = [], config, savedConfig, publishedConfig, publishedAt, setConfig, onSave, onPublish, saving, confirmAction, notify }) {
  const [device, setDevice] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches ? 'mobile' : 'desktop')
  const [previewPage, setPreviewPage] = useState('invitation')
  const [step, setStep] = useState('visual')
  const [category, setCategory] = useState('photos')
  const selectCategory = (next) => {
    setCategory(next)
    if (next !== 'share') setStep(['text', 'sections', 'extras'].includes(next) ? 'content' : 'visual')
  }
  const [previewExpanded, setPreviewExpanded] = useState(false)
  useEffect(() => {
    if (!previewExpanded) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') setPreviewExpanded(false) }
    window.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', closeOnEscape); document.body.style.overflow = '' }
  }, [previewExpanded])
  const [partnerOneName, setPartnerOneName] = useState(wedding?.partner_one_name || '')
  const [partnerTwoName, setPartnerTwoName] = useState(wedding?.partner_two_name || '')
  const [eventDate, setEventDate] = useState(wedding?.event_date || '')
  const [eventTime, setEventTime] = useState(wedding?.event_time || '')
  const [siteMedia, setSiteMedia] = useState([])
  const [mediaUrls, setMediaUrls] = useState({})
  const [mediaBusy, setMediaBusy] = useState(false)
  const [mediaUploadProgress, setMediaUploadProgress] = useState(null)
  const [mediaError, setMediaError] = useState('')
  const [failedPhotoUpload, setFailedPhotoUpload] = useState(null)
  const [mediaLoadErrors, setMediaLoadErrors] = useState([])
  const [photoAccentSuggestions, setPhotoAccentSuggestions] = useState([])
  const mediaUrlRegistry = useRef(new Set())
  const [previewCoverIndex, setPreviewCoverIndex] = useState(0)
  const [draftHistory, setDraftHistory] = useState(() => createSiteDraftHistory({ config, profile: { partnerOneName, partnerTwoName, eventDate, eventTime } }))
  const [autosaveStatus, setAutosaveStatus] = useState('saved')
  const [draggedSiteSection, setDraggedSiteSection] = useState(null)
  const [dropTargetSiteSection, setDropTargetSiteSection] = useState(null)
  const photoInput = useRef(null)
  const videoInput = useRef(null)
  const autosaveTimer = useRef(null)
  const autosaveRun = useRef({ running: false, pending: false })
  const latestDraft = useRef(null)
  const saveDraftRef = useRef(onSave)
  const theme = THEMES.find((item) => item.id === config.theme) || THEMES[0]
  const palettes = getThemePalettes(theme, config.customAccent)
  const paletteNames = getThemePaletteNames(theme)
  const selectedPalette = palettes[config.paletteIndex] || palettes[0]
  const selectedFonts = resolveSiteFonts(config, SITE_FONT_PAIRS, THEME_PRESETS[theme.id]?.fontPair || 'Clássico editorial')
  const coverLayouts = [{ id: 'side', label: 'Lado a lado' }, { id: 'overlay', label: 'Sobre a foto' }, { id: 'editorial', label: 'Editorial' }]
  const coverLayout = coverLayouts.some((item) => item.id === config.coverLayout) ? config.coverLayout : 'full'
  const coverComposition = ['side', 'overlay', 'editorial'].includes(config.coverComposition) ? config.coverComposition : config.coverLayout === 'split' ? 'side' : config.coverLayout === 'full' ? 'overlay' : null
  const coverImagePositionDesktop = config.coverImagePositionDesktop || config.coverImagePosition || 'center'
  const coverImagePositionMobile = config.coverImagePositionMobile || coverImagePositionDesktop
  const draftChanged = JSON.stringify(config) !== JSON.stringify(savedConfig)
  const profile = { partnerOneName, partnerTwoName, eventDate: eventDate || null, eventTime: eventTime || null }
  const historySnapshot = { config, profile: { partnerOneName, partnerTwoName, eventDate, eventTime } }
  latestDraft.current = { config, profile }
  const profileChanged = partnerOneName !== (wedding?.partner_one_name || '') || partnerTwoName !== (wedding?.partner_two_name || '') || eventDate !== (wedding?.event_date || '') || eventTime !== (wedding?.event_time || '')
  const published = publishedAt ? new Date(publishedAt).toLocaleString('pt-BR') : ''
  const language = 'pt-BR'

  useEffect(() => {
    saveDraftRef.current = onSave
  }, [onSave])

  useEffect(() => {
    setDraftHistory((current) => recordSiteDraftChange(current, historySnapshot))
  }, [wedding?.id, config, partnerOneName, partnerTwoName, eventDate, eventTime])

  useEffect(() => {
    if (!draftChanged && !profileChanged) {
      setAutosaveStatus('saved')
      return undefined
    }
    if (saving) return undefined
    autosaveRun.current.pending = true
    setAutosaveStatus('waiting')
    window.clearTimeout(autosaveTimer.current)
    autosaveTimer.current = window.setTimeout(async () => {
      if (autosaveRun.current.running) return
      autosaveRun.current.running = true
      setAutosaveStatus('saving')
      let saveFailed = false
      while (autosaveRun.current.pending) {
        autosaveRun.current.pending = false
        const snapshot = latestDraft.current
        const succeeded = await saveDraftRef.current(snapshot.profile, snapshot.config, { silent: true })
        if (!succeeded) {
          saveFailed = true
          break
        }
        if (JSON.stringify(latestDraft.current) !== JSON.stringify(snapshot)) autosaveRun.current.pending = true
      }
      autosaveRun.current.running = false
      setAutosaveStatus(saveFailed ? 'error' : 'saved')
    }, 700)
    return () => window.clearTimeout(autosaveTimer.current)
  }, [wedding?.id, config, partnerOneName, partnerTwoName, eventDate, eventTime, draftChanged, profileChanged, saving])

  function restoreDraftHistory(nextHistory) {
    if (nextHistory === draftHistory) return
    setDraftHistory(nextHistory)
    setConfig(nextHistory.present.config)
    setPartnerOneName(nextHistory.present.profile.partnerOneName)
    setPartnerTwoName(nextHistory.present.profile.partnerTwoName)
    setEventDate(nextHistory.present.profile.eventDate)
    setEventTime(nextHistory.present.profile.eventTime)
  }

  function undoDraftChange() {
    restoreDraftHistory(undoSiteDraft(draftHistory))
  }

  function redoDraftChange() {
    restoreDraftHistory(redoSiteDraft(draftHistory))
  }
  const coverMessage = config.coverMessages?.[language] || config.coverMessages?.['pt-BR'] || ''
  const storyMessage = config.storyMessages?.[language] || config.storyMessages?.['pt-BR'] || ''
  const storyEnabled = (config.enabledSections || []).includes('Nossa história')
  const eventsEnabled = (config.enabledSections || []).includes('Eventos')
  const giftDisplayMode = ['inline', 'page', 'hidden'].includes(config.giftDisplayMode) ? config.giftDisplayMode : (config.enabledSections || []).includes('Lista de presentes') ? 'inline' : 'hidden'
  const giftsEnabled = giftDisplayMode !== 'hidden'
  const timelineEnabled = (config.enabledSections || []).includes('Linha do tempo')
  const countdownEnabled = (config.enabledSections || []).includes('Contagem regressiva')
  const timelineItems = config.timeline || []
  const giftPresentation = config.giftPresentation || {}
  const siteCarouselPhotos = config.siteCarouselPhotos || []
  const pixDisplayMode = ['inline', 'page', 'hidden'].includes(config.pixDisplayMode) ? config.pixDisplayMode : config.pix?.enabled ? 'inline' : 'hidden'
  const previewPixEnabled = Boolean(config.pix?.enabled && config.pix.key?.trim() && pixDisplayMode !== 'hidden')
  const previewGiftPixReady = Boolean(config.pix?.enabled && config.pix.key?.trim())
  const previewGifts = giftsEnabled && previewGiftPixReady ? gifts : []
  const previewCoverId = config.coverCarouselEnabled && config.coverGallery?.length ? config.coverGallery[previewCoverIndex] : config.coverPhotoId
  const previewPhotoUrl = mediaUrls[previewCoverId]
  const previewVideoUrl = mediaUrls[config.coverVideoId]
  const previewHasCover = Boolean(previewVideoUrl || previewPhotoUrl)
  const uploadedImages = siteMedia.filter((item) => item.mediaType === 'image')
  function handlePublish() {
    onPublish(profile, config)
  }
  const siteGallery = config.siteGallery || []
  const godparents = config.godparents || []
  const nonGiftMediaIds = new Set([config.coverPhotoId, ...(config.coverGallery || []), ...siteGallery, ...siteCarouselPhotos, ...(config.timeline || []).map((item) => item.photoId), ...godparents.map((item) => item.photoId)].filter(Boolean))
  const giftOnlyPhotoIds = new Set(Object.values(config.giftPresentation || {}).map((item) => item?.photoId).filter((id) => id && !nonGiftMediaIds.has(id)))
  const customizerImages = uploadedImages.filter((image) => !giftOnlyPhotoIds.has(image.id))
  const remainingPhotoSlots = Math.max(0, SITE_MEDIA_LIMITS.photosPerWedding - uploadedImages.length)
  const update = (values) => setConfig((current) => ({ ...current, ...values }))
  const updateSectionTitle = (section, title) => setConfig((current) => setSiteSectionTitle(current, section, title))

  useEffect(() => {
    setPhotoAccentSuggestions([])
    if (!previewPhotoUrl) {
      return undefined
    }
    let active = true
    const image = new window.Image()
    image.onload = () => {
      if (!active) return
      try {
        const canvas = document.createElement('canvas')
        canvas.width = 32
        canvas.height = 32
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (!context) return setPhotoAccentSuggestions([])
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        setPhotoAccentSuggestions(extractPhotoColorSuggestions(context.getImageData(0, 0, canvas.width, canvas.height).data))
      } catch {
        setPhotoAccentSuggestions([])
      }
    }
    image.onerror = () => {
      if (active) setPhotoAccentSuggestions([])
    }
    image.src = previewPhotoUrl
    return () => {
      active = false
      image.onload = null
      image.onerror = null
    }
  }, [previewPhotoUrl])
  const selectTheme = (themeId) => {
    const preset = THEME_PRESETS[themeId] || THEME_PRESETS.garden
    update({ theme: themeId, paletteIndex: 0, fontPair: preset.fontPair, headingFont: null, bodyFont: null, coverLayout: preset.coverLayout, coverComposition: preset.coverComposition })
  }
  const toggleSection = (section, enabled) => setConfig((current) => {
    const sections = current.enabledSections || []
    return { ...current, enabledSections: enabled ? [...new Set([...sections, section])] : sections.filter((item) => item !== section) }
  })
  const moveSiteSection = (section, direction) => setConfig((current) => {
    if (!ORDERABLE_SITE_SECTIONS.includes(section)) return current
    const sections = moveSiteSectionOrder(orderedSiteSections(current), section, direction)
    return sections.every((item, index) => item === current.enabledSections?.[index]) ? current : { ...current, enabledSections: sections }
  })
  const reorderSiteSection = (section, targetSection) => setConfig((current) => {
    if (![section, targetSection].every((item) => ORDERABLE_SITE_SECTIONS.includes(item))) return current
    const sections = orderedSiteSections(current)
    const sourceIndex = sections.indexOf(section)
    const targetIndex = sections.indexOf(targetSection)
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return current
    sections.splice(sourceIndex, 1)
    sections.splice(targetIndex, 0, section)
    return sections.every((item, index) => item === current.enabledSections?.[index]) ? current : { ...current, enabledSections: sections }
  })
  const startSectionDrag = (event, section) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', section)
    setDraggedSiteSection(section)
  }
  const dragOverSection = (event, section) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropTargetSiteSection(section)
  }
  const dropSection = (event, targetSection) => {
    event.preventDefault()
    const section = event.dataTransfer.getData('text/plain') || draggedSiteSection
    if (section) reorderSiteSection(section, targetSection)
    setDraggedSiteSection(null)
    setDropTargetSiteSection(null)
  }
  const toggleStory = () => toggleSection('Nossa história', !storyEnabled)
  const updateTimelineItem = (id, values) => update({ timeline: (config.timeline || []).map((item) => item.id === id ? { ...item, ...values } : item) })
  const addTimelineItem = () => update({ timeline: [...(config.timeline || []), { id: crypto.randomUUID(), title: '', date: '', description: '', photoId: null }] })
  const removeTimelineItem = (id) => update({ timeline: (config.timeline || []).filter((item) => item.id !== id) })
  const updateGodparent = (id, values) => update({ godparents: (config.godparents || []).map((person) => person.id === id ? { ...person, ...values } : person) })
  const addGodparent = () => update({ godparents: [...(config.godparents || []), { id: crypto.randomUUID(), name: '', message: '', photoId: null }] })
  const removeGodparent = (id) => update({ godparents: (config.godparents || []).filter((person) => person.id !== id) })
  const updateStory = (value) => update({ storyMessages: { ...DEFAULT_SITE_CONFIG.storyMessages, ...config.storyMessages, [language]: value } })
  const updateCoverMessage = (value) => update({ coverMessages: { ...DEFAULT_SITE_CONFIG.coverMessages, ...config.coverMessages, [language]: value } })
  const selectCoverPhoto = (id) => setConfig((current) => ({ ...current, coverPhotoId: id, coverGallery: current.coverCarouselEnabled ? [...new Set([id, ...(current.coverGallery || []).filter((item) => item !== id)])] : current.coverGallery || [] }))
  const toggleCarouselPhoto = (id, included) => setConfig((current) => {
    const selected = current.coverGallery || []
    const next = included ? [...new Set([...selected, id])] : selected.filter((item) => item !== id)
    if (current.coverPhotoId && !next.includes(current.coverPhotoId)) next.unshift(current.coverPhotoId)
    return { ...current, coverGallery: next, coverCarouselEnabled: next.length > 1 && (current.coverCarouselEnabled || included) }
  })
  const toggleSitePhoto = (id, included) => setConfig((current) => {
    const selected = current.siteGallery || []
    const next = included ? [...new Set([...selected, id])] : selected.filter((item) => item !== id)
    const enabledSections = next.length
      ? [...new Set([...(current.enabledSections || []), 'Galeria de fotos'])]
      : (current.enabledSections || []).filter((section) => section !== 'Galeria de fotos')
    return { ...current, siteGallery: next, enabledSections }
  })
  const toggleSiteCarouselPhoto = (id, included) => setConfig((current) => {
    const selected = current.siteCarouselPhotos || []
    const photos = included ? [...new Set([...selected, id])] : selected.filter((photoId) => photoId !== id)
    return { ...current, siteCarouselPhotos: photos, siteCarouselEnabled: photos.length ? current.siteCarouselEnabled : false, siteCarouselAutoplay: photos.length > 1 ? current.siteCarouselAutoplay : false }
  })
  const reorderSiteCarouselPhoto = (id, direction) => setConfig((current) => {
    const photos = [...(current.siteCarouselPhotos || [])]
    const index = photos.indexOf(id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= photos.length) return current
    const selected = photos[index]
    photos[index] = photos[target]
    photos[target] = selected
    return { ...current, siteCarouselPhotos: photos }
  })
  const toggleSiteCarousel = (enabled) => setConfig((current) => {
    const active = enabled && (current.siteCarouselPhotos || []).length > 0
    const sections = current.enabledSections || []
    return { ...current, siteCarouselEnabled: active, enabledSections: active ? [...new Set([...sections, 'Galeria de fotos'])] : (current.siteGallery || []).length ? sections : sections.filter((section) => section !== 'Galeria de fotos') }
  })
  const handlePhotoUpload = async (event, usage) => {
    const input = event.currentTarget
    const files = [...input.files].slice(0, remainingPhotoSlots)
    input.value = ''
    for (const file of files) await uploadSiteMedia(file, 'image', usage)
  }
  const retryPhotoUpload = () => failedPhotoUpload && uploadSiteMedia(failedPhotoUpload.file, 'image', failedPhotoUpload.usage)
  const toggleCoverCarousel = (enabled) => update({ coverCarouselEnabled: enabled && (config.coverGallery || []).length > 1 })
  const style = {
    '--forest': selectedPalette[0],
    '--ink': selectedPalette[0],
    '--accent': selectedPalette[1],
    '--paper': selectedPalette[2],
    '--deep': selectedPalette[0],
    '--font-heading': selectedFonts[0],
    '--font-body': selectedFonts[1],
    '--site-text-scale': textScaleValue(config),
    '--site-heading-scale': headingScaleValue(config),
    ...coverMessageStyle(config),
  }

  useEffect(() => {
    setPartnerOneName(wedding?.partner_one_name || '')
    setPartnerTwoName(wedding?.partner_two_name || '')
    setEventDate(wedding?.event_date || '')
    setEventTime(wedding?.event_time || '')
  }, [wedding?.id, wedding?.partner_one_name, wedding?.partner_two_name, wedding?.event_date, wedding?.event_time])

  useEffect(() => {
    const gallery = config.coverGallery || []
    if (!config.coverCarouselEnabled || gallery.length < 2) return undefined
    const timer = window.setInterval(() => setPreviewCoverIndex((current) => (current + 1) % gallery.length), 5000)
    return () => window.clearInterval(timer)
  }, [config.coverCarouselEnabled, JSON.stringify(config.coverGallery || [])])

  useEffect(() => () => mediaUrlRegistry.current.forEach((url) => URL.revokeObjectURL(url)), [])

  useEffect(() => {
    let active = true
    fetch(`/api/couple/weddings/${wedding.id}/site-media`).then((response) => response.ok ? response.json() : { media: [] }).then((result) => { if (active) setSiteMedia(result.media || []) }).catch(() => { if (active) setSiteMedia([]) })
    return () => { active = false }
  }, [wedding.id])

  useEffect(() => {
    let active = true
    const ids = [...new Set([...siteMedia.map((item) => item.id), ...(config.coverPhotoId ? [config.coverPhotoId] : []), ...(config.coverGallery || []), ...(config.siteGallery || []), ...(config.siteCarouselPhotos || []), ...(config.coverVideoId ? [config.coverVideoId] : [])])].filter((id) => !mediaUrls[id])
    if (!ids.length) return () => { active = false }
    Promise.all(ids.map(async (id) => {
      const response = await fetch(`/api/site-media/${id}`)
      if (!response.ok) return [id, null]
      const url = URL.createObjectURL(await response.blob())
      mediaUrlRegistry.current.add(url)
      return [id, url]
    })).then((entries) => {
      if (!active) return
      const loaded = entries.filter(([, url]) => url)
      setMediaUrls((current) => ({ ...current, ...Object.fromEntries(loaded) }))
    }).catch(() => {})
    return () => { active = false }
  }, [wedding.id, JSON.stringify(siteMedia.map((item) => item.id)), JSON.stringify(Object.keys(mediaUrls)), config.coverPhotoId, JSON.stringify(config.coverGallery || []), JSON.stringify(config.siteGallery || []), JSON.stringify(config.siteCarouselPhotos || []), config.coverVideoId])

  useEffect(() => {
    setPreviewCoverIndex(0)
    if (!config.coverCarouselEnabled || (config.coverGallery || []).length < 2) return undefined
    const timer = window.setInterval(() => setPreviewCoverIndex((current) => (current + 1) % config.coverGallery.length), 5000)
    return () => window.clearInterval(timer)
  }, [config.coverCarouselEnabled, JSON.stringify(config.coverGallery || [])])

  async function uploadSiteMedia(file, mediaType, usage = 'cover') {
    if (!file) return
    setMediaError('')
    setMediaBusy(true)
    try {
      let uploadFile = file
      if (mediaType === 'image') {
        if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem compatível com o navegador.')
        let bitmap
        try {
          bitmap = await createImageBitmap(file)
        } catch {
          throw new Error('Não foi possível abrir esta imagem no navegador. Salve-a como JPG, PNG ou WebP e tente novamente.')
        }
        let scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
        const canvas = document.createElement('canvas')
        const canvasContext = canvas.getContext('2d')
        if (!canvasContext) {
          bitmap.close()
          throw new Error('Não foi possível preparar esta imagem. Tente outra vez.')
        }
        let imageBlob
        for (let attempt = 0; attempt < 5; attempt += 1) {
          canvas.width = Math.max(1, Math.round(bitmap.width * scale))
          canvas.height = Math.max(1, Math.round(bitmap.height * scale))
          canvasContext.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
          imageBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', Math.max(0.45, 0.84 - attempt * 0.1)))
          if (!imageBlob || imageBlob.size <= 8 * 1024 * 1024) break
          scale *= 0.82
        }
        bitmap.close()
        if (!imageBlob) throw new Error('Não foi possível preparar esta imagem. Tente outra vez.')
        if (imageBlob.size > 8 * 1024 * 1024) throw new Error('Esta imagem continua acima de 8 MB depois da redução. Escolham outra foto ou reduzam o tamanho e tentem novamente.')
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(imageBlob.type)) throw new Error('O navegador não conseguiu converter esta imagem para um formato compatível.')
        const extension = imageBlob.type === 'image/png' ? 'png' : imageBlob.type === 'image/jpeg' ? 'jpg' : 'webp'
        uploadFile = new File([imageBlob], `foto.${extension}`, { type: imageBlob.type })
      }
      const body = new FormData()
      body.set('file', uploadFile)
      body.set('mediaType', mediaType)
      setMediaUploadProgress(0)
      const { ok, responseText } = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', `/api/couple/weddings/${wedding.id}/site-media`)
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) setMediaUploadProgress(Math.round((event.loaded / event.total) * 100))
        })
        xhr.addEventListener('load', () => resolve({ ok: xhr.status >= 200 && xhr.status < 300, responseText: xhr.responseText }))
        xhr.addEventListener('error', () => reject(new TypeError('A conexão foi interrompida durante o envio.')))
        xhr.send(body)
      })
      const result = (() => { try { return JSON.parse(responseText) } catch { return {} } })()
      if (!ok) throw new Error(result.error === 'gallery_limit_reached' ? `A galeria aceita até ${SITE_MEDIA_LIMITS.photosPerWedding} fotos.` : result.error === 'video_limit_reached' ? 'A abertura aceita um vídeo.' : result.error === 'invalid_media_size' ? 'O arquivo excede o limite permitido. Imagens até 8 MB e vídeos MP4 até 15 MB.' : result.error === 'unsupported_media_type' || result.error === 'invalid_media_content' ? 'Formato não compatível. Use JPG, PNG ou WebP para fotos e MP4 para vídeo.' : result.error === 'media_storage_unavailable' || result.error === 'media_storage_write_failed' ? 'O armazenamento está indisponível agora. Tente novamente em alguns minutos.' : 'Não foi possível guardar este arquivo. Tente novamente.')
      setSiteMedia((current) => [...current, result])
      setFailedPhotoUpload(null)
      const url = URL.createObjectURL(uploadFile)
      setMediaUrls((current) => ({ ...current, [result.id]: url }))
      mediaUrlRegistry.current.add(url)
      if (mediaType === 'image' && !config.coverPhotoId) setConfig((current) => ({ ...current, coverPhotoId: result.id }))
      if (mediaType === 'image' && usage === 'site') setConfig((current) => ({ ...current, siteGallery: [...new Set([...(current.siteGallery || []), result.id])], enabledSections: [...new Set([...(current.enabledSections || []), 'Galeria de fotos'])] }))
      else if (mediaType === 'image') setConfig((current) => ({ ...current, coverPhotoId: current.coverPhotoId || result.id, coverGallery: current.coverCarouselEnabled ? [...new Set([...(current.coverGallery || []), result.id])] : current.coverGallery || [] }))
      else setConfig((current) => ({ ...current, coverVideoId: result.id }))
    } catch (error) {
      setMediaError(error.message)
      if (mediaType === 'image' && usage !== 'gift') setFailedPhotoUpload({ file, usage })
    } finally {
      setMediaUploadProgress(null)
      setMediaBusy(false)
    }
  }

  async function deleteSiteMedia(item) {
    const uses = []
    for (const current of [config, publishedConfig]) {
      if (!current) continue
      if (current.coverPhotoId === item.id) uses.push('foto principal da capa')
      if (current.coverGallery?.includes(item.id)) uses.push('carrossel da capa')
      if (current.siteGallery?.includes(item.id)) uses.push('galeria do site')
      if (current.siteCarouselPhotos?.includes(item.id)) uses.push('carrossel do convite')
      if (current.coverVideoId === item.id) uses.push('vídeo de abertura')
      if (current.timeline?.some((milestone) => milestone.photoId === item.id)) uses.push('linha do tempo')
      if (current.godparents?.some((person) => person.photoId === item.id)) uses.push('padrinhos e madrinhas')
      if (Object.values(current.giftPresentation || {}).some((gift) => gift?.photoId === item.id)) uses.push('foto de presente')
    }
    const places = [...new Set(uses)]
    const inInvitation = Boolean(publishedConfig) && JSON.stringify(publishedConfig).includes(item.id)
    const warning = places.length ? `\n\nEla será retirada de: ${places.join(', ')}.${inInvitation ? ' Ela sai também do convite que os convidados veem, sem publicar as outras mudanças do rascunho.' : ''}${places.includes('foto principal da capa') ? ' A capa ficará sem foto principal até vocês escolherem outra.' : ''}` : ''
    if (!await confirmAction(`Deseja excluir esta foto? Essa ação não poderá ser desfeita.${warning}`, 'Excluir foto', 'Excluir foto', true)) return
    setMediaBusy(true)
    setMediaError('')
    try {
      const address = `/api/couple/weddings/${wedding.id}/site-media/${item.id}`
      let response = await fetch(places.length ? `${address}?remove=1` : address, { method: 'DELETE' })
      let result = await response.json().catch(() => ({}))
      if (!response.ok && result.error === 'site_media_in_use' && !places.length) {
        if (!await confirmAction('Esta foto ainda aparece no convite. Excluir mesmo assim e retirá-la de todos os lugares?', 'Excluir foto', 'Excluir foto', true)) return
        response = await fetch(`${address}?remove=1`, { method: 'DELETE' })
        result = await response.json().catch(() => ({}))
      }
      if (!response.ok) throw new Error('Não foi possível excluir esta foto. Atualizem a página e tentem novamente.')
      const url = mediaUrls[item.id]
      if (url) {
        URL.revokeObjectURL(url)
        mediaUrlRegistry.current.delete(url)
      }
      setSiteMedia((current) => current.filter((media) => media.id !== item.id))
      setMediaUrls((current) => Object.fromEntries(Object.entries(current).filter(([id]) => id !== item.id)))
      setMediaLoadErrors((current) => current.filter((id) => id !== item.id))
      setConfig((current) => {
        const siteGallery = (current.siteGallery || []).filter((id) => id !== item.id)
        const siteCarouselPhotos = (current.siteCarouselPhotos || []).filter((id) => id !== item.id)
        const imageAltTexts = Object.fromEntries(Object.entries(current.imageAltTexts || {}).filter(([id]) => id !== item.id))
        return { ...current, coverPhotoId: current.coverPhotoId === item.id ? null : current.coverPhotoId, coverGallery: (current.coverGallery || []).filter((id) => id !== item.id), siteGallery, siteCarouselPhotos, imageAltTexts, siteCarouselEnabled: siteCarouselPhotos.length ? current.siteCarouselEnabled : false, siteCarouselAutoplay: siteCarouselPhotos.length > 1 ? current.siteCarouselAutoplay : false, timeline: (current.timeline || []).map((milestone) => milestone.photoId === item.id ? { ...milestone, photoId: null } : milestone), godparents: (current.godparents || []).map((person) => person.photoId === item.id ? { ...person, photoId: null } : person), giftPresentation: Object.fromEntries(Object.entries(current.giftPresentation || {}).map(([giftId, gift]) => [giftId, gift.photoId === item.id ? { ...gift, photoId: null } : gift])), enabledSections: siteGallery.length ? current.enabledSections : (current.enabledSections || []).filter((section) => section !== 'Galeria de fotos'), coverVideoId: current.coverVideoId === item.id ? null : current.coverVideoId }
      })
      notify('Foto excluída.')
    } catch (error) {
      setMediaError(error.message)
      notify(error.message)
    } finally {
      setMediaBusy(false)
    }
  }

  const previewHasGifts = previewGifts.some((gift) => !gift.status || gift.status === 'active')
  const visibleSiteSections = orderedSiteSections(config).filter((section) => ORDERABLE_SITE_SECTIONS.includes(section) && (section !== 'Lista de presentes' || previewHasGifts || previewPixEnabled))
  const previewNavItems = orderedSiteSections(config).flatMap((section) => {
    if (section === 'Nossa história' && storyMessage) return [{ label: getSiteSectionTitle(config, section), href: '#nossa-historia' }]
    if (section === 'Linha do tempo' && timelineItems.some((item) => item.title?.trim())) return [{ label: getSiteSectionTitle(config, section), href: '#historia-marcos' }]
    if (section === 'Padrinhos e madrinhas' && godparents.some((person) => person.name?.trim() && person.photoId)) return [{ label: getSiteSectionTitle(config, section), href: '#padrinhos' }]
    if (section === 'Mural de recados') return [{ label: getSiteSectionTitle(config, section), href: '#mural-de-recados' }]
    if (section === 'Contagem regressiva' && eventDate) return [{ label: getSiteSectionTitle(config, section), href: '#contagem-regressiva' }]
    if (section === 'Eventos' && eventsEnabled) return [{ label: getSiteSectionTitle(config, section), href: '#eventos' }]
    if (section === 'Cronograma' && events.length) return [{ label: getSiteSectionTitle(config, section), href: '#cronograma-do-dia' }]
    if (section === 'Dress code' && config.weddingDetails?.dressCode?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#dress-code' }]
    if (section === 'Galeria de fotos' && (siteGallery.length || (config.siteCarouselEnabled && siteCarouselPhotos.length))) return [{ label: getSiteSectionTitle(config, section), href: '#fotos-do-casal' }]
    if (section === 'Hospedagem e dicas' && config.sectionContent?.[section]?.['pt-BR']?.body?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#hospedagem' }]
    if (section === 'Perguntas frequentes' && config.sectionContent?.[section]?.['pt-BR']?.body?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#perguntas-frequentes' }]
    if (section === 'Playlist' && safeHttpsLink(config.sectionContent?.[section]?.['pt-BR']?.body)) return [{ label: getSiteSectionTitle(config, section), href: '#playlist' }]
    if (section === 'Vídeo' && (config.coverVideoId || safeHttpsLink(config.sectionContent?.[section]?.['pt-BR']?.body))) return [{ label: getSiteSectionTitle(config, section), href: '#video' }]
    if (section === 'Contato' && config.sectionContent?.[section]?.['pt-BR']?.body?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#contato' }]
    if (section === 'Confirmação de presença') return [{ label: getSiteSectionTitle(config, section), href: '#confirmar-presenca' }]
    return []
  })
  const previewGivingOptions = [
    ...(previewHasGifts ? [{ label: 'Ver lista de presentes', href: giftDisplayMode === 'inline' ? '#presentes' : '?pagina=presentes', onSelect: giftDisplayMode === 'page' ? () => setPreviewPage('gifts') : undefined }] : []),
    ...(previewPixEnabled ? [{ label: 'Presentear via Pix', href: pixDisplayMode === 'inline' ? '#pix' : '?pagina=pix', onSelect: pixDisplayMode === 'page' ? () => setPreviewPage('pix') : undefined }] : []),
  ]

  const previewDocument = (
        <WeddingInvitationDocument theme={theme.id} animationPreset={config.animationPreset} style={style} partnerOneName={partnerOneName || 'Nomes do casal'} partnerTwoName={partnerTwoName || 'seu par'} preview navigation={previewPage === 'invitation' ? <WeddingNavigation items={previewNavItems} givingOptions={previewGivingOptions} /> : <button type="button" className="button-outline" onClick={() => setPreviewPage('invitation')}>Voltar ao convite</button>}>
          {previewPage === 'invitation' ? <>
            <WeddingInvitationCover animationPreset={config.animationPreset} theme={theme.id} layout={coverLayout} composition={config.coverComposition} textAlign={config.coverTextAlign} textPosition={config.coverTextPosition} overlayOpacity={config.coverOverlayOpacity} imagePosition={coverImagePositionDesktop} mobileImagePosition={coverImagePositionMobile} imageStyle={coverImageStyle(config)} photoAlt={imageAltText(config, previewCoverId, 'Foto escolhida pelo casal')} partnerOneName={partnerOneName} partnerTwoName={partnerTwoName} date={eventDate ? new Date(`${eventDate}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Data a confirmar'} time={eventTime} message={coverMessage} photoUrl={previewPhotoUrl} videoUrl={previewVideoUrl} showRsvp={(config.enabledSections || []).includes('Confirmação de presença')} preview carouselCount={config.coverCarouselEnabled ? (config.coverGallery || []).length : 0} carouselIndex={previewCoverIndex} />
            <WeddingInvitationContent config={config} eventDate={eventDate} eventTime={eventTime} events={events} gifts={previewGifts} giftPresentation={giftPresentation} mediaUrl={(id) => mediaUrls[id] || ''} timezone={wedding?.timezone} showGifts={previewHasGifts} showPix={previewPixEnabled} rsvpSection={(config.enabledSections || []).includes('Confirmação de presença') ? <WeddingInvitationRsvpPreview events={events} title={getSiteSectionTitle(config, EDITABLE_SITE_SECTION_TITLES[8][0])} /> : null} wallSection={(config.enabledSections || []).includes('Mural de recados') ? <WeddingWallSection preview title={getSiteSectionTitle(config, 'Mural de recados')} /> : null} preview onOpenGifts={() => setPreviewPage('gifts')} onOpenPix={() => setPreviewPage('pix')} onCopyPix={() => {}} />
          </> : <WeddingDisplayPage kind={previewPage} weddingName={`${partnerOneName || 'Nomes do casal'} & ${partnerTwoName || 'seu par'}`} gifts={previewGifts.filter((gift) => gift.status === 'active')} presentation={giftPresentation} mediaUrl={(id) => mediaUrls[id] || ''} imageAltTexts={config.imageAltTexts} pix={config.pix} preview onBack={() => setPreviewPage('invitation')} />}
        </WeddingInvitationDocument>
  )

  return <div className="customize-layout simplified-customizer">
    <EditorCategory.Provider value={category}><div className="customize-controls" data-category={category}>
      <details className="customizer-wedding-data" open={!partnerOneName.trim() || !partnerTwoName.trim()}>
        <summary><strong>Dados do casamento</strong><span>{partnerOneName.trim() || 'Nome'} &amp; {partnerTwoName.trim() || 'Nome'}{eventDate ? ` · ${new Date(`${eventDate}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}{eventTime ? ` · ${eventTime}` : ''}</span></summary>
        <div className="customizer-wedding-data-fields">
          <label>Primeiro nome<input autoComplete="off" maxLength="100" value={partnerOneName} onChange={(event) => setPartnerOneName(event.target.value)} /></label>
          <label>Segundo nome<input autoComplete="off" maxLength="100" value={partnerTwoName} onChange={(event) => setPartnerTwoName(event.target.value)} /></label>
          <label>Data do casamento<input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} /></label>
          <label>Horário<input type="time" value={eventTime} onChange={(event) => setEventTime(event.target.value)} /></label>
        </div>
        <small>São os mesmos dados do cadastro e se atualizam no convite. Local e horários de cada cerimônia ficam na aba Eventos.</small>
      </details>
      <div className="editor-categories" role="tablist" aria-label="O que personalizar">
        {EDITOR_CATEGORIES.map(([id, label, Icon]) => <button type="button" role="tab" key={id} aria-selected={category === id} onClick={() => selectCategory(id)}><Icon size={20} aria-hidden="true" /> {label}</button>)}
      </div>
      {step === 'visual' ? <section className="dash-card customize-card customizer-step-card">
        <div className="card-heading"><div><span className="eyebrow">PASSO UM</span><h3>Comecem pela foto</h3></div></div>
        <EditorGroup id="photos" title="Fotos do casal" defaultOpen>
        <SitePhotoLibrary images={customizerImages} totalImages={uploadedImages.length} mediaUrls={mediaUrls} mediaLoadErrors={mediaLoadErrors} coverPhotoId={config.coverPhotoId} coverGallery={config.coverGallery || []} siteGallery={siteGallery} siteCarouselPhotos={siteCarouselPhotos} siteCarouselEnabled={config.siteCarouselEnabled || false} siteCarouselAutoplay={config.siteCarouselAutoplay || false} coverCarouselEnabled={config.coverCarouselEnabled || false} mediaBusy={mediaBusy} mediaUploadProgress={mediaUploadProgress} mediaError={mediaError} failedPhotoUpload={failedPhotoUpload} onRetryUpload={retryPhotoUpload} remaining={remainingPhotoSlots} coverInput={photoInput} onUpload={handlePhotoUpload} onCoverSelect={selectCoverPhoto} onCarouselToggle={toggleCoverCarousel} onCarouselPhotoToggle={toggleCarouselPhoto} onSitePhotoToggle={toggleSitePhoto} onSiteCarouselToggle={toggleSiteCarousel} onSiteCarouselPhotoToggle={toggleSiteCarouselPhoto} onReorderSiteCarousel={reorderSiteCarouselPhoto} onSiteCarouselAutoplayToggle={(enabled) => update({ siteCarouselAutoplay: enabled && siteCarouselPhotos.length > 1 })} onImageError={(id) => setMediaLoadErrors((current) => [...new Set([...current, id])])} onDelete={deleteSiteMedia} />
        </EditorGroup><EditorGroup id="theme" title="Tema e cores">
        <p>O tema define as cores e as letras. A prévia acompanha cada escolha.</p>
        <ThemePicker theme={theme.id} setTheme={selectTheme} compact limit={4} partnerOneName={wedding.partner_one_name || 'Seus nomes'} partnerTwoName={wedding.partner_two_name || 'seu par'} />
        <div className="palette-picker"><div className="palette-heading"><strong>Paleta</strong><small>{paletteNames[config.paletteIndex] || paletteNames[0]}</small></div><div className="palette-swatches">{palettes.map((colors, index) => <button type="button" className={config.paletteIndex === index ? 'active' : ''} key={index} onClick={() => update({ paletteIndex: index })} aria-label={`Paleta ${paletteNames[index]}`} aria-pressed={config.paletteIndex === index}>{colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}</button>)}</div>{photoAccentSuggestions.length > 0 && <div className="photo-palette-suggestions"><strong>Paletas inspiradas na foto de capa</strong><div>{photoAccentSuggestions.map((color, index) => { const suggestedPalette = getThemePalettes(theme, color)[config.paletteIndex] || selectedPalette; return <button type="button" key={color} onClick={() => update({ customAccent: color })} aria-label={`Usar paleta inspirada na foto ${index + 1}`} aria-pressed={config.customAccent === color} title={`Paleta sugerida ${index + 1}`}><span aria-hidden="true">{suggestedPalette.map((tokenColor) => <i key={tokenColor} style={{ backgroundColor: tokenColor }} />)}</span></button> })}</div><small>Extraídas neste dispositivo. A cor de destaque é ajustada para manter o contraste.</small></div>}<SiteAccentPicker value={config.customAccent} appliedValue={selectedPalette[1]} onChange={(customAccent) => update({ customAccent })} /></div>
        </EditorGroup><EditorGroup id="cover" title="Capa e vídeo">
        <div className="customizer-upload-panel customizer-video-panel"><div><strong>Vídeo de abertura <span>Opcional</span></strong><p>Vídeo MP4 curto, sem som automático, com uma foto de reserva para conexões lentas.</p></div><input ref={videoInput} type="file" accept="video/mp4" hidden onChange={(event) => { uploadSiteMedia(event.target.files?.[0], 'video'); event.target.value = '' }} /><button type="button" className="button-outline" onClick={() => videoInput.current?.click()} disabled={mediaBusy || siteMedia.some((item) => item.mediaType === 'video')}><Video size={16} /> {config.coverVideoId ? 'Vídeo adicionado' : 'Escolher vídeo MP4'}</button></div>
        <div className="customizer-layout-options" role="group" aria-label="Composição da capa"><span>Composição da capa</span><div>{coverLayouts.map((layout) => <button type="button" key={layout.id} className={`customizer-layout-choice ${coverComposition === layout.id ? 'active' : ''}`} onClick={() => update({ coverComposition: layout.id })} aria-pressed={coverComposition === layout.id}><span className={`customizer-layout-thumb layout-thumb-${layout.id}`} aria-hidden="true"><i /><b /><em /></span><span>{layout.label}</span>{coverComposition === layout.id && <Check size={18} aria-hidden="true" />}</button>)}</div></div>
        <CoverFramingPicker config={config} onChange={(patch) => update(patch)} />
        <div className="cover-tuning-controls"><ChoiceButtons glyph="align" label="Alinhamento do texto" value={config.coverTextAlign || 'left'} options={[['left', 'Esquerda'], ['center', 'Centro'], ['right', 'Direita']]} onChange={(coverTextAlign) => update({ coverTextAlign })} /><ChoiceButtons glyph="position" label="Posição do texto na capa" value={config.coverTextPosition || 'center'} options={[['top', 'Acima'], ['center', 'Meio'], ['bottom', 'Abaixo']]} onChange={(coverTextPosition) => update({ coverTextPosition })} />{resolveCoverFraming(config).fit === 'cover' && <FocalPicker label="Enquadramento da foto no computador" value={coverImagePositionDesktop} onChange={(position) => update({ coverImagePosition: position, coverImagePositionDesktop: position })} />}{resolveCoverFraming(config).fit === 'cover' && <FocalPicker label="Enquadramento da foto no celular" value={coverImagePositionMobile} onChange={(position) => update({ coverImagePositionMobile: position })} />}<label className="font-pair-label cover-overlay-control">Sobreposição escura <span>{config.coverOverlayOpacity ?? 45}%</span><input type="range" min="10" max="75" step="5" value={config.coverOverlayOpacity ?? 45} onChange={(event) => update({ coverOverlayOpacity: Number(event.target.value) })} /><small>Ajuda a manter o texto legível sobre a fotografia.</small></label></div>
        </EditorGroup><EditorGroup id="fonts" title="Letras">
        <FontStylePicker config={config} onChange={(patch) => update(patch)} />
      </EditorGroup>
      </section> : <section className="dash-card customize-card customizer-step-card">
        <div className="card-heading"><div><span className="eyebrow">PASSO DOIS</span><h3>Textos do convite</h3></div></div>
        <EditorGroup id="text" title="Mensagem do convite" defaultOpen>
        <div className="customizer-content-group"><div className="customizer-content-heading"><span>01</span><div><strong>Mensagem do convite</strong><small>Escrevam um recado breve para os convidados.</small></div></div><label className="font-pair-label">Mensagem para os convidados<textarea rows="3" maxLength="300" value={coverMessage} onChange={(event) => updateCoverMessage(event.target.value)} placeholder="Ex.: Vai ser uma alegria celebrar com você." /><small>{coverMessage.length}/300 caracteres</small></label><CoverMessageStylePicker config={config} onChange={(patch) => update(patch)} /></div>
        </EditorGroup><EditorGroup id="text" title="Nossa história">
        <div className="customizer-content-group"><div className="customizer-content-heading"><span>02</span><div><strong>Nossa história</strong><small>Uma lembrança curta sobre vocês.</small></div></div><label className="customizer-story-toggle"><input type="checkbox" checked={storyEnabled} onChange={toggleStory} /><span><strong>Mostrar nossa história no convite</strong><small>Opcional. Um parágrafo já é suficiente.</small></span></label>{storyEnabled && <label className="font-pair-label">Como tudo começou<textarea rows="3" maxLength="1200" value={storyMessage} onChange={(event) => updateStory(event.target.value)} placeholder="Contem em poucas linhas como se conheceram." /><small>{storyMessage.length}/1200 caracteres</small></label>}</div>
        </EditorGroup><EditorGroup id="text" title="Linha do tempo">
        <div className="customizer-content-group"><div className="customizer-content-heading"><span>03</span><div><strong>Linha do tempo</strong><small>Adicionem até seis marcos reais da história de vocês.</small></div></div><label className="customizer-story-toggle"><input type="checkbox" checked={timelineEnabled} onChange={(event) => toggleSection('Linha do tempo', event.target.checked)} /><span><strong>Mostrar a linha do tempo</strong><small>Ela só aparece no convite quando houver marcos com título.</small></span></label>{timelineEnabled && <div className="customizer-timeline-editor">{timelineItems.map((item, index) => <fieldset key={item.id}><legend>Marco {index + 1}</legend><label className="font-pair-label">Título<input maxLength="100" value={item.title} onChange={(event) => updateTimelineItem(item.id, { title: event.target.value })} placeholder="Ex.: Onde nos conhecemos" /></label><label className="font-pair-label">Data, opcional<input type="date" value={item.date || ''} onChange={(event) => updateTimelineItem(item.id, { date: event.target.value })} /></label><label className="font-pair-label">Descrição<textarea rows="2" maxLength="1200" value={item.description || ''} onChange={(event) => updateTimelineItem(item.id, { description: event.target.value })} placeholder="Escrevam com as próprias palavras." /></label><label className="font-pair-label">Fotografia, opcional<select value={item.photoId || ''} onChange={(event) => updateTimelineItem(item.id, { photoId: event.target.value || null })}><option value="">Sem fotografia</option>{uploadedImages.map((image, imageIndex) => <option key={image.id} value={image.id}>Foto {imageIndex + 1}</option>)}</select></label><button type="button" className="button-outline" onClick={() => removeTimelineItem(item.id)}>Remover marco</button></fieldset>)}<button type="button" className="button-outline" disabled={timelineItems.length >= 6} onClick={addTimelineItem}>Adicionar marco {timelineItems.length}/6</button></div>}</div>
        </EditorGroup><EditorGroup id="text" title="Contagem regressiva">
        <div className="customizer-content-group"><div className="customizer-content-heading"><span>04</span><div><strong>Contagem regressiva</strong><small>Usa a data, o horário e o fuso do casamento.</small></div></div><label className="customizer-story-toggle"><input type="checkbox" checked={countdownEnabled} onChange={(event) => toggleSection('Contagem regressiva', event.target.checked)} /><span><strong>Mostrar a contagem regressiva</strong><small>Quando o horário chegar, ela muda para “Hoje é o grande dia!”.</small></span></label></div>
        </EditorGroup><EditorGroup id="sections" title="Seções do site">
        <div className="customizer-content-group">
          <div className="customizer-content-heading"><span>05</span><div><strong>O que aparece no site</strong><small>Ativem só as seções que tiverem conteúdo para compartilhar.</small></div></div>
          <div className="customizer-section-toggles">
            {[
              ['Mural de recados', 'Recados dos convidados'],
              ['Eventos', 'Programação dos eventos'],
              ['Cronograma', 'Cronograma do dia'],
              ['Dress code', 'Traje sugerido'],
              ['Confirmação de presença', 'Confirmação de presença'],
              ['Hospedagem e dicas', 'Hospedagem e dicas'],
              ['Perguntas frequentes', 'Perguntas frequentes'],
              ['Playlist', 'Playlist'],
              ['Vídeo', 'Vídeo'],
              ['Contato', 'Contato'],
            ].map(([section, label]) => (
              <label key={section}>
                <input type="checkbox" checked={(config.enabledSections || []).includes(section)} onChange={(event) => toggleSection(section, event.target.checked)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <label className="customizer-story-toggle">
            <input type="checkbox" checked={(config.enabledSections || []).includes('Padrinhos e madrinhas')} onChange={(event) => toggleSection('Padrinhos e madrinhas', event.target.checked)} />
            <span><strong>Mostrar padrinhos e madrinhas</strong><small>Exibam apenas as pessoas e fotos escolhidas por vocês.</small></span>
          </label>
          {(config.enabledSections || []).includes('Padrinhos e madrinhas') && (
            <div className="customizer-timeline-editor customizer-godparents-editor">
              {godparents.map((person, index) => (
                <fieldset key={person.id}>
                  <legend>Pessoa {index + 1}</legend>
                  <label className="font-pair-label">Nome<input maxLength="160" value={person.name} onChange={(event) => updateGodparent(person.id, { name: event.target.value })} /></label>
                  <label className="font-pair-label">Mensagem, opcional<textarea rows="2" maxLength="1200" value={person.message} onChange={(event) => updateGodparent(person.id, { message: event.target.value })} /></label>
                  <label className="font-pair-label">Foto<select value={person.photoId || ''} onChange={(event) => updateGodparent(person.id, { photoId: event.target.value || null })}><option value="">Escolham uma foto</option>{uploadedImages.map((image, imageIndex) => <option key={image.id} value={image.id}>Foto {imageIndex + 1}</option>)}</select></label>
                  <button type="button" className="button-outline" onClick={() => removeGodparent(person.id)}>Remover pessoa</button>
                </fieldset>
              ))}
              <button type="button" className="button-outline" disabled={godparents.length >= SITE_MEDIA_LIMITS.photosPerWedding} onClick={addGodparent}>Adicionar pessoa {godparents.length}/{SITE_MEDIA_LIMITS.photosPerWedding}</button>
            </div>
          )}
          <details className="customizer-title-editor">
            <summary>Personalizar títulos das seções</summary>
            <div>
              {EDITABLE_SITE_SECTION_TITLES.map(([section, fallback]) => (
                <label className="font-pair-label" key={section}>
                  {section}
                  <input value={config.sectionContent?.[section]?.['pt-BR']?.title || ''} maxLength="120" placeholder={fallback} onChange={(event) => updateSectionTitle(section, event.target.value)} />
                </label>
              ))}
            </div>
          </details>
          <details className="customizer-layout-editor">
            <summary>Apresentação das seções</summary>
            <div>
              {visibleSiteSections.map((section) => (
                <label className="font-pair-label" key={section}>
                  {siteSectionTitle(section)}
                  <select value={config.sectionLayouts?.[section] || 'classic'} onChange={(event) => update({ sectionLayouts: { ...config.sectionLayouts, [section]: event.target.value } })}>
                    {SITE_SECTION_LAYOUT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
              ))}
            </div>
          </details>
          <div className="customizer-order-heading">
            <strong>Ordem das seções</strong>
            <small>Use as setas ou arraste as seções para escolher o que aparece primeiro no site.</small>
          </div>
          <ol className="customizer-section-order">
            {visibleSiteSections.map((section, index, ordered) => (
              <li
                key={section}
                className={`${draggedSiteSection === section ? 'is-dragging' : ''}${dropTargetSiteSection === section ? ' is-drop-target' : ''}`}
                onDragOver={(event) => dragOverSection(event, section)}
                onDrop={(event) => dropSection(event, section)}
              >
                <span>{siteSectionTitle(section)}</span>
                <div className="section-reorder-controls">
                  <span
                    className="section-drag-handle"
                    aria-hidden="true"
                    title={`Arraste para mover ${siteSectionTitle(section)}`}
                    draggable="true"
                    onDragStart={(event) => startSectionDrag(event, section)}
                    onDragEnd={() => {
                      setDraggedSiteSection(null)
                      setDropTargetSiteSection(null)
                    }}
                  >
                    <GripVertical size={18} />
                  </span>
                  <button type="button" aria-label={`Mover ${section} para cima`} disabled={index === 0} onClick={() => moveSiteSection(section, -1)}><ArrowUp size={14} /></button>
                  <button type="button" aria-label={`Mover ${section} para baixo`} disabled={index === ordered.length - 1} onClick={() => moveSiteSection(section, 1)}><ArrowDown size={14} /></button>
                </div>
              </li>
            ))}
          </ol>
        </div>
        </EditorGroup><EditorGroup id="extras" title="Mais detalhes">
        <details className="customizer-extra-fields"><summary>Mais fotos no convite, opcional</summary><div><label className="customizer-story-toggle"><input type="checkbox" checked={config.coverCarouselEnabled || false} onChange={(event) => update({ coverCarouselEnabled: event.target.checked, ...(event.target.checked && config.coverPhotoId ? { coverGallery: [...new Set([config.coverPhotoId, ...(config.coverGallery || [])])] } : {}) })} /><span><strong>Alternar a foto de abertura</strong><small>Escolham as fotos na etapa Aparência. Sem esta opção, o convite mantém uma foto fixa.</small></span></label>{config.coverCarouselEnabled && !config.coverGallery?.length && <p className="customizer-step-note">Na etapa Aparência, marquem quais fotos entram no carrossel.</p>}</div></details>
        <details className="customizer-extra-fields"><summary>Informações adicionais, se forem importantes</summary><div><label className="font-pair-label">Cardápio<textarea rows="2" maxLength="1200" value={config.weddingDetails?.menu || ''} onChange={(event) => update({ weddingDetails: { ...config.weddingDetails, menu: event.target.value } })} placeholder="Uma observação breve para os convidados." /></label><label className="font-pair-label">Traje sugerido<input maxLength="250" value={config.weddingDetails?.dressCode || ''} onChange={(event) => update({ weddingDetails: { ...config.weddingDetails, dressCode: event.target.value } })} placeholder="Ex.: esporte fino" /></label><label className="font-pair-label">Orientações aos convidados<textarea rows="3" maxLength="1200" value={config.weddingDetails?.schedule || ''} onChange={(event) => update({ weddingDetails: { ...config.weddingDetails, schedule: event.target.value } })} placeholder="Informações úteis sobre chegada, estacionamento ou acessibilidade." /></label></div></details>
        <details className="customizer-extra-fields"><summary>Fotos espontâneas dos convidados</summary><GuestCameraSettings settings={config.guestCamera} onChange={(guestCamera) => update({ guestCamera })} /></details>
        <p className="customizer-step-note">Data, local e horários são organizados na aba Eventos. Não precisam ser preenchidos de novo aqui.</p></EditorGroup>
      </section>}
      <EditorGroup id="share" title="Compartilhar convite">
      <PublishedInviteShare wedding={wedding} profile={profile} config={config} update={update} publishedAt={publishedAt} notify={notify} />{!publishedAt && <p className="editor-share-empty">Publiquem o convite para receber o link de compartilhamento.</p>}</EditorGroup>
      <div className="site-draft-toolbar"><span role="status" aria-live="polite">{autosaveStatus === 'saving' || saving ? 'Salvando rascunho…' : autosaveStatus === 'waiting' ? 'Alterações aguardando salvamento' : autosaveStatus === 'error' ? 'Não foi possível salvar. Tentem novamente.' : 'Rascunho salvo automaticamente'}</span><div><button type="button" className="button-outline" onClick={undoDraftChange} disabled={!draftHistory.past.length || saving} aria-label="Desfazer alteração"><Undo2 size={16} /> Desfazer</button><button type="button" className="button-outline" onClick={redoDraftChange} disabled={!draftHistory.future.length || saving} aria-label="Refazer alteração"><Redo2 size={16} /> Refazer</button></div></div>
      <div className="site-editor-actions"><button type="button" className="button-primary save-customize" onClick={() => onSave(profile, config)} disabled={saving || (!draftChanged && !profileChanged)}>{saving ? 'Salvando…' : 'Salvar rascunho agora'} <Check size={15} /></button><button type="button" className="button-outline" onClick={handlePublish} disabled={saving || !partnerOneName.trim() || !partnerTwoName.trim()}>{saving ? 'Publicando…' : publishedAt ? 'Publicar alterações' : 'Publicar convite'}</button></div>
    </div></EditorCategory.Provider>
    <div className="customize-preview">
      <div className="preview-sticky-label"><span><span className="status-dot" /> {publishedAt && !draftChanged && JSON.stringify(config) === JSON.stringify(publishedConfig) ? 'PUBLICADO' : 'PRÉVIA AO VIVO'}</span><div className="preview-device-switch"><button type="button" className={device === 'desktop' ? 'active' : ''} aria-label="Prévia em desktop" onClick={() => setDevice('desktop')}><Monitor size={14} /></button><button type="button" className={device === 'tablet' ? 'active' : ''} aria-label="Prévia em tablet" onClick={() => setDevice('tablet')}><Tablet size={14} /></button><button type="button" className={device === 'mobile' ? 'active' : ''} aria-label="Prévia em celular" onClick={() => setDevice('mobile')}><Smartphone size={14} /></button></div></div>
      <div className="preview-expand-row"><button type="button" className="button-outline" onClick={() => setPreviewExpanded(true)}>Expandir prévia</button></div>
      <InvitationPreviewWindow device={device} animationPreset={config.animationPreset}>
        {previewDocument}
      </InvitationPreviewWindow>
      {previewExpanded && createPortal(<div className="preview-expanded" role="dialog" aria-modal="true" aria-label="Prévia ampliada do convite">
        <div className="preview-expanded-bar"><div className="preview-expanded-devices" role="group" aria-label="Tamanho da prévia">{[['desktop', 'Computador'], ['tablet', 'Tablet'], ['mobile', 'Celular']].map(([size, label]) => <button key={size} type="button" className={device === size ? 'active' : ''} aria-pressed={device === size} onClick={() => setDevice(size)}>{label}</button>)}</div><button type="button" className="button-primary" onClick={() => setPreviewExpanded(false)}>Fechar prévia</button></div>
        <InvitationPreviewWindow device={device} animationPreset={config.animationPreset} expanded>
          {previewDocument}
        </InvitationPreviewWindow>
      </div>, document.body)}
      <div className="preview-notice"><CircleHelp size={15} /> {!previewHasCover ? 'Sem foto ainda: a capa usa as cores do tema e mostra como o texto ficará.' : publishedAt ? `Última publicação: ${published}. As mudanças aparecem para os convidados depois de publicar.` : 'Esta prévia é privada até vocês publicarem o convite.'}</div>
    </div>
  </div>
}
function PublishedInviteShare({ wedding, profile, config, update, publishedAt, notify }) {
  const url = wedding?.slug ? weddingSiteUrl(wedding.slug) : ''
  if (!publishedAt || !url) return null
  const names = [profile.partnerOneName, profile.partnerTwoName].map((name) => name?.trim()).filter(Boolean).join(' & ')
  const date = profile.eventDate ? new Date(`${profile.eventDate}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const time = profile.eventTime || ''
  const defaultMessage = `Com muita alegria, queremos convidar você para celebrar um dos dias mais especiais das nossas vidas! 💍\n\n💕 ${names || 'Os noivos'}\n\n${date ? `📅 ${date}\n` : ''}${time ? `🕓 ${time}\n` : ''}\nPreparamos um convite especial com todos os detalhes do nosso casamento.\n\nAcesse nosso convite e confirme sua presença:\n\n{{link}}\n\nEsperamos você para celebrar esse momento conosco! ❤️`
  const storedMessage = config.shareMessage || ''
  const message = (storedMessage || defaultMessage).replaceAll('{{link}}', url)
  const saveMessage = (value) => {
    let next = value.split(url).join('{{link}}')
    if (!next.includes('{{link}}')) next = `${next.trimEnd()}\n\n{{link}}`
    update({ shareMessage: next })
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      notify('Link público copiado.')
    } catch {
      notify('Selecione o endereço para copiá-lo.')
    }
  }
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      notify('Mensagem copiada.')
    } catch {
      notify('Selecione a mensagem para copiá-la.')
    }
  }
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`
  return <section className="role-card published-invite-share"><div><span className="eyebrow">CONVITE PUBLICADO</span><h2>Compartilhar convite</h2><p>O link público permite que cada pessoa registre a própria resposta e receba um QR individual. Para convites pessoais, use o link exclusivo da lista.</p><label>Link público<input readOnly value={url} onFocus={(event) => event.target.select()} /></label><div className="role-actions"><button type="button" className="button-primary" onClick={copyLink}><Copy size={15} /> Copiar link</button><a className="button-outline" href={url} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Visualizar convite</a></div><label className="share-message-field">Mensagem para compartilhar<textarea rows="10" maxLength="4000" value={message} onChange={(event) => saveMessage(event.target.value)} /><small>A mensagem personalizada é salva junto com o rascunho do convite.</small></label><div className="role-actions"><button type="button" className="button-primary" onClick={copyMessage}><Copy size={15} /> Copiar mensagem</button><a className="button-outline" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Compartilhar pelo WhatsApp</a></div></div></section>
}

function AttendanceRequestManager({ view = 'requests', policy, setPolicy, requests, companions, companionNameDrafts, setCompanionNameDrafts, onSavePolicy, onReviewRequest, onReviewCompanion, busy }) {
  const labelStatus = (status, automatic = false) => automatic && status === 'approved' ? 'Resposta registrada' : ({ pending: 'Aguardando análise', approved: 'Aprovado', rejected: 'Recusado' }[status] || status)
  if (view === 'policy') return <section className="role-card attendance-policy-card"><div className="role-card-heading"><div><h2>O convidado pode levar alguém?</h2></div></div><p className="team-access-note">A pessoa que confirma recebe seu QR individual. Acompanhantes continuam sujeitos à aprovação. Compartilhe links individuais com quem foi convidado.</p><form className="attendance-policy-form" onSubmit={onSavePolicy}><label className="attendance-policy-toggle"><input type="checkbox" checked={policy.companionsAllowed} onChange={(event) => setPolicy((current) => ({ companionsAllowed: event.target.checked, maxCompanions: event.target.checked ? Math.max(current.maxCompanions, 1) : 0 }))} /> Sim, pode pedir para levar acompanhante</label>{policy.companionsAllowed && <label>Máximo por convite<input type="number" min="1" max="19" value={policy.maxCompanions} onChange={(event) => setPolicy((current) => ({ ...current, maxCompanions: Number(event.target.value) }))} required /></label>}<button type="submit" className="button-outline" disabled={busy}>Salvar limite</button></form></section>
  return <>
    <section className="role-card attendance-request-list"><div className="role-card-heading"><div><h2>Respostas pelo convite</h2></div></div>{requests.length ? requests.map((item) => <article className="attendance-request-row" key={item.id}><div><strong>{item.name}</strong><small>{item.event_name} · {item.email || item.phone} · {item.attendance_status === 'confirmed' ? 'Vai comparecer' : 'Não poderá comparecer'}{item.created_at ? ` · ${new Date(item.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</small>{item.companions_pending > 0 && <small>1 titular · {item.companions_pending} acompanhante(s) aguardando decisão individual</small>}<span>{labelStatus(item.review_status, Boolean(item.guest_id))}{item.possible_existing_guest && item.review_status === 'pending' ? ' · contato já consta na lista; oriente a usar o link individual existente' : ''}</span>{item.guest_id && <small>Convidado incluído na lista. O QR pode ser consultado ou renovado na tabela de convidados.</small>}</div>{item.review_status === 'pending' && <div className="role-actions"><button type="button" className="button-primary" disabled={busy || Boolean(item.possible_existing_guest)} onClick={() => onReviewRequest(item, 'approved')}>Aprovar registro antigo</button><button type="button" className="button-outline" disabled={busy} onClick={() => onReviewRequest(item, 'rejected')}>Recusar</button></div>}</article>) : <p className="buffet-empty">As respostas recebidas pelo convite aparecerão aqui.</p>}</section>
    <section className="role-card attendance-request-list"><div className="role-card-heading"><div><h2>Pedidos de acompanhante</h2></div></div>{companions.length ? companions.map((item) => <article className="attendance-request-row" key={item.id}><div><strong>{item.name || 'Nome ainda não informado'}</strong><small>{item.requester_name} · {item.event_name}{item.email ? ` · ${item.email}` : ''}{item.phone ? ` · ${item.phone}` : ''}</small><span>{labelStatus(item.status)}</span>{item.status === 'pending' && <label>Nome para a credencial<input maxLength="160" value={companionNameDrafts[item.id] ?? item.name ?? ''} onChange={(event) => setCompanionNameDrafts((current) => ({ ...current, [item.id]: event.target.value }))} required /></label>}{item.guest_id && <small>Credencial individual emitida. O convidado responsável pode recuperá-la pelo link individual.</small>}</div>{item.status === 'pending' && <div className="role-actions"><button type="button" className="button-primary" disabled={busy || !(companionNameDrafts[item.id] ?? item.name)?.trim()} onClick={() => onReviewCompanion(item, 'approved')}>Aprovar</button><button type="button" className="button-outline" disabled={busy} onClick={() => onReviewCompanion(item, 'rejected')}>Recusar</button></div>}</article>) : <p className="buffet-empty">Nenhum acompanhante solicitado.</p>}</section>
  </>
}

function GuestAuthorizationManager({ weddingId, guests, events, authorizations, onReload, confirmAction, notify, busy }) {
  const [guestId, setGuestId] = useState('')
  const [eventId, setEventId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function setAuthorization(guest, event, status) {
    const action = status === 'revoked' ? 'revogar' : 'restaurar'
    if (!await confirmAction(`Deseja ${action} o acesso de ${guest.name} a ${event.name}?`, status === 'revoked' ? 'Revogar acesso' : 'Restaurar acesso', status === 'revoked' ? 'Revogar' : 'Restaurar', status === 'revoked')) return
    setSaving(true)
    setError('')
    try {
      const response = await fetch(`/api/couple/weddings/${weddingId}/guest-authorizations`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ guestId: guest.id, eventId: event.id, status }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'guest_authorization_failed')
      await onReload()
      notify(status === 'revoked' ? 'Acesso revogado para este evento.' : 'Acesso restaurado para este evento.')
    } catch {
      setError('Não foi possível atualizar a autorização deste evento.')
    } finally {
      setSaving(false)
    }
  }
  const selectedGuest = guests.find((item) => item.id === guestId)
  const selectedEvent = events.find((item) => item.id === eventId)
  return <section className="role-card guest-authorization-manager"><div className="role-card-heading"><div><span className="eyebrow">PERMISSÕES POR EVENTO</span><h2>Bloquear ou liberar uma pessoa</h2></div></div><p className="team-access-note">A alteração vale só para o evento escolhido. Um QR revogado deixa de ser aceito pelo servidor.</p><div className="guest-authorization-form"><label>Convidado<select value={guestId} onChange={(event) => setGuestId(event.target.value)}><option value="">Selecione</option>{guests.map((guest) => <option key={guest.id} value={guest.id}>{guest.name}</option>)}</select></label><label>Evento<select value={eventId} onChange={(event) => setEventId(event.target.value)}><option value="">Selecione</option>{events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select></label><button type="button" className="button-outline" disabled={busy || saving || !selectedGuest || !selectedEvent} onClick={() => setAuthorization(selectedGuest, selectedEvent, 'revoked')}>Revogar acesso</button><button type="button" className="button-primary" disabled={busy || saving || !selectedGuest || !selectedEvent} onClick={() => setAuthorization(selectedGuest, selectedEvent, 'authorized')}>Restaurar acesso</button></div>{error && <p className="admin-form-error" role="alert">{error}</p>}{authorizations.length > 0 && <div className="guest-authorization-list">{authorizations.map((item) => <div key={`${item.guest_id}-${item.event_id}`}><span><strong>{item.guest_name}</strong><small>{item.event_name} · {item.status === 'revoked' ? 'Acesso revogado' : 'Acesso autorizado'}</small></span>{item.status === 'revoked' && <button type="button" className="button-outline" disabled={busy || saving} onClick={() => setAuthorization({ id: item.guest_id, name: item.guest_name }, { id: item.event_id, name: item.event_name }, 'authorized')}>Restaurar</button>}</div>)}</div>}</section>
}

function InvitationShare({ share, onClose, onRenew = null, notify }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    const onKey = (event) => { if (event.key === 'Escape') closeRef.current() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [])

  async function copyLink() {
    if (share.published === false) return notify('Publique o convite antes de compartilhar este link.')
    try {
      await navigator.clipboard.writeText(share.url)
      notify('Link individual copiado')
    } catch {
      notify('Selecione e copie o link exibido')
    }
  }
  const individualMessage = `Com carinho, convidamos você para celebrar conosco! 💍\n\n💕 ${share.name}\n\nAcesse seu convite individual e confirme sua presença:\n${share.url}`
  const digits = String(share.phone || '').replace(/\D/g, '')
  const phone = digits.length === 10 || digits.length === 11 ? `55${digits}` : digits
  const individualWhatsAppUrl = `https://wa.me/${phone}?text=${encodeURIComponent(individualMessage)}`
  const emailUrl = share.email ? `mailto:${share.email}?subject=${encodeURIComponent('Seu convite de casamento')}&body=${encodeURIComponent(individualMessage)}` : ''
  return <div className="invite-modal" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="role-card invitation-share-card" role="dialog" aria-modal="true" aria-labelledby="invite-modal-title" tabIndex="-1" ref={dialogRef}>
      <h2 id="invite-modal-title">Convite de {share.name}</h2>
      {(share.email || share.phone) && <p className="invite-modal-contact">Contato desta pessoa: <strong>{[share.email, share.phone].filter(Boolean).join(' · ')}</strong></p>}
      <p>{share.published === false ? 'Este link só abre depois que o convite for publicado.' : 'Este link abre somente o convite desta pessoa. Nada é enviado sozinho: escolham como mandar.'}</p>
      <input aria-label={`Link do convite de ${share.name}`} readOnly value={share.url} onFocus={(event) => event.target.select()} />
      <div className="invite-modal-actions">
        {share.published !== false && <>
          <button type="button" className="button-primary" onClick={copyLink}><Copy size={15} /> Copiar link</button>
          <a className="button-outline" href={individualWhatsAppUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
          {emailUrl && <a className="button-outline" href={emailUrl}>Escrever e-mail</a>}
        </>}
        <button type="button" className="button-outline" onClick={onClose}>Fechar</button>
      </div>
      {onRenew && <div className="invite-modal-renew"><p>Este link não vence. Só gerem outro se ele tiver sido enviado para a pessoa errada.</p><button type="button" onClick={onRenew}>Gerar um link novo</button></div>}
    </section>
  </div>
}

function RoleFrame({ icon: Icon, eyebrow, title, description, children, className = '', secure = false, publicPage = false, secureName = 'Área do evento', secureFooter = 'Equipe do evento', headerAction = null, compactIntro = false, style }) {
  return <div className={`role-page ${className}`} style={style}><header className="role-header"><a className="role-brand" href="/" aria-label={PRODUCT_NAME}><BrandMark /><strong>{secure || publicPage ? secureName : PRODUCT_NAME}</strong></a><span className="role-preview"><i /> {secure ? 'ACESSO CONTROLADO' : publicPage ? 'AJUDA DA PLATAFORMA' : 'INFORMAÇÕES DA PLATAFORMA'}</span>{headerAction}</header><main className="role-main">{compactIntro && <h1 className="sr-only">{title}</h1>}{!compactIntro && <div className="role-intro"><span className="role-icon"><Icon size={19} /></span><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>}{children}{!secure && !publicPage && <div className="role-demo-note"><LockKeyhole size={15} /> Protótipo com dados locais. O controle de acesso real será validado no servidor antes de uso com dados de convidados.</div>}</main><footer className="role-footer"><span>{secure || publicPage ? secureFooter : PRODUCT_NAME}</span></footer></div>
}

function TeamInvitationAcceptance() {
  const [invitation, setInvitation] = useState(null)
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const token = window.location.hash.match(/^#aceitar-equipe\/([A-Za-z0-9_-]{40,60})$/)?.[1] || ''

  useEffect(() => {
    if (!token) {
      setError('Abra o link completo enviado pelos noivos para ativar seu acesso.')
      setLoading(false)
      return
    }
    fetch('/api/auth/team-invitation-preview', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) }).then(async (response) => {
      const result = await response.json()
      if (!response.ok) throw new Error('Este convite expirou ou já foi utilizado. Peça um novo link aos noivos.')
      setInvitation(result)
    }).catch((cause) => setError(friendlyErrorMessage(cause))).finally(() => setLoading(false))
  }, [token])

  async function finishInvitationAcceptance() {
    const response = await fetch('/api/auth/accept-team-invitation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password: invitation?.requiresLogin ? undefined : password }) })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error === 'invitation_expired_or_used' ? 'Este convite expirou ou já foi utilizado. Peça um novo link aos noivos.' : 'Não foi possível ativar o acesso. Entre em contato com os noivos.')
    window.location.assign(['couple_admin', 'editor', 'reader'].includes(result.role) ? '/painel' : '/equipe')
  }

  async function enterActivatedAccess() {
    window.location.assign('/equipe')
  }

  async function acceptInvitation(event) {
    event.preventDefault()
    if (!invitation?.requiresLogin && password !== confirmation) {
      setError('As senhas não coincidem.')
      return
    }
    setBusy(true)
    setError('')
    try {
      if (invitation?.requiresLogin) {
        const loginResponse = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: invitation.email, password: loginPassword, turnstileToken }) })
        if (!loginResponse.ok) throw new Error('Confira o e-mail e a senha da sua conta.')
      }
      await (invitation?.activated ? enterActivatedAccess() : finishInvitationAcceptance())
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }


  const isCoupleInvitation = ['couple_admin', 'editor', 'reader'].includes(invitation?.role)
  const invitationRoleName = ({ couple_admin: 'administrador do casamento', editor: 'editor do site e eventos', reader: 'leitor do conteúdo publicado', event_staff: 'equipe do evento', checkin_staff: invitation?.profession === 'cerimonialista' ? 'cerimonial' : 'equipe de entrada' })[invitation?.role] || 'equipe do evento'
  const invitationDescription = invitation?.role === 'editor' ? 'Edite o site e os eventos deste casamento. ' : invitation?.role === 'reader' ? 'Consulte somente o conteúdo publicado. ' : invitation?.role === 'couple_admin' ? 'Acesse o painel completo deste casamento. ' : 'A permissão é limitada aos eventos escolhidos pelos noivos.'
  return <RoleFrame icon={LockKeyhole} eyebrow={isCoupleInvitation ? "ACESSO DO CASAMENTO" : "ACESSO DA EQUIPE"} title={isCoupleInvitation ? "Ative seu acesso ao casamento." : "Ative seu acesso ao evento."} description={invitationDescription} secure secureName="Convite do casamento" secureFooter="Acesso individual">
    <form className="role-card admin-login-form" onSubmit={acceptInvitation}>{loading && <p>Validando o convite…</p>}{invitation?.requiresLogin ? <><p>Este convite foi enviado para <strong>{invitation.email}</strong>. {invitation.activated ? 'Este acesso já está ativo. Digitem a senha combinada para entrar; várias pessoas podem usar o mesmo acesso.' : `Este e-mail já tem uma conta no Meu Altar. Digitem a senha dessa conta para aceitar o acesso de ${invitationRoleName}.`}</p><label>Senha da conta<PasswordInput autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} required /></label><a className="forgot-password-link" href="/recuperar-senha" target="_blank" rel="noreferrer">Não lembro a senha</a><small>O link para criar uma senha nova chega nesse e-mail. Depois, voltem a esta página para entrar.</small><TurnstileChallenge onToken={setTurnstileToken} resetKey={turnstileReset} /></> : invitation && <><p>Convite para <strong>{invitation.email}</strong>. Crie uma senha com pelo menos 12 caracteres. No primeiro acesso, confirme o convite e defina a senha. Se mais pessoas forem usar este acesso, elas usam o mesmo link e a mesma senha.</p><label>Nova senha<PasswordInput autoComplete="new-password" minLength="12" maxLength="1024" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><label>Confirme a senha<PasswordInput autoComplete="new-password" minLength="12" maxLength="1024" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label></>}{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary" disabled={busy || loading || !invitation || (invitation.requiresLogin && (!TURNSTILE_SITE_KEY || !turnstileToken))} type="submit">{busy ? 'Ativando…' : isCoupleInvitation ? 'Aceitar convite e abrir painel' : 'Aceitar convite e entrar'} <ArrowRight size={15} /></button></form>
  </RoleFrame>
}

function GeneralWeddingSite({ notify }) {
  const hostSlug = weddingSlug(window.location.hostname)
  const slug = hostSlug || decodeURIComponent(window.location.pathname.split('/')[2] || '')
  const requestedPage = new URLSearchParams(window.location.search).get('pagina')
  const weddingUrl = hostSlug ? '/' : `/casamento/${encodeURIComponent(slug)}`
  const [data, setData] = useState(null)
  const [coverIndex, setCoverIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [eventId, setEventId] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [attendanceStatus, setAttendanceStatus] = useState('confirmed')
  const [companions, setCompanions] = useState([])
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [busy, setBusy] = useState(false)
  const [requestUrl, setRequestUrl] = useState('')
  const [publicCredential, setPublicCredential] = useState(null)
  const [rsvpEmailSent, setRsvpEmailSent] = useState(false)
  const [publicRsvpStatus, setPublicRsvpStatus] = useState('')
  const siteTheme = THEMES.find((item) => item.id === data?.siteConfig?.theme)
  const sitePalettes = siteTheme ? getThemePalettes(siteTheme, data?.siteConfig?.customAccent) : []
  const activePalette = sitePalettes[data?.siteConfig?.paletteIndex] || sitePalettes[0]
  const siteFonts = resolveSiteFonts(data?.siteConfig, SITE_FONT_PAIRS, 'Clássico editorial')
  const siteStyle = activePalette ? { '--forest': activePalette[0], '--ink': activePalette[0], '--accent': activePalette[1], '--paper': activePalette[2], '--font-heading': siteFonts[0], '--font-body': siteFonts[1], '--site-text-scale': textScaleValue(data?.siteConfig), '--site-heading-scale': headingScaleValue(data?.siteConfig), ...coverMessageStyle(data?.siteConfig) } : undefined
  const config = data?.siteConfig
  const eventList = data?.events || []
  const giftList = data?.gifts || []
  const pixDisplayMode = ['inline', 'page', 'hidden'].includes(config?.pixDisplayMode) ? config.pixDisplayMode : config?.pix?.enabled ? 'inline' : 'hidden'
  const giftDisplayMode = ['inline', 'page', 'hidden'].includes(config?.giftDisplayMode) ? config.giftDisplayMode : config?.enabledSections?.includes('Lista de presentes') ? 'inline' : 'hidden'
  const giftPixReady = Boolean(config?.pix?.enabled && config.pix.key?.trim())
  const showPix = Boolean(giftPixReady && pixDisplayMode !== 'hidden')
  const publicGiftList = giftPixReady ? giftList : []
  const showGifts = giftDisplayMode !== 'hidden' && publicGiftList.some((gift) => !gift.status || gift.status === 'active')
  const maxCompanions = data?.guestPolicy?.companionsAllowed ? data.guestPolicy.maxCompanions : 0
  const coverGallery = config?.coverGallery || []
  const coverId = config?.coverCarouselEnabled && coverGallery.length ? coverGallery[coverIndex] : config?.coverPhotoId || coverGallery[0] || ''
  const coverUrl = coverId ? `/api/public/weddings/${encodeURIComponent(slug)}/media/${coverId}` : ''
  const coverVideoUrl = config?.coverVideoId ? `/api/public/weddings/${encodeURIComponent(slug)}/media/${config.coverVideoId}` : ''
  const idempotencyKey = useRef('')
  const requestTokenRef = useRef('')
  const savedRequestToken = window.location.hash.startsWith('#presenca/') ? window.location.hash.slice(10) : ''

  useEffect(() => {
    let active = true
    fetch(`/api/public/weddings/${encodeURIComponent(slug)}`).then(async (response) => {
      const result = await response.json()
      if (!response.ok) throw new Error('Não foi possível abrir este convite. Confira o link enviado pelos noivos.')
      if (!active) return
      setData(result)
      setEventId(result.events[0]?.id || '')
    }).catch((cause) => { if (active) setError(friendlyErrorMessage(cause)) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [slug])

  useEffect(() => {
    if (!config?.coverCarouselEnabled || coverGallery.length < 2) return undefined
    const timer = window.setInterval(() => setCoverIndex((current) => (current + 1) % coverGallery.length), 5000)
    return () => window.clearInterval(timer)
  }, [config?.coverCarouselEnabled, JSON.stringify(coverGallery)])

  useEffect(() => {
    if (!data || config?.animationPreset === 'Nenhum' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined
    const sections = document.querySelectorAll('.public-wedding-story, .public-wedding-timeline, .public-wedding-countdown, .public-wedding-events, .public-wedding-details, .public-wedding-gallery, .public-wedding-gifts, .public-wedding-pix, .public-wedding-rsvp, .public-wedding-wall')
    sections.forEach((section) => section.classList.add('invite-section-reveal'))
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }), { threshold: 0.12 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [Boolean(data), config?.animationPreset])

  useEffect(() => {
    if (!savedRequestToken) return undefined
    let active = true
    setRequestUrl(`${window.location.origin}/confirmar-presenca#solicitacao/${savedRequestToken}`)
    fetch('/api/public/attendance-requests/lookup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestToken: savedRequestToken }) })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error('O link salvo não está mais disponível.')
        if (!active) return
        setPublicRsvpStatus(result.request.attendanceStatus)
        if (result.request.attendanceStatus === 'confirmed' && result.request.reviewStatus === 'approved') {
          const credentialResponse = await fetch('/api/public/attendance-requests/credentials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestToken: savedRequestToken }) })
          const credentialResult = await credentialResponse.json()
          if (!credentialResponse.ok) throw new Error('Não foi possível recuperar o QR agora. Tente novamente mais tarde.')
          if (active) setPublicCredential(credentialResult.credentials[0] || null)
        }
      }).catch((cause) => { if (active) setError(friendlyErrorMessage(cause)) })
    return () => { active = false }
  }, [savedRequestToken])

  function changeCompanion(index, value) {
    setCompanions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...value } : item))
  }

  async function copyPixKey() {
    try {
      await navigator.clipboard.writeText(config.pix.key)
      notify('Chave Pix copiada.')
    } catch {
      notify('Selecione a chave para copiá-la.')
    }
  }

  async function submitRsvp(event) {
    event.preventDefault()
    if (!turnstileToken) {
      setError('Conclua a verificação de segurança para enviar a solicitação.')
      return
    }
    setBusy(true)
    setError('')
    try {
      if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID()
      if (!requestTokenRef.current) requestTokenRef.current = createOpaqueToken()
      const response = await fetch(`/api/public/weddings/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, name, email, phone, attendanceStatus, companions: attendanceStatus === 'confirmed' ? companions : [], idempotencyKey: idempotencyKey.current, requestToken: requestTokenRef.current, turnstileToken }),
      })
      const result = await response.json()
      if (!response.ok) {
      const messages = { too_many_requests: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.', turnstile_unavailable: 'A validação de segurança não está disponível agora.', turnstile_verification_failed: 'A validação expirou. Faça-a novamente.', event_not_available: 'Este evento não está disponível pelo link público.', companion_limit_reached: 'A quantidade de acompanhantes ultrapassa o limite definido pelos noivos.', use_individual_invitation: 'Este contato já tem um convite individual. Use o link enviado pelos noivos.', rsvp_unavailable: 'A confirmação não está disponível neste convite.' }
        throw new Error(messages[result.error] || 'Não foi possível enviar a solicitação. Confira os dados e tente novamente.')
      }
      const token = result.requestToken || (requestUrl ? requestUrl.split('#solicitacao/')[1] : '')
      if (token) setRequestUrl(`${window.location.origin}/confirmar-presenca#solicitacao/${token}`)
      setPublicCredential(result.credential || null)
      setRsvpEmailSent(Boolean(result.emailSent))
      setPublicRsvpStatus(attendanceStatus)
      if (token) window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#presenca/${token}`)
      idempotencyKey.current = ''
      requestTokenRef.current = ''
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      notify(result.credential ? 'Presença confirmada. Seu QR individual está disponível.' : 'Resposta registrada.')
    } catch (cause) {
      setError(friendlyErrorMessage(cause, 'Não foi possível enviar a solicitação.'))
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <RoleFrame icon={Heart} eyebrow="CONVITE DO CASAMENTO" title="Abrindo o convite." description="Carregando as informações publicadas pelos noivos." publicPage secureName="Convite do casamento" secureFooter="Link do convite" />
  if (error && !data) return <RoleFrame icon={Heart} eyebrow="CONVITE DO CASAMENTO" title="Este convite não está disponível." description={error} publicPage secureName="Convite do casamento" secureFooter="Link do convite" />

  const publicNavigationItems = orderedSiteSections(config).flatMap((section) => {
    if (section === 'Nossa história' && (config?.storyMessages?.[config?.language] || config?.storyMessages?.['pt-BR'])) return [{ label: getSiteSectionTitle(config, section), href: '#nossa-historia' }]
    if (section === 'Linha do tempo' && config?.timeline?.some((item) => item.title?.trim())) return [{ label: getSiteSectionTitle(config, section), href: '#historia-marcos' }]
    if (section === 'Padrinhos e madrinhas' && config?.godparents?.some((person) => person.name?.trim() && person.photoId)) return [{ label: getSiteSectionTitle(config, section), href: '#padrinhos' }]
    if (section === 'Mural de recados') return [{ label: getSiteSectionTitle(config, section), href: '#mural-de-recados' }]
    if (section === 'Contagem regressiva' && data.wedding.eventDate) return [{ label: getSiteSectionTitle(config, section), href: '#contagem-regressiva' }]
    if (section === 'Eventos') return [{ label: getSiteSectionTitle(config, section), href: '#eventos' }]
    if (section === 'Cronograma' && eventList.length) return [{ label: getSiteSectionTitle(config, section), href: '#cronograma-do-dia' }]
    if (section === 'Dress code' && config?.weddingDetails?.dressCode?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#dress-code' }]
    if (section === 'Galeria de fotos' && (config?.siteGallery?.length || (config?.siteCarouselEnabled && config?.siteCarouselPhotos?.length))) return [{ label: getSiteSectionTitle(config, section), href: '#fotos-do-casal' }]
    if (section === 'Hospedagem e dicas' && config?.sectionContent?.[section]?.['pt-BR']?.body?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#hospedagem' }]
    if (section === 'Perguntas frequentes' && config?.sectionContent?.[section]?.['pt-BR']?.body?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#perguntas-frequentes' }]
    if (section === 'Playlist' && safeHttpsLink(config?.sectionContent?.[section]?.['pt-BR']?.body)) return [{ label: getSiteSectionTitle(config, section), href: '#playlist' }]
    if (section === 'Vídeo' && (config?.coverVideoId || safeHttpsLink(config?.sectionContent?.[section]?.['pt-BR']?.body))) return [{ label: getSiteSectionTitle(config, section), href: '#video' }]
    if (section === 'Contato' && config?.sectionContent?.[section]?.['pt-BR']?.body?.trim()) return [{ label: getSiteSectionTitle(config, section), href: '#contato' }]
    if (section === 'Confirmação de presença') return [{ label: getSiteSectionTitle(config, section), href: '#confirmar-presenca' }]
    return []
  })
  const publicGivingOptions = [
    ...(showGifts ? [{ label: 'Ver lista de presentes', href: giftDisplayMode === 'inline' ? '#presentes' : `${weddingUrl}?pagina=presentes` }] : []),
    ...(showPix ? [{ label: 'Presentear via Pix', href: pixDisplayMode === 'inline' ? '#pix' : `${weddingUrl}?pagina=pix` }] : []),
  ]

  if (requestedPage === 'presentes' || requestedPage === 'pix') {
    const kind = requestedPage === 'presentes' ? 'gifts' : 'pix'
    const pageAvailable = kind === 'gifts' ? showGifts : showPix
    return <main className={`public-wedding-page theme-${config?.theme || 'garden'}`} style={siteStyle}><header className="public-wedding-header"><a href={weddingUrl}>{data.wedding.partnerOneName} <i>&amp;</i> {data.wedding.partnerTwoName}</a></header>{pageAvailable ? <WeddingDisplayPage kind={kind} href={weddingUrl} weddingName={`${data.wedding.partnerOneName} & ${data.wedding.partnerTwoName}`} gifts={publicGiftList} presentation={config.giftPresentation || {}} mediaUrl={(id) => `/api/public/weddings/${encodeURIComponent(slug)}/media/${id}`} imageAltTexts={config.imageAltTexts} pix={config.pix} onCopy={copyPixKey} /> : <section className="public-wedding-display-page"><span className="eyebrow">CONVITE</span><h1>Esta opção não está disponível.</h1><a className="button-outline" href={weddingUrl}>Voltar ao convite</a></section>}<footer className="public-wedding-footer"><span>Com carinho, {data.wedding.partnerOneName} &amp; {data.wedding.partnerTwoName}</span></footer></main>
  }

  return <WeddingInvitationDocument theme={config?.theme} animationPreset={config?.animationPreset} style={siteStyle} partnerOneName={data.wedding.partnerOneName} partnerTwoName={data.wedding.partnerTwoName} navigation={<WeddingNavigation items={publicNavigationItems} givingOptions={publicGivingOptions} />}>
    <WeddingInvitationCover animationPreset={config?.animationPreset} theme={config?.theme || 'garden'} layout={config?.coverLayout} composition={config?.coverComposition} textAlign={config?.coverTextAlign} textPosition={config?.coverTextPosition} overlayOpacity={config?.coverOverlayOpacity} imagePosition={config?.coverImagePositionDesktop || config?.coverImagePosition} mobileImagePosition={config?.coverImagePositionMobile || config?.coverImagePositionDesktop || config?.coverImagePosition} imageStyle={coverImageStyle(config)} photoAlt={imageAltText(config, coverId, 'Foto escolhida pelo casal')} partnerOneName={data.wedding.partnerOneName} partnerTwoName={data.wedding.partnerTwoName} date={data.wedding.eventDate ? new Date(`${data.wedding.eventDate}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Data a confirmar'} time={data.wedding.eventTime} message={config?.coverMessages?.[config?.language] || config?.coverMessages?.['pt-BR']} photoUrl={coverUrl} videoUrl={coverVideoUrl} showRsvp={config?.enabledSections?.includes('Confirmação de presença')} carouselCount={config?.coverCarouselEnabled ? coverGallery.length : 0} carouselIndex={coverIndex} />
    <WeddingInvitationContent config={config} eventDate={data.wedding.eventDate} eventTime={data.wedding.eventTime} events={eventList} gifts={publicGiftList} giftPresentation={config.giftPresentation || {}} mediaUrl={(id) => `/api/public/weddings/${encodeURIComponent(slug)}/media/${id}`} timezone={data.wedding.timezone} showGifts={showGifts} showPix={showPix} rsvpSection={config?.enabledSections?.includes('Confirmação de presença') ? <WeddingInvitationRsvp title={getSiteSectionTitle(config, EDITABLE_SITE_SECTION_TITLES[8][0])} requestUrl={requestUrl} publicRsvpStatus={publicRsvpStatus} publicCredential={publicCredential} rsvpEmailSent={rsvpEmailSent} error={error} eventList={eventList} eventId={eventId} setEventId={setEventId} name={name} setName={setName} email={email} setEmail={setEmail} phone={phone} setPhone={setPhone} attendanceStatus={attendanceStatus} setAttendanceStatus={setAttendanceStatus} companions={companions} maxCompanions={maxCompanions} changeCompanion={changeCompanion} setCompanions={setCompanions} setTurnstileToken={setTurnstileToken} turnstileToken={turnstileToken} turnstileReset={turnstileReset} submitRsvp={submitRsvp} busy={busy} /> : null} wallSection={config?.enabledSections?.includes('Mural de recados') ? <WeddingWallSection messages={data.wallMessages} slug={slug} title={getSiteSectionTitle(config, 'Mural de recados')} /> : null} onCopyPix={copyPixKey} weddingUrl={weddingUrl} />
  </WeddingInvitationDocument>
}

function AttendanceRequestPortal({ notify }) {
  const requestToken = window.location.hash.startsWith('#solicitacao/') ? window.location.hash.slice(13) : ''
  const [data, setData] = useState(null)
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(Boolean(requestToken))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!requestToken) {
      setLoading(false)
      setError('')
      return undefined
    }
    fetch('/api/public/attendance-requests/lookup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestToken }) })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error('Este link não é válido ou não está mais disponível.')
        if (!active) return
        setData(result)
        if (result.request.reviewStatus === 'approved' && result.request.attendanceStatus === 'confirmed') {
          const credentialResponse = await fetch('/api/public/attendance-requests/credentials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestToken }) })
          const credentialResult = await credentialResponse.json()
          if (!credentialResponse.ok) throw new Error('Não foi possível recuperar o QR agora. Tente novamente mais tarde.')
          if (active) setCredentials(credentialResult.credentials)
        }
      }).catch((cause) => { if (active) setError(friendlyErrorMessage(cause)) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [requestToken])

  async function recoverCredentials() {
    setBusy(true)
    setError('')
    try {
      const statusResponse = await fetch('/api/public/attendance-requests/lookup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestToken }) })
      const statusResult = await statusResponse.json()
      if (!statusResponse.ok) throw new Error('Não foi possível atualizar a situação da confirmação.')
      setData(statusResult)
      if (statusResult.request.reviewStatus !== 'approved' || statusResult.request.attendanceStatus !== 'confirmed') {
        setCredentials([])
        notify('A solicitação ainda está aguardando a análise dos noivos.')
        return
      }
      const response = await fetch('/api/public/attendance-requests/credentials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestToken }) })
      const result = await response.json()
      if (!response.ok) throw new Error('As credenciais ainda não estão disponíveis.')
      setCredentials(result.credentials)
      notify('Confirmação atualizada. Os QRs disponíveis foram carregados.')
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  const request = data?.request
  const reviewLabel = request?.reviewStatus === 'pending' ? 'Aguardando análise dos noivos' : request?.reviewStatus === 'rejected' ? 'Resposta não aprovada' : 'Resposta registrada'
  return <RoleFrame icon={QrCode} eyebrow="ACOMPANHAMENTO DO CONVITE" title={loading ? 'Abrindo solicitação.' : request ? `Olá, ${request.name}.` : 'Acompanhe sua solicitação.'} description={loading ? 'Consultando o andamento.' : request ? `${request.partnerOneName} e ${request.partnerTwoName} · ${request.eventName}` : requestToken ? error : 'Use o link seguro recebido após enviar sua resposta.'} secure secureName="Acompanhamento da presença" secureFooter="Link individual e privado">
    {!loading && !request && !requestToken && <section className="role-card attendance-request-empty"><span className="eyebrow">LINK INDIVIDUAL</span><h2>Abra o link que apareceu após o envio.</h2><p>Esse endereço mostra a análise dos noivos e os QR codes liberados para o convite. Volte à conversa em que você enviou sua resposta e abra o link completo.</p><a className="button-outline" href="/">Voltar ao início <ArrowLeft size={15} /></a></section>}
    {request && <section className="role-card attendance-request-card"><span className={`admin-state ${request.reviewStatus === 'approved' ? 'admin-state-active' : ''}`}>{reviewLabel}</span><p>Resposta: {request.attendanceStatus === 'confirmed' ? 'Vou comparecer' : 'Não poderei comparecer'}.</p>{request.reviewStatus === 'pending' && <p>Os noivos ainda estão analisando esta resposta.</p>}{request.reviewStatus === 'rejected' && <p>Fale diretamente com os noivos se precisar revisar esta resposta.</p>}{data.companions.length > 0 && <div className="attendance-request-companions"><strong>Acompanhantes solicitados</strong>{data.companions.map((item) => <span key={item.id}>{item.name || 'Nome ainda não informado'} · {item.status === 'pending' ? 'Aguardando análise' : item.status === 'approved' ? 'Aprovado' : 'Não aprovado'}</span>)}</div>}{request.reviewStatus === 'approved' && request.attendanceStatus === 'confirmed' && <button type="button" className="button-outline" disabled={busy} onClick={recoverCredentials}>{busy ? 'Carregando…' : 'Atualizar QR individual'} <QrCode size={15} /></button>}</section>}
    {credentials.map((item) => <CredentialCard key={item.guestId} credential={item} />)}
    {error && !loading && <p className="admin-form-error" role="alert">{error}</p>}
  </RoleFrame>
}

function CredentialCard({ credential }) {
  const [walletInfo, setWalletInfo] = useState(null)
  const accessToken = credential.accessUrl.includes('#convite/') ? credential.accessUrl.split('#convite/')[1] : ''
  const qr = usePassQr(accessToken)
  useEffect(() => {
    if (!accessToken) return
    fetch('/api/invitation', { headers: { Authorization: `Bearer ${accessToken}` } }).then((response) => response.ok ? response.json() : null).then((result) => { if (result?.wallets) setWalletInfo(result.wallets) }).catch(() => {})
  }, [accessToken])
  return <><section className="role-card individual-credential-card"><div><span className="eyebrow">CREDENCIAL INDIVIDUAL</span><h2>{credential.name}</h2><p>Este QR code vale somente para esta pessoa. Apresente-o à equipe na entrada do evento.</p><input readOnly aria-label={`Link individual de ${credential.name}`} value={credential.accessUrl} onFocus={(event) => event.target.select()} /></div>{qr && <div><img src={qr} alt={`QR code individual de ${credential.name}`} /><a className="button-outline" href={qr} download={`qr-${credential.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`}>Baixar QR code</a></div>}</section>{walletInfo && <InvitationWallet token={accessToken} wallets={walletInfo} guestName={credential.name} />}</>
}

function InvitationWallet({ token, wallets, guestName }) {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  if (wallets?.apple !== true && wallets?.google !== true) return null

  async function add(provider) {
    setBusy(provider)
    setError('')
    try {
      const response = await fetch(`/api/invitation/wallet/${provider}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        throw new Error(result.error === 'wallet_not_configured' ? 'A carteira ainda não foi configurada pelos noivos.' : 'Não foi possível preparar o convite para a carteira. Tente novamente ou abra o link individual.')
      }
      if (provider === 'google') {
        const result = await response.json()
        window.location.assign(result.url)
      } else {
        const file = await response.blob()
        const url = URL.createObjectURL(file)
        const link = document.createElement('a')
        link.href = url
        link.download = `convite-${guestName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pkpass`
        document.body.append(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      }
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy('')
    }
  }

  return <section className="role-card guest-wallet-card"><div><span className="eyebrow">SEU CONVITE NO CELULAR</span><h2>Adicionar à carteira</h2><p>Guarde o convite individual no Apple Wallet ou no Google Wallet e apresente o QR code na entrada.</p></div><div>{wallets?.apple === true && <button type="button" className="button-outline" disabled={Boolean(busy)} onClick={() => add('apple')}>{busy === 'apple' ? 'Preparando…' : 'Adicionar ao Apple Wallet'} <Wallet size={15} /></button>}{wallets?.google === true && <button type="button" className="button-primary" disabled={Boolean(busy)} onClick={() => add('google')}>{busy === 'google' ? 'Preparando…' : 'Adicionar ao Google Wallet'} <Wallet size={15} /></button>}{error && <p className="admin-form-error" role="alert">{error}</p>}</div></section>
}

function GuestPortal({ notify, setView }) {
  const [invitation, setInvitation] = useState(null)
  const [invitationMedia, setInvitationMedia] = useState({})
  const [coverIndex, setCoverIndex] = useState(0)
  const [siteOpen, setSiteOpen] = useState(false)
  const [guestPage, setGuestPage] = useState('')
  const [focusRsvp, setFocusRsvp] = useState(false)
  const [focusGifts, setFocusGifts] = useState(false)
  const [focusPix, setFocusPix] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const token = window.location.hash.startsWith('#convite/') ? window.location.hash.slice(9) : ''
  const siteTheme = THEMES.find((item) => item.id === invitation?.siteConfig?.theme)
  const sitePalettes = siteTheme ? getThemePalettes(siteTheme, invitation?.siteConfig?.customAccent) : []
  const activePalette = sitePalettes[invitation?.siteConfig?.paletteIndex] || sitePalettes[0]
  const siteFonts = resolveSiteFonts(invitation?.siteConfig, SITE_FONT_PAIRS, 'Clássico editorial');
  const siteStyle = activePalette ? { '--forest': activePalette[0], '--ink': activePalette[0], '--accent': activePalette[1], '--paper': activePalette[2], '--font-heading': siteFonts[0], '--font-body': siteFonts[1], '--site-text-scale': textScaleValue(invitation?.siteConfig), '--site-heading-scale': headingScaleValue(invitation?.siteConfig), ...coverMessageStyle(invitation?.siteConfig) } : undefined
  const coverLayout = invitation?.siteConfig?.coverVideoId ? 'video' : ['full', 'split', 'arch'].includes(invitation?.siteConfig?.coverLayout) ? invitation.siteConfig.coverLayout : 'full'
  const coverComposition = ['side', 'overlay', 'editorial'].includes(invitation?.siteConfig?.coverComposition) ? invitation.siteConfig.coverComposition : invitation?.siteConfig?.coverLayout === 'split' ? 'side' : invitation?.siteConfig?.coverLayout === 'full' ? 'overlay' : null
  const coverTextAlign = ['left', 'center', 'right'].includes(invitation?.siteConfig?.coverTextAlign) ? invitation.siteConfig.coverTextAlign : 'left'
  const coverTextPosition = ['top', 'center', 'bottom'].includes(invitation?.siteConfig?.coverTextPosition) ? invitation.siteConfig.coverTextPosition : 'center'
  const coverImagePositionDesktopValue = invitation?.siteConfig?.coverImagePositionDesktop || invitation?.siteConfig?.coverImagePosition || 'center'
  const coverImagePositionMobileValue = invitation?.siteConfig?.coverImagePositionMobile || coverImagePositionDesktopValue
  const coverObjectPositions = { center: 'center center', top: 'center top', bottom: 'center bottom', left: 'left center', right: 'right center' }
  const coverOverlayOpacity = Number.isInteger(invitation?.siteConfig?.coverOverlayOpacity) ? Math.min(75, Math.max(10, invitation.siteConfig.coverOverlayOpacity)) : 45
  const guestCoverStyle = { '--cover-text-align': coverTextAlign, '--cover-copy-align': coverTextAlign === 'center' ? 'center' : coverTextAlign === 'right' ? 'flex-end' : 'flex-start', '--cover-copy-justify': ({ top: 'flex-start', center: 'center', bottom: 'flex-end' })[coverTextPosition], '--cover-overlay-opacity': coverOverlayOpacity / 100, '--cover-image-position-desktop': coverObjectPositions[coverImagePositionDesktopValue] || 'center center', '--cover-image-position-mobile': coverObjectPositions[coverImagePositionMobileValue] || coverObjectPositions[coverImagePositionDesktopValue] || 'center center' }
  const coverGallery = invitation?.siteConfig?.coverGallery || []
  const siteGallery = invitation?.siteConfig?.siteGallery || []
  const activeCoverId = invitation?.siteConfig?.coverCarouselEnabled && coverGallery.length ? coverGallery[coverIndex] : invitation?.siteConfig?.coverPhotoId || coverGallery[0]
  const activeCoverUrl = invitationMedia[activeCoverId] || ''
  const autoplayCoverVideo = shouldAutoplayWeddingCoverVideo(invitation?.siteConfig?.animationPreset, globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false, globalThis.navigator?.connection?.saveData || false)
  const publicSections = invitation?.siteConfig?.enabledSections || []
  const showEvents = publicSections.includes('Eventos')
  const showRsvp = publicSections.includes('Confirmação de presença')
  const giftDisplayMode = ['inline', 'page', 'hidden'].includes(invitation?.siteConfig?.giftDisplayMode) ? invitation.siteConfig.giftDisplayMode : publicSections.includes('Lista de presentes') ? 'inline' : 'hidden'
  const pixDisplayMode = ['inline', 'page', 'hidden'].includes(invitation?.siteConfig?.pixDisplayMode) ? invitation.siteConfig.pixDisplayMode : invitation?.siteConfig?.pix?.enabled ? 'inline' : 'hidden'
  const showPix = Boolean(invitation?.siteConfig?.pix?.enabled && invitation.siteConfig.pix.key?.trim() && pixDisplayMode !== 'hidden')
  const maxInvitedCompanions = invitation?.guestPolicy?.companionsAllowed ? Math.min(Math.max(0, invitation.guest.partySize - 1), invitation.guestPolicy.maxCompanions) : 0
  const giftPixReady = Boolean(invitation?.siteConfig?.pix?.enabled && invitation.siteConfig.pix.key?.trim())
  const publicGifts = giftDisplayMode === 'hidden' || !giftPixReady ? [] : (invitation?.gifts || [])
  const showGifts = giftDisplayMode !== 'hidden' && publicGifts.length > 0
  const hasMoreInvitationContent = Boolean(
    (showEvents && (invitation?.siteConfig?.weddingDetails?.menu
      || invitation?.siteConfig?.weddingDetails?.dressCode
      || invitation?.siteConfig?.weddingDetails?.schedule))
    || (invitation?.siteConfig?.enabledSections?.includes('Nossa história') && (invitation.siteConfig.storyMessages?.[invitation.siteConfig.language] || invitation.siteConfig.storyMessages?.['pt-BR']))
    || showPix
    || showGifts
    || (publicSections.includes('Galeria de fotos') && siteGallery.length > 0)
  )

  async function loadInvitation() {
    if (!token) {
      setError('Abra o link individual enviado pelos noivos para consultar este convite.')
      setLoading(false)
      return
    }
    try {
      const response = await fetch('/api/invitation', { headers: { Authorization: `Bearer ${token}` } })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error === 'invitation_not_published' ? 'O convite ainda não foi publicado. O link poderá ser aberto depois que os noivos publicarem o site.' : 'Este link de convite expirou ou não é válido.')
      setInvitation(result)
      setError('')
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadInvitation() }, [token])

  useEffect(() => {
    if (!siteOpen) return
    const target = focusRsvp ? 'guest-site-rsvp' : focusGifts ? 'guest-site-gifts' : focusPix ? 'guest-site-pix' : null
    if (!target) return
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setFocusRsvp(false)
    setFocusGifts(false)
    setFocusPix(false)
  }, [siteOpen, focusRsvp, focusGifts, focusPix])

  useEffect(() => {
    if (!invitation?.siteConfig) return
    let active = true
    const ids = [...new Set([...(invitation.siteConfig.coverPhotoId ? [invitation.siteConfig.coverPhotoId] : []), ...(invitation.siteConfig.coverGallery || []), ...(invitation.siteConfig.siteGallery || []), ...(invitation.siteConfig.coverVideoId ? [invitation.siteConfig.coverVideoId] : []), ...(invitation.siteConfig.timeline || []).map((item) => item.photoId).filter(Boolean), ...(invitation.siteConfig.godparents || []).map((item) => item.photoId).filter(Boolean), ...Object.values(invitation.siteConfig.giftPresentation || {}).map((item) => item.photoId).filter(Boolean)])]
    Promise.all(ids.map(async (id) => {
      const response = await fetch(`/api/site-media/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) return [id, '']
      return [id, URL.createObjectURL(await response.blob())]
    })).then((entries) => {
      if (!active) { entries.forEach(([, url]) => url && URL.revokeObjectURL(url)); return }
      setInvitationMedia(Object.fromEntries(entries.filter(([, url]) => url)))
    }).catch(() => {})
    return () => { active = false }
  }, [invitation?.siteConfig?.coverPhotoId, invitation?.siteConfig?.coverVideoId, JSON.stringify(invitation?.siteConfig?.coverGallery || []), JSON.stringify(invitation?.siteConfig?.siteGallery || []), token])

  useEffect(() => {
    const gallery = invitation?.siteConfig?.coverGallery || []
    if (!invitation?.siteConfig?.coverCarouselEnabled || gallery.length < 2) return undefined
    const timer = window.setInterval(() => setCoverIndex((current) => (current + 1) % gallery.length), 5000)
    return () => window.clearInterval(timer)
  }, [invitation?.siteConfig?.coverCarouselEnabled, invitation?.siteConfig?.coverGallery])

  async function saveRsvp(values) {
    const response = await fetch('/api/invitation/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(values),
    })
    if (!response.ok) {
      const result = await response.json().catch(() => ({}))
      if (result.error === 'too_many_requests') {
        const minutes = Math.max(1, Math.ceil(Number(response.headers.get('Retry-After') || 60) / 60))
        throw new Error(`Muitas tentativas de resposta. Aguarde ${minutes} minuto(s) e tente novamente.`)
      }
      if (result.error === 'turnstile_unavailable') throw new Error('A validação antirobô ainda não foi configurada.')
      if (result.error === 'invitation_invalid') throw new Error('Este link de convite expirou ou não é válido.')
      throw new Error('A validação expirou ou falhou. Complete-a novamente e tente enviar.')
    }
    await loadInvitation()
    notify('Resposta registrada para este evento')
  }

  async function copyPixKey() {
    try {
      await navigator.clipboard.writeText(invitation.siteConfig.pix.key)
      notify('Chave Pix copiada!')
    } catch {
      notify('Selecione a chave Pix e copie para usar no aplicativo do seu banco.')
    }
  }

  return <RoleFrame icon={UserRound} eyebrow="CONVITE INDIVIDUAL" title={invitation ? `Olá, ${invitation.guest.name}.` : 'Seu convite individual.'} description={invitation ? `Você está convidado para celebrar com ${invitation.wedding.partnerOneName} e ${invitation.wedding.partnerTwoName}.` : 'Os detalhes são exibidos somente pelo link individual enviado pelos noivos.'} secure secureName="Seu convite" secureFooter="Convite individual" compactIntro={Boolean(invitation)} className="guest-invitation-page" style={siteStyle}>
    {loading && <section className="role-card"><p>Carregando os detalhes do seu convite…</p></section>}
    {error && !loading && <section className="role-card"><p>{error}</p></section>}
    {invitation && <>
      <GuestEntryCard token={token} name={invitation.guest.name} events={invitation.events} />
      <section className={`role-card guest-pass-card${activeCoverUrl ? '' : ' guest-cover-no-photo'}`}><div className={`guest-invitation-cover guest-cover-${coverLayout}${coverComposition ? ` public-wedding-cover-composition-${coverComposition}` : ''}${activeCoverUrl ? '' : ' guest-cover-no-photo'} guest-cover-align-${coverTextAlign} guest-cover-position-${coverTextPosition}`} style={guestCoverStyle}>{invitation?.siteConfig?.coverVideoId && invitationMedia[invitation.siteConfig.coverVideoId] ? <video className="guest-cover-video" src={invitationMedia[invitation.siteConfig.coverVideoId]} poster={activeCoverUrl || undefined} autoPlay={autoplayCoverVideo} controls={!autoplayCoverVideo} muted loop playsInline aria-label="Vídeo de abertura dos noivos" /> : activeCoverUrl ? <img src={activeCoverUrl} alt={imageAltText(invitation.siteConfig, activeCoverId, "Foto do casal no convite")} style={coverImageStyle(invitation.siteConfig)} /> : <div className="guest-cover-placeholder"><Camera size={38} /><span>Escolham uma foto do casal no painel</span></div>}{invitation.siteConfig?.coverCarouselEnabled && coverGallery.length > 1 && <span className="guest-cover-count">Foto {coverIndex + 1} de {coverGallery.length}</span>}<div><span>CONVITE</span><h2>{invitation.wedding.partnerOneName} <i>&amp;</i> {invitation.wedding.partnerTwoName}</h2><p>{invitation.wedding.eventDate ? new Date(`${invitation.wedding.eventDate}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Data a confirmar'}{invitation.wedding.eventTime ? ` · ${invitation.wedding.eventTime}` : ''}</p></div></div><div className="role-card-heading"><span className="eyebrow">Convite de {invitation.guest.name}</span></div><div className="guest-pass-details"><span><Users size={16} /> Limite total do convite: {invitation.guest.partySize} {invitation.guest.partySize === 1 ? 'pessoa' : 'pessoas'}, incluindo você</span></div><p className="team-access-note">Acompanhantes solicitados só ficam confirmados depois da aprovação dos noivos. Cada acompanhante aprovado recebe seu próprio QR code.</p>{invitation.siteConfig && <p className="guest-cover-message">{invitation.siteConfig.coverMessages?.[invitation.siteConfig.language] || invitation.siteConfig.coverMessages?.['pt-BR']}</p>}<div className="guest-invitation-actions">{showRsvp && <button type="button" className="button-primary guest-action-main" onClick={() => { setFocusRsvp(true); setSiteOpen(true) }}><span>{invitation.events.some((event) => event.rsvp?.status === 'confirmed') ? 'Ver ou mudar minha resposta' : 'Confirmar presença'}</span><Check size={16} /></button>}<button type="button" className="button-outline guest-action-secondary guest-action-details" onClick={() => setSiteOpen(true)}><span>Ver detalhes do casamento</span><ArrowRight size={16} /></button>{showGifts && <button type="button" className="button-outline guest-action-secondary" onClick={() => { setFocusGifts(giftDisplayMode === 'inline'); setGuestPage(giftDisplayMode === 'page' ? 'gifts' : ''); setSiteOpen(true) }}><span>{giftDisplayMode === 'page' ? 'Ver lista de presentes' : 'Lista de presentes'}</span> <Gift size={15} /></button>}{showPix && <button type="button" className="button-outline guest-action-secondary" onClick={() => { setFocusPix(pixDisplayMode === 'inline'); setGuestPage(pixDisplayMode === 'page' ? 'pix' : ''); setSiteOpen(true) }}><span>{pixDisplayMode === 'page' ? 'Presentear via Pix' : 'Contribuir via Pix'}</span> <Wallet size={15} /></button>}</div></section>
      <InvitationWallet token={token} wallets={invitation.wallets} guestName={invitation.guest.name} />
      {siteOpen && <div className="guest-full-site-heading"><div><span className="eyebrow">SITE DO CASAMENTO</span><h2>{guestPage === 'gifts' ? 'Lista de presentes' : guestPage === 'pix' ? 'Presentear via Pix' : 'Informações para celebrar com vocês'}</h2></div><button type="button" className="button-outline" onClick={() => { if (guestPage) { setGuestPage(''); return } setSiteOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{guestPage ? 'Voltar ao site' : 'Voltar ao convite'}</button></div>}
      {siteOpen && guestPage && <section className="guest-invitation-content guest-invitation-subpage">{guestPage === 'gifts' ? <PublicGiftList gifts={publicGifts} presentation={invitation.siteConfig.giftPresentation || {}} mediaUrl={(id) => invitationMedia[id] || ''} imageAltTexts={invitation.siteConfig.imageAltTexts} pix={invitation.siteConfig.pix} id="guest-site-gifts" /> : <WeddingPixSection pix={invitation.siteConfig.pix} onCopy={copyPixKey} />}</section>}
      {siteOpen && !guestPage && <>
      {siteOpen && hasMoreInvitationContent && <div className="guest-invitation-content">
        {invitation.siteConfig?.enabledSections?.includes('Nossa história') && (invitation.siteConfig.storyMessages?.[invitation.siteConfig.language] || invitation.siteConfig.storyMessages?.['pt-BR']) && <section className="guest-story-section"><span className="eyebrow">NOSSA HISTÓRIA</span><p>{invitation.siteConfig.storyMessages?.[invitation.siteConfig.language] || invitation.siteConfig.storyMessages?.['pt-BR']}</p></section>}
        {showEvents && invitation.siteConfig?.weddingDetails?.schedule && <section className="guest-story-section"><span className="eyebrow">ORIENTAÇÕES</span><p>{invitation.siteConfig.weddingDetails.schedule}</p></section>}
        {showEvents && invitation.siteConfig?.weddingDetails?.menu && <section className="guest-story-section"><span className="eyebrow">CARDÁPIO</span><p>{invitation.siteConfig.weddingDetails.menu}</p></section>}
        {showEvents && invitation.siteConfig?.weddingDetails?.dressCode && <section className="guest-story-section"><span className="eyebrow">TRAJE</span><h2>{invitation.siteConfig.weddingDetails.dressCode}</h2></section>}
      </div>}
      {siteOpen && invitation.guest.guestType === 'godparent' && <section className="role-card"><span className="eyebrow">ESPAÇO DOS PADRINHOS</span><h2>Orientações individuais</h2><p>Consulte as tarefas e os combinados enviados a você.</p><button className="button-outline" onClick={() => setView('godparent')}>Abrir minha área <ArrowRight size={14} /></button></section>}
      {siteOpen && invitation.siteConfig?.guestCamera?.enabled && invitation.events.length > 0 && <GuestCamera token={token} events={invitation.events} limit={invitation.siteConfig.guestCamera.photoLimit} notify={notify} />}
      {siteOpen && showEvents && !showRsvp && <section className="guest-site-events guest-site-events-readonly"><span className="eyebrow">PROGRAMAÇÃO</span>{invitation.events.length ? invitation.events.map((event) => <article className="guest-public-event" key={event.id}><div>{event.event_type !== 'other' && <small>{EVENT_TYPE_LABELS[event.event_type] || 'Evento'}</small>}<h3>{event.name}</h3></div><p>{event.starts_at ? formatInviteEventDate(event.starts_at, 'pt-BR', invitation.wedding.timezone) : 'Data a definir'}</p>{(event.venue_name || event.address) && <div className="public-wedding-event-location">{event.venue_name && <strong>{event.venue_name}</strong>}{event.address && <><span>{event.address}</span><a href={eventMapUrl(event.address)} target="_blank" rel="noreferrer">Ver localização <ExternalLink size={14} /></a></>}</div>}</article>) : <p>Os detalhes dos eventos ainda não foram publicados.</p>}</section>}
      {siteOpen && showRsvp && <section id="guest-site-rsvp" className="guest-site-events"><span className="eyebrow">EVENTOS E CONFIRMAÇÃO</span>{invitation.events.length ? invitation.events.map((event, index) => <InvitationEventCard key={event.id} event={event} timezone={invitation.wedding.timezone} initialOpen={index === 0} maxPartySize={maxInvitedCompanions} onSubmit={saveRsvp} />) : <section className="role-card"><p>Os detalhes dos eventos ainda não foram publicados.</p></section>}</section>}
      {siteOpen && showRsvp && <GuestCompanionManager token={token} events={invitation.events} partySize={invitation.guest.partySize} notify={notify} />}
      {siteOpen && publicSections.includes('Galeria de fotos') && siteGallery.length > 0 && <section className="guest-story-section guest-site-gallery-public"><span className="eyebrow">FOTOS DO CASAL</span><div>{siteGallery.map((id) => invitationMedia[id] && <img key={id} src={invitationMedia[id]} alt={imageAltText(invitation.siteConfig, id, "Foto do casal")} />)}</div></section>}
      {siteOpen && showGifts && (giftDisplayMode === 'inline' ? <PublicGiftList gifts={publicGifts} presentation={invitation.siteConfig.giftPresentation || {}} mediaUrl={(id) => invitationMedia[id] || ''} imageAltTexts={invitation.siteConfig.imageAltTexts} pix={invitation.siteConfig.pix} title="Um carinho para os noivos" id="guest-site-gifts" /> : <section className="public-wedding-display-cta"><span className="eyebrow">LISTA DE PRESENTES</span><h2>Um carinho para os noivos</h2><button className="button-primary" type="button" onClick={() => setGuestPage('gifts')}>Ver lista de presentes <ArrowRight size={15} /></button></section>)}
      {siteOpen && showPix && (pixDisplayMode === 'inline' ? <section id="guest-site-pix" className="guest-site-pix"><span className="eyebrow">PRESENTE DIRETO AOS NOIVOS</span><h2>Pix direto, sem intermediação</h2><p>Copie a chave e transfira pelo aplicativo do seu banco. Se escolheu um item com valor sugerido, digite esse valor no banco e confira o nome do titular antes de confirmar. A plataforma não recebe nem registra a transferência.</p>{invitation.siteConfig.pix.holderName && <p className="guest-pix-holder">Titular: {invitation.siteConfig.pix.holderName}</p>}<div className="guest-pix-copy-row"><input readOnly aria-label="Chave Pix dos noivos" value={invitation.siteConfig.pix.key} onFocus={(event) => event.target.select()} /><button type="button" className="button-primary" onClick={copyPixKey}><Copy size={15} /> Copiar chave</button></div></section> : <section className="public-wedding-display-cta"><span className="eyebrow">UM PRESENTE COM CARINHO</span><h2>Se desejarem, presenteiem os noivos via Pix.</h2><button className="button-primary" type="button" onClick={() => setGuestPage('pix')}>Presentear via Pix <ArrowRight size={15} /></button></section>)}
      </>}
    </>}
  </RoleFrame>
}

function GuestCompanionManager({ token, events, partySize, notify }) {
  const [companions, setCompanions] = useState([])
  const [policy, setPolicy] = useState({ companionsAllowed: false, maxCompanions: 0 })
  const [remaining, setRemaining] = useState(0)
  const [eventId, setEventId] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [share, setShare] = useState(null)
  const confirmedEvents = events.filter((event) => event.rsvp?.status === 'confirmed')
  async function load() {
    const response = await fetch('/api/invitation/companions', { headers: { Authorization: `Bearer ${token}` } })
    const result = await response.json()
    if (!response.ok) throw new Error('Não foi possível carregar as solicitações de acompanhantes.')
    setCompanions(result.companions)
    setPolicy(result.policy)
    setRemaining(result.remaining)
    setEventId((current) => current || confirmedEvents[0]?.id || '')
  }
  useEffect(() => { load().catch((cause) => setError(friendlyErrorMessage(cause))) }, [token, events.length])
  async function submit(event) {
    event.preventDefault()
    setError('')
    if (!turnstileToken) return setError('Conclua a verificação de segurança.')
    setBusy(true)
    try {
      const response = await fetch('/api/invitation/companions', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ eventId, idempotencyKey: crypto.randomUUID(), turnstileToken, companions: [{ name, email, phone }] }) })
      const result = await response.json()
      if (!response.ok) {
        const messages = { companion_limit_reached: 'O limite de acompanhantes deste convite foi atingido.', host_not_confirmed: 'Confirme primeiro sua presença no evento.', turnstile_unavailable: 'A validação de segurança não está disponível agora.', turnstile_verification_failed: 'A validação expirou. Faça-a novamente.' }
        throw new Error(messages[result.error] || 'Não foi possível solicitar o acompanhante.')
      }
      setName('')
      setEmail('')
      setPhone('')
      await load()
      notify('Pedido de acompanhante enviado aos noivos.')
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }
  async function saveName(companionId, value) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/invitation/companions/${companionId}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: value }) })
      if (!response.ok) throw new Error('Não foi possível atualizar o nome.')
      await load()
      notify('Nome atualizado para análise dos noivos.')
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }
  async function recover(companion) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/invitation/companions/${companion.id}/credential`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
      const result = await response.json()
      if (!response.ok) throw new Error('A credencial ainda não está disponível.')
      setShare({ name: companion.approved_name || companion.name, url: result.accessUrl })
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }
  if (!policy.companionsAllowed || !partySize || !confirmedEvents.length) return null
  return <section className="role-card guest-companion-manager"><div className="role-card-heading"><div><span className="eyebrow">ACOMPANHANTES</span><h2>Solicitar acompanhantes</h2></div><span className="task-count">{remaining} disponíveis</span></div><p>Os noivos analisam cada pedido. A pessoa só recebe o próprio QR após aprovação e identificação.</p>{remaining > 0 && <form onSubmit={submit}><label>Evento<select value={eventId} onChange={(event) => setEventId(event.target.value)} required>{confirmedEvents.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label>Nome, se já souber<input value={name} onChange={(event) => setName(event.target.value)} maxLength="160" /></label><div className="public-wedding-contact-fields"><label>E-mail opcional<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength="254" /></label><label>Telefone opcional<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength="40" /></label></div><TurnstileChallenge action="rsvp" onToken={setTurnstileToken} resetKey={turnstileReset} />{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary" type="submit" disabled={busy || !eventId || !TURNSTILE_SITE_KEY || !turnstileToken}>{busy ? 'Enviando…' : 'Enviar solicitação'}</button></form>}{companions.map((item) => <article className="guest-companion-status" key={item.id}><div><strong>{item.approved_name || item.name || 'Acompanhante sem nome'}</strong><small>{item.event_name} · {item.status === 'pending' ? 'Aguardando aprovação' : item.status === 'approved' ? 'Aprovado' : 'Recusado'}</small>{item.status === 'pending' && !item.name && <NameCompletion onSave={(value) => saveName(item.id, value)} busy={busy} />}</div>{item.status === 'approved' && <button type="button" className="button-outline" disabled={busy} onClick={() => recover(item)}>Recuperar QR individual <QrCode size={14} /></button>}</article>)}{error && !remaining && <p className="admin-form-error" role="alert">{error}</p>}{share && <InvitationShare share={share} onClose={() => setShare(null)} notify={notify} />}</section>
}

function NameCompletion({ onSave, busy }) {
  const [name, setName] = useState('')
  return <form className="guest-companion-name-form" onSubmit={(event) => { event.preventDefault(); if (name.trim()) onSave(name.trim()) }}><label>Informe o nome antes da aprovação<input value={name} onChange={(event) => setName(event.target.value)} maxLength="160" required /></label><button className="button-outline" disabled={busy || !name.trim()}>Salvar nome</button></form>
}

function GuestCamera({ token, events, notify }) {
  const [status, setStatus] = useState(null)
  const [eventId, setEventId] = useState(events[0]?.id || '')
  const [consent, setConsent] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const videoRef = useRef(null)
  const cameraStreamRef = useRef(null)
  const retryPhoto = useRef(null)

  async function loadStatus() {
    const response = await fetch('/api/invitation/photos', { headers: { Authorization: `Bearer ${token}` } })
    const result = await response.json()
    if (!response.ok) throw new Error('Não foi possível abrir a câmera do casamento.')
    setStatus(result)
  }

  useEffect(() => {
    loadStatus().catch((cause) => setError(friendlyErrorMessage(cause)))
  }, [token])

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      fetch('/api/invitation/photos', { headers: { Authorization: `Bearer ${token}` } }).then(async (response) => {
        const result = await response.json()
        if (response.ok) setStatus(result)
      }).catch(() => {})
    }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [token])

  useEffect(() => {
    if (!cameraStream || !videoRef.current) return undefined
    videoRef.current.srcObject = cameraStream
    videoRef.current.play().catch(() => setError('Não foi possível iniciar a câmera. Confira a permissão do navegador.'))
    return () => {
      if (videoRef.current) videoRef.current.srcObject = null
    }
  }, [cameraStream])

  useEffect(() => () => cameraStreamRef.current?.getTracks().forEach((track) => track.stop()), [])

  function stopCamera() {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop())
    cameraStreamRef.current = null
    setCameraStream(null)
  }

  async function startCamera() {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Este navegador não oferece captura direta. Abra o convite em um navegador atualizado com acesso à câmera.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      cameraStreamRef.current = stream
      setCameraStream(stream)
    } catch {
      setError('Não foi possível acessar a câmera. Permita o uso nas configurações do navegador e tente novamente.')
    }
  }

  async function acceptConsent() {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/invitation/photos/consent', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ accepted: true }) })
      if (!response.ok) throw new Error('Não foi possível ativar a câmera. Tente novamente.')
      setConsent(true)
      setStatus((current) => ({ ...current, consented: true }))
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  async function sendPhoto(file) {
    if (!file || !eventId) return
    setBusy(true)
    setError('')
    try {
      const body = new FormData()
      body.set('photo', file)
      body.set('eventId', eventId)
      const response = await fetch('/api/invitation/photos', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body })
      const result = await response.json()
      if (!response.ok) {
        if (result.error === 'photo_limit_reached') {
          retryPhoto.current = null
          await loadStatus()
          throw new Error('O álbum atingiu o limite de fotos escolhido pelo casal.')
        }
        throw new Error(result.error === 'photo_storage_unavailable' || result.error === 'photo_storage_failed' ? 'O envio não está disponível agora. A foto ficou pronta para tentar novamente.' : result.error === 'photo_too_large' || result.error === 'invalid_photo' ? 'Esta foto não pôde ser enviada. Tente outra foto.' : 'Não foi possível guardar a foto. Ela ficou pronta para tentar novamente.')
      }
      retryPhoto.current = null
      notify('Foto enviada para o álbum do casal')
      await loadStatus().catch(() => setStatus((current) => current ? { ...current, saved: current.saved + 1, remaining: Math.max(0, current.remaining - 1) } : current))
    } catch (cause) {
      retryPhoto.current = cause.message === 'O álbum atingiu o limite de fotos escolhido pelo casal.' ? null : file
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  async function capturePhoto() {
    if (!cameraStream || !videoRef.current || busy || processing) return
    setError('')
    setProcessing(true)
    try {
      const video = videoRef.current
      const scale = Math.min(1, 1800 / Math.max(video.videoWidth, video.videoHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(video.videoWidth * scale)
      canvas.height = Math.round(video.videoHeight * scale)
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82))
      if (!blob) throw new Error('Não foi possível preparar esta foto. Tente outra vez.')
      stopCamera()
      await sendPhoto(new File([blob], 'momento.webp', { type: 'image/webp' }))
    } catch (cause) {
      setError(friendlyErrorMessage(cause, 'Não foi possível capturar esta foto.'))
    } finally {
      setProcessing(false)
    }
  }

  return <section className="role-card guest-camera-card" id="guest-camera"><div className="role-card-heading"><div><span className="eyebrow">UMA LEMBRANÇA PELOS SEUS OLHOS</span><h2>A câmera do casamento</h2></div><Camera size={20} /></div><p>Enquadre o momento e toque no botão. A foto é capturada e enviada direto para o álbum do casal, sem tela de revisão.</p>{events.length > 1 && <label>Evento<select value={eventId} onChange={(event) => setEventId(event.target.value)}>{events.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}<div className="guest-camera-album-counter" role="status"><strong>{status?.remaining ?? '—'} fotos restantes</strong><span>{status ? `${status.saved} de ${status.limit} fotos no álbum` : 'Carregando o limite compartilhado'}</span></div>{status && status.remaining < 1 ? <div className="guest-camera-album-full">O álbum já recebeu todas as {status.limit} fotos.</div> : status?.consented ? <div className="guest-camera-live">{cameraStream ? <><video ref={videoRef} autoPlay muted playsInline aria-label="Enquadramento ao vivo da câmera" /><div><button className="button-primary" type="button" onClick={capturePhoto} disabled={busy || processing}>{processing ? 'Capturando…' : busy ? 'Enviando…' : <><Camera size={17} /> Tirar foto</>}</button><button className="button-outline" type="button" onClick={stopCamera} disabled={busy || processing}>Fechar câmera</button></div></> : <button className="button-primary" type="button" onClick={startCamera} disabled={busy}><Camera size={17} /> Abrir câmera</button>}{retryPhoto.current && <button className="button-outline" type="button" disabled={busy} onClick={() => sendPhoto(retryPhoto.current)}>Tentar enviar a foto novamente</button>}</div> : <div className="guest-camera-consent-start"><p>Ao ativar a câmera, você autoriza o envio imediato das fotos tiradas para o álbum privado do casal, identificadas pelo seu convite. Não será possível revisar ou escolher cada foto antes do envio.</p><label className="guest-camera-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /> Entendi e autorizo o envio automático das fotos que eu tirar.</label><button className="button-primary" type="button" onClick={acceptConsent} disabled={busy || !consent || !status?.remaining}>{busy ? 'Ativando câmera…' : 'Ativar câmera'}</button></div>}{error && <p className="admin-form-error" role="alert">{error}</p>}</section>
}

function InvitationEventCard({ event, timezone, maxPartySize, onSubmit, initialOpen = false }) {
  const [status, setStatus] = useState(event.rsvp?.status || 'confirmed')
  const [dietaryNotes, setDietaryNotes] = useState(event.rsvp?.dietary_notes || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)

  async function submit(eventObject) {
    eventObject.preventDefault()
    if (!turnstileToken) {
      setError('Complete a validação antirobô antes de enviar.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit({ eventId: event.id, status, partySize: 1, dietaryNotes, turnstileToken })
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }

  return <details className="role-card invitation-event-card" open={initialOpen}><summary><span><small>{EVENT_TYPE_LABELS[event.event_type] || 'Evento'}</small><strong>{event.name}</strong>{event.starts_at && <em>{formatInviteEventDate(event.starts_at, 'pt-BR', timezone)}</em>}</span>{event.rsvp ? <b>{event.rsvp.status === 'declined' ? 'Não poderá comparecer' : 'Resposta registrada'}</b> : <b>Responder</b>}<ChevronDown size={17} /></summary><div className="invitation-event-content">{(event.venue_name || event.address) && <p className="invitation-event-venue"><MapPin size={16} /> <span>{event.venue_name}{event.address && <><br />{event.address}<br /><a href={eventMapUrl(event.address)} target="_blank" rel="noreferrer">Ver localização</a></>}</span></p>}<form className="invitation-rsvp-form" onSubmit={submit}><label>Você vai participar?<select value={status} onChange={(input) => setStatus(input.target.value)}><option value="confirmed">Sim, estarei lá</option><option value="declined">Não poderei ir</option></select></label><p className="invitation-rsvp-wide guest-rsvp-person-count">Esta resposta confirma você. Cada acompanhante deve ser solicitado e autorizado separadamente para receber seu próprio QR code. Vocês podem solicitar até {Math.max(0, maxPartySize - 1)} acompanhante(s), conforme o limite do convite.</p><label className="invitation-rsvp-wide">Restrição alimentar, se houver<input value={dietaryNotes} maxLength={1000} onChange={(input) => setDietaryNotes(input.target.value)} placeholder="Opcional" /></label><div className="invitation-rsvp-wide"><TurnstileChallenge action="rsvp" onToken={setTurnstileToken} resetKey={turnstileReset} /></div>{error && <p className="admin-form-error invitation-rsvp-wide" role="alert">{error}</p>}<button className="button-primary invitation-rsvp-wide" type="submit" disabled={busy || !TURNSTILE_SITE_KEY || !turnstileToken}>{busy ? 'Salvando…' : 'Confirmar presença'} <Check size={15} /></button></form></div></details>
}
function TurnstileChallenge({ onToken, resetKey, action = 'account' }) {
  const container = useRef(null)
  const widgetId = useRef(null)
  const onTokenRef = useRef(onToken)
  const [scriptError, setScriptError] = useState(false)

  useEffect(() => { onTokenRef.current = onToken }, [onToken])

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !container.current) return undefined
    let active = true
    loadTurnstileScript().then(() => {
      if (!active || !container.current || widgetId.current !== null) return
      widgetId.current = window.turnstile.render(container.current, {
        sitekey: TURNSTILE_SITE_KEY,
        action,
        callback: (token) => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current(''),
      })
    }).catch(() => {
      if (active) setScriptError(true)
    })
    return () => {
      active = false
      if (widgetId.current !== null && window.turnstile) window.turnstile.remove(widgetId.current)
      widgetId.current = null
    }
  }, [action])

  useEffect(() => {
    if (resetKey > 0 && widgetId.current !== null && window.turnstile) window.turnstile.reset(widgetId.current)
  }, [resetKey])

  return TURNSTILE_SITE_KEY
    ? <>{scriptError ? <p className="turnstile-unavailable">Não foi possível carregar a validação antirobô. Atualize a página e tente novamente.</p> : <div className="turnstile-challenge" ref={container} aria-label="Validação antirobô" />}</>
    : <p className="turnstile-unavailable">A validação antirobô ainda não foi configurada.</p>
}

function GodparentPortal({ notify }) {
  const [tasks, setTasks] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyTask, setBusyTask] = useState('')
  const token = window.location.hash.startsWith('#convite/') ? window.location.hash.slice(9) : ''

  async function loadTasks() {
    if (!token) {
      setError('Abra o link individual enviado pelos noivos para consultar suas orientações.')
      setLoading(false)
      return
    }
    const response = await fetch('/api/godparent/tasks', { headers: { Authorization: `Bearer ${token}` } })
    const result = await response.json()
    if (!response.ok) throw new Error('Este convite não possui acesso à área dos padrinhos.')
    setTasks(result.tasks)
    setError('')
    setLoading(false)
  }

  useEffect(() => { loadTasks().catch((cause) => { setError(friendlyErrorMessage(cause)); setLoading(false) }) }, [token])

  async function toggleTask(task) {
    setBusyTask(task.id)
    setError('')
    try {
      const response = await fetch(`/api/godparent/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ done: task.status !== 'done' }),
      })
      if (!response.ok) throw new Error('Não foi possível atualizar esta tarefa.')
      await loadTasks()
      notify('Sua tarefa foi atualizada')
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusyTask('')
    }
  }

  return <RoleFrame icon={Heart} eyebrow="ESPAÇO DOS PADRINHOS" title="Sua participação faz parte da história." description="Esta área individual mostra apenas tarefas atribuídas ao seu convite. A lista de convidados não está disponível neste perfil." className="godparent-portal" secure secureName="Área dos padrinhos" secureFooter="Acesso individual">
    {loading && <section className="role-card"><p>Carregando suas orientações…</p></section>}
    {error && !loading && <section className="role-card"><p>{error}</p></section>}
    {!loading && !error && <section className="role-card task-card"><div className="role-card-heading"><div><span className="eyebrow">SUAS ORIENTAÇÕES</span><h2>Combinados importantes</h2></div><span className="task-count">{tasks.filter((task) => task.status === 'done').length}/{tasks.length} concluídos</span></div>{tasks.length ? <div className="task-list">{tasks.map((task) => <button className={`task-row ${task.status === 'done' ? 'done' : ''}`} key={task.id} disabled={busyTask === task.id} onClick={() => toggleTask(task)}><span className="task-check"><Check size={14} /></span><span><strong>{task.title}</strong><small>{task.due_at ? new Date(task.due_at).toLocaleString('pt-BR') : 'Sem prazo definido'}{task.details ? ` · ${task.details}` : ''}</small></span><ChevronRight size={15} /></button>)}</div> : <p className="buffet-empty">Os noivos ainda não enviaram tarefas para você.</p>}<p className="godparent-privacy"><LockKeyhole size={14} /> Área individual. Nenhum dado ou lista de convidados é exibido.</p></section>}
  </RoleFrame>
}
const canRegisterEntries = (event) => event?.role === 'checkin_staff' && event.profession !== 'cerimonialista'

function EventStaffPanel({ notify }) {
  const [scanResult, setScanResult] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [stage, setStage] = useState('checking')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState('')
  const [guests, setGuests] = useState([])
  const [walkIns, setWalkIns] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [walkInName, setWalkInName] = useState('')
  const [walkInParty, setWalkInParty] = useState('1')
  const [walkInDietaryNotes, setWalkInDietaryNotes] = useState('')
  const [printMode, setPrintMode] = useState('')
  const [scannerOpen, setScannerOpen] = useState(false)
  const [offlineRoster, setOfflineRoster] = useState([])
  const [pendingCheckins, setPendingCheckins] = useState([])
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const refreshRosterRef = useRef(null)
  const currentEvent = events.find((event) => event.id === selectedEvent)
  const visibleGuests = guests.filter((guest) => guest.name.toLowerCase().includes(query.toLowerCase()))
  const summaryOnly = Boolean(currentEvent) && !canRegisterEntries(currentEvent)
  const checkinAllowed = canRegisterEntries(currentEvent)
  const printReport = (mode) => { setPrintMode(mode); window.setTimeout(() => { window.print(); setPrintMode('') }, 120) }

  async function loadEvents() {
    const response = await fetch('/api/staff/events')
    if (!response.ok) throw new Error('Não foi possível carregar os eventos atribuídos.')
    const result = await response.json()
    await storeOfflineEvents(result.events).catch(() => {})
    setEvents(result.events)
    if (!selectedEvent && result.events.length) setSelectedEvent(result.events[0].id)
    setStage('ready')
  }

  async function loadEventGuests(eventId) {
    if (!eventId) return
    try {
      const response = await fetch(`/api/staff/events/${eventId}/guests`)
      const result = await response.json()
      if (!response.ok) throw new Error('Lista do evento indisponível.')
      setGuests(result.guests)
      setWalkIns(result.walkIns)
      if (canRegisterEntries(events.find((event) => event.id === eventId))) {
        const rosterResponse = await fetch(`/api/staff/events/${eventId}/offline-roster`)
        if (!rosterResponse.ok) throw new Error('Nao foi possivel preparar a lista offline.')
        const roster = await rosterResponse.json()
        await storeOfflineRoster(eventId, roster.guests, roster.walkIns).catch(() => {})
        setOfflineRoster(roster.guests)
      }
    } catch (cause) {
      if (navigator.onLine && !(cause instanceof TypeError)) throw cause
      const cached = await readOfflineRoster(eventId).catch(() => null)
      if (!cached) throw new Error(cause.message || 'Lista offline indisponível. Conecte-se antes do evento para preparar este dispositivo.')
      const queued = await readOfflineCheckins(eventId)
      setOfflineRoster(cached.guests)
      setGuests(cached.guests.map((guest) => {
        const pending = queued.find((entry) => entry.guestId === guest.id)
        return pending ? { ...guest, checked_in_at: guest.checked_in_at || pending.createdAt, offline_pending: true } : guest
      }))
      const pendingWalkIns = queued.filter((entry) => entry.name).map((entry) => ({ id: entry.id, name: entry.name, party_size: entry.partySize, dietary_notes: entry.dietaryNotes, checked_in_at: entry.createdAt, offline_pending: true }))
      setWalkIns([...new Map([...(cached.walkIns || []), ...pendingWalkIns].map((entry) => [entry.id, entry])).values()])
      setIsOnline(false)
    }
    setPendingCheckins(await readOfflineCheckins(eventId).catch(() => []))
  }

  refreshRosterRef.current = loadEventGuests

  useEffect(() => {
    if (stage !== 'ready' || !selectedEvent) return undefined
    const timer = window.setInterval(() => {
      if (navigator.onLine && document.visibilityState === 'visible') refreshRosterRef.current?.(selectedEvent).catch(() => {})
    }, 15000)
    return () => window.clearInterval(timer)
  }, [stage, selectedEvent])

  async function queueOfflineCheckin(entry) {
    await storeOfflineCheckin({ ...entry, eventId: selectedEvent, createdAt: new Date().toISOString() })
    setPendingCheckins(await readOfflineCheckins(selectedEvent))
  }

  async function syncPendingCheckins(eventId = selectedEvent) {
    if (!eventId || !navigator.onLine) return
    const queued = await readOfflineCheckins(eventId)
    if (!queued.length) return
    const response = await fetch(`/api/staff/events/${eventId}/checkins/sync`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries: queued.slice(0, 100).map(({ id, guestId, name, partySize, dietaryNotes }) => ({ id, guestId, name, partySize, dietaryNotes })) }) })
    if (response.status === 401 || response.status === 403) {
      setStage('login')
      throw new Error('Entre novamente para sincronizar as entradas offline.')
    }
    if (!response.ok) throw new Error('Não foi possível sincronizar as entradas offline.')
    const result = await response.json()
    const completedIds = result.results.filter((item) => ['synced', 'already_checked_in'].includes(item.status)).map((item) => item.id)
    await removeOfflineCheckins(completedIds)
    setPendingCheckins(await readOfflineCheckins(eventId))
    if (result.results.some((item) => !['synced', 'already_checked_in'].includes(item.status))) setError('Algumas entradas offline precisam ser revisadas antes de sincronizar.')
    if (completedIds.length) {
      await loadEventGuests(eventId)
      notify(`${completedIds.length} entrada(s) offline sincronizada(s)`)
    }
  }

  async function logoutStaff() {
    if (!navigator.onLine) {
      localStorage.setItem('wedding-staff-locked', '1')
      setEvents([])
      setGuests([])
      setWalkIns([])
      setOfflineRoster([])
      setPendingCheckins([])
      setScannerOpen(false)
      setStage('login')
      setError('Tela bloqueada. As entradas pendentes serão sincronizadas quando a conexão voltar.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const queued = await readAllOfflineCheckins()
      if (queued.length) throw new Error('Sincronize as entradas pendentes antes de sair.')
      localStorage.setItem('wedding-staff-locked', '1')
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok && response.status !== 401) throw new Error('Não foi possível encerrar a sessão. Tente novamente.')
      await clearOfflineCheckinData()
      window.location.assign('/equipe')
    } catch (cause) {
      if (cause.message === 'offline_data_in_use') {
        setEvents([])
        setGuests([])
        setWalkIns([])
        setOfflineRoster([])
        setPendingCheckins([])
        setStage('login')
        setError('Sessão encerrada. Feche outras abas da equipe neste aparelho para apagar a lista offline.')
      } else if (localStorage.getItem('wedding-staff-locked') === '1') {
        setEvents([])
        setGuests([])
        setWalkIns([])
        setOfflineRoster([])
        setPendingCheckins([])
        setStage('login')
        setError(friendlyErrorMessage(cause))
      } else {
        setError(friendlyErrorMessage(cause))
      }
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    if (window.__APP_DEMO_MODE__ === true && new URLSearchParams(window.location.search).has('teste-local')) {
      loadEvents().catch((cause) => setError(friendlyErrorMessage(cause)))
      return
    }
    if (localStorage.getItem('wedding-staff-locked') === '1') {
      setStage('login')
      return
    }
    fetch('/api/auth/session').then(async (response) => {
      if (!response.ok) throw new Error('authentication_required')
      const session = await response.json()
      if (!session.mfaVerified) {
        setError('Entre novamente com o código do autenticador para validar sua sessão.')
        setStage('login')
        return null
      }
      return loadEvents()
    }).catch(async (cause) => {
      if (!(cause instanceof TypeError)) {
        setStage('login')
        return
      }
      const cached = await readOfflineEvents().catch(() => null)
      if (!cached || !cached.events.length) {
        setStage('login')
        return
      }
      setEvents(cached.events)
      setSelectedEvent((current) => current || cached.events[0].id)
      setIsOnline(false)
      setStage('ready')
    })
  }, [])

  useEffect(() => {
    if (stage === 'ready' && selectedEvent) loadEventGuests(selectedEvent).catch((cause) => setError(friendlyErrorMessage(cause)))
  }, [stage, selectedEvent])

  useEffect(() => {
    if (stage !== 'ready' || !selectedEvent || !isOnline) return undefined
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch('/api/staff/events')
        if (!response.ok) throw new Error('staff_access_revoked')
        const result = await response.json()
        setEvents(result.events)
        if (!result.events.some((event) => event.id === selectedEvent)) {
          setGuests([])
          setWalkIns([])
          setOfflineRoster([])
          setSelectedEvent(result.events[0]?.id || '')
          if (!result.events.length) setError('Seu acesso aos eventos foi revogado pelos noivos.')
          return
        }
        await refreshRosterRef.current?.(selectedEvent)
      } catch (cause) {
        setGuests([])
        setWalkIns([])
        setOfflineRoster([])
        if (cause.message === 'staff_access_revoked') setStage('login')
        setError(cause.message === 'staff_access_revoked' ? 'Seu acesso foi revogado. Entre em contato com os noivos.' : friendlyErrorMessage(cause))
      }
    }, 5000)
    return () => window.clearInterval(timer)
  }, [stage, selectedEvent, isOnline])

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true)
    }
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [selectedEvent])

  useEffect(() => {
    const lockFromAnotherTab = (event) => {
      if (event.key !== 'wedding-staff-locked' || event.newValue !== '1') return
      setEvents([])
      setGuests([])
      setWalkIns([])
      setOfflineRoster([])
      setPendingCheckins([])
      setScannerOpen(false)
      setStage('login')
      setError('O acesso foi bloqueado em outra aba deste aparelho.')
    }
    window.addEventListener('storage', lockFromAnotherTab)
    return () => window.removeEventListener('storage', lockFromAnotherTab)
  }, [])

  useEffect(() => {
    if (stage === 'ready' && selectedEvent && isOnline) syncPendingCheckins().catch((cause) => setError(friendlyErrorMessage(cause)))
  }, [stage, selectedEvent, isOnline])

  async function login(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, turnstileToken }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error === 'turnstile_verification_failed' ? 'Conclua novamente a verificação de segurança.' : result.error === 'turnstile_unavailable' ? 'A verificação de segurança ainda não foi configurada neste site.' : 'E-mail, senha ou código inválido.')
      localStorage.removeItem('wedding-staff-locked')
      await loadEvents()
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }

  async function addWalkIn(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const name = walkInName.trim()
    const partySize = Number(walkInParty)
    const dietaryNotes = walkInDietaryNotes.trim()
    try {
      if (!navigator.onLine) throw new TypeError('offline')
      const response = await fetch(`/api/staff/events/${selectedEvent}/checkins`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, partySize, dietaryNotes }) })
      if (!response.ok) throw new Error('Nao foi possivel registrar a entrada manual.')
      setWalkInName('')
      setWalkInParty('1')
      setWalkInDietaryNotes('')
      await loadEventGuests(selectedEvent)
      notify('Entrada de ultima hora registrada; buffet atualizado')
    } catch (cause) {
      if (!(cause instanceof TypeError)) {
        setError(friendlyErrorMessage(cause))
        setBusy(false)
        return
      }
      try {
        const entry = { id: crypto.randomUUID(), name, partySize, dietaryNotes }
        await queueOfflineCheckin(entry)
        setWalkIns((current) => [...current, { ...entry, dietary_notes: dietaryNotes, checked_in_at: new Date().toISOString(), offline_pending: true }])
        setWalkInName('')
        setWalkInParty('1')
        setWalkInDietaryNotes('')
        notify('Entrada salva neste dispositivo; sincronizara quando a conexao voltar')
      } catch {
        setError('Nao foi possivel guardar a entrada neste dispositivo.')
      }
    } finally {
      setBusy(false)
    }
  }

  async function checkIn(guestId) {
    setBusy(true)
    setError('')
    try {
      if (!navigator.onLine) throw new TypeError('offline')
      const response = await fetch(`/api/staff/events/${selectedEvent}/checkins`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ guestId }) })
      if (!response.ok) throw new Error(response.status === 409 ? 'Este convite ja teve a entrada registrada.' : 'Nao foi possivel registrar a entrada.')
      await loadEventGuests(selectedEvent)
      setScanResult(scanApproved(guests.find((item) => item.id === guestId)?.name || ''))
    } catch (cause) {
      if (!(cause instanceof TypeError)) {
        setError(friendlyErrorMessage(cause))
        setBusy(false)
        return
      }
      try {
        const guest = guests.find((item) => item.id === guestId)
        if (guest?.rsvp_status === 'declined') throw new Error('Este convite foi recusado para este evento.')
        if (!guest || guest.checked_in_at) throw new Error('Este convite ja aparece como registrado neste dispositivo.')
        await queueOfflineCheckin({ id: crypto.randomUUID(), guestId })
        setGuests((current) => current.map((item) => item.id === guestId ? { ...item, checked_in_at: new Date().toISOString(), offline_pending: true } : item))
        setScanResult(scanApproved(guest.name, { offline: true }))
      } catch (offlineError) {
        setError(friendlyErrorMessage(offlineError, 'Nao foi possivel guardar a entrada offline.'))
      }
    } finally {
      setBusy(false)
    }
  }

  const closeScanResult = () => setScanResult(null)
  const readNextInvitation = () => { setScanResult(null); setError(''); setScannerOpen(true) }

  async function queueScannedInvitation(token) {
    const tokenHash = await hashInvitationToken(token)
    const guest = offlineRoster.find((item) => item.access_token_hash === tokenHash)
    if (!guest) {
      setScanResult(scanOutcome('invitation_not_found'))
      return
    }
    if (guest.rsvp_status === 'declined') {
      setScanResult(scanOutcome('invitation_declined', { name: guest.name }))
      return
    }
    const previous = guests.find((item) => item.id === guest.id && item.checked_in_at)
    if (guest.checked_in_at || previous) {
      setScanResult(scanOutcome('already_checked_in', { name: guest.name, checkedInAt: previous?.checked_in_at || guest.checked_in_at }))
      return
    }
    await queueOfflineCheckin({ id: crypto.randomUUID(), guestId: guest.id })
    setGuests((current) => current.map((item) => item.id === guest.id ? { ...item, checked_in_at: new Date().toISOString(), offline_pending: true } : item))
    setScanResult(scanApproved(guest.name, { people: guest.party_size, offline: true }))
  }

  async function scanInvitation(value) {
    setScannerOpen(false)
    setScanResult(null)
    setBusy(true)
    setScanning(true)
    setError('')
    try {
      let token = value
      try {
        const scannedUrl = new URL(value)
        token = scannedUrl.hash.match(/^#convite\/([A-Za-z0-9_-]{40,60})$/)?.[1] || ''
      } catch {
        token = value.match(/^([A-Za-z0-9_-]{40,60})$/)?.[1] || ''
      }
      if (!token) {
        setScanResult(scanOutcome('invalid_invitation'))
        return
      }
      if (!navigator.onLine) {
        await queueScannedInvitation(token)
        return
      }
      try {
        const response = await fetch(`/api/staff/events/${selectedEvent}/scan`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
        const result = await response.json()
        if (!response.ok) {
          setScanResult(scanOutcome(result.error, { name: result.guest?.name, checkedInAt: result.checkedInAt }))
          return
        }
        setScanResult(scanApproved(result.guest.name, { people: result.guest.partySize }))
        await loadEventGuests(selectedEvent).catch(() => {})
      } catch (cause) {
        if (!(cause instanceof TypeError)) throw cause
        await queueScannedInvitation(token)
      }
    } catch (cause) {
      setError(friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
      setScanning(false)
    }
  }
  if (stage !== 'ready') return <RoleFrame icon={ListChecks} eyebrow="EQUIPE DO EVENTO" title="Acesso ao evento." description="Entre com o e-mail e a senha da conta atribuída pelos noivos." secure>
    <form className="role-card admin-login-form" onSubmit={login}><label>E-mail<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Senha<PasswordInput autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><a className="forgot-password-link" href="/recuperar-senha">Não lembro a senha</a><TurnstileChallenge onToken={setTurnstileToken} resetKey={turnstileReset} />{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary" disabled={busy || stage === 'checking' || !TURNSTILE_SITE_KEY || !turnstileToken} type="submit">Entrar <LockKeyhole size={15} /></button></form>
  </RoleFrame>

  const eventDate = currentEvent?.starts_at ? new Date(currentEvent.starts_at).toLocaleString('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }) : 'Data não definida'
  return <RoleFrame icon={ListChecks} eyebrow="EQUIPE DO EVENTO" title={summaryOnly ? 'Resumo do evento.' : 'Controle de entrada.'} description={summaryOnly ? 'Dias que faltam, confirmações, chegadas e a planilha final.' : 'A lista mostra somente presenças confirmadas e autorizadas para os eventos selecionados.'} className={`staff-checkin-portal staff-print-${printMode}`} secure headerAction={<button className="button-outline" disabled={busy} onClick={logoutStaff} title={!isOnline ? 'Bloqueia esta tela e preserva as entradas offline pendentes' : ''}>{isOnline ? 'Sair' : 'Bloquear aparelho'}</button>}>
    {events.length > 1 && <label className="staff-event-select">Evento<select value={selectedEvent} onChange={(event) => setSelectedEvent(event.target.value)}>{events.map((event) => <option key={event.id} value={event.id}>{event.name} · {event.starts_at ? new Date(event.starts_at).toLocaleDateString('pt-BR') : 'sem data'}</option>)}</select></label>}
    {error && <p className="admin-form-error" role="alert">{error}</p>}
    {checkinAllowed && <div className="staff-offline-status" role="status"><span className={isOnline ? 'staff-online' : 'staff-offline'}>{isOnline ? 'Conexão ativa' : 'Modo offline'}</span><span>{pendingCheckins.length} {pendingCheckins.length === 1 ? 'entrada aguardando sincronização' : 'entradas aguardando sincronização'}</span>{offlineRoster.length > 0 && <span>Lista temporária preparada neste dispositivo</span>}{isOnline && pendingCheckins.length > 0 && <button className="button-outline" disabled={busy} onClick={() => syncPendingCheckins().catch((cause) => setError(friendlyErrorMessage(cause)))}>Sincronizar agora</button>}</div>}
    {!events.length && <p className="buffet-empty">Nenhum evento foi atribuído a esta conta.</p>}
    {summaryOnly && <CeremonySummary event={currentEvent} guests={guests} walkIns={walkIns} />}
    {checkinAllowed && <>
      <AttendanceTiles confirmed={guests.length} arrived={guests.filter((guest) => guest.checked_in_at).length} extras={walkIns.reduce((total, guest) => total + guest.party_size, 0)} />
      {checkinAllowed && <section className="role-card staff-scanner-card"><div className="role-card-heading"><div><span className="eyebrow">LEITOR DO EVENTO</span><h2>Entrada por QR code</h2></div><QrCode size={20} /></div>{scannerOpen ? <QrCamera onDecode={scanInvitation} onError={(message) => { setError(message); setScannerOpen(false) }} /> : <button className="button-primary" disabled={busy} onClick={() => { setError(''); setScannerOpen(true) }}><Camera size={16} /> Escanear QR Code</button>}<p>Ao ler, a entrada é registrada na hora e aparece uma tela grande com o resultado: verde libera, amarelo já entrou, vermelho não libera.</p></section>}
      {checkinAllowed && <ScanResult result={scanResult} checking={scanning} onNext={readNextInvitation} onClose={closeScanResult} />}
      <section className="role-card staff-list-card print-list"><div className="role-card-heading"><div><span className="eyebrow">{eventDate}</span><h2>{currentEvent.name}</h2></div><button className="button-outline print-button" onClick={() => printReport('list')}><Printer size={15} /> Exportar lista em PDF</button></div><div className="staff-roster-search"><label htmlFor="staff-guest-search">Buscar convidado</label><div className="search-field"><Search size={18} /><input id="staff-guest-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Digite o nome" /></div></div><div className="staff-guest-list">{(printMode === 'list' ? guests : visibleGuests).map((guest) => <div className="staff-guest-row" key={guest.id}><div className="staff-guest-copy"><strong>{guest.name}</strong>{checkinAllowed && <small>{guest.checked_in_at ? `Entrou em ${checkinMoment(guest.checked_in_at)}` : 'Presença confirmada'}</small>}</div>{checkinAllowed && (guest.checked_in_at ? <span className="status-pill confirmed"><i /> Entrou</span> : <><span className="status-pill waiting"><i /> Aguardando</span><button className="checkin-toggle" disabled={busy} onClick={() => checkIn(guest.id)}>Registrar entrada</button></>)}</div>)}{!visibleGuests.length && query && <p className="buffet-empty">Nenhum convidado encontrado com esse nome.</p>}{!guests.length && <p className="buffet-empty">Nenhuma presença confirmada para este evento.</p>}</div>{checkinAllowed && walkIns.map((guest) => <div className="staff-guest-row walkin-entry" key={guest.id}><div className="staff-guest-copy"><strong>{guest.name} <span>Entrada manual</span></strong><small>{guest.checked_in_at ? checkinMoment(guest.checked_in_at) : 'Agora'}</small></div><span className="status-pill confirmed"><i /> Entrou</span></div>)}</section>
      {checkinAllowed && <section className="role-card walkin-staff-card"><div><span className="eyebrow">CHEGADA SEM QR CODE</span><h2>Adicionar convidado de última hora</h2><p>O total de pessoas é atualizado para o buffet.</p></div><form className="walkin-form staff-walkin-form" onSubmit={addWalkIn}><label>Nome<input value={walkInName} onChange={(event) => setWalkInName(event.target.value)} maxLength="160" required placeholder="Nome completo" /></label><label>Pessoas<input type="number" min="1" max="20" value={walkInParty} onChange={(event) => setWalkInParty(event.target.value)} required /></label><label>Restrição alimentar<input value={walkInDietaryNotes} onChange={(event) => setWalkInDietaryNotes(event.target.value)} maxLength="1000" placeholder="Opcional" /></label><button className="button-primary" type="submit" disabled={busy}>Adicionar <Check size={15} /></button></form></section>}
    </>}
  </RoleFrame>
}

function QrCamera({ onDecode, onError }) {
  const videoRef = useRef(null)
  const callbacksRef = useRef({ onDecode, onError })
  callbacksRef.current = { onDecode, onError }

  useEffect(() => {
    let active = true
    let controls
    import('@zxing/browser').then(({ BrowserQRCodeReader }) => {
      if (!active) return null
      return new BrowserQRCodeReader().decodeFromVideoDevice(undefined, videoRef.current, (result) => {
        if (!result || !active) return
        active = false
        controls?.stop()
        callbacksRef.current.onDecode(result.getText())
      })
    }).then((nextControls) => {
      if (!nextControls) return
      controls = nextControls
      if (!active) controls.stop()
    }).catch(() => {
      if (active) callbacksRef.current.onError('Não foi possível acessar a câmera. Verifique a permissão do navegador e tente novamente.')
    })
    return () => {
      active = false
      controls?.stop()
    }
  }, [])

  return <div className="staff-camera-view"><video ref={videoRef} muted playsInline /><button className="button-outline" onClick={onError.bind(null, 'Leitura cancelada.')}>Cancelar leitura</button></div>
}
function superadminAccessMessage(code) {
  return ({
    cloudflare_access_unconfigured: 'Configure ACCESS_TEAM_DOMAIN e ACCESS_APPLICATION_AUD nas variáveis do Cloudflare Pages.',
    cloudflare_access_required: 'O Cloudflare Access não validou sua identidade. Confira a regra Allow, o Team domain e o AUD da aplicação antes de tentar novamente.',
    superadmin_email_unconfigured: 'Configure SUPERADMIN_EMAIL nas variáveis do Cloudflare Pages.',
    turnstile_unavailable: 'Configure a chave do Turnstile e o secret TURNSTILE_SECRET_KEY no Cloudflare Pages.',
    turnstile_verification_failed: 'Conclua novamente a verificação de segurança.',
  })[code] || null
}

async function readSuperadminResponse(response) {
  try {
    return await response.json()
  } catch {
    if (response.status === 403 || response.redirected || response.url.includes('.cloudflareaccess.com')) {
      throw new Error('cloudflare_access_required')
    }
    throw new Error('superadmin_response_unavailable')
  }
}

function SuperAdminPanel({ notify, promptAction }) {
  const [stage, setStage] = useState('checking')
  const [account, setAccount] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [bootstrapConfirmation, setBootstrapConfirmation] = useState('')
  const [code, setCode] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const [enrollment, setEnrollment] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch('/api/auth/session').then(async (response) => {
      if (!response.ok) throw new Error('authentication_required')
      return response.json()
    }).then((result) => {
      if (!result.isSuperadmin) throw new Error('superadmin_access_required')
      setAccount(result.account)
      setStage(result.mfaVerified ? 'ready' : result.mfaEnabled ? 'login' : 'setup')
    }).catch(() => fetch('/api/superadmin/bootstrap/status').then(async (response) => {
      const result = await readSuperadminResponse(response)
      if (!response.ok) throw new Error(result.error || 'bootstrap_unavailable')
      return result
    }).then((result) => {
      if (result.available) {
        setEmail(result.email)
        setStage('bootstrap')
      } else {
        setStage('login')
      }
    }).catch((cause) => {
      setError(superadminAccessMessage(cause.message) || '')
      setStage('login')
    }))
  }, [])

  useEffect(() => {
    if (stage !== 'setup' || enrollment || !account) return
    fetch('/api/superadmin/mfa/enroll', { method: 'POST' }).then(async (response) => {
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'mfa_setup_unavailable')
      setEnrollment(result)
    }).catch((cause) => setError(superadminAccessMessage(cause.message) || 'Não foi possível iniciar o cadastro do autenticador.'))
  }, [stage, enrollment, account])

  async function login(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, code, turnstileToken }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'invalid_credentials')
      if (!result.account.isSuperadmin) throw new Error('superadmin_access_required')
      setAccount(result.account)
      setStage(result.mfaSetupRequired ? 'setup' : 'ready')
    } catch (cause) {
      setError(superadminAccessMessage(cause.message) || (cause.message === 'too_many_attempts' ? 'Muitas tentativas. Aguarde antes de tentar novamente.' : cause.message === 'mfa_unavailable' ? 'O MFA está indisponível no servidor.' : 'E-mail, senha ou código de autenticação inválido.'))
    } finally {
      setTurnstileToken('')
      setTurnstileReset((current) => current + 1)
      setBusy(false)
    }
  }

  async function bootstrap(event) {
    event.preventDefault()
    if (password !== bootstrapConfirmation) {
      setError('As senhas não coincidem.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/superadmin/bootstrap', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
      const result = await readSuperadminResponse(response)
      if (!response.ok) throw new Error(superadminAccessMessage(result.error) || (result.error === 'superadmin_already_configured' ? 'A conta inicial já foi configurada. Entre com seu e-mail e senha.' : result.error === 'superadmin_account_exists' ? 'Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.' : result.error === 'superadmin_bootstrap_failed' ? 'O servidor não concluiu a configuração. O erro foi registrado para diagnóstico; tente novamente mais tarde.' : result.error === 'superadmin_email_unconfigured' ? 'Configure SUPERADMIN_EMAIL no Cloudflare Pages.' : 'A senha precisa ter pelo menos 14 caracteres.'))
      setAccount(result.account)
      setPassword('')
      setBootstrapConfirmation('')
      setStage('setup')
    } catch (cause) {
      setError(superadminAccessMessage(cause.message) || friendlyErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  async function confirmMfa(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/superadmin/mfa/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'invalid_mfa_code')
      setStage('ready')
      setCode('')
    } catch (cause) {
      setError(superadminAccessMessage(cause.message) || 'Código inválido. Confira o horário do celular e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  if (stage === 'checking') return <SuperAdminAccessFrame title="Verificando sua sessão." description="A autorização é conferida no servidor antes de carregar os dados."><p>Carregando sessão segura…</p></SuperAdminAccessFrame>
  if (stage === 'bootstrap') return <SuperAdminAccessFrame title="Configure o primeiro superadmin." description="Esta criação só fica disponível uma vez e requer sua identidade validada pelo Cloudflare Access. Depois, será obrigatório cadastrar o segundo fator.">
    <form className="role-card admin-login-form" onSubmit={bootstrap}><label>E-mail autorizado<input type="email" value={email} readOnly /></label><label>Crie uma senha forte<PasswordInput autoComplete="new-password" minLength="14" maxLength="1024" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><label>Confirme a senha<PasswordInput autoComplete="new-password" minLength="14" maxLength="1024" value={bootstrapConfirmation} onChange={(event) => setBootstrapConfirmation(event.target.value)} required /></label>{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary" disabled={busy} type="submit">{busy ? 'Criando conta segura…' : 'Criar e configurar MFA'} <Shield size={15} /></button></form>
  </SuperAdminAccessFrame>
  if (stage === 'login') return <SuperAdminAccessFrame title="Acesso administrativo." description="Entre com sua conta. Cloudflare Access e a autenticação do produto são verificados separadamente.">
    <form className="role-card admin-login-form" onSubmit={login}><label>E-mail<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Senha<PasswordInput autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><label>Código do autenticador<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" value={code} onChange={(event) => setCode(event.target.value)} placeholder="6 dígitos, se já configurado" /></label><TurnstileChallenge onToken={setTurnstileToken} resetKey={turnstileReset} />{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary" disabled={busy || !TURNSTILE_SITE_KEY || !turnstileToken} type="submit">{busy ? 'Verificando…' : 'Entrar'} <LockKeyhole size={15} /></button><a className="text-link reset-admin-link" href="/recuperar-senha">Esqueci minha senha</a></form>
  </SuperAdminAccessFrame>
  if (stage === 'setup') return <SuperAdminAccessFrame title="Configure seu autenticador." description="Escaneie o QR code com seu aplicativo autenticador e confirme o código de seis dígitos.">
    <form className="role-card admin-login-form" onSubmit={confirmMfa}>{enrollment ? <><TotpSetupQr enrollment={enrollment} /><label>Código de confirmação<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" value={code} onChange={(event) => setCode(event.target.value)} required /></label></> : <p className="admin-mfa-instructions">Preparando o cadastro seguro do autenticador…</p>}{error && <p className="admin-form-error" role="alert">{error}</p>}<button className="button-primary" disabled={busy || !enrollment} type="submit">Ativar segundo fator <Shield size={15} /></button></form>
  </SuperAdminAccessFrame>
  return <SuperAdminWorkspace notify={notify} promptAction={promptAction} account={account} onLogout={async () => { await fetch('/api/auth/logout', { method: 'POST' }); setStage('login') }} />
}

function SuperAdminAccessFrame({ title, description, children, eyebrow = 'CONTROLE DA PLATAFORMA', brand = 'Administração da plataforma', couple = false }) {
  if (couple) return <div className="role-page signup-v2"><header className="role-header"><a className="role-brand" href="/" aria-label={PRODUCT_NAME}><BrandMark /><strong>{PRODUCT_NAME} | {brand}</strong></a><span className="role-preview"><LockKeyhole size={13} /> ÁREA PROTEGIDA</span></header><main className="role-main"><div className="su-layout">
    <aside className="su-aside" aria-label="Exemplo de convite"><img className="su-photo" src="/images/fotos/hero-casal.webp" alt="Noivos sorrindo juntos em um jardim durante o casamento" width="880" height="1173" fetchPriority="high" decoding="async" /><span className="su-photo-credit">Fotos: <a href="https://www.pexels.com/pt-br/foto/cerimonia-de-casamento-elegante-ao-ar-livre-com-um-casal-feliz-40144234/" target="_blank" rel="noreferrer">Albino Sambo</a> · <a href="https://www.pexels.com/photo/bride-and-groom-kissing-passionately-7119190/" target="_blank" rel="noreferrer">Pavel Danilyuk</a> · <a href="https://www.pexels.com/pt-br/" target="_blank" rel="noreferrer">Pexels</a></span><div className="su-strip-text" aria-hidden="true"><strong>Lívia &amp; Caio</strong><span>Exemplo de convite</span></div><div className="su-phone"><InvitePhone scale={0.72} photoSrc="/images/fotos/convite-casal.webp" /></div></aside>
    <div className="su-main"><h1 className="su-title">{title}</h1><p className="su-support">{description}</p>{children}</div>
  </div></main><footer className="role-footer"><span>{brand}</span></footer></div>
  return <div className="role-page"><header className="role-header"><a className="role-brand" href="/" aria-label={PRODUCT_NAME}><BrandMark /><strong>{PRODUCT_NAME} | {brand}</strong></a><span className="role-preview"><LockKeyhole size={13} /> ÁREA PROTEGIDA</span></header><main className="role-main admin-auth-main"><div className="role-intro"><span className="role-icon"><Shield size={19} /></span><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{children}</main><footer className="role-footer"><span>{brand}</span></footer></div>
}

function SuperAdminWorkspace({ notify, promptAction, account, onLogout }) {
  const [adminSection, setAdminSection] = useState('overview')
  const [data, setData] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [weddings, setWeddings] = useState([])
  const [accountsPage, setAccountsPage] = useState(1)
  const [weddingsPage, setWeddingsPage] = useState(1)
  const [auditPage, setAuditPage] = useState(1)
  const [accountsHasMore, setAccountsHasMore] = useState(false)
  const [weddingsHasMore, setWeddingsHasMore] = useState(false)
  const [auditHasMore, setAuditHasMore] = useState(false)
  const [purgeTarget, setPurgeTarget] = useState(null)
  const [confirmation, setConfirmation] = useState('')
  const [coupleEmail, setCoupleEmail] = useState('')
  const [partnerOneName, setPartnerOneName] = useState('')
  const [partnerTwoName, setPartnerTwoName] = useState('')
  const [weddingSlug, setWeddingSlug] = useState('')
  const [weddingDate, setWeddingDate] = useState('')
  const [coupleInvitation, setCoupleInvitation] = useState(null)
  const [emailTestState, setEmailTestState] = useState('')
  const [mercadoPagoConnection, setMercadoPagoConnection] = useState(null)
  const [mercadoPagoPaymentId, setMercadoPagoPaymentId] = useState('')
  const [mercadoPagoPayment, setMercadoPagoPayment] = useState(null)
  const [mercadoPagoCheckoutUrl, setMercadoPagoCheckoutUrl] = useState('')
  const [mercadoPagoState, setMercadoPagoState] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function request(path, options = {}) {
    const response = await fetch(path, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } })
    const result = response.status === 204 ? null : await readSuperadminResponse(response)
    if (!response.ok) throw new Error(result?.error || 'request_failed')
    return result
  }

  async function refresh() {
    const [overview, accountRows, weddingRows] = await Promise.all([
      request(`/api/superadmin/overview?auditPage=${auditPage}`),
      request(`/api/superadmin/accounts?page=${accountsPage}`),
      request(`/api/superadmin/weddings?page=${weddingsPage}`),
    ])
    setData(overview)
    setAuditHasMore(overview.auditHasMore)
    setAccounts(accountRows.accounts)
    setWeddings(weddingRows.weddings)
    setAccountsHasMore(accountRows.hasMore)
    setWeddingsHasMore(weddingRows.hasMore)
  }

  useEffect(() => {
    refresh().catch((cause) => setError(superadminAccessMessage(cause.message) || (cause.message === 'superadmin_access_required' ? 'A conta não tem permissão de superadmin.' : 'Não foi possível carregar os dados do D1.')))
  }, [accountsPage, weddingsPage, auditPage])

  async function changeAccountStatus(item) {
    setError('')
    try {
      await request(`/api/superadmin/accounts/${item.id}/status`, { method: 'POST', body: JSON.stringify({ status: item.status === 'active' ? 'suspended' : 'active' }) })
      await refresh()
      notify('Status da conta atualizado no D1')
    } catch {
      setError('Não foi possível atualizar esta conta.')
    }
  }

  async function changeWeddingStatus(item) {
    setError('')
    try {
      await request(`/api/superadmin/weddings/${item.id}/status`, { method: 'POST', body: JSON.stringify({ status: item.status === 'active' ? 'suspended' : 'active' }) })
      await refresh()
      notify('Status do casamento atualizado no D1')
    } catch {
      setError('Não foi possível atualizar este casamento.')
    }
  }

  function createWeddingSlug(firstName, secondName) {
    return `${firstName}-${secondName}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30).replace(/-$/g, '')
  }

  async function inviteCouple(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setCoupleInvitation(null)
    try {
      const result = await request('/api/superadmin/wedding-invitations', { method: 'POST', body: JSON.stringify({
        email: coupleEmail,
        partnerOneName,
        partnerTwoName,
        slug: weddingSlug,
        eventDate: weddingDate || null,
      }) })
      setCoupleInvitation(result)
      setCoupleEmail('')
      setPartnerOneName('')
      setPartnerTwoName('')
      setWeddingSlug('')
      setWeddingDate('')
      await refresh()
      notify('Casamento criado como rascunho; convite pronto para enviar.')
    } catch (cause) {
      setError(cause.message === 'wedding_slug_unavailable' ? 'Este slug já está sendo usado. Escolha outro endereço curto.' : cause.message === 'account_not_ready' ? 'Esta conta ainda não está ativa ou não pode receber este tipo de convite.' : 'Não foi possível criar o casamento. Confira o e-mail, os nomes e o slug.')
    } finally {
      setBusy(false)
    }
  }

  async function copyCoupleInvitation() {
    try {
      await navigator.clipboard.writeText(coupleInvitation.invitationUrl)
      notify('Link do convite copiado')
    } catch {
      notify('Selecione e copie o link do convite')
    }
  }

  async function sendEmailTest() {
    setBusy(true)
    setEmailTestState('')
    setError('')
    try {
      const result = await requestWithRecentMfa(request, '/api/superadmin/email-test', {
        method: 'POST',
        body: JSON.stringify({ confirmation: 'send-test-email' }),
      }, promptAction)
      setEmailTestState(`E-mail de teste enviado para ${result.to}.`)
      notify('E-mail de teste enviado pelo Resend')
    } catch (cause) {
      setEmailTestState(cause.message === 'email_service_unconfigured'
        ? 'O Resend ainda não está ativo na versão publicada. Publique a versão que usa as configurações do Resend.'
        : cause.message === 'email_test_failed'
          ? 'O Resend recusou o envio. Confira o domínio remetente e a chave da API.'
          : cause.message === 'email_test_rate_limited'
            ? 'Já foi enviado um teste nesta hora. Confira sua caixa de entrada e o spam.'
            : cause.message === 'mfa_reauthentication_cancelled' || cause.message === 'invalid_mfa_code'
              ? 'Confirme novamente o código do autenticador para enviar o teste.'
              : 'Não foi possível enviar o e-mail de teste.')
    } finally {
      setBusy(false)
    }
  }

  async function checkMercadoPagoConnection() {
    setBusy(true)
    setMercadoPagoState('')
    setError('')
    try {
      const result = await request('/api/superadmin/mercadopago/test/connection')
      setMercadoPagoConnection(result)
      setMercadoPagoState(`Conexão de teste ativa. Conta Mercado Pago: ${result.accountId}.`)
    } catch {
      setMercadoPagoConnection(null)
      setMercadoPagoState('Não foi possível validar a conexão. Confira se a credencial de teste está cadastrada no Worker.')
    } finally {
      setBusy(false)
    }
  }

  async function createMercadoPagoTestCheckout() {
    const checkoutWindow = window.open('', '_blank')
    if (checkoutWindow) checkoutWindow.opener = null
    setBusy(true)
    setMercadoPagoState('')
    setMercadoPagoCheckoutUrl('')
    setError('')
    try {
      const result = await request('/api/superadmin/mercadopago/test/preferences', {
        method: 'POST',
        body: JSON.stringify({ confirmation: 'create-test-checkout' }),
      })
      if (checkoutWindow) checkoutWindow.location.href = result.checkoutUrl
      else setMercadoPagoCheckoutUrl(result.checkoutUrl)
      setMercadoPagoState(`Checkout sandbox criado no valor de R$ ${(result.amountCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}. O pagamento é de teste e não libera acesso automaticamente.`)
    } catch {
      checkoutWindow?.close()
      setMercadoPagoState('Não foi possível criar o checkout de teste. Confira a conexão e o modo de teste do Worker.')
    } finally {
      setBusy(false)
    }
  }

  async function lookupMercadoPagoPayment(event) {
    event.preventDefault()
    setBusy(true)
    setMercadoPagoPayment(null)
    setMercadoPagoState('')
    try {
      const result = await request(`/api/superadmin/mercadopago/test/payments/${encodeURIComponent(mercadoPagoPaymentId.trim())}`)
      setMercadoPagoPayment(result)
      setMercadoPagoState('Pagamento consultado no ambiente de teste.')
    } catch {
      setMercadoPagoState('Não foi possível consultar. Confira o ID do pagamento e use somente IDs de teste.')
    } finally {
      setBusy(false)
    }
  }

  async function anonymizeWedding() {
    if (!purgeTarget || confirmation !== `ANONIMIZAR ${purgeTarget.id}`) return
    setBusy(true)
    setError('')
    try {
      await requestWithRecentMfa(request, `/api/superadmin/weddings/${purgeTarget.id}/anonymize`, { method: 'POST', body: JSON.stringify({ confirmation }) }, promptAction)
      setPurgeTarget(null)
      setConfirmation('')
      await refresh()
      notify('Dados pessoais anonimizados; auditoria preservada')
    } catch (cause) {
      setError(cause.message === 'invalid_mfa_code' ? 'O c\u00f3digo do autenticador n\u00e3o foi aceito.' : cause.message === 'mfa_reauthentication_cancelled' ? 'A confirmação do autenticador foi cancelada.' : cause.message === 'recent_mfa_required' ? 'Confirme novamente o segundo fator antes de continuar.' : 'N\u00e3o foi poss\u00edvel anonimizar os dados.')
    } finally {
      setBusy(false)
    }
  }

  if (!data) return <RoleFrame icon={Shield} eyebrow="CONTROLE DA PLATAFORMA" title="Visão global protegida." description={error || 'Carregando dados do D1…'}>{error && <p className="admin-form-error" role="alert">{error}</p>}</RoleFrame>
  return <div className="role-page"><header className="role-header"><a className="role-brand" href="/" aria-label={PRODUCT_NAME}><BrandMark /><strong>{PRODUCT_NAME} | Administração da plataforma</strong></a><span className="role-preview">Acesso: {account?.email}</span><button className="button-outline" onClick={onLogout}>Sair</button></header><main className="role-main"><div className="role-intro"><span className="role-icon"><Shield size={19} /></span><span className="eyebrow">CONTROLE DA PLATAFORMA</span><h1>Visão global, com trilha de auditoria.</h1><p>Os dados e alterações deste painel são consultados e gravados no D1 após validação de papel no servidor.</p></div>
    {error && <p className="admin-form-error" role="alert">{error}</p>}
    <div className="role-stat-grid"><div className="role-stat"><span>Casamentos ativos</span><strong>{data.weddings.active || 0}</strong></div><div className="role-stat"><span>Contas ativas</span><strong>{data.accounts.active || 0}</strong></div><div className="role-stat"><span>Convidados registrados</span><strong>{data.guests.total || 0}</strong></div></div>
     <nav className="superadmin-tabs" aria-label="Seções do superadmin" role="tablist">{[{ id: 'overview', label: 'Visão geral', icon: House }, { id: 'weddings', label: 'Casamentos', icon: Heart }, { id: 'accounts', label: 'Contas', icon: Users }, { id: 'payments', label: 'Pagamentos de teste', icon: Wallet }, { id: 'audit', label: 'Auditoria', icon: LockKeyhole }].map((item) => <button key={item.id} id={`superadmin-tab-${item.id}`} type="button" role="tab" aria-selected={adminSection === item.id} aria-controls={`superadmin-panel-${item.id}`} className={adminSection === item.id ? 'active' : ''} onClick={() => setAdminSection(item.id)}><item.icon size={15} /> {item.label}</button>)}</nav>
     {adminSection === 'overview' && <div className="superadmin-section" id="superadmin-panel-overview" role="tabpanel" aria-labelledby="superadmin-tab-overview"><section className="role-card superadmin-card email-test-card"><div className="role-card-heading"><div><span className="eyebrow">CONFIGURAÇÃO DE E-MAIL</span><h2>Testar envio pelo Resend</h2></div><Mail size={19} /></div><p>Envia uma única mensagem para a conta superadmin ({account?.email}). O teste exige autenticação recente e fica limitado a um envio por hora.</p><button className="button-primary" type="button" onClick={sendEmailTest} disabled={busy}><Mail size={15} /> {busy ? 'Enviando teste…' : 'Enviar e-mail de teste'}</button>{emailTestState && <p className="email-test-state" role="status">{emailTestState}</p>}</section></div>}
     {adminSection === 'weddings' && <div className="superadmin-section" id="superadmin-panel-weddings" role="tabpanel" aria-labelledby="superadmin-tab-weddings">
    <section className="role-card superadmin-card"><div className="role-card-heading"><div><span className="eyebrow">NOVO CASAMENTO</span><h2>Criar espaço dos noivos</h2></div><Users size={19} /></div><p className="team-access-note">O casamento começa como rascunho. O slug fica reservado no D1 e não depende do domínio da plataforma. O link pode ser enviado manualmente até o serviço de e-mail ser escolhido.</p><form className="superadmin-wedding-form" onSubmit={inviteCouple}><label>E-mail dos noivos<input type="email" value={coupleEmail} onChange={(event) => setCoupleEmail(event.target.value)} maxLength="254" required /></label><label>Nome do primeiro noivo(a)<input value={partnerOneName} onChange={(event) => { const next = event.target.value; setPartnerOneName(next); setWeddingSlug(createWeddingSlug(next, partnerTwoName)) }} maxLength="100" required /></label><label>Nome do segundo noivo(a)<input value={partnerTwoName} onChange={(event) => { const next = event.target.value; setPartnerTwoName(next); setWeddingSlug(createWeddingSlug(partnerOneName, next)) }} maxLength="100" required /></label><label>Slug reservado<input value={weddingSlug} onChange={(event) => setWeddingSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30))} minLength="3" maxLength="30" pattern="[a-z0-9][a-z0-9-]{1,28}[a-z0-9]" required /></label><label>Data do casamento<input type="date" value={weddingDate} onChange={(event) => setWeddingDate(event.target.value)} /></label><button className="button-primary" type="submit" disabled={busy}>Criar e gerar convite <ArrowRight size={15} /></button></form>{coupleInvitation && <div className="team-invitation-result"><strong>Convite de {coupleInvitation.email}</strong><span>{coupleInvitation.requiresLogin ? 'A pessoa entrará com a conta existente.' : 'A pessoa criará uma senha para ativar a conta.'} Link válido até {new Date(coupleInvitation.expiresAt).toLocaleString('pt-BR')}.</span><div><input readOnly value={coupleInvitation.invitationUrl} aria-label="Link de convite dos noivos" onFocus={(event) => event.target.select()} /><button className="button-outline" onClick={copyCoupleInvitation}><Copy size={14} /> Copiar</button></div></div>}</section>
    <section className="role-card superadmin-card"><div className="role-card-heading"><div><span className="eyebrow">CONTAS E SITES</span><h2>Casamentos cadastrados</h2></div><span className="task-count">{data.weddings.total || 0} registros</span></div><div className="superadmin-table-wrap"><table className="superadmin-table"><thead><tr><th>CASAL</th><th>SLUG</th><th>RESPONSÁVEL</th><th>CONVIDADOS</th><th>STATUS</th><th>AÇÕES</th></tr></thead><tbody>{weddings.map((item) => <tr key={item.id}><td><strong>{item.partner_one_name} & {item.partner_two_name}</strong><small>{item.event_date || 'Data não definida'}</small></td><td>{item.slug}</td><td>{item.owner_email}</td><td>{item.guest_count}</td><td><span className={`admin-state ${item.status === 'active' ? 'admin-state-active' : ''}`}>{item.status}</span></td><td><div className="admin-row-actions"><button onClick={() => changeWeddingStatus(item)}>{item.status === 'active' ? 'Suspender' : 'Ativar'}</button><button onClick={() => { setPurgeTarget(item); setConfirmation('') }}><Trash2 size={14} /> Limpar dados</button></div></td></tr>)}</tbody></table></div><div className="admin-pagination"><span>Página {weddingsPage}</span><div><button className="button-outline" type="button" disabled={weddingsPage === 1 || busy} onClick={() => setWeddingsPage((page) => page - 1)}>Anterior</button><button className="button-outline" type="button" disabled={!weddingsHasMore || busy} onClick={() => setWeddingsPage((page) => page + 1)}>Próxima</button></div></div>{purgeTarget && <div className="purge-confirm"><div><span className="eyebrow">LIMPEZA IRREVERSÍVEL DE DADOS</span><p>Remove convidados, respostas, tarefas, check-ins e eventos operacionais. Preserva registros históricos legados de presentes, se existirem, e a auditoria. O fluxo atual de presentes não registra pagamentos. Exige MFA recente.</p></div><label>Digite ANONIMIZAR {purgeTarget.id}<input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label><div className="admin-row-actions"><button onClick={() => setPurgeTarget(null)}>Cancelar</button><button disabled={busy || confirmation !== `ANONIMIZAR ${purgeTarget.id}`} onClick={anonymizeWedding}>Confirmar limpeza e anonimização</button></div></div>}</section>
     </div>}
     {adminSection === 'accounts' && <div className="superadmin-section" id="superadmin-panel-accounts" role="tabpanel" aria-labelledby="superadmin-tab-accounts"><section className="role-card superadmin-card"><div className="role-card-heading"><div><span className="eyebrow">ACESSO À PLATAFORMA</span><h2>Contas cadastradas</h2></div><span className="task-count">{data.accounts.total || 0} contas</span></div><div className="superadmin-table-wrap"><table className="superadmin-table accounts-table"><thead><tr><th>E-MAIL</th><th>CASAMENTOS</th><th>STATUS</th><th>AÇÃO</th></tr></thead><tbody>{accounts.map((item) => <tr key={item.id}><td><strong>{item.email}</strong><small>{item.email_verified_at ? 'E-mail verificado' : 'E-mail pendente'}</small><small>Criada {new Date(item.created_at).toLocaleDateString('pt-BR')}</small><small>Ultimo acesso: {item.last_login_at ? new Date(item.last_login_at).toLocaleString('pt-BR') : 'nunca'}</small></td><td>{item.wedding_count}</td><td><span className={`admin-state ${item.status === 'active' ? 'admin-state-active' : ''}`}>{item.status}</span></td><td><button className="account-status-action" disabled={item.id === account?.id && item.status === 'active'} onClick={() => changeAccountStatus(item)}>{item.status === 'active' ? 'Suspender' : 'Ativar'}</button></td></tr>)}</tbody></table></div><div className="admin-pagination"><span>Página {accountsPage}</span><div><button className="button-outline" type="button" disabled={accountsPage === 1 || busy} onClick={() => setAccountsPage((page) => page - 1)}>Anterior</button><button className="button-outline" type="button" disabled={!accountsHasMore || busy} onClick={() => setAccountsPage((page) => page + 1)}>Próxima</button></div></div></section></div>}
     {adminSection === 'payments' && <div className="superadmin-section" id="superadmin-panel-payments" role="tabpanel" aria-labelledby="superadmin-tab-payments"><section className="role-card superadmin-card"><div className="role-card-heading"><div><span className="eyebrow">MERCADO PAGO · SANDBOX</span><h2>Testar a integração</h2></div><Wallet size={19} /></div><p>Estas ações usam somente credenciais e checkout de teste. Criar ou aprovar um pagamento aqui não concede acesso à plataforma.</p><div className="admin-row-actions"><button className="button-outline" type="button" onClick={checkMercadoPagoConnection} disabled={busy}>Verificar conexão</button><button className="button-primary" type="button" onClick={createMercadoPagoTestCheckout} disabled={busy}>Criar checkout de teste</button></div>{mercadoPagoConnection && <p className="team-access-note">Ambiente: teste · Conta: {mercadoPagoConnection.accountId}</p>}{mercadoPagoCheckoutUrl && <p><a href={mercadoPagoCheckoutUrl} target="_blank" rel="noreferrer">Abrir checkout sandbox <ExternalLink size={14} /></a></p>}<form className="superadmin-wedding-form" onSubmit={lookupMercadoPagoPayment}><label>ID de pagamento de teste<input inputMode="numeric" pattern="[0-9]{1,24}" value={mercadoPagoPaymentId} onChange={(event) => setMercadoPagoPaymentId(event.target.value)} required /></label><button className="button-outline" type="submit" disabled={busy || !mercadoPagoPaymentId.trim()}>Consultar pagamento</button></form>{mercadoPagoPayment && <dl className="mercado-pago-result"><div><dt>Status</dt><dd>{mercadoPagoPayment.status}{mercadoPagoPayment.statusDetail ? ` · ${mercadoPagoPayment.statusDetail}` : ''}</dd></div><div><dt>Valor</dt><dd>{mercadoPagoPayment.amount == null ? '—' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: mercadoPagoPayment.currency || 'BRL' }).format(mercadoPagoPayment.amount)}</dd></div><div><dt>Referência de teste</dt><dd>{mercadoPagoPayment.externalReference || '—'}</dd></div></dl>}{mercadoPagoState && <p className="email-test-state" role="status">{mercadoPagoState}</p>}</section></div>}
     {adminSection === 'audit' && <div className="superadmin-section" id="superadmin-panel-audit" role="tabpanel" aria-labelledby="superadmin-tab-audit"><section className="role-card audit-card"><div className="role-card-heading"><div><span className="eyebrow">SEGURANÇA</span><h2>Atividade administrativa</h2></div><span><LockKeyhole size={15} /> {data.auditTotal} registros</span></div>{data.audit.length ? <div className="audit-list">{data.audit.map((item, index) => <div key={`${item.target_id}-${item.created_at}-${index}`}><span>{item.action}</span><strong>{item.target_type} · {item.target_id || '—'}</strong><small>{item.actor_email || 'Conta de sistema'} {' \u00b7 '} {new Date(item.created_at).toLocaleString('pt-BR')}</small></div>)}</div> : <p className="buffet-empty">Ainda não há ações administrativas registradas.</p>}<div className="admin-pagination"><span>P\u00e1gina {data.auditPage} de {Math.max(1, Math.ceil(data.auditTotal / 20))}</span><div><button className="button-outline" type="button" disabled={auditPage === 1 || busy} onClick={() => setAuditPage((page) => page - 1)}>Anterior</button><button className="button-outline" type="button" disabled={!auditHasMore || busy} onClick={() => setAuditPage((page) => page + 1)}>Pr\u00f3xima</button></div></div></section></div>}
    <div className="admin-security-note"><Shield size={16} /><span>Cloudflare Access, sessão com MFA e papel superadmin são verificados antes das operações. A anonimização preserva a auditoria e registros históricos legados de presentes, se existirem; o fluxo atual não registra pagamentos.</span></div>
  </main><footer className="role-footer"><span>Administração da plataforma</span></footer></div>
}

export default App
