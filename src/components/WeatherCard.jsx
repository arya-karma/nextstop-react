import React from 'react'
import './WeatherCard.css'

export default function WeatherCard({ weather }) {
  if (!weather) return null

  return (
    <div className="weather-card card">
      <div className="weather-now">
        <div>
          <span className="weather-temp">{weather.temp}°C</span>
          <p className="weather-condition">{weather.condition}</p>
        </div>
        <div className="weather-stats">
          <span>Humidity <strong>{weather.humidity}%</strong></span>
          <span>Wind <strong>{weather.wind}</strong></span>
        </div>
      </div>

      <div className="weather-forecast">
        {weather.forecast.map((f) => (
          <div key={f.day} className="weather-forecast-day">
            <span className="weather-forecast-label">{f.day}</span>
            <span className="weather-forecast-condition">{f.condition}</span>
            <span className="weather-forecast-temps">
              <strong>{f.high}°</strong> <em>{f.low}°</em>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
