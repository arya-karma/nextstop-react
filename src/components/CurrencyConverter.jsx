import React, { useMemo, useState } from 'react'
import { CURRENCIES, convert, formatCurrency } from '../utils/currency.js'
import './CurrencyConverter.css'

export default function CurrencyConverter({ initialAmount = 100000 }) {
  const [amount, setAmount] = useState(initialAmount)
  const [from, setFrom] = useState('INR')
  const [to, setTo] = useState('USD')

  const result = useMemo(() => convert(Number(amount) || 0, from, to), [amount, from, to])

  return (
    <div className="currency-converter card">
      <h3>Currency Converter</h3>
      <p className="currency-note">Mock exchange rates for planning purposes.</p>
      <div className="currency-row">
        <div className="field">
          <label htmlFor="cc-amount">Amount</label>
          <input
            id="cc-amount"
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="cc-from">From</label>
          <select id="cc-from" value={from} onChange={(e) => setFrom(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button
          type="button"
          className="currency-swap"
          onClick={() => { setFrom(to); setTo(from) }}
          aria-label="Swap currencies"
        >
          ⇄
        </button>
        <div className="field">
          <label htmlFor="cc-to">To</label>
          <select id="cc-to" value={to} onChange={(e) => setTo(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className="currency-result">
        {formatCurrency(Number(amount) || 0, from)} = <strong>{formatCurrency(result, to)}</strong>
      </div>
    </div>
  )
}
