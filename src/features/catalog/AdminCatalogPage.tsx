import {
  formatINR,
  type CategoryDto,
  type ProductDto,
} from '@marcml10/shared-contracts'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeferredValue, useState } from 'react'
import { api, getApiErrorMessage } from '../../api/client.ts'
import { ConfirmModal } from '../../components/ConfirmModal.tsx'
import { Icon } from '../../components/Icon.tsx'
import { KpiCard } from '../../components/KpiCard.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import {
  AddProductModal,
  type CreateProductFormPayload,
} from './AddProductModal.tsx'

const LOW_STOCK_THRESHOLD = 10
const ADD_ICON = <Icon name="add" size={18} />
const SEARCH_ICON = <Icon name="search" size={18} className="input-search-icon" />
const ERROR_ICON = <Icon name="error" size={18} />
const EMPTY_ICON = <Icon name="inventory_2" size={28} />

function ProductStockCell({
  product,
  pending,
  onSave,
}: {
  product: ProductDto
  pending: boolean
  onSave: (stockQty: number) => void
}) {
  const [draft, setDraft] = useState(String(product.stockQty))
  const parsed = Number(draft)
  const changed =
    Number.isInteger(parsed) && parsed >= 0 && parsed !== product.stockQty

  return (
    <div className="row-gap-sm" style={{ justifyContent: 'flex-end' }}>
      <input
        type="number"
        min="0"
        step="1"
        aria-label={`Stock quantity for ${product.name}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="input stock-input"
      />
      {changed ? (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={pending}
          onClick={() => onSave(parsed)}
        >
          Save
        </button>
      ) : null}
    </div>
  )
}

export function AdminCatalogPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [addOpen, setAddOpen] = useState(false)
  const [toggleTarget, setToggleTarget] = useState<ProductDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const res = await api.get<{
        success: true
        data: { items: CategoryDto[] }
      }>('/catalog/categories?includeInactive=true')
      return res.data.data.items
    },
  })

  const productsQuery = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const res = await api.get<{
        success: true
        data: { items: ProductDto[] }
      }>('/catalog/products?includeInactive=true&limit=100')
      return res.data.data.items
    },
  })

  const createProduct = useMutation({
    mutationFn: async (payload: CreateProductFormPayload) => {
      await api.post('/catalog/products', payload)
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-products'] })
      setAddOpen(false)
      setError(null)
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  const updateProduct = useMutation({
    mutationFn: async (input: {
      id: string
      patch: Partial<Pick<ProductDto, 'stockQty' | 'isActive'>>
    }) => {
      await api.patch(`/catalog/products/${input.id}`, input.patch)
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-products'] })
      setToggleTarget(null)
      setError(null)
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  const categories = categoriesQuery.data ?? []
  const products = productsQuery.data ?? []

  // O(1) category lookup map (js-index-maps)
  const categoryNameById = new Map<string, string>()
  for (const c of categories) {
    categoryNameById.set(c.id, c.name)
  }

  // Single-pass derived counts & filtered rows (js-combine-iterations)
  let lowStockCount = 0
  let outOfStockCount = 0
  let inactiveCount = 0
  const needle = deferredSearch.trim().toLowerCase()
  const filtered: ProductDto[] = []

  for (const p of products) {
    if (!p.isActive) {
      inactiveCount += 1
    } else if (p.stockQty === 0) {
      outOfStockCount += 1
    } else if (p.stockQty <= LOW_STOCK_THRESHOLD) {
      lowStockCount += 1
    }

    const matchesCategory =
      categoryFilter === 'ALL' || p.categoryId === categoryFilter
    const matchesSearch =
      needle.length === 0 ||
      p.sku.toLowerCase().includes(needle) ||
      p.name.toLowerCase().includes(needle)
    if (matchesCategory && matchesSearch) {
      filtered.push(p)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="text-headline-lg">Catalog &amp; Stock</h1>
          <p className="text-body-sm text-muted">
            Manage SKUs, pricing, stock levels, and product availability.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setError(null)
              setAddOpen(true)
            }}
          >
            {ADD_ICON}
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <section className="grid-12" aria-label="Inventory metrics">
        <div className="col-3">
          <KpiCard
            label="Total SKUs"
            value={products.length}
            meta={`${categories.length} categories`}
            icon="inventory_2"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Low Stock"
            value={lowStockCount}
            meta={`≤ ${LOW_STOCK_THRESHOLD} units`}
            metaTone={lowStockCount > 0 ? 'warning' : 'muted'}
            icon="warning"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Out of Stock"
            value={outOfStockCount}
            meta="Needs restock"
            metaTone={outOfStockCount > 0 ? 'error' : 'muted'}
            icon="remove_shopping_cart"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Inactive"
            value={inactiveCount}
            meta="Hidden from store"
            icon="visibility_off"
          />
        </div>
      </section>

      {error ? (
        <div className="alert alert-error" role="alert">
          {ERROR_ICON}
          <span>{error}</span>
        </div>
      ) : null}

      <div className="toolbar">
        <div className="row-gap-sm" style={{ flexWrap: 'wrap' }}>
          <div className="input-search-wrap">
            {SEARCH_ICON}
            <input
              type="search"
              aria-label="Search SKU or product name"
              placeholder="Search SKU or name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="select"
            style={{ width: 'auto', minWidth: '180px' }}
          >
            <option value="ALL">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Category</th>
              <th>Unit</th>
              <th className="text-right">Price</th>
              <th className="text-right">GST</th>
              <th>Status</th>
              <th className="text-right">Stock</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {productsQuery.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className="empty-state" role="status">
                    <p className="text-body-sm">Loading catalog…</p>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9}>
                  <div className="empty-state">
                    {EMPTY_ICON}
                    <p className="text-title-md">No products found</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const statusBadge = !p.isActive
                  ? { label: 'Inactive', tone: 'neutral' as const }
                  : p.stockQty === 0
                    ? { label: 'Out of Stock', tone: 'error' as const }
                    : p.stockQty <= LOW_STOCK_THRESHOLD
                      ? { label: 'Low Stock', tone: 'warning' as const }
                      : { label: 'In Stock', tone: 'success' as const }

                return (
                  <tr key={p.id}>
                    <td>
                      <span className="mono">{p.sku}</span>
                    </td>
                    <td className="text-title-md">{p.name}</td>
                    <td className="text-body-sm text-muted">
                      {categoryNameById.get(p.categoryId) ?? '—'}
                    </td>
                    <td className="text-body-sm text-muted">{p.unit}</td>
                    <td className="text-right mono">
                      {formatINR(p.pricePaise)}
                    </td>
                    <td className="text-right text-body-sm text-muted tabular">
                      {p.gstPercent}% {p.isTaxInclusive ? 'incl' : 'excl'}
                    </td>
                    <td>
                      <StatusBadge
                        label={statusBadge.label}
                        tone={statusBadge.tone}
                      />
                    </td>
                    <td className="text-right">
                      <ProductStockCell
                        key={`${p.id}-${p.stockQty}`}
                        product={p}
                        pending={updateProduct.isPending}
                        onSave={(stockQty) =>
                          updateProduct.mutate({
                            id: p.id,
                            patch: { stockQty },
                          })
                        }
                      />
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className={
                          p.isActive
                            ? 'btn btn-destructive btn-sm'
                            : 'btn btn-secondary btn-sm'
                        }
                        disabled={updateProduct.isPending}
                        onClick={() => {
                          if (p.isActive) {
                            setToggleTarget(p)
                          } else {
                            updateProduct.mutate({
                              id: p.id,
                              patch: { isActive: true },
                            })
                          }
                        }}
                      >
                        {p.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {addOpen ? (
        <AddProductModal
          open
          categories={categories}
          pending={createProduct.isPending}
          error={error}
          onClose={() => setAddOpen(false)}
          onSubmit={(payload) => createProduct.mutate(payload)}
        />
      ) : null}

      <ConfirmModal
        open={Boolean(toggleTarget)}
        title="Deactivate Product"
        confirmLabel="Deactivate SKU"
        destructive
        pending={updateProduct.isPending}
        error={error}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => {
          if (toggleTarget) {
            updateProduct.mutate({
              id: toggleTarget.id,
              patch: { isActive: false },
            })
          }
        }}
      >
        {toggleTarget ? (
          <p className="text-body-sm">
            Hide <strong>{toggleTarget.name}</strong> (
            <span className="mono">{toggleTarget.sku}</span>) from the customer
            storefront? Existing orders are not affected.
          </p>
        ) : null}
      </ConfirmModal>
    </>
  )
}
