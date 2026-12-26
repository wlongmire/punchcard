// Keeps this screen's saved data in step with the server, so phone and desktop share it.
// Shared document: { ls: { 'punchcard.setup': '...', ... }, groups: { plan: {...}, now: {...} } }
const LS = ['punchcard.setup', 'punchcard.auto', 'punchcard.tgt', 'punchcard.pay', 'punchcard.jobs'];
const UI = ['wo', 'drag', 'drawing', 'selId', 'warn', 'modal', 'form', 'draft', 'editing', 'editId', 'addMode', 'logMode', 'nType', 'nd', 'until', 'tick', 'start', 'drawer', 'pl', 'hide', 'jobSel', 'jobColor', 'prefs', 'auto', 'pend', 'toast', 'tgtAt', 'startJob', 'switchJob', 'noting', 'noteTxt', 'open', 'view', 'off', 'hidden', 'sel', 'exp', 'expKind', 'copied', 'setupTick', 'jobsTick'];
const NOW_KEYS = ['log', 'pausedId', 'wk', 'tpl', 'wrapped', 'logWeek', 'hist'];

export function startSync(inst, group) {
  let mode = 'live';
  try { if (localStorage.getItem('punchcard.mode') === 'test') mode = 'test'; } catch (e) {}
  const q = 'space=' + mode;
  // a screen can share more than one group (This week shares its plan data and the Now timer)
  const groups = group === 'plan' && inst.syncNow ? ['plan', 'now'] : [group];
  const isKey = (g, k) => (g === 'now' ? NOW_KEYS.indexOf(k) >= 0 : UI.indexOf(k) < 0 && k.slice(0, 2) !== '__' && !(inst.syncNow && NOW_KEYS.indexOf(k) >= 0));
  const pickOf = (g) => {
    const o = {};
    Object.keys(inst.state || {}).forEach((k) => { if (isKey(g, k)) o[k] = inst.state[k]; });
    return o;
  };
  const pick = () => { const o = {}; groups.forEach((g) => { o[g] = pickOf(g); }); return o; };
  const lsGet = () => { const o = {}; LS.forEach((k) => { try { const v = localStorage.getItem(k); if (v !== null) o[k] = v; } catch (e) {} }); return o; };
  let rev = -1, doc = { ls: {}, groups: {} }, last = '', timer = null, busy = false, loaded = false;
  const mine = () => JSON.stringify({ ls: lsGet(), g: pick() });

  const apply = (remote) => {
    const before = (() => { try { return localStorage.getItem('punchcard.jobs'); } catch (e) { return null; } })();
    doc = remote || { ls: {}, groups: {} };
    // screens that only keep the Now timer (Now, Phone) still read Sammy's typical week from the Plan
    inst._plan = (doc.groups && doc.groups.plan) || null;
    LS.forEach((k) => { try { if (doc.ls && doc.ls[k] !== undefined) localStorage.setItem(k, doc.ls[k]); else localStorage.removeItem(k); } catch (e) {} });
    const after = (() => { try { return localStorage.getItem('punchcard.jobs'); } catch (e) { return null; } })();
    // the job list changed on another device: colour tables are built at load, so start fresh
    if (loaded && before !== after) { location.reload(); return; }
    const patch = {};
    groups.forEach((gn) => {
      const g = (doc.groups && doc.groups[gn]) || {};
      Object.keys(g).forEach((k) => { patch[k] = g[k]; });
      // keys the other device cleared back to defaults
      Object.keys(inst.state || {}).forEach((k) => { if (!(k in g) && isKey(gn, k)) patch[k] = undefined; });
    });
    inst._syncing = true;
    inst.setState(patch);
    inst._syncing = false;
    last = mine();
  };

  const push = async () => {
    timer = null;
    if (busy) { timer = setTimeout(push, 300); return; }
    const snapshot = mine();
    if (snapshot === last) return;
    busy = true;
    try {
      const next = { ls: lsGet(), groups: Object.assign({}, doc.groups, pick()) };
      const r = await fetch('/api/state?' + q, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: next }) });
      if (r.ok) { const j = await r.json(); rev = j.rev; doc = next; last = snapshot; }
    } catch (e) { /* offline: retried on the next change */ }
    busy = false;
  };
  const queue = () => { if (loaded && !timer) timer = setTimeout(push, 150); };

  const pull = async () => {
    if (busy || timer) return;
    try {
      const r = await fetch('/api/state?' + q + '&rev=' + rev, { cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json();
      if (j.same) return;
      rev = j.rev;
      if (!loaded) {
        loaded = true;
        if (j.data && (Object.keys(j.data.ls || {}).length || Object.keys(j.data.groups || {}).length)) apply(j.data);
        else { doc = { ls: {}, groups: {} }; last = ''; queue(); } // first run: seed the server with what this device has
      } else apply(j.data);
      if (inst.onSynced) inst.onSynced();
    } catch (e) { /* offline */ }
  };

  // Which data the app shows (Sammy's or Test) is shared too, so every device is always on the same one
  const watchMode = async () => {
    try {
      const r = await fetch('/api/state?space=meta', { cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json();
      const remote = j.data && j.data.mode;
      const rf = j.data && j.data.fast ? JSON.stringify(j.data.fast) : null;
      try {
        if ((localStorage.getItem('punchcard.fast') || null) !== rf) {
          if (rf) localStorage.setItem('punchcard.fast', rf); else localStorage.removeItem('punchcard.fast');
          inst.forceUpdate();
        }
      } catch (e) { /* none */ }
      if (remote === 'test' || remote === 'live') {
        if (remote !== mode) {
          try { if (remote === 'test') localStorage.setItem('punchcard.mode', 'test'); else localStorage.removeItem('punchcard.mode'); LS.forEach((k) => localStorage.removeItem(k)); } catch (e) {}
          location.reload();
        }
      } else {
        fetch('/api/state?space=meta', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { mode } }) }).catch(() => {});
      }
    } catch (e) { /* offline */ }
  };
  watchMode();
  setInterval(watchMode, 2000);
  // other scripts (the setup tour) can ask for a push after they change saved settings
  window.addEventListener('punchcard:ls', () => queue());
  const orig = inst.setState.bind(inst);
  inst.setState = (patch, cb) => { orig(patch, cb); if (!inst._syncing) queue(); };
  pull();
  setInterval(pull, 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
}
