// js/08-coach.js: Rule-based study coach: daily plan, revision reminders, exam plan, weekly summary
/* ---------- Coach (rule-based) ---------- */
const round5 = m => Math.max(5, Math.round(m / 5) * 5);
const examFactor = d => d <= 2 ? 1.5 : d <= 6 ? 1.25 : d <= 14 ? 1.1 : 1;   // study a bit more as the exam gets close
const sumMin = a => a.reduce((t, e) => t + e.minutes, 0);
const dayWord = d => d === 0 ? 'today' : d === 1 ? 'tomorrow' : 'in ' + d + ' days';
const examLabel = x => !x.subject || x.name.toLowerCase().includes(x.subject.toLowerCase()) ? x.name : x.subject + ' ' + x.name;
function upcomingExams() {
  return X.map(x => ({ name: x.name, subject: x.subject || '', label: examLabel(x), days: dayNum(x.date) - dayNum(today()) })).filter(x => x.days >= 0).sort((a, b) => a.days - b.days);
}
const nextExam = () => upcomingExams()[0] || null;
const examBoost = d => d <= 2 ? 3 : d <= 6 ? 2.2 : 1.6;   // an exam in the next 2 weeks pulls its subject up the plan
const examFloor = d => d <= 2 ? 7 : d <= 6 ? 5 : 3.5;     // ...and never lets a well-rated exam subject drop out of the plan
// one row per subject in "My subjects": latest rating, days since last session, upcoming exam, and why it needs attention
function coachSubjects() {
  const exams = upcomingExams();
  return S.custom.map(name => {
    const k = name.toLowerCase(), es = S.entries.filter(e => e.subject.toLowerCase() === k), i = { s: name, last: '', lid: '', conf: 3 };
    es.forEach(e => { if (e.date > i.last || (e.date === i.last && e.id > i.lid)) { i.last = e.date; i.lid = e.id; i.conf = e.confidence; } });
    const reasons = [], ex = exams.find(x => x.subject && x.subject.toLowerCase() === k);
    let score = 0, w, gap = null;
    if (!es.length) { reasons.push('no sessions logged yet'); score = 4; w = 6.5; }
    else {
      gap = ago(i.last);
      if (i.conf <= 2) { reasons.push('last confidence was ' + i.conf + '/5'); score += 7 - i.conf; }
      if (gap >= 1) {
        const step = gap >= 7 ? 7 : gap >= 3 ? 3 : 1;
        reasons.push(step + '-day revision due (last studied ' + (gap === 1 ? 'yesterday' : gap + ' days ago') + ')');
        score += { 1: 1, 3: 2, 7: 3 }[step];
      }
      w = (6 - i.conf) + Math.min(gap, 7) * .5;
    }
    if (ex && ex.days <= 14) { reasons.unshift('exam ' + dayWord(ex.days)); score += 5; w = Math.max(w, examFloor(ex.days)) * examBoost(ex.days); }
    return Object.assign(i, { gap: gap === null ? 99 : gap, none: !es.length, exam: ex || null, reasons, score, w });
  });
}
const reminders = subs => subs.filter(x => x.reasons.length).sort((a, b) => b.score - a.score || b.gap - a.gap);
function dailyBase() {
  const goal = S.goal * 60, left = Math.max(0, goal - sumMin(thisWeek()));
  return Math.min(Math.max(goal / 7, left / 3), 240);   // an even daily share, or catch up on a shortfall over 3 days
}
function todayPlan(subs) {
  const ex = nextExam(), f = ex ? examFactor(ex.days) : 1, target = round5(dailyBase() * f);
  const done = sumMin(S.entries.filter(e => e.date === today())), remaining = Math.max(0, target - done);
  const top = subs.slice().sort((a, b) => b.w - a.w).slice(0, 3);
  let rows = [];
  if (remaining >= 10 && top.length) {
    const W = top.reduce((a, x) => a + x.w, 0);
    rows = top.map(x => ({ s: x.s, m: Math.max(10, round5(remaining * x.w / W)), why: x.reasons.length ? x.reasons.join('; ') : 'keeps it fresh' }));
  }
  let head;
  if (!subs.length) head = 'Aim for about ' + fmtMin(target) + ' today. Add the subjects you study (Planner page) and the coach will pick what to study.';
  else if (remaining < 10) head = "Today's target of " + fmtMin(target) + ' is done (' + fmtMin(done) + ' studied). Anything extra is a bonus.';
  else head = 'Target today: ' + fmtMin(target) + ' · studied so far: ' + fmtMin(done) + ' · still to go: ' + fmtMin(remaining) + '.';
  if (ex && f > 1 && subs.length) head += ' Raised by ' + Math.round((f - 1) * 100) + '% because ' + ex.label + ' is ' + dayWord(ex.days) + '.';
  return { head, rows, total: rows.reduce((a, r) => a + r.m, 0) };
}
function examPlanHtml(subs) {
  const ex = nextExam();
  if (!ex) return '<p class="empty">No upcoming exams. Add one on the <a href="#exams">Exams page</a> and this plan will adjust to it.</p>';
  const row = ex.subject && subs.find(x => x.s.toLowerCase() === ex.subject.toLowerCase()), focus = row ? row.s : '';
  const top = subs.slice().sort((a, b) => b.w - a.w).slice(0, 3), base = dailyBase(), n = Math.min(ex.days, 6);
  let h = '<p class="note" style="margin:0 0 8px"><b>' + esc(ex.label) + '</b> is ' + dayWord(ex.days) + '. Daily time rises as it gets closer.';
  if (focus) {
    h += ' About 60% of each day goes to <b>' + esc(focus) + '</b>; use the rest to keep your other subjects ticking over.';
    h += row.none ? ' You have not logged any ' + esc(focus) + ' sessions yet, so start today.' : ' Your last confidence in ' + esc(focus) + ' was ' + row.conf + '/5.';
  }
  h += '</p>';
  for (let i = 0; i <= n; i++) {
    const t = new Date(); t.setDate(t.getDate() + i);
    const lab = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : t.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    if (i === ex.days) h += '<div class="entry"><div><b>' + lab + ' · exam day</b><small>' + esc(ex.label) + '</small></div><div class="mins">' + (focus ? 'Light ' + esc(focus) + ' review, about 20m' : 'Light review, about 20m') + '</div></div>';
    else {
      const total = round5(base * examFactor(ex.days - i));
      h += focus
        ? '<div class="entry"><div><b>' + lab + '</b><small>' + esc(focus) + ' · exam prep</small></div><div class="mins">' + fmtMin(round5(total * .6)) + '</div></div>'
        : '<div class="entry"><div><b>' + lab + '</b><small>' + (top.length ? esc(top[i % top.length].s) : 'any subject') + '</small></div><div class="mins">' + fmtMin(total) + '</div></div>';
    }
  }
  if (ex.days > n) h += '<p class="note">+ ' + (ex.days - n) + ' more days until the exam.</p>';
  return h;
}
function weeklyView() {
  const wk = thisWeek(), prev = S.entries.filter(e => { const a = ago(e.date); return a >= 7 && a <= 13; });
  const wm = sumMin(wk), pm = sumMin(prev), days = new Set(wk.map(e => e.date)).size, delta = pm ? Math.round((wm - pm) / pm * 100) : null;
  const tiles = [[(Math.round(wm / 6) / 10) + ' h', 'hours studied in the last 7 days'], [delta === null ? '–' : (delta > 0 ? '+' : '') + delta + '%', 'vs the previous 7 days'], [days + '/7', 'days studied'], [wk.length ? fmtMin(Math.round(wm / wk.length)) : '–', 'average session']];
  const ins = [];
  if (!S.entries.length) ins.push('Insights appear once you have logged a few sessions.');
  else {
    const per = {}; wk.forEach(e => per[e.subject] = (per[e.subject] || 0) + e.minutes);
    const ps = Object.entries(per).sort((a, b) => b[1] - a[1]);
    if (ps.length) {
      ins.push('Most time this week: <b>' + esc(ps[0][0]) + '</b> (' + fmtMin(ps[0][1]) + ').');
      const share = Math.round(ps[0][1] / wm * 100);
      if (subjects().length >= 2 && share > 60) ins.push('<b>' + esc(ps[0][0]) + '</b> took ' + share + '% of your study time. Move some of it to your other subjects.');
    } else ins.push('No sessions in the last 7 days. A short block today restarts the week.');
    const wt = $('statWeak').textContent;
    if (wt !== '–') ins.push('Weakest subject: <b>' + esc(wt) + '</b>. Give it a revision slot.');
    if (S.entries.length >= 5) {
      const tot = [0, 0, 0, 0, 0, 0, 0], names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      S.entries.forEach(e => { const [y, m, d] = e.date.split('-').map(Number); tot[new Date(y, m - 1, d).getDay()] += e.minutes; });
      const b = tot.indexOf(Math.max(...tot)); ins.push('Your most productive weekday is <b>' + names[b] + '</b> (' + fmtMin(tot[b]) + ' in total).');
    }
    const byDay = {}; wk.forEach(e => byDay[e.date] = (byDay[e.date] || 0) + e.minutes);
    const big = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
    if (big && big[1] >= 360) ins.push('You studied ' + fmtMin(big[1]) + ' on ' + big[0] + '. Plan a break after long days.');
    const st = Number($('statStreak').textContent); if (st >= 2) ins.push('You are on a <b>' + st + '-day streak</b>.');
  }
  return { tiles, ins };
}
function renderCoach() {
  const subs = coachSubjects(), rem = reminders(subs), pl = todayPlan(subs);
  const remHtml = list => list.length ? list.map(x => '<div class="alert"><b>' + esc(x.s) + '</b>: ' + esc(x.reasons.join('; ')) + '.</div>').join('') : '<div class="alert info">No revision due right now.</div>';
  // card on the planner page
  $('cdToday').innerHTML = '<p style="margin:0">' + esc(pl.head) + '</p>' + (pl.rows.length ? '<p class="note">Suggested: ' + pl.rows.map(r => '<b>' + esc(r.s) + '</b> ' + fmtMin(r.m)).join(' · ') + '</p>' : '');
  $('cdRev').innerHTML = remHtml(rem.slice(0, 3)) + (rem.length > 3 ? '<p class="note">+ ' + (rem.length - 3) + ' more in the coach.</p>' : '');
  // coach page
  $('cpHead').textContent = pl.head;
  $('cpPlan').innerHTML = pl.rows.length
    ? pl.rows.map(r => '<div class="entry"><div><b>' + esc(r.s) + '</b><small>' + esc(r.why) + '</small></div><div class="btns"><span class="mins">' + fmtMin(r.m) + '</span><button class="sm" type="button" data-plan="' + esc(r.s) + '" data-min="' + r.m + '">Start focus</button></div></div>').join('')
    : '<p class="empty">' + (subs.length ? 'Nothing more to plan for today.' : 'No subjects yet. Add the subjects you study on the <a href="#planner">Planner page</a> and the coach will build your plan.') + '</p>';
  $('cpRev').innerHTML = remHtml(rem);
  $('cpExam').innerHTML = examPlanHtml(subs);
  const w = weeklyView();
  $('cpStats').innerHTML = w.tiles.map(t => '<div class="stat"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>').join('');
  $('cpIns').innerHTML = w.ins.map(t => '<li>' + t + '</li>').join('');
  renderAch();
}
function startPlan(sub, min) {
  location.hash = '#focus';
  if (tm.iv) return;                                  // do not disturb a running timer
  $('tFocusLen').value = Math.min(180, min); $('tFocusLen').dispatchEvent(new Event('change'));
  if (tm.mode !== 'focus') tSet('focus');
  $('tSubj').value = sub; $('tSubj').dataset.last = sub;
}
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-plan]'); if (b) startPlan(b.dataset.plan, Number(b.dataset.min)); });
