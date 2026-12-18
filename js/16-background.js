// js/16-background.js: Interactive particle background
/* Interactive background: drifting particles that gravitate toward the cursor */
(function () {
  const cv = document.getElementById('bg'), cx = cv.getContext('2d'), R = Math.random;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const m = { x: -999, y: -999, on: false };
  const K = reduce ? .35 : 1;   // phones with "reduce motion" / battery saver on: still drift, just slower and gentler
  let W, H, P = [], raf = 0, paused = false;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(210, Math.round(W * H / 8000));
    while (P.length < n) P.push({ x: R() * W, y: R() * H, vx: (R() - .5) * .4, vy: (R() - .5) * .4, r: R() * 1.3 + .6 });
    P.length = n;
  }
  function frame() {
    cx.clearRect(0, 0, W, H);
    const lt = document.documentElement.dataset.theme === 'light';
    const C = lt ? { g0: 'rgba(45,138,40,.10)', g1: 'rgba(45,138,40,0)', line: '45,138,40', cur: '45,138,40', dot: 'rgba(45,138,40,.45)' } : { g0: 'rgba(127,238,100,.09)', g1: 'rgba(127,238,100,0)', line: '140,171,135', cur: '127,238,100', dot: 'rgba(156,191,147,.55)' };
    if (m.on) {
      const g = cx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 260);
      g.addColorStop(0, C.g0); g.addColorStop(1, C.g1);
      cx.fillStyle = g; cx.fillRect(m.x - 260, m.y - 260, 520, 520);
    }
    for (const p of P) {
      const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy);
      if (!reduce && m.on && d > 1 && d < 190) { const f = d < 70 ? -.05 : (1 - d / 190) * .05; p.vx += dx / d * f; p.vy += dy / d * f; }  // pull in, push off when too close
      p.vx += (R() - .5) * .02; p.vy += (R() - .5) * .02;
      const sp = Math.hypot(p.vx, p.vy); if (sp > 1.6) { p.vx *= 1.6 / sp; p.vy *= 1.6 / sp; }
      p.vx *= .992; p.vy *= .992; p.x += p.vx * K; p.y += p.vy * K;
      if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;
    }
    cx.lineWidth = 1;
    for (let i = 0; i < P.length; i++) {
      const a = P[i];
      for (let j = i + 1; j < P.length; j++) {
        const b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) { cx.strokeStyle = 'rgba(' + C.line + ',' + ((1 - d / 120) * .22).toFixed(3) + ')'; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
      }
      if (m.on) { const d = Math.hypot(a.x - m.x, a.y - m.y); if (d < 190) { cx.strokeStyle = 'rgba(' + C.cur + ',' + ((1 - d / 190) * .5).toFixed(3) + ')'; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(m.x, m.y); cx.stroke(); } }
      cx.fillStyle = C.dot; cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 6.2832); cx.fill();
    }
  }
  const loop = () => { frame(); raf = requestAnimationFrame(loop); };

  addEventListener('resize', size);
  size();
  {
    if (!reduce) addEventListener('pointermove', e => { m.x = e.clientX; m.y = e.clientY; m.on = true; });
    if (!reduce) document.documentElement.addEventListener('pointerleave', () => { m.on = false; });
    if (!reduce) addEventListener('pointerup', e => { if (e.pointerType === 'touch') setTimeout(() => { m.on = false; }, 600); });
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && !paused) loop(); });
    addEventListener('bgpause', () => { paused = true; cancelAnimationFrame(raf); });                       // pop-up open: stop drawing
    addEventListener('bgresume', () => { if (paused) { paused = false; if (!document.hidden) loop(); } });
    loop();
  }
  // card spotlight follows the pointer
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('section'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
})();