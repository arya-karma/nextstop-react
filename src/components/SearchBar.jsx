import React from 'react'
import './SearchBar.css'

export default function SearchBar({ value, onChange, placeholder = 'Search destinations…' }) {
  return (
    <div className="search-bar">
      <span className="search-bar-icon" aria-hidden="true">⌕</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search destinations"
      />
      {value && (
        <button className="search-bar-clear" onClick={() => onChange('')} aria-label="Clear search">
          ×
        </button>
      )}
    </div>
  )
}
