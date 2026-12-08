/* SFX: synthesized sound effects (Web Audio, no files) and the global click sounds. */

/* ---------- sound (synthesized with Web Audio, no files) ---------- */
const SFX = (() => {
  let ctx = null, master = null, muted = false, vol = .7;
  try { muted = localStorage.getItem('kos-muted') === '1'; const v = localStorage.getItem('kos-vol'); if (v !== null) vol = Math.min(1, Math.max(0, +v)); } catch {}
  function ac(){
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination); }
      catch { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(f, d, o = {}){
    const t = ctx.currentTime + (o.delay || 0), osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(f * o.slide, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .05, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + d + .02);
  }
  function noise(d, vol, freq, delay = 0){
    const t = ctx.currentTime + delay, len = Math.ceil(ctx.sampleRate * d), buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  function snap(vol, pitch){
    const t = ctx.currentTime, sr = ctx.sampleRate, len = Math.ceil(sr * .014);
    const buf = ctx.createBuffer(1, len, sr), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const s = i / sr;
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-s / .0007) + .7 * Math.sin(2 * Math.PI * 3600 * pitch * s) * Math.exp(-s / .0018);
    }
    const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 1200; g.gain.value = vol;
    src.connect(hp); hp.connect(g); g.connect(master); src.start(t);
  }
  const arp = (notes, step, o) => notes.forEach((n, i) => tone(n, o.len || .12, { ...o, delay: i * step }));
  const LIB = {
    click:   () => snap(.32, 1),
    clickUp: () => snap(.17, 1.25),
    open:    () => arp([523, 784], .06, { type:'triangle', vol:.06, len:.1 }),
    close:   () => arp([659, 392], .05, { type:'triangle', vol:.05, len:.09 }),
    min:     () => tone(600, .12, { type:'sine', vol:.05, slide:.5 }),
    restore: () => tone(320, .12, { type:'sine', vol:.05, slide:2 }),
    start:   () => arp([440, 554, 659], .035, { type:'triangle', vol:.045, len:.08 }),
    boot:    () => arp([392, 523, 659, 784, 1047], .11, { type:'triangle', vol:.06, len:.45 }),
    off:     () => arp([784, 659, 523, 392], .13, { type:'triangle', vol:.06, len:.4 }),
    error:   () => arp([330, 247], .09, { type:'square', vol:.04, len:.12 }),
    move:    () => tone(330, .03, { vol:.025 }),
    tick:    () => tone(196, .025, { vol:.02 }),
    rotate:  () => tone(520, .05, { vol:.03, slide:1.4 }),
    hold:    () => tone(700, .09, { type:'sine', vol:.05, slide:.6 }),
    lock:    () => { tone(110, .06, { type:'triangle', vol:.06 }); noise(.04, .2, 900); },
    drop:    () => { tone(160, .1, { type:'triangle', vol:.08, slide:.5 }); noise(.08, .35, 600); },
    line:    n => arp(n >= 4 ? [523, 659, 784, 1047, 1319] : [523, 659, 784].slice(0, n + 1), .06, { vol:.05, len:.14 }),
    level:   () => arp([659, 784, 988, 1319], .08, { type:'triangle', vol:.06, len:.18 }),
    over:    () => arp([392, 349, 311, 262, 196], .16, { vol:.05, len:.25 })
  };
  return {
    unlock: ac,
    ready: () => !!ctx && ctx.state === 'running',
    play(name, arg){ if (muted || !LIB[name] || !ac()) return; try { LIB[name](arg); } catch {} },
    get muted(){ return muted; },
    get volume(){ return vol; },
    setVolume(v){ vol = Math.min(1, Math.max(0, v)); if (master) master.gain.value = vol; try { localStorage.setItem('kos-vol', String(vol)); } catch {} },
    setMuted(m){ muted = !!m; try { localStorage.setItem('kos-muted', muted ? '1' : '0'); } catch {} },
    toggle(){ muted = !muted; try { localStorage.setItem('kos-muted', muted ? '1' : '0'); } catch {} if (!muted) this.play('click'); return muted; }
  };
})();
let clickDown = false;
document.addEventListener('pointerdown', e => {
  SFX.unlock();
  clickDown = !e.target.closest('.game') && !!e.target.closest('button, a, .dicon, .tbar, .file');
  if (clickDown) SFX.play('click');
}, true);
document.addEventListener('pointerup', () => { if (clickDown) { clickDown = false; SFX.play('clickUp'); } }, true);
document.addEventListener('keydown', () => SFX.unlock(), { capture:true, once:true });
