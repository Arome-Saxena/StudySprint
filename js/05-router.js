// js/05-router.js: Page switching (Planner, Exams, Focus, Coach)
/* ---------- Pages ---------- */
const PAGES = {
  planner: ['Your study week', 'Log each session and see where this week\'s hours went, subject by subject.'],
  exams: ['Exam countdown', 'Add your exam dates to see the days left. The coach raises your daily target as an exam gets closer.'],
  focus: ['Focus timer', 'Pick a subject and start the timer. Finished time goes straight into your planner.'],
  coach: ['Study coach', 'What to study today, what to revise, and how your week is going, based on what you have logged.']
};
function route() {
  let k = (location.hash || '#planner').slice(1); if (!PAGES[k]) k = 'planner';
  document.querySelectorAll('main.page').forEach(m => { m.hidden = m.id !== 'page-' + k; });
  document.querySelectorAll('nav .links a').forEach(a => { if (a.getAttribute('href') === '#' + k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.querySelector('header h1').textContent = PAGES[k][0];
  document.querySelector('header p').textContent = PAGES[k][1];
  if (k === 'exams') renderExams();
  renderCoach();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
