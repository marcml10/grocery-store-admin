import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RouteFallback } from './components/RouteFallback.tsx'
import { AuthProvider, useAuth } from './features/auth/AuthContext.tsx'
import { LoginPage } from './features/auth/LoginPage.tsx'
import { StaffShell } from './features/shell/StaffShell.tsx'

// Route-level code splitting (bundle-dynamic-imports)
const QueuePage = lazy(() =>
  import('./features/queue/QueuePage.tsx').then((m) => ({
    default: m.QueuePage,
  })),
)
const OrderWorkbenchPage = lazy(() =>
  import('./features/packing/OrderWorkbenchPage.tsx').then((m) => ({
    default: m.OrderWorkbenchPage,
  })),
)
const ReceiptPage = lazy(() =>
  import('./features/orders/ReceiptPage.tsx').then((m) => ({
    default: m.ReceiptPage,
  })),
)
const AdminCatalogPage = lazy(() =>
  import('./features/catalog/AdminCatalogPage.tsx').then((m) => ({
    default: m.AdminCatalogPage,
  })),
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 10_000, retry: 1 },
  },
})

function Protected({
  children,
  adminOnly = false,
}: {
  children: ReactNode
  adminOnly?: boolean
}) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="auth-page">
        <RouteFallback />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return (
    <StaffShell>
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </StaffShell>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <Protected>
                  <QueuePage />
                </Protected>
              }
            />
            <Route
              path="/orders/:id"
              element={
                <Protected>
                  <OrderWorkbenchPage />
                </Protected>
              }
            />
            <Route
              path="/orders/:id/receipt"
              element={
                <Protected>
                  <ReceiptPage />
                </Protected>
              }
            />
            <Route
              path="/admin/catalog"
              element={
                <Protected adminOnly>
                  <AdminCatalogPage />
                </Protected>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}
