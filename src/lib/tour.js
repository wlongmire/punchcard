// Guided setup for Sammy: one popup per stage of the setup checklist, each with a
// pointer at the control to press. Desktop only, and only on the Plan screen.
// Progress follows the saved setup flags (punchcard.setup), so each popup hands over
// to the next as the step completes by itself.

const SETUP = 'punchcard.setup';
const TOUR = 'punchcard.tour';
const NAV = ['welcome', 'jobs', 'blocks', 'meet', 'dates', 'week'];
const ORDER = ['jobs', 'blocks', 'meet', 'dates', 'week'];

const pl = (t) => () => [...document.querySelectorAll('button.pl-btn')].find((b) => b.textContent.indexOf(t) >= 0);

const STEPS = {
  welcome: {
    title: 'Welcome to Punchcard, Sammy! :)',
    body: 'This is your personal freelance planning system. It keeps your jobs, your typical week and your hours in one place, across your desktop and your phone.</p><p style="margin-top:10px">Setup takes five short steps, and I\u2019ll point at exactly where to press. Everything saves as you go.',
    foot: 'brought to you by Boyfriend Industries.',
    photo: '/welcome.jpg',
    cta: 'Start setup'
  },
  jobs: {
    n: 1,
    title: 'Add your jobs',
    body: 'Press Add job for each thing you get paid to do: a name, a color you\u2019ll spot at a glance, and the hours you\u2019re aiming for each week.</p><p style="margin-top:10px">Juggling several? How \u201cnon-stop\u201d of you...</p><p style="margin-top:10px">Add them all, including what should and should not have target weekly hours.</p><p style="margin-top:10px">Not sure of the hours? Take a guess; you can edit it later.',
    pick: ['aside[aria-label="Jobs"] button:not(.pl-x):not(.pl-rail)', 'button.pl-rail[aria-label="Show jobs"]', pl('Jobs')],
    note: 'Press Add job'
  },
  blocks: {
    n: 2,
    title: 'Now let\u2019s set up your ideal work week!',
    body: 'Press Add block, choose a type, drag on the grid, and choose the job it\u2019s associated with. You can drag, delete and extend all you want.</p><p style="margin-top:10px">Notice: a full week is 168 hours, or 10,080 minutes, so keep it less than 525,600. Aim for the usual rhythm; the one-offs come next. ;)',
    pick: ['section[aria-label="Typical week"] button[aria-pressed]'],
    note: 'Press Add block'
  },
  meet: {
    n: 3,
    title: 'Add standing meetings (optional)',
    body: 'Anything that happens every week at the same time, like a standing call or a weekly check-in. Open Meetings & dates and add each one. Punchcard plans around them. Call it TRADITION!!!</p><p style="margin-top:10px">Don\u2019t have any? No problem, skip ahead.',
    pick: ['button[aria-label="Add standing meeting"]', 'button.pl-rail[aria-label="Show meetings and dates"]', pl('Meetings')],
    note: 'Add a standing meeting'
  },
  dates: {
    n: 4,
    title: 'Add specific dates (optional)',
    body: 'Deadlines, a one-off shift, a doctor\u2019s visit: anything that lands on one particular date. Add them here, or skip ahead if there\u2019s nothing yet.',
    pick: ['button[aria-label="Add dated event"]', 'button.pl-rail[aria-label="Show meetings and dates"]', pl('Meetings')],
    note: 'Add a specific date'
  },
  week: {
    n: 5,
    title: 'Setup is done. Next up: This week',
    body: 'This week and Now are open, and so is the phone version. Open Punchcard on your iPhone and it takes you straight to it.</p><p style="margin-top:10px">Click This week to see your plan laid out day by day, and I\u2019ll meet you there.',
    pick: ['nav a[href="/this-week"]', 'nav a[href="/now"]', 'button[aria-label="Settings"]'],
    note: 'Open This week',
    cta: 'Got it'
  }
};


// ---- Walkthroughs for This week, Now and Trends ----------------------------
const sel = (q) => () => document.querySelector(q);
const txt = (q, re) => () => [...document.querySelectorAll(q)].filter((e) => re.test(e.textContent.trim())).pop();
const up = (fn, n) => () => { let e = fn(); for (let i = 0; e && i < (n || 1); i++) e = e.parentElement; return e; };
const climb = (fn, w, h) => () => { let e = fn(); while (e && e.parentElement) { const r = e.getBoundingClientRect(); if (r.width >= w && r.height >= h) return e; e = e.parentElement; } return null; };
// the box around an element's own text, for labels that stretch wider than their words
const textBox = (e) => { if (!e) return null; const r = document.createRange(); r.selectNodeContents(e); return { union: true, matches: () => false, getBoundingClientRect: () => r.getBoundingClientRect() }; };
const nav = (href) => 'nav a[href="' + href + '"]';
const gear = 'button[aria-label="Settings"]';
const P2 = '</p><p style="margin-top:10px">';

