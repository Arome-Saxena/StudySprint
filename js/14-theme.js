// js/14-theme.js: Light / dark theme toggle
/* ---------- Light / dark theme ---------- */
(function () {
  const root = document.documentElement, btn = $('themeBtn'), meta = document.querySelector('meta[name="theme-color"]');
  function apply(t, persist) {
    const light = t === 'light';
    if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
    if (persist) { try { localStorage.setItem('studysprint.theme', t); } catch (e) {} }
    const next = light ? 'Switch to dark mode' : 'Switch to light mode';
    btn.setAttribute('aria-pressed', light); btn.setAttribute('aria-label', next); btn.title = next;
    if (meta) meta.content = light ? '#e4f0e2' : '#000000';
    window.dispatchEvent(new Event('themechange'));
  }
  apply(root.dataset.theme === 'light' ? 'light' : 'dark', false);
  btn.addEventListener('click', () => apply(root.dataset.theme === 'light' ? 'dark' : 'light', true));
})();
