import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './Login.css'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login, signUp } = useAuth()
  const navigate = useNavigate()

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (mode === 'login') {
      setSubmitting(true)
      const res = await login({ email: form.email, password: form.password })
      setSubmitting(false)
      if (!res.ok) return setError(res.error)
      navigate('/')
      return
    }

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      return setError('Please fill in every field.')
    }
    if (form.password !== form.confirm) {
      return setError('Passwords do not match.')
    }

    setSubmitting(true)
    const res = await signUp({ name: form.name, email: form.email, password: form.password })
    setSubmitting(false)
    if (!res.ok) return setError(res.error)
    navigate('/')
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <video
          autoPlay
          loop
          muted
          playsInline
        >
          <source src="/login.mp4" type="video/mp4" />
        </video>
        <div className="auth-visual-overlay" />
        <div className="auth-visual-copy">
          <span className="eyebrow">NextStop</span>
          <h1>Your next story begins here.</h1>
        </div>
      </div>

      <div className="auth-form-wrap">
        <div className="auth-form fade-in">
          <div className="auth-tabs">
            <button
              className={mode === 'login' ? 'is-active' : ''}
              onClick={() => { setMode('login'); setError('') }}
            >
              Log In
            </button>
            <button
              className={mode === 'signup' ? 'is-active' : ''}
              onClick={() => { setMode('signup'); setError('') }}
            >
              Sign Up
            </button>
          </div>

          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-sub">
            {mode === 'login'
              ? 'Log in to continue planning your journey.'
              : 'Join NextStop to start curating your next trip.'}
          </p>

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" type="text" value={form.name} onChange={(e) => update('name', e.target.value)} required />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required />
            </div>

            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="confirm">Confirm password</label>
                <input id="confirm" type="password" value={form.confirm} onChange={(e) => update('confirm', e.target.value)} required />
              </div>
            )}

            {mode === 'login' && (
              <button type="button" className="auth-forgot">Forgot password?</button>
            )}

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? (
              <>New to NextStop? <button onClick={() => setMode('signup')}>Create an account</button></>
            ) : (
              <>Already have an account? <button onClick={() => setMode('login')}>Log in</button></>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}