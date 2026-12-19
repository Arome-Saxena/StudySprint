// js/04-streak.js: Study streak tiles
/* ---------- Study streak ---------- */
function renderStreak() {
  const days = [...new Set(S.entries.map(e => dayNum(e.date)))].sort((a, b) => a - b), set = new Set(days), t = dayNum(today());
  let cur = 0, d = set.has(t) ? t : t - 1;           // a streak stays alive until a full day is missed
  while (set.has(d)) { cur++; d--; }
  let best = 0, run = 0;
  days.forEach((x, i) => { run = i && x === days[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
  $('statStreak').textContent = cur; $('statBest').textContent = best;
  const nextB = [3, 7, 14].find(m => m > cur);
  $('streakNote').textContent = cur && !set.has(t) ? 'day streak · log today to keep it' : cur && nextB ? 'day streak · ' + (nextB - cur) + ' more for the ' + nextB + '-day badge' : 'day streak';
}
const _render = render; render = function () { _render(); renderStreak(); checkAch(); renderCoach(); };
