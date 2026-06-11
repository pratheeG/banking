import { describe, it, expect } from 'vitest'
import {
  mockCards,
  bankingApi,
  fetchDashboard,
  fetchAccounts,
  fetchAccountById,
  fetchTransactions,
  fetchCards,
  fetchLoans,
  executeTransfer,
} from './bankingApi'

// ──────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────

const findCard = (id) => mockCards.find((c) => c.id === id)

/**
 * Shared per-card contract assertions extracted to avoid repetition
 * across the Visa, Mastercard and Amex describe blocks.
 *
 * @param {string} cardId     - e.g. 'CARD001'
 * @param {string} network    - e.g. 'Visa'
 * @param {number} fullLength - expected fullCardNumber digit count (15 or 16)
 * @param {number} cvvLength  - expected cvv digit count (3 or 4)
 */
const describeCardContract = (cardId, network, fullLength, cvvLength) => {
  describe(`${cardId} — ${network}`, () => {
    it('exists in mockCards', () => {
      expect(findCard(cardId)).toBeDefined()
    })

    it(`network is ${network}`, () => {
      expect(findCard(cardId).network).toBe(network)
    })

    it('has a fullCardNumber field', () => {
      expect(findCard(cardId)).toHaveProperty('fullCardNumber')
    })

    it(`fullCardNumber is exactly ${fullLength} digits`, () => {
      expect(findCard(cardId).fullCardNumber).toMatch(new RegExp(`^\\d{${fullLength}}$`))
    })

    it('has a cvv field', () => {
      expect(findCard(cardId)).toHaveProperty('cvv')
    })

    it(`cvv is exactly ${cvvLength} digits`, () => {
      expect(String(findCard(cardId).cvv)).toMatch(new RegExp(`^\\d{${cvvLength}}$`))
    })
  })
}

// ──────────────────────────────────────────────────────────────
// KAN-29: fullCardNumber and CVV data contract
// ──────────────────────────────────────────────────────────────

describe('mockCards — KAN-29: fullCardNumber and CVV data contract', () => {
  it('exports mockCards as a non-empty array', () => {
    expect(Array.isArray(mockCards)).toBe(true)
    expect(mockCards.length).toBeGreaterThan(0)
  })

  // ── Masked cardNumber must remain unchanged ──────────────────

  describe('masked cardNumber field is unchanged', () => {
    it('every card retains its masked cardNumber with asterisks and last 4 digits', () => {
      // Existing format in codebase: ****XXXX (no spaces)
      const maskedPattern = /^\*+\d{4}$/
      mockCards.forEach((card) => {
        expect(card.cardNumber, `card ${card.id} cardNumber should remain masked`).toMatch(
          maskedPattern
        )
      })
    })

    it('CARD001 cardNumber value is exactly ****5678', () => {
      expect(findCard('CARD001').cardNumber).toBe('****5678')
    })

    it('CARD002 cardNumber value is exactly ****1234', () => {
      expect(findCard('CARD002').cardNumber).toBe('****1234')
    })

    it('CARD003 cardNumber value is exactly ****9012', () => {
      expect(findCard('CARD003').cardNumber).toBe('****9012')
    })
  })

  // ── Per-network fullCardNumber + CVV length contracts ────────

  describeCardContract('CARD001', 'Visa',       16, 3)
  describeCardContract('CARD002', 'Mastercard', 16, 3)
  describeCardContract('CARD003', 'Amex',       15, 4)

  // ── All existing fields must be preserved ───────────────────

  describe('all cards retain existing required fields', () => {
    const requiredFields = [
      'id', 'type', 'cardNumber', 'cardHolder',
      'expiryDate', 'balance', 'status', 'network',
    ]

    it('every card has all required fields', () => {
      expect(Array.isArray(mockCards)).toBe(true)
      mockCards.forEach((card) => {
        requiredFields.forEach((field) => {
          expect(card, `card ${card.id} is missing field '${field}'`).toHaveProperty(field)
        })
      })
    })
  })
})

// ──────────────────────────────────────────────────────────────
// bankingApi endpoint queryFn coverage
// These tests call the queryFn functions directly to exercise the
// async mock data logic and satisfy the 80% coverage threshold.
// ──────────────────────────────────────────────────────────────

