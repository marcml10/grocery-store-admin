import type { OrderItemStatus, OrderStatus, RefundReason } from './types.ts'

export type BadgeTone = 'success' | 'warning' | 'info' | 'error' | 'neutral'

export interface StatusMeta {
  label: string
  tone: BadgeTone
}

// Map-based O(1) lookups (js-index-maps / js-set-map-lookups)
export const ORDER_STATUS_META: ReadonlyMap<OrderStatus, StatusMeta> = new Map([
  ['PLACED', { label: 'Placed', tone: 'info' }],
  ['PACKING', { label: 'Packing', tone: 'warning' }],
  ['READY', { label: 'Ready for Pickup', tone: 'success' }],
  ['PICKED_UP', { label: 'Picked Up', tone: 'neutral' }],
])

export const ITEM_STATUS_META: ReadonlyMap<OrderItemStatus, StatusMeta> = new Map([
  ['PENDING', { label: 'Pending', tone: 'neutral' }],
  ['PACKED', { label: 'Packed', tone: 'success' }],
  ['UNAVAILABLE', { label: 'Unavailable', tone: 'error' }],
])

export const REFUND_REASON_LABELS: ReadonlyMap<RefundReason, string> = new Map([
  ['OUT_OF_STOCK', 'Out of stock'],
  ['DAMAGED', 'Damaged on shelf'],
  ['SHORT_WEIGHT', 'Short weight'],
])

const FALLBACK_META: StatusMeta = { label: 'Unknown', tone: 'neutral' }

export function getOrderStatusMeta(status: OrderStatus): StatusMeta {
  return ORDER_STATUS_META.get(status) ?? FALLBACK_META
}

export function getItemStatusMeta(status: OrderItemStatus): StatusMeta {
  return ITEM_STATUS_META.get(status) ?? FALLBACK_META
}

/** Valid forward order transitions aligned with shared contract. */
export const NEXT_ORDER_STATUS: ReadonlyMap<OrderStatus, OrderStatus | null> =
  new Map([
    ['PLACED', 'PACKING'],
    ['PACKING', 'READY'],
    ['READY', 'PICKED_UP'],
    ['PICKED_UP', null],
  ])
