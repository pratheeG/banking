import { describe, it, expect } from 'vitest'
import { mockCards } from './bankingApi'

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