const PAGES = {
  '/this-week': {
    key: 'tw',
    steps: [
      { title: 'This week, day by day', body: 'This is where you see how the week is going: what you planned, and what you actually did. Let\u2019s look at each piece.', cta: 'Show me' },
      { title: 'Move between weeks', body: 'Use the arrows to look back at earlier weeks, or ahead at the next one. The summary beside them is your running total: hours logged so far against your combined weekly target.', pick: [() => [document.querySelector('button[aria-label="Previous week"]'), document.querySelector('button[aria-label="Next week"]'), textBox(txt('section[aria-label="This week"] *', /^(Dec|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov)\b/)())].filter(Boolean)] },
      { title: 'Forgot to hit start?', body: 'Log time adds a block after the fact. Choose the job, the day and the hours, and it lands on the grid like it was tracked live.', pick: [txt('section[aria-label="This week"] button', /^\+?\s*Log time$/)] },
      { title: 'Seven days, one grid', body: 'Each column is a day, and today is underlined. Solid blocks are time you logged. The faded, dashed blocks are what you planned, so you can see what\u2019s done and what\u2019s still coming.' + P2 + 'Click a logged block to edit its job, times or notes.', pick: [climb(txt('section[aria-label="This week"] *', /^Mon \d/), 700, 350)] },
      { title: 'Daily totals', body: 'The bottom row adds up each day: hours logged so far, and whether you\u2019re ahead of or behind the plan.', pick: [() => { const c = [...document.querySelectorAll('section[aria-label="This week"] *')].filter((e) => /^([\d.]+h\s*(logged|so far)|\S\s*ahead|\S\s*behind)$/.test(e.textContent.trim()) && e.getBoundingClientRect().width < 200 && e.getBoundingClientRect().height < 80); if (!c.length) return null; const top = Math.max(...c.map((e) => e.getBoundingClientRect().top)); return c.filter((e) => Math.abs(e.getBoundingClientRect().top - top) < 30).map((e) => { const p = e.parentElement, r = p && p.getBoundingClientRect(); return r && r.width < 260 && r.height < 90 ? p : e; }); }] },
      { title: 'Jobs and their targets', body: 'Each job shows how far along it is this week. The small bar fills as you log hours, the pill says how far ahead (+) or behind (\u2212) you are, and \u201cto go\u201d is what\u2019s left. Jobs without a target just count hours.', pick: [sel('div[aria-label="Jobs this week"]')] },
      { title: 'Start from here, too', body: 'The Now box starts whatever\u2019s planned next, and the arrow beside it starts something else. The full controls live on the Now page.', pick: [sel('section[aria-label="Now"]')] },
      { title: 'Wrapping up', body: 'When you\u2019re done for the day, End the workday closes whatever\u2019s running and parks the day. Pressed it too early? You can restart.', pick: [sel('button.wdb')] },
      { title: 'Next stop: Now', body: 'Now is your live view for the day: the timer, today\u2019s plan and your targets. I\u2019ll walk you through it when you get there.</p><p style="margin-top:10px">The phone version opens at the same time as This week and Now, so you can try it on your iPhone any time.', pick: [nav('/now'), gear], note: 'Open Now', cta: 'Got it' }
    ]
  },
  '/now': {
    key: 'now',
    steps: [
      { title: 'Now: your control panel', body: 'Everything for the working day is here: what you\u2019re on, how long you\u2019ve been on it, and what\u2019s left to do. A quick look at each piece.', cta: 'Show me' },
      { title: 'What you\u2019re on', body: 'The big card shows the job you\u2019re working on. When nothing is running it shows what\u2019s up next: the job furthest behind its plan. Beside it, how much you\u2019ve logged against what was planned, and what\u2019s still to go.', pick: [sel('section[aria-label="Current task"]')] },
      { title: 'Start, pause, switch', body: 'The big button starts the suggested job, or pauses and resumes the one that\u2019s running. The arrow beside it starts something else instead. Starting a new job closes the old block, so the clock never counts twice.', pick: [up(sel('select[aria-label="Choose what to start"]'), 2), up(sel('select[aria-label="Choose what to start"]'), 1)] },
      { title: 'Today at a glance', body: 'The left column is your plan for the day. The right column is what you\u2019ve actually logged, and the dark line marks the time right now. The arrows move to other days.', pick: [sel('section[aria-label="Day timeline"]')] },
      { title: 'Log time by hand', body: 'Worked without the timer? Log time adds a block after the fact. You can also click any logged block to change its job, times or notes.', pick: [txt('section[aria-label="Day timeline"] button', /^\+?\s*Log time$/)] },
      { title: 'Targets', body: 'The top bar is today\u2019s total against the plan; below it, each job\u2019s share. Click any job to switch to it. Click the one that\u2019s running to end its block. Jobs with no plan today sit under \u201cOther jobs\u201d.', pick: [sel('section[aria-label="Targets"]')] },
      { title: 'Calling it a day', body: 'End the workday closes out whatever\u2019s running and wraps up. One day more, then it\u2019s tomorrow\u2019s turn.', pick: [sel('button.wdb')] },
      { title: 'Next stop: Trends', body: 'Once you\u2019ve been through one full week, tick \u201cGo through one week\u201d in Settings to open Trends. It\u2019s where the week adds up.', pick: [nav('/trends'), gear], note: 'Trends', cta: 'Got it' }
    ]
  },
  '/trends': {
    key: 'tr',
    steps: [
      { title: 'Trends', body: 'How do you measure a week? Mostly in hours. Here\u2019s where they add up, job by job and day by day, against the targets you set.', cta: 'Show me' },
      { title: 'Pick a week', body: 'Use the arrows to move between weeks, and \u201cThis week\u201d to jump back to now.', pick: [up(sel('button[aria-label="Earlier"]'))] },
      { title: 'Take it with you', body: 'Export turns the week into plain text you can copy into an invoice, an email or your own notes.', pick: [txt('main button', /^Export$/)] },
      { title: 'One row per job', body: 'Each row is a job. Click its badge to open a breakdown of what went into the hours.', pick: [sel('button[aria-label*="breakdown"]')] },
      { title: 'Hours per day', body: 'Each cell is the time logged on that job that day. Faded zeros are days with nothing logged.', pick: [sel('button[aria-label^="KV "]'), txt('main button', /^\d+(\.\d)?h$/)] },
      { title: 'The weekly verdict', body: 'The last column sets the week against the job\u2019s target. Anything you were over or short last week carries into this one, so nothing is lost between weeks.', pick: [sel('button[aria-label*=" total "]')] },
      { title: 'Day totals', body: 'The bottom row adds up every job for each day and compares it with what you planned. The last cell totals the jobs that have targets.', pick: [() => [...document.querySelectorAll('button[aria-label="All jobs"], button[aria-label*=" all jobs "]')]] },
      { title: 'Target Check', body: 'This panel ranks each job against its weekly target. The bar shows how far over or under you are, and the summary at the top counts the jobs that are short, over or on target.', pick: [sel('section[aria-label="Target Check"]')] },
      { title: 'That\u2019s the tour', body: 'You\u2019ve seen every screen now. Settings has a \u201cShow me around\u201d button whenever you want to see any of this again.', pick: [gear], cta: 'Done' }
    ]
  }
};
PAGES['/phone'] = {
  key: 'ph',
  steps: [
    { title: 'Punchcard in your pocket', body: 'This is the phone version of Now. It opens up the moment This week and Now do. It\u2019s built for quick taps between jobs, and it stays in step with your desktop. A short look around.', cta: 'Show me' },
    { title: 'Pick a day', body: 'Tap any day to see its plan and what you logged. Today has a dot.', pick: ['[role=group][aria-label=Day]'] },
    { title: 'Your day, hour by hour', body: 'Planned blocks are faded. Time you\u2019ve logged is solid. The dark line is right now. Tap a logged block to edit it, or drag its edges to change the times.', pick: ['main[aria-label="Day timeline"]'] },
    { title: 'What\u2019s next', body: 'This card shows what\u2019s running, or what to do next: the job furthest behind its plan. Press the big button to start it. Starting something new closes the old block for you.', pick: ['[aria-label="Current block"]'] },
    { title: 'Switch jobs', body: 'Swipe this row sideways and tap a job to start it. Tap the one that\u2019s running to end its block.', pick: ['[aria-label="Start or switch job"]', '[aria-label="Current block"]'] },
    { title: 'The week at a glance', body: 'Tap here, or drag the handle up, to open your jobs and the week summary: hours logged against each target.', pick: ['button[aria-label="Open jobs and the week summary"]'] },
    { title: 'Settings and replay', body: 'Settings has your data options, and \u201cShow me around\u201d if you want to see this again. That\u2019s it. Go get \u2019em, Sammy.', pick: ['button[aria-label=Settings]'], cta: 'Done' }
  ]
};
const PSTEPS = {};
Object.keys(PAGES).forEach((path) => {
  const P = PAGES[path];
  P.steps.forEach((st, i) => { PSTEPS[P.key + ':' + i] = Object.assign({ page: P, i, of: P.steps.length }, st); });
});
const stepOf = (key) => STEPS[key] || PSTEPS[key];


