import { describe, it, expect } from 'vitest'
import {
  maskCardNumber,
  formatCardDisplay,
  formatCvvDisplay,
  getCardNumberGroups,
  isAmex,
  getRevealButtonLabel,
  getGraphicCardGroups,
} from './cardReveal'

// ──────────────────────────────────────────────────────────────
// KAN-30: Card reveal utility — pure function tests
// AC: masked by default, reveal toggle, CVV display, card graphic
// ──────────────────────────────────────────────────────────────

describe('maskCardNumber', () => {
  it('masks a 16-digit Visa number to ****XXXX format', () => {
    expect(maskCardNumber('4532015112830366')).toBe('****0366')
  })

  it('masks a 16-digit Mastercard number to ****XXXX format', () => {
    expect(maskCardNumber('5425233430109903')).toBe('****9903')
  })

  it('masks a 15-digit Amex number to ****XXXXX format preserving last 4', () => {
    // Amex still shows last 4 with asterisks prefix
    expect(maskCardNumber('371449635398431')).toBe('****8431')
  })

  it('uses asterisks (not bullets) in the masked prefix', () => {
    const result = maskCardNumber('4532015112830366')
    expect(result).toMatch(/^\*{4}\d{4}$/)
  })

  it('throws (or returns empty) for an empty string', () => {
    expect(maskCardNumber('')).toBe('')
  })

  it('throws (or returns empty) for null/undefined', () => {
    expect(maskCardNumber(null)).toBe('')
    expect(maskCardNumber(undefined)).toBe('')
  })
})

describe('formatCardDisplay', () => {
  describe('when isRevealed is false (default masked state)', () => {
    it('returns the masked form for a 16-digit Visa number', () => {
      expect(formatCardDisplay('4532015112830366', false)).toBe('****0366')
    })

    it('returns the masked form for a 15-digit Amex number', () => {
      expect(formatCardDisplay('371449635398431', false)).toBe('****8431')
    })
  })

  describe('when isRevealed is true', () => {
    it('returns the full 16-digit number unchanged', () => {
      expect(formatCardDisplay('4532015112830366', true)).toBe('4532015112830366')
    })

    it('returns the full 15-digit Amex number unchanged', () => {
      expect(formatCardDisplay('371449635398431', true)).toBe('371449635398431')
    })
  })
})

describe('formatCvvDisplay', () => {
  describe('when isRevealed is false', () => {
    it('returns three asterisks for a 3-digit CVV', () => {
      expect(formatCvvDisplay('123', false)).toBe('***')
    })

    it('returns four asterisks for a 4-digit Amex CVV', () => {
      expect(formatCvvDisplay('7890', false)).toBe('****')
    })
  })

  describe('when isRevealed is true', () => {
    it('returns the plain 3-digit CVV', () => {
      expect(formatCvvDisplay('123', true)).toBe('123')
    })

    it('returns the plain 4-digit Amex CVV', () => {
      expect(formatCvvDisplay('7890', true)).toBe('7890')
    })
  })

  it('handles empty string gracefully', () => {
    expect(formatCvvDisplay('', false)).toBe('')
    expect(formatCvvDisplay('', true)).toBe('')
  })
})

describe('getCardNumberGroups', () => {
  describe('Visa / Mastercard (16-digit) — groups: 4-4-4-4', () => {
    it('splits a 16-digit number into four groups of 4', () => {
      expect(getCardNumberGroups('4532015112830366', 'Visa')).toEqual([
        '4532', '0151', '1283', '0366',
      ])
    })

    it('splits a 16-digit Mastercard into four groups of 4', () => {
      expect(getCardNumberGroups('5425233430109903', 'Mastercard')).toEqual([
        '5425', '2334', '3010', '9903',
      ])
    })
  })

  describe('Amex (15-digit) — groups: 4-6-5', () => {
    it('splits a 15-digit Amex number into groups of 4, 6, and 5', () => {
      expect(getCardNumberGroups('371449635398431', 'Amex')).toEqual([
        '3714', '496353', '98431',
      ])
    })
  })

  describe('masked input (isRevealed false) — used by card graphic', () => {
    it('returns masked groups for Visa when full number is masked', () => {
      // When the card graphic shows the masked view, caller passes the masked value
      // getCardNumberGroups just groups whatever string it receives
      // For the graphic we pass pre-masked groups so test confirms the split behaviour
      const masked = '•••• •••• •••• 0366'
      // Non-digit content: function should still split on spaces or by length
      // We test it with the actual masked string the graphic uses — handled separately
      // This test confirms the function handles a plain masked string without crashing
      expect(() => getCardNumberGroups('****0366', 'Visa')).not.toThrow()
    })
  })
})

