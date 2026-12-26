// The job list is saved data (localStorage 'punchcard.jobs', synced through /api/state).
// Every screen derives its colour tables, names and weekly hours from it.
const KEY = 'punchcard.jobs';
const GREY = ['#8A8A94', '#F4F4F6', '#55555F'];

// Sample jobs, used by Test data until someone edits the list.
export const SAMPLE = [
  { k: 'KV', name: 'Kensington Voice newsletter', hours: 8, hue: 358, c: ['#E5484D', '#FDECEC', '#B42318'], m: '#F5B5B7' },
  { k: 'AGVR', name: 'Association of Gun Violence Reporters', hours: 10, hue: 173, c: ['#12A594', '#E6F6F4', '#0B6E63'], m: '#9BDDD3' },
  { k: 'PCGVR', name: 'Philadelphia Center for Gun Violence Reporting', hours: 5, hue: 209, c: ['#3E8FE0', '#E8F2FC', '#1D5FA8'], m: '#ABCDF2' },
  { k: 'SWOW', name: 'Solutions Journalism Network', hours: 2, hue: 230, c: ['#3451D1', '#EBEEFB', '#263CA6'], m: '#B3BEF0' },
  { k: 'Float', name: 'Freelance', hours: 0, hue: 23, c: ['#F76B15', '#FEF0E6', '#B54708'], m: '#FBC49E', tasks: ['WITF', '2Puntos', 'Writing', 'Job search', 'Art'] }
];

// colours from a hue: accent, pale tint, ink (and a mid tone)
export const hex = (h, sat, l) => '#' + [0, 8, 4].map((n) => { const k = (n + h / 30) % 12, a = sat / 100 * Math.min(l / 100, 1 - l / 100); return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('').toUpperCase();
export const shades = (h) => ({ c: [hex(h, 68, 50), hex(h, 80, 95), hex(h, 70, 30)], m: hex(h, 75, 80) });

export function loadJobs(empty) {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (raw !== null) { const v = JSON.parse(raw); if (Array.isArray(v)) return v.map((j) => (j && typeof j.hours === 'number' ? Object.assign({}, j, { hours: r1(j.hours) }) : j)); }
  } catch (e) { /* fall through */ }
  return empty ? [] : SAMPLE.map((j) => Object.assign({}, j));
}

export function saveJobs(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* private mode */ }
}

// A fallback so a job that was deleted never crashes a screen that still mentions it.
const withFallback = (obj, fb) => new Proxy(obj, { get: (t, k) => (typeof k === 'string' && !(k in t) ? fb : t[k]) });

export function tables(list) {
  const JOBS = [], NAME = {}, INK = {}, COL = {}, MID = {}, TINT = {}, C = {}, M = {}, TGT = {}, TASKS = {}, HUE = {};
  list.forEach((j) => {
    const sh = j.c ? { c: j.c, m: j.m || shades(j.hue || 275).m } : shades(j.hue === undefined ? 275 : j.hue);
    JOBS.push(j.k); NAME[j.k] = j.name || j.k; HUE[j.k] = j.hue === undefined ? 275 : j.hue;
    C[j.k] = sh.c; M[j.k] = sh.m; COL[j.k] = sh.c[0]; TINT[j.k] = sh.c[1]; INK[j.k] = sh.c[2]; MID[j.k] = sh.m;
    TGT[j.k] = Number(j.hours) || 0; if (j.tasks && j.tasks.length) TASKS[j.k] = j.tasks.slice();
  });
  // not jobs: a day off / rest block
  C.OFF = ['#8A8A94', '#F4F4F6', '#55555F']; M.OFF = '#D4D4DC';
  INK.Rest = '#6F6E77'; COL.Rest = '#8A8A94'; MID.Rest = '#D4D4DC'; TINT.Rest = '#F4F4F6';
  const fbC = GREY, fbM = '#D4D4DC';
  return {
    list, JOBS, NAME: withFallback(NAME, ''), HUE, TGT: withFallback(TGT, 0), TASKS,
    INK: withFallback(INK, '#6F6E77'), COL: withFallback(COL, '#8A8A94'), MID: withFallback(MID, fbM), TINT: withFallback(TINT, '#F4F4F6'),
    C: withFallback(C, fbC), M: withFallback(M, fbM),
    has: (k) => JOBS.indexOf(k) >= 0, first: JOBS[0] || '',
    // <option> rows for a job picker
    opts: (sel, extra) => (extra || []).concat(JOBS.map((k) => ({ k, on: k === sel, t: k + ' \u00b7 ' + (NAME[k] || k) })))
  };
}

