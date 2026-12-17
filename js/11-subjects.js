// js/11-subjects.js: Preset subjects, adding a custom subject
/* ---------- Subject dropdowns (presets + custom) ---------- */
const PRESETS = ['Maths', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Computer Science', 'History', 'Geography', 'Economics'];
const NEW = '__new__';
function subjectList() {   // presets, then added subjects, then any subject already used in saved sessions
  const seen = new Set(), out = [];
  PRESETS.concat(S.custom || [], S.entries.map(e => e.subject)).forEach(x => { const k = x.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(x); } });
  return out;
}
const subjVal = id => { const v = $(id).value; return v === NEW ? '' : v.trim(); };
function fillSubjects() {
  const opts = '<option value="">Select a subject</option>' + subjectList().map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('') + '<option value="' + NEW + '">+ Add another subject…</option>';
  document.querySelectorAll('select.subj').forEach(sel => {
    const prev = sel.value; sel.innerHTML = opts;
    sel.value = [...sel.options].some(o => o.value === prev) ? prev : '';
  });
}
function addSubject(row) {
  const inp = row.querySelector('input'), sel = row.previousElementSibling, err = row.querySelector('.err');
  const name = inp.value.trim().replace(/\s+/g, ' ');
  if (!name) { err.textContent = 'Type the subject name.'; return; }
  if (!/^[\p{L}\p{N}][\p{L}\p{N} &.'()+\-]*$/u.test(name)) { err.textContent = 'Use letters, numbers and spaces only.'; return; }
  const have = subjectList().find(x => x.toLowerCase() === name.toLowerCase());
  if (!have) { S.custom.push(name); save(); fillSubjects(); }
  sel.value = have || name; sel.dataset.last = sel.value;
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
