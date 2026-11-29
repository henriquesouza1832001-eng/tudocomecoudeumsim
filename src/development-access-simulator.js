const weddingId = 'demo-wedding'
const eventId = 'demo-event'
const guestId = 'demo-guest'
const sampleWedding = { id: weddingId, slug: 'ana-e-caio', partner_one_name: 'Ana', partner_two_name: 'Caio', event_date: '2027-10-16', event_time: '16:00', status: 'active', role: 'couple_admin', owner_email: 'casal@example.test', guest_count: 2, timezone: 'America/Sao_Paulo' }
const sampleEvent = { id: eventId, name: 'Cerimônia e recepção', event_type: 'ceremony', starts_at: '2027-10-16T16:00:00-03:00', venue_name: 'Jardim das Flores', address: 'Belo Horizonte, MG', group_ids: ['demo-group'], role: 'checkin_staff', profession: typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('funcao') === 'cerimonialista' ? 'cerimonialista' : 'seguranca' }
const sampleGuest = { id: guestId, name: 'Marina Almeida', email: 'marina@example.test', phone: '', group_id: 'demo-group', group_name: 'Família', party_size: 2, guest_type: 'guest', dietary_notes: '', status: 'active', invitation_token: 'sample-invitation-token' }
const sampleConfig = { theme: (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('tema')) || 'garden', paletteIndex: 0, coverLayout: 'full', coverComposition: 'overlay', coverTextAlign: 'center', coverTextPosition: 'center', coverOverlayOpacity: 35, coverImagePosition: 'center', coverImagePositionDesktop: 'center', coverImagePositionMobile: 'center', giftDisplayMode: 'inline', pixDisplayMode: 'inline', coverImage: 'none', coverPhotoId: null, coverCarouselEnabled: false, coverGallery: [], siteGallery: [], imageAltTexts: {}, siteCarouselEnabled: false, siteCarouselPhotos: [], siteCarouselAutoplay: false, fontScale: 'medium', enabledSections: ['Nossa história', 'Eventos', 'Lista de presentes', 'Confirmação de presença', 'Galeria de fotos'], animationPreset: 'Elegante', fontPair: 'Clássico editorial', language: 'pt-BR', coverMessages: { 'pt-BR': 'Com alegria, convidamos você.' }, storyMessages: { 'pt-BR': 'Nossa história começou com uma conversa que virou planos para a vida toda.' }, shareMessage: '', timeline: [], godparents: [], giftPresentation: {}, sectionContent: {}, sectionLayouts: {}, weddingDetails: { schedule: 'Cerimônia às 16h e recepção às 18h.', menu: 'Jantar servido após a cerimônia.', dressCode: 'Esporte fino' }, guestCamera: { enabled: false, photoLimit: 200 }, pix: { enabled: true, key: 'ana.caio@example.test', holderName: 'Ana e Caio' } }
const demoPhotos = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('fotos-demo')
const demoPhotoIds = Array.from({ length: 6 }, (_, index) => `00000000-0000-4000-8000-00000000000${index + 1}`)
const demoPhotoSvg = (id) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900"><rect width="600" height="900" fill="hsl(${Number(id.slice(-1)) * 50}, 35%, 62%)"/><rect x="12" y="12" width="576" height="876" fill="none" stroke="#fff" stroke-width="12"/><circle cx="300" cy="300" r="110" fill="#fff" opacity=".85"/><rect x="190" y="430" width="220" height="330" rx="60" fill="#fff" opacity=".85"/><text x="300" y="70" font-size="48" text-anchor="middle" fill="#fff">TOPO</text><text x="300" y="870" font-size="48" text-anchor="middle" fill="#fff">BASE</text></svg>`
const withDemoPhotos = (config) => demoPhotos ? { ...config, coverPhotoId: demoPhotoIds[0], siteGallery: demoPhotoIds.slice(1), imageAltTexts: { [demoPhotoIds[0]]: { 'pt-BR': 'Ana e Caio no jardim' }, [demoPhotoIds[1]]: { 'pt-BR': '[decorativa]' } } } : config
const sampleGift = { id: 'demo-gift', title: 'Jogo de jantar', description: 'Para a casa nova', gift_type: 'fixed', fulfillment_type: 'pix_direct', amount_cents: 85000, status: 'active' }
const sampleRsvp = { id: 'demo-rsvp', guest_id: guestId, guest_name: 'Marina Almeida', event_id: eventId, event_name: sampleEvent.name, attendance_status: 'confirmed', party_size: 2, dietary_notes: '', review_status: 'approved', created_at: '2026-10-01T12:00:00.000Z' }
const sampleExpense = { id: 'demo-expense', supplier_name: 'Jardim das Flores', supplier_contact: '', category: 'Espaço', description: 'Cerimônia e recepção', total_amount_cents: 850000, paid_amount_cents: 250000, due_date: '2027-01-15', reminder_enabled: false, status: 'active', payments: [{ id: 'demo-payment', amount_cents: 250000, paid_at: '2026-09-01', notes: 'Sinal demonstrativo' }] }
const sampleTask = { id: 'demo-task', title: 'Confirmar horário da cerimônia', details: 'Chegar com antecedência para as fotos.', due_at: '2027-10-10T12:00:00.000Z', status: 'pending' }
const sampleInvitation = { wedding: { id: weddingId, slug: sampleWedding.slug, partnerOneName: 'Ana', partnerTwoName: 'Caio', eventDate: sampleWedding.event_date, eventTime: sampleWedding.event_time, timezone: sampleWedding.timezone }, guest: { id: guestId, name: sampleGuest.name, partySize: 2, guestType: 'guest' }, events: [{ ...sampleEvent, rsvp: { event_id: eventId, status: 'confirmed', party_size: 1 } }], guestPolicy: { companionsAllowed: true, maxCompanions: 1 }, gifts: [sampleGift], siteConfig: sampleConfig, wallets: { google: false, apple: false } }

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
}

