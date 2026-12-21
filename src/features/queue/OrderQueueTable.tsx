import { formatINR, type OrderDto } from '@marcml10/shared-contracts'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icon.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import {
  getOrderStatusDisplay,
  getPaymentStatusDisplay,
} from '../orders/orderStatus.ts'

interface OrderQueueTableProps {
  orders: readonly OrderDto[]
  loading: boolean
  error: string | null
  onRetry: () => void
}

const EMPTY_ICON = <Icon name="inbox" size={28} />
const ERROR_ICON = <Icon name="error" size={18} />

function formatPlacedTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function OrderQueueTable({
  orders,
  loading,
  error,
  onRetry,
}: OrderQueueTableProps) {
  if (error) {
    return (
      <div className="card card-stack">
        <div className="alert alert-error" role="alert">
          {ERROR_ICON}
          <span>{error}</span>
        </div>
        <div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Status</th>
            <th>Placed</th>
            <th className="text-right">Items</th>
            <th>Payment</th>
            <th className="text-right">Total</th>
            <th className="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={7}>
                <div className="empty-state" role="status" aria-live="polite">
                  <p className="text-body-sm">Loading orders…</p>
                </div>
              </td>
            </tr>
          ) : orders.length === 0 ? (
            <tr>
              <td colSpan={7}>
                <div className="empty-state">
                  {EMPTY_ICON}
                  <p className="text-title-md">No orders match this view</p>
                  <p className="text-body-sm">
                    New orders appear automatically in real time.
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            orders.map((order) => {
              const statusMeta = getOrderStatusDisplay(order.status)
              const paymentMeta = getPaymentStatusDisplay(order.paymentStatus)
              return (
                <tr key={order.id}>
                  <td>
                    <span className="mono">{order.orderNumber}</span>
                  </td>
                  <td>
                    <StatusBadge
                      label={statusMeta.label}
                      tone={statusMeta.tone}
                    />
                  </td>
                  <td className="text-body-sm text-muted tabular">
                    {formatPlacedTime(order.createdAt)}
                  </td>
                  <td className="text-right text-body-sm tabular">
                    {order.items.length}
                  </td>
                  <td>
                    <StatusBadge
                      label={paymentMeta.label}
                      tone={paymentMeta.tone}
                    />
                  </td>
                  <td className="text-right mono">
                    {formatINR(order.totals.grandTotalPaise)}
                  </td>
                  <td className="text-right">
                    <Link
                      to={`/orders/${order.id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
