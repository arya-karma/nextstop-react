import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useAuth } from './AuthContext.jsx'

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const { user } = useAuth()
  const [wishlist, setWishlist] = useState([])
  const [myTrips, setMyTrips] = useState([])

  // Fetch logged-in user's trips & wishlist from Supabase
  useEffect(() => {
    if (!user?.email) {
      setWishlist([])
      setMyTrips([])
      return
    }

    async function loadUserData() {
      const [tripsRes, wishRes] = await Promise.all([
        supabase
          .from('trips')
          .select('*')
          .eq('user_email', user.email)
          .order('created_at', { ascending: false }),
        supabase
          .from('wishlist')
          .select('*')
          .eq('user_email', user.email)
          .order('created_at', { ascending: false }),
      ])

      if (tripsRes.data) {
        setMyTrips(
          tripsRes.data.map((row) => ({
            ...row.trip_data,
            id: row.id,
            status: row.status,
            createdAt: row.created_at,
          }))
        )
      }

      if (wishRes.data) {
        setWishlist(wishRes.data.map((row) => row.destination_data))
      }
    }

    loadUserData()
  }, [user?.email])

  function isWishlisted(destinationId) {
    return wishlist.some((d) => d.id === destinationId)
  }

  async function toggleWishlist(destination) {
    if (!user?.email) return
    const exists = wishlist.some((d) => d.id === destination.id)

    if (exists) {
      setWishlist((prev) => prev.filter((d) => d.id !== destination.id))
      await supabase
        .from('wishlist')
        .delete()
        .eq('user_email', user.email)
        .eq('destination_id', String(destination.id))
    } else {
      setWishlist((prev) => [destination, ...prev])
      await supabase.from('wishlist').insert([
        {
          user_email: user.email,
          destination_id: String(destination.id),
          destination_name: destination.name || 'Destination',
          price: Number(destination.price) || 0,
          destination_data: destination,
        },
      ])
    }
  }

  async function addTrip(trip) {
    if (!user?.email) return null
    const record = {
      status: 'Planned',
      createdAt: new Date().toISOString(),
      ...trip,
    }

    const { data, error } = await supabase
      .from('trips')
      .insert([
        {
          user_email: user.email,
          destination_name: trip.destinationName || trip.name || trip.title || 'Custom Trip',
          country: trip.country || '',
          start_date: trip.startDate || trip.date || '',
          days: Number(trip.days || trip.duration) || 1,
          budget: Number(trip.budget || trip.totalPrice || trip.estimatedCost) || 0,
          status: record.status,
          trip_data: record,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Supabase addTrip error:', error.message)
      return null
    }

    const savedTrip = { ...record, id: data.id, createdAt: data.created_at }
    setMyTrips((prev) => [savedTrip, ...prev])
    return savedTrip
  }

  async function updateTrip(id, updates) {
    let mergedTrip = null
    setMyTrips((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          mergedTrip = { ...t, ...updates }
          return mergedTrip
        }
        return t
      })
    )

    if (mergedTrip) {
      await supabase
        .from('trips')
        .update({
          destination_name: mergedTrip.destinationName || mergedTrip.name || 'Custom Trip',
          start_date: mergedTrip.startDate || mergedTrip.date || '',
          days: Number(mergedTrip.days || mergedTrip.duration) || 1,
          budget: Number(mergedTrip.budget || mergedTrip.totalPrice || mergedTrip.estimatedCost) || 0,
          status: mergedTrip.status || 'Planned',
          trip_data: mergedTrip,
        })
        .eq('id', id)
    }
  }

  async function deleteTrip(id) {
    setMyTrips((prev) => prev.filter((t) => t.id !== id))
    await supabase.from('trips').delete().eq('id', id)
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