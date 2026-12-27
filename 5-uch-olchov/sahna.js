// 3D sahna: karavot ustiga mato (verlet), polga gilam (yoyilish). Faqat harakat bo'lganda chizadi.
import * as THREE from '../assets/three/three.min.js?v=2';
const NX = 38, NZ = 30, W = 2.5, D = 1.9, N = (NX + 1) * (NZ + 1);
const BED = { x: 0.9, y: 0.15, z: 1.02, cy: 0.42, r: 0.09 }, GAP = 0.018;

export function sahna(canvas, calm) {
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a99a', 1.9));
  const sun = new THREE.DirectionalLight('#fff3e2', 2.6); sun.position.set(-3.2, 4.6, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 6; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, far: 12 }); scene.add(sun);
  const mesh = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const floor = mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.24 })); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;

  const bed = new THREE.Group(); scene.add(bed);
  const soft = new THREE.MeshStandardMaterial({ color: '#d9ccbd', roughness: 0.95 }), white = new THREE.MeshStandardMaterial({ color: '#f6f2ec', roughness: 0.9 }), wood = new THREE.MeshStandardMaterial({ color: '#6b4a34', roughness: 0.6 });
  mesh(new THREE.RoundedBoxGeometry(1.66, 0.2, 1.92, 4, 0.05), soft, 0, 0.2, 0, bed); mesh(new THREE.RoundedBoxGeometry(1.8, 0.3, 2.04, 6, 0.09), white, 0, BED.cy, 0, bed);
  for (const x of [-0.74, 0.74]) for (const z of [-0.86, 0.86]) mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.12, 16), wood, x, 0.06, z, bed);
  for (let i = 0; i < 7; i++) mesh(new THREE.RoundedBoxGeometry(0.272, 1.08, 0.14, 5, 0.065), soft, (i - 3) * 0.274, 0.66, -1.13, bed);
  const pg = new THREE.SphereGeometry(1, 40, 28), pp = pg.attributes.position, sq = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), ex = sq(x, 0.55), ez = sq(z, 0.55); pp.setXYZ(i, ex * 0.4, y * 0.13 * (1 - 0.35 * ex * ex * ez * ez), ez * 0.27); pg.attributes.uv.setXY(i, 0.5 + ex * 0.16, 0.5 - ez * 0.14); }
  pg.computeVertexNormals(); const pillowM = new THREE.MeshStandardMaterial({ color: '#f6f2ec', roughness: 0.9 });
  const pillows = [-0.44, 0.44].map((x, i) => { const o = mesh(pg, pillowM, x, 0.7, -0.73, bed); o.rotation.set(0.42, i ? -0.05 : 0.06, 0); return o; });

  /* Mato */
  const P = new Float32Array(N * 3), O = new Float32Array(N * 3), id = (i, j) => j * (NX + 1) + i, C = [];
  const link = (a, b, k) => C.push([a, b, k]), dx = W / NX, dz = D / NZ, dg = Math.hypot(dx, dz);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    if (i < NX) link(id(i, j), id(i + 1, j), dx); if (j < NZ) link(id(i, j), id(i, j + 1), dz);
    if (i < NX && j < NZ) { link(id(i, j), id(i + 1, j + 1), dg); link(id(i + 1, j), id(i, j + 1), dg); }
    if (i < NX - 1) link(id(i, j), id(i + 2, j), dx * 2); if (j < NZ - 1) link(id(i, j), id(i, j + 2), dz * 2);
  }
  const CA = Uint16Array.from(C, (c) => c[0]), CB = Uint16Array.from(C, (c) => c[1]), CL = Float32Array.from(C, (c) => c[2]);
  const geo = new THREE.PlaneGeometry(W, D, NX, NZ); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: 0.95, sheen: 0.12, sheenRoughness: 0.7, sheenColor: '#ffffff' });
  const cloth = mesh(geo, mat, 0, 0, 0, bed); cloth.frustumCulled = false; cloth.visible = false;
  let live = 0; // simulyatsiyaning qolgan qadamlari
  function toss() {
    const w = Math.random() * 6;
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = id(i, j) * 3, u = i / NX, v = j / NZ;
      P[k] = (u - 0.5) * W; P[k + 1] = 1.25 + v * 0.55 + Math.sin(v * 7 + w) * 0.07 + Math.sin(u * 5 + w) * 0.05; P[k + 2] = -0.5 + v * D * 0.95 + 0.25;
      O[k] = P[k]; O[k + 1] = P[k + 1] + 0.004 - Math.sin(v * 3) * 0.02; O[k + 2] = P[k + 2] + 0.008; }
    live = 260;
  }
  function step() {
    for (let k = 0; k < N * 3; k += 3) for (let a = 0; a < 3; a++) { const p = P[k + a], v = (p - O[k + a]) * 0.982; O[k + a] = p; P[k + a] = p + v - (a === 1 ? 0.0019 : 0); }
    for (let it = 0; it < 14; it++) for (let c = 0; c < CL.length; c++) {
      const a = CA[c] * 3, b = CB[c] * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (l - CL[c]) / l * 0.48;
      P[a] += x * f; P[a + 1] += y * f; P[a + 2] += z * f; P[b] -= x * f; P[b + 1] -= y * f; P[b + 2] -= z * f;
    }
    for (let k = 0; k < N * 3; k += 3) { // yumaloq qirrali quti (matras) va pol
      const lx = P[k], ly = P[k + 1] - BED.cy, lz = P[k + 2], r = BED.r + GAP, qx = Math.abs(lx) - BED.x + BED.r, qy = Math.abs(ly) - BED.y + BED.r, qz = Math.abs(lz) - BED.z + BED.r;
      const ax = Math.max(qx, 0), ay = Math.max(qy, 0), az = Math.max(qz, 0), l = Math.hypot(ax, ay, az); let hit = false;
      if (l > 0 && l < r) { const s = r / l; if (ax) P[k] = Math.sign(lx) * (BED.x - BED.r + ax * s); if (ay) P[k + 1] = BED.cy + Math.sign(ly) * (BED.y - BED.r + ay * s); if (az) P[k + 2] = Math.sign(lz) * (BED.z - BED.r + az * s); hit = true; }
      else if (!l) { P[k + 1] = BED.cy + BED.y + GAP; hit = true; }
      if (P[k + 1] < 0.012) { P[k + 1] = 0.012; hit = true; }
      if (hit) { O[k] += (P[k] - O[k]) * 0.5; O[k + 1] = P[k + 1]; O[k + 2] += (P[k + 2] - O[k + 2]) * 0.5; }
    }
  }

  /* Gilam */
  const RS = 120, rg = new THREE.PlaneGeometry(1, 1, 8, RS), rm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 }), rug = mesh(rg, rm); rug.frustumCulled = false; rug.visible = false;
  const rs = { w: 1, l: 3, k: 1 };
  function roll(k) {
    const a = rg.attributes.position, L = rs.l, e = k * L, rest = L - e, r0 = 0.05 + 0.07 * Math.sqrt(rest / L);
    for (let j = 0; j <= RS; j++) for (let i = 0; i <= 8; i++) { const s = (j / RS) * L; let z = s, y = 0.012; if (s > e && rest > 0.001) { const o = s - e, an = o / r0, r = r0 * (1 - 0.45 * o / rest); z = e + Math.sin(an) * r; y = 0.012 + r0 - Math.cos(an) * r; } a.setXYZ(j * 9 + i, (i / 8 - 0.5) * rs.w, y, z - L / 2); }
    a.needsUpdate = true; rg.computeVertexNormals();
  }

  /* Tekstura, kamera, sikl */
  const cache = new Map(), loader = new THREE.TextureLoader();
  // Keng gilamga naqsh cho'zilmaydi: medalyonlar soni eni-bo'yiga qarab tanlanadi, yarmi ko'zguda takrorlanadi
  const MID = [[0.182, 0.49, 0.798], [0.175, 0.49, 0.8], [0.187, 0.49, 0.803], [0.186, 0.479, 0.776], [0.186, 0.48, 0.774], [0.19, 0.49, 0.812]];
  function rugTex(t, w, l, v) {
    const n = Math.max(1, Math.min(4, Math.round(l / w))); const [a, m, b] = MID[v], im = t.image, X = Math.round(im.width * 0.025), W0 = im.width - 2 * X, H0 = im.height;
    const bot = { 1: b, 2: (m + b) / 2, 3: m, 4: (a + m) / 2 }[n], c = document.createElement('canvas'), h = Math.round((1 - bot) * H0);
    c.width = W0; c.height = h * 2; const g = c.getContext('2d'), half = () => g.drawImage(im, X, H0 - h, W0, h, 0, h, W0, h);
    half(); g.translate(0, h * 2); g.scale(1, -1); half(); // suratning tiniq (yaqin) yarmi ikkala tomonga
    const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = t.anisotropy; return x;
  }
  const tex = (u) => cache.get(u) || cache.set(u, loader.loadAsync(u).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; })).get(u);
  let yaw = 0.62, aim = 0.62, mode = 'bed', dist = 6, want = 6, dirty = true, seen = true, raf = 0, last = 0, tok = 0, acc = 0, narrow = false;
  const look = new THREE.Vector3(0, 0.45, 0);
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); narrow = w < 900; cam.aspect = w / h;
    const s = mode === 'rug' ? Math.max(2.7, rs.l * 1.02) : 3.05, room = narrow ? w / h : (w * 0.56) / h; want = s / (2 * Math.tan(Math.PI / 12) * Math.min(room, 0.84));
    if (narrow) cam.setViewOffset(w, h, 0, h * 0.05, w, h); else cam.setViewOffset(w, h, -w * 0.15, h * 0.045, w, h); wake();
  }
  function frame(t) {
    raf = 0; const dt = Math.min((t - last) / 1000, 0.05) || 0.016; last = t; let busy = false;
    if (live > 0) { acc += dt; let n = 0; while (acc > 1 / 60 && n < 3) { step(); acc -= 1 / 60; n++; live--; } if (n === 3) acc = 0; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); busy = true; }
    if (mode === 'rug' && rs.k < 1) { rs.k = Math.min(1, rs.k + dt / 1.5); const k = 1 - (1 - rs.k) ** 3; roll(k); busy = true; }
    const f = calm ? 1 : 1 - Math.exp(-dt * 6); if (Math.abs(aim - yaw) > 0.0005 || Math.abs(want - dist) > 0.002) busy = true; yaw += (aim - yaw) * f; dist += (want - dist) * f;
    const el = mode === 'rug' ? 0.72 : 0.42; cam.position.set(look.x + Math.sin(yaw) * Math.cos(el) * dist, look.y + Math.sin(el) * dist, look.z + Math.cos(yaw) * Math.cos(el) * dist); cam.lookAt(look);
    R.render(scene, cam); dirty = false; if (busy && seen) wake();
  }
  function wake() { if (!raf && seen) raf = requestAnimationFrame(frame); }
  new ResizeObserver(fit).observe(canvas); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); wake(); } }).observe(canvas);
  let grab = null;
  canvas.addEventListener('pointerdown', (e) => { grab = [e.clientX, aim]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (grab) { aim = Math.max(-1.35, Math.min(1.35, grab[1] - (e.clientX - grab[0]) * 0.006)); wake(); } });
  for (const x of ['pointerup', 'pointercancel']) canvas.addEventListener(x, () => { grab = null; });
  const settle = () => { while (live > 0) { step(); live--; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  return {
    async show(o) { // {kind, url, w, l, v, k, set, fur}; k — naqsh eniga necha marta sig'adi
      const my = ++tok, t = await tex(o.url); if (my !== tok) return; mode = o.kind; bed.visible = mode === 'bed'; rug.visible = mode === 'rug';
      if (mode === 'rug') { if (rm.map?.isCanvasTexture) rm.map.dispose(); rm.map = rugTex(t, o.w, o.l, o.v); rm.needsUpdate = true; Object.assign(rs, { w: o.w, l: o.l, k: calm ? 1 : 0 }); roll(rs.k); look.set(0, 0, 0); aim = 0.5; }
      else { t.repeat.set(o.k, o.k * D / W); t.offset.y = o.k === 1 && !o.gul ? 1 - D / W : 0; mat.map = t; mat.bumpMap = o.fur ? t : null; mat.bumpScale = 5; mat.needsUpdate = true; pillowM.map = o.set ? t : null; pillowM.needsUpdate = true; cloth.visible = true; look.set(0, 0.42, 0.05); aim = 0.62; toss(); if (calm) settle(); }
      fit(); last = performance.now(); wake();
    },
    toss() { if (mode === 'rug') rs.k = calm ? 1 : 0; else { toss(); if (calm) settle(); } wake(); },
    turn(d) { aim = Math.max(-1.35, Math.min(1.35, aim + d)); wake(); },
  };
}