// The clock. Sammy's data runs on the real time; Test data stays on its frozen sample Tuesday.
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONGMON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// Fast time (Test data only): the clock runs 5x, so five minutes pass for every real minute
export const SPEED = 5;
const fastOf = () => { try { if (localStorage.getItem('punchcard.mode') === 'test') { const f = JSON.parse(localStorage.getItem('punchcard.fast') || 'null'); if (f && f.t0) return f; } } catch (e) { /* none */ } return null; };
export const fastOn = () => !!fastOf();
export const simNow = () => { const f = fastOf(); return f ? f.s0 + SPEED * (Date.now() - f.t0) : Date.now(); };
export const r1 = (n) => Math.round(n * 10) / 10;

export function clock(real) {
  if (!real) {
    return { real: false, now: 742, td: 1, mon: 'sample', dates: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ m: 'Dec', d: 14 + i })), long: 'Tuesday, December 15', short: 'Tuesday, Dec 15', time: '12:22pm', range: 'Dec 14 \u2013 20' };
  }
  const t = new Date(simNow()), td = (t.getDay() + 6) % 7;
  const monday = new Date(t.getFullYear(), t.getMonth(), t.getDate() - td);
  const dates = [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i); return { m: MON[x.getMonth()], d: x.getDate() }; });
  const h = t.getHours(), m = t.getMinutes();
  const sat = dates[6], first = dates[0];
  const pad = (n) => String(n).padStart(2, '0');
  return {
    real: true, now: Math.max(421, h * 60 + m), td, dates,
    mon: monday.getFullYear() + '-' + pad(monday.getMonth() + 1) + '-' + pad(monday.getDate()),
    long: DOW[t.getDay()] + ', ' + LONGMON[t.getMonth()] + ' ' + t.getDate(),
    short: DOW[t.getDay()] + ', ' + MON[t.getMonth()] + ' ' + t.getDate(),
    time: (h % 12 || 12) + ':' + pad(m) + (h < 12 ? 'am' : 'pm'),
    range: first.m + ' ' + first.d + ' \u2013 ' + (sat.m === first.m ? '' : sat.m + ' ') + sat.d
  };
}

// This week, Now and Phone open once jobs and blocks exist and the Plan setup tour is over or skipped.
// Standing meetings and specific dates are optional: the tour marks them passed.
export const setupOpen = (st, empty) => ['jobs', 'blocks', 'meet', 'dates'].every((k) => st[k]) && (!empty || !!st.tour || !!st.week);

// The week `off` weeks from the one that starts on Monday `mon` ('YYYY-MM-DD'): its Monday, its seven dates and a range label.
export function weekOf(mon, off) {
  const a = String(mon).split('-').map(Number);
  const dates = [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = new Date(a[0], a[1] - 1, a[2] + 7 * off + i); return { m: MON[x.getMonth()], d: x.getDate(), y: x.getFullYear(), mo: x.getMonth() }; });
  const f = dates[0], l = dates[6], pad = (n) => String(n).padStart(2, '0');
  return { dates, mon: f.y + '-' + pad(f.mo + 1) + '-' + pad(f.d), range: f.m + ' ' + f.d + ' \u2013 ' + (l.m === f.m ? '' : l.m + ' ') + l.d };
}

// Sammy's typical week as the Plan saved it: the work blocks, with her moves, renames and deletions applied.
// g is the shared plan group ({ added, del, meta, pos }); the sample fixtures stay with each screen's Test data.
export function typicalWeek(g) {
  const S = g || {}, meta = S.meta || {}, del = S.del || {}, pos = S.pos || {}, out = [];
  (S.added || []).forEach((w) => {
    if (!w || w.kind === 'log') return;
    const m = meta[w.id] || {}, job = m.job || w.job, p = pos[w.id] || {};
    if (del[w.id] || del['job:' + job]) return;
    out.push({ id: w.id, job, d: p.d !== undefined ? p.d : w.d, s: p.s !== undefined ? p.s : w.s, e: p.e !== undefined ? p.e : w.e, title: m.title !== undefined ? m.title : (w.title || ''), task: m.task !== undefined ? m.task : (w.task || '') });
  });
  return out;
}