const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

const visible = (el) => {
  if (!el) return false;
  if (el.union) return true;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  if (r.right <= 0 || r.left >= innerWidth || r.bottom <= 0 || r.top >= innerHeight) return false;
  const s = getComputedStyle(el);
  return s.visibility !== 'hidden' && s.display !== 'none';
};

const markSetup = (keys) => {
  const st = readJSON(SETUP);
  let changed = false;
  keys.forEach((k) => { if (!st[k]) { st[k] = true; changed = true; } });
  if (changed) { writeJSON(SETUP, st); window.dispatchEvent(new Event('punchcard:ls')); }
};

function start() {
  const PATH = location.pathname.replace(/\/$/, '');
  if (PATH !== '' && !PAGES[PATH]) return;
  if (window.__pcTour) return;
  window.__pcTour = true;

  const css = document.createElement('style');
  css.textContent = [
    '#pc-tour{position:fixed;inset:0;z-index:200;pointer-events:none;font-family:Inter,system-ui,sans-serif}',
    '#pc-tour .ring{position:fixed;border-radius:12px;box-shadow:0 0 0 3px #F5A524,0 0 0 8px rgba(245,165,36,.28);animation:pcpulse 1.6s ease-in-out infinite;transition:left .25s,top .25s,width .25s,height .25s;pointer-events:none}',
    '@keyframes pcpulse{0%,100%{box-shadow:0 0 0 3px #F5A524,0 0 0 6px rgba(245,165,36,.35)}50%{box-shadow:0 0 0 3px #F5A524,0 0 0 14px rgba(245,165,36,0)}}',
    '#pc-tour .card{position:fixed;width:440px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:0;overflow:visible;border-radius:18px;background:#fff;color:#111114;border:1px solid #D4D4DC;box-shadow:0 24px 64px rgba(17,17,20,.34);pointer-events:auto;transition:left .25s,top .25s,opacity .2s;line-height:1.45}',
    '#pc-tour .card.center{transform:translate(-50%,-50%)}',
    '#pc-tour .arrow{position:absolute;width:16px;height:16px;background:#fff;border:1px solid #D4D4DC;transform:rotate(45deg);border-radius:3px}',
    '#pc-tour .hd{display:flex;align-items:center;gap:10px;padding:14px 22px;border-radius:17px 17px 0 0;background:linear-gradient(120deg,#111114 0%,#2A1B4D 55%,#7A2E8E 100%);color:#fff;font-weight:700;font-size:15px;letter-spacing:-.01em}',
    '#pc-tour .hd .st{margin-left:auto;font-size:11px;font-weight:700;letter-spacing:.08em;color:#FFD08A}',
    '#pc-tour .bd{padding:20px 22px 16px}',
    '#pc-tour .card.wide{width:680px}',
    '#pc-tour .bd.two{display:flex;gap:22px;align-items:stretch}',
    '#pc-tour .bd.two .tx{display:flex;flex-direction:column}',
    '#pc-tour .bd.two .tx .row{margin-top:auto;padding-top:14px}',
    '#pc-tour .bd.two .lc{flex:0 0 230px;width:230px;display:flex;flex-direction:column}',
    '#pc-tour .bd.two .ph{width:230px;height:auto;flex:none;display:block;border-radius:12px}',
    '#pc-tour .bd.two .lc p{text-align:center}',
    '#pc-tour .bd.two .tx{flex:1;min-width:0}',
    '#pc-tour .dots{display:flex;gap:6px;margin-bottom:14px}',
    '#pc-tour .dots i{flex:1;height:5px;border-radius:3px;background:#E8E3F0}',
    '#pc-tour .dots i.on{background:linear-gradient(90deg,#F5A524,#E8590C)}',
    '#pc-tour .dots i.done{background:#2F9E5B}',
    '#pc-tour h3{margin:0 0 8px;font-size:22px;letter-spacing:-.01em;font-weight:700}',
    '#pc-tour p{margin:0;font-size:15px;color:#33333B}',
    '#pc-tour .note{display:inline-flex;align-items:center;gap:6px;margin-top:12px;padding:6px 12px;border-radius:999px;background:#FFF1DB;font-size:13px;font-weight:700;color:#B54708}',
    '#pc-tour .row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px}',
    '#pc-tour button{font:inherit;cursor:pointer}',
    '#pc-tour .skip{background:none;border:0;color:#6B6B76;font-size:13px;padding:6px 2px}',
    '#pc-tour .skip:hover{color:#111114}',
    '#pc-tour .back,#pc-tour .fwd{height:40px;padding:0 14px;border-radius:11px;border:1px solid #D4D4DC;background:#fff;color:#111114;font-weight:600;font-size:14px}',
    '#pc-tour .back{height:34px;padding:0 12px;font-size:13px}',
    '#pc-tour .back:hover,#pc-tour .fwd:hover{background:#F4F1FA}',
    '#pc-tour .go{height:40px;padding:0 20px;border-radius:11px;border:0;background:linear-gradient(120deg,#E8590C,#C2255C);color:#fff;font-weight:700;font-size:14px;box-shadow:0 4px 12px rgba(194,37,92,.3)}',
    '@media (prefers-reduced-motion:reduce){#pc-tour .ring{animation:none}#pc-tour .card,#pc-tour .ring{transition:none}}'
  ].join('\n');
  document.head.appendChild(css);

  const root = document.createElement('div');
  root.id = 'pc-tour';
  root.setAttribute('aria-live', 'polite');
  document.body.appendChild(root);

  let shownKey = '';
  let lastDone = '';
  let lastKey = '';
  let emptyAt = 0;

  const state = () => readJSON(TOUR);
  const setup = () => readJSON(SETUP);
  const allDone = (st) => ORDER.every((k) => st[k]);
  const current = (st) => ORDER.find((k) => !st[k]) || '';

  const clear = () => { root.innerHTML = ''; shownKey = ''; };

  const choose = () => {
    if (innerWidth <= 700 && PATH !== '/phone') return null;
    if (PATH === '/phone' && document.querySelector('[aria-label="Locked"]')) return null;
    let t = state();
    // Setup flags that were there and are now gone mean the data was wiped (here or on another device): start the tour over.
    const seen = setup();
    const any = ORDER.some((k) => seen[k]) || !!seen.tour;
    if (any && !t.hadData) { t = Object.assign({}, t, { hadData: true }); writeJSON(TOUR, t); }
    else if (!any && (t.hadData || t.off)) {
      // wait a moment: after a reload the saved setup can take a second to arrive from the server
      if (!emptyAt) emptyAt = Date.now();
      if (Date.now() - emptyAt < 2500) return null;
      t = {}; writeJSON(TOUR, t); lastDone = ''; lastKey = ''; clear();
    } else emptyAt = 0;
    if (t.off) return null;
    if (PATH !== '') {
      const P = PAGES[PATH], pg = t.pg || {};
      if (!P || pg[P.key] === 'done') return null;
      const i = typeof pg[P.key] === 'number' ? Math.min(pg[P.key], P.steps.length - 1) : 0;
      return { key: P.key + ':' + i, page: P, i };
    }
    const st = setup();
    const sg = ORDER.map((k) => (st[k] ? 1 : 0)).join('');
    if (t.view) {
      // a manual step holds until the checklist changes, then the data takes over again
      if (t.vsig === sg && STEPS[t.view] && true) return { key: t.view, manual: true };
      writeJSON(TOUR, Object.assign({}, t, { view: null, vsig: null }));
    }
    if (!t.welcomed) {
      // Someone part-way through setup does not need the welcome.
      if (ORDER.some((k) => st[k])) { writeJSON(TOUR, Object.assign({}, t, { welcomed: true })); return choose(); }
      return { key: 'welcome' };
    }
    if (allDone(st)) return null;
    const k = current(st);
    if (k === 'week' && t.hideWeek) return null;
    return { key: k };
  };

  let dragging = false;
  document.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('section[aria-label="Typical week"]') && !root.contains(e.target)) { dragging = true; clear(); } }, true);
  const endDrag = () => { dragging = false; };
  document.addEventListener('pointerup', endDrag, true);
  document.addEventListener('pointercancel', endDrag, true);
  window.addEventListener('blur', endDrag);
  const blocked = () => dragging ||
    [...document.querySelectorAll('[role="dialog"], [aria-label="Automatic blocks"]')].some((el) => !root.contains(el) && visible(el));

  const findTarget = (step) => {
    for (const sel of step.pick || []) {
      let el = typeof sel === 'function' ? sel() : document.querySelector(sel);
      if (Array.isArray(el)) {
        // several elements: ring the box around all of them
        const rs = el.filter(visible).map((e) => e.getBoundingClientRect());
        if (!rs.length) continue;
        const l = Math.min(...rs.map((r) => r.left)), tp = Math.min(...rs.map((r) => r.top)), rt = Math.max(...rs.map((r) => r.right)), bt = Math.max(...rs.map((r) => r.bottom));
        el = { union: true, matches: () => false, getBoundingClientRect: () => ({ left: l, top: tp, right: rt, bottom: bt, width: rt - l, height: bt - tp }) };
      }
      if (visible(el)) return el;
    }
    return null;
  };

  const doneStrip = (st, key) =>
    ORDER.map((k) => '<i class="' + (st[k] ? 'done' : k === key ? 'on' : '') + '"></i>').join('');

  const build = (key, st, shut) => {
    const step = stepOf(key);
    const logo = '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style="flex:none"><rect width="28" height="28" rx="8" fill="#FFFFFF"></rect><path d="M8 6h9l4 4v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" fill="#111114"></path><circle cx="11.2" cy="13" r="1.8" fill="#FFFFFF"></circle><circle cx="16.8" cy="13" r="1.8" fill="#FFFFFF"></circle><circle cx="11.2" cy="18.6" r="1.8" fill="#FFFFFF"></circle><circle cx="16.8" cy="18.6" r="1.5" fill="none" stroke="#111114" stroke-width="1" stroke-dasharray="1.6 1.4"></circle></svg>';
    const hd = '<div class="hd">' + logo + 'Punchcard' + (step.page ? '<span class="st">' + (step.i + 1) + ' OF ' + step.of + '</span>' : step.n ? '<span class="st">STAGE ' + step.n + ' OF 5</span>' : '') + '</div>';
    const dots = step.page ? '<div class="dots" aria-hidden="true">' + step.page.steps.map((x, k) => '<i class="' + (k < step.i ? 'done' : k === step.i ? 'on' : '') + '"></i>').join('') + '</div>' : step.n ? '<div class="dots" aria-hidden="true">' + doneStrip(st, key) + '</div>' : '';
    const kicker = '';
    const nextLine = lastDone && step.n && !step.page ? '<div style="font-size:12px;font-weight:700;color:#1E7A3C;margin-bottom:8px">\u2713 ' + lastDone + ' done. Nice work.</div>' : '';
    const note = step.note ? '<div class="note">\u2192 ' + (shut ? (key === 'jobs' ? 'Open Jobs first' : 'Open Meetings & dates first') : step.note) + '</div>' : '';
    if (step.page) {
      const last = step.i === step.of - 1;
      const pb = step.i > 0 ? '<button class="back" data-act="back" aria-label="Previous step">\u2039 Back</button>' : '';
      const pn = '<button class="' + (step.cta || last ? 'go' : 'fwd') + '" data-act="next">' + (step.cta || (last ? 'Done' : 'Next \u203a')) + '</button>';
      const prow = '<div class="row"><span style="display:flex;align-items:center;gap:10px">' + pb + '<button class="skip" data-act="skip">Skip this tour</button></span><span style="display:flex;gap:8px">' + pn + '</span></div>';
      const pnote = step.note ? '<div class="note">\u2192 ' + step.note + '</div>' : '';
      root.innerHTML = '<div class="ring" style="display:none"></div><div class="card" role="group" aria-label="Page guide"><div class="arrow" style="display:none"></div>' + hd + '<div class="bd">' + dots + '<h3>' + step.title + '</h3><p>' + step.body + '</p>' + pnote + prow + '</div></div>';
      return;
    }
    const ix = NAV.indexOf(key);
    const hasNext = ix >= 0 && ix < NAV.length - 1;
    const back = ix > 0 ? '<button class="back" data-act="back" aria-label="Previous step">\u2039 Back</button>' : '';
    const required = (key === 'jobs' || key === 'blocks') && !st[key];
    const optional = (key === 'meet' || key === 'dates') && !st[key];
    const fwd = !step.cta && hasNext && !required ? '<button class="fwd" data-act="fwd" aria-label="Next step">' + (optional ? 'Skip for now' : 'Next') + ' \u203a</button>' : '';
    const cta = step.cta ? '<span style="display:flex;gap:8px">' + (false ? '<button class="fwd" data-act="fwd">Next \u203a</button>' : '') + '<button class="go" data-act="next">' + step.cta + '</button></span>' : '<span style="display:flex;gap:8px">' + fwd + '</span>';
    const rowHtml = '<div class="row"><span style="display:flex;align-items:center;gap:10px">' + back + '<button class="skip" data-act="skip">Skip tour</button></span>' + cta + '</div>';
    const foot = step.foot ? '<p style="margin-top:10px;font-size:11.5px;color:#6B6B76">' + step.foot + '</p>' : '';
    const textHtml = dots + nextLine + kicker + '<h3>' + step.title + '</h3><p>' + step.body + '</p>' + (step.photo ? '' : foot) + note;
    const inner = step.photo
      ? '<div class="bd two"><div class="lc"><img class="ph" src="' + step.photo + '" alt="">' + foot + '</div><div class="tx">' + textHtml + rowHtml + '</div></div>'
      : '<div class="bd">' + textHtml + rowHtml + '</div>';
    root.innerHTML =
      '<div class="ring" style="display:none"></div>' +
      '<div class="card' + (step.photo ? ' wide' : '') + '" role="group" aria-label="Setup guide"><div class="arrow" style="display:none"></div>' + hd + inner + '</div>';
  };

  const place = (key) => {
    const step = stepOf(key);
    const card = root.querySelector('.card');
    const ring = root.querySelector('.ring');
    const arrow = root.querySelector('.arrow');
    if (!card) return;
    const el = step.pick ? findTarget(step) : null;
    const vw = innerWidth, vh = innerHeight;
    if (!el) {
      ring.style.display = 'none';
      arrow.style.display = 'none';
      card.classList.add('center');
      card.style.left = vw / 2 + 'px';
      card.style.top = vh / 2 + 'px';
      return;
    }
    card.classList.remove('center');
    const r = el.getBoundingClientRect();
    ring.style.display = 'block';
    ring.style.left = r.left - 4 + 'px';
    ring.style.top = r.top - 4 + 'px';
    ring.style.width = r.width + 8 + 'px';
    ring.style.height = r.height + 8 + 'px';

    const cw = card.offsetWidth, ch = card.offsetHeight, gap = 18, m = 16, mt = 68, mb = 48;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const fits = {
      bottom: r.bottom + gap + ch <= vh - mb,
      top: r.top - gap - ch >= mt,
      left: r.left - gap - cw >= m,
      right: r.right + gap + cw <= vw - m
    };
    // Buttons near the right edge point best from the left; near the top, from below.
    const prefer = cx > vw * 0.6 ? ['left', 'bottom', 'top', 'right'] : cy < vh * 0.3 ? ['bottom', 'right', 'left', 'top'] : ['right', 'bottom', 'left', 'top'];
    const side = prefer.find((s) => fits[s]) || 'bottom';
    let left, top;
    const clampX = (x) => Math.max(m, Math.min(x, vw - cw - m));
    const clampY = (y) => Math.max(mt, Math.min(y, vh - ch - mb));
    if (side === 'bottom') { left = clampX(cx - cw / 2); top = Math.min(r.bottom + gap, vh - ch - mb); }
    else if (side === 'top') { left = clampX(cx - cw / 2); top = Math.max(r.top - gap - ch, mt); }
    else if (side === 'left') { left = r.left - gap - cw; top = clampY(cy - ch / 2); }
    else { left = r.right + gap; top = clampY(cy - ch / 2); }
    card.style.left = left + 'px';
    card.style.top = top + 'px';

    arrow.style.display = 'block';
    arrow.style.left = arrow.style.right = arrow.style.top = arrow.style.bottom = ''; arrow.style.background = ''; arrow.style.borderColor = '';
    if (side === 'bottom' || side === 'top') {
      const ax = Math.max(18, Math.min(cx - left - 8, cw - 34));
      arrow.style.left = ax + 'px';
      if (side === 'bottom') { arrow.style.top = '-7px'; arrow.style.background = '#111114'; arrow.style.borderColor = '#111114'; } else arrow.style.bottom = '-7px';
    } else {
      const ay = Math.max(18, Math.min(cy - top - 8, ch - 34));
      arrow.style.top = ay + 'px';
      if (side === 'left') arrow.style.right = '-7px'; else arrow.style.left = '-7px';
    }
  };

  // ---- Animated intro: plays once, before the very first welcome ----
  let introOn = false;
  const playIntro = () => {
    try { playIntro0(); } catch (e) { introOn = false; const x = document.getElementById('pc-intro'); if (x) x.remove(); }
  };
  const playIntro0 = () => {
    introOn = true;
    writeJSON(TOUR, Object.assign({}, state(), { introSeen: true }));
    const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const st = document.createElement('style');
    st.textContent = [
      '#pc-intro{position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;background:radial-gradient(ellipse at 50% 40%,#3A1F6B 0%,#1B1038 45%,#0B0A14 100%);color:#fff;font-family:Inter,system-ui,sans-serif;cursor:pointer;animation:pcIn .5s ease-out both,pcAuto .5s linear 5.2s forwards}',
      '#pc-intro.out{animation:pcOut .7s ease-in forwards;pointer-events:none}',
      '@keyframes pcIn{from{opacity:0}to{opacity:1}}',
      '@keyframes pcAuto{to{opacity:0;visibility:hidden;pointer-events:none}}',
      '@keyframes pcOut{to{opacity:0;transform:scale(1.06)}}',
      '#pc-intro .glow{position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(232,89,12,.35),rgba(194,37,92,.18) 45%,transparent 70%);animation:pcGlow 3s ease-in-out both}',
      '@keyframes pcGlow{0%{transform:scale(.4);opacity:0}40%{opacity:1}100%{transform:scale(1.15);opacity:.8}}',
      '#pc-intro svg{position:relative;width:132px;height:132px;overflow:visible;animation:pcRise .9s cubic-bezier(.2,1.2,.3,1) .2s both}',
      '@keyframes pcRise{from{opacity:0;transform:translateY(60px) rotate(-8deg) scale(.7)}to{opacity:1;transform:none}}',
      '#pc-intro .h{transform-box:fill-box;transform-origin:center;animation:pcPunch .45s cubic-bezier(.3,1.6,.5,1) both}',
      '#pc-intro .h1{animation-delay:1.05s}#pc-intro .h2{animation-delay:1.3s}#pc-intro .h3{animation-delay:1.55s}#pc-intro .h4{animation-delay:1.8s}',
      '@keyframes pcPunch{0%{transform:scale(0);opacity:0}60%{transform:scale(1.5);opacity:1}100%{transform:scale(1);opacity:1}}',
      '#pc-intro .flash{position:absolute;inset:0;background:#fff;opacity:0;animation:pcFlash .5s ease-out 1.8s both;pointer-events:none}',
      '@keyframes pcFlash{0%{opacity:0}15%{opacity:.18}100%{opacity:0}}',
      '#pc-intro .word{position:relative;display:flex;font-size:54px;font-weight:800;letter-spacing:-.03em}',
      '#pc-intro .word span{display:inline-block;animation:pcLet .6s cubic-bezier(.2,1,.3,1) both}',
      '@keyframes pcLet{from{opacity:0;transform:translateY(28px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}',
      '#pc-intro .tag{position:relative;font-size:17px;color:#FFD08A;letter-spacing:.04em;animation:pcLet .8s ease-out 2.7s both}',
      '#pc-intro .hint{position:absolute;bottom:28px;font-size:12px;color:rgba(255,255,255,.45);animation:pcLet .6s ease-out 1.6s both}',
      '@media (prefers-reduced-motion:reduce){#pc-intro *{animation-duration:.01s!important;animation-delay:0s!important}}'
    ].join('\n');
    document.head.appendChild(st);
    const word = 'Punchcard'.split('').map((c, i) => '<span style="animation-delay:' + (2.0 + i * 0.07).toFixed(2) + 's">' + c + '</span>').join('');
    const o = document.createElement('div');
    o.id = 'pc-intro';
    o.setAttribute('role', 'presentation');
    o.innerHTML = '<div class="glow"></div><div class="flash"></div>' +
      '<svg viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#FFFFFF"></rect><path d="M8 6h9l4 4v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" fill="#111114"></path>' +
      '<circle class="h h1" cx="11.2" cy="13" r="1.8" fill="#FFFFFF"></circle><circle class="h h2" cx="16.8" cy="13" r="1.8" fill="#FFFFFF"></circle><circle class="h h3" cx="11.2" cy="18.6" r="1.8" fill="#FFFFFF"></circle><circle class="h h4" cx="16.8" cy="18.6" r="1.5" fill="none" stroke="#111114" stroke-width="1" stroke-dasharray="1.6 1.4"></circle></svg>' +
      '<div class="word" aria-label="Punchcard">' + word + '</div>' +
      '<div class="tag">Your personal freelance planning system</div>' +
      '<div class="hint">Click to skip</div>';
    document.body.appendChild(o);
    let done = false;
    const end = () => {
      if (done) return; done = true;
      document.removeEventListener('keydown', onKey, true);
      o.classList.add('out');
      setTimeout(() => { o.remove(); st.remove(); introOn = false; tick(); }, reduce ? 50 : 700);
    };
    const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') end(); };
    o.addEventListener('click', end);
    document.addEventListener('keydown', onKey, true);
    setTimeout(end, reduce ? 600 : 4300);
  };

  const tick = () => {
    if (introOn) { if (shownKey) clear(); return; }
    const pick = choose();
    if (pick && pick.key === 'welcome' && !state().introSeen && !blocked()) { clear(); playIntro(); return; }
    if (!pick || blocked()) { if (shownKey) clear(); return; }
    const st = setup();
    const key = pick.key;
    if (key === 'week' && st.jobs && st.blocks && !st.tour) markSetup(['tour']);
    const tgt = stepOf(key).pick ? findTarget(stepOf(key)) : null;
    const shut = !!(tgt && (key === 'jobs' || key === 'meet' || key === 'dates') && tgt.matches('.pl-rail, .pl-btn'));
    const sig = key + '|' + ORDER.map((k) => (st[k] ? 1 : 0)).join('') + (shut ? 's' : '');
    if (sig !== shownKey) {
      // a stage just completed: say so on the next popup
      const prev = lastKey;
      if (pick.page || pick.manual) lastDone = ''; else if (prev !== key) lastDone = ORDER.indexOf(prev) >= 0 && st[prev] ? ['Jobs', 'Blocks', 'Meetings', 'Dates', 'Your first week'][ORDER.indexOf(prev)] : '';
      build(key, st, shut);
      shownKey = sig;
      lastKey = key;
    }
    place(key);
  };

  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-act]');
    if (!b) return;
    const t = state();
    const act = b.dataset.act;
    const go = (k) => { const st = setup(); writeJSON(TOUR, Object.assign({}, t, { welcomed: true, view: k, vsig: ORDER.map((x) => (st[x] ? 1 : 0)).join('') })); };
    const ix = NAV.indexOf(lastKey);
    if (PATH !== '') {
      const P = PAGES[PATH], pg = Object.assign({}, t.pg || {});
      const cur = typeof pg[P.key] === 'number' ? pg[P.key] : 0;
      if (act === 'skip') pg[P.key] = 'done';
      else if (act === 'back') pg[P.key] = Math.max(0, cur - 1);
      else pg[P.key] = cur >= P.steps.length - 1 ? 'done' : cur + 1;
      writeJSON(TOUR, Object.assign({}, t, { pg }));
    } else if (act === 'skip') { markSetup(['meet', 'dates', 'tour']); writeJSON(TOUR, Object.assign({}, t, { off: true })); }
    else if (act === 'back' && ix > 0) go(NAV[ix - 1]);
    else if (act === 'fwd' && ix >= 0 && ix < NAV.length - 1) { if (NAV[ix] === 'meet' || NAV[ix] === 'dates') markSetup([NAV[ix]]); go(NAV[ix + 1]); }
    else if (shownKey.indexOf('welcome') === 0) { if (allDone(setup())) go('jobs'); else writeJSON(TOUR, Object.assign({}, t, { welcomed: true, view: null, vsig: null })); }
    else {
      // "Got it" on the last stage just gets out of the way until the week is ticked.
      writeJSON(TOUR, Object.assign({}, t, { hideWeek: true, view: null, vsig: null }));
    }
    lastDone = '';
    clear();
    tick();
  });

  window.addEventListener('punchcard:tour', () => {
    if (PATH !== '') { const t = state(); const pg = Object.assign({}, t.pg || {}); delete pg[PAGES[PATH].key]; writeJSON(TOUR, Object.assign({}, t, { off: false, pg })); }
    else { const st = setup(); writeJSON(TOUR, { welcomed: true, hadData: true, introSeen: state().introSeen, view: 'welcome', vsig: ORDER.map((x) => (st[x] ? 1 : 0)).join('') }); }
    lastDone = '';
    clear();
    tick();
  });
  window.addEventListener('resize', tick);
  window.addEventListener('scroll', tick, true);
  setInterval(tick, 400);
  tick();
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 600));
  else setTimeout(start, 600);
}
