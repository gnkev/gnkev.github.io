/* Pixelated, dithered wallpaper (procedural landscape, or wallpaper.jpg if present). */

/* ---------- pixelated wallpaper ----------
   Drop a photo named wallpaper.jpg next to index.html and it gets crushed the same way.
   Without one, a landscape is drawn procedurally. Tune the look here: */
const WALL = { photo:'wallpaper.jpg', pixel:6, levels:8, fps:4 };
{
  const cv = document.getElementById('wall'), ctx = cv.getContext('2d', { willReadFrequently:true });
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const B = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let W = 0, H = 0, img = null, t = 0, timer = null;

  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, o = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); f *= 2; a *= .5; } return s; };
  const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  const sstep = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  const SUN = [.68, .34], HZ = .62;
  const ridge = x => { const n = 1 - Math.abs(2 * fbm(x, 1.3, 5) - 1); return n * n; };

  function above(u, v){
    const d = Math.hypot((u - SUN[0]) * W / H, v - SUN[1]);
    let c = v < .3 ? mix([22, 52, 128], [78, 132, 214], v / .3) : mix([78, 132, 214], [250, 196, 130], sstep(.3, HZ, v));
    c = mix(c, [255, 236, 180], Math.max(0, 1 - d * 3.2) * .9);
    if (d < .045) c = [255, 248, 222];
    const cl = sstep(.5, .78, fbm(u * 3.2 + t * .02, v * 9, 5)) * (1 - sstep(.35, .55, v));
    if (cl > 0) {
      const shade = fbm(u * 3.2 + t * .02, v * 9 + .25, 3);
      const lit = mix([150, 140, 170], [255, 226, 200], Math.max(0, 1 - d * 1.6));
      c = mix(c, mix(lit, [110, 105, 135], sstep(.45, .75, shade) * .6), cl);
    }
    const m1 = .47 - .17 * ridge(u * 2.3 + 3);
    if (v > m1) {
      const snow = v < m1 + .025 + .02 * noise(u * 40, 3) && m1 < .36;
      c = snow ? mix([236, 226, 230], c, .25) : mix([112, 126, 172], c, .3);
    }
    const m2 = .53 - .11 * ridge(u * 3.6 + 11);
    if (v > m2) { const r = fbm(u * 22, v * 22, 3); c = mix([58, 70, 106], [150, 128, 130], r * Math.max(0, 1 - d * 1.4) * 1.2); }
    const m3 = .575 + .035 * fbm(u * 9 + 21, 7.3);
    if (v > m3) c = mix([30, 58, 40], [70, 100, 56], fbm(u * 30, v * 30, 2));
    return c;
  }

  function scene(u, v){
    const side = u < .24 ? (.24 - u) / .24 : u > .86 ? (u - .86) / .14 : 0;
    if (side > 0) {
      const col = Math.floor(u * 46), f = u * 46 - col, sp = 1 - Math.abs(f - .5) * 2;
      const top = .86 - (.03 + .36 * side) * (.6 + .4 * hash(col, 7)) * (.35 + .65 * sp);
      if (v > top) return mix([14, 30, 22], [40, 62, 40], noise(u * 80, v * 60) * .6);
    }
    if (v < HZ) return above(u, v);
    const shore = .83 + .035 * fbm(u * 6 + 40, 2.2);
    if (v > shore) {
      const g = fbm(u * 40, v * 25, 3), k = (v - shore) / (1 - shore);
      return mix(mix([92, 128, 52], [196, 168, 84], g * .5), [30, 48, 22], k * .7);
    }
    const ripple = Math.sin(v * 140 - t * 1.5) * .006 * (v - HZ) * 6 + (noise(u * 60, v * 90 + t) - .5) * .01;
    const c = above(u + ripple, 2 * HZ - v - .004);
    const sparkle = Math.abs(u - SUN[0]) < .06 * (1 + (v - HZ) * 3) && noise(u * 90, v * 160 + t * 2) > .72;
    return sparkle ? [255, 240, 200] : mix(c, [20, 40, 70], .35 + (v - HZ) * .8);
  }

  function crush(data){
    const step = 255 / (WALL.levels - 1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, th = B[(x & 3) + (y & 3) * 4] / 16 - .5;
      for (let k = 0; k < 3; k++) data[i + k] = Math.max(0, Math.min(255, Math.round(data[i + k] / step + th) * step));
    }
  }

  function render(){
    const im = ctx.createImageData(W, H), d = im.data;
    if (img) {
      const s = Math.max(W / img.width, H / img.height);
      ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
      const src = ctx.getImageData(0, 0, W, H); crush(src.data); ctx.putImageData(src, 0, 0); return;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = scene(x / W, y / H), i = (y * W + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    crush(d); ctx.putImageData(im, 0, 0);
  }

  function size(){
    const r = cv.getBoundingClientRect();
    W = Math.max(64, Math.round(r.width / WALL.pixel)); H = Math.max(36, Math.round(r.height / WALL.pixel));
    cv.width = W; cv.height = H; render();
  }
  function loop(){
    clearInterval(timer);
    if (still || img) return;
    timer = setInterval(() => { if (!document.hidden) { t += 1 / WALL.fps; render(); } }, 1000 / WALL.fps);
  }

  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 150); });
  size(); loop();
  const p = new Image();
  p.onload = () => { img = p; size(); loop(); };
  p.src = WALL.photo;
}
