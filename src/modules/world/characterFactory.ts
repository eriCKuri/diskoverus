// Characters: a seeded generator that never hands out the same look twice in a row, a smooth change between movements,
// and one cheap crowd mesh for people too far away to need bones.
export type Rng = () => number;
export const seeded = (seed: number): Rng => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const pick = <V,>(r: Rng, l: readonly V[]): V => l[Math.min(l.length - 1, r() * l.length | 0)];

const WOMEN = ['wCasual', 'wKit', 'wSuit', 'wShirt', 'wOchre', 'wCoral', 'wDress', 'wKnit'] as const;
const MEN = ['mShirt', 'mKit', 'mCasual', 'mRust', 'mWhite', 'mKit2', 'mSuit', 'mHood'] as const;
const RIDERS = ['mCasual', 'mShirt', 'mWhite', 'mHood', 'mRust'] as const;
export const OUTFITS: Record<string, readonly string[]> = {
  wCasual: ['#6f2f7d', '#b3364f', '#2f6f8f', '#d8932a', '#3d7a52', '#c8643c', '#28456b'], wSuit: ['#20242c', '#3a2430', '#243247', '#5b4636'], wShirt: ['#e8e2d4', '#9cc3d6', '#e7b9a8', '#7fa58a', '#d9c25a'],
  wKnit: ['#4a2b22', '#22403f', '#6d2a35', '#8a6a3a', '#394a6b'], mHood: ['#2e3a44', '#6b2f2c', '#3f5a3a', '#8b8f92', '#c08a2e'], mShirt: ['#a9c3da', '#e6dfcf', '#7d3f3a', '#5b7a5f', '#31405c', '#c9a14a'],
  mSuit: ['#1d2026', '#2a3348', '#4a4038'], mWhite: ['#efece4', '#a8bfd2', '#d9c08e', '#54616e', '#8fae9a'],
};
const BAGS = ['#7a4a2a', '#23303d', '#8c2f39', '#3f5a3a', '#c08a2e', '#1c1d22'], HELMETS = ['#d8322f', '#f2c12e', '#e9e9e4', '#2f7dc0', '#1c1d22', '#2f8a55'];
export interface Variant { seed: number; model: string; h: number; w: number; tint: string | 0; tone: number; bag: string | 0; helmet: string | 0; key: string }
export class VariantGenerator {
  private recent: string[] = []; private n = 0;
  constructor(private seed = 1, private memory = 14) {}
  next(o: { woman?: boolean; rider?: boolean; model?: string; seed?: number } = {}): Variant {
    let v!: Variant;
    for (let t = 0; t < 12; t++) {
      const s = o.seed !== undefined ? o.seed : (this.seed * 7919 + this.n++) >>> 0, r = seeded(s), woman = o.woman ?? r() < .5;
      const model = o.model || pick(r, o.rider ? RIDERS : woman ? WOMEN : MEN), c = OUTFITS[model], tint = c && r() < .86 ? pick(r, c) : 0;
      v = { seed: s, model, h: +(.94 + r() * .12).toFixed(3), w: +(.95 + r() * .11).toFixed(3), tint, tone: r(), bag: !o.rider && r() < .16 ? pick(r, BAGS) : 0, helmet: o.rider ? pick(r, HELMETS) : 0, key: '' };
      v.key = model + '|' + tint; if (o.seed !== undefined || o.model || !this.recent.includes(v.key)) break;
    }
    this.recent.push(v.key); if (this.recent.length > this.memory) this.recent.shift(); return v;
  }
}

// ---------- movement states
export type MoveState = 'idle' | 'walk' | 'run' | 'crosswalkYield' | 'motoLean' | 'seated' | 'boardBoat' | 'fall';
export function stateOf(p: any): MoveState {
  if (p.board) return 'boardBoat'; if (p.pose === 'fall') return 'fall'; if (p.pose === 'ride' || p.pose === 'bike') return 'motoLean'; if (p.pose === 'sit') return 'seated';
  if (p.cross && p.cross.w > 0) return 'crosswalkYield'; return p.v > 3.4 ? 'run' : p.v > .15 ? 'walk' : 'idle';
}
export const FADE: Record<MoveState, number> = { idle: .22, walk: .18, run: .18, crosswalkYield: .25, motoLean: .3, seated: .3, boardBoat: .35, fall: .12 };
export const clampDt = (dt: number) => Math.min(.05, Math.max(0, dt));
interface Quat { x: number; y: number; z: number; w: number; copy(q: any): any; slerp(q: any, t: number): any }
/** Keeps the last pose of each person. When the movement changes, the bones glide from the old pose into the new one. */
export function crossFade(p: any, bones: Quat[], now: number, Q: new () => Quat) {
  const st = stateOf(p); let f = p.fade; const n = 20;
  if (!f || now - f.t > .5 || now < f.t) { f = p.fade = { st, t: now, k: 1, last: f ? f.last : Array.from({ length: n }, () => new Q()), from: f ? f.from : Array.from({ length: n }, () => new Q()), dur: .2 }; for (let i = 0; i < n; i++) f.last[i].copy(bones[i]); return; }
  const dt = clampDt(now - f.t); f.t = now;
  if (st !== f.st) { for (let i = 0; i < n; i++) f.from[i].copy(f.last[i]); f.st = st; f.k = 0; f.dur = FADE[st]; }
  if (f.k < 1) { f.k = Math.min(1, f.k + dt / f.dur); const e = f.k * f.k * (3 - 2 * f.k); for (let i = 0; i < n; i++) { const to = { x: bones[i].x, y: bones[i].y, z: bones[i].z, w: bones[i].w }; bones[i].copy(f.from[i]).slerp(to, e); } }
  for (let i = 0; i < n; i++) f.last[i].copy(bones[i]);
}

