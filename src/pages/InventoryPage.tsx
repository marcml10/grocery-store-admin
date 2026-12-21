import { useState } from 'react'
import { ConfirmModal } from '../components/ConfirmModal.tsx'
import { Icon } from '../components/Icon.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { formatMoneyMinor } from '../lib/format.ts'
import { updateInventoryStock, useOpsState } from '../lib/opsStore.ts'
import type { InventoryItem } from '../lib/types.ts'

export default function InventoryPage() {
  const { inventory } = useOpsState()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<InventoryItem | null>(null)
  const [nextQty, setNextQty] = useState('0')
  const [pending, setPending] = useState(false)

  const q = query.trim().toLowerCase()
  const visible = q
    ? inventory.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.sku.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q),
      )
    : inventory

  function openAdjustModal(item: InventoryItem) {
    setEditing(item)
    setNextQty(String(item.onHand))
  }

  function handleConfirmStock() {
    if (!editing) return
    const parsed = Number.parseInt(nextQty, 10)
    if (Number.isNaN(parsed) || parsed < 0) return
    setPending(true)
    window.setTimeout(() => {
      updateInventoryStock(editing.id, parsed)
      setPending(false)
      setEditing(null)
    }, 150)
  }

  const parsedQty = Number.parseInt(nextQty, 10)
  const invalidQty = Number.isNaN(parsedQty) || parsedQty < 0

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="text-headline-lg">Inventory &amp; Stock</h1>
          <p className="text-body-sm text-muted">
            Monitor shelf stock levels and adjust SKU availability safely.
          </p>
        </div>

        <div className="input-search-wrap">
          <Icon name="search" size={18} className="input-search-icon" />
          <label htmlFor="inventory-search" className="sr-only">
            Search inventory by SKU, product, or category
          </label>
          <input
            id="inventory-search"
            type="search"
            className="input"
            placeholder="Search SKU, product, category…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrap">
        {visible.length === 0 ? (
          <div className="empty-state">
            <Icon name="inventory_2" size={24} />
            <p className="text-title-md">No SKUs found</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">SKU</th>
                <th scope="col">Product</th>
                <th scope="col">Category</th>
                <th scope="col">Bin</th>
                <th scope="col">Stock Status</th>
                <th scope="col" className="text-right">
                  Unit Price
                </th>
                <th scope="col" className="text-right">
                  On Hand
                </th>
                <th scope="col" className="text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => {
                const isOut = item.onHand === 0
                const isLow =
                  !isOut && item.onHand <= item.lowStockThreshold

                return (
                  <tr key={item.id}>
                    <td className="mono">{item.sku}</td>
                    <td className="text-title-md">{item.name}</td>
                    <td className="text-muted">{item.category}</td>
                    <td className="mono">{item.bin}</td>
                    <td>
                      {isOut ? (
                        <StatusBadge label="Out of Stock" tone="error" />
                      ) : isLow ? (
                        <StatusBadge label="Low Stock" tone="warning" />
                      ) : (
                        <StatusBadge label="In Stock" tone="success" />
                      )}
                    </td>
                    <td className="text-right tabular">
                      {formatMoneyMinor(item.priceMinor)}
                    </td>
                    <td className="text-right tabular">{item.onHand}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openAdjustModal(item)}
                      >
                        Adjust Stock
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={editing !== null}
        title="Confirm Stock Adjustment"
        confirmLabel="Update Stock"
        pending={pending}
        disabled={invalidQty}
        error={invalidQty ? 'Enter a valid non-negative integer.' : null}
        onClose={() => setEditing(null)}
        onConfirm={handleConfirmStock}
      >
        {editing ? (
          <div className="stack-md">
            <div className="card stack-sm">
              <p className="text-title-md">{editing.name}</p>
              <p className="text-label-md text-muted mono">
                {editing.sku} · Current on hand: {editing.onHand}
              </p>
            </div>
            <div className="field">
              <label htmlFor="stock-qty" className="text-label-md">
                New on-hand quantity
              </label>
              <input
                id="stock-qty"
                type="number"
                min={0}
                step={1}
                className="input tabular"
                value={nextQty}
                onChange={(e) => setNextQty(e.target.value)}
              />
            </div>
          </div>
        ) : null}
      </ConfirmModal>
    </>
  )
}
