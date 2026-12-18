// js/12-dropdowns.js: Themed dropdown component that mirrors each <select>
/* ---------- Themed dropdowns: custom list that mirrors each native <select> ---------- */
(function () {
  const nd = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  const CHEV = '<svg class="dd-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let openDd = null;
  const closeAll = () => openDd && openDd.close();
  document.addEventListener('click', e => { if (openDd && !openDd.wrap.contains(e.target)) closeAll(); });
  addEventListener('resize', closeAll);

  function enhance(sel) {
    const wrap = document.createElement('div'); wrap.className = 'dd';
    const muted = sel.id !== 'fSubject';            // "All subjects" is a real choice, so it is not greyed out
    wrap.innerHTML = '<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="dd-label"></span>' + CHEV + '</button><ul class="dd-list" role="listbox" hidden></ul>';
    sel.parentNode.insertBefore(wrap, sel);          // the select stays right before its "add subject" row
    sel.classList.add('dd-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    const btn = wrap.querySelector('button'), list = wrap.querySelector('ul'), lab = wrap.querySelector('.dd-label');
    const lbl = document.querySelector('label[for="' + sel.id + '"]');
    if (lbl) { lbl.id = lbl.id || sel.id + '-lbl'; lab.id = sel.id + '-val'; btn.setAttribute('aria-labelledby', lbl.id + ' ' + lab.id); }
    const items = () => [...list.children];

    function sync() {
      const o = sel.options[sel.selectedIndex] || sel.options[0];   // nothing selected shows the first (placeholder) option
      lab.textContent = o ? o.textContent : '';
      btn.classList.toggle('ph', muted && sel.value === '');
      items().forEach(li => li.setAttribute('aria-selected', li.dataset.v === sel.value));
    }
    function build() {
      list.innerHTML = [...sel.options].map((o, i) => '<li role="option" id="' + sel.id + '-o' + i + '" data-v="' + esc(o.value) + '" class="' + (o.value === NEW ? 'dd-new' : muted && o.value === '' ? 'dd-ph' : '') + '">' + esc(o.textContent) + '</li>').join('');
      sync();
    }
    function setAct(i) {
      const it = items(); if (!it.length) return;
      it.forEach(x => x.classList.remove('act'));
      i = Math.max(0, Math.min(it.length - 1, i)); it[i].classList.add('act'); it[i].scrollIntoView({ block: 'nearest' });
      btn.setAttribute('aria-activedescendant', it[i].id);
    }
    function open() {
      closeAll(); list.hidden = false; wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
      if (innerHeight < 520) wrap.scrollIntoView({ block: 'center' });          // short (landscape) screens: bring the field to the middle first
      const r = btn.getBoundingClientRect(), below = innerHeight - r.bottom - 12, above = r.top - 12, up = below < 220 && above > below;
      wrap.classList.toggle('up', up); list.style.maxHeight = Math.max(120, Math.min(280, up ? above : below)) + 'px';   // fit the space that is actually there
      const sec = wrap.closest('section'); if (sec) sec.classList.add('dd-open');
      setAct(Math.max(0, items().findIndex(x => x.dataset.v === sel.value))); openDd = api;
    }
    function close() {
      list.hidden = true; wrap.classList.remove('open', 'up'); btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-activedescendant');
      const sec = wrap.closest('section'); if (sec) sec.classList.remove('dd-open');
      if (openDd === api) openDd = null;
    }
    const api = { wrap, close };
    function pick(li) {
      const v = li.dataset.v; close(); btn.focus();
      if (sel.value !== v) { nd.set.call(sel, v); sync(); sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }

    btn.addEventListener('click', () => (list.hidden ? open() : close()));
    list.addEventListener('mousedown', e => e.preventDefault());       // keep focus on the button
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(li); });
    list.addEventListener('mousemove', e => { const li = e.target.closest('li'); if (li) setAct(items().indexOf(li)); });
    wrap.addEventListener('keydown', e => {
      const isOpen = !list.hidden, it = items(), cur = it.findIndex(x => x.classList.contains('act'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!isOpen) open(); else setAct(cur + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Home' && isOpen) { e.preventDefault(); setAct(0); }
      else if (e.key === 'End' && isOpen) { e.preventDefault(); setAct(it.length - 1); }
      else if ((e.key === 'Enter' || e.key === ' ') && isOpen) { e.preventDefault(); if (cur >= 0) pick(it[cur]); }
      else if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(); }
      else if (e.key === 'Tab' && isOpen) close();
      else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {      // type a letter to jump
        if (!isOpen) open();
        const n = it.length, k = e.key.toLowerCase();
        for (let step = 1; step <= n; step++) { const j = (Math.max(cur, 0) + step) % n; if (it[j].textContent.trim().toLowerCase().startsWith(k)) { setAct(j); break; } }
      }
    });
    sel.addEventListener('focus', () => btn.focus());                  // clicking the label lands on the custom control
    // keep the custom control in step with code that sets .value, resets the form or rebuilds the options
    Object.defineProperty(sel, 'value', { configurable: true, get() { return nd.get.call(this); }, set(v) { nd.set.call(this, v); sync(); } });
    new MutationObserver(build).observe(sel, { childList: true });
    const form = sel.closest('form'); if (form) form.addEventListener('reset', () => setTimeout(sync, 0));
    build();
  }
  document.querySelectorAll('select').forEach(enhance);
})();
