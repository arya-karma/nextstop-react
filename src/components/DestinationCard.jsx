import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppDataContext.jsx'
import { formatCurrency } from '../utils/currency.js'
import './DestinationCard.css'

export default function DestinationCard({ destination, size = 'default' }) {
  const navigate = useNavigate()
  const { isWishlisted, toggleWishlist } = useAppData()
  const liked = isWishlisted(destination.id)

  return (
    <article className={`dest-card card ${size}`}>
      <div className="dest-card-media" onClick={() => navigate(`/trip/${destination.id}`)}>
        <img
          src={destination.image}
          alt={destination.name}
          loading="lazy"
          onError={(e) => { e.currentTarget.src = 'https://picsum.photos/seed/fallback/1200/800' }}
        />
        <button
          className={`dest-card-heart ${liked ? 'is-liked' : ''}`}
          onClick={(e) => { e.stopPropagation(); toggleWishlist(destination) }}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {liked ? '♥' : '♡'}
        </button>
      </div>
      <div className="dest-card-body">
        <div className="dest-card-top">
          <h3>{destination.name}</h3>
          <span className="dest-card-rating">★ {destination.rating}</span>
        </div>
        <p className="dest-card-country">{destination.country}</p>
        <p className="dest-card-desc">{destination.description}</p>
        <div className="dest-card-foot">
          <span className="dest-card-price">from {formatCurrency(destination.price)}</span>
          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/trip/${destination.id}`)}>
            Explore
          </button>
        </div>
      </div>
    </article>
  )
}
