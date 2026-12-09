// Small wrapper around localStorage so it's easy to swap for a real API later.
// Every function here mirrors what a backend endpoint would eventually do:
// getItem -> GET, setItem -> PUT/POST, removeItem -> DELETE.

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch (err) {
    console.warn(`Could not read localStorage key "${key}"`, err)
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.warn(`Could not write localStorage key "${key}"`, err)
  }
}

export const KEYS = {
  USERS: 'nextstop_users',
  CURRENT_USER: 'nextstop_current_user',
  WISHLIST: 'nextstop_wishlist',
  MY_TRIPS: 'nextstop_my_trips',
  CHECKLIST: 'nextstop_checklist',
}
