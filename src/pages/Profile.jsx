import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useAppData } from '../context/AppDataContext.jsx'
import CurrencyConverter from '../components/CurrencyConverter.jsx'
import './Profile.css'

export default function Profile() {
  const { user, updateProfile, logout } = useAuth()
  const { wishlist, myTrips } = useAppData()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [favoriteDestination, setFavoriteDestination] = useState(user?.favoriteDestination || '')

  function handleSave() {
    updateProfile({ name, favoriteDestination })
    setEditing(false)
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="container section">
      <div className="profile-header">
        <div className="profile-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
        <div>
          {editing ? (
            <input className="profile-name-input" value={name} onChange={(e) => setName(e.target.value)} />
          ) : (
            <h2>{user?.name}</h2>
          )}
          <p>{user?.email}</p>
        </div>
      </div>

      <div className="profile-stats">
        <div className="profile-stat">
          <span>{myTrips.length}</span>
          <p>Trips planned</p>
        </div>
        <div className="profile-stat">
          <span>{wishlist.length}</span>
          <p>Wishlist items</p>
        </div>
        <div className="profile-stat">
          <span>{user?.favoriteDestination || '—'}</span>
          <p>Favourite destination</p>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card profile-edit-card">
          <h3>Profile Details</h3>
          {editing ? (
            <>
              <div className="field">
                <label htmlFor="fav">Favourite destination</label>
                <input id="fav" value={favoriteDestination} onChange={(e) => setFavoriteDestination(e.target.value)} placeholder="e.g. Santorini" />
              </div>
              <div className="profile-edit-actions">
                <button className="btn btn-primary btn-sm" onClick={handleSave}>Save Changes</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              <p>Update your name and favourite destination any time.</p>
              <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Edit Profile</button>
            </>
          )}
        </div>

        <CurrencyConverter />
      </div>

      <button className="btn btn-ghost profile-logout" onClick={handleLogout}>Log Out</button>
    </div>
  )
}
