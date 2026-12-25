// Minimal runtime for the design canvas's .dc.html components.
// Works on the server (renderTemplate, for the first paint) and in the browser (mount, for interaction).
import morphdom from 'morphdom';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const get = (path, ctx) => {
  const p = path.trim();
  if (p === 'true') return true;
  if (p === 'false') return false;
  if (p === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(p)) return Number(p);
  return p.split('.').reduce((o, k) => (o == null ? o : o[k]), ctx);
};

const EVENTS = { onClick: 'click', onDoubleClick: 'dblclick', onInput: 'input', onChange: 'change', onKeyDown: 'keydown', onPointerDown: 'pointerdown', onPointerUp: 'pointerup', onWheel: 'wheel' };

// One leaf of the template (no <sc-*> tags inside): fill the holes.
function fill(t, ctx, reg) {
  t = t.replace(/ hint-[\w-]+="[^"]*"/g, '');
  // events and refs: whole-value holes holding functions
  t = t.replace(/ (on[A-Z]\w*|ref)="\{\{([^}]*)\}\}"/g, (m, name, p) => {
    const fn = get(p, ctx);
    if (typeof fn !== 'function') return '';
    reg.push(fn);
    return name === 'ref' ? ` data-dc-ref="${reg.length - 1}"` : ` data-dc-${EVENTS[name] || name.slice(2).toLowerCase()}="${reg.length - 1}"`;
  });
  // other whole-value attribute holes: booleans become present/absent
  t = t.replace(/ ([\w:-]+)="\{\{([^}]*)\}\}"/g, (m, name, p) => {
    const v = get(p, ctx);
    if (/^(aria|data)-/.test(name)) return v == null ? '' : ` ${name}="${esc(v)}"`;
    if (v === false || v == null) return '';
    if (v === true) return ` ${name}=""`;
    return ` ${name}="${esc(v)}"`;
  });
  // text and interpolated attributes
  return t.replace(/\{\{([^}]*)\}\}/g, (m, p) => {
    const v = get(p, ctx);
    return v == null || typeof v === 'boolean' || typeof v === 'function' ? '' : esc(v);
  });
}

function render(t, ctx, reg) {
  const re = /<sc-(for|if)\b([^>]*)>/;
  let out = '';
  let m;
  while ((m = re.exec(t))) {
    out += fill(t.slice(0, m.index), ctx, reg);
    let depth = 1;
    const i = m.index + m[0].length;
    const r2 = new RegExp('<(/?)sc-' + m[1] + '\\b[^>]*>', 'g');
    r2.lastIndex = i;
    let x;
    while ((x = r2.exec(t))) {
      depth += x[1] ? -1 : 1;
      if (!depth) break;
    }
    const inner = t.slice(i, x.index);
    const a = m[2];
    if (m[1] === 'if') {
      if (get(/value="\{\{([^}]*)\}\}"/.exec(a)[1], ctx)) out += render(inner, ctx, reg);
    } else {
      const list = get(/list="\{\{([^}]*)\}\}"/.exec(a)[1], ctx) || [];
      const as = /as="(\w+)"/.exec(a)[1];
      list.forEach((item, $index) => { out += render(inner, Object.assign({}, ctx, { [as]: item, $index }), reg); });
    }
    t = t.slice(x.index + x[0].length);
  }
  return out + fill(t, ctx, reg);
}

import * as PC from './jobs.js';

export class DCLogic {
  constructor(props) {
    this.props = props || {};
    this.state = {};
    this._host = null;
  }
  setState(patch, cb) {
    const next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, next);
    if (this._host) this._host.schedule(cb);
    else if (cb) cb();
  }
  forceUpdate(cb) { if (this._host) this._host.schedule(cb); }
}

function build(script, props) {
  const Cls = new Function('DCLogic', 'PC', script + ';return Component;')(DCLogic, PC);
  return new Cls(props);
}

// Server side: the first paint, with no behaviour attached.
export function renderToString({ template, script, props }) {
  try {
    return render(template, build(script, props).renderVals(), []);
  } catch (e) {
    return '';
  }
}

// Browser side: render, patch the DOM, and wire events.
export function mount(el, { template, script, props }) {
  const inst = build(script, props);
  let fns = [];
  let queued = false;
  let callbacks = [];
  let started = false;
  const refSeen = new WeakMap();
  const focused = new WeakSet();

  const paint = () => {
    const reg = [];
    const html = render(template, inst.renderVals(), reg);
    const next = el.cloneNode(false);
    next.innerHTML = html;
    fns = reg;
    morphdom(el, next, {
      childrenOnly: true,
      onBeforeElUpdated: (from, to) => { if (from._leaving) { from._leaving = false; from.classList.remove('leaving'); } return !from.isEqualNode(to); },
      // elements marked data-leave stay for their exit animation, then go
      onBeforeNodeDiscarded: (node) => {
        if (node.nodeType !== 1 || !node.hasAttribute('data-leave')) return true;
        if (!node._leaving) { node._leaving = true; node.classList.add('leaving'); setTimeout(() => { if (node._leaving) node.remove(); }, 260); }
        return false;
      },
    });
    el.querySelectorAll('[data-dc-ref]').forEach((node) => {
      const fn = fns[Number(node.getAttribute('data-dc-ref'))];
      if (fn && refSeen.get(node) !== fn) { refSeen.set(node, fn); fn(node); }
    });
    el.querySelectorAll('[autofocus]').forEach((node) => {
      if (!focused.has(node)) { focused.add(node); node.focus(); }
    });
  };

  const flush = () => {
    queued = false;
    const cbs = callbacks;
    callbacks = [];
    paint();
    if (!started) { started = true; if (inst.componentDidMount) inst.componentDidMount(); }
    else if (inst.componentDidUpdate) inst.componentDidUpdate();
    cbs.forEach((cb) => cb());
  };

  inst._host = {
    schedule(cb) {
      if (cb) callbacks.push(cb);
      if (!queued) { queued = true; queueMicrotask(flush); }
    },
  };

  Object.values(EVENTS).forEach((type) => {
    el.addEventListener(type, (ev) => {
      let node = ev.target instanceof Element ? ev.target : null;
      while (node && node !== el.parentNode) {
        const idx = node.getAttribute && node.getAttribute('data-dc-' + type);
        if (idx != null && fns[Number(idx)]) {
          Object.defineProperty(ev, 'currentTarget', { configurable: true, get: () => node });
          fns[Number(idx)](ev);
          if (ev.cancelBubble) break;
        }
        node = node.parentNode;
      }
    }, type === 'wheel' ? { passive: false } : false);
  });

  flush();
  return inst;
}
