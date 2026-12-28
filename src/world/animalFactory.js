/*
 * animalFactory.js: every animal of Beyond Kigali, built from Kuri's blueprint (28 Dec 2026).
 *
 * Plain script for three.js r128 (global THREE), like the rest of the game. No imports.
 *   const e = AnimalFactory.create('elephant');            // also: {male:false}, {isSilverback:true}, {phase:1.2}
 *   scene.add(e.root); e.root.position.set(x, 0, z);
 *   e.update(time, {moving: 1, getGroundY, waterY});       // seconds; call once a frame
 *
 * Units are metres and radians. Animals face +Z, their left side is +X, their feet stand on y = 0.
 * "at" positions are the blueprint's own numbers, measured from the animal's root. The builder turns them
 * into joint-local positions, so every part really hangs on its shoulder, hip, neck base or tail root.
 * Copies of one species share their geometry and their materials (see MATS and PROTO).
 * Where the blueprint contradicts itself, the choice made is marked with "NOTE".
 */
(function (global) {
'use strict';
const T = global.THREE;
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- shared materials
const MATS = new Map(), TEX = new Map();
/** One material per colour, roughness and kind, shared by every animal that uses it. */
function mat(color, o = {}) {
  const rough = o.rough === undefined ? 0.9 : o.rough;
  const key = [o.map || color, rough, o.side || 0, o.flat ? 1 : 0, o.blend ? 1 : 0].join('|');
  let m = MATS.get(key);
  if (!m) {
    m = new T.MeshStandardMaterial({ roughness: rough, metalness: 0, flatShading: !!o.flat, side: o.side || T.FrontSide, vertexColors: !!o.blend });
    if (o.map) m.map = texture(o.map); else if (!o.blend) m.color.set(color).convertSRGBToLinear();
    m.name = key; MATS.set(key, m);
  }
  return m;
}
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function texture(kind) {
  if (TEX.has(kind)) return TEX.get(kind);
  const c = document.createElement('canvas'), g = c.getContext('2d'); let n;
  if (kind === 'giraffe') {                       // 256 x 256 Voronoi patches, seamless
    n = c.width = c.height = 256; const im = g.createImageData(n, n), r = rng(77), P = [], N = 5, s = n / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) P.push([(i + .15 + r() * .7) * s, (j + .15 + r() * .7) * s, .86 + r() * .28]);
    const base = [0xDF, 0xB8, 0x6B], pat = [0x78, 0x4A, 0x24];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const X = x + 3 * Math.sin(y / n * TAU * 4), Y = y + 3 * Math.sin(x / n * TAU * 5); let a = 1e9, b = 1e9, q = 1;
      for (const p of P) { let dx = Math.abs(X - p[0]) % n, dy = Math.abs(Y - p[1]) % n; dx = Math.min(dx, n - dx); dy = Math.min(dy, n - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; q = p[2]; } else if (d < b) b = d; }
      const k = smooth(4, 7.5, b - a), i = (y * n + x) * 4;
      for (let e = 0; e < 3; e++) im.data[i + e] = base[e] + (Math.min(255, pat[e] * q) - base[e]) * k;
      im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  } else {                                        // 'leopard': 128 x 128 open rosettes, seamless
    n = c.width = c.height = 128; g.fillStyle = '#D4A857'; g.fillRect(0, 0, n, n); const r = rng(41), N = 4, s = n / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = (i + .5 + (j % 2) * .5) * s + (r() - .5) * 7, y = (j + .5) * s + (r() - .5) * 7, R = 8 + r() * 2.5, a0 = r() * TAU, k = 3 + (r() * 2 | 0);
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
        g.fillStyle = 'rgba(168,118,52,.75)'; g.beginPath(); g.arc(x + ox, y + oy, R * .75, 0, TAU); g.fill();
        g.strokeStyle = '#2A1F14'; g.lineWidth = 5; g.lineCap = 'round';
        for (let q = 0; q < k; q++) { g.beginPath(); g.arc(x + ox, y + oy, R, a0 + q * TAU / k, a0 + (q + .52) * TAU / k); g.stroke(); }
      }
    }
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4; TEX.set(kind, t); return t;
}
const TILE = { giraffe: 1.15, leopard: .46 };      // metres of hide covered by one texture

// ---------------------------------------------------------------- shapes
function geo(P, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** Rounded box that exactly fills w x h x d. n = 2 is an egg, 4 a soft box. shape(p, u) may pull points in; u runs from -1 to 1. */
function blob(w, h, d, n = 3, shape, seg = 9) {
  const P = [], I = [], id = new Map(), F = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  for (const [a, b, c] of F) for (const s of [1, -1]) {
    const q = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= seg; j++) {
      const v = [0, 0, 0]; v[a] = Math.tan((i / seg - .5) * Math.PI / 2); v[b] = Math.tan((j / seg - .5) * Math.PI / 2) * s; v[c] = s;
      const l = Math.pow(Math.abs(v[0]) ** n + Math.abs(v[1]) ** n + Math.abs(v[2]) ** n, 1 / n), u = v.map(e => e / l), k = u.map(e => Math.round(e * 1e4)).join();
      if (!id.has(k)) { const p = V3(u[0] * w / 2, u[1] * h / 2, u[2] * d / 2); if (shape) shape(p, V3(u[0], u[1], u[2])); id.set(k, P.length / 3); P.push(p.x, p.y, p.z); }
      q.push(id.get(k));
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) { const m = i * (seg + 1) + j; I.push(q[m], q[m + seg + 1], q[m + 1], q[m + 1], q[m + seg + 1], q[m + seg + 2]); }
  }
  return geo(P, I);
}
/** Round tube through points, with one radius per point. A radius of 0 makes a tip. flat squashes it sideways. */
function tube(pts, rad, o = {}) {
  const C = new T.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'centripetal'), M = o.sides || 12, N = o.steps || Math.max(3, (pts.length - 1) * 5), P = [], I = [], A = [];
  const at = t => { const x = t * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(x)); return rad[i] + (rad[i + 1] - rad[i]) * (x - i); };
  let nn = null, tp = null; const ring = (c, r, x, y) => { for (let j = 0; j < M; j++) { const a = j / M * TAU, u = Math.cos(a) * r * (o.flat || 1), v = Math.sin(a) * r; P.push(c.x + x.x * u + y.x * v, c.y + x.y * u + y.y * v, c.z + x.z * u + y.z * v); } };
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = C.getPoint(t), d = C.getTangent(t);
    if (!nn) { nn = Math.abs(d.x) > .9 ? V3(0, 0, 1) : V3(1, 0, 0); } else { const ax = tp.clone().cross(d), s = ax.length(); if (s > 1e-6) nn.applyAxisAngle(ax.divideScalar(s), Math.asin(clamp(s, -1, 1))); }
    nn.addScaledVector(d, -nn.dot(d)).normalize(); tp = d.clone(); const b = d.clone().cross(nn), r = at(t);
    if (i === 0) { A.push(0); P.push(c.x - d.x * r * (o.cap || 0), c.y - d.y * r * (o.cap || 0), c.z - d.z * r * (o.cap || 0)); if (o.cap) ring(c.clone().addScaledVector(d, -r * o.cap * .7), r * .72, nn, b); }
    ring(c, Math.max(r, 1e-4), nn, b);
    if (i === N) { if (o.cap) ring(c.clone().addScaledVector(d, r * o.cap * .7), r * .72, nn, b); P.push(c.x + d.x * r * (o.cap || 0), c.y + d.y * r * (o.cap || 0), c.z + d.z * r * (o.cap || 0)); }
  }
  const R = N + 1 + (o.cap ? 2 : 0), E = P.length / 3 - 1, k = (i, j) => 1 + i * M + (j % M);
  for (let j = 0; j < M; j++) { I.push(0, k(0, j + 1), k(0, j)); I.push(E, k(R - 1, j), k(R - 1, j + 1)); for (let i = 0; i < R - 1; i++) I.push(k(i, j), k(i, j + 1), k(i + 1, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j)); }
  return geo(P, I);
}
/** Flat plate cut from an outline in the XY plane, with soft edges. */
function plate(pts, depth) {
  const s = new T.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).concat([pts[0]]).map(p => new T.Vector2(...p)));
  const b = depth * .3, g = new T.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(depth - 2 * b) / 2); return g;
}
/** Thin sheet (wing, cape) from f(u, v) with u and v from 0 to 1. */
function sheet(f, U, W) { const P = [], I = []; for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) P.push(...f(i / U, j / W)); for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const m = i * (W + 1) + j; I.push(m, m + W + 1, m + 1, m + 1, m + W + 1, m + W + 2); } return geo(P, I); }
/** Joins shapes that share one joint and one material, to keep the number of draw calls low. */
function join(L) {
  const A = ['position', 'normal', 'uv', 'color'].filter(k => L[0].attributes[k]), o = {}, I = []; let n = 0; A.forEach(k => { o[k] = []; });
  for (const g of L) { for (const k of A) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) o[k].push(a[i]); } const c = g.attributes.position.count; if (g.index) for (const i of g.index.array) I.push(i + n); else for (let i = 0; i < c; i++) I.push(i + n); n += c; }
  const g = new T.BufferGeometry(); A.forEach(k => g.setAttribute(k, new T.Float32BufferAttribute(o[k], k === 'uv' ? 2 : 3))); g.setIndex(I); return g;
}

