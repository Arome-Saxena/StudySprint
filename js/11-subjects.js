// js/11-subjects.js: "My subjects" list (the subjects the user studies) and the subject dropdowns that use it
/* ---------- My subjects: the user's own list. Dropdowns, coach, reminders and exam plan all read S.custom ---------- */
const PRESETS = ['Maths', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Computer Science', 'History', 'Geography', 'Economics'];   // quick-add suggestions only
const NEW = '__new__';
const SUBJ_RE = /^[\p{L}\p{N}][\p{L}\p{N} &.'()+\-]*$/u;
const hasSubj = n => S.custom.some(x => x.toLowerCase() === String(n).toLowerCase());
const subjectList = () => S.custom.slice();
const subjVal = id => { const v = $(id).value; return v === NEW ? '' : v.trim(); };

// validates and stores a new subject; returns { err } or { name, dup }
function tryAddSubject(raw) {
  const name = String(raw).trim().replace(/\s+/g, ' ');
  if (!name) return { err: 'Type the subject name.' };
  if (!SUBJ_RE.test(name)) return { err: 'Use letters, numbers and spaces only.' };
  const have = S.custom.find(x => x.toLowerCase() === name.toLowerCase());
  if (have) return { name: have, dup: true };
  if (S.custom.length >= 30) return { err: 'You can keep up to 30 subjects.' };
  S.custom.push(name); save(); render();
  return { name };
}
function fillSubjects() {
  const opts = '<option value="">Select a subject</option>' + subjectList().map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('') + '<option value="' + NEW + '">+ Add another subject…</option>';
  document.querySelectorAll('select.subj').forEach(sel => {
    const prev = sel.value; sel.innerHTML = opts;
    sel.value = [...sel.options].some(o => o.value === prev) ? prev : '';
  });
  renderMySubjects();
}
function renderMySubjects() {
  const box = $('mySubjects'); if (!box) return;
  box.innerHTML = S.custom.length
    ? S.custom.map(s => '<span class="chip"><span>' + esc(s) + '</span><button type="button" class="chip-x" data-rmsub="' + esc(s) + '" aria-label="Remove ' + esc(s) + '">×</button></span>').join('')
    : '<p class="empty">No subjects yet. Add the subjects you study below, or tap a suggestion.</p>';
  const left = PRESETS.filter(p => !hasSubj(p));
  $('subjSuggest').innerHTML = left.length ? '<span class="sg-label">Quick add</span>' + left.map(p => '<button type="button" class="sm ghost" data-addsub="' + esc(p) + '">+ ' + esc(p) + '</button>').join('') : '';
}
$('subjForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const r = tryAddSubject($('subjInput').value);
  $('subjErr').textContent = r.err || (r.dup ? r.name + ' is already in your list.' : '');
  if (!r.err && !r.dup) { $('subjInput').value = ''; }
  if (!r.err) $('subjInput').focus();
});
document.addEventListener('click', ev => {
  const add = ev.target.closest && ev.target.closest('[data-addsub]'), rm = ev.target.closest && ev.target.closest('[data-rmsub]');
  if (add) { tryAddSubject(add.dataset.addsub); $('subjErr').textContent = ''; }
  if (rm) {
    const s = rm.dataset.rmsub, k = s.toLowerCase();
    const n = S.entries.filter(e => e.subject.toLowerCase() === k).length, x = X.filter(e => e.subject && e.subject.toLowerCase() === k).length;
    if ((n || x) && !confirm('Remove ' + s + ' from your subjects?' + (n ? ' Its ' + n + ' logged session' + (n === 1 ? ' stays' : 's stay') + ' in your history.' : '') + (x ? ' Its exam' + (x === 1 ? ' stays' : 's stay') + ' on the Exams page.' : '') + ' The coach will stop advising on it.')) return;
    S.custom = S.custom.filter(y => y.toLowerCase() !== k); save(); render();
  }
});

/* ---------- Subject dropdowns: "+ Add another subject…" adds to My subjects too ---------- */
function addSubject(row) {
  const inp = row.querySelector('input'), sel = row.previousElementSibling, err = row.querySelector('.err');
  const r = tryAddSubject(inp.value);
  if (r.err) { err.textContent = r.err; return; }
  sel.value = r.name; sel.dataset.last = sel.value;
  inp.value = ''; err.textContent = ''; row.hidden = true;
}
function cancelAdd(row) {
  const sel = row.previousElementSibling;
  sel.value = sel.dataset.last || ''; row.querySelector('input').value = ''; row.querySelector('.err').textContent = ''; row.hidden = true;
}
document.addEventListener('change', ev => {
  const sel = ev.target; if (!sel.classList || !sel.classList.contains('subj')) return;
  const row = sel.nextElementSibling;
  if (sel.value === NEW) { row.hidden = false; row.querySelector('input').focus(); }
  else { sel.dataset.last = sel.value; row.hidden = true; }
});
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('.sadd,.scancel'); if (!b) return;
  const row = b.closest('.addrow'); if (b.classList.contains('sadd')) addSubject(row); else cancelAdd(row);
});
document.addEventListener('keydown', ev => {
  const inp = ev.target; if (!inp.closest || !inp.closest('.addrow') || inp.tagName !== 'INPUT') return;
  if (ev.key === 'Enter') { ev.preventDefault(); addSubject(inp.closest('.addrow')); }
  else if (ev.key === 'Escape') cancelAdd(inp.closest('.addrow'));
});
