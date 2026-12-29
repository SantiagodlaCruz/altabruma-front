import type { ShippingAddressPayload } from '~/types/shop'

export interface ShippingCarrierPreset {
  key: string
  label: string
  shortLabel: string
  providerType: 'manual_external_platform' | 'local_own_delivery'
  carrierName: string
  buildUrl?: (trackingNumber: string) => string
}

export const SHIPPING_CARRIER_PRESETS: ShippingCarrierPreset[] = [
  {
    key: 'dhl',
    label: 'DHL Express',
    shortLabel: 'DHL',
    providerType: 'manual_external_platform',
    carrierName: 'DHL Express',
    buildUrl: (t) =>
      `https://www.dhl.com/mx-es/home/rastreo.html?tracking-id=${encodeURIComponent(t)}`,
  },
  {
    key: 'estafeta',
    label: 'Estafeta',
    shortLabel: 'Estafeta',
    providerType: 'manual_external_platform',
    carrierName: 'Estafeta',
    buildUrl: (t) =>
      `https://www.estafeta.com/rastreo?guia=${encodeURIComponent(t)}`,
  },
  {
    key: 'fedex',
    label: 'FedEx',
    shortLabel: 'FedEx',
    providerType: 'manual_external_platform',
    carrierName: 'FedEx',
    buildUrl: (t) =>
      `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(t)}`,
  },
  {
    key: 'jt',
    label: 'J&T Express',
    shortLabel: 'J&T',
    providerType: 'manual_external_platform',
    carrierName: 'J&T Express',
    buildUrl: (t) =>
      `https://www.jtexpress.mx/trajectoryQuery?waybillNo=${encodeURIComponent(t)}`,
  },
  {
    key: 'paquetexpress',
    label: 'Paquetexpress',
    shortLabel: 'Paquetexpress',
    providerType: 'manual_external_platform',
    carrierName: 'Paquetexpress',
    buildUrl: (t) =>
      `https://www.paquetexpress.com.mx/rastreo/${encodeURIComponent(t)}`,
  },
  {
    key: '99minutos',
    label: '99Minutos',
    shortLabel: '99Minutos',
    providerType: 'manual_external_platform',
    carrierName: '99Minutos',
    buildUrl: (t) =>
      `https://tracking.99minutos.com/search/${encodeURIComponent(t)}`,
  },
  {
    key: 'correos',
    label: 'Correos de México',
    shortLabel: 'Correos MX',
    providerType: 'manual_external_platform',
    carrierName: 'Correos de México',
    buildUrl: () =>
      'https://www.correosdemexico.gob.mx/SSLServicios/ConsultaCP/Seguimiento.aspx',
  },
  {
    key: 'local',
    label: 'Entrega Local Altabruma',
    shortLabel: 'Entrega Local',
    providerType: 'local_own_delivery',
    carrierName: 'Entrega Local Altabruma',
  },
  {
    key: 'custom',
    label: 'Otra paquetería',
    shortLabel: 'Otra',
    providerType: 'manual_external_platform',
    carrierName: '',
  },
]

export const SHIPMENT_STATUS_OPTIONS = [
  { value: 'label_created', label: 'Guía Creada' },
  { value: 'pickup_scheduled', label: 'Recolección Programada' },
  { value: 'picked_up', label: 'Recolectado' },
  { value: 'in_transit', label: 'En Tránsito' },
  { value: 'out_for_delivery', label: 'En Ruta de Entrega' },
  { value: 'delivered', label: 'Entregado' },
  { value: 'delivery_attempt_failed', label: 'Intento Fallido' },
  { value: 'exception', label: 'Incidencia / Excepción' },
  { value: 'returned_to_sender', label: 'Devuelto a Origen' },
]

export function buildCarrierTrackingUrl(presetKey: string, trackingNumber: string): string {
  const clean = trackingNumber.trim()
  if (!clean) return ''
  const preset = SHIPPING_CARRIER_PRESETS.find((p) => p.key === presetKey)
  if (!preset?.buildUrl) return ''
  return preset.buildUrl(clean)
}

export function resolvePublicTrackingUrl(
  carrierName: string | null | undefined,
  trackingNumber: string | null | undefined,
  explicitUrl?: string | null
): string | null {
  if (explicitUrl && explicitUrl.trim()) {
    return explicitUrl.trim()
  }

  const cleanNumber = trackingNumber?.trim()
  if (!cleanNumber) return null

  const normalizedCarrier = (carrierName || '').toLowerCase()
  if (!normalizedCarrier || normalizedCarrier.includes('local')) {
    return null
  }

  const match = SHIPPING_CARRIER_PRESETS.find((preset) => {
    if (!preset.buildUrl) return false
    const key = preset.key.toLowerCase()
    const short = preset.shortLabel.toLowerCase()
    const full = preset.carrierName.toLowerCase()
    return (
      normalizedCarrier.includes(key)
      || (short && normalizedCarrier.includes(short))
      || (full && normalizedCarrier.includes(full))
    )
  })

  return match?.buildUrl ? match.buildUrl(cleanNumber) : null
}

export function formatAddressForClipboard(
  address: Partial<ShippingAddressPayload> | null | undefined,
  fallbackCustomer?: { name?: string | null; phone?: string | null },
  orderNumber?: string
): string {
  const lines: string[] = []
  if (orderNumber) lines.push(`Pedido: ${orderNumber}`)

  const recipient = address?.recipient_name || fallbackCustomer?.name
  if (recipient) lines.push(`Recibe: ${recipient}`)

  const phone = address?.recipient_phone || fallbackCustomer?.phone
  if (phone) lines.push(`Tel: ${phone}`)

  const streetParts = [address?.street, address?.ext_number].filter(Boolean).join(' ')
  if (streetParts) {
    const intPart = address?.int_number ? `, Int. ${address.int_number}` : ''
    lines.push(`${streetParts}${intPart}`)
  }

  const colonyParts = [
    address?.neighborhood ? `Col. ${address.neighborhood}` : '',
    address?.postal_code ? `CP ${address.postal_code}` : '',
  ]
    .filter(Boolean)
    .join(', ')
  if (colonyParts) lines.push(colonyParts)

  const cityState = [address?.city, address?.state_name].filter(Boolean).join(', ')
  if (cityState) lines.push(cityState)

  if (address?.delivery_references) {
    lines.push(`Referencias: ${address.delivery_references}`)
  }

  return lines.join('\n')
}

export function shipmentStatusBadgeClasses(status: string): string {
  switch (status) {
    case 'delivered':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
    case 'in_transit':
    case 'out_for_delivery':
    case 'picked_up':
    case 'label_created':
    case 'pickup_scheduled':
      return 'bg-primary/15 text-primary border-primary/40'
    case 'delivery_attempt_failed':
    case 'exception':
    case 'returned_to_sender':
    case 'cancelled':
      return 'bg-error-container/35 text-error border-error/45'
    default:
      return 'bg-surface-container-highest text-silver border-outline-variant/30'
  }
}

export function isIssueShipmentStatus(status: string): boolean {
  return ['delivery_attempt_failed', 'exception', 'returned_to_sender'].includes(status)
}
