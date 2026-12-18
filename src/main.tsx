// GSAP plugins must be registered before any component imports them
import './lib/gsap';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Strip a bare "#" (e.g. https://site.com/#) from the address bar; real anchors like #story are kept
if (window.location.href.endsWith('#')) {
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
