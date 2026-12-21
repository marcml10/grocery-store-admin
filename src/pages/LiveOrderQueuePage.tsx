import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon.tsx'
import { KpiCard } from '../components/KpiCard.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { StatusTabs } from '../components/StatusTabs.tsx'
import type { TabOption } from '../components/StatusTabs.tsx'
import { formatMoneyMinor, formatOrderCode, formatProgress } from '../lib/format.ts'
import { useOpsState } from '../lib/opsStore.ts'
import { getOrderStatusMeta } from '../lib/statusMeta.ts'
import type { OrderStatus } from '../lib/types.ts'

type FilterValue = 'ALL' | OrderStatus

export default function LiveOrderQueuePage() {
  const { orders } = useOpsState()
  const [statusFilter, setStatusFilter] = useState<FilterValue>('ALL')
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()

  // Single-pass counts + filtered list (js-combine-iterations)
  let placedCount = 0
  let packingCount = 0
  let readyCount = 0
  let pickedUpCount = 0
  let refundTotalMinor = 0

  const filtered = []
  for (const order of orders) {
    refundTotalMinor += order.refundedMinor
    if (order.status === 'PLACED') placedCount += 1
    else if (order.status === 'PACKING') packingCount += 1
    else if (order.status === 'READY') readyCount += 1
    else if (order.status === 'PICKED_UP') pickedUpCount += 1

    const matchesStatus =
      statusFilter === 'ALL'
        ? order.status !== 'PICKED_UP'
        : order.status === statusFilter
    if (!matchesStatus) continue

    if (
      normalizedQuery &&
      !order.code.toLowerCase().includes(normalizedQuery) &&
      !order.customerName.toLowerCase().includes(normalizedQuery)
    ) {
      continue
    }
    filtered.push(order)
  }

  const activeCount = placedCount + packingCount + readyCount
  const tabOptions: TabOption<FilterValue>[] = [
    { value: 'ALL', label: 'All Active', count: activeCount },
    { value: 'PLACED', label: 'Placed', count: placedCount },
    { value: 'PACKING', label: 'Packing', count: packingCount },
    { value: 'READY', label: 'Ready', count: readyCount },
    { value: 'PICKED_UP', label: 'Picked Up', count: pickedUpCount },
  ]

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="text-headline-lg">Live Order Queue</h1>
          <p className="text-body-sm text-muted">
            Monitor incoming orders, packing progress, and ready pickups.
          </p>
        </div>
        <div className="page-header-actions">
          <Link to="/handover" className="btn btn-primary">
            <Icon name="qr_code_scanner" size={18} />
            <span>Open Handover</span>
          </Link>
        </div>
      </div>

      <section className="grid-12" aria-label="Order summary metrics">
        <div className="col-3">
          <KpiCard
            label="Active Orders"
            value={activeCount}
            meta={`${placedCount} placed`}
            icon="receipt_long"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Packing In Progress"
            value={packingCount}
            meta="In aisles"
            icon="shopping_bag"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Ready for Pickup"
            value={readyCount}
            meta="At counter"
            metaTone="primary"
            icon="check_circle"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Refunds Issued"
            value={formatMoneyMinor(refundTotalMinor)}
            meta="Current shift"
            metaTone={refundTotalMinor > 0 ? 'error' : 'muted'}
            icon="currency_exchange"
          />
        </div>
      </section>

      <div className="toolbar">
        <StatusTabs
          ariaLabel="Order queue status filter"
          options={tabOptions}
          activeValue={statusFilter}
          onChange={setStatusFilter}
        />

        <div className="input-search-wrap">
          <Icon name="search" size={18} className="input-search-icon" />
          <label htmlFor="order-search" className="sr-only">
            Search orders by ID, customer, or slot
          </label>
          <input
            id="order-search"
            type="search"
            className="input"
            placeholder="Search order ID, customer, slot…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrap">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Icon name="inbox" size={24} />
            <p className="text-title-md">No matching orders</p>
            <p className="text-body-sm">
              Adjust status filter or clear your search query.
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Order ID</th>
                <th scope="col">Customer</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-right">
                  Picked
                </th>
                <th scope="col" className="text-right">
                  Refunded
                </th>
                <th scope="col" className="text-right">
                  Total
                </th>
                <th scope="col" className="text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const statusMeta = getOrderStatusMeta(order.status)
                let packedCount = 0
                for (const item of order.items) {
                  if (item.status === 'PACKED') {
                    packedCount += 1
                  }
                }
                return (
                  <tr key={order.id}>
                    <td className="mono">{formatOrderCode(order.code)}</td>
                    <td>{order.customerName}</td>
                    <td>
                      <StatusBadge
                        label={statusMeta.label}
                        tone={statusMeta.tone}
                      />
                    </td>
                    <td className="text-right tabular">
                      {formatProgress(packedCount, order.items.length)}
                    </td>
                    <td
                      className={`text-right tabular ${
                        order.refundedMinor > 0 ? 'text-error' : 'text-muted'
                      }`}
                    >
                      {formatMoneyMinor(order.refundedMinor)}
                    </td>
                    <td className="text-right tabular">
                      {formatMoneyMinor(order.capturedMinor)}
                    </td>
                    <td className="text-right">
                      <Link
                        to={`/orders/${order.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        {order.status === 'PACKING' || order.status === 'PLACED'
                          ? 'Pack Order'
                          : 'View Details'}
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
