import { SHIPPING, formatARS } from './config'
import type { ShippingMethod } from './types'

export type ShippingChoice = { method: ShippingMethod; zoneId?: string }

// Se usa igual en el carrito (para mostrar) y en el servidor (para cobrar).
export function quoteShipping(choice: ShippingChoice, subtotal: number) {
  if (choice.method === 'retiro') {
    if (!SHIPPING.pickup.enabled) return null
    return { method: 'retiro' as const, label: SHIPPING.pickup.label, cost: 0 }
  }
  if (choice.method === 'coordinar') {
    if (!SHIPPING.coordinate.enabled) return null
    return { method: 'coordinar' as const, label: SHIPPING.coordinate.label, cost: 0 }
  }
  const zone = SHIPPING.zones.find((z) => z.id === choice.zoneId)
  if (!zone) return null
  const free = subtotal >= SHIPPING.freeFrom
  return {
    method: 'zona' as const,
    zoneId: zone.id,
    label: `Envío a ${zone.label}${free ? ' (gratis)' : ''}`,
    cost: free ? 0 : zone.cost,
  }
}

export const freeShippingHint = (subtotal: number) =>
  subtotal >= SHIPPING.freeFrom
    ? 'Tenés envío gratis por zona.'
    : `Te faltan ${formatARS(SHIPPING.freeFrom - subtotal)} para el envío gratis.`
