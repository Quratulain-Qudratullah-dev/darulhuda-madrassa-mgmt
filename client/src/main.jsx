import React from 'react';
import ReactDOM from 'react-dom/client';
import './utils/i18n';
import App from './App.jsx';
import './index.css';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Automatically hide/remove any injected external preview watermark/badge (e.g., "Powered by Netlify")
function removeExternalPreviewBadges() {
  try {
    const selectors = [
      'a[href*="netlify.com"]',
      'iframe[src*="netlify"]',
      '[id*="netlify"]',
      '[class*="netlify"]',
      'div[data-netlify-deploy-badge]',
    ];
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (!document.getElementById('root')?.contains(el)) {
          el.style.setProperty('display', 'none', 'important');
          el.style.setProperty('visibility', 'hidden', 'important');
          el.style.setProperty('opacity', '0', 'important');
          el.style.setProperty('pointer-events', 'none', 'important');
          el.remove();
        }
      });
    });

    // Also inspect direct children of body other than #root and scripts
    Array.from(document.body.children).forEach((child) => {
      if (
        child.id !== 'root' &&
        child.tagName !== 'SCRIPT' &&
        child.tagName !== 'STYLE' &&
        child.tagName !== 'LINK'
      ) {
        const txt = (child.textContent || '').toLowerCase();
        const shadowTxt = child.shadowRoot ? (child.shadowRoot.textContent || '').toLowerCase() : '';
        if (
          txt.includes('powered by netlify') ||
          shadowTxt.includes('powered by netlify') ||
          child.tagName === 'IFRAME' ||
          getComputedStyle(child).position === 'fixed'
        ) {
          child.style.setProperty('display', 'none', 'important');
          child.remove();
        }
      }
    });
  } catch {}
}

if (typeof window !== 'undefined') {
  removeExternalPreviewBadges();
  window.addEventListener('DOMContentLoaded', removeExternalPreviewBadges);
  window.addEventListener('load', removeExternalPreviewBadges);
  const obs = new MutationObserver(() => removeExternalPreviewBadges());
  obs.observe(document.documentElement, { childList: true, subtree: true });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