// ---------------------------------------------------------------- builder: joints and parts, all in blueprint coordinates
class Builder {
  constructor(scale = 1) { this.k = scale; this.root = new T.Group(); this.J = {}; this.parts = []; this.joint('body', null, [0, 0, 0]); }
  /** A named pivot at the real joint. rot is its resting angle in the blueprint. */
  joint(name, parent, at, rot = [0, 0, 0]) {
    const g = new T.Group(), p = parent ? this.J[parent] : this.root; g.name = name; p.updateWorldMatrix(true, false);
    const m = new T.Matrix4().compose(V3(...at).multiplyScalar(this.k), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V3(1, 1, 1));
    m.premultiply(p.matrixWorld.clone().invert()).decompose(g.position, g.quaternion, g.scale); p.add(g); g.updateWorldMatrix(true, false); this.J[name] = g; return this;
  }
  /** Adds a shape to a joint. at and rot are measured from the root, like everything in the blueprint. */
  add(joint, g, m, at = [0, 0, 0], rot = [0, 0, 0], fade) {
    const M = new T.Matrix4().compose(V3(...at).multiplyScalar(this.k), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V3(this.k, this.k, this.k)); g = g.clone(); g.applyMatrix4(M);
    const P = g.attributes.position, n = P.count;
    if (m.map) { const s = TILE[m.map === TEX.get('giraffe') ? 'giraffe' : 'leopard'], u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.abs(P.getX(i)); u[i * 2] = (P.getZ(i) - x * .45) / s; u[i * 2 + 1] = (P.getY(i) - x) / s; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); } else g.deleteAttribute('uv');
    if (m.vertexColors) { const c = new Float32Array(n * 3), a = new T.Color(fade[0]).convertSRGBToLinear(), b = new T.Color(fade[1]).convertSRGBToLinear(), v = V3(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).divideScalar(this.k); const t = clamp(fade[2](v), 0, 1); c[i * 3] = a.r + (b.r - a.r) * t; c[i * 3 + 1] = a.g + (b.g - a.g) * t; c[i * 3 + 2] = a.b + (b.b - a.b) * t; } g.setAttribute('color', new T.BufferAttribute(c, 3)); }
    g.applyMatrix4(this.J[joint].matrixWorld.clone().invert()); this.parts.push([joint, g, m]); return this;
  }
  /** The same on both sides. f(s, name) runs with s = 1 for left (+X, name ends in L) and s = -1 for right. */
  pair(f) { f(1, 'L'); f(-1, 'R'); return this; }
  eyes(joint, x, y, z, r) { return this.pair(s => this.add(joint, blob(r * 2, r * 2, r * 2, 2, null, 4), mat('#120E0B', { rough: .35 }), [s * x, y, z])); }
  /** One leg: pivot at the joint, optional knee, foot flat on y = 0. knee is the height of the knee. */
  leg(name, x, h, z, r, m, o = {}) {
    const par = o.parent || 'torso', knee = o.knee; this.joint(name, par, [x, h, z]);
    const mid = o.rMid || (r[0] + r[1]) / 2, m2 = o.low || m;
    if (o.haunch) this.add(name, blob(...o.haunch, 2.2, null, 6), m, [x * (o.hin || .93), h + (o.hup || 0), z]);
    if (knee) { this.add(name, tube([[x, h, z], [x, knee, z]], [r[0], mid], { cap: .8, steps: 3 }), m); this.joint(name + '2', name, [x, knee, z]); this.add(name + '2', tube([[x, knee, z], [x, o.foot || 0, z]], [mid * .985, r[1]], { cap: .85, steps: 3 }), m2); }
    else this.add(name, tube([[x, h, z], [x, o.foot || 0, z]], [r[0], r[1]], { steps: 5, sides: 14 }), m);
    return this;
  }
  done(kind, info) {
    const G = new Map(); for (const [j, g, m] of this.parts) { const k = j + '|' + m.name; if (!G.has(k)) G.set(k, [j, m, []]); G.get(k)[2].push(g); }
    for (const [j, m, L] of G.values()) { const q = new T.Mesh(join(L), m); q.castShadow = q.receiveShadow = true; q.name = j + ':' + m.name; this.J[j].add(q); }
    this.root.name = kind; this.info = info; return this;
  }
}
const cone = (at, h, r, back = 0) => tube([at, [at[0], at[1] + h * .5, at[2] - back * .12], [at[0], at[1] + h, at[2] - back]], [r, r * .55, 0], { sides: 8, steps: 4 });
const fadeY = (lo, hi) => p => smooth(hi, lo, p.y);  // 0 above hi, 1 below lo

// ================================================================ the animals
const BUILD = {};

// ---------- elephant (Akagera), forest_elephant (Volcanoes)
function elephant(o) {
  const b = new Builder(o.k), skin = mat(o.skin), ear = mat('#59514B'), ivory = mat('#ECE6D6', { rough: .85 }), nail = mat('#3E3A36');
  // NOTE: the blueprint says "down toward rear (rotX = 0.05)", but +0.05 lowers the front. The words were followed: -0.05.
  b.joint('torso', 'body', [0, 2, 0], [-.05, 0, 0]).add('torso', blob(1.9, 1.8, 3.2, 2.5, (p, u) => { p.x *= 1 - .08 * Math.max(0, u.y); }, 11), skin, [0, 2, 0], [-.05, 0, 0]);
  b.joint('hips', 'torso', [0, 1.9, -1.35]).add('hips', blob(1.7, 1.62, 1.0, 2.3), skin, [0, 1.9, -1.35]);
  b.joint('neck', 'torso', [0, 2.35, 1.35]).add('neck', tube([[0, 2.1, .95], [0, 2.33, 1.35], [0, 2.5, 1.8]], [.8, .72, .65], { cap: .5, sides: 16 }), skin);
  b.joint('head', 'neck', [0, 2.6, 1.85]).add('head', blob(1.25, 1.35, 1.2, 2.5, (p, u) => { const f = Math.max(0, u.z); p.x *= 1 - .22 * f * Math.max(0, -u.y) - .16 * Math.max(0, u.y); p.y += .05 * f * Math.abs(u.x) * Math.max(0, u.y); }), skin, [0, 2.6, 1.85]);
  b.pair((s, S) => {
    b.add('head', blob(.5, .55, .6, 2.2), skin, [s * .24, 2.92, 1.98]);                           // two domes of the forehead
    b.joint('ear' + S, 'head', [s * .62, 2.75, 1.7], [0, s * .55, 0]);
    const E = [[0, .42], [.32, .60], [.74, .56], [1.10, .32], [1.25, -.06], [1.08, -.42], [.70, -.70], [.42, -.85], [.22, -.62], [.05, -.22]];
    b.add('ear' + S, plate(E.map(p => [p[0] * s, p[1]]), .08), skin, [s * .62, 2.75, 1.7], [0, s * .55, 0]);
    b.add('ear' + S, plate(E.map(p => [(.60 + (p[0] - .60) * .86) * s, -.12 + (p[1] + .12) * .86]), .03), ear, [s * .62 + s * Math.sin(.55) * .034 * 1, 2.75, 1.7 + Math.cos(.55) * .034], [0, s * .55, 0]);
    const W = o.straight ? [[.32, 2.15, 2.35], [.34, 1.88, 2.56], [.35, 1.60, 2.74], [.34, 1.33, 2.86]] : [[.32, 2.15, 2.35], [.38, 1.99, 2.62], [.40, 2.00, 2.92], [.36, 2.16, 3.14]];
    b.add('head', tube(W.map(p => [p[0] * s, p[1], p[2]]), [.09, .075, .05, .015], { cap: .6, sides: 10 }), ivory);
    b.add('head', blob(.26, .30, .34, 2), skin, [s * .32, 2.2, 2.28]);                             // tusk sockets
  });
  b.eyes('head', .53, 2.62, 2.2, .045);
  const K = [[0, 2.3, 2.35], [0, 1.62, 2.52], [0, .95, 2.58], [0, .32, 2.76]];
  b.joint('trunk1', 'head', K[0]).add('trunk1', tube([[0, 2.42, 2.22], K[0], [0, 1.96, 2.46], K[1]], [.30, .28, .24, .2], { cap: .8, sides: 14 }), skin);
  b.joint('trunk2', 'trunk1', K[1]).add('trunk2', tube([K[1], [0, 1.28, 2.565], K[2]], [.2, .17, .14], { cap: .8, sides: 12 }), skin);
  b.joint('trunk3', 'trunk2', K[2]).add('trunk3', tube([K[2], [0, .6, 2.61], K[3]], [.14, .115, .09], { cap: .7, sides: 12 }), skin);
  // NOTE: hind legs are 1.65 long, not 1.7, so that the feet stand on the ground and not in it.
  for (const [n, h, z] of [['legF', 1.7, 1.05], ['legB', 1.65, -1.1]]) b.pair((s, S) => {
    b.leg(n + S, s * .58, h, z, [.34, .28], skin, { haunch: [.62, 1.0, .82], hup: .12, foot: .1 });
    b.add(n + S, tube([[s * .58, .18, z], [s * .58, .04, z], [s * .58, 0, z]], [.28, .32, .31], { sides: 16, steps: 4 }), skin);
    for (let i = -1; i < 2; i++) b.add(n + S, blob(.13, .1, .07, 2.4, null, 4), nail, [s * .58 + Math.sin(i * .62) * .295, .06, z + Math.cos(i * .62) * .295], [0, i * .62, 0]);
  });
  b.joint('tail', 'torso', [0, 1.95, -1.65]).add('tail', tube([[0, 1.95, -1.65], [0, 1.88, -1.9], [0, 1.5, -1.98], [0, 1.0, -1.96]], [.06, .055, .04, .025], { sides: 8 }), skin).add('tail', tube([[0, 1.04, -1.96], [0, .88, -1.96], [0, .70, -1.95]], [.028, .05, 0], { sides: 8 }), nail);
  return b;
}
const eleGait = { freq: 2.2, swing: .28, gait: 'diagonal', anim(a, t, m) { const s = Math.sin(t * 2.2); for (let i = 1; i < 4; i++) a.rot('trunk' + i, .05 * Math.sin(t * 1.1 - i * .7), 0, .12 / 3 * Math.sin(t * 2.2 - i * .5) * (.5 + .5 * m) * (i === 1 ? 1.4 : .8)); const f = .09 + .09 * Math.sin(t * 1.7); a.rot('earL', 0, -f, 0); a.rot('earR', 0, f, 0); a.rot('tail', 0, 0, .12 * Math.sin(t * 1.6)); a.rot('head', .03 * s * m, 0, 0); } };
BUILD.elephant = { name: 'African elephant', park: 'Akagera', target: { L: 5.8, H: 3.1, W: 2.2 }, ...eleGait, make: () => elephant({ k: 1, skin: '#6B655E' }) };

