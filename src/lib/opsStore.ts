import { useSyncExternalStore } from 'react'
import { INITIAL_INVENTORY, INITIAL_ORDERS } from './mockData.ts'
import type {
  InventoryItem,
  OrderRecord,
  OrderStatus,
  RefundReason,
} from './types.ts'
import { NEXT_ORDER_STATUS } from './statusMeta.ts'

export interface OpsState {
  orders: OrderRecord[]
  inventory: InventoryItem[]
}

let state: OpsState = {
  orders: INITIAL_ORDERS,
  inventory: INITIAL_INVENTORY,
}

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): OpsState {
  return state
}

export function useOpsState(): OpsState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function transitionOrderStatus(
  orderId: string,
  targetStatus: OrderStatus,
): { ok: true } | { ok: false; error: string } {
  const order = state.orders.find((o) => o.id === orderId)
  if (!order) {
    return { ok: false, error: 'Order not found.' }
  }
  const allowedNext = NEXT_ORDER_STATUS.get(order.status)
  if (allowedNext !== targetStatus) {
    return {
      ok: false,
      error: `Invalid transition from ${order.status} to ${targetStatus}.`,
    }
  }
  state = {
    ...state,
    orders: state.orders.map((o) =>
      o.id === orderId ? { ...o, status: targetStatus } : o,
    ),
  }
  emit()
  return { ok: true }
}

export function markItemPacked(orderId: string, itemId: string): void {
  state = {
    ...state,
    orders: state.orders.map((order) => {
      if (order.id !== orderId) {
        return order
      }
      return {
        ...order,
        status: order.status === 'PLACED' ? 'PACKING' : order.status,
        items: order.items.map((item) =>
          item.id === itemId && item.status !== 'UNAVAILABLE'
            ? { ...item, status: 'PACKED' }
            : item,
        ),
      }
    }),
  }
  emit()
}

export function markItemUnavailableWithRefund(
  orderId: string,
  itemId: string,
  reason: RefundReason,
  refundAmountMinor: number,
): { ok: true } | { ok: false; error: string } {
  const order = state.orders.find((o) => o.id === orderId)
  if (!order) {
    return { ok: false, error: 'Order not found.' }
  }
  const item = order.items.find((i) => i.id === itemId)
  if (!item) {
    return { ok: false, error: 'Order item not found.' }
  }
  if (refundAmountMinor < 0) {
    return { ok: false, error: 'Refund amount cannot be negative.' }
  }
  if (order.refundedMinor + refundAmountMinor > order.capturedMinor) {
    return {
      ok: false,
      error: 'Refund exceeds captured order amount.',
    }
  }

  state = {
    ...state,
    orders: state.orders.map((o) => {
      if (o.id !== orderId) {
        return o
      }
      return {
        ...o,
        status: o.status === 'PLACED' ? 'PACKING' : o.status,
        refundedMinor: o.refundedMinor + refundAmountMinor,
        items: o.items.map((i) =>
          i.id === itemId
            ? {
                ...i,
                status: 'UNAVAILABLE',
                refundReason: reason,
                refundedMinor: refundAmountMinor,
              }
            : i,
        ),
      }
    }),
  }
  emit()
  return { ok: true }
}

export function updateInventoryStock(itemId: string, nextOnHand: number): void {
  const safeValue = Math.max(0, Math.floor(nextOnHand))
  state = {
    ...state,
    inventory: state.inventory.map((item) =>
      item.id === itemId ? { ...item, onHand: safeValue } : item,
    ),
  }
  emit()
}
