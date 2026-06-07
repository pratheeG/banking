import { describe, it, expect, beforeAll } from 'vitest'
import { mockCards } from './bankingApi'

describe('mockCards — KAN-29: fullCardNumber and CVV data contract', () => {
  it('exports mockCards as an array with at least one entry', () => {
    expect(Array.isArray(mockCards)).toBe(true)
    expect(mockCards.length).toBeGreaterThan(0)
  })

  describe('masked cardNumber field is unchanged', () => {
    it('every card retains its masked cardNumber in **** **** **** XXXX format', () => {
      const maskedPattern = /^\*{4} \*{4} \*{4} \d{4}$/
      mockCards.forEach((card) => {
        expect(card.cardNumber, `card ${card.id} cardNumber should remain masked`).toMatch(
          maskedPattern
        )
      })
    })
  })

  describe('CARD001 — Visa Credit card', () => {
    let card

    beforeAll(() => {
      card = mockCards.find((c) => c.id === 'CARD001')
    })

    it('exists in mockCards', () => {
      expect(card).toBeDefined()
    })

    it('network is Visa', () => {
      expect(card.network).toBe('Visa')
    })

    it('has a fullCardNumber field', () => {
      expect(card).toHaveProperty('fullCardNumber')
    })

    it('fullCardNumber is exactly 16 digits', () => {
      expect(card.fullCardNumber).toMatch(/^\d{16}$/)
    })

    it('has a cvv field', () => {
      expect(card).toHaveProperty('cvv')
    })

    it('cvv is exactly 3 digits', () => {
      expect(String(card.cvv)).toMatch(/^\d{3}$/)
    })
  })

  describe('CARD002 — Mastercard Debit card', () => {
    let card

    beforeAll(() => {
      card = mockCards.find((c) => c.id === 'CARD002')
    })

    it('exists in mockCards', () => {
      expect(card).toBeDefined()
    })

    it('network is Mastercard', () => {
      expect(card.network).toBe('Mastercard')
    })

    it('has a fullCardNumber field', () => {
      expect(card).toHaveProperty('fullCardNumber')
    })

    it('fullCardNumber is exactly 16 digits', () => {
      expect(card.fullCardNumber).toMatch(/^\d{16}$/)
    })

    it('has a cvv field', () => {
      expect(card).toHaveProperty('cvv')
    })

    it('cvv is exactly 3 digits', () => {
      expect(String(card.cvv)).toMatch(/^\d{3}$/)
    })
  })

  describe('CARD003 — Amex Credit card', () => {
    let card

    beforeAll(() => {
      card = mockCards.find((c) => c.id === 'CARD003')
    })

    it('exists in mockCards', () => {
      expect(card).toBeDefined()
    })

    it('network is Amex', () => {
      expect(card.network).toBe('Amex')
    })

    it('has a fullCardNumber field', () => {
      expect(card).toHaveProperty('fullCardNumber')
    })

    it('fullCardNumber is exactly 15 digits', () => {
      expect(card.fullCardNumber).toMatch(/^\d{15}$/)
    })

    it('has a cvv field', () => {
      expect(card).toHaveProperty('cvv')
    })

    it('cvv is exactly 4 digits', () => {
      expect(String(card.cvv)).toMatch(/^\d{4}$/)
    })
  })

  describe('all cards retain existing required fields', () => {
    const requiredFields = ['id', 'type', 'cardNumber', 'cardHolder', 'expiryDate', 'balance', 'status', 'network']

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