function routeData(path) {
  if (path === '/api/auth/session') {
    const isSuperadmin = window.location.pathname.startsWith('/superadmin')
    return { account: { id: 'demo-account', email: isSuperadmin ? 'admin@example.test' : 'casal@example.test', role: isSuperadmin ? 'superadmin' : 'couple_admin' }, isSuperadmin, mfaEnabled: true, mfaVerified: true }
  }
  if (path === '/api/superadmin/bootstrap/status') return { available: false }
  if (path === '/api/couple/weddings') return { weddings: [sampleWedding] }
  if (path === `/api/couple/weddings/${weddingId}/guests`) return { guests: [sampleGuest] }
  if (path === `/api/couple/weddings/${weddingId}/groups`) return { groups: [{ id: 'demo-group', name: 'Família', group_type: 'family' }] }
  if (path === `/api/couple/weddings/${weddingId}/events`) return { events: [sampleEvent] }
  if (path === `/api/couple/weddings/${weddingId}/rsvps`) return { rsvps: [sampleRsvp] }
  if (path === `/api/couple/weddings/${weddingId}/gifts`) return { gifts: [sampleGift] }
  if (path === `/api/couple/weddings/${weddingId}/expenses`) return { expenses: [sampleExpense] }
  if (path === `/api/couple/weddings/${weddingId}/members`) return { members: [{ id: 'demo-member', email: 'equipe@example.test', display_name: 'Equipe de cerimônia', role: 'event_staff', status: 'active' }] }
  if (path === `/api/couple/weddings/${weddingId}/event-assignments`) return { assignments: [] }
  if (path === `/api/couple/weddings/${weddingId}/godparent-tasks`) return { tasks: [sampleTask] }
  if (path === `/api/couple/weddings/${weddingId}/site-config`) return { draft: withDemoPhotos(sampleConfig), published: sampleConfig, publishedAt: '2026-10-01T12:00:00.000Z' }
  if (path === `/api/couple/weddings/${weddingId}/guest-policy`) return { policy: { companionsAllowed: true, maxCompanions: 1 } }
  if (path === `/api/couple/weddings/${weddingId}/attendance-requests`) return { requests: [], companions: [] }
  if (path === `/api/couple/weddings/${weddingId}/guest-authorizations`) return { authorizations: [] }
  if (path === `/api/couple/weddings/${weddingId}/published`) return { siteConfig: sampleConfig, events: [sampleEvent], publishedAt: '2026-10-01T12:00:00.000Z' }
  if (path === `/api/couple/weddings/${weddingId}/photos`) return { photos: [] }
  if (path === `/api/couple/weddings/${weddingId}/attendance-summary`) return { events: [{ id: eventId, name: sampleEvent.name, confirmed: 42, arrived: 31, extras: 2, guests: [{ name: 'Marina Almeida', checked_in_at: '2027-10-16 19:05:00' }, { name: 'Rafael Souza', checked_in_at: null }], walkIns: [{ name: 'Visitante de exemplo', party_size: 2, checked_in_at: '2027-10-16 20:10:00' }] }] }
  if (path === '/api/auth/team-invitation-preview') return { email: 'portaria@example.test', role: 'checkin_staff', requiresLogin: true, activated: true }
  if (path === `/api/couple/weddings/${weddingId}/camera-link`) return { enabled: true, published: true, limit: 200, saved: 0, token: 'exemplo-qr-code-de-demonstracao' }
  if (path === '/api/public/camera/open') return { partnerOneName: 'Ana', partnerTwoName: 'Caio', remaining: 200 }
  if (path === '/api/public/camera/session') return { session: 'sessao-de-demonstracao' }
  if (path === '/api/public/camera/photos') return { saved: true, remaining: 199 }
  if (path === `/api/couple/weddings/${weddingId}/site-media`) return { media: demoPhotos ? demoPhotoIds.map((id) => ({ id, mediaType: 'image', contentType: 'image/svg+xml', originalName: 'IMG_0001.jpg' })) : [] }
  if (path === '/api/invitation') return sampleInvitation
  if (path === '/api/invitation/pass') return { name: sampleInvitation.guest.name, couple: 'Ana e Caio', events: [{ id: eventId, name: sampleEvent.name, startsAt: sampleEvent.starts_at, venueName: sampleEvent.venue_name, status: 'confirmed', checkedInAt: null }] }
  if (path === '/api/invitation/companions') return { companions: [] }
  if (path === '/api/invitation/photos') return { photos: [], limit: 200, remaining: 200 }
  if (path === '/api/godparent/tasks') return { tasks: [sampleTask] }
  if (path === '/api/public/weddings/ana-e-caio') return { wedding: sampleInvitation.wedding, siteConfig: sampleConfig, events: [sampleEvent], gifts: [sampleGift, ...['Jantar romântico|25000', 'Passeio de barco|30000', 'Cafeteira|30000', 'Jogo de toalhas|18000', 'Noite de cinema|10000'].map((entry, index) => ({ ...sampleGift, id: `demo-gift-${index + 2}`, title: entry.split('|')[0], amount_cents: Number(entry.split('|')[1]) }))], guestPolicy: { companionsAllowed: true, maxCompanions: 1 } }
  if (path === '/api/staff/events') return { events: [sampleEvent] }
  if (path === `/api/staff/events/${eventId}/guests`) return { guests: [{ ...sampleGuest, attendance_status: 'confirmed', checked_in_at: null }], walkIns: [] }
  if (path === `/api/staff/events/${eventId}/offline-roster`) return { guests: [sampleGuest], walkIns: [] }
  if (path === '/api/superadmin/overview') return { weddings: { active: 1, total: 1 }, accounts: { active: 1, total: 1 }, guests: { total: 2 }, audit: [], auditTotal: 0, auditPage: 1, auditHasMore: false }
  if (path === '/api/superadmin/accounts') return { accounts: [{ id: 'demo-account', email: 'casal@example.test', wedding_count: 1, status: 'active', email_verified_at: '2026-10-01T12:00:00.000Z', created_at: '2026-09-01T12:00:00.000Z', last_login_at: '2026-10-20T12:00:00.000Z' }], hasMore: false }
  if (path === '/api/superadmin/weddings') return { weddings: [sampleWedding], hasMore: false }
  return null
}

