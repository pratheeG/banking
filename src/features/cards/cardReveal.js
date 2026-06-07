/**
 * cardReveal.js — KAN-30
 * Pure utility functions for the card number / CVV reveal feature.
 * No side effects, no imports — safe to unit-test in full isolation.
 */

// ──────────────────────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────────────────────

/** PAN grouping sizes per network type used by the card graphic. */
const GROUP_SIZES = {
  AMEX: [4, 6, 5],     // 4-6-5  (15 digits)
  DEFAULT: [4, 4, 4, 4], // 4-4-4-4 (16 digits, Visa / Mastercard)
}

// ──────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────

/** Strip all non-digit characters from a string. */
function digitsOnly(value) {
  return String(value ?? '').replace(/\D/g, '')
}

// ──────────────────────────────────────────────────────────────
// Public API
// ──────────────────────────────────────────────────────────────

/**
 * Returns true when the given network string is Amex (case-insensitive).
 * @param {string|null|undefined} network
 * @returns {boolean}
 */
export function isAmex(network) {
  if (network == null) return false
  return network.toUpperCase() === 'AMEX'
}

/**
 * Masks a full card number to ****XXXX format (last 4 digits preserved).
 * Returns empty string for null, undefined, or empty input.
 *
 * @param {string|null|undefined} fullCardNumber
 * @returns {string}
 */
export function maskCardNumber(fullCardNumber) {
  if (fullCardNumber == null || fullCardNumber === '') return ''
  const last4 = String(fullCardNumber).slice(-4)
  return `****${last4}`
}

/**
 * Returns the masked or full card number depending on the reveal state.
 *
 * @param {string}  fullCardNumber  Complete PAN (16 digits Visa/MC, 15 Amex)
 * @param {boolean} isRevealed      Whether the reveal toggle is active
 * @returns {string}
 */
export function formatCardDisplay(fullCardNumber, isRevealed) {
  return isRevealed ? fullCardNumber : maskCardNumber(fullCardNumber)
}

/**
 * Returns the CVV as plain text when revealed, or asterisks matching its
 * length when hidden.
 *
 * @param {string}  cvv         Security code (3 digits Visa/MC, 4 for Amex)
 * @param {boolean} isRevealed
 * @returns {string}
 */
export function formatCvvDisplay(cvv, isRevealed) {
  if (cvv == null || cvv === '') return ''
  const code = String(cvv)
  return isRevealed ? code : '*'.repeat(code.length)
}

/**
 * Splits a full card number into display groups for the card graphic.
 *
 * | Network            | Digits | Groups  |
 * |--------------------|--------|---------|
 * | Visa / Mastercard  | 16     | 4-4-4-4 |
 * | Amex               | 15     | 4-6-5   |
 *
 * Non-digit or unexpected-length inputs are returned as a single-element
 * array (no throw) so the graphic degrades gracefully.
 *
 * @param {string} fullCardNumber  PAN to split
 * @param {string} network         Card network ('Visa', 'Mastercard', 'Amex', …)
 * @returns {string[]}
 */
export function getCardNumberGroups(fullCardNumber, network) {
  const digits = digitsOnly(fullCardNumber)
  const sizes = isAmex(network) && digits.length === 15
    ? GROUP_SIZES.AMEX
    : digits.length === 16
      ? GROUP_SIZES.DEFAULT
      : null

  if (!sizes) return [fullCardNumber]

  const groups = []
  let cursor = 0
  for (const size of sizes) {
    groups.push(digits.slice(cursor, cursor + size))
    cursor += size
  }
  return groups
}
