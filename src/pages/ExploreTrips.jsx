import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import DESTINATIONS, { TRIP_PURPOSES } from '../data/destinations.js'
import TripCard from '../components/TripCard.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { useDebounce } from '../hooks/useDebounce.js'
import './ExploreTrips.css'

const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

export default function ExploreTrips() {
  // --- 1. Async REST Lifecycle States (Loading, Error, Retry) ---
  const [destinationsData, setDestinationsData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState(null)
  const [retryAttempt, setRetryAttempt] = useState(0)

  // Asynchronous API simulation with network delay
  const loadDestinations = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      // Simulate asynchronous network roundtrip (500ms delay)
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Populate dataset
      setDestinationsData(DESTINATIONS)
      setIsLoading(false)
    } catch (err) {
      setErrorMessage('Failed to load travel destinations. Please check your connection and retry.')
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDestinations()
  }, [loadDestinations, retryAttempt])

  // --- 2. Search, Filter, and Sort Controls ---
  const [query, setQuery] = useState('')
  const [purpose, setPurpose] = useState('All')
  const [budget, setBudget] = useState('All')
  const [duration, setDuration] = useState('All')
  const [sort, setSort] = useState('popular')

  // Debounced search query (350ms)
  const debouncedQuery = useDebounce(query, 350)

  // View modes: 'paginated' or 'infinite'
  const [viewMode, setViewMode] = useState('paginated')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  // Infinite scroll load tracker and sentinel observer
  const [infiniteCount, setInfiniteCount] = useState(6)
  const sentinelRef = useRef(null)

  // Auto-reset page & scroll counter on query or filter modifications
  useEffect(() => {
    setCurrentPage(1)
    setInfiniteCount(6)
  }, [debouncedQuery, purpose, budget, duration, sort])

  // --- 3. Filter & Sort Pipeline on Async Loaded Data ---
  const filtered = useMemo(() => {
    let list = destinationsData.filter((d) => {
      const matchesQuery =
        !debouncedQuery.trim() ||
        d.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        d.country.toLowerCase().includes(debouncedQuery.toLowerCase())

      const matchesPurpose = purpose === 'All' || d.type.includes(purpose)

      const matchesBudget =
        budget === 'All' ||
        (budget === 'under1L' && d.price < 100000) ||
        (budget === '1to2L' && d.price >= 100000 && d.price <= 200000) ||
        (budget === 'above2L' && d.price > 200000)

      const matchesDuration =
        duration === 'All' ||
        (duration === 'short' && d.duration <= 4) ||
        (duration === 'medium' && d.duration >= 5 && d.duration <= 6) ||
        (duration === 'long' && d.duration >= 7)

      return matchesQuery && matchesPurpose && matchesBudget && matchesDuration
    })

    switch (sort) {
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating)
        break
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price)
        break
      default:
        list = [...list].sort((a, b) => b.rating - a.rating)
    }
    return list
  }, [destinationsData, debouncedQuery, purpose, budget, duration, sort])

  // --- 4. Numeric Pagination & Infinite Slices ---
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage))
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filtered.slice(start, start + itemsPerPage)
  }, [filtered, currentPage, itemsPerPage])

  const infiniteItems = useMemo(() => {
    return filtered.slice(0, infiniteCount)
  }, [filtered, infiniteCount])

  // IntersectionObserver for Infinite Scroll Mode
  useEffect(() => {
    if (viewMode !== 'infinite' || isLoading) return

    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && infiniteCount < filtered.length) {
          setInfiniteCount((prev) => prev + 3)
        }
      },
      { threshold: 0.8 }
    )

    observer.observe(sentinel)
    return () => observer.unobserve(sentinel)
  }, [viewMode, infiniteCount, filtered.length, isLoading])

  const displayedTrips = viewMode === 'paginated' ? paginatedItems : infiniteItems

  return (
    <div className="explore-page container section">
      <div className="section-head">
        <span className="eyebrow">Explore</span>
        <h2>Find your next trip</h2>
        <p>Search, filter, and sort through destinations to find the one that fits.</p>
      </div>

      <div className="explore-controls">
        <div style={{ position: 'relative', flex: 1 }}>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search by destination or country…"
          />
          {query !== debouncedQuery && (
            <span
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '11px',
                color: '#6366f1',
                fontWeight: 600,
              }}
            >
              Searching…
            </span>
          )}
        </div>

        <div className="explore-filters">
          <select value={purpose} onChange={(e) => setPurpose(e.target.value)} aria-label="Filter by travel purpose">
            <option value="All">All purposes</option>
            {TRIP_PURPOSES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>

          <select value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Filter by budget">
            <option value="All">Any budget</option>
            <option value="under1L">Under ₹1,00,000</option>
            <option value="1to2L">₹1,00,000 – ₹2,00,000</option>
            <option value="above2L">₹2,00,000+</option>
          </select>

          <select value={duration} onChange={(e) => setDuration(e.target.value)} aria-label="Filter by duration">
            <option value="All">Any duration</option>
            <option value="short">Up to 4 days</option>
            <option value="medium">5–6 days</option>
            <option value="long">7+ days</option>
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort trips">
            {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>

          {/* Mode Switcher: Pagination vs Infinite Scroll */}
          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(0, 0, 0, 0.05)',
              borderRadius: '10px',
              padding: '2px',
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('paginated')}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                background: viewMode === 'paginated' ? '#ffffff' : 'transparent',
                color: viewMode === 'paginated' ? '#4f46e5' : '#64748b',
                boxShadow: viewMode === 'paginated' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              Pages
            </button>
            <button
              type="button"
              onClick={() => setViewMode('infinite')}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                background: viewMode === 'infinite' ? '#ffffff' : 'transparent',
                color: viewMode === 'infinite' ? '#4f46e5' : '#64748b',
                boxShadow: viewMode === 'infinite' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              Infinite
            </button>
          </div>
        </div>
      </div>

      {/* --- Error State with Retry Button --- */}
      {errorMessage && (
        <div
          style={{
            padding: '1rem 1.25rem',
            margin: '1.5rem 0',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '12px',
            color: '#b91c1c',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '14px',
          }}
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ borderColor: '#ef4444', color: '#b91c1c' }}
            onClick={() => setRetryAttempt((r) => r + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {/* --- Results Header Count --- */}
      {!isLoading && !errorMessage && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <p className="explore-count" style={{ margin: 0 }}>
            Showing <strong>{displayedTrips.length}</strong> of <strong>{filtered.length}</strong> trip{filtered.length !== 1 ? 's' : ''} found
          </p>
          {viewMode === 'paginated' && totalPages > 1 && (
            <span style={{ fontSize: '13px', color: '#64748b' }}>
              Page {currentPage} of {totalPages}
            </span>
          )}
        </div>
      )}

      {/* --- Loading Skeleton Cards --- */}
      {isLoading ? (
        <div className="grid grid-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="card"
              style={{
                height: '360px',
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                borderRadius: '16px',
                animation: 'pulse 1.5s infinite ease-in-out',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <div style={{ height: '200px', backgroundColor: 'rgba(0, 0, 0, 0.08)' }} />
              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ height: '20px', width: '60%', backgroundColor: 'rgba(0, 0, 0, 0.08)', borderRadius: '6px' }} />
                <div style={{ height: '14px', width: '40%', backgroundColor: 'rgba(0, 0, 0, 0.05)', borderRadius: '4px' }} />
                <div style={{ height: '14px', width: '80%', backgroundColor: 'rgba(0, 0, 0, 0.05)', borderRadius: '4px', marginTop: 'auto' }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <>
          <div className="grid grid-3">
            {displayedTrips.map((d) => (
              <TripCard key={d.id} destination={d} />
            ))}
          </div>

          {/* --- Numeric Pagination Controls --- */}
          {viewMode === 'paginated' && totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                marginTop: '2.5rem',
              }}
            >
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  opacity: currentPage === 1 ? 0.4 : 1,
                  transition: 'all 0.2s ease',
                }}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    border: page === currentPage ? 'none' : '1px solid #e2e8f0',
                    background: page === currentPage ? '#4f46e5' : '#ffffff',
                    color: page === currentPage ? '#ffffff' : '#334155',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: page === currentPage ? '0 2px 8px rgba(79, 70, 229, 0.3)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  opacity: currentPage === totalPages ? 0.4 : 1,
                  transition: 'all 0.2s ease',
                }}
              >
                Next
              </button>
            </div>
          )}

          {/* --- Infinite Scroll Sentinel --- */}
          {viewMode === 'infinite' && (
            <div
              ref={sentinelRef}
              style={{
                textAlign: 'center',
                padding: '2.5rem 0',
                fontSize: '13px',
                color: '#94a3b8',
              }}
            >
              {infiniteCount < filtered.length ? (
                <span>Loading more trips as you scroll…</span>
              ) : (
                <span>All {filtered.length} trips loaded</span>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <h2>No trips match those filters</h2>
          <p style={{ margin: '0 auto 1.5rem' }}>Try widening your search or clearing a filter.</p>
          <button
            className="btn btn-outline"
            onClick={() => {
              setQuery('')
              setPurpose('All')
              setBudget('All')
              setDuration('All')
            }}
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  )
}