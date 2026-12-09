import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DESTINATIONS from '../data/destinations.js'
import DestinationCard from '../components/DestinationCard.jsx'
import './Home.css'
import heroImage from '../assets/images/home.jpeg'


const TRENDING = ['paris', 'dubai', 'new-york', 'london', 'tokyo', 'bali', 'santorini', 'switzerland', 'rome', 'maldives-placeholder']
  .map((id) => DESTINATIONS.find((d) => d.id === id))
  .filter(Boolean)
  .slice(0, 8)

const SEASONAL = ['bali', 'santorini', 'switzerland', 'cape-town']
  .map((id) => DESTINATIONS.find((d) => d.id === id))
  .filter(Boolean)

const BENEFITS = [
  { title: 'Personalised planning', desc: 'Every trip is shaped around your budget, dates, and travel style — not a generic package.' },
  { title: 'Budget-friendly options', desc: 'See estimated costs upfront, broken down by category, before you commit to anything.' },
  { title: 'Live weather insight', desc: 'Know what to pack with a real forecast for your destination and travel dates.' },
  { title: 'Curated destinations', desc: 'Eighteen handpicked destinations, each researched down to the neighbourhood.' },
  { title: 'A running wishlist', desc: 'Save places that catch your eye and come back to them whenever you\'re ready.' },
  { title: 'Trips you can manage', desc: 'Edit, revisit, or cancel your plans any time — everything stays in one place.' },
]

export default function Home() {
  const navigate = useNavigate()
  const [videoFailed, setVideoFailed] = useState(false)
  const videoRef = useRef(null)

  return (
    <div className="home">
      <section className="hero">
       <img className="hero-video hero-fallback" src={heroImage} alt="" />
        <div className="hero-overlay" />
        <div className="hero-content container fade-in">
          <span className="eyebrow">NextStop</span>
          <h1>Your next story begins here.</h1>
          <p className="hero-sub">Discover, plan, and save the journeys worth taking — curated with a little more care.</p>
          <button className="btn btn-primary" onClick={() => navigate('/plan')}>Plan Your Journey</button>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <span className="eyebrow">Trending</span>
          <h2>Trending Destinations</h2>
          <p>The places most travellers are saving to their wishlist this month.</p>
        </div>
        <div className="grid grid-3">
          {TRENDING.map((d) => <DestinationCard key={d.id} destination={d} />)}
        </div>
      </section>

      <section className="section season-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">This Season</span>
            <h2>Popular This Season</h2>
            <p>Warm-weather escapes and once-a-year moments worth timing your trip around.</p>
          </div>
          <div className="season-grid">
            {SEASONAL.map((d, i) => (
              <article
                key={d.id}
                className={`season-card ${i === 0 ? 'season-card-large' : ''}`}
                onClick={() => navigate(`/trip/${d.id}`)}
              >
                <img src={d.image} alt={d.name} loading="lazy" />
                <div className="season-card-overlay" />
                <div className="season-card-copy">
                  <h3>{d.name}</h3>
                  <p>{d.country}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head text-center" style={{ margin: '0 auto 3rem' }}>
          <span className="eyebrow">Why NextStop</span>
          <h2>Why Plan With Us?</h2>
        </div>
        <div className="benefits-grid">
          {BENEFITS.map((b) => (
            <div className="benefit-item" key={b.title}>
              <h3>{b.title}</h3>
              <p>{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <div className="container text-center">
          <h2>Where will you go next?</h2>
          <p style={{ margin: '0 auto 1.8rem' }}>Answer a few questions and we'll shape a trip around exactly what you want.</p>
          <button className="btn btn-primary" onClick={() => navigate('/plan')}>Start Planning</button>
        </div>
      </section>
    </div>
  )
}
