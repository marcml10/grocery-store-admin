import {
  formatINR,
  type OrderItemDto,
  type ProductDto,
} from '@marcml10/shared-contracts'
import { useState } from 'react'
import { ConfirmModal } from '../../components/ConfirmModal.tsx'

interface SubstituteModalProps {
  item: OrderItemDto | null
  products: readonly ProductDto[]
  pending: boolean
  error: string | null
  onClose: () => void
  onSubmit: (payload: {
    substituteProductId: string
    quantity: number
    note?: string
  }) => void
}

export function SubstituteModal({
  item,
  products,
  pending,
  error,
  onClose,
  onSubmit,
}: SubstituteModalProps) {
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState(item?.orderedQty ?? 1)
  const [note, setNote] = useState('')

  return (
    <ConfirmModal
      open={Boolean(item)}
      title="Propose Substitution"
      confirmLabel="Send Proposal"
      pending={pending}
      disabled={!productId || quantity < 1}
      error={error}
      onClose={onClose}
      onConfirm={() => {
        const trimmed = note.trim()
        onSubmit({
          substituteProductId: productId,
          quantity,
          ...(trimmed ? { note: trimmed } : {}),
        })
      }}
    >
      {item ? (
        <>
          <p className="text-body-sm text-muted">
            Replacing <strong>{item.name}</strong> ({item.orderedQty}×{' '}
            <span className="mono">{item.sku}</span>). The customer will approve
            or reject this proposal before billing locks.
          </p>

          <label className="field">
            <span className="text-label-md">Substitute product</span>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="select"
            >
              <option value="">Choose a product…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatINR(p.pricePaise)} ({p.stockQty} in stock)
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="text-label-md">Quantity</span>
            <input
              type="number"
              min={1}
              max={100}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="input tabular"
            />
          </label>

          <label className="field">
            <span className="text-label-md">Note for customer (optional)</span>
            <input
              type="text"
              placeholder="Out of stock on shelf"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="input"
            />
          </label>
        </>
      ) : null}
    </ConfirmModal>
  )
}
