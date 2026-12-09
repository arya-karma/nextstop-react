import React, { memo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppDataContext.jsx'
import { formatCurrency } from '../utils/currency.js'
import './TripCard.css'

function TripCard({ destination }) {
  const navigate = useNavigate()
  const { isWishlisted, toggleWishlist } = useAppData()
  const liked = isWishlisted(destination.id)

  const handleOpenTrip = useCallback(() => {
    navigate(`/trip/${destination.id}`)
  }, [navigate, destination.id])

  const handleToggleWishlist = useCallback(
    (e) => {
      e.stopPropagation()
      toggleWishlist(destination)
    },
    [toggleWishlist, destination]
  )

  return (
    <article className="trip-card card">
      <div className="trip-card-media" onClick={handleOpenTrip}>
        <img
          src={destination.image}
          alt={destination.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = 'https://picsum.photos/seed/fallback/1200/800'
          }}
        />
        <button
          className={`trip-card-heart ${liked ? 'is-liked' : ''}`}
          onClick={handleToggleWishlist}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {liked ? '♥' : '♡'}
        </button>
        <span className="trip-card-type">{destination.type[0]}</span>
      </div>

      <div className="trip-card-body">
        <div className="trip-card-top">
          <div>
            <h3>{destination.name}</h3>
            <p className="trip-card-country">{destination.country}</p>
          </div>
          <span className="dest-card-rating">★ {destination.rating}</span>
        </div>

        <p className="trip-card-desc">{destination.description}</p>

        <div className="trip-card-meta">
          <span>{destination.duration} days</span>
          <span aria-hidden="true">•</span>
          <span>{formatCurrency(destination.price)}</span>
        </div>

        <button className="btn btn-primary btn-block btn-sm" onClick={handleOpenTrip}>
          View Trip
        </button>
      </div>
    </article>
  )
}

export default memo(TripCard)