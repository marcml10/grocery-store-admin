import type { OrderDto, OrderStatus } from '@marcml10/shared-contracts'
import { useQuery } from '@tanstack/react-query'
import { useDeferredValue, useState } from 'react'
import { api, getApiErrorMessage } from '../../api/client.ts'
import { Icon } from '../../components/Icon.tsx'
import { KpiCard } from '../../components/KpiCard.tsx'
import { StatusTabs, type TabOption } from '../../components/StatusTabs.tsx'
import { OrderQueueTable } from './OrderQueueTable.tsx'

type QueueTab = OrderStatus | 'ALL'

const REFRESH_ICON = <Icon name="refresh" size={16} />
const SEARCH_ICON = <Icon name="search" size={18} className="input-search-icon" />

const TAB_DEFS: readonly { value: QueueTab; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PLACED', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PACKING', label: 'Packing' },
  { value: 'AWAITING_SUBSTITUTION_APPROVAL', label: 'Awaiting Sub' },
  { value: 'READY', label: 'Ready' },
  { value: 'PICKED_UP', label: 'Picked Up' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export function QueuePage() {
  const [tab, setTab] = useState<QueueTab>('ALL')
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)

  // Shares cache key with StaffShell (client-swr-dedup)
  const queueQuery = useQuery({
    queryKey: ['orders-queue', 'ALL'],
    queryFn: async () => {
      const res = await api.get<{ success: true; data: { items: OrderDto[] } }>(
        '/orders/queue',
      )
      return res.data.data.items
    },
  })

  // Single-pass derived KPIs, tab counts, and filtered list (js-combine-iterations)
  const orders = queueQuery.data ?? []
  const statusCounts = new Map<OrderStatus, number>()
  let activeCount = 0
  let packingCount = 0
  let readyCount = 0
  let unpaidActiveCount = 0
  const needle = deferredSearch.trim().toLowerCase()
  const filtered: OrderDto[] = []

  for (const order of orders) {
    statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1)

    if (order.status !== 'PICKED_UP' && order.status !== 'CANCELLED') {
      activeCount += 1
      if (order.paymentStatus === 'PENDING') {
        unpaidActiveCount += 1
      }
    }
    if (
      order.status === 'PACKING' ||
      order.status === 'AWAITING_SUBSTITUTION_APPROVAL'
    ) {
      packingCount += 1
    }
    if (order.status === 'READY') {
      readyCount += 1
    }

    const matchesTab = tab === 'ALL' || order.status === tab
    const matchesSearch =
      needle.length === 0 ||
      order.orderNumber.toLowerCase().includes(needle)
    if (matchesTab && matchesSearch) {
      filtered.push(order)
    }
  }

  const tabOptions: TabOption<QueueTab>[] = TAB_DEFS.map((t) => ({
    value: t.value,
    label: t.label,
    count: t.value === 'ALL' ? orders.length : (statusCounts.get(t.value) ?? 0),
  }))

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="text-headline-lg">Live Order Queue</h1>
          <p className="text-body-sm text-muted">
            Monitor incoming orders, packing progress, and pickup handovers.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={queueQuery.isFetching}
            onClick={() => void queueQuery.refetch()}
          >
            {REFRESH_ICON}
            <span>{queueQuery.isFetching ? 'Refreshing…' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      <section className="grid-12" aria-label="Queue metrics">
        <div className="col-3">
          <KpiCard
            label="Active Orders"
            value={activeCount}
            meta={`${orders.length} total`}
            icon="receipt_long"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Packing Now"
            value={packingCount}
            meta="In fulfillment"
            icon="inventory"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Ready for Pickup"
            value={readyCount}
            meta="Counter handover"
            metaTone={readyCount > 0 ? 'primary' : 'muted'}
            icon="check_circle"
          />
        </div>
        <div className="col-3">
          <KpiCard
            label="Payment Pending"
            value={unpaidActiveCount}
            meta="Collect at counter"
            metaTone={unpaidActiveCount > 0 ? 'warning' : 'muted'}
            icon="payments"
          />
        </div>
      </section>

      <div className="toolbar">
        <StatusTabs
          ariaLabel="Filter orders by status"
          options={tabOptions}
          activeValue={tab}
          onChange={setTab}
        />

        <div className="input-search-wrap">
          {SEARCH_ICON}
          <input
            type="search"
            aria-label="Search order number"
            placeholder="Search order #…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
          />
        </div>
      </div>

      <OrderQueueTable
        orders={filtered}
        loading={queueQuery.isLoading}
        error={
          queueQuery.isError ? getApiErrorMessage(queueQuery.error) : null
        }
        onRetry={() => void queueQuery.refetch()}
      />
    </>
  )
}
