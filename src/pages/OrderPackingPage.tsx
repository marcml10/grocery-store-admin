import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ConfirmModal } from '../components/ConfirmModal.tsx'
import { Icon } from '../components/Icon.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { formatMoneyMinor, formatOrderCode, formatProgress } from '../lib/format.ts'
import {
  markItemPacked,
  markItemUnavailableWithRefund,
  transitionOrderStatus,
  useOpsState,
} from '../lib/opsStore.ts'
import {
  getItemStatusMeta,
  getOrderStatusMeta,
  REFUND_REASON_LABELS,
} from '../lib/statusMeta.ts'
import type { OrderItem, RefundReason } from '../lib/types.ts'

export default function OrderPackingPage() {
  const { orderId = '' } = useParams()
  const { orders } = useOpsState()
  const order = orders.find((o) => o.id === orderId)

  const [refundItem, setRefundItem] = useState<OrderItem | null>(null)
  const [reason, setReason] = useState<RefundReason>('OUT_OF_STOCK')
  const [pending, setPending] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)

  if (!order) {
    return (
      <div className="card empty-state">
        <Icon name="search_off" size={24} />
        <h1 className="text-headline-md">Order not found</h1>
        <p className="text-body-sm">
          Return to the live order queue to select an active order.
        </p>
        <Link to="/" className="btn btn-secondary">
          Back to Order Queue
        </Link>
      </div>
    )
  }

  let packedCount = 0
  let unavailableCount = 0
  let pendingCount = 0
  for (const item of order.items) {
    if (item.status === 'PACKED') packedCount += 1
    else if (item.status === 'UNAVAILABLE') unavailableCount += 1
    else pendingCount += 1
  }

  const resolvedCount = packedCount + unavailableCount
  const progressPct =
    order.items.length > 0
      ? Math.round((resolvedCount / order.items.length) * 100)
      : 0
  const netTotalMinor = order.capturedMinor - order.refundedMinor
  const statusMeta = getOrderStatusMeta(order.status)
  const canMarkReady =
    (order.status === 'PLACED' || order.status === 'PACKING') &&
    pendingCount === 0

  const selectedRefundMinor = refundItem
    ? refundItem.unitPriceMinor * refundItem.quantity
    : 0
  const exceedsCap =
    order.refundedMinor + selectedRefundMinor > order.capturedMinor

  function handleConfirmUnavailable() {
    if (!refundItem || !order) return
    setModalError(null)
    setPending(true)
    window.setTimeout(() => {
      const result = markItemUnavailableWithRefund(
        order.id,
        refundItem.id,
        reason,
        selectedRefundMinor,
      )
      setPending(false)
      if (!result.ok) {
        setModalError(result.error)
        return
      }
      setActionMessage({
        tone: 'success',
        text: `Marked ${refundItem.name} unavailable. Refund ${formatMoneyMinor(
          selectedRefundMinor,
        )} recorded.`,
      })
      setRefundItem(null)
    }, 180)
  }

  function handleMarkReady() {
    if (!order) return
    if (order.status === 'PLACED') {
      transitionOrderStatus(order.id, 'PACKING')
    }
    const result = transitionOrderStatus(order.id, 'READY')
    if (!result.ok) {
      setActionMessage({ tone: 'error', text: result.error })
      return
    }
    setActionMessage({
      tone: 'success',
      text: `Order ${formatOrderCode(order.code)} is Ready for Pickup.`,
    })
  }

  return (
    <>
      <div className="page-header">
        <div className="stack-sm">
          <Link to="/" className="text-body-sm text-muted row-gap-sm">
            <Icon name="arrow_back" size={16} />
            <span>Back to Order Queue</span>
          </Link>
          <div className="row-gap-md">
            <h1 className="text-headline-lg mono">
              {formatOrderCode(order.code)}
            </h1>
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
          </div>
          <p className="text-body-sm text-muted tabular">
            {order.customerName} · Placed {order.placedAt}
          </p>
        </div>

        <div className="page-header-actions">
          {order.status === 'PLACED' || order.status === 'PACKING' ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canMarkReady}
              onClick={handleMarkReady}
            >
              <Icon name="check_circle" size={18} />
              <span>Mark Order Ready</span>
            </button>
          ) : null}
          {order.status === 'READY' ? (
            <Link to="/handover" className="btn btn-primary">
              <Icon name="qr_code_scanner" size={18} />
              <span>Proceed to Handover</span>
            </Link>
          ) : null}
        </div>
      </div>

      {actionMessage ? (
        <div
          className={`alert alert-${actionMessage.tone}`}
          role="status"
          aria-live="polite"
        >
          <Icon
            name={actionMessage.tone === 'success' ? 'check_circle' : 'error'}
            size={18}
          />
          <span>{actionMessage.text}</span>
        </div>
      ) : null}

      <div className="grid-12">
        <section className="col-8 stack-md" aria-label="Packing checklist">
          <div className="card card-stack">
            <div className="summary-row">
              <h2 className="text-headline-md">Packing Checklist</h2>
              <span className="text-body-sm text-muted tabular">
                {formatProgress(resolvedCount, order.items.length)} resolved
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="table-wrap">
            {order.items.map((item) => {
              const itemMeta = getItemStatusMeta(item.status)
              const lineTotalMinor = item.unitPriceMinor * item.quantity
              const locked =
                order.status === 'READY' || order.status === 'PICKED_UP'

              return (
                <div
                  key={item.id}
                  className={
                    item.status === 'UNAVAILABLE'
                      ? 'item-row unavailable'
                      : 'item-row'
                  }
                >
                  <div>
                    <span className="badge badge-neutral mono">{item.bin}</span>
                  </div>

                  <div>
                    <p className="text-title-md">{item.name}</p>
                    <p className="text-label-md text-muted mono">
                      {item.sku} · {item.unitLabel}
                    </p>
                    {item.refundReason ? (
                      <p className="text-label-md text-error tabular">
                        {REFUND_REASON_LABELS.get(item.refundReason)} — Refund{' '}
                        {formatMoneyMinor(item.refundedMinor)}
                      </p>
                    ) : null}
                  </div>

                  <div className="tabular text-right">
                    <span className="text-title-md">{item.quantity}x</span>
                    <p className="text-label-md text-muted">
                      {formatMoneyMinor(lineTotalMinor)}
                    </p>
                  </div>

                  <div>
                    <StatusBadge label={itemMeta.label} tone={itemMeta.tone} />
                  </div>

                  <div className="row-gap-sm">
                    {item.status === 'PENDING' && !locked ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => markItemPacked(order.id, item.id)}
                        >
                          Mark Packed
                        </button>
                        <button
                          type="button"
                          className="btn btn-destructive btn-sm"
                          onClick={() => {
                            setModalError(null)
                            setReason('OUT_OF_STOCK')
                            setRefundItem(item)
                          }}
                        >
                          Unavailable
                        </button>
                      </>
                    ) : null}
                    {item.status === 'PACKED' && !locked ? (
                      <button
                        type="button"
                        className="btn btn-destructive btn-sm"
                        onClick={() => {
                          setModalError(null)
                          setReason('OUT_OF_STOCK')
                          setRefundItem(item)
                        }}
                      >
                        Flag Unavailable
                      </button>
                    ) : null}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <aside className="col-4 stack-md">
          <div className="card card-stack">
            <h2 className="text-title-lg">Financial Summary</h2>
            <div className="summary-row text-body-sm">
              <span className="text-muted">Captured total</span>
              <span className="tabular">
                {formatMoneyMinor(order.capturedMinor)}
              </span>
            </div>
            <div className="summary-row text-body-sm">
              <span className="text-muted">Refunds issued</span>
              <span
                className={
                  order.refundedMinor > 0 ? 'tabular text-error' : 'tabular'
                }
              >
                -{formatMoneyMinor(order.refundedMinor)}
              </span>
            </div>
            <hr className="divider" />
            <div className="summary-row text-title-md">
              <span>Net order total</span>
              <span className="tabular">{formatMoneyMinor(netTotalMinor)}</span>
            </div>
          </div>

          <div className="card card-stack">
            <h2 className="text-title-lg">Packing Readiness</h2>
            <div className="summary-row text-body-sm">
              <span className="text-muted">Packed items</span>
              <span className="tabular">{packedCount}</span>
            </div>
            <div className="summary-row text-body-sm">
              <span className="text-muted">Unavailable items</span>
              <span className="tabular">{unavailableCount}</span>
            </div>
            <div className="summary-row text-body-sm">
              <span className="text-muted">Pending items</span>
              <span className="tabular">{pendingCount}</span>
            </div>
            {pendingCount > 0 ? (
              <div className="alert alert-warning">
                <Icon name="info" size={18} />
                <span>
                  Resolve all pending items before marking this order Ready.
                </span>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={refundItem !== null}
        title="Mark Item Unavailable & Refund"
        confirmLabel="Confirm Partial Refund"
        destructive
        pending={pending}
        disabled={exceedsCap}
        error={
          modalError ??
          (exceedsCap
            ? 'Refund exceeds remaining captured order amount.'
            : null)
        }
        onClose={() => setRefundItem(null)}
        onConfirm={handleConfirmUnavailable}
      >
        {refundItem ? (
          <div className="stack-md">
            <div className="alert alert-warning">
              <Icon name="warning" size={18} />
              <span>
                This action marks the item unavailable and triggers a partial
                refund of{' '}
                <strong className="tabular">
                  {formatMoneyMinor(selectedRefundMinor)}
                </strong>
                .
              </span>
            </div>

            <div className="card stack-sm">
              <p className="text-title-md">{refundItem.name}</p>
              <p className="text-label-md text-muted mono">
                {refundItem.sku} · Qty {refundItem.quantity}x · Unit{' '}
                {formatMoneyMinor(refundItem.unitPriceMinor)}
              </p>
            </div>

            <div className="field">
              <label htmlFor="refund-reason" className="text-label-md">
                Refund reason
              </label>
              <select
                id="refund-reason"
                className="select"
                value={reason}
                onChange={(e) => setReason(e.target.value as RefundReason)}
              >
                <option value="OUT_OF_STOCK">Out of stock</option>
                <option value="DAMAGED">Damaged on shelf</option>
                <option value="SHORT_WEIGHT">Short weight</option>
              </select>
            </div>
          </div>
        ) : null}
      </ConfirmModal>
    </>
  )
}
