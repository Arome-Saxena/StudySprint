// js/07-focus-timer.js: Focus timer that logs finished time automatically
/* ---------- Focus timer ---------- */
const TM = { focus: 25, short: 5, long: 15 }, baseTitle = document.title, CIRC = 2 * Math.PI * 96;
const tm = { mode: 'focus', total: 1500, left: 1500, end: 0, iv: 0, logged: false };
const mmss = s => pad(Math.floor(s / 60)) + ':' + pad(s % 60);
function tRender() {
  $('tTime').textContent = mmss(tm.left);
  $('tLabel').textContent = { focus: 'Focus', short: 'Short break', long: 'Long break' }[tm.mode];
  $('arc').style.strokeDasharray = CIRC; $('arc').style.strokeDashoffset = CIRC * (1 - tm.left / tm.total);
  $('tStart').textContent = tm.iv ? 'Pause' : tm.left < tm.total ? 'Resume' : 'Start';
  document.title = tm.iv ? mmss(tm.left) + ' · StudySprint' : baseTitle;
  document.querySelectorAll('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === tm.mode));
}
const tStop = () => { clearInterval(tm.iv); tm.iv = 0; };
// add finished focus minutes to the planner as a normal session
function logFocus(min, full) {
  let sub = subjVal('tSubj');
  if (!sub) return 'Not logged: pick a subject so the time can be saved.';
  const known = subjects().find(x => x.toLowerCase() === sub.toLowerCase()); if (known) sub = known;
  S.entries.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), date: today(), subject: sub, minutes: min, confidence: Number($('tConf').value) || 3, src: full ? 'timer' : 'timer-part' });
  save(); render(); tm.logged = true;
  return 'Logged ' + min + (min === 1 ? ' minute' : ' minutes') + ' of ' + sub + ' to your dashboard.';
}
// time studied before a reset or mode change still counts
function partial() {
  if (tm.mode !== 'focus' || tm.logged) return '';
  const m = Math.floor((tm.total - tm.left) / 60);
  return m >= 1 ? logFocus(m) : '';
}
function tSet(mode) {
  const note = partial(); tStop(); tm.mode = mode; tm.total = tm.left = TM[mode] * 60; tm.logged = false;
  $('tMsg').textContent = note; $('tLog').textContent = 'View on dashboard'; $('tLog').hidden = !note; tRender();
}
function beep() {
  try {
    const A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain();
    o.connect(g); g.connect(A.destination); o.frequency.value = 880;
    g.gain.setValueAtTime(.2, A.currentTime); g.gain.exponentialRampToValueAtTime(.001, A.currentTime + .9);
    o.start(); o.stop(A.currentTime + .9);
  } catch (e) {}
}
function tTick() {
  tm.left = Math.max(0, Math.round((tm.end - Date.now()) / 1000));   // based on the clock, so it stays accurate in background tabs
  if (!tm.left) {
    tStop(); beep();
    if (tm.mode === 'focus') { $('tMsg').textContent = logFocus(tm.total / 60, true); $('tLog').textContent = 'View on dashboard'; $('tLog').hidden = false; }
    else $('tMsg').textContent = 'Break over. Ready for the next block?';
  }
  tRender();
}
$('tStart').onclick = () => {
  if (tm.iv) tStop();
  else {
    if (tm.mode === 'focus' && !subjVal('tSubj')) { $('tMsg').textContent = 'Choose a subject first so this time can be logged.'; $('tSubj').focus(); return; }
    if (!tm.left) { tm.left = tm.total; tm.logged = false; }
    $('tLog').hidden = true; $('tMsg').textContent = ''; tm.end = Date.now() + tm.left * 1000; tm.iv = setInterval(tTick, 250);
  }
  tRender();
};
$('tReset').onclick = () => tSet(tm.mode);
document.querySelectorAll('.modes button').forEach(b => b.onclick = () => tSet(b.dataset.mode));
$('tFocusLen').addEventListener('change', () => {
  const v = Number($('tFocusLen').value);
  if (tm.iv || !Number.isInteger(v) || v < 1 || v > 180) { $('tFocusLen').value = TM.focus; $('tMsg').textContent = tm.iv ? 'Pause the timer to change the length.' : 'Enter a whole number from 1 to 180.'; return; }
  TM.focus = v; if (tm.mode === 'focus') tSet('focus');
});
$('tLog').onclick = () => {
  location.hash = '#planner'; $('tLog').hidden = true;
  setTimeout(() => $('dash-sec').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
};
