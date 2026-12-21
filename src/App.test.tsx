import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from './features/auth/AuthContext'
import { LoginPage } from './features/auth/LoginPage'

describe('FreshPick Ops LoginPage', () => {
  it('renders staff login form', () => {
    const qc = new QueryClient()
    render(
      <QueryClientProvider client={qc}>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    )
    expect(screen.getByText('FreshPick Ops')).toBeTruthy()
    expect(screen.getByText('Sign In')).toBeTruthy()
  })
})