// ---------- lion, leopard
function cat(o) {
  const b = new Builder(o.k), k = o.k, tex = o.map && mat('', { map: o.map }), coat = tex || mat(o.coat), pale = mat(o.pale), dark = mat(o.dark), two = mat('', { blend: 1 });
  const body = (j, g, at, r) => tex ? b.add(j, g, coat, at, r) : b.add(j, g, two, at, r, [o.coat, o.pale, fadeY(.52, .66)]);
  const [tw, th, tl] = o.torso.map(v => v / k);
  b.joint('torso', 'body', [0, .78, 0]); body('torso', blob(tw, th, tl, 2.7, (p, u) => { const r = Math.max(0, -u.z - .1); if (u.y < 0) p.y *= 1 - .34 * r; p.x *= 1 - .12 * r; }, 10), [0, .78, 0]);
  b.joint('hips', 'torso', [0, .8, -.45]); body('hips', blob(.5 * tw / .6, .5, .5, 2.2), [0, .79, -.47]);
  b.joint('chest', 'torso', [0, .84, .45]); body('chest', blob(.66 * tw / .6, o.map ? th : .62, .5, 2.4), [0, .84, .55]);
  if (tex) b.add('torso', blob(tw * .72, .2, tl * .8, 2.4), pale, [0, .78 - th / 2 + .115, .05]);
  b.joint('neck', 'chest', [0, .92, .68]).add('neck', tube([[0, .88, .55], [0, .95, .86]], [.22, .165], { cap: .6 }), coat);
  b.joint('head', 'neck', [0, .96, .92]).add('head', blob(.36, .32, .42, 2.6, (p, u) => { p.x *= 1 - .22 * Math.max(0, u.z); if (u.y > 0) p.y *= 1 - .22 * Math.max(0, u.z); }), coat, [0, .96, .92]);
  b.add('head', blob(.2, .18, .22, 2.8), pale, [0, .905, 1.14]).add('head', blob(.095, .05, .05, 2.6, null, 5), dark, [0, .968, 1.235]).add('head', blob(.17, .05, .16, 2.4, null, 5), dark, [0, .835, 1.14]);
  b.pair(s => { b.add('head', blob(.10, .105, .05, 2.2, (p, u) => { p.x *= 1 - .4 * Math.max(0, u.y); }, 5), coat, [s * .137, 1.105, .92], [0, s * .3, -s * .3]).add('head', blob(.055, .06, .026, 2, null, 4), dark, [s * .139, 1.108, .944], [0, s * .3, -s * .3]); b.add('head', blob(.075, .035, .03, 2, null, 4), pale, [s * .085, .985, 1.095]); });
  b.eyes('head', .088, 1.008, 1.093, .019);
  if (o.mane) {                                                                                 // two flat-shaded icosahedrons, stretched back
    b.joint('mane', 'neck', [0, .92, .72]); const M = mat('#5C3B1E', { flat: 1 }), ico = (x, y, z, sx, sy, sz) => { const g = new T.IcosahedronGeometry(.44, 2), P = g.attributes.position, r = v => { const q = Math.sin(v.x * 91 + v.y * 57 + v.z * 23) * 43758.5; return .93 + .12 * (q - Math.floor(q)); }, v = V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.set(...v.toArray().map(e => Math.round(e * 1e3) / 1e3)); v.multiplyScalar(r(v)); P.setXYZ(i, v.x * sx, v.y * sy, v.z * sz); } g.computeVertexNormals(); b.add('mane', g, M, [x, y, z]); };
    ico(0, .95, .70, .90, .92, .62); ico(0, .85, .50, .84, .92, .85);
  }
  for (const [n, x, z] of [['legF', .24, .52], ['legB', .22, -.52]]) b.pair((s, S) => {
    const X = s * x * Math.min(1, tw / .6);
    b.leg(n + S, X, .62, z, [.095, .055], coat, { parent: n === 'legF' ? 'chest' : 'hips', rMid: .072, knee: .28, foot: .05, haunch: n === 'legF' ? [.2, .42, .3] : [.22, .46, .38], hup: .03, hin: .86 });
    b.add(n + S + '2', blob(.14, .08, .18, 2.8, null, 6), coat, [X, .04, z + .035]);
  });
  const t = o.tail.map(p => [p[0], p[1] / k, p[2] / k]), i = t.length >> 1;
  b.joint('tail1', 'hips', t[0]).add('tail1', tube(t.slice(0, i + 1), [.04, .032], { cap: .5, sides: 8 }), coat);
  b.joint('tail2', 'tail1', t[i]).add('tail2', tube(t.slice(i), [.032, o.map ? .03 : .022], { cap: .7, sides: 8 }), coat);
  const e = t[t.length - 1]; if (o.map) b.add('tail2', blob(.07, .07, .09, 2), dark, e); else b.add('tail2', tube([[e[0], e[1] + .02, e[2] + .03], [e[0], e[1] - .02, e[2] - .05], [e[0], e[1] - .02, e[2] - .15]], [.022, .06, 0], { sides: 8 }), mat('#5C3B1E'));
  return b;
}
function catAnim(f, tail, wave) { return (a, t, m) => { const s = Math.sin(t * f); a.rot('torso', 0, wave * s * m, 0); a.rot('chest', 0, -wave * 1.6 * Math.sin(t * f - .8) * m, 0); a.rot('hips', 0, wave * 1.2 * Math.sin(t * f + .8) * m, 0); a.rot('neck', .03 * Math.sin(t * f * 2) * m, wave * .6 * s * m, 0); a.rot('tail1', 0, tail * Math.sin(t * 1.3), 0); a.rot('tail2', 0, tail * Math.sin(t * 1.3 - .9), 0); }; }
const LTAIL = [[0, .86, -.68], [0, .74, -.86], [0, .55, -.98], [0, .42, -1.12], [0, .40, -1.34]];
BUILD.lion = { name: 'Lion', park: 'Akagera', target: { L: 2.3, H: 1.05, W: .7 }, freq: 3.4, swing: .42, gait: 'diagonal', flex: .55, anim: catAnim(3.4, .22, .03),
  variant: o => o.male === false ? 'lioness' : 'male', make: o => cat({ k: 1, coat: '#C49B59', pale: '#DFC48F', dark: '#2B211A', torso: [.6, .56, 1.35], mane: o.male !== false, tail: LTAIL }) };

// ---------- buffalo
function buffalo(o) {
  const b = new Builder(1), hide = mat('#2F2A26'), nose = mat('#1A1715', { rough: .85 }), horn = mat('', { blend: 1, rough: .85 }), w = o.span;
  b.joint('torso', 'body', [0, 1.05, 0]).add('torso', blob(.98, .88, 1.85, 2.7, (p, u) => { if (u.y < 0) p.y *= 1 - .16 * Math.max(0, -u.z); }, 10), hide, [0, 1.05, 0]);
  b.add('torso', blob(.66, .66, 1.15, 2.1), hide, [0, 1.215, .5]);                    // NOTE: hump reaches 1.54; centred on 1.48 it would float above the 1.5 shoulder height
  b.joint('neck', 'torso', [0, 1.14, .72]).add('neck', tube([[0, 1.14, .6], [0, 1.1, 1.0]], [.37, .27], { cap: .6 }), hide);
  const r = [.32, 0, 0]; b.joint('head', 'neck', [0, 1.08, 1.08], r).add('head', blob(.52, .48, .65, 2.8, (p, u) => { const f = Math.max(0, u.z + .1); p.x *= 1 - .30 * f; p.y *= 1 - .22 * f; }), hide, [0, 1.08, 1.08], r);
  b.add('head', blob(.33, .27, .13, 2.6), nose, [0, .985, 1.375], r).eyes('head', .222, 1.12, 1.2, .024);
  b.add('head', blob(.36, .13, .23, 2.4), horn, [0, 1.31, 1.1], r, ['#3D3630', '#6E6358', p => smooth(1.33, 1.38, p.y) * .5]);
  b.pair((s, S) => {
    const H = [[.08, 1.32, 1.12], [.24, 1.33, 1.09], [.38, 1.23, 1.05], [.475, 1.22, 1.04], [.505, 1.36, 1.04], [.42, 1.55, 1.03]].map(p => [s * (p[0] < .1 ? p[0] : p[0] * w), p[1], p[2]]);
    b.add('head', tube(H, [.085, .085, .07, .05, .03, .006], { cap: .4, sides: 10 }), horn, undefined, undefined, ['#3D3630', '#6E6358', p => smooth(.34 * w, .5 * w, Math.abs(p.x))]);
    b.joint('ear' + S, 'head', [s * .24, 1.17, .98]).add('ear' + S, blob(.27, .12, .05, 2, null, 5), hide, [s * .345, 1.13, .96], [0, 0, -s * .35]);
    for (const [n, z] of [['legF', .68], ['legB', -.68]]) { b.leg(n + S, s * .34, .72, z, [.13, .1], hide, { rMid: .105, knee: .38, foot: .09, haunch: [.26, .66, .44], hup: .06, hin: .82 }); b.add(n + S + '2', tube([[s * .34, .12, z], [s * .34, .02, z + .01], [s * .34, 0, z + .01]], [.09, .105, .1], { steps: 4 }), nose); }
  });
  b.joint('tail', 'torso', [0, 1.02, -.92]).add('tail', tube([[0, 1.12, -.88], [0, 1.02, -.95], [0, .72, -.99], [0, .42, -.98]], [.035, .03, .022, .015], { sides: 8 }), hide).add('tail', tube([[0, .44, -.98], [0, .34, -.98], [0, .24, -.98]], [.018, .035, 0], { sides: 8 }), nose);
  return b;
}
BUILD.buffalo = { name: 'Cape buffalo', park: 'Akagera, Volcanoes', target: { L: 3, H: 1.5, W: 1.1 }, freq: 2.8, swing: .26, gait: 'diagonal', flex: .3, variant: o => String(o.span || 1), make: o => buffalo({ span: o.span || 1 }),
  anim(a, t, m) { a.rot('head', .06 * Math.sin(t * 5.6) * m + .03 * Math.sin(t * .7) * (1 - m), 0, 0); a.rot('tail', 0, 0, .18 * Math.sin(t * 1.9)); const e = .12 * Math.max(0, Math.sin(t * 1.3)) * Math.sin(t * 9); a.rot('earL', 0, 0, e); a.rot('earR', 0, 0, -e); } };

// ---------- rhino
BUILD.rhino = { name: 'Rhino', park: 'Akagera', target: { L: 3.7, H: 1.65, W: 1.3 }, freq: 2.6, swing: .24, gait: 'diagonal', flex: .2,
  anim(a, t, m) { a.rot('torso', 0, 0, .012 * Math.sin(t * 2.6) * m); a.rot('head', .03 * Math.sin(t * 2.6) * m + .03 * Math.sin(t * .6), 0, 0); a.rot('tail', 0, 0, .2 * Math.sin(t * 1.7)); a.rot('earL', 0, .25 * Math.sin(t * .9), 0); a.rot('earR', 0, .25 * Math.sin(t * .7 + 1), 0); },
  make() {
    const b = new Builder(1), hide = mat('#76726D'), horn = mat('#4E4944', { rough: .85 }), r = [.25, 0, 0];
    b.joint('torso', 'body', [0, 1.15, 0]).add('torso', blob(1.22, 1.05, 2.2, 2.8, (p, u) => { p.x *= 1 - .06 * Math.max(0, -u.z); }, 11), hide, [0, 1.15, 0]);
    b.add('torso', blob(.9, .74, 1.1, 2.1), hide, [0, 1.30, .56]);                                        // shoulder ridge
    b.add('torso', blob(1.16, .94, .22, 2.8), hide, [0, 1.17, .42]).add('torso', blob(1.14, .92, .22, 2.8), hide, [0, 1.16, -.5]);      // armour folds
    b.joint('neck', 'torso', [0, 1.2, .85]).add('neck', tube([[0, 1.22, .72], [0, 1.18, 1.2]], [.45, .31], { cap: .5, sides: 14 }), hide);
    b.joint('head', 'neck', [0, 1.12, 1.35], r).add('head', blob(.55, .52, .95, 2.9, (p, u) => { const f = Math.max(0, u.z + .2); p.x *= 1 - .24 * f; if (u.y > 0) p.y *= 1 - .22 * f; else p.y *= 1 - .12 * f; }), hide, [0, 1.12, 1.35], r);
    b.add('head', cone([0, 1.16, 1.78], .68, .11, .24), horn).add('head', cone([0, 1.24, 1.54], .28, .08, .07), horn).eyes('head', .225, 1.19, 1.5, .022);
    b.pair((s, S) => {
      b.joint('ear' + S, 'head', [s * .24, 1.36, 1.08]).add('ear' + S, tube([[s * .2, 1.28, 1.08], [s * .24, 1.38, 1.08], [s * .26, 1.52, 1.07]], [.04, .06, .008], { sides: 9, flat: 1 }), hide);
      for (const [n, z] of [['legF', .8], ['legB', -.78]]) { b.leg(n + S, s * .42, .76, z, [.2, .16], hide, { rMid: .165, knee: .36, foot: .145, haunch: [.38, .76, .56], hup: .08, hin: .84 }); b.add(n + S + '2', tube([[s * .42, .14, z], [s * .42, .03, z + .01], [s * .42, 0, z + .01]], [.15, .18, .17], { steps: 4, sides: 14 }), hide); for (let i = -1; i < 2; i++) b.add(n + S + '2', blob(.1, .08, .06, 2.2, null, 4), horn, [s * .42 + Math.sin(i * .7) * .16, .045, z + .01 + Math.cos(i * .7) * .16], [0, i * .7, 0]); }
    });
    b.joint('tail', 'torso', [0, 1.3, -1.05]).add('tail', tube([[0, 1.32, -1.03], [0, 1.15, -1.14], [0, .72, -1.15]], [.045, .04, .02], { sides: 8 }), hide).add('tail', tube([[0, .74, -1.15], [0, .64, -1.15], [0, .56, -1.15]], [.02, .03, 0], { sides: 8 }), horn);
    return b;
  } };

