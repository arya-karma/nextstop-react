import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import { StoreProvider } from './store/travelStore.jsx'
import { ToastContainer } from './components/ui/ToastContainer.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'

// Lazy-loaded routes (code splitting)
const Login = lazy(() => import('./pages/Login.jsx'))
const ExploreTrips = lazy(() => import('./pages/ExploreTrips.jsx'))
const TripDetails = lazy(() => import('./pages/TripDetails.jsx'))
const PlanTrip = lazy(() => import('./pages/PlanTrip.jsx'))
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'))
const MyTrips = lazy(() => import('./pages/MyTrips.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))

function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

export default function App() {
  const { user } = useAuth()

  return (
    <StoreProvider>
      {user && <Navbar />}

      <Suspense
        fallback={
          <div className="container section" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <p>Loading page...</p>
          </div>
        }
      >
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <Login />}
          />
          <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/explore" element={<RequireAuth><ExploreTrips /></RequireAuth>} />
          <Route path="/trip/:id" element={<RequireAuth><TripDetails /></RequireAuth>} />
          <Route path="/plan" element={<RequireAuth><PlanTrip /></RequireAuth>} />
          <Route path="/wishlist" element={<RequireAuth><Wishlist /></RequireAuth>} />
          <Route path="/my-trips" element={<RequireAuth><MyTrips /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      {user && <Footer />}

      {/* Global Auto-Dismissing Toast Notifications */}
      <ToastContainer />
    </StoreProvider>
  )
}