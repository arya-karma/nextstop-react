import React from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import DESTINATIONS from '../data/destinations.js'
import { useAppData } from '../context/AppDataContext.jsx'
import WeatherCard from '../components/WeatherCard.jsx'
import TravelChecklist from '../components/TravelChecklist.jsx'
import { formatCurrency } from '../utils/currency.js'
import './TripDetails.css'

export default function TripDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isWishlisted, toggleWishlist } = useAppData()
  const destination = DESTINATIONS.find((d) => d.id === id)

  if (!destination) {
    return (
      <div className="empty-state container">
        <h2>We couldn't find that trip</h2>
        <p style={{ margin: '0 auto 1.5rem' }}>It may have been removed, or the link is incorrect.</p>
        <Link to="/explore" className="btn btn-primary">Back to Explore Trips</Link>
      </div>
    )
  }

  const liked = isWishlisted(destination.id)

  return (
    <div className="trip-details fade-in">
      <section className="trip-hero">
        <img src={destination.image} alt={destination.name} />
        <div className="trip-hero-overlay" />
        <div className="container trip-hero-content">
          <div className="trip-hero-top">
            <span className="badge">{destination.type[0]}</span>
            <button
              className={`btn btn-outline btn-sm trip-hero-heart ${liked ? 'is-liked' : ''}`}
              onClick={() => toggleWishlist(destination)}
            >
              {liked ? '♥ Saved' : '♡ Save to Wishlist'}
            </button>
          </div>
          <h1>{destination.name}</h1>
          <p className="trip-hero-country">{destination.country} · ★ {destination.rating}</p>
          <p className="trip-hero-intro">{destination.intro}</p>
        </div>
      </section>

      <div className="container">
        <section className="trip-info-grid section">
          <div className="trip-info-item">
            <span>Duration</span>
            <strong>{destination.duration} Days</strong>
          </div>
          <div className="trip-info-item">
            <span>Estimated Cost</span>
            <strong>{formatCurrency(destination.price)}</strong>
          </div>
          <div className="trip-info-item">
            <span>Best Time to Visit</span>
            <strong>{destination.bestTime}</strong>
          </div>
          <div className="trip-info-item">
            <span>Daily Budget</span>
            <strong>{formatCurrency(destination.dailyBudget)}</strong>
          </div>
          <div className="trip-info-item">
            <span>Travel Type</span>
            <strong>{destination.type.join(', ')}</strong>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Forecast</span>
            <h2>Weather</h2>
          </div>
          <WeatherCard weather={destination.weather} />
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Recommended</span>
            <h2>Things To Do</h2>
          </div>
          <div className="grid grid-3">
            {destination.activities.map((a) => (
              <div className="activity-card card" key={a.name}>
                <img src={a.image} alt={a.name} loading="lazy" />
                <div className="activity-card-body">
                  <h3>{a.name}</h3>
                  <p>{a.description}</p>
                  <span className="activity-cost">{a.cost === 0 ? 'Free' : formatCurrency(a.cost)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Sample Plan</span>
            <h2>Suggested Itinerary</h2>
          </div>
          <div className="itinerary-list">
            {destination.itinerary.map((day) => (
              <div className="itinerary-row" key={day.day}>
                <div className="itinerary-day">Day {day.day}</div>
                <div className="itinerary-body">
                  <h3>{day.title}</h3>
                  <p>{day.details}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Stay</span>
            <h2>Accommodation</h2>
          </div>
          <div className="grid grid-3">
            {destination.hotels.map((h) => (
              <div className="hotel-card card" key={h.name}>
                <img src={h.image} alt={h.name} loading="lazy" />
                <div className="hotel-card-body">
                  <h3>{h.name}</h3>
                  <p className="hotel-location">{h.location}</p>
                  <div className="hotel-card-foot">
                    <span>★ {h.rating}</span>
                    <span>{formatCurrency(h.price)}/night</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section food-section">
          <div className="section-head">
            <span className="eyebrow">Taste of {destination.name}</span>
            <h2>Food & Local Experiences</h2>
          </div>
          <div className="food-grid">
            <div>
              <h3>Local dishes to try</h3>
              <ul>
                {destination.food.dishes.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
            <div>
              <h3>Restaurants & experiences</h3>
              <ul>
                {destination.food.restaurants.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Good to Know</span>
            <h2>Travel Tips</h2>
          </div>
          <div className="tips-grid">
            <div><span>Language</span><strong>{destination.travelTips.language}</strong></div>
            <div><span>Currency</span><strong>{destination.travelTips.currency}</strong></div>
            <div><span>Time Zone</span><strong>{destination.travelTips.timezone}</strong></div>
            <div><span>Visa</span><strong>{destination.travelTips.visa}</strong></div>
            <div className="tips-wide"><span>Safety</span><strong>{destination.travelTips.safety}</strong></div>
            <div className="tips-wide"><span>Etiquette</span><strong>{destination.travelTips.etiquette}</strong></div>
          </div>
        </section>

        <section className="section">
          <TravelChecklist tripId={destination.id} />
        </section>

        <section className="trip-cta section text-center">
          <h2>Ready for {destination.name}?</h2>
          <p style={{ margin: '0 auto 1.6rem' }}>Turn this into a personalised itinerary built around your dates, budget, and travel style.</p>
          <button className="btn btn-primary" onClick={() => navigate('/plan', { state: { destinationId: destination.id } })}>
            Plan This Trip
          </button>
        </section>
      </div>
    </div>
  )
}
