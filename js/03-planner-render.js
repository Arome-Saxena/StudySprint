// js/03-planner-render.js: Dashboard, chart, goal gauge, alerts, history list, sample data
/* ---------- Rendering ---------- */
function render() { renderOptions(); renderDashboard(); renderAlerts(); renderHistory(); }

function renderOptions() {
  const subs = subjects(), cur = $('fSubject').value;
  fillSubjects();
  $('fSubject').innerHTML = '<option value="">All subjects</option>' + subs.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  $('fSubject').value = subs.includes(cur) ? cur : '';
  $('goal').value = S.goal;
}

function renderDashboard() {
  const wk = thisWeek(), mins = wk.reduce((a, e) => a + e.minutes, 0);
  $('statHours').textContent = (Math.round(mins / 6) / 10) + ' h';
  // weakest subject = the subject of the lowest confidence rating ever recorded (ties go to the most recent session)
  let weak = null;
  S.entries.forEach(e => { if (!hasSubj(e.subject)) return; if (!weak || e.confidence < weak.c || (e.confidence === weak.c && e.date > weak.d)) weak = { s: e.subject, c: e.confidence, d: e.date }; });
  $('statWeak').textContent = weak ? weak.s + ' (' + weak.c + '/5)' : '–';
  $('statWeak').style.fontSize = weak && weak.s.length > 10 ? '1.1rem' : '';
  // goal completion gauge
  const pct = Math.min(100, Math.round(mins / (S.goal * 60) * 100)), left = S.goal * 60 - mins;
  const N = 24, on = Math.round(pct / 100 * N);
  let g = '';
  for (let i = 0; i < N; i++) {
    const a = (160 + 220 * (i + .5) / N) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), f = i < on;
    g += `<line x1="${(100 + 62 * c).toFixed(1)}" y1="${(100 + 62 * sn).toFixed(1)}" x2="${(100 + 84 * c).toFixed(1)}" y2="${(100 + 84 * sn).toFixed(1)}" stroke="${f ? 'hsl(' + (225 - 27 * i / (N - 1)) + ',90%,60%)' : 'rgba(255,255,255,.1)'}" stroke-width="6" stroke-linecap="round"${f ? ' style="filter:drop-shadow(0 0 3px rgba(56,189,248,.8))"' : ''}/>`;
  }
  $('gauge').innerHTML = g + `<text x="100" y="106" text-anchor="middle" font-size="34" font-weight="600" fill="#eaf0ff">${pct}%</text>`;
  $('gauge').setAttribute('aria-label', 'Weekly goal ' + pct + ' percent complete');
  $('gDone').innerHTML = `<b>${hrs(mins)}</b> done`;
  $('gLeft').innerHTML = left > 0 ? `<b>${hrs(left)}</b> left` : '<b>Goal reached</b>';
  // chart
  const per = {};
  wk.forEach(e => per[e.subject] = (per[e.subject] || 0) + e.minutes);
  const rows = Object.entries(per).sort((a, b) => b[1] - a[1]), max = rows.length ? rows[0][1] : 1;
  $('chart').innerHTML = rows.length
    ? rows.map(([s, m]) => `<div class="chartrow"><span title="${esc(s)}">${esc(s)}</span><div class="bar"><i style="width:${Math.round(m / max * 100)}%"></i></div><span>${fmtMin(m)}</span></div>`).join('')
    : '<p class="empty">No sessions in the last 7 days. Add one to see your chart.</p>';
}

function renderAlerts() {
  const out = [];
  if (!S.entries.length) out.push(['info', 'Log your first session to get reminders.']);
  // inactivity alert per subject (uses dates)
  const last = {};
  S.entries.forEach(e => { if (!last[e.subject] || e.date > last[e.subject]) last[e.subject] = e.date; });
  Object.entries(last).map(([s, d]) => [s, ago(d)]).filter(x => x[1] >= 3 && hasSubj(x[0])).sort((a, b) => b[1] - a[1])
    .forEach(([s, g]) => out.push(['', `You haven't studied ${s} for ${g} days. Time to revise it!`]));
  // goal alert
  const mins = thisWeek().reduce((a, e) => a + e.minutes, 0), left = S.goal * 60 - mins;
  out.push(left > 0 ? ['', `You're ${hrs(left)} short of this week's target.`] : ['ok', `You've reached this week's target of ${S.goal} hours.`]);
  $('alerts').innerHTML = out.map(([c, t]) => `<div class="alert ${c}">${esc(t)}</div>`).join('');
}

function renderHistory() {
  const sub = $('fSubject').value, from = $('fFrom').value, to = $('fTo').value;
  const list = S.entries.filter(e => (!sub || e.subject === sub) && (!from || e.date >= from) && (!to || e.date <= to))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (!S.entries.length) {
    $('history').innerHTML = '<p class="empty">No sessions yet. Add one above, or <button class="sm ghost" id="demo" type="button">load sample data</button>.</p>';
    $('demo').onclick = loadDemo; return;
  }
  $('history').innerHTML = list.length ? list.map(e => `
    <div class="entry"><div><b>${esc(e.subject)}</b><small>${esc(e.date)} · ${fmtMin(e.minutes)} · confidence <span class="dots" title="${e.confidence} out of 5">${'●'.repeat(e.confidence)}${'○'.repeat(5-e.confidence)}</span></small></div>
    <div class="btns"><button class="sm ghost" data-edit="${esc(e.id)}" type="button">Edit</button><button class="sm ghost del" data-del="${esc(e.id)}" type="button">Delete</button></div></div>`).join('')
    : '<p class="empty">No sessions match these filters.</p>';
}
$('history').addEventListener('click', ev => {
  const ed = ev.target.dataset.edit, dl = ev.target.dataset.del;
  if (ed) {
    const e = S.entries.find(x => x.id === ed); if (!e) return;
    if (!hasSubj(e.subject)) { S.custom.push(e.subject); save(); render(); }   // a removed subject comes back while its session is edited
    editId = e.id;
    $('date').value = e.date; $('subject').value = e.subject; $('subject').dataset.last = e.subject; $('minutes').value = e.minutes; $('conf').value = e.confidence;
    $('submitBtn').textContent = 'Save changes'; $('cancelBtn').hidden = false; $('addH').textContent = 'Edit session';
    $('entryErr').textContent = '';
    $('entryForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  if (dl && confirm("Delete this session? This can't be undone.")) {
    S.entries = S.entries.filter(x => x.id !== dl);
    if (editId === dl) resetForm();
    save(); render();
  }
});

function loadDemo() {
  const d = n => { const t = new Date(); t.setDate(t.getDate() - n); return iso(t); };
  const rows = [[0, 'Maths', 45, 3], [1, 'Maths', 60, 4], [2, 'Physics', 50, 2], [4, 'English', 30, 5], [5, 'Chemistry', 40, 3], [6, 'Science', 35, 2], [7, 'Science', 45, 2]];
  rows.forEach(([n, s, m, c], i) => S.entries.push({ id: 'demo' + i, date: d(n), subject: s, minutes: m, confidence: c }));
  rows.forEach(r => { if (!hasSubj(r[1])) S.custom.push(r[1]); });   // sample subjects join "My subjects"
  save(); render();
}
