import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Check, Copy, ShoppingBag, Trash2, X } from 'lucide-react'
import { giftCartTotalCents, parseGiftAmountCents } from './gift-cart.js'
import { GiftPicture } from './gift-images.jsx'
import { resolveImageAlt } from './photo-alt.js'
import './gift-shop.css'

const PAGE_SIZE = 8
const brl = (cents) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((cents || 0) / 100)
const hasFixedAmount = (gift) => gift.gift_type === 'fixed' && Number.isSafeInteger(gift.amount_cents) && gift.amount_cents > 0

export default function PublicGiftList({ gifts, presentation = {}, mediaUrl = () => '', imageAltTexts = {}, title, pix = {}, preview = false, id = 'presentes' }) {
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [customAmounts, setCustomAmounts] = useState({})
  const [cart, setCart] = useState([])
  const [panel, setPanel] = useState('')
  const [cartError, setCartError] = useState('')
  const [copied, setCopied] = useState(false)
  const pixInputRef = useRef(null)
  const drawerRef = useRef(null)
  const sectionRef = useRef(null)
  const activeGifts = gifts.filter((gift) => !gift.status || gift.status === 'active')
  const categoryFor = (gift) => presentation[gift.id]?.category || 'Outros'
  const categories = [...new Set(activeGifts.map(categoryFor))]
  const filtered = selectedCategory === 'Todas' ? activeGifts : activeGifts.filter((gift) => categoryFor(gift) === selectedCategory)
  const visible = filtered.slice(0, visibleCount)
  const pixReady = Boolean(pix.enabled && pix.key?.trim())
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalCents = giftCartTotalCents(cart)
  const open = Boolean(panel)

  useEffect(() => {
    if (!open) return undefined
    const drawer = drawerRef.current
    const owner = drawer?.ownerDocument
    if (!owner) return undefined
    const previous = owner.activeElement
    const overflow = owner.body.style.overflow
    owner.body.style.overflow = 'hidden'
    drawer.querySelector('button')?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') setPanel('')
      if (event.key !== 'Tab') return
      const focusable = [...drawer.querySelectorAll('button:not([disabled]), input:not([disabled])')]
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && owner.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && owner.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    owner.addEventListener('keydown', onKey)
    return () => {
      owner.removeEventListener('keydown', onKey)
      owner.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [open])

  function addToCart(gift) {
    const fixed = hasFixedAmount(gift)
    const amountCents = fixed ? gift.amount_cents : parseGiftAmountCents(customAmounts[gift.id])
    if (!amountCents) {
      setCartError(`Informe o valor de ${gift.title} antes de presentear.`)
      return
    }
    setCartError('')
    setCart((current) => current.some((item) => item.giftId === gift.id) ? current : [...current, { giftId: gift.id, title: gift.title, amountCents, quantity: 1 }])
  }

  function updateQuantity(giftId, value) {
    const quantity = Math.min(20, Math.max(1, Math.trunc(Number(value)) || 1))
    setCart((current) => current.map((item) => item.giftId === giftId ? { ...item, quantity } : item))
  }

  function removeFromCart(giftId) {
    setCart((current) => current.filter((item) => item.giftId !== giftId))
    if (cart.length <= 1) setPanel('')
  }

  async function copyPixKey() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(pix.key.trim())
      } else {
        pixInputRef.current?.select()
        if (!document.execCommand('copy')) throw new Error('copy_unavailable')
      }
      setCartError('')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      pixInputRef.current?.select()
      setCartError('Não foi possível copiar a chave. Selecione o campo e copie manualmente.')
    }
  }

  const overlay = (content) => sectionRef.current ? createPortal(<div className="gift-shop gift-shop-layer">{content}</div>, sectionRef.current.ownerDocument.body) : null

  return <section className="public-wedding-gifts gift-shop" id={id} ref={sectionRef}>
    <span className="eyebrow">Com carinho</span>
    <h2>{title || 'Lista de presentes'}</h2>
    <p className="gift-cart-intro">Escolha os presentes e, no final, transfira o total por Pix direto para os noivos.</p>
    {categories.length > 1 && <div className="gift-shop-filters" role="group" aria-label="Filtrar presentes por categoria">{['Todas', ...categories].map((category) => <button type="button" key={category} aria-pressed={selectedCategory === category} onClick={() => { setSelectedCategory(category); setVisibleCount(PAGE_SIZE) }}>{category}</button>)}</div>}
    <ul className="gift-shop-grid">{visible.map((gift) => {
      const photoId = presentation[gift.id]?.photoId
      const inCart = cart.some((item) => item.giftId === gift.id)
      return <li className="gift-shop-card" key={gift.id}>
        <GiftPicture title={gift.title} image={photoId ? mediaUrl(photoId) : ''} alt={photoId ? resolveImageAlt(imageAltTexts[photoId]?.['pt-BR'], `Foto do presente: ${gift.title}`) : ''} />
        <div className="gift-shop-card-body">
          <h3>{gift.title}</h3>
          <strong>{hasFixedAmount(gift) ? brl(gift.amount_cents) : 'Valor livre'}</strong>
          {!hasFixedAmount(gift) && <label className="gift-shop-amount">Quanto deseja dar (R$)<input inputMode="decimal" disabled={preview || inCart} value={customAmounts[gift.id] || ''} onChange={(event) => setCustomAmounts((current) => ({ ...current, [gift.id]: event.target.value }))} placeholder="50,00" /></label>}
          <button type="button" className="gift-shop-choose" disabled={preview || !pixReady} aria-pressed={inCart} onClick={() => inCart ? removeFromCart(gift.id) : addToCart(gift)}>{inCart ? <><Check size={14} aria-hidden="true" /> Escolhido</> : 'Presentear'}</button>
        </div>
      </li>
    })}</ul>
    {filtered.length > visible.length && <button type="button" className="gift-shop-more" onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}>Ver mais presentes</button>}
    {cartError && !open && <p className="admin-form-error" role="alert">{cartError}</p>}
    {cart.length > 0 && !open && overlay(<button type="button" className="gift-shop-floating" onClick={() => setPanel('cart')}><ShoppingBag size={18} aria-hidden="true" /> Seus presentes ({itemCount}) <strong>{brl(totalCents)}</strong></button>)}
    {open && cart.length > 0 && overlay(<div className="gift-shop-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel('') }}>
      <aside className="gift-shop-drawer" role="dialog" aria-modal="true" aria-labelledby={`${id}-drawer-title`} ref={drawerRef}>
        <header>
          {panel === 'pix' ? <button type="button" className="gift-shop-round" onClick={() => setPanel('cart')} aria-label="Voltar aos seus presentes"><ArrowLeft size={19} aria-hidden="true" /></button> : <span />}
          <h3 id={`${id}-drawer-title`}>{panel === 'pix' ? 'Pix dos noivos' : 'Seus presentes'}</h3>
          <button type="button" className="gift-shop-round" onClick={() => setPanel('')} aria-label="Fechar"><X size={19} aria-hidden="true" /></button>
        </header>
        {panel === 'cart' ? <>
          <ul className="gift-shop-items">{cart.map((item) => <li key={item.giftId}>
            <GiftPicture title={item.title} image={presentation[item.giftId]?.photoId ? mediaUrl(presentation[item.giftId].photoId) : ''} />
            <div>
              <span>{item.title}</span>
              <strong>{brl(item.amountCents * item.quantity)}</strong>
              <div className="gift-shop-quantity"><button type="button" onClick={() => updateQuantity(item.giftId, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={`Diminuir ${item.title}`}>−</button><output>{item.quantity}</output><button type="button" onClick={() => updateQuantity(item.giftId, item.quantity + 1)} disabled={item.quantity >= 20} aria-label={`Aumentar ${item.title}`}>+</button></div>
            </div>
            <button type="button" className="gift-shop-remove" onClick={() => removeFromCart(item.giftId)} aria-label={`Remover ${item.title}`}><Trash2 size={17} aria-hidden="true" /></button>
          </li>)}</ul>
          <footer>
            <p className="gift-shop-total"><span>Total</span><strong>{brl(totalCents)}</strong></p>
            <button type="button" className="gift-shop-continue" disabled={!pixReady || totalCents <= 0} onClick={() => setPanel('pix')}>Continuar para o Pix</button>
            <button type="button" className="gift-shop-link" onClick={() => setPanel('')}>Escolher mais presentes</button>
          </footer>
        </> : <div className="gift-shop-pix">
          <div className="gift-shop-amount-card"><span>Valor a transferir</span><strong>{brl(totalCents)}</strong></div>
          <div className="gift-shop-key-card">
            {pix.holderName && <p><span>Quem recebe</span><strong>{pix.holderName}</strong></p>}
            <label>Chave Pix<input ref={pixInputRef} readOnly value={pix.key} onFocus={(event) => event.target.select()} /></label>
            <button type="button" className="gift-shop-continue" onClick={copyPixKey}>{copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />} {copied ? 'Chave copiada' : 'Copiar chave Pix'}</button>
          </div>
          {cartError && <p className="admin-form-error" role="alert">{cartError}</p>}
          <ol><li><b>1</b> Copie a chave</li><li><b>2</b> Abra o app do seu banco e escolha Pix</li><li><b>3</b> Cole a chave, digite o valor e confira o nome</li></ol>
          <small>A transferência vai direto para o casal. Este site não recebe nem confirma o pagamento.</small>
        </div>}
      </aside>
    </div>)}
  </section>
}
