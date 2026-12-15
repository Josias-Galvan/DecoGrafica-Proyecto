import type { Product, Variant } from './types'

// Catálogo inicial con productos de precio fijo de la tienda de Mercado Libre.
// Se reemplaza al importar el catálogo completo desde /admin.
const RUBROS = ['Verdulería', 'Kiosco', 'Carnicería', 'Barbería', 'Heladería', 'Pet shop', 'Hamburguesería', 'Fiambrería', 'Ferretería']

const designs = (id: string, price: number, list = RUBROS): Variant[] =>
  list.map((r, i) => ({ id: `${id}-${i}`, label: `Diseño: ${r}`, price, stock: 10, images: [] }))

export const SEED: Product[] = [
  {
    id: 'seed-v-madera',
    slug: 'cartel-en-v-madera-lona-impresa-95x63',
    title: 'Cartel en V de madera con lona impresa 95x63 cm',
    price: 76370,
    category: 'Carteles en V',
    images: [],
    description:
      'Caballete de madera con lona impresa de los dos lados, listo para sacar a la vereda. Elegí el diseño de tu rubro y lo personalizamos con el nombre de tu negocio. Antes de imprimir te mandamos la prueba para aprobar.',
    variants: designs('seed-v-madera', 76370),
    stock: 10,
  },
  {
    id: 'seed-v-nolum',
    slug: 'cartel-comercial-en-v-no-luminoso-95x63',
    title: 'Cartel comercial en V no luminoso 95x63 cm',
    price: 81900,
    category: 'Carteles en V',
    images: [],
    description: 'Cartel comercial tipo caballete, doble faz, con diseño por rubro y el nombre de tu negocio.',
    variants: designs('seed-v-nolum', 81900, ['Verdulería', 'Kiosco', 'Carnicería', 'Heladería', 'Fiambrería', 'Hamburguesería']),
    stock: 10,
  },
  {
    id: 'seed-lona-180',
    slug: 'cartel-comercial-lona-impresa-180x50',
    title: 'Cartel comercial lona impresa 180x50 cm',
    price: 40948,
    category: 'Lonas para comercios',
    images: [],
    description: 'Lona impresa full color con ojales, para el frente del local. Más de 75 diseños por rubro.',
    variants: designs('seed-lona-180', 40948),
    stock: 10,
  },
  {
    id: 'seed-lona-6oj',
    slug: 'gigantografia-comercial-lona-6-ojales-180x50',
    title: 'Gigantografía comercial lona con 6 ojales 180x50 cm',
    price: 66286,
    category: 'Lonas para comercios',
    images: [],
    description: 'Gigantografía en lona con 6 ojales, lista para colgar.',
    variants: [],
    stock: 10,
  },
  {
    id: 'seed-lona-kiosco',
    slug: 'lona-maxi-kiosco-180x50',
    title: 'Lona Maxi Kiosco 180x50 cm',
    price: 28721,
    category: 'Lonas para comercios',
    images: [],
    description: 'Lona impresa para kiosco, con ojales.',
    variants: [],
    stock: 10,
  },
  {
    id: 'seed-fondo-1x1',
    slug: 'fondo-fotografico-madera-1x1',
    title: 'Fondo fotográfico madera con betas 1x1 m',
    price: 21035,
    category: 'Fondos fotográficos',
    images: [],
    description: 'Fondo fotográfico impreso símil madera, ideal para fotos de producto.',
    variants: [],
    stock: 10,
  },
]
