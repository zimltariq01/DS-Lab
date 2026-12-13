import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App.jsx';
import { ProgressProvider } from './lib/progress.jsx';
import { LangProvider } from './i18n/LangContext.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      {/* "user": animations are skipped when the OS asks for reduced motion */}
      <MotionConfig reducedMotion="user">
        <LangProvider>
          <ProgressProvider>
            <App />
          </ProgressProvider>
        </LangProvider>
      </MotionConfig>
    </HashRouter>
  </React.StrictMode>
);

// Offline support (production only). Skipped inside iframes and wherever
// service workers are not allowed; the site works the same without it.
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window.self) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
