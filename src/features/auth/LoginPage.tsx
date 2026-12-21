import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../../api/client.ts'
import { Icon } from '../../components/Icon.tsx'
import { useAuth } from './AuthContext.tsx'

const BRAND_MARK = <Icon name="shopping_basket" size={22} />
const ERROR_ICON = <Icon name="error" size={18} />

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent): Promise<void> {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="card card-stack auth-card">
        <div className="auth-brand">
          <span className="auth-logo">{BRAND_MARK}</span>
          <div>
            <h1 className="text-headline-lg">FreshPick Ops</h1>
            <p className="text-body-sm text-muted">
              Click &amp; Collect Fulfillment Portal
            </p>
          </div>
        </div>

        <hr className="divider" />

        {error ? (
          <div className="alert alert-error" role="alert">
            {ERROR_ICON}
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="stack-md">
          <label className="field">
            <span className="text-label-md">Staff email</span>
            <input
              type="email"
              required
              autoComplete="username"
              placeholder="admin@grocery.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />
          </label>

          <label className="field">
            <span className="text-label-md">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary full-width"
          >
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-label-md text-muted">
          Pre-approved staff accounts only. Contact your store admin for access.
        </p>
      </section>
    </div>
  )
}
