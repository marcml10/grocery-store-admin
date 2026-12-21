import {
  formatINR,
  type OrderDto,
  type OrderItemDto,
} from '@marcml10/shared-contracts'
import { Icon } from '../../components/Icon.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { getItemStatusDisplay } from '../orders/orderStatus.ts'

interface PackingChecklistProps {
  order: OrderDto
  pickingItemId: string | null
  pickPending: boolean
  onMarkPicked: (item: OrderItemDto) => void
  onOpenSubstitute: (item: OrderItemDto) => void
}

const CHECK_ICON = <Icon name="check" size={16} />
const SWAP_ICON = <Icon name="swap_horiz" size={16} />

export function PackingChecklist({
  order,
  pickingItemId,
  pickPending,
  onMarkPicked,
  onOpenSubstitute,
}: PackingChecklistProps) {
  const canPack = order.status === 'PACKING'

  return (
    <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div
        className="toolbar"
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid var(--color-outline-variant)',
          backgroundColor: 'var(--color-surface-container-low)',
        }}
      >
        <h2 className="text-title-md">Packing Checklist</h2>
        <span className="text-label-md text-muted tabular">
          {order.items.length} line{order.items.length === 1 ? '' : 's'}
        </span>
      </div>

      <div>
        {order.items.map((item) => {
          const isRejected = item.status === 'REJECTED'
          const isPacked = item.status === 'PACKED'
          const statusMeta = getItemStatusDisplay(item.status)
          const rowBusy = pickPending && pickingItemId === item.id

          return (
            <div
              key={item.id}
              className={isRejected ? 'item-row unavailable' : 'item-row'}
            >
              <span className="mono text-muted">{item.sku}</span>

              <div className="stack-sm" style={{ gap: '4px', minWidth: 0 }}>
                <p
                  className={
                    isRejected
                      ? 'text-title-md item-strike'
                      : 'text-title-md'
                  }
                >
                  {item.name}
                </p>
                <div className="row-gap-sm" style={{ flexWrap: 'wrap' }}>
                  <StatusBadge
                    label={statusMeta.label}
                    tone={statusMeta.tone}
                  />
                  <span className="text-label-md text-muted tabular">
                    Picked {item.pickedQty} / {item.orderedQty} {item.unit}
                  </span>
                </div>
                {item.substitution ? (
                  <p className="text-body-sm text-muted">
                    Substitute: <strong>{item.substitution.name}</strong> ×{' '}
                    {item.substitution.quantity} ({item.substitution.status})
                    {item.substitution.note ? ` — ${item.substitution.note}` : ''}
                  </p>
                ) : null}
              </div>

              <span className="text-body-sm tabular text-right">
                {item.orderedQty}×
              </span>

              <span className="mono text-right">
                {formatINR(item.lineTotalPaise)}
              </span>

              <div className="row-gap-sm">
                {canPack && !isRejected ? (
                  <>
                    <button
                      type="button"
                      className={
                        isPacked
                          ? 'btn btn-secondary btn-sm'
                          : 'btn btn-primary btn-sm'
                      }
                      disabled={rowBusy || isPacked}
                      onClick={() => onMarkPicked(item)}
                    >
                      {CHECK_ICON}
                      <span>
                        {rowBusy ? 'Saving…' : isPacked ? 'Packed' : 'Pick'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={pickPending}
                      onClick={() => onOpenSubstitute(item)}
                    >
                      {SWAP_ICON}
                      <span>Substitute</span>
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
