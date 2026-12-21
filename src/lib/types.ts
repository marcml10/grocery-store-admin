// TODO: Replace local UI contract types with imports from @marcml10/shared-contracts
// once schemas are published in grocery-shared-contracts.

export const ORDER_STATUS = {
  PLACED: 'PLACED',
  PACKING: 'PACKING',
  READY: 'READY',
  PICKED_UP: 'PICKED_UP',
} as const

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

export const ORDER_ITEM_STATUS = {
  PENDING: 'PENDING',
  PACKED: 'PACKED',
  UNAVAILABLE: 'UNAVAILABLE',
} as const

export type OrderItemStatus =
  (typeof ORDER_ITEM_STATUS)[keyof typeof ORDER_ITEM_STATUS]

export const REFUND_REASON = {
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  DAMAGED: 'DAMAGED',
  SHORT_WEIGHT: 'SHORT_WEIGHT',
} as const

export type RefundReason = (typeof REFUND_REASON)[keyof typeof REFUND_REASON]

export interface OrderItem {
  id: string
  sku: string
  name: string
  bin: string
  quantity: number
  unitLabel: string
  unitPriceMinor: number
  status: OrderItemStatus
  refundReason?: RefundReason
  refundedMinor: number
}

export interface OrderRecord {
  id: string
  code: string
  customerName: string
  status: OrderStatus
  capturedMinor: number
  refundedMinor: number
  pickupOtp: string
  placedAt: string
  items: OrderItem[]
}

export interface InventoryItem {
  id: string
  sku: string
  name: string
  category: string
  bin: string
  priceMinor: number
  onHand: number
  lowStockThreshold: number
}
