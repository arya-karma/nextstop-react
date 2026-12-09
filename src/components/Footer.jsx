import React from 'react'
import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="footer-logo">NextStop</span>
          <p>A quieter way to plan your next journey — discover, customise, and save the trips worth taking.</p>
          <div className="footer-social" aria-label="Social media">
            <a href="#" aria-label="Instagram">IG</a>
            <a href="#" aria-label="Pinterest">PT</a>
            <a href="#" aria-label="X / Twitter">X</a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Navigate</h4>
          <Link to="/">Home</Link>
          <Link to="/explore">Explore Trips</Link>
          <Link to="/plan">Plan a Trip</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <Link to="/explore">Paris</Link>
          <Link to="/explore">Bali</Link>
          <Link to="/explore">Santorini</Link>
          <Link to="/explore">Tokyo</Link>
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/my-trips">My Trips</Link>
          <Link to="/profile">Profile</Link>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} NextStop. All rights reserved.</span>
        <span className="footer-credit">Made by Arya Vishwakarma (2510990511) and Khushi Goel (2510990885)</span>
      </div>
    </footer>
  )
}
