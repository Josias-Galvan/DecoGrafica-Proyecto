'use client'

import { useState } from 'react'
import Link from 'next/link'

const COLORS = ['#e6007e', '#7b2ff7', '#00b4e6', '#0a7f3f', '#d6001c', '#141414']

function split(s: string): [string, string] {
  const w = s.trim().split(/\s+/)
  if (s.length <= 12 || w.length < 2) return [s, '']
  let a = ''
  while (w.length && (a + ' ' + w[0]).trim().length <= Math.ceil(s.length / 2)) a = (a + ' ' + w.shift()).trim()
  if (!a) a = w.shift() || ''
  return [a, w.join(' ')]
}

export default function HeroSign({ productSlug }: { productSlug?: string }) {
  const [name, setName] = useState('Verdulería Don Luis')
  const [line, setLine] = useState('Frutas y verduras frescas')
  const [color, setColor] = useState(COLORS[0])
  const [a, b] = split(name || 'Tu negocio')

  return (
    <div className="hero">
      <div>
        <p className="kick">Publicidad &amp; Deco Hogar</p>
        <h1>Tu cartel en V, listo para sacar a la vereda</h1>
        <p className="lead">
          Carteles, lonas para comercios, fondos fotográficos y deco para el hogar. Comprá online, pagá con Mercado Pago y te
          mandamos el diseño para aprobar antes de imprimir.
        </p>
        <div className="try">
          <label htmlFor="tName">Probá el nombre de tu negocio</label>
          <div className="row">
            <input id="tName" maxLength={22} value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre del negocio" />
            <input id="tLine" maxLength={30} value={line} onChange={(e) => setLine(e.target.value)} aria-label="Frase del cartel" />
          </div>
          <div className="row">
            <div className="chips" aria-label="Color de fondo">
              {COLORS.map((c, i) => (
                <button key={c} type="button" style={{ background: c }} aria-label={`Fondo color ${i + 1}`} aria-pressed={c === color} onClick={() => setColor(c)} />
              ))}
            </div>
            <Link className="btn m" href={productSlug ? `/producto/${productSlug}` : '/productos'}>
              Ver carteles en V
            </Link>
          </div>
        </div>
      </div>
      <svg className="scene" viewBox="0 0 640 520" role="img" aria-label="Frente de un local con un cartel en V de madera en la vereda">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe3f3" /><stop offset="1" stopColor="#ffd8a8" /></linearGradient>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9ecf8" /><stop offset="1" stopColor="#74c1e0" /></linearGradient>
          <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b9783f" /><stop offset="1" stopColor="#8a5226" /></linearGradient>
        </defs>
        <rect width="640" height="520" fill="url(#sky)" />
        <g strokeLinecap="round" strokeWidth="22" opacity=".9">
          <path d="M470 120 L560 -10" stroke="#00b4e6" /><path d="M510 140 L610 0" stroke="#7b2ff7" /><path d="M556 150 L650 20" stroke="#e6007e" /><path d="M600 150 L660 70" stroke="#ffd200" />
        </g>
        <rect x="40" y="60" width="420" height="380" fill="#fbf8f1" />
        <rect x="40" y="60" width="420" height="12" fill="#e7e0cf" />
        <rect x="60" y="96" width="380" height="70" fill="#2b2b2b" />
        <text x="250" y="141" textAnchor="middle" fontFamily="Archivo Black,sans-serif" fontSize={name.length > 18 ? 24 : 28} fill="#fff">{name || 'Tu negocio'}</text>
        <rect x="60" y="180" width="380" height="260" fill="#333" />
        <rect x="76" y="196" width="170" height="226" fill="url(#glass)" />
        <path d="M76 196 L150 196 L76 300 Z" fill="#fff" opacity=".25" />
        <rect x="260" y="196" width="100" height="244" fill="#5b3a22" />
        <rect x="266" y="202" width="88" height="130" fill="url(#glass)" />
        <circle cx="344" cy="390" r="5" fill="#ffd200" />
        <rect x="374" y="196" width="52" height="226" fill="url(#glass)" />
        <rect x="90" y="374" width="70" height="48" fill="#c8894b" /><rect x="90" y="374" width="70" height="8" fill="#a86c34" />
        <circle cx="106" cy="368" r="11" fill="#e83a2a" /><circle cx="126" cy="366" r="11" fill="#f07b1d" /><circle cx="146" cy="369" r="10" fill="#e83a2a" />
        <rect x="168" y="382" width="70" height="40" fill="#c8894b" /><rect x="168" y="382" width="70" height="7" fill="#a86c34" />
        <circle cx="184" cy="376" r="10" fill="#6cbf3a" /><circle cx="203" cy="374" r="10" fill="#7ccf45" /><circle cx="222" cy="376" r="10" fill="#6cbf3a" />
        <rect x="0" y="440" width="640" height="80" fill="#d8d1c0" />
        <rect x="0" y="440" width="640" height="6" fill="#bdb5a1" />
        <path d="M0 484 H640" stroke="#c4bca8" strokeWidth="2" />
        <ellipse cx="510" cy="502" rx="118" ry="10" fill="#000" opacity=".18" />
        <path d="M476 252 L410 500 L426 500 L486 256 Z" fill="#6e401c" />
        <path d="M570 252 L634 500 L618 500 L560 256 Z" fill="#6e401c" />
        <path d="M434 240 L586 240 L614 498 L406 498 Z" fill="url(#wood)" />
        <path d="M445 253 L575 253 L599 485 L421 485 Z" fill={color} />
        <rect x="497" y="230" width="26" height="14" rx="3" fill="#6e401c" />
        <text x="510" y={b ? 338 : 352} textAnchor="middle" fontFamily="Archivo Black,sans-serif" fontSize="24" fill="#fff">{a}</text>
        <text x="510" y="368" textAnchor="middle" fontFamily="Archivo Black,sans-serif" fontSize="24" fill="#fff">{b}</text>
        <rect x="452" y="386" width="116" height="3" fill="#ffd200" />
        <text x="510" y="420" textAnchor="middle" fontFamily="Archivo,sans-serif" fontWeight="700" fontSize="14" fill="#ffd200">{line}</text>
        <text x="510" y="466" textAnchor="middle" fontFamily="Archivo,sans-serif" fontSize="12" fill="#fff" opacity=".9">95 × 63 cm · doble faz</text>
      </svg>
    </div>
  )
}
