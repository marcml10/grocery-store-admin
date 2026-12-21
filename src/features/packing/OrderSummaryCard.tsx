import { formatINR, type OrderDto } from '@marcml10/shared-contracts'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { getPaymentStatusDisplay } from '../orders/orderStatus.ts'

interface OrderSummaryCardProps {
  order: OrderDto
}

export function OrderSummaryCard({ order }: OrderSummaryCardProps) {
  let packedItems = 0
  let rejectedItems = 0
  for (const item of order.items) {
    if (item.status === 'PACKED' || item.status === 'SUBSTITUTED') {
      packedItems += 1
    } else if (item.status === 'REJECTED') {
      rejectedItems += 1
    }
  }
  const totalCount = order.items.length
  const pct =
    totalCount > 0
      ? Math.round(((packedItems + rejectedItems) / totalCount) * 100)
      : 0
  const paymentMeta = getPaymentStatusDisplay(order.paymentStatus)

  return (
    <aside className="card card-stack">
      <div className="summary-row">
        <h2 className="text-title-md">Order Summary</h2>
        <StatusBadge label={paymentMeta.label} tone={paymentMeta.tone} />
      </div>

      <div className="stack-sm">
        <div className="summary-row text-body-sm">
          <span className="text-muted">Fulfillment progress</span>
          <span className="tabular">
            {packedItems} / {totalCount} items packed
          </span>
        </div>
        <div className="progress-track" aria-label={`Fulfillment ${pct}%`}>
          <div
            className="progress-fill"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <hr className="divider" />

      <div className="stack-sm text-body-sm">
        <div className="summary-row">
          <span className="text-muted">Queue position</span>
          <span className="tabular">First in, first out</span>
        </div>
        <div className="summary-row">
          <span className="text-muted">Placed</span>
          <span className="tabular">
            {new Date(order.createdAt).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
        {order.notes ? (
          <div className="alert alert-info">
            <span>Note: {order.notes}</span>
          </div>
        ) : null}
      </div>

      <hr className="divider" />

      <div className="stack-sm text-body-sm">
        <div className="summary-row">
          <span className="text-muted">Taxable subtotal</span>
          <span className="mono">
            {formatINR(order.totals.subtotalTaxablePaise)}
          </span>
        </div>
        <div className="summary-row">
          <span className="text-muted">CGST</span>
          <span className="mono">
            {formatINR(order.totals.totalCgstPaise)}
          </span>
        </div>
        <div className="summary-row">
          <span className="text-muted">SGST</span>
          <span className="mono">
            {formatINR(order.totals.totalSgstPaise)}
          </span>
        </div>
        <hr className="divider" />
        <div className="summary-row text-title-md">
          <span>Grand Total</span>
          <span className="mono">
            {formatINR(order.totals.grandTotalPaise)}
          </span>
        </div>
      </div>
    </aside>
  )
}