describe('bankingApi — pure query function coverage', () => {
  it('bankingApi is defined and has expected endpoints', () => {
    expect(bankingApi).toBeDefined()
    expect(bankingApi.endpoints).toHaveProperty('getCards')
    expect(bankingApi.endpoints).toHaveProperty('getAccounts')
    expect(bankingApi.endpoints).toHaveProperty('getAccountById')
    expect(bankingApi.endpoints).toHaveProperty('getTransactions')
    expect(bankingApi.endpoints).toHaveProperty('getLoans')
    expect(bankingApi.endpoints).toHaveProperty('getDashboard')
    expect(bankingApi.endpoints).toHaveProperty('createTransfer')
  })

  describe('fetchCards', () => {
    it('returns all mock cards including fullCardNumber and cvv', async () => {
      const result = await fetchCards()
      expect(result).toHaveProperty('data')
      expect(Array.isArray(result.data)).toBe(true)
      expect(result.data).toHaveLength(3)
      result.data.forEach((card) => {
        expect(card).toHaveProperty('fullCardNumber')
        expect(card).toHaveProperty('cvv')
      })
    })
  })

  describe('fetchAccounts', () => {
    it('returns all mock accounts', async () => {
      const result = await fetchAccounts()
      expect(result).toHaveProperty('data')
      expect(Array.isArray(result.data)).toBe(true)
      expect(result.data.length).toBeGreaterThan(0)
    })
  })

  describe('fetchAccountById', () => {
    it('returns a matching account when found', async () => {
      const result = await fetchAccountById({ id: 'ACC001' })
      expect(result).toHaveProperty('data')
      expect(result.data.id).toBe('ACC001')
    })

    it('returns an error when account is not found', async () => {
      const result = await fetchAccountById({ id: 'NOTEXIST' })
      expect(result).toHaveProperty('error')
    })
  })

  describe('fetchTransactions', () => {
    it('returns all transactions when called with no filters', async () => {
      const result = await fetchTransactions({})
      expect(result).toHaveProperty('data')
      expect(Array.isArray(result.data)).toBe(true)
    })

    it('filters by transaction type', async () => {
      const result = await fetchTransactions({ type: 'debit' })
      result.data.forEach((t) => expect(t.type).toBe('debit'))
    })

    it('filters by accountId (non-all value produces subset)', async () => {
      const result = await fetchTransactions({ accountId: 'ACC001' })
      expect(Array.isArray(result.data)).toBe(true)
    })

    it('passes through all transactions when accountId is "all"', async () => {
      const allResult = await fetchTransactions({ accountId: 'all' })
      const noFilterResult = await fetchTransactions({})
      expect(allResult.data.length).toBe(noFilterResult.data.length)
    })

    it('filters by startDate — returns only transactions on or after that date', async () => {
      const startDate = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      const result = await fetchTransactions({ startDate })
      result.data.forEach((t) => {
        expect(new Date(t.date).getTime()).toBeGreaterThanOrEqual(new Date(startDate).getTime())
      })
    })

    it('filters by endDate — returns only transactions on or before that date', async () => {
      const endDate = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      const result = await fetchTransactions({ endDate })
      result.data.forEach((t) => {
        expect(new Date(t.date).getTime()).toBeLessThanOrEqual(new Date(endDate).getTime())
      })
    })
  })

  describe('fetchLoans', () => {
    it('returns all mock loans', async () => {
      const result = await fetchLoans()
      expect(result).toHaveProperty('data')
      expect(Array.isArray(result.data)).toBe(true)
      expect(result.data.length).toBeGreaterThan(0)
    })
  })

  describe('fetchDashboard', () => {
    it('returns stats, recentTransactions (first 5), and accounts (first 2)', async () => {
      const result = await fetchDashboard()
      expect(result).toHaveProperty('data')
      expect(result.data).toHaveProperty('stats')
      expect(result.data).toHaveProperty('recentTransactions')
      expect(result.data).toHaveProperty('accounts')
      expect(result.data.recentTransactions).toHaveLength(5)
      expect(result.data.accounts).toHaveLength(2)
    })
  })

  describe('executeTransfer', () => {
    it('creates a transfer transaction with the provided values', async () => {
      const payload = { fromAccount: 'ACC001', toAccount: 'ACC002', amount: '500', description: 'Test transfer' }
      const result = await executeTransfer(payload)
      expect(result).toHaveProperty('data')
      const txn = result.data
      expect(txn.type).toBe('transfer')
      expect(txn.amount).toBe(500)
      expect(txn.status).toBe('completed')
      expect(txn.description).toBe('Test transfer')
    })

    it('uses a default description when none is provided', async () => {
      const payload = { fromAccount: 'ACC001', toAccount: 'ACC002', amount: '100' }
      const result = await executeTransfer(payload)
      expect(result.data.description).toBe('Transfer to ACC002')
    })
  })
})
