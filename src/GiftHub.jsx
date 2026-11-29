import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, Gift, Plus, X } from 'lucide-react'
import { GIFT_PRESETS, PRESET_CATEGORIES, presetTotalCents } from './gift-presets.js'
import { GiftPicture } from './gift-images.jsx'
import { giftPhotoFor, giftPhotoPath } from './gift-photos.js'
import './gift-hub.css'
import './gift-shop.css'

const GIFT_LIMIT = 60
const brl = (cents) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100)

const LIST_COVERS = { 'lua-de-mel': 'cota-da-lua-de-mel', 'casa-nova': 'cota-para-a-casa-nova', cozinha: 'conjunto-de-panelas', experiencias: 'curso-para-fazer-juntos', 'quarto-do-casal': 'edredom-e-cobertor', 'viagem-praia': 'diaria-em-pousada-na-praia', 'viagem-internacional': 'passagem-aerea-parte-do-valor', 'area-gourmet': 'kit-churrasco', 'ate-200': 'cota-simbolica', favoritos: 'buque-de-flores', vasilhas: 'jogo-de-vasilhas', eletros: 'micro-ondas', lavanderia: 'varal-de-roupas', decoracao: 'almofadas-decorativas', 'pessoais-casal': 'perfumes-para-o-casal', malas: 'mala-de-viagem', beleza: 'dia-de-beleza-da-noiva' }

function PresetCover({ preset }) {
  const image = LIST_COVERS[preset.id] ? giftPhotoPath(LIST_COVERS[preset.id]) : giftPhotoFor(preset.items[0].title)
  return <span className="gift-preset-cover" style={{ backgroundImage: `url('${image}')` }} aria-hidden="true" />
}

const normalizeTitle = (title) => title.trim().toLocaleLowerCase('pt-BR')

function useDialogKeys(dialogRef, busy, onClose) {
  const closeRef = useRef(onClose)
  const busyRef = useRef(busy)
  useEffect(() => { closeRef.current = onClose; busyRef.current = busy })
  useEffect(() => {
    const previous = document.activeElement
    dialogRef.current?.querySelector('button')?.focus()
    const onKey = (event) => { if (event.key === 'Escape' && !busyRef.current) closeRef.current() }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); previous?.focus?.() }
  }, [dialogRef])
}

function PickCard({ item, added, full, busy, onAdd }) {
  return <li className="gift-pick-card"><GiftPicture title={item.title} /><div><strong>{item.title}</strong><b>{brl(item.amountCents)}</b><button type="button" disabled={busy || added || full} onClick={() => onAdd({ name: item.title, items: [item] })} aria-label={added ? `${item.title} já está na lista` : `Adicionar ${item.title}`}>{added ? 'Na lista' : 'Adicionar'}</button></div></li>
}

