import { useState } from 'react'
import { Bed, Camera, Car, Coffee, Gift, Heart, Home, Plane, Sparkles, UtensilsCrossed, Wine } from 'lucide-react'
import { GIFT_PHOTOS } from './gift-photos.js'

const ICONS = [
  [/foto|cinema|ingresso/i, Camera, 'rose'],
  [/passeio|barco|carro|transporte|trem|bicicleta/i, Car, 'green'],
  [/passagem|viagem|voo|lua de mel|mala|aeroporto/i, Plane, 'sky'],
  [/café|cafeteira|chaleira/i, Coffee, 'sand'],
  [/taça|copo|brinde|vinho|espumante|\bbar\b/i, Wine, 'wine'],
  [/jantar|almoço|panela|prato|talher|cozinha|churras|receita|liquidificador|forno|travessa|air fryer|batedeira/i, UtensilsCrossed, 'terra'],
  [/lençó|cama|toalha|quarto|edredom|travesseiro|hospedagem|diária|noite/i, Bed, 'blue'],
  [/spa|massagem|curso|aula|experiência/i, Sparkles, 'rose'],
  [/casa|aspirador|cortina|sala|geladeira|lavadora|ventilador|mesa|cadeira|sofá/i, Home, 'green'],
  [/contribui|ajuda|amor|casal/i, Heart, 'wine'],
]

export function giftSlug(title) {
  return String(title || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export function giftPhotoFor(title) {
  const slug = giftSlug(title)
  return GIFT_PHOTOS.includes(slug) ? `/images/presentes/${slug}.webp` : ''
}

export function GiftPicture({ title, image = '', alt = '' }) {
  const [failed, setFailed] = useState('')
  const source = image || giftPhotoFor(title)
  if (source && failed !== source) return <img className="gift-picture" src={source} alt={alt} loading="lazy" onError={() => setFailed(source)} />
  const [, Icon, tone] = ICONS.find(([pattern]) => pattern.test(title || '')) || [null, Gift, 'sand']
  return <span className={`gift-picture gift-picture-${tone}`} aria-hidden="true"><Icon size={44} strokeWidth={1.3} /></span>
}