BUILD.leopard = { name: 'Leopard', park: 'Akagera', target: { L: 1.8, H: .7, W: .48 }, freq: 4.5, swing: .48, gait: 'diagonal', flex: .7, anim: catAnim(4.5, .2, .06),
  make: () => cat({ k: .68, map: 'leopard', pale: '#EDE0C4', dark: '#2A1F14', torso: [.42, .38, 1.05], tail: [[0, .585, -.46], [0, .47, -.60], [0, .31, -.68], [0, .22, -.84], [0, .27, -1.0], [0, .38, -1.05], [0, .43, -.98]] }) };

// ---------- giraffe
BUILD.giraffe = { name: 'Giraffe', park: 'Akagera', target: { L: 2.8, H: 2.9, top: 5, W: 0 }, freq: 2, swing: .22, gait: 'pace', flex: .25,
  anim(a, t, m) { a.rot('neck', -.08 * Math.sin(t * 2) * m + .015 * Math.sin(t * .5), .06 * Math.sin(t * .33) * (1 - m), 0); a.rot('head', .05 * Math.sin(t * 2 - .6) * m, 0, 0); a.rot('tail', 0, 0, .2 * Math.sin(t * 1.5)); const e = .2 * Math.max(0, Math.sin(t * .8)) * Math.sin(t * 7); a.rot('earL', 0, 0, e); a.rot('earR', 0, 0, -e); },
  make() {
    const b = new Builder(1), hide = mat('', { map: 'giraffe' }), base = mat('#DFB86B'), hoof = mat('#2A2420'), brown = mat('#784A24'), tilt = [-.26, 0, 0], dir = [.22, 0, 0];
    b.joint('torso', 'body', [0, 2.55, 0], tilt).add('torso', blob(.9, 1.0, 1.6, 2.6, (p, u) => { const r = Math.max(0, -u.z); p.x *= 1 - .14 * r; p.y *= 1 - .18 * r; }, 10), hide, [0, 2.55, 0], tilt);
    const n = d => [0, 2.85 + Math.cos(.22) * d, .68 + Math.sin(.22) * d];
    b.joint('neck', 'torso', [0, 2.85, .68], dir).add('neck', tube([[0, 2.62, .42], n(0), n(.55), n(1.2), n(2.1)], [.42, .35, .27, .215, .18], { cap: .4, sides: 14 }), hide);
    b.add('neck', tube([[0, 3.05, .42], [0, 3.55, .60], [0, 4.2, .80], [0, 4.86, .98]], [.03, .055, .05, .03], { sides: 8, flat: .5, cap: .5 }), brown);   // mane
    b.joint('head', 'neck', [0, 4.82, 1.12]).add('head', blob(.24, .22, .48, 2.8, (p, u) => { const f = Math.max(0, u.z); p.x *= 1 - .3 * f; if (u.y > 0) p.y *= 1 - .3 * f; }), base, [0, 4.82, 1.2], [.22, 0, 0]).add('head', blob(.2, .2, .2, 2), base, [0, 4.86, 1.08]).add('head', blob(.15, .1, .1, 2.4), brown, [0, 4.745, 1.4], [.22, 0, 0]);
    b.eyes('head', .112, 4.86, 1.21, .022);
    b.pair((s, S) => {
      b.add('head', tube([[s * .06, 4.9, 1.08], [s * .065, 5.06, 1.06]], [.018, .02], { sides: 8, cap: .8 }), base).add('head', blob(.055, .05, .055, 2, null, 4), hoof, [s * .065, 5.075, 1.06]);
      b.joint('ear' + S, 'head', [s * .1, 4.92, 1.04]).add('ear' + S, blob(.2, .075, .035, 2, null, 5), base, [s * .19, 4.93, 1.02], [0, 0, s * .12]);
      // NOTE: the hind legs are 1.85 long, the height of their own hip; 2.15 would push the hooves under the ground.
      for (const [q, x, h, z] of [['legF', .32, 2.15, .55], ['legB', .3, 1.85, -.58]]) { b.leg(q + S, s * x, h, z, [.09, .065], base, { rMid: .068, knee: h * .47, foot: .1, haunch: [.27, .95, .46], hup: .2, hin: .9 }); b.add(q + S, blob(.29, .86, .48, 2.2), hide, [s * x * .9, h + .22, z]); b.add(q + S + '2', blob(.155, .17, .165, 2, null, 5), base, [s * x, h * .47, z]).add(q + S + '2', tube([[s * x, .14, z], [s * x, .02, z + .015], [s * x, 0, z + .015]], [.066, .088, .084], { steps: 4 }), hoof); }
    });
    b.joint('tail', 'torso', [0, 2.25, -.8]).add('tail', tube([[0, 2.42, -.74], [0, 2.25, -.82], [0, 1.8, -.86], [0, 1.32, -.85]], [.04, .03, .02, .014], { sides: 8 }), base).add('tail', tube([[0, 1.36, -.85], [0, 1.2, -.85], [0, 1.02, -.85]], [.016, .045, 0], { sides: 8 }), hoof);
    return b;
  } };

// ---------- hippo
BUILD.hippo = { name: 'Hippopotamus', park: 'Akagera', target: { L: 3.6, H: 1.4, W: 1.55 }, freq: 2.4, swing: .2, gait: 'diagonal', water: .85,
  anim(a, t, m, o) {
    a.rot('torso', 0, 0, .05 * Math.sin(t * 2.4) * m); a.rot('head', .02 * Math.sin(t * .8), 0, 0); a.rot('jaw', .22 * smooth(.93, 1, Math.sin(t * .35)), 0, 0); const e = .4 * Math.max(0, Math.sin(t * 1.1)) * Math.sin(t * 14); a.rot('earL', 0, 0, e); a.rot('earR', 0, 0, -e);
    // NOTE: at waterY - 0.85 the back would still stand 0.55 above the water. In water the barrel sinks lower than the head, so only ears, eyes and nostrils show.
    const w = o.inWater ? 1 : 0; a.J.torso.position.y = a.rest.torso.p.y - .60 * w; a.J.head.position.y = a.rest.head.p.y + (.42 + .015 * Math.sin(t * .9)) * w;
  },
  make() {
    const b = new Builder(1), two = mat('', { blend: 1, rough: .4 }), top = mat('#64595A', { rough: .4 }), pink = mat('#9E7F80', { rough: .4 }), F = (lo, hi) => ['#64595A', '#9E7F80', fadeY(lo, hi)];
    b.joint('torso', 'body', [0, .88, 0]).add('torso', blob(1.48, 1.05, 2.25, 2.4, null, 11), two, [0, .88, 0], undefined, F(.4, .72));
    b.joint('neck', 'torso', [0, .95, .85]).add('neck', tube([[0, .90, .72], [0, .95, 1.2]], [.47, .37], { cap: .5, sides: 16 }), two, undefined, undefined, F(.45, .78));
    b.joint('head', 'neck', [0, .96, 1.28]).add('head', blob(.82, .65, .72, 3, (p, u) => { p.x *= 1 - .14 * Math.max(0, u.z) - .1 * Math.max(0, u.y); }), two, [0, .96, 1.28], undefined, F(.66, .86));
    b.add('head', blob(.88, .3, .58, 3, (p, u) => { p.x *= 1 - .16 * Math.max(0, -u.z); }), two, [0, .9, 1.66], undefined, F(.76, .92));      // upper half of the muzzle
    b.joint('jaw', 'head', [0, .82, 1.38]).add('jaw', blob(.80, .2, .56, 3), pink, [0, .725, 1.635]);
    b.pair((s, S) => {
      b.add('head', blob(.15, .1, .16, 2, null, 5), top, [s * .22, 1.045, 1.84]).add('head', blob(.05, .025, .05, 2, null, 4), mat('#2E2627', { rough: .4 }), [s * .22, 1.09, 1.86]);
      b.add('head', blob(.15, .15, .17, 2, null, 5), top, [s * .27, 1.255, 1.4]);
      b.joint('ear' + S, 'head', [s * .34, 1.28, 1.12]).add('ear' + S, blob(.1, .19, .07, 2, null, 5), pink, [s * .325, 1.285, 1.13], [0, 0, -s * .3]);
      for (const [n, z] of [['legF', .72], ['legB', -.75]]) { b.leg(n + S, s * .48, .56, z, [.22, .19], two && top, { foot: .08, haunch: [.44, .56, .54], hup: .08, hin: .86 }); b.add(n + S, tube([[s * .48, .12, z], [s * .48, .03, z + .02], [s * .48, 0, z + .02]], [.19, .22, .21], { steps: 4, sides: 14 }), top); for (let i = -1; i < 2; i++) b.add(n + S, blob(.09, .07, .06, 2, null, 4), pink, [s * .48 + Math.sin(i * .65) * .2, .045, z + .02 + Math.cos(i * .65) * .2]); }
    });
    b.eyes('head', .325, 1.275, 1.43, .028);
    b.joint('tail', 'torso', [0, 1.0, -1.08]).add('tail', tube([[0, 1.05, -1.06], [0, .9, -1.16], [0, .66, -1.17]], [.05, .04, .015], { sides: 8 }), top);
    return b;
  } };

