import { useEffect, useRef, useState } from 'react'
import { Check, Copy, ShoppingCart, Trash2, X } from 'lucide-react'
import { giftCartTotalCents, parseGiftAmountCents } from './gift-cart.js'
import { GiftPicture } from './gift-images.jsx'
import { resolveImageAlt } from './photo-alt.js'
import './gift-shop.css'

const PAGE_SIZE = 8
const brl = (cents) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((cents || 0) / 100)
const hasFixedAmount = (gift) => gift.gift_type === 'fixed' && Number.isSafeInteger(gift.amount_cents) && gift.amount_cents > 0

export default function PublicGiftList({ gifts, presentation = {}, mediaUrl = () => '', imageAltTexts = {}, title, pix = {}, preview = false, id = 'presentes' }) {
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [order, setOrder] = useState('list')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [customAmounts, setCustomAmounts] = useState({})
  const [cart, setCart] = useState([])
  const [showPix, setShowPix] = useState(false)
  const [cartError, setCartError] = useState('')
  const [copied, setCopied] = useState(false)
  const pixInputRef = useRef(null)
  const dialogRef = useRef(null)
  const cartRef = useRef(null)
  const activeGifts = gifts.filter((gift) => !gift.status || gift.status === 'active')
  const categoryFor = (gift) => presentation[gift.id]?.category || 'Outros'
  const categories = [...new Set(activeGifts.map(categoryFor))]
  const filtered = selectedCategory === 'Todas' ? activeGifts : activeGifts.filter((gift) => categoryFor(gift) === selectedCategory)
  const price = (gift) => hasFixedAmount(gift) ? gift.amount_cents : Number.MAX_SAFE_INTEGER
  const ordered = order === 'list' ? filtered : [...filtered].sort((first, second) => order === 'price-asc' ? price(first) - price(second) : price(second) - price(first))
  const visible = ordered.slice(0, visibleCount)
  const pixReady = Boolean(pix.enabled && pix.key?.trim())
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalCents = giftCartTotalCents(cart)

  useEffect(() => {
    if (!showPix) return undefined
    const dialog = dialogRef.current
    const owner = dialog?.ownerDocument
    const previous = owner?.activeElement
    dialog?.querySelector('button')?.focus()
    const onKey = (event) => { if (event.key === 'Escape') setShowPix(false) }
    owner?.addEventListener('keydown', onKey)
    return () => { owner?.removeEventListener('keydown', onKey); previous?.focus?.() }
  }, [showPix])

  function addToCart(gift) {
    const fixed = hasFixedAmount(gift)
    const amountCents = fixed ? gift.amount_cents : parseGiftAmountCents(customAmounts[gift.id])
    if (!amountCents) {
      setCartError(`Informe o valor de ${gift.title} antes de presentear.`)
      return
    }
    setCartError('')
    setCart((current) => current.some((item) => item.giftId === gift.id) ? current : [...current, { giftId: gift.id, title: gift.title, amountCents, quantity: 1, variable: !fixed }])
  }

  function updateCartItem(giftId, change) {
    setCart((current) => current.map((item) => item.giftId === giftId ? { ...item, ...change } : item))
  }

  function removeFromCart(giftId) {
    setCart((current) => current.filter((item) => item.giftId !== giftId))
    setShowPix(false)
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

  return <section className="public-wedding-gifts gift-shop" id={id}>
    <span className="eyebrow">Com carinho</span>
    <h2>{title || 'Lista de presentes'}</h2>
    <p className="gift-cart-intro">Escolha os presentes e, no final, transfira o total por Pix direto para os noivos.</p>
    {activeGifts.length > 4 && <div className="gift-shop-toolbar">
      {categories.length > 1 && <label>Categoria<select value={selectedCategory} onChange={(event) => { setSelectedCategory(event.target.value); setVisibleCount(PAGE_SIZE) }}><option value="Todas">Todas</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label>}
      <label>Ordenar por<select value={order} onChange={(event) => setOrder(event.target.value)}><option value="list">Sugestão dos noivos</option><option value="price-asc">Menor valor</option><option value="price-desc">Maior valor</option></select></label>
    </div>}
    <ul className="gift-shop-grid">{visible.map((gift) => {
      const photoId = presentation[gift.id]?.photoId
      const inCart = cart.some((item) => item.giftId === gift.id)
      return <li className="gift-shop-card" key={gift.id}>
        <GiftPicture title={gift.title} image={photoId ? mediaUrl(photoId) : ''} alt={resolveImageAlt(imageAltTexts[photoId]?.['pt-BR'], `Foto do presente: ${gift.title}`)} />
        <div className="gift-shop-card-body">
          <h3>{gift.title}</h3>
          <strong>{hasFixedAmount(gift) ? brl(gift.amount_cents) : 'Valor livre'}</strong>
          {!hasFixedAmount(gift) && <label className="gift-shop-amount">Quanto deseja dar (R$)<input inputMode="decimal" disabled={preview || inCart} value={customAmounts[gift.id] || ''} onChange={(event) => setCustomAmounts((current) => ({ ...current, [gift.id]: event.target.value }))} placeholder="50,00" /></label>}
          <button type="button" className="gift-shop-choose" disabled={preview || !pixReady} aria-pressed={inCart} onClick={() => inCart ? removeFromCart(gift.id) : addToCart(gift)}>{inCart ? <><Check size={15} aria-hidden="true" /> Escolhido</> : 'Presentear'}</button>
        </div>
      </li>
    })}</ul>
    {ordered.length > visible.length && <button type="button" className="gift-shop-more" onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}>Ver mais presentes</button>}
    {cartError && !showPix && <p className="admin-form-error" role="alert">{cartError}</p>}
    {cart.length > 0 && <section className="gift-shop-cart" ref={cartRef} aria-label="Seus presentes">
      <h3>Seus presentes</h3>
      <ul>{cart.map((item) => <li key={item.giftId}>
        <button type="button" className="gift-shop-remove" onClick={() => removeFromCart(item.giftId)} aria-label={`Remover ${item.title}`}><Trash2 size={17} aria-hidden="true" /></button>
        <span>{item.title}</span>
        <label>Qtd.<input type="number" min="1" max="20" step="1" value={item.quantity} onChange={(event) => updateCartItem(item.giftId, { quantity: Math.min(20, Math.max(1, Math.trunc(Number(event.target.value)) || 1)) })} /></label>
        <strong>{brl(item.amountCents * item.quantity)}</strong>
      </li>)}</ul>
      <p className="gift-shop-total"><span>Total</span><strong>{brl(totalCents)}</strong></p>
      <button type="button" className="gift-shop-continue" disabled={!pixReady || totalCents <= 0} onClick={() => setShowPix(true)}>Continuar para o Pix</button>
    </section>}
    {cart.length > 0 && !showPix && <button type="button" className="gift-shop-floating" onClick={() => cartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><ShoppingCart size={17} aria-hidden="true" /> {itemCount} · {brl(totalCents)}</button>}
    {showPix && pixReady && <div className="gift-shop-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowPix(false) }}>
      <section className="gift-shop-pix" role="dialog" aria-modal="true" aria-labelledby={`${id}-pix-title`} ref={dialogRef}>
        <button type="button" className="gift-shop-close" onClick={() => setShowPix(false)} aria-label="Fechar"><X size={20} aria-hidden="true" /></button>
        <h3 id={`${id}-pix-title`}>Pix dos noivos</h3>
        <p className="gift-shop-pix-total">Total a transferir: <strong>{brl(totalCents)}</strong></p>
        <ol><li>Copie a chave Pix.</li><li>Abra o aplicativo do seu banco.</li><li>Cole a chave, informe o valor e confira o titular.</li></ol>
        {pix.holderName && <p className="gift-shop-holder">Titular: <strong>{pix.holderName}</strong></p>}
        <label>Chave Pix<input ref={pixInputRef} readOnly value={pix.key} onFocus={(event) => event.target.select()} /></label>
        <button type="button" className="gift-shop-continue" onClick={copyPixKey}><Copy size={16} aria-hidden="true" /> {copied ? 'Chave copiada' : 'Copiar chave Pix'}</button>
        {cartError && <p className="admin-form-error" role="alert">{cartError}</p>}
        <small>A transferência é feita no seu banco, direto para o casal. Este site não recebe nem confirma o pagamento.</small>
      </section>
    </div>}
  </section>
}
