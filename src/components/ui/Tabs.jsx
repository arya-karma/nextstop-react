import React from 'react'

/**
 * Aesthetic Tabs Component matching NextStop's warm, pill-shaped design
 */
export const Tabs = ({ tabs = [], activeTab, onChange }) => {
  return (
    <div
      role="tablist"
      aria-label="Filter trips by status"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '4px',
        background: 'rgba(0, 0, 0, 0.04)',
        borderRadius: '9999px',
        border: '1px solid rgba(0, 0, 0, 0.06)',
        overflowX: 'auto',
        maxWidth: '100%',
      }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 18px',
              borderRadius: '9999px',
              fontSize: '13px',
              fontWeight: isActive ? 600 : 500,
              cursor: 'pointer',
              border: 'none',
              outline: 'none',
              transition: 'all 0.2s ease',
              background: isActive ? '#ffffff' : 'transparent',
              color: isActive ? '#1c1917' : '#78716c',
              boxShadow: isActive ? '0 2px 6px rgba(0, 0, 0, 0.08)' : 'none',
            }}
          >
            <span>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default Tabs