// ---------- crocodile
BUILD.crocodile = { name: 'Nile crocodile', park: 'Akagera', target: { L: 4.2, H: .55, W: .95 }, measure: 'all', freq: 3, swing: .3, gait: 'none', water: .3,
  anim(a, t, m, o) { const w = .25 + .75 * m; for (let i = 0; i < 3; i++) a.rot('tail' + (i + 1), 0, .25 * Math.sin(t * 3 - i * .8) * w, 0); a.rot('torso', 0, -.05 * Math.sin(t * 3) * m, 0); a.rot('head', 0, .07 * Math.sin(t * 3 + .6) * m, 0); a.rot('jaw', .30 * smooth(.35, .8, Math.sin(t * .28)) * (1 - m), 0, 0); let k = 0; for (const n of ['legFL', 'legBR', 'legFR', 'legBL']) { const s = n.endsWith('L') ? 1 : -1, p = t * 3 + (k++ < 2 ? 0 : Math.PI), W = o.inWater ? .3 : 1; a.rot(n, 0, s * .3 * Math.sin(p) * m * W, s * .22 * Math.max(0, -Math.cos(p)) * m * W); } },
  make() {
    const b = new Builder(1), R = .45, two = mat('', { blend: 1, rough: R }), sc = mat('#4A5236', { rough: R }), pale = mat('#8F8E6E', { rough: R }), F = (lo, hi) => ['#4A5236', '#8F8E6E', fadeY(lo, hi)], ridge = (j, x, y, z, h) => b.add(j, tube([[x, y - .02, z], [x, y + h * .6, z - h * .15], [x, y + h, z - h * .5]], [h * .62, h * .4, 0], { sides: 5, steps: 3 }), sc);
    b.joint('torso', 'body', [0, .28, 0]).add('torso', blob(.82, .34, 1.55, 2.6, (p, u) => { p.x *= 1 - .22 * u.z * u.z; }, 10), two, [0, .28, 0], undefined, F(.14, .26));
    for (let i = 0; i < 8; i++) for (const x of [-.2, -.07, .07, .2]) ridge('torso', x, .43 - Math.abs(x) * .12 - (Math.abs(i - 3.5) > 3 ? .03 : 0), .6 - i * .175, .075);
    b.joint('head', 'torso', [0, .26, .62]).add('head', blob(.44, .15, .95, 2.7, (p, u) => { p.x *= .78 - .30 * u.z + (u.z > .75 ? .08 : 0); if (u.y > 0) p.y *= .8 - .3 * u.z; }, 9), sc, [0, .305, .95]).add('head', tube([[0, .28, .5], [0, .28, .72]], [.24, .19], { cap: .5, flat: 1.25 }), two, undefined, undefined, F(.14, .26));
    b.joint('jaw', 'head', [0, .24, .62]).add('jaw', blob(.42, .09, .92, 2.7, (p, u) => { p.x *= .78 - .30 * u.z; }, 8), pale, [0, .205, .945]);
    b.pair((s, S) => {
      b.add('head', blob(.09, .09, .13, 2, null, 5), sc, [s * .1, .375, .70]).add('head', blob(.05, .04, .06, 2, null, 4), sc, [s * .035, .325, 1.38]);
      for (let i = 0; i < 7; i++) b.add('head', tube([[s * (.185 - i * .0145), .27, .82 + i * .085], [s * (.187 - i * .0145), .215, .82 + i * .085]], [.012, 0], { sides: 5, steps: 2 }), mat('#ECE6D6', { rough: .85 }));
      for (const [n, z] of [['legF', .5], ['legB', -.52]]) {
        b.joint(n + S, 'torso', [s * .28, .25, z]); const K = [s * .41, .225, z + (n === 'legF' ? -.04 : .04)], E = [s * .405, .05, z + (n === 'legF' ? .03 : .08)];
        b.add(n + S, tube([[s * .2, .25, z], [s * .32, .245, z], K], [.11, .09, .065], { cap: .7, sides: 9 }), sc).add(n + S, tube([K, E], [.065, .045], { cap: .6, sides: 8, steps: 3 }), sc).add(n + S, blob(.12, .05, .19, 2.2, null, 5), sc, [E[0], .025, E[2] + .06], [0, s * .15, 0]);
      }
    });
    b.eyes('head', .132, .39, .72, .022);
    const L = [[-.78, .7, .56, .30], [-1.48, .65, .36, .22], [-2.13, .6, .2, .15]], E = [.05, .05];
    L.forEach(([z, l, w, h], i) => { const n = L[i + 1] || [0, 0, ...E], y = .22 - i * .03; b.joint('tail' + (i + 1), i ? 'tail' + i : 'torso', [0, .22, z]); b.add('tail' + (i + 1), blob(w, h, l + .22, 3.2, (p, u) => { const t = (1 - u.z) / 2; p.x *= 1 + (n[2] / w - 1) * t; p.y *= 1 + (n[3] / h - 1) * t; }, 7), two, [0, y, z - l / 2 + (i ? .05 : .03) + (i === 2 ? .06 : 0)], undefined, F(.1, .2)); for (let q = 0; q < 5; q++) { const f = (q + .5) / 5, H = h + (n[3] - h) * f; if (i) ridge('tail' + (i + 1), 0, y + H * .42, z - l * f, .085 - .02 * f * i); else for (const s of [-1, 1]) ridge('tail1', s * .09 * (1 - f), y + H * .44, z - l * f, .08); } });
    return b;
  } };

// ---------- gorilla, chimp
function ape(o) {
  const b = new Builder(o.k), k = o.k, fur = mat(o.fur), face = mat(o.face), pale = mat(o.pale || o.face), rx = [.65, 0, 0], W = o.wide, up = o.neck;
  b.joint('pelvis', 'body', [0, .65, -.35]).add('pelvis', blob(.62 * W, .42, .44, 2.4), fur, [0, .65, -.35]);
  b.joint('chest', 'pelvis', [0, .78, -.2], rx).add('chest', blob(.88 * W, .78, .68, 2.4, (p, u) => { p.x *= 1 - .14 * Math.max(0, -u.y); }, 11), fur, [0, 1.06, .02], rx).add('chest', blob(.6 * W, .5, .5, 2.2), fur, [0, .82, -.2], rx);
  if (o.silver) b.add('chest', blob(.82 * W, .66, .50, 2.4), mat('#8D8F91'), [0, 1.095, -.10], rx).add('pelvis', blob(.52, .34, .34, 2.2), mat('#8D8F91'), [0, .735, -.375]);
  const y = 1.32 + up, z = .36;
  b.joint('neck', 'chest', [0, 1.2, .2]).add('neck', tube([[0, 1.14, .12], [0, y - .06, z - .04]], [.27 * W, .175], { cap: .5 }), fur);
  b.joint('head', 'neck', [0, y, z]).add('head', blob(.36, .4, .38, 2.4, (p, u) => { if (o.crest && u.y > 0) { p.x *= 1 - .42 * u.y; p.z -= .05 * u.y; } }), fur, [0, y, z]);
  b.add('head', blob(.23, .2, .1, 2.6), face, [0, y - .015, z + .155]).add('head', blob(.25, .055, .08, 2.2), o.ears ? face : fur, [0, y + .055, z + .158]).add('head', blob(.2, .17, .17, 2.4), pale, [0, y - .105, z + .165]);
  b.pair((s, S) => {
    b.add('head', blob(.035, .03, .02, 2, null, 4), mat('#120E0B', { rough: .35 }), [s * .035, y - .055, z + .243]);
    if (o.ears) b.add('head', blob(.03 / k * .7, .16 / k, .15 / k, 2, null, 6), face, [s * .205, y + .02, z - .02], [0, -s * .5, 0]); else b.add('head', blob(.03, .07, .05, 2, null, 4), face, [s * .175, y - .01, z]);
    const A = s * .46 * W, a = 'arm' + S, l = 'leg' + S, r = o.limb;
    b.joint(a, 'chest', [A, 1.08, .22]).add(a, blob(.3 * r, .4, .34, 2.2), fur, [A * .94, 1.06, .2]).add(a, tube([[A, 1.08, .22], [A * 1.03, .8, .21], [A * 1.02, .54, .2]], [.14 * r, .145 * r, .125 * r], { cap: .6 }), fur);
    b.joint(a + '2', a, [A * 1.02, .54, .2]).add(a + '2', tube([[A * 1.02, .54, .2], [A * 1.02, .34, .22], [A, .09, .24]], [.125 * r, .12 * r, .075 * r], { cap: .6 }), fur).add(a + '2', blob(.14, .12, .14, 3, null, 6), face, [A, .06, .255]);
    const X = s * .26 * W; b.joint(l, 'pelvis', [X, .62, -.35]).add(l, blob(.3 * r, .44, .4, 2.2), fur, [X, .56, -.3]).add(l, tube([[X, .62, -.35], [X * 1.04, .34, -.26]], [.15 * r, .125 * r], { cap: .6, steps: 3 }), fur);
    b.joint(l + '2', l, [X * 1.04, .34, -.26]).add(l + '2', tube([[X * 1.04, .34, -.26], [X * 1.02, .05, -.34]], [.125 * r, .09 * r], { cap: .5, steps: 3 }), fur).add(l + '2', blob(.15, .08, .3, 2.6, null, 6), face, [X * 1.02, .04, -.27]);
  });
  b.eyes('head', .06, y + .018, z + .205, .017);
  return b;
}
function apeAnim(f) {
  return (a, t, m, o) => {
    const s = Math.sin(t * f), st = o.state; let q = a.mix = (a.mix || 0) + (((st === 'chestBeat' || st === 'perch') ? 1 : 0) - (a.mix || 0)) * .12; if (o.snap) q = a.mix = st ? 1 : 0;
    a.rot('armL', .32 * s * m, 0, 0); a.rot('armR', -.32 * s * m, 0, 0); a.rot('armL2', -.35 * Math.max(0, -Math.cos(t * f)) * m, 0, 0); a.rot('armR2', -.35 * Math.max(0, Math.cos(t * f)) * m, 0, 0);
    a.rot('legL', -.26 * s * m, 0, 0); a.rot('legR', .26 * s * m, 0, 0); a.rot('legL2', .3 * Math.max(0, Math.cos(t * f)) * m, 0, 0); a.rot('legR2', .3 * Math.max(0, -Math.cos(t * f)) * m, 0, 0);
    a.rot('chest', .012 * Math.sin(t * 1.4) * (1 - m), .05 * s * m, 0); a.rot('head', .03 * Math.sin(t * 1.1), .25 * Math.sin(t * .45) * (1 - m * .7), 0); a.rot('pelvis', 0, 0, 0); a.lift = 0;                                      // the torso dips by itself, about 0.05 m, because the knuckles stay on the ground
    if (q > .002) {
      const L = Math.sin(t * 14), B = st === 'perch' ? 0 : 1, C = a.J, add = (n, x, y, z) => { C[n].rotation.x += x * q; C[n].rotation.y += y * q; C[n].rotation.z += z * q; };
      if (B) { a.last = 1; add('chest', -.85, 0, 0); add('head', .28, 0, 0); for (const [n, d] of [['L', 1], ['R', -1]]) { const h = .5 + .5 * L * d; add('arm' + n, .42 - .42 * h, 0, d * .22); add('arm' + n + '2', -1.62 - .22 * h, 0, -d * .85); } a.lift += .06 * q; add('legL', -.1, 0, 0); add('legR', -.1, 0, 0); }
      else { add('chest', -.62, 0, 0); add('head', .12, .5 * Math.sin(t * .6), 0); for (const [n, d] of [['L', 1], ['R', -1]]) { add('arm' + n, .36, 0, d * .06); add('arm' + n + '2', -.75, 0, -d * .12); add('leg' + n, -1.75, 0, d * .15); add('leg' + n + '2', 1.75, 0, 0); } a.lift -= .36 * q * a.scale; }
    }
  };
}
BUILD.gorilla = { name: 'Mountain gorilla', park: 'Volcanoes', target: { H: 1.45, W: .95 }, measure: 'top', freq: 2.5, swing: .32, gait: 'none', limb: 1.08, states: ['chestBeat'], anim: apeAnim(2.5), variant: o => o.isSilverback === false ? 'female' : 'silver',
  make: o => ape({ k: 1, fur: '#1E1D1D', face: '#2B2827', silver: o.isSilverback !== false, crest: o.isSilverback !== false, wide: 1, limb: 1, neck: 0 }) };

