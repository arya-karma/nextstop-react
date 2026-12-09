import React, { createContext, useContext, useEffect, useState } from 'react'
import { readJSON, writeJSON, KEYS } from '../utils/storage.js'

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => readJSON(KEYS.WISHLIST, []))
  const [myTrips, setMyTrips] = useState(() => readJSON(KEYS.MY_TRIPS, []))

  useEffect(() => writeJSON(KEYS.WISHLIST, wishlist), [wishlist])
  useEffect(() => writeJSON(KEYS.MY_TRIPS, myTrips), [myTrips])

  function isWishlisted(destinationId) {
    return wishlist.some((d) => d.id === destinationId)
  }

  function toggleWishlist(destination) {
    setWishlist((prev) =>
      prev.some((d) => d.id === destination.id)
        ? prev.filter((d) => d.id !== destination.id)
        : [...prev, destination]
    )
  }

  function addTrip(trip) {
    const record = {
      id: crypto.randomUUID(),
      status: 'Planned',
      createdAt: new Date().toISOString(),
      ...trip,
    }
    setMyTrips((prev) => [record, ...prev])
    return record
  }

  function updateTrip(id, updates) {
    setMyTrips((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)))
  }

  function deleteTrip(id) {
    setMyTrips((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <AppDataContext.Provider
      value={{ wishlist, isWishlisted, toggleWishlist, myTrips, addTrip, updateTrip, deleteTrip }}
    >
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
