import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppDataContext.jsx'
import { formatCurrency } from '../utils/currency.js'
import './Wishlist.css'

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useAppData()
  const navigate = useNavigate()

  if (wishlist.length === 0) {
    return (
      <div className="empty-state container">
        <span className="eyebrow">Wishlist</span>
        <h2>Your next adventure is waiting.</h2>
        <p style={{ margin: '0 auto 1.5rem' }}>Tap the heart on any destination to start building your list.</p>
        <button className="btn btn-primary" onClick={() => navigate('/explore')}>Explore Destinations</button>
      </div>
    )
  }

  return (
    <div className="container section">
      <div className="section-head">
        <span className="eyebrow">Wishlist</span>
        <h2>Places you're dreaming about</h2>
        <p>{wishlist.length} destination{wishlist.length !== 1 ? 's' : ''} saved so far.</p>
      </div>

      <div className="wishlist-grid">
        {wishlist.map((d) => (
          <div className="wishlist-card card" key={d.id}>
            <img src={d.image} alt={d.name} loading="lazy" />
            <div className="wishlist-card-body">
              <div className="wishlist-card-top">
                <div>
                  <h3>{d.name}</h3>
                  <p className="wishlist-card-country">{d.country}</p>
                </div>
                <span className="dest-card-rating">★ {d.rating}</span>
              </div>
              <p className="wishlist-card-budget">from {formatCurrency(d.price)}</p>
              <div className="wishlist-card-actions">
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/trip/${d.id}`)}>View Trip</button>
                <button className="btn btn-ghost btn-sm" onClick={() => toggleWishlist(d)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
