import type { Metadata, Viewport } from 'next'
import './globals.css'
import { CartProvider } from '@/lib/cart'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { siteUrl } from '@/lib/config'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Deco Gráfica · Publicidad & Deco Hogar', template: '%s · Deco Gráfica' },
  description:
    'Carteles en V, lonas para comercios, gigantografías, vinilos y deco hogar. Comprá online y pagá con Mercado Pago.',
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Archivo+Black&family=Archivo:wght@400;600;700&display=swap"
        />
      </head>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  )
}
