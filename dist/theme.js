/* Light/dark theme: follows the system until the viewer picks one with the
   header toggle; the choice is kept in this browser only. Loaded in <head> so
   the saved theme applies before the page paints. */
(() => {
  const root = document.documentElement;
  const KEY = 'orbit-theme';
  const media = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

  const current = () => root.dataset.theme || (media && media.matches ? 'dark' : 'light');
  const label = theme => (theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');

  function sync() {
    const button = document.getElementById('themeToggle');
    if (!button) return;
    const theme = current();
    button.dataset.current = theme;
    button.setAttribute('aria-label', label(theme));
    button.title = label(theme);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('themeToggle');
    if (!button) return;
    button.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch {}
      sync();
      window.dispatchEvent(new Event('themechange'));
    });
    sync();
  });
  if (media && media.addEventListener) media.addEventListener('change', () => { sync(); window.dispatchEvent(new Event('themechange')); });
})();