function PresetDialog({ gifts, busy, onClose, onAdd }) {
  const [category, setCategory] = useState('Todas')
  const [openId, setOpenId] = useState(null)
  const dialogRef = useRef(null)
  const activeTitles = new Set(gifts.filter((gift) => gift.status === 'active').map((gift) => normalizeTitle(gift.title)))
  const room = GIFT_LIMIT - gifts.filter((gift) => gift.status === 'active').length
  const opened = GIFT_PRESETS.find((item) => item.id === openId)
  const visible = GIFT_PRESETS.filter((item) => category === 'Todas' || item.category === category)
  const missing = (preset) => preset.items.filter((item) => !activeTitles.has(normalizeTitle(item.title)))
  useDialogKeys(dialogRef, busy, onClose)

  const addAll = (preset) => onAdd({ ...preset, items: missing(preset) })
  const limitMessage = (preset) => missing(preset).length > room ? `Faltam ${missing(preset).length} presentes desta lista e só cabem mais ${Math.max(room, 0)} (limite de ${GIFT_LIMIT} ativos).` : ''
  const addLabel = (preset) => !missing(preset).length ? 'Lista completa adicionada' : missing(preset).length === preset.items.length ? 'Adicionar lista completa' : `Adicionar os ${missing(preset).length} que faltam`

  return <div className="gift-preset-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}>
    <section className="gift-preset-dialog gift-catalog-view gift-pick-dialog" role="dialog" aria-modal="true" aria-labelledby="gift-preset-title" ref={dialogRef}>
      <header>
        <div className="gift-catalog-heading">{opened && <button type="button" className="gift-preset-back" onClick={() => setOpenId(null)} aria-label="Voltar às listas"><ChevronLeft size={22} /></button>}<div><h2 id="gift-preset-title">{opened ? opened.name : 'Listas prontas'}</h2></div></div>
        <button type="button" className="gift-preset-close" onClick={onClose} disabled={busy} aria-label="Fechar"><X size={20} /></button>
      </header>
      {opened ? <>
        <p>{opened.note}. Adicionem a lista completa ou só o que quiserem. Depois dá para editar os valores.</p>
        <p className="gift-preset-total">{opened.items.length} presentes · {brl(presetTotalCents(opened))}</p>
        <button type="button" className="gift-summary-button" disabled={busy || !missing(opened).length || missing(opened).length > room} onClick={() => addAll(opened)}>{busy ? 'Adicionando…' : addLabel(opened)}</button>
        {limitMessage(opened) && <p className="admin-form-error" role="alert">{limitMessage(opened)}</p>}
        <ul className="gift-pick-grid" aria-label={`Presentes da lista ${opened.name}`}>{opened.items.map((item) => <PickCard key={item.title} item={item} added={activeTitles.has(normalizeTitle(item.title))} full={room < 1} busy={busy} onAdd={onAdd} />)}</ul>
      </> : <>
        <div className="gift-catalog-tabs" role="tablist" aria-label="Categorias">{PRESET_CATEGORIES.map((item) => <button type="button" role="tab" aria-selected={category === item} className={category === item ? 'active' : ''} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <ul className="gift-catalog-grid">{visible.map((preset) => <li key={preset.id} className="gift-catalog-card">
          <button type="button" className="gift-catalog-open" onClick={() => setOpenId(preset.id)} aria-label={`Ver itens da lista ${preset.name}`}><PresetCover preset={preset} /><span className="gift-catalog-info"><strong>{preset.name}</strong><span><small>{preset.items.length} presentes</small><small>{brl(presetTotalCents(preset))}</small></span></span></button>
          <button type="button" className="gift-catalog-add" disabled={busy || !missing(preset).length || missing(preset).length > room} title={limitMessage(preset) || undefined} onClick={() => addAll(preset)}>{missing(preset).length ? <><Plus size={16} /> Adicionar</> : 'Adicionada'}</button>
        </li>)}</ul>
        {room < 1 && <p className="admin-form-error" role="alert">O limite de {GIFT_LIMIT} presentes ativos foi atingido. Arquivem alguns itens para adicionar uma lista.</p>}
      </>}
    </section>
  </div>
}

function CatalogDialog({ gifts, busy, onClose, onAdd }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todas')
  const [order, setOrder] = useState('price-asc')
  const dialogRef = useRef(null)
  useDialogKeys(dialogRef, busy, onClose)
  const activeTitles = new Set(gifts.filter((gift) => gift.status === 'active').map((gift) => normalizeTitle(gift.title)))
  const room = GIFT_LIMIT - gifts.filter((gift) => gift.status === 'active').length
  const unique = [...new Map(GIFT_PRESETS.filter((preset) => category === 'Todas' || preset.category === category).flatMap((preset) => preset.items).map((item) => [normalizeTitle(item.title), item])).values()]
  const items = unique.filter((item) => normalizeTitle(item.title).includes(normalizeTitle(query))).sort((first, second) => order === 'name' ? first.title.localeCompare(second.title, 'pt-BR') : order === 'price-asc' ? first.amountCents - second.amountCents : second.amountCents - first.amountCents)

  return <div className="gift-preset-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}>
    <section className="gift-preset-dialog gift-pick-dialog" role="dialog" aria-modal="true" aria-labelledby="gift-catalog-title" ref={dialogRef}>
      <header><div><h2 id="gift-catalog-title">Catálogo de presentes</h2></div><button type="button" className="gift-preset-close" onClick={onClose} disabled={busy} aria-label="Fechar"><X size={20} /></button></header>
      <div className="gift-pick-tools"><label>Buscar<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nome do presente" /></label><label>Categoria<select value={category} onChange={(event) => setCategory(event.target.value)}>{PRESET_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Ordenar por<select value={order} onChange={(event) => setOrder(event.target.value)}><option value="price-asc">Menor valor</option><option value="price-desc">Maior valor</option><option value="name">Nome</option></select></label></div>
      {room < 1 && <p className="admin-form-error" role="alert">O limite de {GIFT_LIMIT} presentes ativos foi atingido.</p>}
      {items.length ? <ul className="gift-pick-grid">{items.map((item) => <PickCard key={item.title} item={item} added={activeTitles.has(normalizeTitle(item.title))} full={room < 1} busy={busy} onAdd={onAdd} />)}</ul> : <p>Nenhum presente encontrado. Criem um do jeito de vocês.</p>}
    </section>
  </div>
}

export default function GiftHub({ gifts, pix, pixEnabled, pixValid, displayLabel, busy, saving, onStart, onAddPreset, onPixChange, onSavePix, onShowList }) {
  const [presetOpen, setPresetOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const active = gifts.filter((gift) => gift.status === 'active')
  const actions = [
    { id: 'preset', photo: 'jogo-de-pratos', label: 'Adicionar lista pré-pronta', run: () => setPresetOpen(true) },
    { id: 'catalog', photo: 'cafeteira', label: 'Adicionar presente do catálogo', run: () => setCatalogOpen(true) },
    { id: 'fixed', photo: 'presente', label: 'Crie presente do seu jeito', run: () => onStart('fixed') },
    { id: 'free', photo: 'cota-simbolica', label: 'Receber contribuição livre', run: () => onStart('free') },
  ]

  return <section className="gift-hub" aria-labelledby="gift-hub-title">
    <ol className="gift-steps" aria-label="Como funciona"><li className={pixEnabled ? 'done' : ''}><b>1</b> Informe a chave Pix</li><li className={active.length ? 'done' : ''}><b>2</b> Adicione os presentes</li><li><b>3</b> Publique o convite</li></ol>
    <div className="gift-hub-top">
      <article className="gift-hero">
        <span className="gift-hero-icon" aria-hidden="true"><Gift size={22} /></span>
        <h2 id="gift-hub-title">Lista de presentes</h2>
        <p className="gift-hero-status">{active.length} de {GIFT_LIMIT} presentes ativos · Pix {pixEnabled ? 'configurado' : 'ainda não configurado'}</p>
        <p className="gift-hero-text">Cada presente vira uma transferência direta para a chave Pix de vocês.</p>
        <div className="gift-hero-actions"><button type="button" className="gift-hero-primary" onClick={() => onStart('fixed')}>Adicionar presente</button><button type="button" className="gift-hero-link" onClick={onShowList}>Ver itens cadastrados</button></div>
      </article>
      <aside className="gift-summary" aria-labelledby="gift-summary-title">
        <h3 id="gift-summary-title">Chave Pix do casal</h3>
        <p>{displayLabel}. Todo pagamento vai direto para esta chave; a plataforma não recebe nem confirma valores.</p>
        <label className="gift-pix-field">Chave Pix<input autoComplete="off" value={pix.key || ''} maxLength="200" onChange={(event) => onPixChange({ key: event.target.value })} placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" aria-invalid={Boolean(pix.key?.trim()) && !pixValid} /></label>
        {pix.key?.trim() && !pixValid && <p className="admin-form-error" role="alert">Esta chave Pix não parece válida. Confira o CPF, CNPJ, e-mail, telefone com DDD ou a chave aleatória.</p>}
        <label className="gift-pix-field">Nome do titular (opcional)<input autoComplete="name" value={pix.holderName || ''} maxLength="120" onChange={(event) => onPixChange({ holderName: event.target.value })} /></label>
        <button type="button" className="gift-summary-button" disabled={saving || !pixValid} onClick={onSavePix}>{saving ? 'Salvando…' : pixEnabled ? 'Salvar e publicar' : 'Ativar Pix e publicar'}</button>
      </aside>
    </div>
    <ul className="gift-hub-actions">{actions.map((action) => <li key={action.id}><button type="button" id={`gift-open-${action.id}`} className="gift-action-card" onClick={action.run} disabled={busy}><img className="gift-action-photo" src={`/images/presentes/${action.photo}.webp`} alt="" /><span className="gift-action-label">{action.label}</span><span className="gift-action-plus" aria-hidden="true"><Plus size={22} /></span></button></li>)}</ul>
    {presetOpen && <PresetDialog gifts={gifts} busy={busy} onClose={() => setPresetOpen(false)} onAdd={onAddPreset} />}
    {catalogOpen && <CatalogDialog gifts={gifts} busy={busy} onClose={() => setCatalogOpen(false)} onAdd={onAddPreset} />}
  </section>
}
