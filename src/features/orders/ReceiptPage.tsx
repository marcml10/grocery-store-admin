import { formatINR, type ReceiptDto } from '@marcml10/shared-contracts'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api, getApiErrorMessage } from '../../api/client.ts'
import { Icon } from '../../components/Icon.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { getPaymentStatusDisplay } from './orderStatus.ts'

const BACK_ICON = <Icon name="arrow_back" size={16} />
const PRINT_ICON = <Icon name="print" size={16} />
const ERROR_ICON = <Icon name="error" size={18} />

export function ReceiptPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, error } = useQuery({
    queryKey: ['staff-receipt', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await api.get<{
        success: true
        data: { receipt: ReceiptDto }
      }>(`/billing/orders/${id}/receipt`)
      return res.data.data.receipt
    },
  })

  if (isLoading) {
    return (
      <div className="card empty-state" role="status">
        <p className="text-body-sm">Loading receipt…</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="card card-stack receipt-sheet">
        <div className="alert alert-error" role="alert">
          {ERROR_ICON}
          <span>{getApiErrorMessage(error)}</span>
        </div>
        <div>
          <Link to="/" className="btn btn-secondary btn-sm">
            Back to Queue
          </Link>
        </div>
      </div>
    )
  }

  const paymentMeta = getPaymentStatusDisplay(data.paymentStatus)

  return (
    <div className="stack-md receipt-sheet">
      <div className="toolbar no-print">
        <Link to={`/orders/${id}`} className="back-link">
          {BACK_ICON}
          <span>Back to Order</span>
        </Link>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => window.print()}
        >
          {PRINT_ICON}
          <span>Print Receipt</span>
        </button>
      </div>

      <article className="card card-stack" style={{ padding: '28px' }}>
        <header className="receipt-header">
          <div className="stack-sm" style={{ gap: '4px' }}>
            <h1 className="text-headline-md">FreshPick Store Receipt</h1>
            <p className="mono text-muted">
              Invoice {data.invoiceNumber} · Order {data.orderNumber}
            </p>
          </div>
          <StatusBadge label={paymentMeta.label} tone={paymentMeta.tone} />
        </header>

        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th className="text-right">Qty</th>
                <th className="text-right">GST</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => {
                const isRejected = item.status === 'REJECTED'
                const isSubbed =
                  item.status === 'SUBSTITUTED' && Boolean(item.substitution)
                return (
                  <tr key={item.id}>
                    <td className={isRejected ? 'item-strike' : 'text-body-sm'}>
                      {isSubbed && item.substitution
                        ? `${item.substitution.name} (Sub)`
                        : item.name}
                      {isRejected ? ' (Rejected)' : ''}
                    </td>
                    <td className="text-right mono">
                      {isSubbed && item.substitution
                        ? item.substitution.quantity
                        : item.orderedQty}
                    </td>
                    <td className="text-right mono">
                      {formatINR(item.gstPaise)}
                    </td>
                    <td className="text-right mono">
                      {formatINR(item.lineTotalPaise)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <hr className="divider" />

        <div className="stack-sm text-body-sm">
          <div className="summary-row">
            <span className="text-muted">Taxable subtotal</span>
            <span className="mono">
              {formatINR(data.totals.subtotalTaxablePaise)}
            </span>
          </div>
          <div className="summary-row">
            <span className="text-muted">CGST</span>
            <span className="mono">
              {formatINR(data.totals.totalCgstPaise)}
            </span>
          </div>
          <div className="summary-row">
            <span className="text-muted">SGST</span>
            <span className="mono">
              {formatINR(data.totals.totalSgstPaise)}
            </span>
          </div>
          <hr className="divider" />
          <div className="summary-row text-title-lg">
            <span>Grand Total</span>
            <span className="mono">
              {formatINR(data.totals.grandTotalPaise)}
            </span>
          </div>
          <p className="text-label-md text-muted">
            Payment method:{' '}
            <strong>{data.paymentMethod ?? 'Pending'}</strong>
          </p>
        </div>
      </article>
    </div>
  )
}
