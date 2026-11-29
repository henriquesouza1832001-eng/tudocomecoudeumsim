import { useEffect, useState } from 'react'
import './panel-backdrop.css'

export function useCoverPhoto(photoId) {
  const [url, setUrl] = useState('')

  useEffect(() => {
    let active = true
    let objectUrl = ''
    setUrl('')
    if (!photoId) return undefined
    fetch(`/api/site-media/${photoId}`).then(async (response) => {
      if (!response.ok) return
      const blob = await response.blob()
      if (!active) return
      objectUrl = URL.createObjectURL(blob)
      setUrl(objectUrl)
    }).catch(() => {})
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [photoId])

  return url
}

export default function PanelBackdrop({ url, look }) {
  if (!url) return null
  return <div className="panel-backdrop" style={{ '--backdrop-position-desktop': look.positionDesktop, '--backdrop-position-mobile': look.positionMobile }} aria-hidden="true">
    <img src={url} alt="" onError={(event) => { event.currentTarget.parentElement.hidden = true }} />
  </div>
}
