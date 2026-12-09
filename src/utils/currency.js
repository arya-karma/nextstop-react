// Mock exchange rates, all relative to 1 INR. Replace with a live FX API
// (e.g. exchangerate.host) later — every consumer just calls convert().
export const RATES = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
  AED: 0.044,
  JPY: 1.78,
}

export const CURRENCIES = Object.keys(RATES)

export function convert(amount, from, to) {
  if (!RATES[from] || !RATES[to]) return amount
  const inInr = amount / RATES[from]
  return inInr * RATES[to]
}

export function formatCurrency(amount, currency = 'INR') {
  const symbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED ', JPY: '¥' }
  const symbol = symbols[currency] || ''
  const rounded = currency === 'JPY' ? Math.round(amount) : Math.round(amount * 100) / 100
  return `${symbol}${rounded.toLocaleString('en-IN')}`
}
