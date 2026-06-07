/**
 * cardReveal.js — KAN-30
 * Pure utility functions for the card number / CVV reveal feature.
 * No side effects, no imports — easy to unit-test in isolation.
 */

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
 * Returns the masked or full card number depending on reveal state.
 *
 * @param {string} fullCardNumber  The complete PAN (16 digits Visa/MC, 15 Amex)
 * @param {boolean} isRevealed     Whether the reveal toggle is active
 * @returns {string}
 */
export function formatCardDisplay(fullCardNumber, isRevealed) {
  if (isRevealed) return fullCardNumber
  return maskCardNumber(fullCardNumber)
}

/**
 * Returns the CVV as plain text when revealed, or a string of asterisks
 * matching the CVV length when hidden.
 *
 * @param {string} cvv        The security code (3 or 4 digits)
 * @param {boolean} isRevealed
 * @returns {string}
 */
export function formatCvvDisplay(cvv, isRevealed) {
  if (cvv == null || cvv === '') return ''
  if (isRevealed) return String(cvv)
  return '*'.repeat(String(cvv).length)
}

/**
 * Splits a full card number into display groups for the card graphic.
 *
 * Visa / Mastercard (16 digits): 4-4-4-4
 * Amex (15 digits):              4-6-5
 *
 * If the input contains non-digit characters (e.g. already-masked strings)
 * the function returns the input wrapped in a single-element array rather
 * than throwing.
 *
 * @param {string} fullCardNumber  The PAN to split
 * @param {string} network         Card network ('Visa', 'Mastercard', 'Amex', …)
 * @returns {string[]}
 */
export function getCardNumberGroups(fullCardNumber, network) {
  const digits = String(fullCardNumber).replace(/\D/g, '')

  if (isAmex(network) && digits.length === 15) {
    return [
      digits.slice(0, 4),
      digits.slice(4, 10),
      digits.slice(10, 15),
    ]
  }

  if (digits.length === 16) {
    return [
      digits.slice(0, 4),
      digits.slice(4, 8),
      digits.slice(8, 12),
      digits.slice(12, 16),
    ]
  }

  // Fallback: non-digit or unexpected length — return as-is, no crash
  return [fullCardNumber]
}
