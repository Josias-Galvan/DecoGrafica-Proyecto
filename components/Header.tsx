'use client'

import Link from 'next/link'
import { useCart } from '@/lib/cart'

export function Logo() {
  return (
    <svg viewBox="0 0 190 70" aria-hidden="true">
      <g strokeLinecap="round" strokeWidth="7">
        <path d="M70 52 L104 6" stroke="#00b4e6" />
        <path d="M84 58 L122 8" stroke="#7b2ff7" />
        <path d="M100 60 L138 10" stroke="#e6007e" />
        <path d="M118 58 L152 14" stroke="#ff7a00" />
        <path d="M136 56 L164 18" stroke="#ffd200" />
        <path d="M152 54 L174 24" stroke="#3ccf4e" />
      </g>
      <text x="6" y="34" fontFamily="Kaushan Script,cursive" fontSize="30" fill="currentColor" stroke="var(--bg)" strokeWidth="5" paintOrder="stroke">Deco</text>
      <text x="34" y="64" fontFamily="Kaushan Script,cursive" fontSize="30" fill="currentColor" stroke="var(--bg)" strokeWidth="5" paintOrder="stroke">Grafica</text>
    </svg>
  )
}

export default function Header() {
  const { count } = useCart()
  return (
    <header className="hdr">
      <div className="wrap">
        <Link className="logo" href="/" aria-label="Deco Gráfica, inicio">
          <Logo />
        </Link>
        <nav className="nav">
          <Link href="/productos">Productos</Link>
          <Link href="/productos?cat=Carteles%20en%20V">Carteles en V</Link>
          <Link href="/#a-medida">Trabajos a medida</Link>
          <Link href="/#contacto">Contacto</Link>
        </nav>
        <Link className="cartbtn" href="/carrito" aria-label={`Carrito, ${count} productos`}>
          Carrito <span suppressHydrationWarning>{count}</span>
        </Link>
      </div>
      <div className="streak" />
    </header>
  )
}
