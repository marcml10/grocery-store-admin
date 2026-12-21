import type {
  OrderDto,
  OrderItemDto,
  OrderStatus,
  ProductDto,
} from '@marcml10/shared-contracts'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, getApiErrorMessage } from '../../api/client.ts'
import { ConfirmModal } from '../../components/ConfirmModal.tsx'
import { Icon } from '../../components/Icon.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { useAuth } from '../auth/AuthContext.tsx'
import { getOrderStatusDisplay } from '../orders/orderStatus.ts'
import { useOrderDetailSocket } from '../orders/useOrderSocket.ts'
import { OrderSummaryCard } from './OrderSummaryCard.tsx'
import { PackingChecklist } from './PackingChecklist.tsx'
import { PickupBillingCard } from './PickupBillingCard.tsx'
import { SubstituteModal } from './SubstituteModal.tsx'

const BACK_ICON = <Icon name="arrow_back" size={16} />
const RECEIPT_ICON = <Icon name="receipt_long" size={16} />
const WARN_ICON = <Icon name="warning" size={18} />
const ERROR_ICON = <Icon name="error" size={18} />

export function OrderWorkbenchPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const qc = useQueryClient()

  const [error, setError] = useState<string | null>(null)
  const [subItem, setSubItem] = useState<OrderItemDto | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [pickingItemId, setPickingItemId] = useState<string | null>(null)

  useOrderDetailSocket(id)

  const orderQuery = useQuery({
    queryKey: ['staff-order', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await api.get<{ success: true; data: { order: OrderDto } }>(
        `/orders/${id}`,
      )
      return res.data.data.order
    },
  })

  const catalogQuery = useQuery({
    queryKey: ['staff-catalog-products'],
    queryFn: async () => {
      const res = await api.get<{ success: true; data: { items: ProductDto[] } }>(
        '/catalog/products',
        { params: { limit: 100 } },
      )
      return res.data.data.items
    },
  })

  const syncOrder = (order: OrderDto) => {
    qc.setQueryData(['staff-order', id], order)
    void qc.invalidateQueries({ queryKey: ['orders-queue'] })
    setError(null)
  }

  const transition = useMutation({
    mutationFn: async (status: OrderStatus) => {
      const res = await api.post<{ success: true; data: { order: OrderDto } }>(
        `/orders/${id}/transition`,
        { status },
      )
      return res.data.data.order
    },
    onSuccess: syncOrder,
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  const cancelNoShow = useMutation({
    mutationFn: async () => {
      const res = await api.post<{ success: true; data: { order: OrderDto } }>(
        `/orders/${id}/cancel`,
        { reason: 'Customer no-show' },
      )
      return res.data.data.order
    },
    onSuccess: (order) => {
      syncOrder(order)
      setCancelOpen(false)
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  const pickItem = useMutation({
    mutationFn: async (input: { itemId: string; pickedQty: number }) => {
      setPickingItemId(input.itemId)
      const res = await api.post<{ success: true; data: { order: OrderDto } }>(
        `/orders/${id}/items/${input.itemId}/pick`,
        { pickedQty: input.pickedQty },
      )
      return res.data.data.order
    },
    onSuccess: syncOrder,
    onError: (err) => setError(getApiErrorMessage(err)),
    onSettled: () => setPickingItemId(null),
  })

  const suggestSub = useMutation({
    mutationFn: async (input: {
      substituteProductId: string
      quantity: number
      note?: string
    }) => {
      if (!subItem) throw new Error('Select an item to substitute')
      const res = await api.post<{ success: true; data: { order: OrderDto } }>(
        `/orders/${id}/items/${subItem.id}/suggest-substitution`,
        input,
      )
      return res.data.data.order
    },
    onSuccess: (order) => {
      syncOrder(order)
      setSubItem(null)
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  const recordPayment = useMutation({
    mutationFn: async (input: {
      method: 'CASH' | 'UPI' | 'CARD'
      reference?: string
      markPickedUp: boolean
    }) => {
      await api.post(`/billing/orders/${id}/record-payment`, input)
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['staff-order', id] })
      void qc.invalidateQueries({ queryKey: ['orders-queue'] })
      setError(null)
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  if (orderQuery.isLoading) {
    return (
      <div className="card empty-state" role="status" aria-live="polite">
        <p className="text-body-sm">Loading order…</p>
      </div>
    )
  }

  const order = orderQuery.data
  if (!order) {
    return (
      <div className="card card-stack">
        <div className="alert alert-error" role="alert">
          {ERROR_ICON}
          <span>{getApiErrorMessage(orderQuery.error)}</span>
        </div>
        <div>
          <Link to="/" className="btn btn-secondary btn-sm">
            Back to Queue
          </Link>
        </div>
      </div>
    )
  }

  const statusMeta = getOrderStatusDisplay(order.status)
  const hasPendingSub = order.items.some(
    (i) =>
      i.status === 'SUBSTITUTION_PROPOSED' ||
      i.substitution?.status === 'PENDING',
  )
  const canCancelNoShow =
    user?.role === 'admin' &&
    order.status === 'READY' &&
    order.paymentStatus === 'PENDING'

  return (
    <>
      <div className="stack-sm">
        <Link to="/" className="back-link">
          {BACK_ICON}
          <span>Back to Order Queue</span>
        </Link>

        <div className="page-header">
          <div className="stack-sm" style={{ gap: '4px' }}>
            <div className="row-gap-sm" style={{ flexWrap: 'wrap' }}>
              <h1 className="text-headline-lg mono">{order.orderNumber}</h1>
              <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
            </div>
            <p className="text-body-sm text-muted">
              Manage packing checklist, substitutions, and pickup handover.
            </p>
          </div>

          <div className="page-header-actions">
            {order.status === 'READY' || order.status === 'PICKED_UP' ? (
              <Link
                to={`/orders/${order.id}/receipt`}
                className="btn btn-secondary"
              >
                {RECEIPT_ICON}
                <span>View Receipt</span>
              </Link>
            ) : null}

            {order.status === 'PLACED' ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={transition.isPending}
                onClick={() => transition.mutate('CONFIRMED')}
              >
                Accept Order
              </button>
            ) : null}

            {order.status === 'CONFIRMED' ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={transition.isPending}
                onClick={() => transition.mutate('PACKING')}
              >
                Start Packing
              </button>
            ) : null}

            {order.status === 'PACKING' ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={hasPendingSub || transition.isPending}
                onClick={() => transition.mutate('READY')}
              >
                Mark Ready &amp; Lock Bill
              </button>
            ) : null}

            {order.status === 'READY' && order.paymentStatus === 'PAID' ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={transition.isPending}
                onClick={() => transition.mutate('PICKED_UP')}
              >
                Complete Handover
              </button>
            ) : null}

            {canCancelNoShow ? (
              <button
                type="button"
                className="btn btn-destructive"
                disabled={cancelNoShow.isPending}
                onClick={() => setCancelOpen(true)}
              >
                Cancel No-Show
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {hasPendingSub ? (
        <div className="alert alert-warning" role="status">
          {WARN_ICON}
          <span>
            Customer substitution approval is pending. Resolve before locking
            the bill.
          </span>
        </div>
      ) : null}

      {error ? (
        <div className="alert alert-error" role="alert">
          {ERROR_ICON}
          <span>{error}</span>
        </div>
      ) : null}

      <div className="grid-12">
        <div className="col-8 stack-md">
          <PackingChecklist
            order={order}
            pickingItemId={pickingItemId}
            pickPending={pickItem.isPending}
            onMarkPicked={(item) =>
              pickItem.mutate({ itemId: item.id, pickedQty: item.orderedQty })
            }
            onOpenSubstitute={setSubItem}
          />

          {order.status === 'READY' && order.paymentStatus === 'PENDING' ? (
            <PickupBillingCard
              order={order}
              pending={recordPayment.isPending}
              error={error}
              onRecordPayment={(input) => recordPayment.mutate(input)}
            />
          ) : null}
        </div>

        <div className="col-4">
          <OrderSummaryCard order={order} />
        </div>
      </div>

      {subItem ? (
        <SubstituteModal
          key={subItem.id}
          item={subItem}
          products={catalogQuery.data ?? []}
          pending={suggestSub.isPending}
          error={error}
          onClose={() => setSubItem(null)}
          onSubmit={(payload) => suggestSub.mutate(payload)}
        />
      ) : null}

      <ConfirmModal
        open={cancelOpen}
        title="Cancel No-Show Order"
        confirmLabel="Cancel Order & Release Stock"
        destructive
        pending={cancelNoShow.isPending}
        error={error}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancelNoShow.mutate()}
      >
        <p className="text-body-sm">
          Cancel order <strong className="mono">{order.orderNumber}</strong> as
          customer no-show and release all reserved stock back to inventory?
          This cannot be undone.
        </p>
      </ConfirmModal>
    </>
  )
}