// ---------- the far crowd: one mesh, one draw, own colours for each person
export class Crowd {
  mesh: any; private at: Record<string, any> = {}; private c: any;
  constructor(private T: any, private max: number) {
    const P: number[] = [], N: number[] = [], K: number[] = [], L: number[] = [];
    // round bodies: a barrel for every limb and trunk, a ball for the head, feet that point forward
    const put = (g0: any, part: number, leg = 0) => { const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(b.getX(i), b.getY(i), b.getZ(i)); K.push(part); L.push(leg); } };
    const tube = (r1: number, r0: number, y0: number, y1: number, x: number, part: number, leg = 0, sx = 1, sz = 1, z = 0, n = 7) => { const g = new T.CylinderGeometry(r1, r0, y1 - y0, n, 1); g.scale(sx, 1, sz); g.translate(x, (y0 + y1) / 2, z); put(g, part, leg); };
    const ball = (r: number, x: number, y: number, z: number, part: number, leg = 0, sx = 1, sy = 1, sz = 1) => { const g = new T.SphereGeometry(r, 7, 5); g.scale(sx, sy, sz); g.translate(x, y, z); put(g, part, leg); };
    for (const s of [1, -1]) { tube(.088, .062, .42, .86, s * .09, 1, s); tube(.062, .046, .06, .44, s * .09, 1, s); ball(.075, s * .09, .05, .045, 3, s, .8, .7, 1.6); tube(.052, .042, 1.10, 1.42, s * .235, 0, -s * .7); tube(.04, .032, .84, 1.12, s * .245, 2, -s * .7); ball(.042, s * .245, .81, 0, 2, -s * .7); ball(.075, s * .19, 1.40, 0, 0); }
    tube(.19, .15, 1.02, 1.42, 0, 0, 0, 1, .62, 0, 9); tube(.152, .158, .80, 1.04, 0, 1, 0, 1, .68, 0, 9); tube(.05, .06, 1.40, 1.52, 0, 2); ball(.105, 0, 1.60, .01, 2, 0, .92, 1.2, 1); ball(.112, 0, 1.645, -.018, 3, 0, .96, .98, 1);
    const g = new T.InstancedBufferGeometry(), F = T.Float32BufferAttribute; g.setAttribute('position', new F(P, 3)); g.setAttribute('normal', new F(N, 3)); g.setAttribute('part', new F(K, 1)); g.setAttribute('limb', new F(L, 1));
    for (const [k, s] of [['iP', 4], ['iS', 4], ['iTop', 3], ['iBot', 3], ['iSkin', 3]] as [string, number][]) { const a = new T.InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); this.at[k] = a; }
    const m = new T.MeshLambertMaterial({ color: 0xffffff });
    m.onBeforeCompile = (s: any) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part,limb;attribute vec4 iP,iS;attribute vec3 iTop,iBot,iSkin;varying vec3 vCr;')
        .replace('#include <beginnormal_vertex>', 'float ca=cos(iS.x),sa=sin(iS.x);vec3 objectNormal=vec3(normal.x*ca+normal.z*sa,normal.y,-normal.x*sa+normal.z*ca);')
        .replace('#include <begin_vertex>', 'vCr=part<.5?iTop:part<1.5?iBot:part<2.5?iSkin:vec3(.012,.01,.009);vec3 q=position;float py=limb>.9||limb<-.9?.82:1.38;float sw=limb*sin(iS.y)*iS.z;q.z+=(py-position.y)*sw*step(.01,abs(limb));q*=vec3(iS.w,1.,iS.w)*iP.w;vec3 transformed=vec3(q.x*ca+q.z*sa,q.y,-q.x*sa+q.z*ca)+iP.xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCr;').replace('#include <color_fragment>', 'diffuseColor.rgb*=vCr;');
    };
    m.customProgramCacheKey = () => 'crowd2'; this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; g.instanceCount = 0; this.c = new T.Color();
  }
  draw(list: any[]) {
    const { iP, iS, iTop, iBot, iSkin } = this.at, n = Math.min(list.length, this.max), hex = (a: any, i: number, h: string) => { this.c.set(h).convertSRGBToLinear(); a.setXYZ(i, this.c.r, this.c.g, this.c.b); };
    for (let i = 0; i < n; i++) { const p = list[i]; iP.setXYZW(i, p.x, p.y, p.z, p.h || 1); iS.setXYZW(i, p.a, p.ph || 0, Math.min(.5, (p.v || 0) * .3), p.w || 1); hex(iTop, i, (p.tint || p.top || '#8b8f92') as string); hex(iBot, i, (p.bot || '#2b2f36') as string); const t = p.tone === undefined ? .5 : p.tone; iSkin.setXYZ(i, .06 + .1 * t, .03 + .045 * t, .016 + .022 * t); }
    this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0; if (n) for (const k in this.at) this.at[k].needsUpdate = true;
  }
}
