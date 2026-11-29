import { useState } from 'react'
import { giftPhotoFor, giftPhotoPath } from './gift-photos.js'

export function GiftPicture({ title, image = '', alt = '' }) {
  const [failed, setFailed] = useState('')
  const source = image && failed !== image ? image : giftPhotoFor(title)
  return <img className="gift-picture" src={source || giftPhotoPath('presente')} alt={alt} loading="lazy" onError={() => setFailed(source)} />
}
