/* Leaf artwork, generated in code. The same textures are used for the 3D plant and for every picture in the app. */
const LEAF_W = 384, LEAF_H = 640;
const LEAF_LOOK = {
  healthy:  {base:'#3f6f2e', dark:'#274d1f', light:'#6a9a48', vein:'#9dbb74'},
  early:    {base:'#54792f', dark:'#36561f', light:'#87a04a', vein:'#a8b974'},
  septoria: {base:'#66803a', dark:'#445c26', light:'#96a557', vein:'#aab878'},
  bacterial:{base:'#4e7a33', dark:'#335620', light:'#7fa04a', vein:'#a4ba74'},
  late:     {base:'#53703a', dark:'#364f27', light:'#7a9150', vein:'#98a876'},
  mites:    {base:'#8a9147', dark:'#626b2f', light:'#b9b86c', vein:'#a9ad6e'},
  virus:    {base:'#5f8537', dark:'#416222', light:'#93a94c', vein:'#a6b56c'},
  wilt:     {base:'#4f7836', dark:'#345624', light:'#7f9c4c', vein:'#a2b674'},
  nitrogen: {base:'#c3b850', dark:'#a0963a', light:'#ddd276', vein:'#dcd490'},
  magnesium:{base:'#cfbf52', dark:'#b3a03c', light:'#e2d67c', vein:'#5c8438', green:'#4c7a33', wide:17},
  iron:     {base:'#ded793', dark:'#c4bd74', light:'#eeeab8', vein:'#6f9450', green:'#6b9348', wide:5},
  water:    {base:'#9f9d47', dark:'#7a7a34', light:'#c0ba66', vein:'#bfbc7c'},
  roll:     {base:'#3f6f2e', dark:'#24481c', light:'#6a9a48', vein:'#9dbb74'},
  other:    {base:'#7d8a7c', dark:'#5f6c60', light:'#a0aca0', vein:'#b4beb2'},
  halo:     {base:'#54792f', dark:'#36561f', light:'#87a04a', vein:'#a8b974'},
  under:    {base:'#84a06c', dark:'#678353', light:'#a5bb8c', vein:'#c3d0a8'},
  limp:     {base:'#6b8046', dark:'#4d6030', light:'#8f9f62', vein:'#a9b482'},
  dry:      {base:'#8f8a48', dark:'#6b6430', light:'#b3a862', vein:'#b8ad78'}
};
Object.assign(LEAF_LOOK, {
  thirst:   {base:'#8c9150', dark:'#68703a', light:'#aeb072', vein:'#b5b67e'},
  aphid:    {base:'#5a8a3a', dark:'#3c6627', light:'#90b35c', vein:'#a9c47c'},
  powder:   {base:'#557f3b', dark:'#3a5f29', light:'#84a656', vein:'#a5bb7c'},
  pepperdust:{base:'#55803a', dark:'#3a5f28', light:'#8ea553', vein:'#a6b974'},
  mosaic:   {base:'#5b8a39', dark:'#39602a', light:'#b9c25c', vein:'#a9bd74'},
  age:      {base:'#cdb64c', dark:'#a88f36', light:'#e2cf78', vein:'#d9cb8c'},
  frogeye:  {base:'#53803a', dark:'#365826', light:'#84a454', vein:'#a5b876'},
  thrips:   {base:'#6c8a42', dark:'#4c672d', light:'#9dae66', vein:'#adb97c'},
  downy:    {base:'#5a8238', dark:'#3c5f28', light:'#8ca451', vein:'#a5b874'},
  angular:  {base:'#53803a', dark:'#375a27', light:'#84a252', vein:'#a5ba76'},
  wiltall:  {base:'#66803f', dark:'#48602c', light:'#8d9d5c', vein:'#a6b27a'},
  blackspot:{base:'#7f8f3a', dark:'#546827', light:'#c0b34c', vein:'#b3b86c'},
  rust:     {base:'#6a8638', dark:'#486227', light:'#a5a94e', vein:'#aeb670'},
  dim:      {base:'#a9b762', dark:'#8a9a4a', light:'#c8d18c', vein:'#d0d8a4'},
  sunburn:  {base:'#4c7a36', dark:'#335823', light:'#7fa050', vein:'#a5bc78'},
  tips:     {base:'#467634', dark:'#2d5422', light:'#74a04e', vein:'#a1bd78'},
  cotton:   {base:'#4f7d38', dark:'#355b26', light:'#82a454', vein:'#a5bd7a'},
  leafspot: {base:'#4e7a34', dark:'#345722', light:'#82a24e', vein:'#a5ba76'}
});
for (const k of ['web', 'fuzz', 'fly', 'grey', 'dust', 'orange', 'bugs', 'cottonunder', 'scar']) LEAF_LOOK[k] = LEAF_LOOK.under;


