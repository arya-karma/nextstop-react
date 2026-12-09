import React from 'react'
import { formatCurrency } from '../utils/currency.js'
import './BudgetBreakdown.css'

export default function BudgetBreakdown({ breakdown, total }) {
  const max = Math.max(...breakdown.map((b) => b.amount), 1)

  return (
    <div className="budget-breakdown card">
      <h3>Estimated Budget Breakdown</h3>
      <div className="budget-list">
        {breakdown.map((item) => (
          <div className="budget-row" key={item.label}>
            <div className="budget-row-top">
              <span>{item.label}</span>
              <span>{formatCurrency(item.amount)}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(item.amount / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="budget-total">
        <span>Total Estimated Cost</span>
        <strong>{formatCurrency(total)}</strong>
      </div>
    </div>
  )
}
