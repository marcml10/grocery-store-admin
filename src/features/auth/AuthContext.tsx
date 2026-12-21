import type { AuthResponse, AuthUser } from '@marcml10/shared-contracts'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  api,
  refreshSession,
  setAccessToken,
  setAuthClearedHandler,
} from '../../api/client'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setAuthClearedHandler(() => {
      if (active) setUser(null)
    })

    async function restoreSession() {
      const refreshed = await refreshSession()
      if (!active) return
      if (refreshed) {
        setUser(refreshed.user)
        setLoading(false)
        return
      }

      if (active) setLoading(false)
    }

    void restoreSession()
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.post<{ success: true; data: AuthResponse }>(
        '/auth/staff/login',
        { email: email.trim().toLowerCase(), password },
      )
      const session = res.data.data
      setAccessToken(session.accessToken)
      setUser(session.user)
      return session.user
    },
    [],
  )

  const logout = useCallback(async () => {
    await api.post('/auth/logout', { scope: 'staff' }).catch(() => undefined)
    setAccessToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