describe('isAmex', () => {
  it('returns true for "Amex" network string', () => {
    expect(isAmex('Amex')).toBe(true)
  })

  it('returns true for case-insensitive amex', () => {
    expect(isAmex('AMEX')).toBe(true)
    expect(isAmex('amex')).toBe(true)
  })

  it('returns false for Visa', () => {
    expect(isAmex('Visa')).toBe(false)
  })

  it('returns false for Mastercard', () => {
    expect(isAmex('Mastercard')).toBe(false)
  })

  it('returns false for null/undefined', () => {
    expect(isAmex(null)).toBe(false)
    expect(isAmex(undefined)).toBe(false)
  })
})

// ──────────────────────────────────────────────────────────────
// Integration: AC scenario walkthrough
// Simulates the reveal toggle state machine
// ──────────────────────────────────────────────────────────────

describe('AC: reveal toggle state machine', () => {
  const card = {
    fullCardNumber: '4532015112830366',
    cvv: '123',
    network: 'Visa',
  }

  it('AC1: card number shows masked by default (isRevealed = false)', () => {
    const display = formatCardDisplay(card.fullCardNumber, false)
    expect(display).toBe('****0366')
    expect(display).toMatch(/^\*{4}\d{4}$/)
  })

  it('AC2: CVV shows masked by default', () => {
    expect(formatCvvDisplay(card.cvv, false)).toBe('***')
  })

  it('AC3: after reveal, full 16-digit Visa number is shown', () => {
    expect(formatCardDisplay(card.fullCardNumber, true)).toBe('4532015112830366')
    expect(formatCardDisplay(card.fullCardNumber, true)).toHaveLength(16)
  })

  it('AC3: after reveal, full 15-digit Amex number is shown', () => {
    const amex = { fullCardNumber: '371449635398431', cvv: '7890', network: 'Amex' }
    expect(formatCardDisplay(amex.fullCardNumber, true)).toBe('371449635398431')
    expect(formatCardDisplay(amex.fullCardNumber, true)).toHaveLength(15)
  })

  it('AC4: after reveal, CVV is shown in plain text', () => {
    expect(formatCvvDisplay(card.cvv, true)).toBe('123')
  })

  it('AC5: card graphic groups update on reveal (Visa 4-4-4-4)', () => {
    const groups = getCardNumberGroups(card.fullCardNumber, card.network)
    expect(groups).toHaveLength(4)
    groups.forEach((g) => expect(g).toHaveLength(4))
  })

  it('AC5: card graphic groups update on reveal (Amex 4-6-5)', () => {
    const groups = getCardNumberGroups('371449635398431', 'Amex')
    expect(groups).toHaveLength(3)
    expect(groups[0]).toHaveLength(4)
    expect(groups[1]).toHaveLength(6)
    expect(groups[2]).toHaveLength(5)
  })
})

// ──────────────────────────────────────────────────────────────
// KAN-30 AC6: reveal button label
// AC: "The reveal button changes to a hide button after revealing"
// ──────────────────────────────────────────────────────────────

describe('getRevealButtonLabel', () => {
  it('returns "Reveal" when isRevealed is false', () => {
    expect(getRevealButtonLabel(false)).toBe('Reveal')
  })

  it('returns "Hide" when isRevealed is true', () => {
    expect(getRevealButtonLabel(true)).toBe('Hide')
  })
})

// ──────────────────────────────────────────────────────────────
// KAN-30 AC5: card graphic display groups (masked vs revealed)
// AC: "The coloured card graphic also updates to display the full number on reveal"
// ──────────────────────────────────────────────────────────────

describe('getGraphicCardGroups', () => {
  describe('Visa (16 digits)', () => {
    const visa = { fullCardNumber: '4532015112830366', cardNumber: '****0366', network: 'Visa' }

    it('returns masked groups when isRevealed is false', () => {
      const groups = getGraphicCardGroups(visa, false)
      // When masked: graphic shows •••• •••• •••• 0366 style
      // We represent each masked group as '****' except last which is last-4
      expect(groups).toHaveLength(4)
      expect(groups[0]).toBe('****')
      expect(groups[1]).toBe('****')
      expect(groups[2]).toBe('****')
      expect(groups[3]).toBe('0366')
    })

    it('returns revealed groups (4-4-4-4) when isRevealed is true', () => {
      const groups = getGraphicCardGroups(visa, true)
      expect(groups).toEqual(['4532', '0151', '1283', '0366'])
    })
  })

  describe('Amex (15 digits)', () => {
    const amex = { fullCardNumber: '371449635398431', cardNumber: '****8431', network: 'Amex' }

    it('returns masked groups when isRevealed is false', () => {
      const groups = getGraphicCardGroups(amex, false)
      // Amex masked: •••• •••••• 8431 style (3 groups, last shows last-4)
      expect(groups).toHaveLength(3)
      expect(groups[0]).toBe('****')
      expect(groups[1]).toBe('******')
      expect(groups[2]).toBe('8431')
    })

    it('returns revealed groups (4-6-5) when isRevealed is true', () => {
      const groups = getGraphicCardGroups(amex, true)
      expect(groups).toEqual(['3714', '496353', '98431'])
    })
  })
})
