// js/02-planner-form.js: Add / edit a session with validation, weekly goal, history filters
/* ---------- F1 + F3: add / edit with validation ---------- */
$('entryForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const date = $('date').value, rawMin = $('minutes').value.trim();
  let subject = subjVal('subject');
  const minutes = Number(rawMin), conf = Number($('conf').value);
  const errs = [];
  if (!date) errs.push('Pick a date.');
  else if (!validDate(date)) errs.push('That date is not valid.');
  else if (date > today()) errs.push('Sessions can\'t be dated in the future.');
  if (!subject) errs.push($('subject').value === NEW ? 'Finish adding the new subject, or pick one from the list.' : 'Choose a subject.');
  if (!rawMin) errs.push('Enter the minutes studied.');
  else if (!Number.isInteger(minutes) || minutes <= 0) errs.push('Minutes must be a whole number above 0.');
  else if (minutes > 1440) errs.push('Minutes cannot exceed 1440 (24 hours).');
  if (!$('conf').value) errs.push('Choose a confidence from 1 to 5.');
  $('entryErr').textContent = errs.join(' ');
  if (errs.length) return;
  const known = subjects().find(s => s.toLowerCase() === subject.toLowerCase());
  if (known) subject = known;
  if (editId) {
    const e = S.entries.find(x => x.id === editId);
    if (e) Object.assign(e, { date, subject, minutes, confidence: conf });
  } else {
    S.entries.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), date, subject, minutes, confidence: conf });
  }
  save(); resetForm(); render();
});
function resetForm() {
  editId = null;
  $('entryForm').reset();
  document.querySelectorAll('#entryForm .addrow').forEach(r => { r.hidden = true; });
  $('date').value = today(); $('date').max = today();
  $('submitBtn').textContent = 'Log session';
  $('cancelBtn').hidden = true;
  $('addH').textContent = 'Log a session';
  $('entryErr').textContent = '';
}
$('cancelBtn').onclick = resetForm;

/* ---------- Goal ---------- */
$('goalForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const g = Number($('goal').value);
  if (!$('goal').value.trim() || !isFinite(g) || g <= 0 || g > 168) {
    $('goalErr').textContent = 'Enter a goal between 0.5 and 168 hours.'; return;
  }
  $('goalErr').textContent = '';
  S.goal = g; save(); render();
});

/* ---------- F4: filters ---------- */
['fSubject', 'fFrom', 'fTo'].forEach(id => $(id).addEventListener('input', () => renderHistory()));   // wrapped: renderHistory lives in the next file
$('clearF').onclick = () => { $('fSubject').value = ''; $('fFrom').value = ''; $('fTo').value = ''; renderHistory(); };
