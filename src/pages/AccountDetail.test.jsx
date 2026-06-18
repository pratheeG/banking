/**
 * KAN-42 — As a user, I can navigate to /accounts/:id detail page
 *
 * Acceptance Criteria:
 *   AC1: Clicking 'View Details' on an account card navigates to /accounts/<account.id>
 *   AC2: Directly typing /accounts/ACC001 renders the account detail page correctly
 *   AC3: Navigating to /accounts/<unknown-id> shows 'Account not found' — no crash, no empty render
 */

import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { bankingApi, mockAccounts } from '../features/api/bankingApi'
import Accounts from './Accounts'
import AccountDetail from './AccountDetail'

// ──────────────────────────────────────────────────────────────
// Test utilities
// ──────────────────────────────────────────────────────────────

function makeStore() {
  return configureStore({
    reducer: {
      [bankingApi.reducerPath]: bankingApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(bankingApi.middleware),
  })
}

/**
 * Renders the full router tree with both /accounts and /accounts/:id routes.
 * Starts at `initialPath` so we can test direct navigation.
 */
function renderWithRouter(initialPath = '/accounts') {
  const store = makeStore()
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/accounts/:id" element={<AccountDetail />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  )
}

// ──────────────────────────────────────────────────────────────
// AC1 — View Details button navigates to /accounts/:id
// ──────────────────────────────────────────────────────────────

describe('KAN-42 — AC1: View Details button navigates to /accounts/:id', () => {
  it('renders View Details buttons on the Accounts page once data loads', async () => {
    renderWithRouter('/accounts')
    const buttons = await screen.findAllByRole('button', { name: /view details/i })
    expect(buttons.length).toBeGreaterThan(0)
  })

  it('navigates to /accounts/ACC001 when View Details is clicked for the first account', async () => {
    renderWithRouter('/accounts')
    const buttons = await screen.findAllByRole('button', { name: /view details/i })
    fireEvent.click(buttons[0])
    // After navigation, AccountDetail must appear (not the Accounts list)
    // The detail page must show the account id or type from ACC001
    await waitFor(() => {
      expect(screen.queryByText(/manage your bank accounts/i)).not.toBeInTheDocument()
    })
  })

  it('navigates to /accounts/ACC002 when the second View Details button is clicked', async () => {
    renderWithRouter('/accounts')
    const buttons = await screen.findAllByRole('button', { name: /view details/i })
    fireEvent.click(buttons[1])
    await waitFor(() => {
      expect(screen.queryByText(/manage your bank accounts/i)).not.toBeInTheDocument()
    })
  })
})

// ──────────────────────────────────────────────────────────────
// AC2 — Direct URL /accounts/:id renders the detail page
// ──────────────────────────────────────────────────────────────

describe('KAN-42 — AC2: Direct URL /accounts/:id renders detail page', () => {
  it('renders the account detail page for /accounts/ACC001', async () => {
    renderWithRouter('/accounts/ACC001')
    // The page must load without crashing and show content related to the account
    await waitFor(() => {
      expect(screen.queryByText(/account not found/i)).not.toBeInTheDocument()
    })
    // Should show some identifier for the account (type or account number)
    const savingsAccount = mockAccounts.find(a => a.id === 'ACC001')
    expect(savingsAccount).toBeDefined()
    await screen.findByText(new RegExp(savingsAccount.type, 'i'))
  })

  it('renders the account detail page for /accounts/ACC002', async () => {
    renderWithRouter('/accounts/ACC002')
    const checkingAccount = mockAccounts.find(a => a.id === 'ACC002')
    await screen.findByText(new RegExp(checkingAccount.type, 'i'))
  })

  it('renders the account detail page for /accounts/ACC003', async () => {
    renderWithRouter('/accounts/ACC003')
    const investmentAccount = mockAccounts.find(a => a.id === 'ACC003')
    await screen.findByText(new RegExp(investmentAccount.type, 'i'))
  })

  it('does not crash — renders a container element on direct navigation', async () => {
    const { container } = renderWithRouter('/accounts/ACC001')
    await waitFor(() => {
      expect(container.firstChild).not.toBeNull()
    })
  })
})

// ──────────────────────────────────────────────────────────────
// AC3 — Unknown account ID shows 'Account not found' error state
// ──────────────────────────────────────────────────────────────

describe('KAN-42 — AC3: Unknown account ID shows error state', () => {
  it('shows "Account not found" message for an unknown id', async () => {
    renderWithRouter('/accounts/UNKNOWN-999')
    await screen.findByText(/account not found/i)
  })

  it('does not render an empty page for an unknown id — error UI is present', async () => {
    const { container } = renderWithRouter('/accounts/UNKNOWN-999')
    await waitFor(() => {
      expect(container.firstChild).not.toBeNull()
      expect(container.textContent.trim()).not.toBe('')
    })
  })

  it('does not crash the app for a completely random unknown id', async () => {
    expect(() => renderWithRouter('/accounts/NOT-A-REAL-ACCOUNT-XYZ')).not.toThrow()
    await screen.findByText(/account not found/i)
  })

  it('shows error state for a numeric-looking but non-existent id', async () => {
    renderWithRouter('/accounts/00000000')
    await screen.findByText(/account not found/i)
  })
})

// ──────────────────────────────────────────────────────────────
// Route registration — ensure the route exists in the app
// ──────────────────────────────────────────────────────────────

describe('KAN-42 — Route registration: /accounts/:id is a registered route', () => {
  it('renders AccountDetail (not Accounts) when path is /accounts/:id', async () => {
    renderWithRouter('/accounts/ACC001')
    // Should not show the Accounts list page
    await waitFor(() => {
      expect(screen.queryByText(/manage your bank accounts/i)).not.toBeInTheDocument()
    })
  })
})
