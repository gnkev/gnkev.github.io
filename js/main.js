/* Start menu, tray volume control + welcome balloon, clock, boot and shutdown. Loaded last. */

/* ---------- start menu ---------- */
const start = document.getElementById('start'), sm = document.getElementById('startmenu');
const smItem = (id, title, sub) => `<button class="smitem" role="menuitem" type="button" data-open="${id}">${I[APPS[id].icon]}<span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
document.getElementById('smleft').innerHTML =
  smItem('about','About Me','Who I am') + smItem('projects','My Projects','What I have built') +
  smItem('resume','Résumé','One-page PDF') + smItem('contact','Contact','Say hello') +
  smItem('cmd','Command Prompt','For the curious') + smItem('game','BlockDrop','Take a break');
document.getElementById('smright').innerHTML =
  smItem('computer','Skills') + smItem('readme','readme.txt') +
  `<a class="smitem" role="menuitem" href="${esc(ME.github)}" target="_blank" rel="noopener">${I.githubBlack.replace('width="16" height="16"','width="20" height="20"')}<span><b>GitHub</b></span></a>` +
  `<a class="smitem" role="menuitem" href="${esc(ME.linkedin)}" target="_blank" rel="noopener">${I.linkedin}<span><b>LinkedIn</b></span></a>` +
  smItem('bin','Recycle Bin');
function closeStart(){ sm.classList.remove('open'); start.setAttribute('aria-expanded','false'); }
start.addEventListener('click', e => {
  e.stopPropagation();
  const open = !sm.classList.contains('open');
  sm.classList.toggle('open', open); start.setAttribute('aria-expanded', String(open));
  if (open) { sm.querySelector('.smitem').focus(); SFX.play('start'); }
});
document.addEventListener('pointerdown', e => { if (!sm.contains(e.target) && e.target !== start && !start.contains(e.target)) closeStart(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeStart(); });

/* ---------- volume control + tray balloon ---------- */
const VOLUME = (() => {
  const btn = document.getElementById('mute');
  const pop = document.createElement('div');
  pop.id = 'volpop'; pop.setAttribute('role','dialog'); pop.setAttribute('aria-label','Volume');
  pop.innerHTML = `<b>Volume</b>
    <input type="range" id="volrange" min="0" max="100" step="1" aria-label="Volume">
    <span id="volnum" aria-hidden="true"></span>
    <label><input type="checkbox" id="volmute"> Mute</label>`;
  document.body.appendChild(pop);
  const range = pop.querySelector('#volrange'), num = pop.querySelector('#volnum'), box = pop.querySelector('#volmute');
  const ON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  const OFF = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="M16 9l6 6M22 9l-6 6" stroke="#ff9b9b" stroke-width="2" stroke-linecap="round"/></svg>';
  const paint = () => {
    const silent = SFX.muted || SFX.volume === 0;
    btn.innerHTML = silent ? OFF : ON;
    btn.setAttribute('aria-label', 'Volume: ' + (SFX.muted ? 'muted' : Math.round(SFX.volume * 100) + '%'));
    btn.title = btn.getAttribute('aria-label');
    range.value = Math.round(SFX.volume * 100); num.textContent = range.value + '%'; box.checked = SFX.muted;
  };
  const place = () => { const r = btn.getBoundingClientRect(); pop.style.left = Math.max(6, Math.min(innerWidth - 186, r.left + r.width / 2 - 90)) + 'px'; };
  const open = () => { place(); pop.classList.add('open'); btn.setAttribute('aria-expanded','true'); range.focus(); };
  const close = () => { pop.classList.remove('open'); btn.setAttribute('aria-expanded','false'); };
  btn.setAttribute('aria-haspopup','dialog'); btn.setAttribute('aria-expanded','false');
  btn.addEventListener('click', e => { e.stopPropagation(); hideBalloon(); pop.classList.contains('open') ? close() : open(); });
  range.addEventListener('input', () => { SFX.setVolume(range.value / 100); if (SFX.muted && range.value > 0) SFX.setMuted(false); paint(); });
  range.addEventListener('change', () => SFX.play('click'));
  box.addEventListener('change', () => { SFX.setMuted(box.checked); paint(); });
  document.addEventListener('pointerdown', e => { if (!pop.contains(e.target) && !btn.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('open')) { close(); btn.focus(); } });
  paint();

  let balloon = null;
  function hideBalloon(){ if (balloon) { balloon.remove(); balloon = null; } }
  function showBalloon(){
    hideBalloon();
    balloon = document.createElement('div');
    balloon.className = 'balloon'; balloon.setAttribute('role','status');
    balloon.innerHTML = `<button type="button" aria-label="Dismiss">×</button>
      <b>Welcome! I hope you enjoy your stay.</b>
      Double-click the icons to explore. This site has sound effects: click the speaker to change the volume or mute.`;
    balloon.querySelector('button').onclick = hideBalloon;
    document.body.appendChild(balloon);
    const r = btn.getBoundingClientRect();
    const w = balloon.offsetWidth, left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w + 34));
    balloon.style.left = left + 'px';
    balloon.style.setProperty('--tail', (r.left + r.width / 2 - left - 8) + 'px');
    setTimeout(hideBalloon, 12000);
  }
  return { showBalloon };
})();

/* ---------- clock, boot, shutdown ---------- */
const clock = document.getElementById('clock');
const tick = () => clock.textContent = new Date().toLocaleTimeString([], { hour:'numeric', minute:'2-digit' });
tick(); setInterval(tick, 15000);

const boot = document.getElementById('boot');
let booted = false;
function finishBoot(chime){
  if (booted) return; booted = true;
  boot.style.display = 'none';
  openApp('about');
  if (chime === true || SFX.ready()) setTimeout(() => SFX.play('boot'), 150);
  setTimeout(() => VOLUME.showBalloon(), 900);
}
boot.addEventListener('click', () => finishBoot(true));
boot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') finishBoot(true); });
const seen = (() => { try { return sessionStorage.getItem('kos-booted'); } catch { return null; } })();
if (seen || matchMedia('(prefers-reduced-motion:reduce)').matches) finishBoot();
else { setTimeout(finishBoot, 2200); try { sessionStorage.setItem('kos-booted','1'); } catch {} }

const off = document.getElementById('off');
document.getElementById('shutdown').onclick = () => { closeStart(); SFX.play('off'); off.style.display = 'flex'; };
document.getElementById('logoff').onclick = () => { closeStart(); Object.keys(wins).forEach(closeWin); booted = false; boot.style.display = 'flex'; setTimeout(finishBoot, 1800); };
document.getElementById('reboot').onclick = () => { off.style.display = 'none'; Object.keys(wins).forEach(closeWin); booted = false; boot.style.display = 'flex'; setTimeout(finishBoot, 1800); };
