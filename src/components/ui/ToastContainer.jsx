import React from "react";
import { useStore } from "../../store/travelStore.jsx";

/**
 * ToastContainer Component
 * Renders stacked notifications with auto-dismissal, icons, and theme compatibility.
 */
export const ToastContainer = () => {
  const { state, actions } = useStore();

  if (!state.toasts || state.toasts.length === 0) return null;

  return (
    <aside
      aria-live="polite"
      aria-label="Notifications"
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '360px',
        width: '100%',
        pointerEvents: 'none',
      }}
    >
      {state.toasts.map((toast) => {
        const bgMap = {
          success: '#10b981',
          error: '#ef4444',
          warning: '#f59e0b',
          info: '#6366f1',
        };

        const iconMap = {
          success: '✓',
          error: '✕',
          warning: '⚠',
          info: 'ℹ',
        };

        const bg = bgMap[toast.type] || bgMap.info;
        const icon = iconMap[toast.type] || iconMap.info;

        return (
          <div
            key={toast.id}
            role="status"
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: bg,
              color: '#ffffff',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)',
              fontSize: '13px',
              fontWeight: 500,
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  flexShrink: 0,
                }}
              >
                {icon}
              </span>
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => actions.removeToast(toast.id)}
              style={{
                marginLeft: '12px',
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.8)',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
                padding: '2px 6px',
              }}
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        );
      })}
    </aside>
  );
};

export default ToastContainer;