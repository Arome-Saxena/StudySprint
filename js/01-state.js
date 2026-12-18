// js/01-state.js: App state, saved data, small helpers (dates, escaping, formatting)
const KEY = 'studysprint.v1';
let S = { entries: [], goal: 10, custom: [], ach: {}, subj2: true };
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d && Array.isArray(d.entries)) {
    S = { entries: d.entries, goal: Number(d.goal) || 10, custom: Array.isArray(d.custom) ? d.custom : [], ach: d.ach && typeof d.ach === 'object' ? d.ach : {}, subj2: true };
    if (!d.subj2) {   // one-time upgrade: subjects already used in saved sessions become part of "My subjects"
      const seen = new Set(S.custom.map(x => String(x).toLowerCase()));
      S.entries.forEach(e => { const k = String(e.subject).toLowerCase(); if (!seen.has(k)) { seen.add(k); S.custom.push(e.subject); } });
    }
  }
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const ago = s => dayNum(today()) - dayNum(s);          // days between a date and today
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hrs = m => { const h = Math.round(m / 6) / 10; return h + (h === 1 ? ' hour' : ' hours'); };
const fmtMin = m => m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60 ? (m % 60) + 'm' : '') : m + 'm';
function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number), t = new Date(y, m - 1, d);
  return y >= 2000 && t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;
}
const thisWeek = () => S.entries.filter(e => { const a = ago(e.date); return a >= 0 && a <= 6; });
const subjects = () => {
  const map = {};
  S.entries.forEach(e => { map[e.subject.toLowerCase()] = map[e.subject.toLowerCase()] || e.subject; });
  return Object.values(map).sort((a, b) => a.localeCompare(b));
};

let editId = null;
