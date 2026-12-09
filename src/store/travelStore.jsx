import React, { createContext, useContext, useReducer, useMemo, useEffect } from "react";

// --- Initial Global State Tree ---
const initialState = {
  destinations: [],
  bookings: [
    {
      id: "bk-101",
      destinationTitle: "Santorini Sunset Villa",
      travelerName: "Alex Rivera",
      email: "alex.rivera@example.com",
      guests: 2,
      date: "2026-06-15",
      totalPrice: 940,
      status: "Confirmed",
      tier: "Luxury"
    },
    {
      id: "bk-102",
      destinationTitle: "Kyoto Zen Temple Lodge",
      travelerName: "Jordan Chen",
      email: "jordan.c@example.com",
      guests: 1,
      date: "2026-07-02",
      totalPrice: 420,
      status: "Pending",
      tier: "Cultural"
    }
  ],
  wishlist: ["dest-1", "dest-3"],
  toasts: [],
  theme: "light",
  activeTab: "explore", // "explore" | "bookings" | "analytics" | "api-tester"
  loading: false,
  error: null
};

// --- Action Types ---
export const ActionTypes = {
  SET_DESTINATIONS: "destinations/set",
  SET_LOADING: "destinations/setLoading",
  SET_ERROR: "destinations/setError",
  SET_TAB: "navigation/setTab",
  TOGGLE_THEME: "ui/toggleTheme",
  TOGGLE_WISHLIST: "wishlist/toggle",
  ADD_BOOKING: "bookings/add",
  UPDATE_BOOKING: "bookings/update",
  DELETE_BOOKING: "bookings/delete",
  ADD_TOAST: "toasts/add",
  REMOVE_TOAST: "toasts/remove"
};

// --- Pure Redux-Style Reducer ---
function travelReducer(state, action) {
  switch (action.type) {
    case ActionTypes.SET_DESTINATIONS:
      return { ...state, destinations: action.payload, loading: false, error: null };

    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };

    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case ActionTypes.SET_TAB:
      return { ...state, activeTab: action.payload };

    case ActionTypes.TOGGLE_THEME:
      return { ...state, theme: state.theme === "light" ? "dark" : "light" };

    case ActionTypes.TOGGLE_WISHLIST: {
      const id = action.payload;
      const exists = state.wishlist.includes(id);
      return {
        ...state,
        wishlist: exists
          ? state.wishlist.filter((item) => item !== id)
          : [...state.wishlist, id]
      };
    }

    case ActionTypes.ADD_BOOKING:
      return { ...state, bookings: [action.payload, ...state.bookings] };

    case ActionTypes.UPDATE_BOOKING:
      return {
        ...state,
        bookings: state.bookings.map((booking) =>
          booking.id === action.payload.id
            ? { ...booking, ...action.payload.updates }
            : booking
        )
      };

    case ActionTypes.DELETE_BOOKING:
      return {
        ...state,
        bookings: state.bookings.filter((booking) => booking.id !== action.payload)
      };

    case ActionTypes.ADD_TOAST:
      return { ...state, toasts: [...state.toasts, action.payload] };

    case ActionTypes.REMOVE_TOAST:
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload)
      };

    default:
      return state;
  }
}

// --- Context Definition ---
const StoreContext = createContext(null);

// --- Provider Component ---
export const StoreProvider = ({ children }) => {
  const [state, dispatch] = useReducer(travelReducer, initialState);

  // Synchronize document dark class whenever theme state changes
  useEffect(() => {
    if (state.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [state.theme]);

  // Memoized Action Creators / Dispatchers
  const actions = useMemo(
    () => ({
      setDestinations: (data) =>
        dispatch({ type: ActionTypes.SET_DESTINATIONS, payload: data }),
      setLoading: (isLoading) =>
        dispatch({ type: ActionTypes.SET_LOADING, payload: isLoading }),
      setError: (err) =>
        dispatch({ type: ActionTypes.SET_ERROR, payload: err }),
      setTab: (tabId) =>
        dispatch({ type: ActionTypes.SET_TAB, payload: tabId }),
      toggleTheme: () =>
        dispatch({ type: ActionTypes.TOGGLE_THEME }),
      toggleWishlist: (destId) =>
        dispatch({ type: ActionTypes.TOGGLE_WISHLIST, payload: destId }),
      addBooking: (booking) =>
        dispatch({ type: ActionTypes.ADD_BOOKING, payload: booking }),
      updateBooking: (id, updates) =>
        dispatch({ type: ActionTypes.UPDATE_BOOKING, payload: { id, updates } }),
      deleteBooking: (id) =>
        dispatch({ type: ActionTypes.DELETE_BOOKING, payload: id }),

      // Stacked Toast Dispatcher with automatic 4-second self-dismissal
      notify: (message, type = "info", duration = 4000) => {
        const id = "toast-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6);
        dispatch({
          type: ActionTypes.ADD_TOAST,
          payload: { id, message, type }
        });

        setTimeout(() => {
          dispatch({ type: ActionTypes.REMOVE_TOAST, payload: id });
        }, duration);
      },

      removeToast: (id) =>
        dispatch({ type: ActionTypes.REMOVE_TOAST, payload: id })
    }),
    []
  );

  return (
    <StoreContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </StoreContext.Provider>
  );
};

// --- Custom Hook to consume store ---
export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a <StoreProvider>");
  }
  return context;
};