import React, { useEffect, useState } from 'react'
import { readJSON, writeJSON, KEYS } from '../utils/storage.js'
import './TravelChecklist.css'

const DEFAULT_ITEMS = [
  'Passport', 'Visa', 'Flight tickets', 'Travel insurance', 'Hotel confirmations',
  'Clothes for the weather', 'Medicines', 'Chargers & adapters', 'Local currency', 'Comfortable shoes',
]

export default function TravelChecklist({ tripId }) {
  const storageKey = `${KEYS.CHECKLIST}_${tripId}`
  const [items, setItems] = useState(() =>
    readJSON(storageKey, DEFAULT_ITEMS.map((label) => ({ label, done: false })))
  )
  const [newItem, setNewItem] = useState('')

  useEffect(() => writeJSON(storageKey, items), [items, storageKey])

  function toggle(index) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, done: !it.done } : it)))
  }

  function addItem(e) {
    e.preventDefault()
    if (!newItem.trim()) return
    setItems((prev) => [...prev, { label: newItem.trim(), done: false }])
    setNewItem('')
  }

  function removeItem(index) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const doneCount = items.filter((i) => i.done).length

  return (
    <div className="checklist card">
      <div className="checklist-head">
        <h3>Travel Checklist</h3>
        <span className="checklist-progress">{doneCount}/{items.length} packed</span>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${items.length ? (doneCount / items.length) * 100 : 0}%` }} />
      </div>

      <ul className="checklist-list">
        {items.map((item, i) => (
          <li key={i} className={item.done ? 'is-done' : ''}>
            <label>
              <input type="checkbox" checked={item.done} onChange={() => toggle(i)} />
              <span>{item.label}</span>
            </label>
            <button className="checklist-remove" onClick={() => removeItem(i)} aria-label={`Remove ${item.label}`}>×</button>
          </li>
        ))}
      </ul>

      <form className="checklist-add" onSubmit={addItem}>
        <input
          type="text"
          placeholder="Add an item…"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
        />
        <button type="submit" className="btn btn-outline btn-sm">Add</button>
      </form>
    </div>
  )
}
