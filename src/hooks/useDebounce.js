import { useState, useEffect } from "react";

/**
 * Custom hook to debounce fast-changing values (e.g., search input keystrokes)
 * @param {any} value - The input value to debounce
 * @param {number} delay - Time delay in milliseconds (default: 350ms)
 * @returns {any} The debounced value
 */
export function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}