// ---------- monkeys: golden, blue, colobus
function monkey(o) {
  const b = new Builder(1), [w, h, d] = o.torso, leg = .32, cy = .36, back = mat(o.back), dark = mat(o.dark), face = mat(o.face || o.dark), hz = d / 2, hy = .485;   // head centre above the end of the chest: gives the blueprint's body length
  b.joint('torso', 'body', [0, cy, 0]).add('torso', blob(w, h, d, 2.3, (p, u) => { p.x *= 1 - .14 * Math.max(0, u.z); }), back, [0, cy, 0]);
  b.joint('head', 'torso', [0, hy - .05, d / 2 - .02]).add('head', tube([[0, cy - .01, d / 2 - .1], [0, hy - .04, hz - .02]], [.10, .085], { cap: .6 }), back).add('head', blob(.26, .26, .26, 2, null, 8), o.crown ? mat(o.crown) : back, [0, hy, hz]);
  b.add('head', blob(.17, .15, .08, 2.4, null, 6), face, [0, hy - .012, hz + .1]).add('head', blob(.10, .085, .09, 2.3, null, 6), face, [0, hy - .05, hz + .135]).add('head', blob(.15, .035, .04, 2, null, 5), o.crown ? mat(o.crown) : back, [0, hy + .05, hz + .108]);
  b.eyes('head', .04, hy + .018, hz + .138, .0135); b.pair(s => b.add('head', blob(.012, .01, .012, 2, null, 3), mat('#120E0B', { rough: .35 }), [s * .016, hy - .04, hz + .178]));
  b.pair((s, S) => {
    b.add('head', blob(.02, .07, .06, 2, null, 5), face, [s * .132, hy + .015, hz - .01]);
    if (o.cheek) b.add('head', blob(.075, .17, .12, 2, null, 6), mat(o.cheek), [s * .097, hy - .035, hz + .045], [0, 0, s * .18]);
    if (o.band) b.add('head', blob(.06, .13, .10, 2, null, 6), mat(o.band), [s * .094, hy - .055, hz + .035], [0, 0, s * .45]);
    for (const [n, z] of [['arm', d / 2 - .07], ['leg', -d / 2 + .07]]) {
      const N = n + S, x = s * w * .33; b.leg(N, x, leg, z, [.048, .026], o.upper ? mat(o.upper) : back, { rMid: .036, knee: .17, foot: .025, low: dark, haunch: n === 'leg' ? [.09, .2, .15] : [.085, .17, .11], hup: .03, hin: .95 });
      b.add(N + '2', blob(.05, .035, .1, 2.3, null, 5), dark, [x, .0175, z + .025]);
    }
  });
  if (o.band) b.add('head', blob(.18, .09, .13, 2, null, 6), mat(o.band), [0, hy - .098, hz + .035]);
  if (o.mantle) {                                                                              // white cape: two flared sheets with a ragged edge
    const M = mat(o.mantle, { side: T.DoubleSide }), cw = .46, ch = .35;
    b.joint('capeL', 'torso', [.03, cy + h / 2, 0]).joint('capeR', 'torso', [-.03, cy + h / 2, 0]);
    b.pair((s, S) => { for (const [e, u0] of [[0, 0], [.018, .35]]) b.add('cape' + S, sheet((u, v) => { const a = v * 1.25, rag = v > .98 ? .035 * Math.sin(u * 61 + e * 99) - .02 * Math.abs(Math.sin(u * 23)) : 0, H = ch * (.78 + .22 * Math.sin(u * Math.PI)) * (1 - e * 4) + rag, l = v * H; return [s * (.035 + e * .5 + Math.sin(Math.min(a * 1.25, 1.5)) * (w / 2 + .012) + Math.max(0, v - .45) * .07), cy + h / 2 + .012 + e - (1 - Math.cos(Math.min(a, 1.3))) * .08 - Math.max(0, l - .06) * .93, (u - .5) * cw * (.72 + .36 * Math.min(1, v * 1.8)) - .02 - v * .05]; }, 26, 9), M); });
    b.add('head', blob(.265, .25, .075, 2.1, null, 7), mat(o.mantle), [0, hy - .008, hz + .052]);
  }
  const seg = o.tail / 3, D = o.arc, P = [[0, cy + h * .22, -d / 2 + .02]]; for (let i = 0; i < 6; i++) { const q = P[i]; P.push([0, q[1] + Math.sin(D[i]) * seg / 2, q[2] - Math.cos(D[i]) * seg / 2]); }
  for (let i = 0; i < 3; i++) { const p = P.slice(i * 2, i * 2 + 3), white = o.plume && i > 0, m = i === 2 ? (o.tip ? mat(o.tip) : back) : i === 1 ? (o.plume ? mat(o.plume) : mat(o.tailMid || o.back)) : back; b.joint('tail' + (i + 1), i ? 'tail' + i : 'torso', p[0]); b.add('tail' + (i + 1), tube(p, white ? (i === 1 ? [.02, .035, .055] : [.055, .065, .02]) : [.021 - i * .002, .02 - i * .002, .019 - i * .002], { cap: .8, sides: 8 }), m); if (o.plume && i === 1) b.add('tail2', tube([p[0], [0, (p[0][1] + p[1][1]) / 2, (p[0][2] + p[1][2]) / 2]], [.022, .024], { cap: .5, sides: 8, steps: 3 }), back); }
  return b;
}
/** Bounding: front legs reach together, hind legs push together, the body flies between. */
function hopAnim(f, high, stream) { return (a, t, m) => { const p = t * f, s = Math.sin(p), hop = Math.max(0, s); a.rot('armL', -.62 * Math.cos(p) * m, 0, 0); a.rot('armR', -.62 * Math.cos(p - .35) * m, 0, 0); a.rot('legL', .62 * Math.cos(p) * m, 0, 0); a.rot('legR', .62 * Math.cos(p - .35) * m, 0, 0); for (const n of ['armL2', 'armR2', 'legL2', 'legR2']) a.rot(n, .7 * hop * m, 0, 0); a.rot('torso', .14 * Math.cos(p) * m, 0, 0); a.rot('head', -.12 * Math.cos(p) * m + .08 * Math.sin(t * .9) * (1 - m), .45 * Math.sin(t * .8) * (1 - m), 0); for (let i = 1; i < 4; i++) a.rot('tail' + i, (stream[i - 1] - .10 * Math.sin(p - i * .7)) * m + .05 * Math.sin(t * 1.4 - i * .6), .10 * Math.sin(t * 1.1 - i * .8), 0); if (a.J.capeL) { a.rot('capeL', 0, 0, .14 * hop * m); a.rot('capeR', 0, 0, -.14 * hop * m); } a.lift = high * hop * m; }; }
const ARC = [.15, .55, .75, .65, .25, -.25], DROP = [-.15, -.5, -.68, -.45, -.1, .2];
BUILD.golden_monkey = { name: 'Golden monkey', park: 'Volcanoes', target: { L: .55, H: .45, tail: .75 }, freq: 6.5, swing: .62, gait: 'none', anim: hopAnim(6.5, .13, [.1, .2, .2]),
  make: () => monkey({ torso: [.22, .2, .42], back: '#C98229', dark: '#22201E', cheek: '#E6C37A', upper: '#22201E', tail: .75, arc: ARC, tip: '#22201E' }) };
BUILD.forest_elephant = { name: 'Forest elephant', park: 'Volcanoes', target: { L: 5.8 * .78, H: 3.1 * .78, W: 2.2 * .78 }, ...eleGait, make: () => elephant({ k: .78, skin: '#57514A', straight: 1 }) };
BUILD.chimp = { name: 'Chimpanzee', park: 'Nyungwe', target: { H: 1.05, W: .58 }, measure: 'top', freq: 3.8, swing: .32, gait: 'none', limb: .71, states: ['perch'], anim: apeAnim(3.8),
  make: () => ape({ k: .66, fur: '#1B1918', face: '#5E4638', pale: '#8A6C56', ears: 1, wide: .80, limb: .78, neck: .07 }) };
BUILD.colobus = { name: 'Colobus monkey', park: 'Nyungwe', target: { L: .62, tail: .82 }, freq: 5.5, swing: .62, gait: 'none', anim: hopAnim(5.5, .2, [.25, .35, -.2]),
  make: () => monkey({ torso: [.24, .22, .48], back: '#1A1A1B', dark: '#1A1A1B', face: '#1A1A1B', mantle: '#F2F2EF', tail: .82, arc: DROP, plume: '#F2F2EF', tip: '#F2F2EF' }) };
BUILD.blue_monkey = { name: 'Blue monkey', park: 'Nyungwe', target: { L: .55, H: .45, tail: .68 }, freq: 6.5, swing: .62, gait: 'none', anim: hopAnim(6.5, .13, [.1, .2, .2]),
  make: () => monkey({ torso: [.22, .2, .42], back: '#586366', dark: '#242627', crown: '#242627', face: '#242627', band: '#D5D8D8', tail: .68, arc: ARC, tip: '#242627' }) };

