import { formatINR, type OrderDto } from '@marcml10/shared-contracts'
import { useState } from 'react'
import { ConfirmModal } from '../../components/ConfirmModal.tsx'

type OfflineMethod = 'CASH' | 'UPI' | 'CARD'

interface PickupBillingCardProps {
  order: OrderDto
  pending: boolean
  error: string | null
  onRecordPayment: (input: {
    method: OfflineMethod
    reference?: string
    markPickedUp: boolean
  }) => void
}

export function PickupBillingCard({
  order,
  pending,
  error,
  onRecordPayment,
}: PickupBillingCardProps) {
  const [method, setMethod] = useState<OfflineMethod>('CASH')
  const [reference, setReference] = useState('')
  const [markPickedUp, setMarkPickedUp] = useState(true)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const amountLabel = formatINR(order.totals.grandTotalPaise)

  return (
    <section className="card card-stack">
      <div className="summary-row">
        <div>
          <h2 className="text-title-lg">Pickup Billing Desk</h2>
          <p className="text-body-sm text-muted">
            Record in-store payment to unlock handover for{' '}
            <span className="mono">{order.orderNumber}</span>.
          </p>
        </div>
        <span className="text-headline-md mono">{amountLabel}</span>
      </div>

      <div className="inline-form-grid">
        <label className="field">
          <span className="text-label-md">Payment method</span>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as OfflineMethod)}
            className="select"
          >
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
          </select>
        </label>

        <label className="field">
          <span className="text-label-md">Reference (optional)</span>
          <input
            type="text"
            placeholder="UPI txn ID or counter note"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="input"
          />
        </label>

        <label className="checkbox-label" style={{ paddingBottom: '10px' }}>
          <input
            type="checkbox"
            checked={markPickedUp}
            onChange={(e) => setMarkPickedUp(e.target.checked)}
          />
          <span>Also mark Picked Up</span>
        </label>

        <button
          type="button"
          className="btn btn-primary"
          disabled={pending}
          onClick={() => setConfirmOpen(true)}
        >
          Record {method} Payment
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm Counter Payment"
        confirmLabel={`Confirm ${amountLabel}`}
        pending={pending}
        error={error}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          const trimmed = reference.trim()
          onRecordPayment({
            method,
            ...(trimmed ? { reference: trimmed } : {}),
            markPickedUp,
          })
          setConfirmOpen(false)
        }}
      >
        <p className="text-body-sm">
          Record <strong className="mono">{amountLabel}</strong> received via{' '}
          <strong>{method}</strong> for order{' '}
          <span className="mono">{order.orderNumber}</span>
          {markPickedUp ? ' and complete pickup handover' : ''}?
        </p>
      </ConfirmModal>
    </section>
  )
}
