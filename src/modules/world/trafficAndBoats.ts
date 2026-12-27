// Safe braking, sliding along kerbs and walls, and boats that float on Lake Kivu.
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v;

// ---------- braking
export interface Brakes { minGap: number; reactionTime: number; maxDecel: number }
export const DRIVER: Brakes = { minGap: 1.6, reactionTime: .45, maxDecel: 5.5 };
/** How much road a driver needs to stop: a gap that is always kept, the time to react, and the braking itself. */
export const stoppingDist = (v: number, b: Brakes = DRIVER) => b.minGap + v * b.reactionTime + v * v / (2 * b.maxDecel);
/** The hardest acceleration that is still safe behind something moving at speed u, `gap` metres ahead. Infinity means free road. */
export function safeAccel(v: number, u: number, gap: number, b: Brakes = DRIVER): number {
  if (!(gap < 1e8) || v <= 0) return Infinity;
  const need = stoppingDist(v, b) - u * u / (2 * b.maxDecel); if (gap >= need) return Infinity;
  if (gap <= b.minGap * .5) return v > u ? -9.5 : -b.maxDecel * .5;
  const room = Math.max(.3, gap - b.minGap * .5), a = (u * u - v * v) / (2 * room); return clamp(Math.min(a, 0), -9.5, 0);
}

// ---------- sliding
export interface Capsule { x: number; z: number; a: number; half: number; r: number }
export interface Hit { nx: number; nz: number; pen: number }
/** Takes away only the part of the speed that goes into the wall, so a car slides along it. */
export function slideVelocity(vx: number, vz: number, h: Hit, friction = .04): [number, number] {
  const into = vx * h.nx + vz * h.nz; if (into >= 0) return [vx, vz];
  const tx = vx - h.nx * into, tz = vz - h.nz * into; return [tx * (1 - friction), tz * (1 - friction)];
}
/** Capsule against a turned box: the shortest way out, or null. */
export function capsuleBox(c: Capsule, b: { x: number; z: number; a: number; hw: number; hd: number }): Hit | null {
  const cs = Math.cos(b.a), sn = Math.sin(b.a); let best: Hit | null = null;
  for (const o of [-c.half, 0, c.half]) {
    const wx = c.x + Math.sin(c.a) * o - b.x, wz = c.z + Math.cos(c.a) * o - b.z, u = wx * cs - wz * sn, v = wx * sn + wz * cs, qu = clamp(u, -b.hw, b.hw), qv = clamp(v, -b.hd, b.hd);
    let du = u - qu, dv = v - qv, d = Math.hypot(du, dv), pen: number;
    if (d > 1e-6) { pen = c.r - d; du /= d; dv /= d; } else { const eu = b.hw - Math.abs(u), ev = b.hd - Math.abs(v); if (eu < ev) { du = Math.sign(u) || 1; dv = 0; pen = eu + c.r; } else { du = 0; dv = Math.sign(v) || 1; pen = ev + c.r; } }
    if (pen > 0 && (!best || pen > best.pen)) best = { nx: du * cs + dv * sn, nz: -du * sn + dv * cs, pen };
  }
  return best;
}

// ---------- the lake
const WAVES: [number, number, number, number][] = [[.045, .62, .28, 1.15], [.030, -.35, .81, 1.75], [.016, 1.35, -.9, 2.6]];
export const waveHeight = (x: number, z: number, t: number) => { let y = 0; for (const [a, kx, kz, w] of WAVES) y += a * Math.sin(kx * x * .55 + kz * z * .55 + w * t); return y; };
export function waveNormal(x: number, z: number, t: number): [number, number, number] { const e = .4, dx = (waveHeight(x + e, z, t) - waveHeight(x - e, z, t)) / (2 * e), dz = (waveHeight(x, z + e, t) - waveHeight(x, z - e, t)) / (2 * e), l = Math.hypot(dx, 1, dz); return [-dx / l, 1 / l, -dz / l]; }
export interface Hull { x: number; z: number; a: number; v: number; st: number; len: number; hv?: number; heave?: number; pitch?: number; roll?: number; pv?: number; rv?: number }
/** Four points of the hull push up where the water is higher. Weight and damping do the rest. */
export function floatHull(b: Hull, level: number, t: number, dt: number): { y: number; pitch: number; roll: number } {
  dt = clamp(dt, 0, .05); const L = b.len * .8, W = Math.max(.35, b.len * .24), s = Math.sin(b.a), c = Math.cos(b.a), at = (f: number, r: number) => waveHeight(b.x + s * f + c * r, b.z + c * f - s * r, t);
  const bow = at(L, 0), aft = at(-L, 0), rt = at(0, W), lf = at(0, -W), want = (bow + aft + rt + lf) / 4, wp = -Math.atan2(bow - aft, 2 * L) - clamp(b.v * .007, -.05, .07), wr = Math.atan2(rt - lf, 2 * W) * .6 + b.st * b.v * .020;
  if (b.heave === undefined || !dt) { b.heave = want; b.pitch = wp; b.roll = wr; b.hv = b.pv = b.rv = 0; }
  const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n;
  for (let i = 0; i < n && h; i++) { b.hv! += ((want - b.heave!) * 26 - b.hv! * 6) * h; b.heave! += b.hv! * h; b.pv! += ((wp - b.pitch!) * 20 - b.pv! * 6) * h; b.pitch! += b.pv! * h; b.rv! += ((wr - b.roll!) * 15 - b.rv! * 4.5) * h; b.roll! += b.rv! * h; }
  return { y: level + b.heave! + .03, pitch: b.pitch!, roll: b.roll! };
}
/** Push from the engine or paddle against water that resists more the faster you go. Top speed stays `max`. */
export function waterDrive(v: number, throttle: number, max: number, acc: number, dt: number): number {
  const th = clamp(throttle, -.4, 1) * acc, lin = acc * .35 / max, quad = acc * .65 / (max * max); return v + (th - lin * v - quad * v * Math.abs(v)) * clamp(dt, 0, .05);
}
export interface Dock { x: number; z: number; a: number }
/** Close to the jetty, slow and hands off: ease alongside. Returns true once the boat is tied up. */
export function dockSnap(b: Hull, d: Dock, throttle: number, steer: number, dt: number, radius = 11): boolean {
  const D = Math.hypot(d.x - b.x, d.z - b.z); if (D > radius || Math.abs(b.v) > 2.4 || Math.abs(throttle) > .1 || Math.abs(steer) > .15) return false;
  const k = 1 - Math.exp(-clamp(dt, 0, .05) * 1.5), da = Math.atan2(Math.sin(d.a - b.a), Math.cos(d.a - b.a)), flip = Math.abs(da) > Math.PI / 2 ? Math.atan2(Math.sin(da + Math.PI), Math.cos(da + Math.PI)) : da;
  b.x += (d.x - b.x) * k; b.z += (d.z - b.z) * k; b.a += flip * k; b.v *= 1 - k; return D < .6;
}
/** Stepping between the jetty and the boat: a short arc instead of a jump. k runs from 0 to 1. */
export function boardArc(from: [number, number, number], to: [number, number, number], k: number): [number, number, number] { const e = k * k * (3 - 2 * k); return [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + Math.sin(k * Math.PI) * .35, from[2] + (to[2] - from[2]) * e]; }