// ---------- baboon
BUILD.baboon = { name: 'Olive baboon', park: 'Nyungwe', target: { L: .85, H: .62 }, freq: 4.2, swing: .34, gait: 'diagonal', flex: .5,
  anim(a, t, m) { a.rot('torso', 0, .04 * Math.sin(t * 4.2) * m, 0); a.rot('head', .05 * Math.sin(t * 8.4) * m, .4 * Math.sin(t * .7) * (1 - m), 0); a.rot('tail1', .08 * Math.sin(t * 1.5), 0, .08 * Math.sin(t * 2.1)); a.rot('tail2', .10 * Math.sin(t * 1.5 - .8), 0, .12 * Math.sin(t * 2.1 - .8)); },
  make() {
    const b = new Builder(1), coat = mat('#666248'), dark = mat('#2B2825');
    b.joint('torso', 'body', [0, .48, 0], [-.10, 0, 0]).add('torso', blob(.25, .27, .56, 2.4, (p, u) => { const r = Math.max(0, -u.z); p.x *= 1 - .14 * r; p.y *= 1 - .16 * r; }), coat, [0, .48, 0], [-.10, 0, 0]).add('torso', blob(.29, .30, .27, 2.1), coat, [0, .49, .14]);
    b.joint('head', 'torso', [0, .56, .27]).add('head', tube([[0, .52, .18], [0, .60, .33]], [.12, .095], { cap: .6 }), coat).add('head', blob(.19, .19, .2, 2.4), coat, [0, .625, .36]).add('head', blob(.14, .14, .26, 3, (p, u) => { p.x *= 1 - .2 * Math.max(0, u.z); if (u.y > 0) p.y *= 1 - .2 * Math.max(0, u.z); }), dark, [0, .585, .49], [.14, 0, 0]).add('head', blob(.135, .035, .04, 2, null, 5), coat, [0, .668, .445]).eyes('head', .048, .642, .458, .013);
    b.pair((s, S) => {
      b.add('head', blob(.025, .06, .05, 2, null, 5), dark, [s * .098, .635, .345]).add('head', blob(.06, .13, .11, 2, null, 6), coat, [s * .075, .6, .37]);
      for (const [n, z, h] of [['legF', .19, .42], ['legB', -.2, .41]]) { b.leg(n + S, s * .085, h, z, [.052, .03], coat, { rMid: .038, knee: .21, foot: .03, haunch: n === 'legB' ? [.115, .23, .19] : [.10, .22, .13], hup: .03 }); b.add(n + S + '2', blob(.055, .035, .12, 2.4, null, 5), dark, [s * .085, .0175, z + .03]); }
    });
    b.add('torso', blob(.10, .08, .04, 2, null, 5), mat('#8A5B55'), [0, .45, -.275]);
    b.joint('tail1', 'torso', [0, .52, -.27]).add('tail1', tube([[0, .52, -.25], [0, .64, -.31], [0, .80, -.32]], [.024, .021, .018], { cap: .8, sides: 8 }), coat);
    b.joint('tail2', 'tail1', [0, .80, -.32]).add('tail2', tube([[0, .80, -.32], [0, .72, -.41], [0, .56, -.44], [0, .42, -.45]], [.018, .017, .015, .012], { cap: .8, sides: 8 }), coat);
    return b;
  } };

// ---------- kingfisher: flies, so its root is the middle of the body
BUILD.kingfisher = { name: 'Pied kingfisher', park: 'Lake Kivu', target: { L: .26, W: .46 }, measure: 'bill', freq: 28, swing: .65, gait: 'none', fly: 1.25,
  anim(a, t, m, o) { const f = .65 * Math.sin(t * 28), T0 = 7, q = (t % T0) / T0, d = m ? smooth(.70, .80, q) - smooth(.84, .97, q) : 0, tuck = smooth(.70, .76, q) - smooth(.82, .88, q), k = m * tuck; a.rot('wingL', 0, -1.15 * k, f * (1 - k)); a.rot('wingR', 0, 1.15 * k, -f * (1 - k)); a.rot('body', -.30 * (1 - k) + (smooth(.70, .75, q) - smooth(.82, .86, q)) * 1.35 * m, 0, 0); a.rot('head', .25 * (1 - k), 0, 0); a.rot('tail', .12 * Math.sin(t * 28), 0, 0); a.dive = d; a.lift = .025 * Math.sin(t * 2.3); },
  make() {
    const b = new Builder(1), K = mat('#1E1F21'), W = mat('#F4F4F2'), Wd = mat('#F4F4F2', { side: T.DoubleSide }), Kd = mat('#1E1F21', { side: T.DoubleSide });
    b.add('body', blob(.1, .1, .22, 2.2), W).add('body', blob(.094, .05, .2, 2.2), K, [0, .028, -.006]).add('body', blob(.103, .085, .022, 2.2, null, 6), K, [0, -.008, .05]).add('body', blob(.096, .07, .010, 2.2, null, 6), K, [0, -.01, .022]);
    b.joint('head', 'body', [0, .03, .1]).add('head', blob(.085, .08, .09, 2.1), W, [0, .042, .125]).add('head', blob(.074, .04, .1, 2.1), K, [0, .068, .118]).add('head', blob(.09, .018, .085, 2.2, null, 6), K, [0, .043, .128]);
    for (let i = 0; i < 3; i++) b.add('head', tube([[0, .075, .09 - i * .012], [0, .1 - i * .008, .06 - i * .02]], [.009, 0], { sides: 5, steps: 2 }), K);
    b.add('head', tube([[0, .038, .155], [0, .034, .295]], [.013, 0], { sides: 8, steps: 3 }), K).eyes('head', .038, .05, .142, .007);
    b.joint('tail', 'body', [0, .01, -.1]).add('tail', blob(.045, .010, .1, 3, null, 5), W, [0, .008, -.135]).add('tail', blob(.047, .012, .022, 3, null, 4), K, [0, .008, -.165]);
    // NOTE: 0.23 for each wing gives the 0.46 wingspan only if both pivots sit on the middle of the back.
    b.pair((s, S) => { b.joint('wing' + S, 'body', [0, .045, .02]); const f = (a, c, dy) => sheet((u, v) => { const x = a + (c - a) * u, w = .1 * (1 - x) ** .75 + .004; return [s * x * .23, .045 + dy + .012 * Math.sin(x * 3), .06 - x * .03 - v * w]; }, 4, 2); b.add('wing' + S, f(0, .45, 0), Kd).add('wing' + S, f(.45, .6, 0), Wd).add('wing' + S, f(.6, 1, 0), Kd).add('wing' + S, sheet((u, v) => [s * (.05 + u * .11), .0475 + .012 * Math.sin((.22 + u * .48) * 3), .035 - u * .02 - v * .02], 3, 1), Wd); });
    return b;
  } };

// ---------- crane
BUILD.crane = { name: 'Grey crowned crane', park: 'Lake Kivu', target: { top: 1.05, W: 1.9 }, measure: 'wings', freq: 2.5, swing: .45, gait: 'none', states: ['fly'],
  anim(a, t, m, o) {
    let q = a.mix = (a.mix || 0) + ((o.state === 'fly' ? 1 : 0) - (a.mix || 0)) * .08; if (o.snap) q = a.mix = o.state === 'fly' ? 1 : 0; const w = m * (1 - q), p = t * 2.5;
    for (const [n, d] of [['L', 0], ['R', Math.PI]]) { const s = Math.sin(p + d), up = Math.max(0, -Math.cos(p + d)); a.rot('leg' + n, .34 * s * w - .55 * up * w + 1.35 * q, 0, 0); a.rot('leg' + n + '2', 1.15 * up * w, 0, 0); }
    a.rot('neck', .10 * Math.sin(p * 2) * w + .95 * q, 0, 0); a.rot('head', -.10 * Math.sin(p * 2) * w - .85 * q, .3 * Math.sin(t * .6) * (1 - m) * (1 - q), 0); a.rot('torso', .12 * q, 0, 0);
    const F = Math.sin(t * 4); for (const [n, s] of [['L', 1], ['R', -1]]) { const J = a.J['wing' + n], R = a.wq[n]; R.flap.setFromAxisAngle(Z1, s * (.12 + .42 * F)); J.quaternion.copy(R.fold).slerp(R.flap, q); J.scale.set(.5 + .5 * q, 1, .62 + .38 * q); } a.lift = q * (.9 + .06 * Math.sin(t * 4 - 1.4));
  },
  init(a) { a.wq = {}; for (const [n, s] of [['L', 1], ['R', -1]]) { const y = V3(s, .12, 0).normalize(), x = V3(0, -.10, -s).normalize(), z = x.clone().cross(y).normalize(); y.copy(z).cross(x); a.wq[n] = { fold: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)), flap: new T.Quaternion() }; } },
  make() {
    const b = new Builder(1), grey = mat('#6D7175'), white = mat('#F2F2EE', { side: T.DoubleSide }), wing = mat('#6D7175', { side: T.DoubleSide }), gold = mat('#E3C24B'), red = mat('#B83227'), dark = mat('#26282A'), r = [-.22, 0, 0];
    b.joint('torso', 'body', [0, .62, 0], r).add('torso', blob(.24, .26, .42, 2.1, (p, u) => { p.x *= 1 - .3 * Math.max(0, -u.z); p.y *= 1 - .3 * Math.max(0, -u.z); }), grey, [0, .62, 0], r);
    b.add('torso', tube([[0, .6, -.14], [0, .54, -.26], [0, .45, -.33]], [.08, .06, .01], { sides: 9, flat: 1.1 }), dark);
    b.joint('neck', 'torso', [0, .66, .15]).add('neck', tube([[0, .61, .1], [0, .68, .17], [0, .82, .185], [0, .97, .2]], [.085, .055, .04, .034], { cap: .5 }), grey);
    b.joint('head', 'neck', [0, .97, .2]).add('head', blob(.085, .085, .095, 2), dark, [0, .995, .215]).add('head', tube([[0, .99, .25], [0, .978, .335]], [.017, 0], { sides: 7, steps: 3 }), dark).add('head', blob(.026, .06, .026, 2, null, 5), red, [0, .935, .245]);
    b.pair(s => b.add('head', blob(.014, .05, .05, 2, null, 5), white, [s * .041, .985, .21]).add('head', blob(.012, .018, .022, 2, null, 4), red, [s * .043, 1.018, .205])).eyes('head', .038, 1.005, .235, .008);
    for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * 2.3, l = .115; b.add('head', tube([[0, 1.022, .19], [Math.sin(a) * l, 1.022 + Math.cos(a) * l * .55, .19 - .075 - .02 * Math.cos(a)]], [.0055, .0015], { sides: 5, steps: 2 }), gold); }
    b.pair((s, S) => {
      const x = s * .05; b.joint('leg' + S, 'torso', [x, .52, -.01]).add('leg' + S, blob(.055, .13, .075, 2, null, 5), grey, [x, .53, -.01]).add('leg' + S, tube([[x, .52, -.01], [x, .27, -.01]], [.015, .013], { sides: 7, cap: .8, steps: 2 }), dark);
      b.joint('leg' + S + '2', 'leg' + S, [x, .27, -.01]).add('leg' + S + '2', blob(.032, .036, .032, 2, null, 4), dark, [x, .27, -.01]).add('leg' + S + '2', tube([[x, .27, -.01], [x, .012, -.01]], [.013, .011], { sides: 7, steps: 2 }), dark); for (const q of [-.5, 0, .5, 3.14]) b.add('leg' + S + '2', tube([[x, .008, -.01], [x + Math.sin(q) * .075, .006, -.01 + Math.cos(q) * (q > 3 ? .035 : .08)]], [.009, .004], { sides: 5, steps: 2 }), dark);
      const y = .69, W = (u0, u1, v0, v1, m) => b.add('wing' + S, sheet((u, v) => { const X = u0 + (u1 - u0) * u, V = v0 + (v1 - v0) * v, c = .33 * (1 - .35 * X * X); return [s * (.05 + X * .9), y + .03 * Math.sin(X * 3.1) - V * V * .02, .12 - X * .02 - V * c * (1 + (V > .9 ? .05 * Math.sin(X * 50) : 0))]; }, 9, 3), m);
      b.joint('wing' + S, 'torso', [s * .05, y, .08]); W(0, .62, 0, .5, white); W(0, .62, .5, 1, wing); W(.62, 1, 0, 1, mat('#26282A', { side: T.DoubleSide })); W(0, .5, .86, 1.05, mat('#7A2F22', { side: T.DoubleSide }));
    });
    return b;
  } };
