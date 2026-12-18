// js/09-achievements.js: Achievement badges earned from real data
/* ---------- Achievements (subtle, earned from real data) ---------- */
let achReady = false;
const BADGES = [
  { id: 'first', name: 'First session', desc: 'Log your first study session.', prog: t => [Math.min(t.n, 1), 1], test: t => t.n >= 1 },
  { id: 's10', name: 'Ten sessions', desc: 'Log 10 study sessions.', prog: t => [Math.min(t.n, 10), 10], test: t => t.n >= 10 },
  { id: 's50', name: 'Fifty sessions', desc: 'Log 50 study sessions.', prog: t => [Math.min(t.n, 50), 50], test: t => t.n >= 50 },
  { id: 'streak3', name: '3-day streak', desc: 'Study 3 days in a row.', prog: t => [Math.min(t.best, 3), 3], test: t => t.best >= 3 },
  { id: 'streak7', name: '7-day streak', desc: 'Study 7 days in a row.', prog: t => [Math.min(t.best, 7), 7], test: t => t.best >= 7 },
  { id: 'streak14', name: '14-day streak', desc: 'Study 14 days in a row.', prog: t => [Math.min(t.best, 14), 14], test: t => t.best >= 14 },
  { id: 'goal', name: 'Goal reached', desc: 'Hit your weekly hours goal within any 7 days.', test: t => t.goalMet },
  { id: 'h10', name: '10 hours', desc: 'Study 10 hours in total.', prog: t => [Math.min(Math.round(t.mins / 6) / 10, 10), 10], test: t => t.mins >= 600 },
  { id: 'h50', name: '50 hours', desc: 'Study 50 hours in total.', prog: t => [Math.min(Math.round(t.mins / 6) / 10, 50), 50], test: t => t.mins >= 3000 },
  { id: 'subj3', name: 'Well rounded', desc: 'Study 3 different subjects.', prog: t => [Math.min(t.subs, 3), 3], test: t => t.subs >= 3 },
  { id: 'comeback', name: 'Comeback', desc: 'Raise a subject from a confidence of 1–2 up to 4–5.', test: t => t.comeback },
  { id: 'focus', name: 'In the zone', desc: 'Finish a full focus timer block.', test: t => t.timer },
  { id: 'deep', name: 'Deep work', desc: 'Log a single session of 90 minutes or more.', test: t => t.deep },
  { id: 'exam', name: 'Looking ahead', desc: 'Add an exam to the countdown.', test: t => t.exam }
];
function achStats() {
  const E = S.entries, days = [...new Set(E.map(e => dayNum(e.date)))].sort((a, b) => a - b);
  let best = 0, run = 0; days.forEach((x, i) => { run = i && x === days[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
  const goalMin = S.goal * 60;
  const goalMet = days.some(d => sumMin(E.filter(e => { const n = dayNum(e.date); return n >= d - 6 && n <= d; })) >= goalMin);
  const by = {};
  E.slice().sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)).forEach(e => { (by[e.subject.toLowerCase()] = by[e.subject.toLowerCase()] || []).push(e.confidence); });
  const comeback = Object.values(by).some(a => a.some((c, i) => c <= 2 && a.slice(i + 1).some(x => x >= 4)));
  return { n: E.length, mins: sumMin(E), best, goalMet, comeback, subs: new Set(E.map(e => e.subject.toLowerCase())).size,
           timer: E.some(e => e.src === 'timer'), deep: E.some(e => e.minutes >= 90), exam: X.length > 0 };
}
function checkAch() {
  S.ach = S.ach || {};
  const st = achStats(), fresh = [];
  BADGES.forEach(b => { if (!S.ach[b.id] && b.test(st)) { S.ach[b.id] = today(); fresh.push(b); } });
  if (!fresh.length) return;
  save();
  if (achReady) celebrate(fresh);
}
function renderAch() {
  const st = achStats(), got = BADGES.filter(b => S.ach && S.ach[b.id]).length;
  $('caSum').textContent = got + ' of ' + BADGES.length + ' unlocked.';
  $('caGrid').innerHTML = BADGES.map(b => {
    const on = S.ach && S.ach[b.id], [y, m, d] = (on || '2000-01-01').split('-').map(Number);
    const when = on ? 'Unlocked ' + new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';
    const pr = !on && b.prog ? b.prog(st) : null;
    const line = on ? when : esc(b.desc) + (pr ? ' (' + pr[0] + ' / ' + pr[1] + ')' : '');
    return '<div class="badge' + (on ? ' on' : '') + '"><span class="ico" aria-hidden="true">✓</span><div><span class="sr">' + (on ? 'Unlocked. ' : 'Locked. ') + '</span><b>' + esc(b.name) + '</b><small>' + (on ? esc(b.desc) + ' · ' + when : line) + '</small>'
      + (pr ? '<div class="bar" aria-hidden="true"><i style="width:' + Math.round(pr[0] / pr[1] * 100) + '%"></i></div>' : '') + '</div></div>';
  }).join('');
}
