import { weddingSlug } from '../wedding-host.js'

const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function sharedWeddingSlug(url, baseDomain) {
  const host = weddingSlug(url.hostname, baseDomain || undefined)
  if (host) return host
  const path = url.pathname.match(/^\/casamento\/([^/]+)\/?$/)?.[1]
  const candidate = path || (url.pathname === '/convidado' ? url.searchParams.get('casamento') : '')
  return /^[a-z0-9-]{3,30}$/i.test(candidate || '') ? candidate.toLowerCase() : null
}

function eventMoment(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return ''
  const day = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
  return /^\d{2}:\d{2}/.test(time || '') ? `${day} às ${time.slice(0, 5)}` : day
}

async function weddingPreview(env, url, slug) {
  const wedding = await env.DB.prepare(`SELECT slug, published_partner_one_name AS partner_one_name, published_partner_two_name AS partner_two_name,
    published_event_date AS event_date, published_event_time AS event_time, published_site_config_json
    FROM weddings WHERE slug = ? COLLATE NOCASE AND status = 'active' AND site_published_at IS NOT NULL`).bind(slug).first()
  if (!wedding?.partner_one_name || !wedding.partner_two_name) return null
  const config = JSON.parse(wedding.published_site_config_json || 'null')
  const photoId = config?.coverPhotoId || config?.coverGallery?.[0]
  const moment = eventMoment(wedding.event_date, wedding.event_time)
  return {
    title: `${wedding.partner_one_name} & ${wedding.partner_two_name} | Convite de casamento`,
    description: `${moment ? `${moment}. ` : ''}Abra o convite e confirme sua presença.`,
    image: /^[0-9a-f-]{36}$/i.test(photoId || '') ? `${url.origin}/api/public/weddings/${wedding.slug}/media/${photoId}` : '',
    url: `${url.origin}${url.pathname}`,
  }
}

export function applySharePreview(html, preview) {
  const meta = (attribute, name, content) => `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`
  const tags = [
    `<title>${escapeHtml(preview.title)}</title>`,
    meta('name', 'description', preview.description),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:locale', 'pt_BR'),
    meta('property', 'og:title', preview.title),
    meta('property', 'og:description', preview.description),
    meta('property', 'og:url', preview.url),
    ...(preview.image ? [meta('property', 'og:image', preview.image), meta('property', 'og:image:alt', preview.title), meta('name', 'twitter:card', 'summary_large_image')] : []),
  ].join('')
  const cleaned = html
    .replace(/<title>[^<]*<\/title>/i, '')
    .replace(/<meta\s+(?:name="description"|property="og:[a-z:_]+"|name="twitter:[a-z:]+")[^>]*>/gi, '')
  return cleaned.replace('</head>', () => `${tags}</head>`)
}

export async function withSharePreview(request, env, response) {
  if (request.method !== 'GET' || response.status !== 200 || !env.DB || !(response.headers.get('Content-Type') || '').includes('text/html')) return response
  const url = new URL(request.url)
  const slug = sharedWeddingSlug(url, env.BASE_DOMAIN)
  if (!slug) return response
  let preview = null
  try {
    preview = await weddingPreview(env, url, slug)
  } catch (error) {
    console.error('share_preview_failed', { errorName: error?.name || 'Error' })
  }
  if (!preview) return response
  const html = applySharePreview(await response.text(), preview)
  const headers = new Headers(response.headers)
  headers.delete('Content-Length')
  headers.delete('Content-Encoding')
  headers.delete('ETag')
  headers.set('Cache-Control', 'no-cache')
  return new Response(html, { status: response.status, statusText: response.statusText, headers })
}
