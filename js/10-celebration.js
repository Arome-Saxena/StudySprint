// js/10-celebration.js: Congratulations pop-up and sharing
/* ---------- Congratulations pop-up ---------- */
let celQ = [], celOpen = false, celPrev = null, celCur = [];
function celebrate(list) { celQ.push(...list); if (!celOpen) showCel(); }
function showCel() {
  if (!celQ.length) return;
  const batch = celCur = celQ.splice(0), more = batch.slice(1);
  $('celName').textContent = batch[0].name; $('celText').textContent = batch[0].desc;
  $('celMore').hidden = !more.length; $('celMore').textContent = more.length ? 'Also unlocked: ' + more.map(b => b.name).join(', ') : '';
  $('celShare').textContent = 'Share';
  celPrev = document.activeElement; $('cel').hidden = false; document.body.style.overflow = 'hidden'; celOpen = true;
  window.dispatchEvent(new Event('bgpause'));                      // stop the animated background while the pop-up is open
  $('celShare').focus();
}
function closeCel() {
  $('cel').hidden = true; document.body.style.overflow = ''; celOpen = false;
  window.dispatchEvent(new Event('bgresume'));
  try { if (celPrev && celPrev.focus) celPrev.focus(); } catch (e) {}
  if (celQ.length) setTimeout(showCel, 250);
}
$('celClose').addEventListener('click', closeCel);
$('cel').addEventListener('click', e => { if (e.target === $('cel')) closeCel(); });
document.addEventListener('keydown', e => {
  if (!celOpen) return;
  if (e.key === 'Escape') { e.preventDefault(); closeCel(); }
  else if (e.key === 'Tab') {                      // keep focus inside the pop-up
    e.preventDefault();
    const f = [$('celShare'), $('celClose')], i = f.indexOf(document.activeElement);
    f[e.shiftKey ? (i <= 0 ? 1 : 0) : (i === 0 ? 1 : 0)].focus();
  }
});
let sharing = false;
$('celShare').addEventListener('click', async () => {
  if (sharing) return;                                  // ignore double taps while a share is in progress
  sharing = true;
  const btn = $('celShare');
  try {
    const names = celCur.map(b => b.name);
    const web = /^https?:$/.test(location.protocol), url = web ? location.href.split('#')[0] : '';   // a file:// address is no use to anyone else
    const text = 'I just unlocked "' + (names[0] || 'an achievement') + '"' + (names.length > 1 ? ' and ' + (names.length - 1) + ' more' : '') + ' on StudySprint.';
    const data = url ? { title: 'StudySprint', text, url } : { title: 'StudySprint', text };
    // the phone's share sheet on touch devices; on laptops copying the message is more reliable
    if (matchMedia('(pointer: coarse)').matches && navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }     // cancelled: stop. Any other error: fall back to copying
    }
    let done = false;
    try { await navigator.clipboard.writeText(text + (url ? ' ' + url : '')); done = true; }
    catch (e) {
      try { const ta = document.createElement('textarea'); ta.value = text + (url ? ' ' + url : ''); ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); done = document.execCommand('copy'); ta.remove(); btn.focus(); } catch (_) {}
    }
    btn.textContent = done ? 'Copied to clipboard' : 'Could not copy. Please try again';
  } catch (e) {
    btn.textContent = 'Could not share. Please try again';      // never let a share problem break the page
  } finally {
    sharing = false;
    setTimeout(() => { if (celOpen) btn.textContent = 'Share'; }, 1800);
  }
});