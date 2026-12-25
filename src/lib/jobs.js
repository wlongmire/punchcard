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
    if (raw !== null) { const v = JSON.parse(raw); if (Array.isArray(v)) return v; }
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
