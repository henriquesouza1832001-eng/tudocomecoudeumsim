export const GIFT_PHOTOS = [
  'jantar-romantico', 'passeio-de-barco', 'cafe-da-manha-na-cama', 'uma-noite-de-hospedagem', 'passeio-e-fotos-da-viagem',
  'jogo-de-toalhas', 'jogo-de-lencois', 'conjunto-de-panelas', 'aspirador-de-po', 'cortinas-da-sala',
  'jogo-de-pratos', 'jogo-de-talheres', 'cafeteira', 'liquidificador', 'tacas-e-copos',
  'noite-de-cinema', 'curso-para-fazer-juntos', 'fim-de-semana-fora', 'sessao-de-fotos-do-casal', 'edredom-e-cobertor',
  'travesseiros', 'abajur-de-cabeceira', 'cortina-blackout', 'diaria-em-pousada-na-praia', 'passeio-de-lancha',
  'jantar-com-os-pes-na-areia', 'aluguel-de-buggy', 'massagem-para-o-casal', 'passagem-aerea-parte-do-valor', 'passeio-guiado-pela-cidade',
  'jantar-em-restaurante-tipico', 'seguro-viagem', 'passeio-de-trem-panoramico', 'kit-churrasco', 'jogo-de-tacas-de-vinho',
  'tabua-de-frios', 'caixa-termica', 'cota-simbolica', 'cafezinho-da-manha', 'pizza-de-comemoracao',
  'buque-de-flores', 'vale-presente-da-casa', 'cota-da-lua-de-mel', 'cota-para-a-casa-nova', 'kit-de-toalhas',
  'presente',
  'jogo-de-vasilhas',
  'potes-hermeticos',
  'assadeiras-de-vidro',
  'escorredor-de-louca',
  'formas-para-bolo',
  'organizadores-de-armario',
  'micro-ondas',
  'air-fryer',
  'batedeira',
  'sanduicheira',
  'ferro-de-passar',
  'ventilador',
  'chaleira-eletrica',
  'varal-de-roupas',
  'kit-de-limpeza',
  'maquina-de-lavar',
  'tapete-da-sala',
  'almofadas-decorativas',
  'quadros-decorativos',
  'vasos-com-plantas',
  'espelho-decorativo',
  'kit-para-o-banheiro',
  'perfumes-para-o-casal',
  'relogio-de-pulso',
  'oculos-de-sol',
  'pijamas-do-casal',
  'par-de-tenis',
  'fone-de-ouvido',
  'mala-de-viagem',
  'mochila-de-viagem',
  'necessaire',
  'dia-de-beleza-da-noiva',
  'barbearia-do-noivo',
  'secador-de-cabelo',
  'roupao-do-casal',
  'kit-de-cuidados-com-a-pele',
]

const SIMILAR = [
  [/vasilha|tigela|pote|bacia/i, 'jogo-de-vasilhas'],
  [/mala|bagagem/i, 'mala-de-viagem'],
  [/perfume/i, 'perfumes-para-o-casal'],
  [/rel[oó]gio/i, 'relogio-de-pulso'],
  [/t[eê]nis|sapato/i, 'par-de-tenis'],
  [/pijama/i, 'pijamas-do-casal'],
  [/tapete/i, 'tapete-da-sala'],
  [/almofada/i, 'almofadas-decorativas'],
  [/quadro/i, 'quadros-decorativos'],
  [/planta|vaso/i, 'vasos-com-plantas'],
  [/espelho/i, 'espelho-decorativo'],
  [/lavar|lavadora/i, 'maquina-de-lavar'],
  [/limpeza|faxina/i, 'kit-de-limpeza'],
  [/micro-?ondas/i, 'micro-ondas'],
  [/lua de mel|viagem/i, 'cota-da-lua-de-mel'],
  [/jantar|prato|lou[cç]a|aparelho de jantar/i, 'jogo-de-pratos'],
  [/talher|faqueiro/i, 'jogo-de-talheres'],
  [/panela|frigideira|cozinha/i, 'conjunto-de-panelas'],
  [/caf[eé]/i, 'cafeteira'],
  [/ta[cç]a|copo|vinho|bar\b/i, 'tacas-e-copos'],
  [/toalha|banho/i, 'jogo-de-toalhas'],
  [/len[cç]ol|cama|quarto/i, 'jogo-de-lencois'],
  [/churras/i, 'kit-churrasco'],
  [/flor/i, 'buque-de-flores'],
  [/foto/i, 'sessao-de-fotos-do-casal'],
  [/cinema|filme/i, 'noite-de-cinema'],
  [/casa/i, 'cota-para-a-casa-nova'],
  [/contribui|pix|ajuda|cota/i, 'cota-simbolica'],
]

export function giftSlug(title) {
  return String(title || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export const giftPhotoPath = (name) => `/images/presentes/${name}.webp`

export function giftPhotoFor(title) {
  const slug = giftSlug(title)
  if (GIFT_PHOTOS.includes(slug)) return giftPhotoPath(slug)
  const similar = SIMILAR.find(([pattern]) => pattern.test(title || ''))
  return giftPhotoPath(similar ? similar[1] : 'presente')
}
