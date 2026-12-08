/* Window manager (open, focus, close, drag, resize, taskbar buttons) and the desktop icons. */

/* ---------- window manager ---------- */
const desk = document.getElementById('desktop');
const tasks = document.getElementById('tasks');
const wins = {};
let z = 10, cascade = 0;

function openApp(id){
  const app = APPS[id]; if (!app) return;
  if (wins[id]) { if (wins[id].el.classList.contains('min')) SFX.play('restore'); wins[id].el.classList.remove('min'); focusWin(id); return; }
  const el = document.createElement('section');
  el.className = 'win'; el.setAttribute('role','dialog'); el.setAttribute('aria-label', app.title);
  const dw = desk.clientWidth, dh = desk.clientHeight;
  const w = Math.min(app.w, dw - 20), h = Math.min(app.h, dh - 20);
  const off = (cascade++ % 6) * 26;
  el.style.width = w + 'px'; el.style.height = h + 'px';
  el.style.left = Math.max(8, Math.min(dw - w - 8, (dw - w) / 2 - 60 + off)) + 'px';
  el.style.top = Math.max(8, Math.min(dh - h - 8, (dh - h) / 2 - 50 + off)) + 'px';
  el.innerHTML = `
    <div class="tbar">${I[app.icon]}<span class="ttl">${esc(app.title)}</span>
      <button class="tbtn" type="button" data-act="min" aria-label="Minimize">${I.min}</button>
      <button class="tbtn" type="button" data-act="max" aria-label="Maximize">${I.max}</button>
      <button class="tbtn x" type="button" data-act="close" aria-label="Close">${I.close}</button></div>
    ${app.menu ? '<div class="menubar" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>' : ''}
    ${app.term ? '<div class="term" aria-label="Command prompt"></div>' : app.game ? '<div class="game" tabindex="0" aria-label="BlockDrop game. Arrow keys move, up rotates, space drops."></div>' : `<div class="wbody${app.bodyClass ? ' ' + app.bodyClass : ''}">${app.html()}</div>`}
    <div class="resize" aria-hidden="true"></div>`;
  desk.appendChild(el);

  const tb = document.createElement('button');
  tb.className = 'task'; tb.type = 'button';
  tb.innerHTML = I[app.icon] + '<span>' + esc(app.title) + '</span>';
  tb.addEventListener('click', () => {
    const w = wins[id];
    if (w.el.classList.contains('min')) { w.el.classList.remove('min'); focusWin(id); SFX.play('restore'); }
    else if (w.el.style.zIndex == z) { w.el.classList.add('min'); tb.classList.remove('active'); SFX.play('min'); }
    else focusWin(id);
  });
  tasks.appendChild(tb);
  wins[id] = { el, tb };

  el.addEventListener('pointerdown', () => focusWin(id));
  el.querySelector('[data-act="min"]').onclick = e => { e.stopPropagation(); el.classList.add('min'); tb.classList.remove('active'); SFX.play('min'); };
  el.querySelector('[data-act="max"]').onclick = () => el.classList.toggle('max');
  el.querySelector('.tbar').addEventListener('dblclick', e => { if (!e.target.closest('.tbtn')) el.classList.toggle('max'); });
  el.querySelector('[data-act="close"]').onclick = () => closeWin(id);
  drag(el, el.querySelector('.tbar'), false);
  drag(el, el.querySelector('.resize'), true);
  if (app.term) initTerm(el.querySelector('.term'));
  if (app.game) initGame(el, el.querySelector('.game'));
  focusWin(id);
  SFX.play('open');
}

function focusWin(id){
  Object.entries(wins).forEach(([k,w]) => {
    const on = k === id;
    w.el.classList.toggle('inactive', !on);
    w.tb.classList.toggle('active', on && !w.el.classList.contains('min'));
  });
  wins[id].el.style.zIndex = ++z;
}

function closeWin(id){
  const w = wins[id]; if (!w) return;
  SFX.play('close');
  w.el.classList.add('closing');
  setTimeout(() => { w.el.remove(); w.tb.remove(); }, 130);
  delete wins[id];
}

function drag(el, handle, resize){
  handle.addEventListener('pointerdown', e => {
    if (e.target.closest('.tbtn') || el.classList.contains('max') || matchMedia('(max-width:700px)').matches) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY;
    const r = { l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    const move = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (resize) { el.style.width = Math.max(280, r.w + dx) + 'px'; el.style.height = Math.max(160, r.h + dy) + 'px'; }
      else {
        el.style.left = Math.min(desk.clientWidth - 60, Math.max(-r.w + 80, r.l + dx)) + 'px';
        el.style.top = Math.min(desk.clientHeight - 30, Math.max(0, r.t + dy)) + 'px';
      }
    };
    const up = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
  });
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-open]');
  if (t) { e.preventDefault(); openApp(t.dataset.open); closeStart(); }
  const s = e.target.closest('[data-shot]');
  if (s) { const [id, i] = s.dataset.shot.split(':'); openShot(id, +i, s.dataset.dir); }
});
document.addEventListener('keydown', e => {
  const v = e.target.closest && e.target.closest('.wbody.viewer');
  if (!v || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  e.preventDefault();
  const b = v.querySelector(`[data-dir="${e.key === 'ArrowLeft' ? 'prev' : 'next'}"]`);
  if (b && !b.disabled) b.click();
});
desk.addEventListener('dblclick', e => {
  const f = e.target.closest('.file[data-open]');
  if (f) openApp(f.dataset.open);
});

const DESKTOP = [
  ['about','About Me'],['projects','My Projects'],['computer','My Computer'],['resume','resume.pdf'],
  ['contact','Contact'],['github','GitHub'],['cmd','Command Prompt'],['game','BlockDrop'],['readme','readme.txt'],['bin','Recycle Bin']
];
const icons = document.getElementById('icons');
DESKTOP.forEach(([id,label]) => {
  const b = document.createElement('button');
  b.className = 'dicon'; b.type = 'button';
  const icon = id === 'github' ? I.githubWhite : I[APPS[id].icon];
  b.innerHTML = icon + '<span>' + esc(label) + '</span>';
  const go = () => id === 'github' ? window.open(ME.github, '_blank', 'noopener') : openApp(id);
  b.addEventListener('dblclick', go);
  b.addEventListener('click', e => {
    document.querySelectorAll('.dicon.sel').forEach(x => x.classList.remove('sel'));
    b.classList.add('sel');
    if (matchMedia('(pointer:coarse)').matches || e.detail === 0) go();
  });
  b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  icons.appendChild(b);
});
