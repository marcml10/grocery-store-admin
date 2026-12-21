import type {
  OrderItemStatus,
  OrderStatus,
  PaymentStatus,
} from '@marcml10/shared-contracts'
import type { BadgeTone } from '../../lib/statusMeta.ts'

export interface StatusDisplay {
  readonly label: string
  readonly tone: BadgeTone
}

// O(1) Map lookups (js-index-maps / js-set-map-lookups)
export const ORDER_STATUS_DISPLAY: ReadonlyMap<OrderStatus, StatusDisplay> =
  new Map([
    ['PLACED', { label: 'Placed', tone: 'info' }],
    ['CONFIRMED', { label: 'Confirmed', tone: 'info' }],
    ['PACKING', { label: 'Packing', tone: 'warning' }],
    ['AWAITING_SUBSTITUTION_APPROVAL', { label: 'Awaiting Sub', tone: 'warning' }],
    ['READY', { label: 'Ready for Pickup', tone: 'success' }],
    ['PICKED_UP', { label: 'Picked Up', tone: 'neutral' }],
    ['CANCELLED', { label: 'Cancelled', tone: 'error' }],
  ])

export const ITEM_STATUS_DISPLAY: ReadonlyMap<OrderItemStatus, StatusDisplay> =
  new Map([
    ['PENDING', { label: 'Pending', tone: 'neutral' }],
    ['PACKED', { label: 'Packed', tone: 'success' }],
    ['SUBSTITUTION_PROPOSED', { label: 'Sub Proposed', tone: 'warning' }],
    ['SUBSTITUTED', { label: 'Substituted', tone: 'info' }],
    ['REJECTED', { label: 'Rejected', tone: 'error' }],
  ])

export const PAYMENT_STATUS_DISPLAY: ReadonlyMap<PaymentStatus, StatusDisplay> =
  new Map([
    ['PENDING', { label: 'Payment Pending', tone: 'warning' }],
    ['PAID', { label: 'Paid', tone: 'success' }],
    ['FAILED', { label: 'Failed', tone: 'error' }],
    ['REFUNDED', { label: 'Refunded', tone: 'neutral' }],
  ])

const UNKNOWN_STATUS: StatusDisplay = { label: 'Unknown', tone: 'neutral' }

export function getOrderStatusDisplay(status: OrderStatus): StatusDisplay {
  return ORDER_STATUS_DISPLAY.get(status) ?? UNKNOWN_STATUS
}

export function getItemStatusDisplay(status: OrderItemStatus): StatusDisplay {
  return ITEM_STATUS_DISPLAY.get(status) ?? UNKNOWN_STATUS
}

export function getPaymentStatusDisplay(status: PaymentStatus): StatusDisplay {
  return PAYMENT_STATUS_DISPLAY.get(status) ?? UNKNOWN_STATUS
}
