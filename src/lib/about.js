// About popup: opens from the "Punchcard" text in the footer, on desktop.
const LOGO = '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style="flex:none"><rect width="28" height="28" rx="8" fill="#FFFFFF"></rect><path d="M8 6h9l4 4v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" fill="#111114"></path><circle cx="11.2" cy="13" r="1.8" fill="#FFFFFF"></circle><circle cx="16.8" cy="13" r="1.8" fill="#FFFFFF"></circle><circle cx="11.2" cy="18.6" r="1.8" fill="#FFFFFF"></circle><circle cx="16.8" cy="18.6" r="1.5" fill="none" stroke="#111114" stroke-width="1" stroke-dasharray="1.6 1.4"></circle></svg>';

function start() {
  if (window.__pcAbout) return;
  window.__pcAbout = true;
  const css = document.createElement('style');
  css.textContent = [
    'footer b.pc-about{cursor:pointer;text-decoration:underline;text-decoration-color:rgba(255,255,255,.35);text-underline-offset:3px}',
    'footer b.pc-about:hover{text-decoration-color:#fff}',
    '#pc-about{position:fixed;inset:0;z-index:300;background:rgba(17,17,20,.55);display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif}',
    '#pc-about .box{width:680px;max-width:calc(100vw - 32px);background:#fff;color:#111114;border-radius:18px;box-shadow:0 24px 64px rgba(17,17,20,.4);overflow:hidden}',
    '#pc-about .hd{display:flex;align-items:center;gap:10px;padding:14px 22px;background:linear-gradient(120deg,#111114 0%,#2A1B4D 55%,#7A2E8E 100%);color:#fff;font-weight:700;font-size:15px}',
    '#pc-about .hd button{margin-left:auto;background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:0 4px}',
    '#pc-about .bd{display:flex;gap:22px;padding:20px 22px 22px}',
    '#pc-about img{flex:0 0 230px;width:230px;object-fit:cover;object-position:50% 25%;border-radius:12px}',
    '#pc-about h3{margin:0 0 8px;font-size:22px;letter-spacing:-.01em}',
    '#pc-about p{margin:0 0 10px;font-size:15px;line-height:1.45;color:#33333B}',
    '#pc-about .foot{font-size:12px;color:#6B6B76;margin-top:14px}',
    '@media (max-width:700px){#pc-about{display:none!important}}'
  ].join('\n');
  document.head.appendChild(css);

  const mark = () => {
    document.querySelectorAll('footer b').forEach((b) => {
      if (b.textContent.trim() === 'Punchcard' && !b.classList.contains('pc-about')) {
        b.classList.add('pc-about');
        b.setAttribute('role', 'button');
        b.setAttribute('tabindex', '0');
        b.setAttribute('aria-label', 'About Punchcard');
      }
    });
  };
  mark();
  new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });

  const close = () => { const o = document.getElementById('pc-about'); if (o) o.remove(); document.removeEventListener('keydown', esc); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  const open = () => {
    if (innerWidth <= 700 || document.getElementById('pc-about')) return;
    const o = document.createElement('div');
    o.id = 'pc-about';
    o.innerHTML = '<div class="box" role="dialog" aria-label="About Punchcard"><div class="hd">' + LOGO + 'About Punchcard<button aria-label="Close">\u00d7</button></div>' +
      '<div class="bd"><img src="/welcome.jpg" alt=""><div><h3>Punchcard</h3>' +
      '<p>Your personal freelance planning system. It keeps your jobs, your typical week and your hours in one place, across your desktop and your phone.</p>' +
      '<p>Plan the week, track the hours as you work, and see how it adds up.</p>' +
      '<div class="foot">brought to you by Boyfriend Industries.</div></div></div></div>';
    o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('.hd button')) close(); });
    document.body.appendChild(o);
    document.addEventListener('keydown', esc);
  };
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('footer b.pc-about')) open(); });
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('footer b.pc-about')) { e.preventDefault(); open(); } });
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}