const Z1 = V3(0, 0, 1);

// ---------------------------------------------------------------- gaits shared by the four-legged animals
const LEGS = ['legFL', 'legFR', 'legBL', 'legBR'], PHASE = { diagonal: [0, Math.PI, Math.PI, 0], pace: [0, Math.PI, 0, Math.PI] };
function walk(a, t, m) {
  const D = a.def, ph = PHASE[D.gait]; if (!ph) return;
  LEGS.forEach((n, i) => {
    const p = t * D.freq + ph[i], lift = Math.max(0, -Math.cos(p)), r = a.rest[n], L = a.legs[i];
    a.rot(n, D.swing * Math.sin(p) * m, 0, 0); if (D.flex && a.J[n + '2']) a.rot(n + '2', D.flex * lift * m, 0, 0);       // the knee folds while the leg comes forward
    a.J[n].position.y = r.p.y + lift * L * .035 * m;                                                                       // and the foot clears the ground
  });
}

/** Lowest point of the feet at 32 moments of one step, measured once per species. It keeps the standing foot exactly on the ground. */
const STEPS = 32, GROUND = new Map();
function groundTable(a, key) {
  if (GROUND.has(key)) return GROUND.get(key);
  const D = a.def, L = [], v = V3(); a.root.traverse(n => { if (n.isMesh) for (let p = n.parent; p; p = p.parent) if (/^(leg|arm)/.test(p.name)) { L.push(n); break; } });
  const M = []; for (let i = 0; i < STEPS; i++) {
    const t = i / STEPS * TAU / D.freq; a.lift = 0; walk(a, t, 1); D.anim(a, t, 1, {}); a.J.body.position.y = 0; a.root.updateMatrixWorld(true); let lo = 9;
    for (const n of L) { const P = n.geometry.attributes.position; for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(n.matrixWorld); if (v.y < lo) lo = v.y; } }
    M.push(lo);
  }
  GROUND.set(key, M); return M;
}

// ---------------------------------------------------------------- live animals
const PROTO = new Map(), _v = V3();
function proto(kind, o) { const D = BUILD[kind], k = kind + ':' + (D.variant ? D.variant(o) : ''); if (!PROTO.has(k)) PROTO.set(k, D.make(o).done(kind)); return PROTO.get(k); }
class Animal {
  constructor(kind, o) {
    const D = this.def = BUILD[kind]; this.kind = kind; this.phase = o.phase || 0; this.root = proto(kind, o).root.clone(true); this.J = {}; this.rest = {}; this.lift = 0; this.dive = 0;
    this.root.traverse(n => { if (n.isGroup && n !== this.root) { this.J[n.name] = n; this.rest[n.name] = { p: n.position.clone(), r: n.rotation.clone() }; } });
    this.root.updateMatrixWorld(true); if (o.fit) this.root.scale.z = stretch(kind, o); this.scale = kind === 'chimp' ? .66 : 1; this.legs = LEGS.map(n => this.J[n] ? this.J[n].getWorldPosition(_v).y - this.root.position.y : 0);
    /** Walking speed (m/s) at which the feet don't slide. */
    this.walkSpeed = D.gait === 'none' ? (D.limb ? 2 * D.swing * D.limb * D.freq / Math.PI : 0) : 2 * D.swing * Math.max(...this.legs) * D.freq / Math.PI; if (D.init) D.init(this); if (D.gait !== 'none' || D.limb) this.ground = groundTable(this, kind + ':' + (D.variant ? D.variant(o) : ''));
  }
  rot(n, x, y, z) { const j = this.J[n], r = this.rest[n].r; j.rotation.set(r.x + x, r.y + y, r.z + z); }
  /**
   * time in seconds. o.moving 0..1 (0 = stands and breathes), o.getGroundY(x, z), o.waterY (only passed while the animal is in water),
   * o.state 'chestBeat' (gorilla), 'perch' (chimp), 'fly' (crane), o.snap = change state at once.
   */
  update(time, o = {}) {
    const D = this.def, t = time + this.phase, m = o.state && D.limb ? 0 : o.moving === undefined ? 1 : o.moving, q = { ...o, inWater: o.waterY !== undefined && !!D.water }; this.lift = 0; this.dive = 0;
    walk(this, t, m); D.anim(this, t, m, q);
    if (this.ground && m > 0) { const f = ((t * D.freq / TAU) % 1 + 1) % 1 * STEPS, i = Math.floor(f), G = this.ground; this.lift -= (G[i % STEPS] + (G[(i + 1) % STEPS] - G[i % STEPS]) * (f - i)) * m; }
    this.J.body.position.y = this.lift;
    const p = this.root.position, g = o.getGroundY ? o.getGroundY(p.x, p.z) : 0;
    if (D.fly) { const low = (o.waterY === undefined ? g : o.waterY) + .06, high = low + (o.hover || D.fly); p.y = high + (low - high) * this.dive; } else p.y = q.inWater ? o.waterY - D.water : g;
    return this;
  }
}

/** Fish: one InstancedMesh, 40 to 80 fish, swimming in ellipses just under the water. */
class FishSchool {
  constructor(o) {
    const n = this.count = clamp(Math.round(o.count || 60), 40, 80), r = rng(o.seed || 9); this.kind = 'fish_school'; this.def = BUILD.fish_school; this.J = {}; this.rx = o.rx || 1.5; this.rz = o.rz || .8;
    if (!FishSchool.geo) FishSchool.geo = join([tube([[0, 0, .11], [0, 0, .03], [0, 0, -.045], [0, 0, -.07]], [0, .04, .016, .01], { sides: 6, steps: 5, flat: .42 }), sheet((u, v) => [.0005, (u - .5) * (.018 + v * .062), -.065 - v * .045 + (v > .9 ? .018 * (1 - Math.abs(u - .5) * 2) : 0)], 2, 2)].map(g => { g.deleteAttribute('uv'); return g; }));
    this.root = new T.Group(); this.root.name = 'fish_school'; const m = this.mesh = new T.InstancedMesh(FishSchool.geo, mat('#9FB3B8', { rough: .3, side: T.DoubleSide }), n); m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.root.add(m);
    this.F = []; for (let i = 0; i < n; i++) this.F.push([r() * TAU, .45 + Math.sqrt(r()) * .55, r() * .42, .38 + r() * .1, r() * 6]); this.d = new T.Object3D(); this.walkSpeed = 0;
  }
  update(time, o = {}) {
    const d = this.d, m = o.moving === undefined ? 1 : Math.max(.25, o.moving); this.root.position.y = 0; const top = o.waterY === undefined ? .75 : o.waterY - .15;
    this.F.forEach(([a, k, y, s, q], i) => { const A = a + time * s * m, x = Math.cos(A) * this.rx * k, z = Math.sin(A) * this.rz * k; d.position.set(x, top - y - .02 * Math.sin(time * 1.3 + q), z); d.rotation.set(0, Math.atan2(-Math.sin(A) * this.rx, Math.cos(A) * this.rz) + .16 * Math.sin(time * 9 + q), 0); d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix); });
    this.mesh.instanceMatrix.needsUpdate = true; return this;
  }
}
BUILD.fish_school = { name: 'Fish school', park: 'Lake Kivu', target: { L: .22, H: .08 }, measure: 'fish' };

/** Real size of what was built, at rest: L without the tail hanging behind, H at the shoulder, W over everything. */
function measure(kind, o = {}) {
  const D = BUILD[kind], r = {}; if (kind === 'fish_school') { new FishSchool({}); FishSchool.geo.computeBoundingBox(); const b = FishSchool.geo.boundingBox; return { L: b.max.z - b.min.z, H: b.max.y - b.min.y }; }
  const root = proto(kind, o).root, box = f => { const B = new T.Box3(), b = new T.Box3(); root.updateMatrixWorld(true); root.traverse(n => { if (n.isMesh && f(n)) { n.geometry.computeBoundingBox(); const g = n.geometry.attributes.position, v = V3(); for (let i = 0; i < g.count; i++) B.expandByPoint(v.fromBufferAttribute(g, i).applyMatrix4(n.matrixWorld)); } }); return B; };
  const under = (n, re) => { for (let p = n.parent; p && p !== root; p = p.parent) if (re.test(p.name)) return true; return false; }, all = box(() => true), body = box(n => !under(n, /^tail|^wing/)), trunk = box(n => /^(torso|chest|hips|pelvis)$/.test(n.parent.name));
  r.L = (D.measure === 'all' ? all : body).max.z - (D.measure === 'all' ? all : body).min.z; r.H = trunk.max.y; r.top = all.max.y; r.W = all.max.x - all.min.x; r.ground = all.min.y; r.full = all.max.z - all.min.z; return r;
}
/** The listed parts of some animals add up to less than the listed total length. {fit: true} stretches the animal to the total. */
function stretch(kind, o = {}) { const g = BUILD[kind].target.L, m = measure(kind, o).L; return g && kind !== 'kingfisher' && kind !== 'fish_school' && g / m > 1.1 ? g / m : 1; }
function create(kind, o = {}) { if (!BUILD[kind]) throw Error('Unknown animal: ' + kind); return kind === 'fish_school' ? new FishSchool(o) : new Animal(kind, o); }
const api = { create, measure, stretch, species: Object.keys(BUILD), info: BUILD, materials: MATS, prototypes: PROTO };
global.AnimalFactory = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : self);
