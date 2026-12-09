import React, { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import DESTINATIONS, { ACTIVITY_TAGS, TRIP_PURPOSES } from '../data/destinations.js'
import { useAppData } from '../context/AppDataContext.jsx'
import { useStore } from '../store/travelStore.jsx'
import WeatherCard from '../components/WeatherCard.jsx'
import BudgetBreakdown from '../components/BudgetBreakdown.jsx'
import { TextInput } from '../ui/TextInput.jsx'
import { SelectDropdown } from '../ui/SelectDropdown.jsx'
import { formatCurrency } from '../utils/currency.js'
import './PlanTrip.css'

const STEPS = ['Destination', 'Travellers', 'Budget', 'Dates & Style', 'Activities', 'Review']

const BUDGET_OPTIONS = [
  { value: 'under50k', label: 'Under ₹50,000', mid: 40000 },
  { value: '50to100k', label: '₹50,000 – ₹1,00,000', mid: 75000 },
  { value: '100to200k', label: '₹1,00,000 – ₹2,00,000', mid: 150000 },
  { value: 'above200k', label: '₹2,00,000+', mid: 250000 },
  { value: 'custom', label: 'Custom Budget', mid: null },
]

const TRAVEL_STYLES = ['Budget', 'Comfortable', 'Premium', 'Luxury']

function emptyForm(destinationId = '') {
  return {
    destinationId,
    passengers: '2',
    budget: '100to200k',
    customBudget: '',
    duration: 7,
    purpose: 'Cultural',
    style: 'Comfortable',
    activities: [],
    departure: '',
    returnDate: '',
  }
}

export default function PlanTrip() {
  const location = useLocation()
  const navigate = useNavigate()
  const { addTrip } = useAppData()
  const { actions } = useStore()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(() => emptyForm(location.state?.destinationId || ''))
  const [result, setResult] = useState(null)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function toggleActivity(tag) {
    setForm((f) => ({
      ...f,
      activities: f.activities.includes(tag)
        ? f.activities.filter((a) => a !== tag)
        : [...f.activities, tag],
    }))
  }

  const destination = DESTINATIONS.find((d) => d.id === form.destinationId)

  function next() { setStep((s) => Math.min(s + 1, STEPS.length - 1)) }
  function back() { setStep((s) => Math.max(s - 1, 0)) }

  function generatePlan() {
    const passengers = form.passengers === '5+' ? 5 : Number(form.passengers)
    const budgetOption = BUDGET_OPTIONS.find((b) => b.value === form.budget)
    const totalBudget = form.budget === 'custom'
      ? Number(form.customBudget) || 150000
      : budgetOption.mid

    const breakdown = [
      { label: 'Accommodation', amount: Math.round(totalBudget * 0.35) },
      { label: 'Food', amount: Math.round(totalBudget * 0.2) },
      { label: 'Transportation', amount: Math.round(totalBudget * 0.2) },
      { label: 'Activities', amount: Math.round(totalBudget * 0.15) },
      { label: 'Shopping & Misc', amount: Math.round(totalBudget * 0.1) },
    ]
    const total = breakdown.reduce((sum, b) => sum + b.amount, 0)

    const summary = {
      destination,
      passengers,
      duration: Number(form.duration),
      purpose: form.purpose,
      style: form.style,
      activities: form.activities,
      departure: form.departure,
      returnDate: form.returnDate,
      breakdown,
      total,
    }
    setResult(summary)
    setStep(STEPS.length - 1)
  }

  function handleSave(alsoAddToTrips) {
    const record = {
      destinationId: destination?.id,
      destinationName: destination?.name,
      country: destination?.country,
      image: destination?.image,
      passengers: result.passengers,
      duration: result.duration,
      purpose: result.purpose,
      style: result.style,
      departure: result.departure,
      returnDate: result.returnDate,
      totalBudget: result.total,
      breakdown: result.breakdown,
      status: 'Planned',
    }
    addTrip(record)

    if (alsoAddToTrips) {
      actions.notify(`Trip to ${destination?.name || 'destination'} saved to My Trips!`, 'success')
      navigate('/my-trips')
    } else {
      actions.notify(`Trip to ${destination?.name || 'destination'} saved successfully.`, 'info')
    }
  }

  const canProceed = useMemo(() => {
    if (step === 0) return Boolean(form.destinationId)
    if (step === 2) return form.budget !== 'custom' || Number(form.customBudget) > 0
    return true
  }, [step, form])

  const destinationOptions = useMemo(() => [
    { value: '', label: 'Select a destination' },
    ...DESTINATIONS.map((d) => ({ value: d.id, label: `${d.name}, ${d.country}` })),
  ], [])

  return (
    <div className="plan-page container section">
      <div className="section-head">
        <span className="eyebrow">Plan a Trip</span>
        <h2>Tell us what you're picturing</h2>
        <p>A few questions, then we'll shape a full itinerary and cost estimate around your answers.</p>
      </div>

      {!result && (
        <div className="plan-steps">
          {STEPS.map((s, i) => (
            <div key={s} className={`plan-step-indicator ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
              {s}
            </div>
          ))}
        </div>
      )}

      {!result ? (
        <div className="plan-card card fade-in">
          {step === 0 && (
            <div className="plan-field-group">
              <h3>Where do you want to go?</h3>
              <SelectDropdown
                name="destinationId"
                value={form.destinationId}
                options={destinationOptions}
                onChange={(val) => update('destinationId', val)}
              />
            </div>
          )}

          {step === 1 && (
            <div className="plan-field-group">
              <h3>Number of passengers</h3>
              <div className="pill-group">
                {['1', '2', '3', '4', '5+'].map((n) => (
                  <button key={n} className={`pill ${form.passengers === n ? 'active' : ''}`} onClick={() => update('passengers', n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="plan-field-group">
              <h3>Approximate total budget</h3>
              <div className="pill-group">
                {BUDGET_OPTIONS.map((b) => (
                  <button key={b.value} className={`pill ${form.budget === b.value ? 'active' : ''}`} onClick={() => update('budget', b.value)}>
                    {b.label}
                  </button>
                ))}
              </div>
              {form.budget === 'custom' && (
                <div style={{ marginTop: '1rem', maxWidth: 280 }}>
                  <TextInput
                    label="Custom budget (₹)"
                    name="customBudget"
                    type="number"
                    min="1000"
                    value={form.customBudget}
                    onChange={(e) => update('customBudget', e.target.value)}
                    placeholder="e.g. 150000"
                  />
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="plan-field-group">
              <h3>Trip duration</h3>
              <div style={{ maxWidth: 220, marginBottom: '1.25rem' }}>
                <TextInput
                  label="Number of days"
                  name="duration"
                  type="number"
                  min="1"
                  max="30"
                  value={form.duration}
                  onChange={(e) => update('duration', e.target.value)}
                />
              </div>

              <h3>Purpose of trip</h3>
              <div className="pill-group" style={{ marginBottom: '1.25rem' }}>
                {TRIP_PURPOSES.map((p) => (
                  <button key={p} className={`pill ${form.purpose === p ? 'active' : ''}`} onClick={() => update('purpose', p)}>{p}</button>
                ))}
              </div>

              <h3>Travel style</h3>
              <div className="pill-group" style={{ marginBottom: '1.25rem' }}>
                {TRAVEL_STYLES.map((s) => (
                  <button key={s} className={`pill ${form.style === s ? 'active' : ''}`} onClick={() => update('style', s)}>{s}</button>
                ))}
              </div>

              <div className="plan-dates" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <TextInput
                  label="Departure date"
                  name="departure"
                  type="date"
                  value={form.departure}
                  onChange={(e) => update('departure', e.target.value)}
                />
                <TextInput
                  label="Return date"
                  name="returnDate"
                  type="date"
                  value={form.returnDate}
                  onChange={(e) => update('returnDate', e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="plan-field-group">
              <h3>Preferred activities</h3>
              <p>Select as many as you like.</p>
              <div className="pill-group">
                {ACTIVITY_TAGS.map((tag) => (
                  <button key={tag} className={`pill ${form.activities.includes(tag) ? 'active' : ''}`} onClick={() => toggleActivity(tag)}>
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="plan-nav">
            {step > 0 && <button className="btn btn-ghost" onClick={back}>Back</button>}
            {step < STEPS.length - 2 ? (
              <button className="btn btn-primary" disabled={!canProceed} onClick={next}>Continue</button>
            ) : (
              <button className="btn btn-primary" disabled={!canProceed} onClick={generatePlan}>Generate Trip Plan</button>
            )}
          </div>
        </div>
      ) : (
        <div className="plan-result fade-in">
          <div className="plan-result-head">
            <h2>Your {result.destination?.name} Trip</h2>
            <div className="plan-result-meta">
              <span>{result.passengers} Traveller{result.passengers > 1 ? 's' : ''}</span>
              <span>{result.duration} Days</span>
              <span>{formatCurrency(result.total)}</span>
              <span>{result.purpose}</span>
              <span>{result.style}</span>
            </div>
          </div>

          <div className="plan-result-grid">
            <div className="plan-result-main">
              <div className="card plan-result-block">
                <h3>Suggested Itinerary</h3>
                <div className="itinerary-list">
                  {result.destination?.itinerary?.slice(0, result.duration).map((day) => (
                    <div className="itinerary-row" key={day.day}>
                      <div className="itinerary-day">Day {day.day}</div>
                      <div className="itinerary-body">
                        <h3>{day.title}</h3>
                        <p>{day.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="plan-result-block">
                <h3>Recommended Activities</h3>
                <div className="grid grid-3">
                  {result.destination?.activities?.slice(0, 3).map((a) => (
                    <div className="activity-card card" key={a.name}>
                      <img src={a.image} alt={a.name} loading="lazy" />
                      <div className="activity-card-body">
                        <h3>{a.name}</h3>
                        <p>{a.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="plan-result-side">
              <BudgetBreakdown breakdown={result.breakdown} total={result.total} />
              {result.destination?.weather && <WeatherCard weather={result.destination.weather} />}
            </div>
          </div>

          <div className="plan-result-actions">
            <button className="btn btn-outline" onClick={() => handleSave(false)}>Save Trip</button>
            <button className="btn btn-primary" onClick={() => handleSave(true)}>Add To My Trips</button>
          </div>
        </div>
      )}
    </div>
  )
}