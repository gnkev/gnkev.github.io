/* BlockDrop.exe: the falling-blocks game window. */

/* ---------- BlockDrop ---------- */
function initGame(win, root){
  root.innerHTML = `
    <canvas class="gboard" width="200" height="400" aria-hidden="true"></canvas>
    <div class="gside">
      <div style="display:flex;gap:10px">
        <div><h3>Hold</h3><canvas class="ghold" width="80" height="80" aria-hidden="true" style="width:60px;height:60px"></canvas></div>
        <div><h3>Next</h3><canvas class="gnext" width="80" height="80" aria-hidden="true" style="width:60px;height:60px"></canvas></div>
      </div>
      <dl class="gstats"><dt>Score</dt><dd data-g="score">0</dd><dt>Lines</dt><dd data-g="lines">0</dd><dt>Level</dt><dd data-g="level">1</dd><dt>Best</dt><dd data-g="best">0</dd></dl>
      <button class="xpbtn" type="button" data-g="pause">Pause</button>
      <button class="xpbtn" type="button" data-g="new">New game</button>
      <p class="gkeys">← → move<br>↑ or X rotate · Z rotate back<br>↓ soft drop · Space hard drop<br>C or Shift hold · P pause</p>
    </div>
    <div class="gpad">
      <button type="button" data-k="left" aria-label="Move left">◀</button><button type="button" data-k="rot" aria-label="Rotate">⟳</button>
      <button type="button" data-k="right" aria-label="Move right">▶</button><button type="button" data-k="down" aria-label="Soft drop">▼</button>
      <button type="button" data-k="drop" aria-label="Hard drop">⤓</button>
      <button type="button" data-k="hold" aria-label="Hold piece">H</button>
    </div>`;
  const COLS = 10, ROWS = 20, S = 20;
  const cv = root.querySelector('.gboard'), g = cv.getContext('2d');
  const nv = root.querySelector('.gnext'), ng = nv.getContext('2d');
  const hg = root.querySelector('.ghold').getContext('2d');
  const out = k => root.querySelector(`[data-g="${k}"]`);
  const SHAPES = {
    I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], J:[[1,0,0],[1,1,1],[0,0,0]], L:[[0,0,1],[1,1,1],[0,0,0]],
    O:[[1,1],[1,1]], S:[[0,1,1],[1,1,0],[0,0,0]], T:[[0,1,0],[1,1,1],[0,0,0]], Z:[[1,1,0],[0,1,1],[0,0,0]]
  };
  const COL = { I:'#5dcaa5', J:'#7c83fd', L:'#ff9b85', O:'#ffc857', S:'#8fd16a', T:'#c48bf2', Z:'#ff6b81' };
  let best = 0; try { best = +localStorage.getItem('blockdrop-best') || 0; } catch {}
  let board, cur, next, held, canHold, bag, score, lines, level, over, paused, acc, last;

  const rot = (m, dir) => dir > 0 ? m[0].map((_, i) => m.map(r => r[i]).reverse()) : m[0].map((_, i) => m.map(r => r[r.length - 1 - i]));
  const take = () => { if (!bag || !bag.length) { bag = Object.keys(SHAPES); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop(); };
  const spawn = k => ({ k, m: SHAPES[k].map(r => r.slice()), x: Math.floor((COLS - SHAPES[k][0].length) / 2), y: k === 'I' ? -1 : 0 });
  const fits = (m, x, y) => m.every((r, j) => r.every((v, i) => !v || (x + i >= 0 && x + i < COLS && y + j < ROWS && (y + j < 0 || !board[y + j][x + i]))));

  function reset(){
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    bag = null; next = take(); cur = spawn(take()); held = null; canHold = true;
    score = 0; lines = 0; level = 1; over = false; paused = false; acc = 0; last = performance.now();
    out('pause').textContent = 'Pause'; hud(); draw();
  }
  function hud(){ out('score').textContent = score.toLocaleString(); out('lines').textContent = lines; out('level').textContent = level; out('best').textContent = best.toLocaleString(); }

  function lock(){
    cur.m.forEach((r, j) => r.forEach((v, i) => { if (v && cur.y + j >= 0) board[cur.y + j][cur.x + i] = cur.k; }));
    if (cur.m.some((r, j) => r.some(v => v && cur.y + j < 0))) return end();
    let n = 0;
    for (let y = ROWS - 1; y >= 0; y--) if (board[y].every(Boolean)) { board.splice(y, 1); board.unshift(Array(COLS).fill(null)); n++; y++; }
    const lv = level;
    if (n) { score += [0, 100, 300, 500, 800][n] * level; lines += n; level = Math.floor(lines / 10) + 1; SFX.play('line', n); } else SFX.play('lock');
    if (level > lv) setTimeout(() => SFX.play('level'), 260);
    cur = spawn(next); next = take(); canHold = true;
    if (!fits(cur.m, cur.x, cur.y)) end();
    hud();
  }
  function end(){
    over = true;
    SFX.play('over');
    if (score > best) { best = score; try { localStorage.setItem('blockdrop-best', best); } catch {} }
    hud();
  }
  function move(dx, dy){
    if (fits(cur.m, cur.x + dx, cur.y + dy)) { cur.x += dx; cur.y += dy; return true; }
    if (dy) lock();
    return false;
  }
  function turn(dir){
    const m = rot(cur.m, dir);
    for (const k of [0, -1, 1, -2, 2]) if (fits(m, cur.x + k, cur.y)) { cur.m = m; cur.x += k; SFX.play('rotate'); return; }
  }
  function act(k){
    if (over) { if (k === 'new' || k === 'drop') reset(); return; }
    if (k === 'pause') { paused = !paused; out('pause').textContent = paused ? 'Resume' : 'Pause'; last = performance.now(); draw(); return; }
    if (paused) return;
    if (k === 'left') { if (move(-1, 0)) SFX.play('move'); }
    else if (k === 'right') { if (move(1, 0)) SFX.play('move'); }
    else if (k === 'down') { if (move(0, 1)) { score += 1; SFX.play('tick'); } acc = 0; }
    else if (k === 'rot') turn(1);
    else if (k === 'rotb') turn(-1);
    else if (k === 'hold') {
      if (!canHold) return;
      const k2 = cur.k;
      if (held) cur = spawn(held); else { cur = spawn(next); next = take(); }
      held = k2; canHold = false; acc = 0; SFX.play('hold');
      if (!fits(cur.m, cur.x, cur.y)) end();
    }
    else if (k === 'drop') { SFX.play('drop'); let d = 0; while (fits(cur.m, cur.x, cur.y + 1)) { cur.y++; d++; } score += d * 2; lock(); }
    hud(); draw();
  }

  function cell(c, x, y, col, s = S){
    c.fillStyle = col; c.fillRect(x, y, s, s);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, s, 3); c.fillRect(x, y, 3, s);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, y + s - 3, s, 3); c.fillRect(x + s - 3, y, 3, s);
  }
  function draw(){
    g.fillStyle = '#0d1020'; g.fillRect(0, 0, 200, 400);
    g.fillStyle = '#161a33';
    for (let x = 1; x < COLS; x++) g.fillRect(x * S, 0, 1, 400);
    for (let y = 1; y < ROWS; y++) g.fillRect(0, y * S, 200, 1);
    board.forEach((r, y) => r.forEach((k, x) => k && cell(g, x * S, y * S, COL[k])));
    if (!over) {
      let gy = cur.y; while (fits(cur.m, cur.x, gy + 1)) gy++;
      g.strokeStyle = COL[cur.k]; g.lineWidth = 2;
      cur.m.forEach((r, j) => r.forEach((v, i) => v && gy + j >= 0 && g.strokeRect((cur.x + i) * S + 2, (gy + j) * S + 2, S - 4, S - 4)));
      cur.m.forEach((r, j) => r.forEach((v, i) => v && cur.y + j >= 0 && cell(g, (cur.x + i) * S, (cur.y + j) * S, COL[cur.k])));
    }
    preview(ng, next, false);
    preview(hg, held, !canHold);
    const banner = over ? ['GAME OVER', 'Space or New game'] : paused || win.classList.contains('inactive') || win.classList.contains('min') ? ['PAUSED', paused ? 'Press P' : 'Click to resume'] : null;
    if (banner) {
      g.fillStyle = 'rgba(8,10,24,.78)'; g.fillRect(0, 150, 200, 90);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 22px Tahoma, Verdana, sans-serif'; g.fillText(banner[0], 100, 192);
      g.font = '12px Tahoma, Verdana, sans-serif'; g.fillStyle = '#aab0e8'; g.fillText(banner[1], 100, 216);
    }
  }

  function preview(c, k, dim){
    c.fillStyle = '#0d1020'; c.fillRect(0, 0, 80, 80);
    if (!k) return;
    const m = SHAPES[k], s = 16, ox = (80 - m[0].length * s) / 2, oy = (80 - m.length * s) / 2 + (k === 'I' ? 0 : 6);
    c.globalAlpha = dim ? .35 : 1;
    m.forEach((r, j) => r.forEach((v, i) => v && cell(c, ox + i * s, oy + j * s, COL[k], s)));
    c.globalAlpha = 1;
  }

  function frame(now){
    if (!root.isConnected) return;
    const idle = over || paused || win.classList.contains('inactive') || win.classList.contains('min');
    if (idle) last = now;
    else {
      acc += now - last; last = now;
      const speed = Math.max(70, 800 - (level - 1) * 70);
      while (acc >= speed && !over) { acc -= speed; move(0, 1); }
      draw();
    }
    requestAnimationFrame(frame);
  }

  const KEYS = { ArrowLeft:'left', ArrowRight:'right', ArrowDown:'down', ArrowUp:'rot', x:'rot', X:'rot', z:'rotb', Z:'rotb',  ' ':'drop', c:'hold', C:'hold', Shift:'hold', p:'pause', P:'pause', Enter:'new' };
  root.addEventListener('keydown', e => { const k = KEYS[e.key]; if (!k) return; e.preventDefault(); if (k === 'new' && !over) return; act(k); });
  root.addEventListener('pointerdown', () => setTimeout(() => root.focus({ preventScroll:true }), 0));
  out('pause').addEventListener('click', () => { act('pause'); root.focus(); });
  out('new').addEventListener('click', () => { reset(); root.focus(); });
  root.querySelectorAll('[data-k]').forEach(b => {
    let rep;
    const stop = () => clearInterval(rep);
    b.addEventListener('pointerdown', e => { e.preventDefault(); const k = b.dataset.k; act(k); if (k === 'left' || k === 'right' || k === 'down') rep = setInterval(() => act(k), 110); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, stop));
  });
  reset(); root.focus(); requestAnimationFrame(frame);
}
