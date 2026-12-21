import type { OrderDto } from '@marcml10/shared-contracts'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { api } from '../../api/client.ts'
import { Icon } from '../../components/Icon.tsx'
import { NumericBadge } from '../../components/NumericBadge.tsx'
import { useAuth } from '../auth/AuthContext.tsx'
import { useQueueSocket } from '../orders/useOrderSocket.ts'

// Route chunk preloaders (bundle-preload)
const preloaders = new Map<string, () => Promise<unknown>>([
  ['/', () => import('../queue/QueuePage.tsx')],
  ['/admin/catalog', () => import('../catalog/AdminCatalogPage.tsx')],
])

function preloadRoute(path: string): void {
  const loader = preloaders.get(path)
  if (loader) void loader()
}

// Hoisted static JSX (rendering-hoist-jsx)
const BRAND_ICON = <Icon name="shopping_basket" size={18} />
const QUEUE_ICON = <Icon name="receipt_long" size={18} />
const CATALOG_ICON = <Icon name="inventory_2" size={18} />
const LOGOUT_ICON = <Icon name="logout" size={18} />

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive ? 'nav-link active' : 'nav-link'
}

export function StaffShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useQueueSocket(Boolean(user))

  // Shares query cache with QueuePage (client-swr-dedup)
  const queueQuery = useQuery({
    queryKey: ['orders-queue', 'ALL'],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<{ success: true; data: { items: OrderDto[] } }>(
        '/orders/queue',
      )
      return res.data.data.items
    },
  })

  // Single-pass derived badge count (rerender-derived-state-no-effect)
  let activeOrders = 0
  if (queueQuery.data) {
    for (const order of queueQuery.data) {
      if (order.status !== 'PICKED_UP' && order.status !== 'CANCELLED') {
        activeOrders += 1
      }
    }
  }

  async function handleLogout(): Promise<void> {
    if (!window.confirm('Are you sure you want to log out?')) return
    await logout()
    navigate('/login', { replace: true })
  }

  const isAdmin = user?.role === 'admin'

  return (
    <div className="app-shell">
      <aside className="sidebar no-print">
        <div>
          <div className="sidebar-brand">
            <span className="sidebar-logo">{BRAND_ICON}</span>
            <div>
              <p className="text-title-md">FreshPick Ops</p>
              <p className="text-label-md text-muted">Store Fulfillment</p>
            </div>
          </div>

          <nav aria-label="Main navigation" className="sidebar-nav">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onMouseEnter={() => preloadRoute('/')}
              onFocus={() => preloadRoute('/')}
            >
              <span className="nav-link-inner">
                {QUEUE_ICON}
                <span>Order Queue</span>
              </span>
              {activeOrders > 0 ? <NumericBadge value={activeOrders} /> : null}
            </NavLink>

            {isAdmin ? (
                <NavLink
                  to="/admin/catalog"
                  className={navLinkClass}
                  onMouseEnter={() => preloadRoute('/admin/catalog')}
                  onFocus={() => preloadRoute('/admin/catalog')}
                >
                  <span className="nav-link-inner">
                    {CATALOG_ICON}
                    <span>Catalog &amp; Stock</span>
                  </span>
                </NavLink>
            ) : null}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-meta">
              <p className="text-title-md truncate">
                {user?.name ?? user?.email ?? 'Staff'}
              </p>
              <p className="text-label-md text-muted truncate">
                {user?.email ?? ''}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-icon"
              aria-label="Sign out"
              onClick={() => void handleLogout()}
            >
              {LOGOUT_ICON}
            </button>
          </div>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar no-print">
          <div className="topbar-left">
            <span
              className="status-dot-open"
              role="status"
              aria-label="Store Open"
            />
            <span className="text-title-md">Store Open</span>
            <span className="text-body-sm text-muted">
              Click &amp; Collect Fulfillment
            </span>
          </div>

          <div className="topbar-right">
            {user ? (
              <span className="badge badge-neutral">
                {user.role.toUpperCase()}
              </span>
            ) : null}
          </div>
        </header>

        <main className="workspace">{children}</main>
      </div>
    </div>
  )
}
