import Link from 'next/link'
import './home.css'
import HeroSign from '@/components/HeroSign'
import ProductCard from '@/components/ProductCard'
import { categoriesOf, getCatalog } from '@/lib/catalog'
import { SERVICES, SHIPPING, formatARS, waLink } from '@/lib/config'

export const revalidate = 300

const SC = ['#00b4e6', '#7b2ff7', '#e6007e', '#ff7a00', '#ffd200', '#3ccf4e']

export default async function Home() {
  const products = await getCatalog()
  const cats = categoriesOf(products)
  const vSign = products.find((p) => /cartel en v/i.test(p.title))
  const featured = products.slice(0, 8)

  return (
    <>
      <section className="band home-hero">
        <HeroSign productSlug={vSign?.slug} />
      </section>
      <div className="streak" />

      <section className="band">
        <div className="wrap">
          <div className="sec-hd">
            <div>
              <h2>Productos</h2>
              <p>
                Pagás online con Mercado Pago: tarjeta, débito o dinero en cuenta. Envío gratis por zona desde {formatARS(SHIPPING.freeFrom)}.
              </p>
            </div>
            <Link className="btn ghost" href="/productos">
              Ver todo ({products.length})
            </Link>
          </div>
          <div className="cats">
            {cats.map((c) => (
              <Link key={c.name} href={`/productos?cat=${encodeURIComponent(c.name)}`}>
                {c.name} <small>{c.count}</small>
              </Link>
            ))}
          </div>
          <div className="grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section id="a-medida" className="band svc-band">
        <div className="wrap">
          <div className="sec-hd">
            <div>
              <h2>Trabajos a medida</h2>
              <p>Estos trabajos dependen de las medidas y del lugar donde van. Consultanos por WhatsApp y te pasamos el presupuesto.</p>
            </div>
          </div>
          <div className="svc">
            {SERVICES.map((s, i) => (
              <a key={s} href={waLink(`Hola Deco Gráfica! Quiero consultar por: ${s}`)} target="_blank" rel="noopener" style={{ borderLeftColor: SC[i % SC.length] }}>
                {s}
                <span>Consultar</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 style={{ fontSize: 'clamp(30px,3.6vw,44px)', marginBottom: 20 }}>Cómo comprar</h2>
          <div className="steps">
            <div><b>1</b><h3>Elegí</h3><p>El producto, el diseño de tu rubro y la cantidad.</p></div>
            <div><b>2</b><h3>Pagá online</h3><p>Con Mercado Pago, en cuotas o con dinero en cuenta.</p></div>
            <div><b>3</b><h3>Aprobá el diseño</h3><p>Te escribimos con la prueba antes de imprimir.</p></div>
            <div><b>4</b><h3>Recibí o retirá</h3><p>Envío por zona, retiro en el taller o a coordinar.</p></div>
          </div>
        </div>
      </section>
    </>
  )
}
