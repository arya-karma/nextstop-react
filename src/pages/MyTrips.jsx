// ... existing code ...
import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppDataContext.jsx'
import { useStore } from '../store/travelStore.jsx'
import { Tabs } from '../components/ui/Tabs.jsx'
import { Modal } from '../ui/Modal.jsx'
import { TextInput } from '../ui/TextInput.jsx'
import { SelectDropdown } from '../ui/SelectDropdown.jsx'
import { formatCurrency } from '../utils/currency.js'
import './MyTrips.css'

const STATUS_OPTIONS = [
  { value: 'Planned', label: 'Planned' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Cancelled', label: 'Cancelled' },
]

export default function MyTrips() {
  const { myTrips, updateTrip, deleteTrip } = useAppData()
  const { actions } = useStore()
  const navigate = useNavigate()

  // [Part 3]: State to track which status tab is active
  const [activeFilter, setActiveFilter] = useState('All')

  // Modal edit state
  const [editingTrip, setEditingTrip] = useState(null)
  const [editForm, setEditForm] = useState({
    status: 'Planned',
    passengers: 1,
    departure: '',
    returnDate: '',
    totalBudget: 0,
  })

  // [Part 4]: Filter the trips based on active tab
  const displayedTrips = useMemo(() => {
    if (activeFilter === 'All') return myTrips
    return myTrips.filter((trip) => (trip.status || 'Planned') === activeFilter)
  }, [myTrips, activeFilter])

  // [Part 5]: Dynamic tabs configuration with live badge counts
  const tabs = useMemo(() => [
    { id: 'All', label: 'All Trips', badge: myTrips.length },
    { id: 'Planned', label: 'Planned', badge: myTrips.filter((t) => (t.status || 'Planned') === 'Planned').length },
    { id: 'Confirmed', label: 'Confirmed', badge: myTrips.filter((t) => t.status === 'Confirmed').length },
    { id: 'Completed', label: 'Completed', badge: myTrips.filter((t) => t.status === 'Completed').length },
    { id: 'Cancelled', label: 'Cancelled', badge: myTrips.filter((t) => t.status === 'Cancelled').length },
  ], [myTrips])

  function openEditModal(trip) {
    setEditingTrip(trip)
    setEditForm({
      status: trip.status || 'Planned',
      passengers: trip.passengers || 1,
      departure: trip.departure || '',
      returnDate: trip.returnDate || '',
      totalBudget: trip.totalBudget || 0,
    })
  }

  function handleSaveEdit(e) {
    e.preventDefault()
    if (!editingTrip) return

    updateTrip(editingTrip.id, {
      status: editForm.status,
      passengers: Number(editForm.passengers),
      departure: editForm.departure,
      returnDate: editForm.returnDate,
      totalBudget: Number(editForm.totalBudget),
    })

    actions.notify(`Updated reservation for ${editingTrip.destinationName}!`, 'success')
    setEditingTrip(null)
  }

  function handleDelete(trip) {
    deleteTrip(trip.id)
    actions.notify(`Removed trip to ${trip.destinationName}.`, 'info')
  }

  if (myTrips.length === 0) {
    return (
      <div className="empty-state container">
        <span className="eyebrow">My Trips</span>
        <h2>No trips planned yet.</h2>
        <p style={{ margin: '0 auto 1.5rem' }}>Start building your first personalised trip in just a few steps.</p>
        <button className="btn btn-primary" onClick={() => navigate('/plan')}>Plan a Trip</button>
      </div>
    )
  }

  return (
    <div className="container section">
      <div className="section-head">
        <span className="eyebrow">My Trips</span>
        <h2>Trips you've planned</h2>
        <p>{myTrips.length} trip{myTrips.length !== 1 ? 's' : ''} saved to your account.</p>
      </div>

      {/* [Part 5]: Tabs bar with status filter badges */}
      <div style={{ marginBottom: '1.75rem' }}>
        <Tabs
          tabs={tabs}
          activeTab={activeFilter}
          onChange={(tabId) => setActiveFilter(tabId)}
        />
      </div>

      {displayedTrips.length === 0 ? (
        <div className="empty-state" style={{ padding: '2.5rem 1rem' }}>
          <h3>No {activeFilter.toLowerCase()} trips found</h3>
          <p style={{ margin: '0 auto 1rem' }}>You don't have any trips categorized under this status.</p>
          <button className="btn btn-outline btn-sm" onClick={() => setActiveFilter('All')}>
            Show All Trips
          </button>
        </div>
      ) : (
        <div className="my-trips-list">
          {displayedTrips.map((trip) => (
            <div className="my-trip-card card" key={trip.id}>
              <img src={trip.image} alt={trip.destinationName} loading="lazy" />
              <div className="my-trip-body">
                <div className="my-trip-top">
                  <div>
                    <h3>{trip.destinationName}</h3>
                    <p className="my-trip-country">{trip.country}</p>
                  </div>
                  <span className={`badge my-trip-status status-${(trip.status || 'planned').toLowerCase()}`}>
                    {trip.status || 'Planned'}
                  </span>
                </div>

                <div className="my-trip-meta">
                  <span>
                    {trip.departure ? new Date(trip.departure).toLocaleDateString() : 'Dates TBD'}
                    {trip.returnDate ? ` – ${new Date(trip.returnDate).toLocaleDateString()}` : ''}
                  </span>
                  <span>{trip.passengers} traveller{trip.passengers > 1 ? 's' : ''}</span>
                  <span>{trip.duration} days</span>
                  <span>{trip.purpose}</span>
                  <span>{formatCurrency(trip.totalBudget)}</span>
                </div>

                <div className="my-trip-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/trip/${trip.destinationId}`)}>
                    View Trip
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(trip)}>
                    Edit Details
                  </button>
                  <button className="btn btn-ghost btn-sm my-trip-delete" onClick={() => handleDelete(trip)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- Accessible Modal for Editing Trip Bookings (CRUD: Update) --- */}
      <Modal
        isOpen={Boolean(editingTrip)}
        onClose={() => setEditingTrip(null)}
        title={`Edit Trip: ${editingTrip?.destinationName}`}
      >
        {editingTrip && (
          <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <SelectDropdown
              label="Trip Status"
              name="status"
              value={editForm.status}
              options={STATUS_OPTIONS}
              onChange={(val) => setEditForm((prev) => ({ ...prev, status: val }))}
            />

            <TextInput
              label="Travellers"
              name="passengers"
              type="number"
              min="1"
              max="15"
              value={editForm.passengers}
              onChange={(e) => setEditForm((prev) => ({ ...prev, passengers: e.target.value }))}
              required
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <TextInput
                label="Departure"
                name="departure"
                type="date"
                value={editForm.departure}
                onChange={(e) => setEditForm((prev) => ({ ...prev, departure: e.target.value }))}
              />
              <TextInput
                label="Return Date"
                name="returnDate"
                type="date"
                value={editForm.returnDate}
                onChange={(e) => setEditForm((prev) => ({ ...prev, returnDate: e.target.value }))}
              />
            </div>

            <TextInput
              label="Estimated Budget (₹)"
              name="totalBudget"
              type="number"
              min="0"
              value={editForm.totalBudget}
              onChange={(e) => setEditForm((prev) => ({ ...prev, totalBudget: e.target.value }))}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setEditingTrip(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}