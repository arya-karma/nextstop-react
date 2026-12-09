import React from "react";

/**
 * Reusable TextInput component with label, error message, and theme support
 */
export const TextInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  required = false,
  min,
  max,
  disabled = false,
  className = ""
}) => {
  return (
    <div className={`space-y-1.5 text-left ${className}`}>
      {label && (
        <label 
          htmlFor={name}
          className="block text-xs font-semibold tracking-wide uppercase text-slate-600 dark:text-slate-400"
        >
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-slate-900 transition-colors focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
          error
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200 dark:focus:ring-rose-950/60"
            : "border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-100 dark:focus:ring-indigo-950/60 text-slate-800 dark:text-slate-100"
        }`}
      />
      {error && (
        <p id={`${name}-error`} className="text-xs text-rose-500 font-medium">
          {error}
        </p>
      )}
    </div>
  );
};