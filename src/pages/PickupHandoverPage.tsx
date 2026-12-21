import { useState } from 'react'
import { ConfirmModal } from '../components/ConfirmModal.tsx'
import { Icon } from '../components/Icon.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { formatMoneyMinor, formatOrderCode } from '../lib/format.ts'
import { transitionOrderStatus, useOpsState } from '../lib/opsStore.ts'
import { getOrderStatusMeta } from '../lib/statusMeta.ts'
import type { OrderRecord } from '../lib/types.ts'

export default function PickupHandoverPage() {
  const { orders } = useOpsState()
  const [otpInput, setOtpInput] = useState('')
  const [confirmOrder, setConfirmOrder] = useState<OrderRecord | null>(null)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)

  const readyOrders = orders.filter((order) => order.status === 'READY')
  const trimmedOtp = otpInput.trim()
  const matchedOrder = trimmedOtp
    ? readyOrders.find(
        (order) =>
          order.pickupOtp === trimmedOtp ||
          order.code.toLowerCase() === trimmedOtp.toLowerCase(),
      )
    : undefined

  function handleLookupSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!trimmedOtp) return
    if (!matchedOrder) {
      setFeedback({
        tone: 'error',
        text: 'No READY order matches that OTP or Order ID.',
      })
      return
    }
    setFeedback(null)
    setConfirmOrder(matchedOrder)
  }

  function handleConfirmHandover() {
    if (!confirmOrder) return
    setPending(true)
    window.setTimeout(() => {
      const result = transitionOrderStatus(confirmOrder.id, 'PICKED_UP')
      setPending(false)
      if (!result.ok) {
        setFeedback({ tone: 'error', text: result.error })
      } else {
        setFeedback({
          tone: 'success',
          text: `Order ${formatOrderCode(confirmOrder.code)} marked Picked Up.`,
        })
        setOtpInput('')
      }
      setConfirmOrder(null)
    }, 150)
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="text-headline-lg">Pickup Handover</h1>
          <p className="text-body-sm text-muted">
            Verify customer pickup OTP before releasing ready bags.
          </p>
        </div>
      </div>

      {feedback ? (
        <div className={`alert alert-${feedback.tone}`} role="status">
          <Icon
            name={feedback.tone === 'success' ? 'check_circle' : 'error'}
            size={18}
          />
          <span>{feedback.text}</span>
        </div>
      ) : null}

      <div className="grid-12">
        <section className="col-5">
          <form className="card card-stack" onSubmit={handleLookupSubmit}>
            <h2 className="text-headline-md">Verify Pickup Code</h2>
            <p className="text-body-sm text-muted">
              Enter the 6-digit OTP shown on the customer order screen.
            </p>
            <div className="field">
              <label htmlFor="otp-input" className="text-label-md">
                Customer OTP or Order ID
              </label>
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                className="input mono"
                placeholder="e.g. 719304 or ORD-8420"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!trimmedOtp}
            >
              <Icon name="verified_user" size={18} />
              <span>Verify &amp; Hand Over</span>
            </button>
          </form>
        </section>

        <section className="col-7">
          <div className="table-wrap">
            {readyOrders.length === 0 ? (
              <div className="empty-state">
                <Icon name="done_all" size={24} />
                <p className="text-title-md">No orders waiting for pickup</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Order ID</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Slot</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-right">
                      Net Total
                    </th>
                    <th scope="col" className="text-right">
                      Handover
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {readyOrders.map((order) => {
                    const meta = getOrderStatusMeta(order.status)
                    return (
                      <tr key={order.id}>
                        <td className="mono">{formatOrderCode(order.code)}</td>
                        <td>{order.customerName}</td>
                        <td>
                          <StatusBadge label={meta.label} tone={meta.tone} />
                        </td>
                        <td className="text-right tabular">
                          {formatMoneyMinor(
                            order.capturedMinor - order.refundedMinor,
                          )}
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setConfirmOrder(order)}
                          >
                            Confirm Pickup
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      <ConfirmModal
        open={confirmOrder !== null}
        title="Confirm Customer Handover"
        confirmLabel="Mark Picked Up"
        pending={pending}
        onClose={() => setConfirmOrder(null)}
        onConfirm={handleConfirmHandover}
      >
        {confirmOrder ? (
          <div className="card stack-sm">
            <p className="text-title-md mono">
              {formatOrderCode(confirmOrder.code)}
            </p>
            <p className="text-body-sm">
              Customer: <strong>{confirmOrder.customerName}</strong>
            </p>
            <p className="text-body-sm tabular text-muted">
              Net total{' '}
              {formatMoneyMinor(
                confirmOrder.capturedMinor - confirmOrder.refundedMinor,
              )}
            </p>
          </div>
        ) : null}
      </ConfirmModal>
    </>
  )
}
