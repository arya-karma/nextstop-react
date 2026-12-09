import React, { createContext, useContext, useState } from 'react'
import { readJSON, writeJSON, KEYS } from '../utils/storage.js'

const AuthContext = createContext(null)

// NOTE: This is a frontend-only mock of authentication using localStorage.
// It is structured so the three functions below (signUp, login, logout) are
// the only places that would need to change to call a real backend/API.

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJSON(KEYS.CURRENT_USER, null))

  function signUp({ name, email, password }) {
    const users = readJSON(KEYS.USERS, [])
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const newUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password, // mock only — never store plaintext passwords in a real app
      avatar: null,
      favoriteDestination: null,
      createdAt: new Date().toISOString(),
    }
    writeJSON(KEYS.USERS, [...users, newUser])
    const { password: _pw, ...safeUser } = newUser
    writeJSON(KEYS.CURRENT_USER, safeUser)
    setUser(safeUser)
    return { ok: true }
  }

  function login({ email, password }) {
    const users = readJSON(KEYS.USERS, [])
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    )
    if (!found) return { ok: false, error: 'Incorrect email or password.' }
    const { password: _pw, ...safeUser } = found
    writeJSON(KEYS.CURRENT_USER, safeUser)
    setUser(safeUser)
    return { ok: true }
  }

  function logout() {
    localStorage.removeItem(KEYS.CURRENT_USER)
    setUser(null)
  }

  function updateProfile(updates) {
    if (!user) return
    const updated = { ...user, ...updates }
    setUser(updated)
    writeJSON(KEYS.CURRENT_USER, updated)
    const users = readJSON(KEYS.USERS, [])
    writeJSON(
      KEYS.USERS,
      users.map((u) => (u.id === updated.id ? { ...u, ...updates } : u))
    )
  }

  return (
    <AuthContext.Provider value={{ user, signUp, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