export function installDevelopmentAccessSimulator() {
  window.__APP_DEMO_MODE__ = true
  const originalFetch = window.fetch.bind(window)
  window.localStorage.removeItem('wedding-staff-locked')
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, window.location.origin)
    if (!url.pathname.startsWith('/api/')) return originalFetch(input, init)
    const path = url.pathname
    const method = String(init.method || (input instanceof Request ? input.method : 'GET')).toUpperCase()
    if (method === 'PUT' && path === `/api/couple/weddings/${weddingId}/site-config` && typeof init.body === 'string') return json({ draft: JSON.parse(init.body) })
    if (method === 'POST' && path.endsWith('/invitation-token')) return json({ accessUrl: `${window.location.origin}/convidado#convite/exemplo-de-demonstracao`, renewed: false })
    const data = routeData(path)
    if (data) return json(data)
    if (demoPhotos && path.startsWith('/api/site-media/')) return new Response(demoPhotoSvg(path.slice('/api/site-media/'.length)), { headers: { 'Content-Type': 'image/svg+xml' } })
    if (path === '/api/site-media/' || path.startsWith('/api/site-media/')) return new Response(null, { status: 404 })
    if (method !== 'GET' && method !== 'HEAD') return json({ ok: true, demo: true })
    return json({})
  }
}
