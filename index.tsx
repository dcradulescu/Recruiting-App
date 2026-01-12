import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';

console.log(
  "%c Angel AI Boot Sequence Initiated ",
  "background: #1a5a96; color: white; font-weight: bold; padding: 4px;"
);

// Remove the HTML boot overlay as soon as React is actually mounted.
// This avoids AI Studio preview quirks where window.load may be delayed/never run.
const removeBootLoader = () => {
  const loader = document.getElementById('app-loading');
  if (!loader) return;

  try {
    loader.style.opacity = '0';
    loader.style.transition = 'opacity 350ms ease';
    setTimeout(() => {
      try { loader.remove(); } catch { /* ignore */ }
    }, 400);
  } catch {
    try { loader.remove(); } catch { /* ignore */ }
  }
};

// Global error handler to suppress "Uncaught (in promise) Canceled" noise
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;

  const isCancellation =
    reason === 'Canceled' ||
    reason?.name === 'Canceled' ||
    reason?.name === 'AbortError' ||
    reason?.message?.includes('Canceled') ||
    reason?.message?.includes('AbortError');

  if (isCancellation) {
    event.preventDefault();
    return;
  }

  console.warn("Unhandled Rejection:", reason);
});

const startApp = () => {
  const container = document.getElementById('root');
  if (!container) {
    console.error("Critical Failure: DOM Root missing.");
    return;
  }

  try {
    const root = ReactDOM.createRoot(container);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );

    console.log("%c UI Layer Mounted ", "color: #319890; font-weight: bold;");

    // IMPORTANT: remove loader after React render is scheduled.
    // requestAnimationFrame makes this happen reliably even if window.load never fires.
    requestAnimationFrame(() => {
      removeBootLoader();
      // second tick for safety in slow environments
      setTimeout(removeBootLoader, 250);
    });
  } catch (err) {
    const errEl = document.getElementById('error-console');
    if (errEl) {
      errEl.style.display = 'block';
      errEl.innerText = `System Failure: ${err instanceof Error ? err.message : String(err)}`;
    }
  }
};

// Use DOMContentLoaded instead of window.load (much more reliable in AI Studio preview)
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  startApp();
} else {
  window.addEventListener('DOMContentLoaded', startApp, { once: true });
}

// Absolute fallback: if something blocks events, kill loader anyway after 6s
setTimeout(() => {
  removeBootLoader();
}, 6000);
