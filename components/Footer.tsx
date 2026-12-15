import { SHOP, waLink } from '@/lib/config'

export default function Footer() {
  return (
    <footer id="contacto" className="ftr band">
      <div className="wrap cols">
        <div>
          <h2>Deco Gráfica</h2>
          <p>{SHOP.tagline}.</p>
          <p>
            También estamos en{' '}
            <a style={{ color: 'var(--y)' }} href={SHOP.mercadoLibre}>
              nuestra tienda de Mercado Libre
            </a>
            .
          </p>
          <p style={{ marginTop: 16, fontSize: 14 }}>Pagos procesados por Mercado Pago.</p>
        </div>
        <div className="contact">
          <a href={waLink('Hola Deco Gráfica! Tengo una consulta.')}>
            <i style={{ background: 'var(--wa)' }}>W</i>
            {SHOP.whatsappShown}
          </a>
          <a href={`https://www.instagram.com/${SHOP.instagram}/`}>
            <i style={{ background: 'linear-gradient(45deg,#ff7a00,#e6007e,#7b2ff7)' }}>@</i>
            {SHOP.instagram}
          </a>
          <a href={`mailto:${SHOP.email}`}>
            <i style={{ background: 'var(--m)' }}>✉</i>
            {SHOP.email}
          </a>
        </div>
      </div>
      <div className="streak" />
    </footer>
  )
}
