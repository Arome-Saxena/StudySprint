// js/06-exams.js: Exam countdown page
/* ---------- Exam countdown ---------- */
let X = [];
try { const d = JSON.parse(localStorage.getItem('studysprint.exams')); if (Array.isArray(d)) X = d; } catch (e) {}
const saveX = () => { try { localStorage.setItem('studysprint.exams', JSON.stringify(X)); } catch (e) {} };
$('examForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const name = $('exName').value.trim().replace(/\s+/g, ' '), date = $('exDate').value, errs = [];
  let subject = subjVal('exSubj');
  if (!subject) errs.push($('exSubj').value === NEW ? 'Finish adding the new subject, or pick one from the list.' : 'Choose the exam\'s subject.');
  else subject = S.custom.find(x => x.toLowerCase() === subject.toLowerCase()) || subject;
  if (!name) errs.push('Enter the exam name.');
  if (!date) errs.push('Pick the exam date.');
  else if (!validDate(date)) errs.push('That date is not valid.');
  else if (date < today()) errs.push("The exam date can't be in the past.");
  $('exErr').textContent = errs.join(' ');
  if (errs.length) return;
  X.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), name, subject, date });
  saveX(); $('examForm').reset(); document.querySelectorAll('#examForm .addrow').forEach(r => { r.hidden = true; }); renderExams(); checkAch(); renderCoach();
});
function renderExams() {
  $('exDate').min = today();
  if (!X.length) { $('examList').innerHTML = '<p class="empty">No exams yet. Add one to start the countdown.</p>'; return; }
  const left = x => dayNum(x.date) - dayNum(today());
  const up = X.filter(x => left(x) >= 0).sort((a, b) => a.date.localeCompare(b.date)), past = X.filter(x => left(x) < 0).sort((a, b) => b.date.localeCompare(a.date));
  $('examList').innerHTML = up.concat(past).map(x => {
    const d = left(x), [y, m, dd] = x.date.split('-').map(Number);
    const label = new Date(y, m - 1, dd).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const big = d < 0 ? 'Passed' : d === 0 ? 'Today' : d + '<small>' + (d === 1 ? 'day left' : 'days left') + '</small>';
    return `<div class="exam${d < 0 ? ' past' : d <= 3 ? ' soon' : ''}"><div><b>${esc(x.name)}</b><small>${x.subject ? esc(x.subject) + ' · ' : ''}${esc(label)}</small></div><div class="right"><div class="days">${big}</div><button class="sm ghost del" type="button" data-xdel="${esc(x.id)}">Delete</button></div></div>`;
  }).join('');
}
$('examList').addEventListener('click', ev => {
  const id = ev.target.dataset.xdel;
  if (id && confirm('Delete this exam?')) { X = X.filter(x => x.id !== id); saveX(); renderExams(); }
});
