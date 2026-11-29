import { useEffect, useRef, useState } from 'react'
import { CircleHelp, ExternalLink, LogOut, Paintbrush, Route, Settings } from 'lucide-react'
import './panel-menu.css'

export default function PanelMenu({ email, onTour, onEditSite, publishedUrl, onLogout }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => { if (!root.current?.contains(event.target)) setOpen(false) }
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const choose = (action) => () => {
    setOpen(false)
    action()
  }

  return <div className="panel-menu" ref={root}>
    <button type="button" ref={toggle} className="panel-menu-toggle" aria-label="Opções do painel" aria-expanded={open} aria-controls="panel-menu-list" onClick={() => setOpen((current) => !current)}><Settings size={22} aria-hidden="true" /></button>
    {open && <ul className="panel-menu-list" id="panel-menu-list">
      {email && <li className="panel-menu-account">{email}</li>}
      <li><a href="/ajuda"><CircleHelp size={18} aria-hidden="true" /> Ajuda</a></li>
      {onTour && <li><button type="button" onClick={choose(onTour)}><Route size={18} aria-hidden="true" /> Tour do painel</button></li>}
      <li><button type="button" onClick={choose(onEditSite)}><Paintbrush size={18} aria-hidden="true" /> Editar site</button></li>
      {publishedUrl && <li><a href={publishedUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}><ExternalLink size={18} aria-hidden="true" /> Ver convite publicado</a></li>}
      <li><button type="button" onClick={choose(onLogout)}><LogOut size={18} aria-hidden="true" /> Sair</button></li>
    </ul>}
  </div>
}
