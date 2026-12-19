import React, { createContext, useContext, useState } from 'react'
import { readJSON, writeJSON, KEYS } from '../utils/storage.js'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJSON(KEYS.CURRENT_USER, null))

  async function signUp({ name, email, password }) {
    const cleanEmail = email.trim().toLowerCase()

    // Check if email already exists in Supabase users table
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle()

    if (existing) {
      return { ok: false, error: 'An account with this email already exists.' }
    }

    const { data, error } = await supabase
      .from('users')
      .insert([{ full_name: name, email: cleanEmail, password }])
      .select()
      .single()

    if (error) {
      return { ok: false, error: error.message }
    }

    const safeUser = {
      id: data.id,
      name: data.full_name,
      email: data.email,
      avatar: null,
      favoriteDestination: data.favorite_destination || null,
      createdAt: data.created_at,
    }
    writeJSON(KEYS.CURRENT_USER, safeUser)
    setUser(safeUser)
    return { ok: true }
  }

  async function login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase()

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .eq('password', password)
      .maybeSingle()

    if (error || !data) {
      return { ok: false, error: 'Incorrect email or password.' }
    }

    const safeUser = {
      id: data.id,
      name: data.full_name,
      email: data.email,
      avatar: null,
      favoriteDestination: data.favorite_destination || null,
      createdAt: data.created_at,
    }
    writeJSON(KEYS.CURRENT_USER, safeUser)
    setUser(safeUser)
    return { ok: true }
  }

  function logout() {
    localStorage.removeItem(KEYS.CURRENT_USER)
    setUser(null)
  }

  async function updateProfile(updates) {
    if (!user) return
    const updated = { ...user, ...updates }
    setUser(updated)
    writeJSON(KEYS.CURRENT_USER, updated)

    await supabase
      .from('users')
      .update({
        full_name: updated.name,
        favorite_destination: updated.favoriteDestination || null,
      })
      .eq('email', user.email)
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