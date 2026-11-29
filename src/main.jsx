import React from 'react';
import ReactDOM from 'react-dom/client';
import { installTauriBridge } from './bridge/tauriBridge.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import App from './App.jsx';

installTauriBridge();

window.addEventListener(
  'auxclick',
  (e) => {
    if (e.button === 1) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  { capture: true }
);

window.addEventListener(
  'click',
  (e) => {
    if (e.button === 1) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  { capture: true }
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
