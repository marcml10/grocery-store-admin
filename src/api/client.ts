import type { AuthResponse } from '@marcml10/shared-contracts'
import axios, { type InternalAxiosRequestConfig } from 'axios'

export const API_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ?? API_URL.replace(/\/api\/?$/, '')

const AUTH_SCOPE = 'staff'

let accessToken: string | null = null
let refreshPromise: Promise<AuthResponse | null> | null = null
let onAuthCleared: (() => void) | null = null

export function setAccessToken(token: string | null): void {
  accessToken = token
}

export function getAccessToken(): string | null {
  return accessToken
}

export function setAuthClearedHandler(handler: () => void): void {
  onAuthCleared = handler
}

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})


export async function refreshSession(): Promise<AuthResponse | null> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ success: true; data: AuthResponse }>(
        `${API_URL}/auth/refresh`,
        { scope: AUTH_SCOPE },
        { withCredentials: true },
      )
      .then((res) => {
        const role = res.data.data.user.role
        if (role !== 'admin' && role !== 'packer') {
          setAccessToken(null)
          onAuthCleared?.()
          return null
        }
        setAccessToken(res.data.data.accessToken)
        return res.data.data
      })
      .catch(() => {
        setAccessToken(null)
        onAuthCleared?.()
        return null
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

api.interceptors.response.use(
  (res) => res,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) {
      return Promise.reject(error)
    }
    const config = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }
    const isAuthRoute =
      config.url?.includes('/auth/refresh') ||
      config.url?.includes('/auth/staff/login')
    if (error.response?.status === 401 && !config._retry && !isAuthRoute) {
      config._retry = true
      const session = await refreshSession()
      if (session?.accessToken) {
        config.headers.Authorization = `Bearer ${session.accessToken}`
        return api(config)
      }
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as
      | { error?: { message?: string } }
      | undefined
    if (body?.error?.message) return body.error.message
    return err.message
  }
  return err instanceof Error ? err.message : 'Something went wrong'
}