/* The outline of each plant's leaf. half(u) is the half width at height u (0 = base, 1 = tip),
   wide stretches it sideways, and notch pulls the base down into a heart shape. */
const between = (pts, u) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < u) i++; const [a, x] = pts[i - 1], [b, y] = pts[i], t = (u - a) / (b - a); return x + (y - x) * t * t * (3 - 2 * t); };
const OUTLINE = {
  tomato:{half:u => .5 * Math.pow(Math.sin(Math.PI * Math.pow(u, .74)), .82) * (.80 + .20 * Math.pow((u * 7.5) % 1, .8)), wide:1, notch:0},
  potato:{half:u => .47 * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .72), wide:1.06, notch:.03},
  chilli:{half:u => .5 * Math.pow(Math.sin(Math.PI * Math.pow(u, .66)), 1.12), wide:.84, notch:0},
  cucumber:{half:u => between([[0,.02],[.05,.27],[.14,.44],[.25,.5],[.37,.385],[.45,.375],[.57,.375],[.72,.19],[.84,.12],[1,0]], u) * (.94 + .06 * ((u * 19) % 1)), wide:1.6, notch:.21},
  rose:{half:u => .5 * Math.pow(Math.sin(Math.PI * Math.pow(u, .80)), .78) * (.90 + .10 * ((u * 17) % 1)), wide:1.04, notch:.02},
  house:{half:u => .5 * Math.pow(Math.sin(Math.PI * Math.pow(u, .60)), .84), wide:1.26, notch:.2}
};
const outline = () => OUTLINE[PLANTS[PLANT].shape];
const leafHalf = u => u <= 0 || u >= 1 ? 0 : outline().half(u);
const leafDip = u => { const t = Math.min(1, u / .27); return outline().notch * 4 * t * (1 - t); };   // how far the edge hangs below the midrib
const leafCache = {};
function leafTexture(kind) {
  const key = PLANT + kind; if (leafCache[key]) return leafCache[key];
  const L = LEAF_LOOK[kind], W = LEAF_W, H = LEAF_H, r = rng(kind.length * 977 + kind.charCodeAt(0) * 31 + kind.charCodeAt(1));
  const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const color = make(), bump = make(), c = color.getContext('2d'), b = bump.getContext('2d');
  const X = v => W / 2 + v * W, Y = u => H - u * H;
  const blob = (g, x, y, rad, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, rad); q.addColorStop(0, col); q.addColorStop(1, col + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.globalAlpha = 1; };
  c.fillStyle = L.base; c.fillRect(0, 0, W, H); b.fillStyle = '#8a8a8a'; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) blob(c, r() * W, r() * H, 14 + r() * 60, r() < .5 ? L.dark : L.light, .10 + r() * .14);
  // vein network
  const veins = [];
  for (let i = 0; i < 8; i++) { const u = .05 + i * .112; for (const s of [-1, 1]) { const u0 = u + (s > 0 ? .02 : 0), span = leafHalf(Math.min(.97, u0 + .1)) * 1.12; veins.push({s, u0, x1:s * span, u1:u0 + .10 + .05 * span}); } }
  const strokeVein = (g, w, col, a) => {
    g.strokeStyle = col; g.lineCap = 'round'; g.globalAlpha = a;
    for (const v of veins) { g.lineWidth = w; g.beginPath(); g.moveTo(X(0), Y(v.u0)); g.quadraticCurveTo(X(v.x1 * .55), Y(v.u0 + .025), X(v.x1), Y(v.u1)); g.stroke(); }
    g.lineWidth = w * 1.9; g.beginPath(); g.moveTo(X(0), H); g.lineTo(X(0), Y(.97)); g.stroke(); g.globalAlpha = 1;
  };
  const net = (g, col, a, w) => {
    const q = rng(77); g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = w;
    for (const v of veins) for (let k = 1; k < 7; k++) { const t = k / 7, x = v.x1 * t * .98, u = v.u0 + (v.u1 - v.u0) * t * t + .02 * t, d = k % 2 ? 1 : -1; g.beginPath(); g.moveTo(X(x), Y(u)); g.quadraticCurveTo(X(x + v.s * .015 + (q() - .5) * .03), Y(u + d * .025), X(x + v.s * .03 + (q() - .5) * .04), Y(u + d * (.042 + q() * .02))); g.stroke(); }
    g.globalAlpha = 1;
  };
  if (L.green) for (let k = 5; k > 0; k--) { strokeVein(c, L.wide * k * .62, L.green, .20); }
  net(c, L.vein, .34, 1.4); strokeVein(c, 2.6, L.vein, .8);
  for (let i = 0; i < 520; i++) blob(b, r() * W, r() * H, 5 + r() * 13, r() < .5 ? '#ffffff' : '#404040', .22);
  strokeVein(b, 11, '#4a4a4a', .5); strokeVein(b, 4, '#151515', .8); net(b, '#3a3a3a', .6, 2.4);
  // symptoms
  const N = q => { const a = q() * 6.283, d = Math.sqrt(q()) * (.7 + q() * .8); return Math.cos(a) * d; };
  const inside = (n, seed, gap, f, first) => { const q = rng(seed), list = []; let g = 0; if (first) { list.push(first); f(X(first[0]), Y(first[1]), q); } while (list.length < n && g++ < 5000) { const u = .06 + q() * .86, v = (q() * 2 - 1) * leafHalf(u) * .84; if (list.every(p => Math.hypot((p[0] - v) * W, (p[1] - u) * H) > gap)) { list.push([v, u]); f(X(v), Y(u), q); } } };
  const spot = (x, y, rad, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, rad); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.save(); c.translate(x, y); c.rotate(x); c.scale(1, .86); c.translate(-x, -y); c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill(); c.restore(); };
  if (kind === 'early') inside(8, 5, 92, (x, y, q) => spot(x, y, 30 + q() * 22, [[0,'#2c1a10'],[.13,'#6e4a2a'],[.2,'#3a2415'],[.29,'#82593a'],[.36,'#432a18'],[.45,'#8b6240'],[.53,'#4a2f1b'],[.6,'#7d6a30'],[.72,'rgba(214,190,70,.85)'],[1,'rgba(200,185,70,0)']]), [-.13, .5]);
  if (kind === 'halo') inside(9, 8, 84, (x, y, q) => spot(x, y, 36 + q() * 12, [[0,'#3a2415'],[.28,'#6b4527'],[.38,'#c9b23a'],[.7,'rgba(226,206,74,.9)'],[1,'rgba(226,206,74,0)']]));
  if (kind === 'septoria') inside(44, 9, 36, (x, y, q) => spot(x, y, 9 + q() * 6, [[0,'#d9ceb0'],[.45,'#c4b591'],[.58,'#4a3120'],[.74,'#3b2617'],[1,'rgba(90,80,40,0)']]));
  if (kind === 'bacterial') inside(56, 12, 32, (x, y, q) => spot(x, y, 10 + q() * 6, [[0,'#17110c'],[.34,'#2a1b10'],[.44,'rgba(190,172,60,.9)'],[1,'rgba(200,185,70,0)']]));
  if (kind === 'late') [[.24,.30,92],[-.22,.52,108],[.1,.80,96],[-.3,.22,70]].forEach(([v, u, s]) => { const q = rng(s); for (let i = 0; i < 26; i++) blob(c, X(v) + N(q) * s * .36, Y(u) + N(q) * s * .36, s * .55, '#6f7040', .5); for (let i = 0; i < 40; i++) blob(c, X(v) + N(q) * s * .3, Y(u) + N(q) * s * .3, s * .36, '#241812', .55); });
  if (kind === 'mites') inside(900, 3, 6, (x, y, q) => { c.fillStyle = `rgba(238,233,196,${.45 + q() * .45})`; c.beginPath(); c.arc(x, y, 1.3 + q() * 1.7, 0, 7); c.fill(); });
  if (kind === 'virus') for (let i = 0; i < 260; i++) { const u = r(), s = r() < .5 ? -1 : 1; blob(c, X(s * leafHalf(u) * (.82 + r() * .3)), Y(u), 20 + r() * 22, '#e0cc4c', .34); }
  if (kind === 'wilt') { for (let i = 0; i < 300; i++) blob(c, X(.05 + r() * .5), r() * H, 26 + r() * 34, '#d3b94a', .3); strokeVein(c, 2, '#b9a55c', .5); }
  if (kind === 'water' || kind === 'dry') for (let i = 0; i < (kind === 'dry' ? 300 : 150); i++) { const u = kind === 'dry' ? r() : .72 + r() * .3, s = r() < .5 ? -1 : 1; blob(c, X(s * leafHalf(u) * (kind === 'dry' ? .8 + r() * .35 : r())), Y(u), 14 + r() * 26, '#6d4420', .38); }
  if (kind === 'web') { const q = rng(4); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; for (let i = 0; i < 60; i++) { const u = .2 + q() * .6, a = q() * 6.3; c.beginPath(); c.moveTo(X((q() - .5) * .5), Y(u)); c.lineTo(X((q() - .5) * .6), Y(u + Math.cos(a) * .09)); c.stroke(); } inside(46, 6, 26, (x, y) => { c.fillStyle = '#8e3617'; c.beginPath(); c.ellipse(x, y, 3.6, 2.6, x, 0, 7); c.fill(); }); }
  if (kind === 'fuzz') [[.18,.36,90],[-.2,.6,110],[.05,.82,70]].forEach(([v, u, s]) => { const q = rng(s); for (let i = 0; i < 20; i++) blob(c, X(v) + N(q) * s * .36, Y(u) + N(q) * s * .36, s * .5, '#4d4a34', .35); for (let i = 0; i < 260; i++) blob(c, X(v) + N(q) * s * .42, Y(u) + N(q) * s * .42, 4 + q() * 9, '#ffffff', .5); });
  if (kind === 'fly') inside(17, 21, 60, (x, y, q) => { c.save(); c.translate(x, y); c.rotate(q() * 6.3); c.fillStyle = 'rgba(20,40,15,.35)'; c.beginPath(); c.ellipse(3, 5, 9, 13, 0, 0, 7); c.fill(); c.fillStyle = '#fbfbf4'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 4.4, 3, 4.4, 11, s * -.25, 0, 7); c.fill(); } c.fillStyle = '#d9c46a'; c.beginPath(); c.ellipse(0, -3, 2.6, 8, 0, 0, 7); c.fill(); c.restore(); });
  // blocks between two side veins, for diseases that cannot cross a vein
  const along = (v, t) => { const q = 1 - t; return [2 * q * t * v.x1 * .55 + t * t * v.x1, q * q * v.u0 + 2 * q * t * (v.u0 + .025) + t * t * v.u1]; };
  const block = (i, t0, t1, col, a, pad = .08) => {
    const v = veins[i], w = veins[i + 2]; if (!w) return; const q = rng(i * 53 + Math.round(t0 * 100)), p = [along(v, t0), along(v, t1), along(w, t1), along(w, t0)], cx = p.reduce((z, o) => z + o[0], 0) / 4, cy = p.reduce((z, o) => z + o[1], 0) / 4, line = [];
    p.forEach((o, k) => { const n = p[(k + 1) % 4]; for (let m = 0; m < 5; m++) line.push([o[0] + (n[0] - o[0]) * m / 5 + (q() - .5) * .016, o[1] + (n[1] - o[1]) * m / 5 + (q() - .5) * .011]); });
    c.fillStyle = col; for (let z = 0; z < 4; z++) { const k = pad + z * .06; c.globalAlpha = a * (.4 + z * .2); c.beginPath(); line.forEach(([x, u]) => c.lineTo(X(x + (cx - x) * k), Y(u + (cy - u) * k))); c.closePath(); c.fill(); } c.globalAlpha = 1;
  };
  const patches = (list, f) => list.forEach(([v, u, s]) => { const q = rng(Math.round(s * 7 + u * 100)); f(X(v), Y(u), s, q); });
  const tufts = (x, y, s, q, n, col, a = .5, k = .42) => { for (let i = 0; i < n; i++) blob(c, x + N(q) * s * k, y + N(q) * s * k, 4 + q() * 9, col, a); };
  const bug = (x, y, a, k, body) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.strokeStyle = 'rgba(30,40,15,.8)'; c.lineWidth = 1; for (const s of [-1, 1]) for (const d of [-3, 1, 5]) { c.beginPath(); c.moveTo(0, d); c.lineTo(s * 9, d + s * d * .3 - 2); c.stroke(); } c.fillStyle = 'rgba(15,30,10,.35)'; c.beginPath(); c.ellipse(2, 3, 6, 9, 0, 0, 7); c.fill(); c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, 5.4, 8.4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,230,.45)'; c.beginPath(); c.ellipse(-1.6, -2, 1.6, 3.4, .2, 0, 7); c.fill(); c.restore(); };
  const edge = (n, reach, col, a, from = 0) => { for (let i = 0; i < n; i++) { const u = from + r() * (1 - from), s = r() < .5 ? -1 : 1; blob(c, X(s * leafHalf(u) * (1 - r() * reach)), Y(u), 12 + r() * 20, col, a); } };
  if (kind === 'thirst') { edge(230, .22, '#8a5a2c', .4); edge(80, .1, '#5e3a1c', .45, .55); }
  if (kind === 'age') { edge(150, .3, '#8a5f2c', .32); inside(26, 31, 40, (x, y, q) => blob(c, x, y, 10 + q() * 14, '#8a5f2c', .3)); }
  if (kind === 'dim') { for (let i = 0; i < 70; i++) blob(c, r() * W, r() * H, 40 + r() * 50, '#d6d68e', .14); }
  if (kind === 'aphid') { inside(18, 14, 60, (x, y, q) => blob(c, x, y, 12 + q() * 14, '#f4f7d2', .5)); const q = rng(6); for (let i = 0; i < 34; i++) { const u = .12 + q() * .7, side = q() < .5 ? -1 : 1; bug(X(side * (.02 + q() * q() * .16)), Y(u), q() * 6.3, 1 + q() * .7, q() < .7 ? '#a9c94f' : '#8fb23e'); } }
  if (kind === 'powder') { patches([[.2,.32,120],[-.2,.52,140],[.14,.68,120],[-.16,.22,96],[.02,.86,90],[.04,.45,80]], (x, y, s, q) => { for (let i = 0; i < 16; i++) blob(c, x + N(q) * s * .3, y + N(q) * s * .3, s * .5, '#f1f3ea', .34); tufts(x, y, s, q, 220, '#ffffff', .4); }); }
  if (kind === 'pepperdust') patches([[.2,.3,96],[-.2,.52,110],[.12,.74,86]], (x, y, s, q) => { for (let i = 0; i < 18; i++) blob(c, x + N(q) * s * .3, y + N(q) * s * .3, s * .5, '#dccb52', .3); for (let i = 0; i < 6; i++) blob(c, x + N(q) * s * .15, y + N(q) * s * .15, s * .2, '#8a6a34', .3); });
  if (kind === 'mosaic') { for (let i = 0; i < veins.length; i++) { const q = rng(i + 40); for (let k = 0; k < 4; k++) if (q() < .55) block(i, .08 + k * .22, .3 + k * .22, q() < .7 ? '#d9cf58' : '#2f5726', .55, .02); } for (let i = 0; i < 90; i++) blob(c, r() * W, r() * H, 16 + r() * 30, r() < .6 ? '#dbd163' : '#2c5324', .3); strokeVein(c, 2.2, L.vein, .6); }
  if (kind === 'frogeye') inside(13, 17, 74, (x, y, q) => spot(x, y, 26 + q() * 12, [[0,'#e6e0d2'],[.3,'#cfc6b2'],[.4,'#5a3a24'],[.52,'#4a2c1a'],[.6,'rgba(222,200,76,.9)'],[1,'rgba(222,200,76,0)']]), [-.12, .5]);
  if (kind === 'thrips' || kind === 'scar') { const q = rng(23); for (let i = 0; i < 90; i++) { const u = .08 + q() * .84, v = (q() * 2 - 1) * leafHalf(u) * .85; c.save(); c.translate(X(v), Y(u)); c.rotate(q() * 3); c.globalAlpha = .5 + q() * .3; c.fillStyle = q() < .6 ? '#d9d6bd' : '#94713f'; c.beginPath(); c.ellipse(0, 0, 2 + q() * 4, 8 + q() * 18, 0, 0, 7); c.fill(); c.restore(); } inside(60, 2, 20, (x, y) => { c.fillStyle = '#20190f'; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill(); }); }
  if (kind === 'downy') { const q = rng(12); for (let i = 0; i < veins.length; i++) for (let k = 0; k < 4; k++) if (q() < .52) { const t = .06 + k * .23; block(i, t, t + .22, '#dcc94a', .92, .05); if (q() < .45) block(i, t + .04, t + .17, '#8d6431', .75, .25); } strokeVein(c, 2.2, L.vein, .7); }
  if (kind === 'angular') { const q = rng(19); for (let i = 0; i < veins.length; i++) for (let k = 0; k < 6; k++) if (q() < .4) { const t = .06 + k * .15; block(i, t, t + .13, '#d5c763', .8, .1); block(i, t + .01, t + .12, '#7d5a30', .95, .3); if (q() < .6) block(i, t + .02, t + .11, '#ece9dc', 1, .5); } }
  if (kind === 'blackspot') { for (let i = 0; i < 60; i++) blob(c, r() * W, r() * H, 40 + r() * 50, '#dcc64a', .22); inside(12, 27, 82, (x, y, q) => { const R = 22 + q() * 14; for (let i = 0; i < 90; i++) { const a = q() * 6.3, d = R * (.6 + q() * .7); c.strokeStyle = 'rgba(24,18,14,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * R * .4, y + Math.sin(a) * R * .4); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.stroke(); } blob(c, x, y, R * 1.15, '#17110d', .9); blob(c, x, y, R * .9, '#17110d', .9); }, [-.1, .5]); }
  if (kind === 'rust' || kind === 'orange') inside(kind === 'rust' ? 40 : 64, 33, kind === 'rust' ? 40 : 32, (x, y, q) => { const R = 7 + q() * 6; if (kind === 'rust') blob(c, x, y, R * 2.6, '#e0c64a', .7); blob(c, x, y, R * 1.7, '#c2621b', .7); c.fillStyle = '#d9731f'; c.beginPath(); c.arc(x, y, R * .62, 0, 7); c.fill(); c.fillStyle = 'rgba(255,214,140,.7)'; c.beginPath(); c.arc(x - R * .2, y - R * .2, R * .22, 0, 7); c.fill(); });
  if (kind === 'sunburn') patches([[.14,.46,140],[.12,.70,96],[-.24,.3,60]], (x, y, s, q) => { for (let i = 0; i < 30; i++) blob(c, x + N(q) * s * .3, y + N(q) * s * .36, s * .42, '#e6d9b4', .55); for (let i = 0; i < 12; i++) blob(c, x + N(q) * s * .3, y + N(q) * s * .3, s * .2, '#b98f56', .35); });
  if (kind === 'tips') { for (let i = 0; i < 70; i++) { const u = .84 + r() * .16; blob(c, X((r() * 2 - 1) * Math.max(.05, leafHalf(u))), Y(u), 20 + r() * 26, '#7a4c26', .5); } edge(130, .1, '#8a5a2c', .45, .4); }
  if (kind === 'cotton' || kind === 'cottonunder') { const q = rng(15); for (let i = 0; i < 9; i++) { const v = veins[Math.floor(q() * veins.length)], [x, u] = along(v, q() * .3), s = 26 + q() * 22; blob(c, X(x) + 3, Y(u) + 6, s, '#1d2c14', .4); tufts(X(x), Y(u), s, q, 70, '#ffffff', .85, .4); } for (let i = 0; i < 9; i++) { const u = .1 + q() * .75, v = (q() * 2 - 1) * leafHalf(u) * .5; c.fillStyle = 'rgba(20,20,8,.4)'; c.beginPath(); c.ellipse(X(v) + 2, Y(u) + 3, 8, 11, .3, 0, 7); c.fill(); c.fillStyle = '#8a5a30'; c.beginPath(); c.ellipse(X(v), Y(u), 7, 10, .3, 0, 7); c.fill(); c.fillStyle = 'rgba(255,230,190,.45)'; c.beginPath(); c.ellipse(X(v) - 2, Y(u) - 3, 2, 4, .3, 0, 7); c.fill(); } }
  if (kind === 'leafspot') inside(15, 41, 70, (x, y, q) => spot(x, y, 20 + q() * 16, [[0,'#2c1c10'],[.42,'#4a2f1a'],[.5,'#3a2314'],[.6,'rgba(218,198,72,.9)'],[1,'rgba(218,198,72,0)']]), [-.1, .5]);
  if (kind === 'grey') { const q = rng(13); for (let i = 0; i < veins.length; i++) for (let k = 0; k < 4; k++) if (q() < .5) { const t = .06 + k * .23, m = along(veins[i], t + .11), w = veins[i + 2]; if (!w) continue; const n = along(w, t + .11); block(i, t, t + .22, '#7d7a72', .55, .06); tufts(X((m[0] + n[0]) / 2), Y((m[1] + n[1]) / 2), 48, q, 60, q() < .5 ? '#6d6472' : '#a7a0ac', .55, .32); } }
  if (kind === 'dust') patches([[.18,.34,100],[-.2,.56,116],[.06,.78,84]], (x, y, s, q) => { for (let i = 0; i < 14; i++) blob(c, x + N(q) * s * .3, y + N(q) * s * .3, s * .5, '#efece0', .3); tufts(x, y, s, q, 200, '#fffdf4', .45); tufts(x, y, s, q, 30, '#a88a5c', .35); });
  if (kind === 'bugs') { const q = rng(16); for (let i = 0; i < 62; i++) { const u = .12 + q() * .74, side = q() < .5 ? -1 : 1; bug(X(side * (.02 + q() * q() * .26)), Y(u), q() * 6.3, 1.1 + q() * .9, ['#b7d25c','#8fae3c','#5f7a2c'][Math.floor(q() * 3)]); } }
  return leafCache[key] = {color, bump};
}

// A flat, shaded leaf picture as an image address. view: 'leaf' (lying), 'up' (standing) or 'zoom' (close-up)
const picCache = {};
function leafPicture(kind, view = 'leaf') {
  const key = PLANT + kind + view; if (picCache[key]) return picCache[key];
  const t = leafTexture(kind), out = document.createElement('canvas'), g = out.getContext('2d');
  if (view === 'zoom') { out.width = 360; out.height = 216; g.save(); g.translate(180, 108); g.rotate(Math.PI / 2); g.drawImage(t.color, 74, 190, 144, 240, -108, -180, 216, 360); g.restore(); const v = g.createLinearGradient(0, 0, 0, 216); v.addColorStop(0, 'rgba(255,255,240,.16)'); v.addColorStop(1, 'rgba(0,10,0,.24)'); g.fillStyle = v; g.fillRect(0, 0, 360, 216); return picCache[key] = out.toDataURL('image/jpeg', .85); }
  const up = view === 'up'; out.width = up ? 300 : 440; out.height = up ? 440 : 250;
  const O = outline(), narrow = {roll:.42, virus:.72, thrips:.7, thirst:.72}[kind] || 1, sag = Math.max(0, O.notch * .62 - .05), full = (up ? 400 : 408) / (1 + sag), W0 = full * .6 * narrow * O.wide, fit = Math.min(1, (up ? 276 : 226) / W0), H = full * fit, W = W0 * fit;
  g.translate(out.width / 2, out.height / 2); if (!up) g.rotate(Math.PI / 2 - .04); g.translate(0, -H * sag / 2); if (kind === 'limp') { g.rotate(.42); g.scale(.8, .8); }
  const path = () => { g.beginPath(); for (const s of [1, -1]) for (let k = 0; k <= 150; k++) { const u = (s > 0 ? k : 150 - k) / 150; g.lineTo(s * leafHalf(u) * W, H / 2 - (u - leafDip(u)) * H); } g.closePath(); };
  g.save(); g.shadowColor = 'rgba(10,25,15,.38)'; g.shadowBlur = 14; g.shadowOffsetX = up ? 5 : 2; g.shadowOffsetY = 8; path(); g.fillStyle = LEAF_LOOK[kind].base; g.fill(); g.restore();
  g.save(); path(); g.clip(); g.drawImage(t.color, -W / 2, -H / 2, W, H * (1 + O.notch * .7));
  let s = g.createLinearGradient(-W / 2, 0, W / 2, 0); s.addColorStop(0, 'rgba(0,15,0,.42)'); s.addColorStop(.3, 'rgba(0,15,0,.06)'); s.addColorStop(.49, 'rgba(0,15,0,.34)'); s.addColorStop(.52, 'rgba(255,255,225,.26)'); s.addColorStop(.75, 'rgba(255,255,225,.10)'); s.addColorStop(1, 'rgba(0,15,0,.22)');
  g.fillStyle = s; g.fillRect(-W / 2, -H / 2, W, H * (1 + O.notch));
  if (kind === 'roll') { s = g.createLinearGradient(-W / 2, 0, W / 2, 0); s.addColorStop(0, 'rgba(190,215,140,.7)'); s.addColorStop(.28, 'rgba(120,160,80,.2)'); s.addColorStop(.42, 'rgba(0,12,0,.7)'); s.addColorStop(.58, 'rgba(0,12,0,.7)'); s.addColorStop(.72, 'rgba(120,160,80,.2)'); s.addColorStop(1, 'rgba(190,215,140,.7)'); g.fillStyle = s; g.fillRect(-W / 2, -H / 2, W, H); }
  g.restore();
  return picCache[key] = out.toDataURL('image/png');
}

// Out-of-focus foliage, painted once and used as the dark backdrop
function foliage(w, h, seed = 5) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), r = rng(seed);
  const s = g.createLinearGradient(0, 0, w * .4, h); s.addColorStop(0, '#2c4a35'); s.addColorStop(.5, '#173324'); s.addColorStop(1, '#0c1d15'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  const soft = (x, y, rx, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, rx); q.addColorStop(0, col); q.addColorStop(.7, col); q.addColorStop(1, col + '00'); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.globalAlpha = 1; };
  for (let i = 0; i < 90; i++) soft(r() * w, r() * h, w * (.04 + r() * .13), ['#0f2a1b','#1f4a2d','#2f5f36','#173a28'][i % 4], .10 + r() * .16);
  for (let i = 0; i < 34; i++) { const y = Math.pow(r(), 1.7) * h * .8; soft(w * (.35 + r() * .65), y, w * (.008 + r() * .032), ['#a9bf6a','#d8d08a','#7fa55a','#c9d8a0'][i % 4], .05 + r() * .12); }
  return cv.toDataURL('image/jpeg', .82);
}
