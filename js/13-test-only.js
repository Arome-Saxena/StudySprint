// js/13-test-only.js: TEST ONLY: Clear all data button. Delete this file for the final version.
/* TEST-ONLY START: "Clear all data" button. Remove before the final version. */
(function () {
  const b = $('testClear'); let t = 0;
  const disarm = () => { clearTimeout(t); t = 0; b.textContent = 'Clear all data'; b.classList.remove('armed'); };
  b.addEventListener('click', () => {
    if (!t) { b.textContent = 'Click again to confirm'; b.classList.add('armed'); t = setTimeout(disarm, 4000); return; }   // two clicks needed
    disarm();
    S = { entries: [], goal: 10, custom: [], ach: {} }; X = [];
    try { localStorage.removeItem(KEY); localStorage.removeItem('studysprint.exams'); } catch (e) {}
    resetForm();
    $('fSubject').value = ''; $('fFrom').value = ''; $('fTo').value = '';
    $('goalErr').textContent = ''; $('examForm').reset(); $('exErr').textContent = '';
    tStop(); tm.logged = true; TM.focus = 25; $('tFocusLen').value = 25; $('tSubj').value = ''; $('tConf').value = '3'; tSet('focus');
    render(); renderExams();
    b.textContent = 'Data cleared'; setTimeout(() => { if (!t) b.textContent = 'Clear all data'; }, 1500);
  });
})();
/* TEST-ONLY END */
