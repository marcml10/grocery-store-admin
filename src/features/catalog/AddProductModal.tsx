import type { CategoryDto, UnitType } from '@marcml10/shared-contracts'
import { useState } from 'react'
import { ConfirmModal } from '../../components/ConfirmModal.tsx'

const UNITS: readonly UnitType[] = ['PCS', 'KG', 'G', 'L', 'ML', 'PACK']

export interface CreateProductFormPayload {
  sku: string
  name: string
  categoryId: string
  unit: UnitType
  pricePaise: number
  gstPercent: number
  isTaxInclusive: boolean
  stockQty: number
}

interface AddProductModalProps {
  open: boolean
  categories: readonly CategoryDto[]
  pending: boolean
  error: string | null
  onClose: () => void
  onSubmit: (payload: CreateProductFormPayload) => void
}

export function AddProductModal({
  open,
  categories,
  pending,
  error,
  onClose,
  onSubmit,
}: AddProductModalProps) {
  const [sku, setSku] = useState('')
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '')
  const [unit, setUnit] = useState<UnitType>('PCS')
  const [priceRupees, setPriceRupees] = useState('100.00')
  const [gstPercent, setGstPercent] = useState('5')
  const [isTaxInclusive, setIsTaxInclusive] = useState(true)
  const [stockQty, setStockQty] = useState('20')

  const parsedPrice = Number(priceRupees)
  const parsedGst = Number(gstPercent)
  const parsedStock = Number(stockQty)
  const valid =
    sku.trim().length > 0 &&
    name.trim().length > 0 &&
    categoryId.length > 0 &&
    Number.isFinite(parsedPrice) &&
    parsedPrice >= 0 &&
    Number.isFinite(parsedGst) &&
    parsedGst >= 0 &&
    parsedGst <= 100 &&
    Number.isInteger(parsedStock) &&
    parsedStock >= 0

  return (
    <ConfirmModal
      open={open}
      title="Add Product"
      confirmLabel="Save Product"
      pending={pending}
      disabled={!valid}
      error={error}
      onClose={onClose}
      onConfirm={() =>
        onSubmit({
          sku: sku.trim().toUpperCase(),
          name: name.trim(),
          categoryId,
          unit,
          pricePaise: Math.round(parsedPrice * 100),
          gstPercent: parsedGst,
          isTaxInclusive,
          stockQty: parsedStock,
        })
      }
    >
      <div className="grid-12">
        <label className="field col-6">
          <span className="text-label-md">SKU</span>
          <input
            type="text"
            placeholder="MILK-1L"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="input mono"
          />
        </label>

        <label className="field col-6">
          <span className="text-label-md">Unit</span>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as UnitType)}
            className="select"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </label>

        <label className="field col-12">
          <span className="text-label-md">Product name</span>
          <input
            type="text"
            placeholder="Full Cream Milk 1L"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
          />
        </label>

        <label className="field col-12">
          <span className="text-label-md">Category</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="select"
          >
            <option value="">Choose category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field col-4">
          <span className="text-label-md">Price (₹)</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={priceRupees}
            onChange={(e) => setPriceRupees(e.target.value)}
            className="input tabular"
          />
        </label>

        <label className="field col-4">
          <span className="text-label-md">GST %</span>
          <input
            type="number"
            step="0.1"
            min="0"
            max="100"
            value={gstPercent}
            onChange={(e) => setGstPercent(e.target.value)}
            className="input tabular"
          />
        </label>

        <label className="field col-4">
          <span className="text-label-md">Stock qty</span>
          <input
            type="number"
            min="0"
            step="1"
            value={stockQty}
            onChange={(e) => setStockQty(e.target.value)}
            className="input tabular"
          />
        </label>

        <div className="col-12">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isTaxInclusive}
              onChange={(e) => setIsTaxInclusive(e.target.checked)}
            />
            <span>Price includes GST</span>
          </label>
        </div>
      </div>
    </ConfirmModal>
  )
}
