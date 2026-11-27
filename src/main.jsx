import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { LanguageProvider } from './context/LanguageContext';

const root = createRoot(document.getElementById('root'));

root.render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);

// Each .reveal block rises into place the first time it enters the viewport, so
// sections assemble as they are reached instead of all fading in at once.
// React commits its DOM after this module runs, so new .reveal nodes are picked
// up by a MutationObserver rather than a single querySelectorAll pass.
const observer =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.setAttribute('data-reveal-loaded', 'true');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
      )
    : null;

const watch = () => {
  document.querySelectorAll('.reveal:not([data-reveal-loaded])').forEach((el) => {
    if (el.dataset.revealWatched === 'true') return;
    el.dataset.revealWatched = 'true';

    if (observer) {
      observer.observe(el);
    } else {
      el.setAttribute('data-reveal-loaded', 'true');
    }
  });
};

watch();

if ('MutationObserver' in window) {
  new MutationObserver(watch).observe(document.getElementById('root'), {
    childList: true,
    subtree: true,
  });
}
