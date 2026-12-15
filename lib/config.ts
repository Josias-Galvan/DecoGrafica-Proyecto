// Datos del negocio. Editá este archivo para cambiar contacto, envíos o retiro.

export const SHOP = {
  name: 'Deco Gráfica',
  tagline: 'Publicidad & Deco Hogar',
  whatsapp: '5491166308659', // con código de país, sin + ni espacios
  whatsappShown: '11 6630-8659',
  instagram: 'decografica.publicidad',
  email: 'deco_grafica@hotmail.com',
  mercadoLibre: 'https://www.mercadolibre.com.ar/pagina/decograficapublicidad',
}

// ⚠️ VALORES DE EJEMPLO: reemplazar por los reales antes de abrir la tienda.
export const SHIPPING = {
  zones: [
    { id: 'caba', label: 'CABA', cost: 6000 },
    { id: 'gba', label: 'GBA (conurbano)', cost: 8500 },
    { id: 'interior', label: 'Interior del país', cost: 14000 },
  ],
  freeFrom: 150000, // envío gratis por zona desde este subtotal
  pickup: {
    enabled: true,
    label: 'Retiro en el taller',
    detail: 'Dirección y horario a confirmar por WhatsApp',
  },
  coordinate: {
    enabled: true,
    label: 'Envío a coordinar después de pagar',
    detail: 'Para productos grandes o destinos fuera de zona. Te escribimos para acordar costo y forma de envío.',
  },
}

// Trabajos que dependen de medidas: se consultan por WhatsApp, no se venden online.
export const SERVICES = [
  'Gigantografía y plotter',
  'Banners',
  'Calcomanías',
  'Decoración vehicular',
  'Cartelería',
  'Deco hogar',
  'Fondos para fotógrafos',
  'Biombos y divisores',
  'Vinilos decorativos',
  'Interiores, mesadas y mesas',
  'Fondos para candy bar',
]

export const waLink = (text: string) =>
  `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`

export const siteUrl = () =>
  (process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
    'http://localhost:3000').replace(/\/$/, '')

export const formatARS = (n: number) => '$' + Math.round(n).toLocaleString('es-AR')
