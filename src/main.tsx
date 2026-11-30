import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { applyTheme } from './lib/theme';
import './styles/tokens.css';
import './styles/base.css';
import './styles/pages.css';

try {
  const saved = JSON.parse(localStorage.getItem('workout-log-data-v1') ?? '{}');
  applyTheme(saved?.state?.settings?.theme);
} catch {
  applyTheme();
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
