/* The 3D plant. Each large leaf is one suspect. swap() builds whichever plant is chosen.
   Every leaf has a "fall" value from 0 (on the plant) to 1 (on the ground), so it can wither, drop and grow back. */
function createPlant() {
  const T = window.THREE; if (!T) return null;
  let renderer;
  try { renderer = new T.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'}); } catch { return null; }
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .1, 80);

  /* light: warm sun from the upper left, cool sky fill, and soft reflections */
  const room = new T.Scene(); room.add(new T.Mesh(new T.SphereGeometry(10, 16, 12), new T.MeshBasicMaterial({color:0x2c4030, side:T.BackSide})));
  [[-5,6,4,0xfff2d2,3.2],[6,3,3,0xbfe0ff,1.6],[0,8,-3,0xffffff,2.2]].forEach(([x, y, z, col, k]) => { const m = new T.Mesh(new T.PlaneGeometry(5, 5), new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k), side:T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); });
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, .04).texture;
  scene.add(new T.HemisphereLight(0xe4f0ff, 0x35402a, .75));
  const sun = new T.DirectionalLight(0xffe7ba, 2.35); sun.position.set(-5, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, {left:-5, right:5, top:8, bottom:-3, near:1, far:26}); sun.target.position.set(0, 2.6, 0); scene.add(sun, sun.target);
  const rim = new T.DirectionalLight(0xbfe0d0, 1.5); rim.position.set(6, 5, -7); scene.add(rim);

  /* how each problem bends the leaf */
  const SHAPE = {roll:{fold:1.5, curl:1, w:.95}, virus:{fold:.55, curl:0, w:.78, ruffle:2.4}, wilt:{droop:.62}, water:{droop:.55}, mites:{ruffle:.7}, late:{ruffle:1.6, droop:.34},
    thirst:{fold:.95, droop:.66, w:.86, ruffle:1.6}, wiltall:{droop:.85, fold:.5}, aphid:{fold:.7, ruffle:2.4, droop:.4}, thrips:{fold:.95, ruffle:3.2, w:.82}, mosaic:{ruffle:2, fold:.5}, age:{droop:.5}, tips:{ruffle:1.4}, dim:{droop:.42}, downy:{ruffle:1.5}};
  /* ---------- One plant: stem, a leaf for every suspect, and its fruit or flowers. Built again when another plant is chosen ---------- */
  function grow() {
    const kindOf = PLANTS[PLANT].shape, plant = new T.Group(), geos = {}, mats = [], O = outline();
    /* leaflet: a grid bent into a real leaf shape */
    const leaflet = kind => {
      if (geos[kind]) return geos[kind];
      const {fold = .26, curl = 0, w = 1, ruffle = 1, droop = .22} = SHAPE[kind] || {}, R = 60, C = 10, pos = [], uv = [], idx = [];
      for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) {
        const u = i / R, v = j / C * 2 - 1, h = Math.max(.004, leafHalf(Math.min(.998, Math.max(.002, u)))), hw = h * w * .92 * O.wide;
        let x = v * hw, z = Math.abs(v) * hw * fold * .8 / Math.sqrt(O.wide) + .022 * ruffle * Math.sin(u * 21 + v * 3) * v * v;
        if (curl) { const a = v * 2.35; x = Math.sin(a) * hw / 1.5; z = (1 - Math.cos(a)) * hw / 1.35; }
        z -= droop * u * u; pos.push(x, u * (1 - droop * .22 * u) - leafDip(u) * Math.pow(Math.abs(v), 1.4), z); uv.push(.5 + v * h, u);
      }
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const a = i * (C + 1) + j, b = a + C + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      return geos[kind] = g;
    };
    const leafMaterial = kind => {
      const t = leafTexture(kind), map = new T.CanvasTexture(t.color), bump = new T.CanvasTexture(t.bump);
      map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
      const m = new T.MeshStandardMaterial({map, bumpMap:bump, bumpScale:1.4, roughness:{house:.36, rose:.5, chilli:.5}[kindOf] || .62, metalness:0, side:T.DoubleSide, envMapIntensity:.7, emissive:0xffffff, emissiveMap:map, emissiveIntensity:.035}); mats.push(m); return m;
    };
    const plain = (color, roughness = .7, more) => { const m = new T.MeshPhysicalMaterial({color, roughness, envMapIntensity:.6, ...more}); mats.push(m); return m; };
    const stalk = plain({rose:0x5a6b3a, chilli:0x57813a, potato:0x64863f}[kindOf] || 0x5d7f3c);
    const tube = (points, r0, seg = 14) => new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), seg, r0, 7);
    const put = (geo, mat, x = 0, y = 0, z = 0, to = plant) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; };

    /* main stem */
    const line = new T.CatmullRomCurve3([[0,-.3,0],[.10,.9,.04],[-.06,2.2,-.05],[.09,3.6,.04],[-.03,4.9,0],[.05,6.0,.05]].map(p => new T.Vector3(...p)));
    { const geo = new T.TubeGeometry(line, 60, {cucumber:.06, house:.07}[kindOf] || .085, 10), p = geo.attributes.position, q = new T.Vector3(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const t = Math.min(1, Math.max(0, q.y / 6)), c = line.getPointAt(Math.min(1, Math.max(0, (q.y + .3) / 6.35))), k = 1.15 - .62 * t; p.setXYZ(i, c.x + (q.x - c.x) * k, q.y, c.z + (q.z - c.z) * k); } geo.computeVertexNormals(); put(geo, stalk); }

    /* one suspect's foliage, lying in its own plane and facing the viewer: a leaf of five leaflets, a sprig of three leaves, or one large leaf */
    const LAYOUT = {tomato:[[1.58,.08,-1.62,1.12],[1.30,.10,-.66,.80],[1.24,.08,-2.50,.80],[.72,.12,-.50,.60],[.66,.10,-2.64,.60]], rose:[[1.58,.08,-1.60,.98],[1.30,.10,-.62,.82],[1.24,.08,-2.52,.82],[.72,.12,-.52,.68],[.66,.10,-2.62,.68]], chilli:[[1.05,.10,-1.62,1.46],[.86,.11,-.50,1.12],[.70,.10,-2.66,1.12]], cucumber:[[1.22,.06,-1.60,1.42]], house:[[1.2,.06,-1.60,1.36]]};
    const compound = (kind, mat, size = 1, near = false) => {   // near: a shorter stalk, so neighbouring large leaves do not hide each other
      const g = new T.Group(), list = near && LAYOUT[kindOf] && LAYOUT[kindOf].length === 1 ? LAYOUT[kindOf].map(([x, ...o]) => [x * .4, ...o]) : LAYOUT[kindOf] || LAYOUT.tomato, end = list[0][0] + .04; put(tube([[0,0,0],[end * .43,.12,.06],[end,.08,.02]], .026), stalk, 0, 0, 0, g);
      list.forEach(([x, y, a, s], i) => { const m = put(leaflet(kind), mat, x, y, .02 + i * .012, g); m.rotation.set(0, 0, a); m.rotateX(-.12 + i * .05); m.scale.setScalar(s); });
      g.scale.setScalar(size); return g;
    };
    const n = CAUSES.length, gap = 4.455 / (n - 2);
    const leaves = CAUSES.map((c, i) => {
      const side = i % 2 ? 1 : -1, top = i === n - 1, y = top ? 6.0 : .95 + i * gap, at = line.getPointAt(Math.min(1, (y + .3) / 6.35)), mat = leafMaterial(c.look);
      const g = compound(c.look, mat, 1, i % 4 > 1), hold = new T.Group(); hold.add(g); plant.add(hold);
      const r = rng(i * 91 + 7), z = top ? .1 : (i % 4 < 2 ? .34 : -.22);
      return {id:c.id, g, hold, mat, side, top, at:new T.Vector3(at.x, y, at.z), z, yaw:top ? 0 : side * (i % 4 < 2 ? -.34 : .22), tilt:top ? 1.45 : .20 + r() * .12, land:new T.Vector3(side * ((kindOf === 'house' ? 1.5 : .9) + r() * 1.7), .06 + i * .012, .5 + r() * 1.5), spin:r() * 6.28, seed:r() * 9, size:1, want:1, fall:0, goal:0};
    });
    /* small healthy shoots, so the plant never looks bare */
    const green = leafMaterial('healthy');
    [[1.5,.5,.42,1],[2.7,-.7,.38,-1],[3.9,.6,.36,1],[4.9,-.5,.33,-1],[5.75,.7,.36,1],[5.7,-.6,.34,-1]].forEach(([y, z, s, d]) => { const p = line.getPointAt((y + .3) / 6.35), g = compound('healthy', green, s); g.position.set(p.x, y, p.z); g.rotation.set(-.4, d > 0 ? -z : Math.PI + z, .75); plant.add(g); });

    /* fruit, flowers and pots */
    const skin = c => plain(c, .32, {clearcoat:.7, clearcoatRoughness:.18, envMapIntensity:1.1});
    // a long fruit: radius along its length comes from f(t), then the whole thing is bent
    const pod = (len, f, bend, bumps = 0) => { const pts = []; for (let i = 0; i <= 44; i++) pts.push(new T.Vector2(Math.max(.001, f(i / 44)), -len * i / 44)); const g = new T.LatheGeometry(pts, 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / len, k = bumps ? 1 + bumps * Math.max(0, Math.sin(y * 62) * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 7)) : 1; p.setXYZ(i, p.getX(i) * k + bend * y * y, p.getY(i), p.getZ(i) * k); } g.computeVertexNormals(); return g; };
    const flower = (x, y, z, size, col, count, centre, to = plant) => { const g = new T.Group(), m = plain(col, .55, {side:T.DoubleSide, emissive:col, emissiveIntensity:.08}); for (let k = 0; k < count; k++) { const a = k / count * 6.283, petal = put(new T.SphereGeometry(.5, 14, 10), m, Math.cos(a) * .42, Math.sin(a) * .42, .04, g); petal.scale.set(.86, .62, .12); petal.rotation.z = a; petal.rotateY(-.35); } put(new T.SphereGeometry(.2, 14, 10), plain(centre), 0, 0, .1, g); g.position.set(x, y, z); g.scale.setScalar(size); to.add(g); return g; };
    if (kindOf === 'tomato') {
      const ball = new T.SphereGeometry(1, 32, 24); { const p = ball.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.hypot(x, z), k = 1 + .025 * Math.cos(Math.atan2(z, x) * 5); p.setXYZ(i, x * k, y * .86 - (y > 0 ? .20 * Math.exp(-d * d * 9) : 0), z * k); } ball.computeVertexNormals(); }
      const truss = new T.Group(); truss.position.set(.02, 2.55, .12); plant.add(truss);
      put(tube([[0,.25,0],[.15,.2,.34],[.2,-.25,.48],[.12,-.85,.5]], .03), stalk, 0, 0, 0, truss);
      [[.36,-.12,.56,.30,0xc22a17],[-.10,-.34,.66,.33,0xcb3a1c],[.34,-.72,.60,.29,0xd9581f],[.0,-1.02,.58,.24,0x9aa83a]].forEach(([x, y, z, s, c]) => {
        const f = put(ball, skin(c), x, y, z, truss); f.scale.setScalar(s); f.rotation.set(.25, x * 3, -x * .6);
        for (let k = 0; k < 5; k++) { const m = new T.Mesh(leaflet('healthy'), stalk); m.scale.set(.42, .72, .5); m.position.set(0, .69, .02); m.rotation.set(1.38, 0, 0); const h = new T.Group(); h.rotation.y = k * 1.257; h.add(m); f.add(h); }
      });
    }
    if (kindOf === 'chilli') [[.30,3.1,.62,.95,.25,0xc8210f],[-.22,2.75,.70,1.05,-.3,0xc22412],[.12,2.2,.74,.9,.2,0xd4491a],[.42,2.45,.56,.8,.3,0x4d8a2f],[-.42,1.75,.6,.78,-.2,0x57943a]].forEach(([x, y, z, len, bend, col]) => {
      put(pod(len, t => .145 * Math.pow(1 - t, .62) * Math.min(1, .55 + t * 5), bend), skin(col), x, y, z); const cap = put(new T.SphereGeometry(.12, 16, 10), stalk, x, y + .02, z); cap.scale.set(1, .55, 1); put(tube([[0,0,0],[-x * .25,.24,-z * .3],[-x * .9,.34,-z]], .026), stalk, x, y + .04, z);
    });
    if (kindOf === 'cucumber') {
      [[.34,3.0,.62,1.5,.12],[-.36,2.45,.66,1.3,-.14],[.10,1.62,.7,.75,.06]].forEach(([x, y, z, len, bend]) => { put(pod(len, t => .19 * Math.pow(Math.sin(Math.PI * Math.min(.985, Math.max(.03, t * .95 + .03))), .34), bend, .07), skin(0x2f6a2a), x, y, z); put(tube([[0,-.02,0],[-x * .3,.2,-z * .4],[-x * .9,.26,-z]], .03), stalk, x, y, z); });
      flower(.12, .92, .86, .34, 0xf0c22c, 5, 0xd79a14); flower(-.62, 3.35, .72, .4, 0xf2c530, 5, 0xd79a14); flower(.52, 4.35, .6, .36, 0xf2c530, 5, 0xd79a14);
      put(new T.CylinderGeometry(.05, .055, 7.4, 10), plain(0xb59a63, .85), -.16, 3.3, -.24);
      [[1.2,1],[2.9,-1],[4.6,1]].forEach(([y, d]) => { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 16, k = .11 * t; pts.push([d * t * .62 + Math.cos(a) * k, y + t * .3 + Math.sin(a) * k, .3 + t * .3]); } put(tube(pts, .011, 90), stalk); });
    }
    if (kindOf === 'potato') {
      const lump = seed => { const g = new T.SphereGeometry(1, 30, 22), p = g.attributes.position, q = rng(seed), a = q() * 6, b = q() * 6; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .07 * Math.sin(x * 3 + a) + .06 * Math.sin(y * 4 + z * 3 + b); p.setXYZ(i, x * k * 1.3, y * k * .86, z * k); } g.computeVertexNormals(); return g; };
      [[.62,.16,1.25,.36,3],[-.5,.13,1.45,.31,5],[1.2,.12,.95,.27,8],[-1.15,.1,1.0,.25,11],[.08,.1,1.75,.22,14]].forEach(([x, y, z, s, seed]) => { const m = put(lump(seed), plain([0xc59a62,0xb98a54,0xcda56d][seed % 3], .82), x, y, z); m.scale.setScalar(s); m.rotation.y = seed; });
      [[.02,6.55,.62,.3],[-.32,6.3,.66,.25],[.36,6.28,.64,.26]].forEach(([x, y, z, s]) => { flower(x, y, z, s, 0xf4effa, 5, 0xe0a91f); put(tube([[0,0,-.05],[-x * .5,-.35,-z * .4],[-x * .8,-.8,-z * .8]], .02), stalk, x, y, z); });
    }
    if (kindOf === 'rose') {
      const petal = (rad, tall, curl, width) => { const pos = [], idx = [], R = 16, C = 14; for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) { const u = i / R, v = j / C * 2 - 1, a = v * width * (.55 + .45 * Math.sin(Math.min(1, u * 1.5) * 1.57)), lip = Math.max(0, u - .62), k = rad * (.30 + .70 * Math.sin(u * 1.45)) + curl * lip * lip * 2.6 + .02 * Math.abs(v) * rad, y = tall * u * (1 - .16 * Math.pow(Math.abs(v), 3) * u) - curl * lip * lip * 1.5; pos.push(Math.sin(a) * k, y, Math.cos(a) * k); } for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const a = i * (C + 1) + j, b = a + C + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
      const rings = [[2,.12,.98,.0,1.9],[3,.23,1.0,.12,1.35],[3,.35,.98,.35,1.25],[4,.47,.92,.62,1.0],[5,.58,.80,.95,.84],[5,.66,.62,1.25,.80]].map(([count, ...o]) => [count, petal(...o)]), reds = [0x7d1020,0x8e1628,0xa01d30,0xb22638,0xc03244,0xca3e50].map(c => plain(c, .55, {side:T.DoubleSide, sheen:.8, sheenRoughness:.4, sheenColor:new T.Color(0xff8f9c)}));
      const bloom = (x, y, z, s, tx, tz, layers = 6) => { const g = new T.Group(); rings.slice(0, layers).forEach(([count, geo], r) => { for (let i = 0; i < count; i++) put(geo, reds[r], 0, -.012 * r, 0, g).rotation.y = i / count * 6.283 + r * .9; }); const hip = put(new T.SphereGeometry(.2, 16, 12), stalk, 0, -.1, 0, g); hip.scale.set(1, .8, 1); g.position.set(x, y, z); g.rotation.set(tx, 0, tz); g.scale.setScalar(s); plant.add(g); put(tube([[0,-.05,0],[-x * .4,-.6,-z * .35],[-x * .9,-1.3,-z * .95]], .035), stalk, x, y, z); };
      bloom(.18, 3.3, .85, .60, .66, -.18); bloom(-.42, 2.1, .9, .50, .62, .32); bloom(.6, 4.85, .7, .46, .35, -.35, 3);
      const thorn = new T.ConeGeometry(.035, .16, 7), bark = plain(0x7a4a34); for (let i = 0; i < 15; i++) { const y = .3 + i * .37, p = line.getPointAt((y + .3) / 6.35), a = i * 2.4, m = put(thorn, bark, p.x + Math.cos(a) * .11, y, p.z + Math.sin(a) * .11); m.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); }
    }
    if (kindOf === 'house') {
      const pts = [[.02,-.02],[.62,-.02],[.66,.02],[.84,.92],[.93,.94],[.95,1.1],[.86,1.12],[.8,1.0],[.02,.98]].map(([x, y]) => new T.Vector2(x, y)); put(new T.LatheGeometry(pts, 48), plain(0xb9613d, .78, {side:T.DoubleSide}));
      const top = put(new T.CircleGeometry(.81, 32), plain(0x33241a, 1), 0, 1.0, 0); top.rotation.x = -Math.PI / 2; put(new T.CylinderGeometry(1.02, .92, .08, 48), plain(0xa9552f, .8), 0, .03, 0);
    }
    return {plant, leaves, id:PLANT, clear() { plant.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const m of mats) { for (const k of ['map', 'bumpMap']) if (m[k]) m[k].dispose(); m.dispose(); } }};
  }
  /* soil that fades into the backdrop */
  let soilMat;
  { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = rng(9); g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) { g.fillStyle = ['#2a1d14','#4c3829','#5d4632','#1d140e'][i % 4]; g.globalAlpha = .35 + r() * .5; g.beginPath(); g.ellipse(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; const q = g.createRadialGradient(256, 256, 60, 256, 256, 256); q.addColorStop(0, '#000'); q.addColorStop(.55, 'rgba(0,0,0,.9)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; soilMat = new T.MeshStandardMaterial({map, transparent:true, roughness:1, depthWrite:false, envMapIntensity:.3}); const soil = new T.Mesh(new T.CircleGeometry(6.4, 48), soilMat); soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true; scene.add(soil); }

  /* drifting dust in the light */
  const N = 140, dustPos = new Float32Array(N * 3), dr = rng(3); for (let i = 0; i < N; i++) dustPos.set([(dr() - .5) * 13, dr() * 8, (dr() - .5) * 6 + 1], i * 3);
  const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
  const dc = document.createElement('canvas'); dc.width = dc.height = 32; { const g = dc.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }
  const dust = new T.Points(dustGeo, new T.PointsMaterial({map:new T.CanvasTexture(dc), color:0xfff0c0, size:.055, transparent:true, opacity:.5, depthWrite:false})); scene.add(dust);

  /* state */
  const view = {x:0, y:3.1, z:0, d:15, turn:0}, aim = {...view}, mouse = {x:0, y:0, sx:0, sy:0}, brown = new T.Color(0x7a5a34), white = new T.Color(0xffffff), v3 = new T.Vector3();
  let host = null, labels = null, running = false, last = 0, frame = 0, belief = PRIOR.slice(), started = false, wide = 1, tall = 1;
  // Keep the tomato (used on the home page) and the chosen plant in memory. Drop any other.
  let now = grow(), leaves = now.leaves; const kept = {[now.id]:now}; scene.add(now.plant);
  function swap() {
    if (now.id === PLANT) return; scene.remove(now.plant);
    for (const id in kept) if (id !== 'tomato' && id !== PLANT) { kept[id].clear(); delete kept[id]; for (const k in leafCache) if (k.startsWith(id)) delete leafCache[k]; }
    now = kept[PLANT] || (kept[PLANT] = grow()); leaves = now.leaves; scene.add(now.plant); belief = PRIOR.slice(); started = false; soilMat.color.set(PLANT === 'house' ? 0xb08a64 : 0xffffff);
    if (labels) labels.textContent = '';
  }
  const ease = t => t * t * (3 - 2 * t);
  function pose(l, time) {
    const f = l.fall, droop = ease(Math.min(1, f / .3)), drop = f <= .3 ? 0 : (f - .3) / .7, d2 = drop * drop, air = still.matches ? 0 : Math.sin(drop * 9 + l.seed) * Math.sin(Math.PI * drop);
    const sway = still.matches ? 0 : Math.sin(time * .9 + l.seed) * .018 + Math.sin(time * 2.1 + l.seed * 2) * .007;
    l.hold.position.set(l.at.x + (l.land.x - l.at.x) * drop + air * .5, l.at.y + (l.land.y - l.at.y) * d2, l.at.z + (l.land.z - l.at.z) * drop);
    const q0 = new T.Quaternion().setFromEuler(new T.Euler(-.30 + sway, l.yaw, 0, 'YXZ')), q1 = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2 + .12, 0, l.spin, 'XYZ'));
    l.hold.quaternion.copy(q0).slerp(q1, ease(Math.min(1, drop * 1.15)));
    const rise = l.tilt - droop * .95 + sway; l.g.rotation.set(0, 0, l.side > 0 || l.top ? rise : Math.PI - rise);
    l.g.scale.setScalar(l.size * (1 - .38 * Math.max(droop * .3, drop))); l.g.position.z = l.z * (1 - drop) * .4;
    l.mat.color.copy(white).lerp(brown, droop * .75); l.mat.bumpScale = 1.4 + droop * 2;
  }
  function placeLabels() {
    if (!labels || labels.children.length !== leaves.length) return;
    const small = wide < 520, order = CAUSES.map((_, i) => i).sort((a, b) => belief[b] - belief[a]), show = new Set((small ? order.slice(0, 3) : order).filter(i => belief[i] >= .015 || !started));
    const cols = {l:[], r:[]};
    leaves.forEach((l, i) => {
      const el = labels.children[i], on = show.has(i) && l.goal === 0; el.style.opacity = on ? 1 : 0; if (!on) return;
      v3.set(l.top ? .9 : 2.2, l.top ? -.3 : -.5, 0); l.g.localToWorld(v3); v3.project(camera);
      const w = el.offsetWidth || 120, left = l.side < 0 && !l.top; let x = (v3.x * .5 + .5) * wide, y = (-v3.y * .5 + .5) * tall;
      x = left ? x - w - 6 : x + 6; x = Math.max(8, Math.min(wide - w - 8, x)); (left ? cols.l : cols.r).push({el, x, y});
    });
    for (const c of [cols.l, cols.r]) { c.sort((a, b) => a.y - b.y); for (let k = 1; k < c.length; k++) c[k].y = Math.max(c[k].y, c[k - 1].y + 25); for (const o of c) o.el.style.transform = `translate(${o.x.toFixed(1)}px,${Math.max(6, Math.min(tall - 28, o.y)).toFixed(1)}px)`; }
  }
  function draw(clock) {
    if (!running) return; frame = requestAnimationFrame(draw);
    const dt = Math.max(0, Math.min(.05, (clock - last) / 1000)), time = clock / 1000; last = clock;
    const k = still.matches ? 1 : 1 - Math.exp(-dt * 3.2); for (const a in view) view[a] += (aim[a] - view[a]) * k;
    mouse.sx += (mouse.x - mouse.sx) * k; mouse.sy += (mouse.y - mouse.sy) * k;
    for (const l of leaves) { l.size += (l.want - l.size) * k; const s = dt / (l.goal ? 1.7 : 1.1); l.fall = still.matches ? l.goal : l.fall < l.goal ? Math.min(l.goal, l.fall + s) : Math.max(l.goal, l.fall - s); pose(l, time); }
    now.plant.rotation.y = view.turn + mouse.sx * .20 + (still.matches ? 0 : Math.sin(time * .25) * .035);
    if (!still.matches) { const p = dustGeo.attributes.position; for (let i = 0; i < N; i++) { p.array[i * 3] += dt * .06; p.array[i * 3 + 1] -= dt * .035; if (p.array[i * 3 + 1] < 0) p.array[i * 3 + 1] = 8; if (p.array[i * 3] > 6.5) p.array[i * 3] = -6.5; } p.needsUpdate = true; }
    camera.position.set(view.x + Math.sin(view.turn * .2) * view.d * .1, view.y + .7 - mouse.sy * .35, view.z + view.d); camera.lookAt(view.x, view.y, view.z);
    camera.updateMatrixWorld(); scene.updateMatrixWorld(); placeLabels(); renderer.render(scene, camera);
  }
  function resize() { if (!host) return; wide = host.clientWidth || 1; tall = host.clientHeight || 1; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, wide > 900 ? 1.75 : 2)); renderer.setSize(wide, tall, false); camera.aspect = wide / tall; camera.updateProjectionMatrix(); }
  const sizeWatch = new ResizeObserver(resize);
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, {passive:true});
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  const api = {
    get aspect() { return wide / tall; },
    mount(el, labelBox) { if (host !== el) { if (host) sizeWatch.unobserve(host); host = el; el.prepend(canvas); sizeWatch.observe(el); } labels = labelBox || null; resize(); },
    look(o, jump) { Object.assign(aim, {x:0, y:3.1, z:0, d:15, turn:0}, o); if (jump) Object.assign(view, aim); },
    swap,
    show(b, on) { belief = b; started = on; leaves.forEach((l, i) => { const p = b[i]; l.want = l.top ? .5 + .2 * Math.min(1, p * 2) : .74 + .52 * Math.min(1, Math.sqrt(p / .6)); l.goal = on && p < .015 ? 1 : 0; }); },
    run(on) { if (on === running) return; running = on; if (on) { last = performance.now(); frame = requestAnimationFrame(draw); } else cancelAnimationFrame(frame); }
  };
  return api;
}
