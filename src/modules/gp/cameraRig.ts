import { CAMERA, SIZE } from './carDimensions';
import type { WorldContract } from './worldContract';
/** Four cameras. They only move the camera: no geometry is built or changed. */
export type V3 = [number, number, number];
export type Mode = 'helmet' | 'over' | 'pod' | 'chase' | 'tv' | 'top';
export const MODES: readonly { id: Mode; view: number; label: string }[] = [
  { id: 'chase', view: 0, label: 'Behind the car' }, { id: 'over', view: 3, label: 'Cockpit' }, { id: 'pod', view: 4, label: 'On top of the car' }, { id: 'helmet', view: 2, label: 'Driver’s eyes' }, { id: 'tv', view: 5, label: 'TV' }, { id: 'top', view: 6, label: 'From above' }];
export interface CarPose { x: number; y: number; z: number; a: number; pitch: number; speed: number; yawRate: number; braking: number; left: V3; up: V3; fwd: V3; s: number }
export interface Screen { aspect: number; portrait: boolean }
export interface Shot { p: V3; look: V3; up: V3; fov: number; near: number }
const RAD = Math.PI / 180, clamp = (v: number, a: number, b: number): number => v < a ? a : v > b ? b : v, wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const along = (o: V3, ...t: [V3, number][]): V3 => { const r: V3 = [o[0], o[1], o[2]]; for (const [d, k] of t) for (let i = 0; i < 3; i++) r[i] += d[i] * k; return r; };

export class CameraRig {
  private mode: Mode | null = null; private yaw = 0; private gaze = 0; private lean = 0; private nod = 0; private arm: number = CAMERA.chase.back; private stand = -1;
  /** Changing camera or putting the car somewhere else: start fresh instead of sweeping across the track. */
  cut(): void { this.mode = null; }
  /** Longest free arm, up to `want`, before the camera would pass through a barrier. */
  static springArm(w: WorldContract, x: number, z: number, dx: number, dz: number, want: number): number {
    const C = CAMERA.chase; let free = 0.1;
    for (let d = 0.1; d <= want + 1e-6; d = d + 0.29 > want && d < want ? want : d + 0.29) { const q = w.nearest(x - dx * d, z - dz * d); if (Math.abs(q.o) > w.halfWidth(q.s, q.o < 0 ? -1 : 1) - C.wallGap) break; free = d; }
    return free;
  }
  update(mode: Mode, c: CarPose, w: WorldContract, scr: Screen, dt: number, look = 0, shake = 0): Shot & { cut: boolean } {
    const cut = this.mode !== mode; if (cut) { this.yaw = c.a; this.arm = CAMERA.chase.back; this.stand = -1; this.gaze = this.lean = this.nod = 0; } this.mode = mode;
    const shot = mode === 'helmet' ? this.helmet(c, scr, dt, look, shake) : mode === 'over' || mode === 'pod' ? this.mounted(mode, c, scr, dt, look, shake) : mode === 'chase' ? this.chase(c, w, scr, dt, shake) : mode === 'tv' ? this.tv(c, w, scr) : this.top(c, scr, dt);
    return { ...shot, cut };
  }
  private helmet(c: CarPose, scr: Screen, dt: number, look: number, shake: number): Shot {
    const H = CAMERA.helmet, k = 1 - Math.exp(-dt * 7), lat = c.yawRate * c.speed, g = clamp(Math.abs(lat) / 30, 0, 1);
    const lean = g < 0.06 ? 0 : Math.sign(lat) * (H.lean[0] * Math.min(1, (g - 0.06) * 6) + (H.lean[1] - H.lean[0]) * g) * RAD;
    this.gaze += (clamp(c.yawRate * H.gaze, -0.2, 0.2) - this.gaze) * k; this.lean += (lean - this.lean) * k; this.nod += (-0.012 * c.braking - this.nod) * k;
    const p = along([c.x, c.y, c.z], [c.left, H.p[0] + this.lean * 0.10], [c.up, H.p[1] + shake * 0.10], [c.fwd, H.p[2] + this.nod * 0.8]);
    const wide = scr.aspect > 1.8, pit = (H.pitch - (wide ? 2.5 : 0) - (scr.portrait ? 7 : 0)) * RAD + this.nod, y = this.gaze + look;
    const dir = along([0, 0, 0], [c.fwd, Math.cos(y) * Math.cos(pit)], [c.left, Math.sin(y) * Math.cos(pit)], [c.up, Math.sin(pit)]), up = along([0, 0, 0], [c.up, Math.cos(this.lean)], [c.left, Math.sin(this.lean)]);
    const h = (wide ? H.hfovFast : H.hfov + (H.hfovFast - H.hfov) * clamp(c.speed / 90, 0, 1)) * RAD;
    return { p, look: along(p, [dir, 10]), up, near: 0.05, fov: Math.min(scr.portrait ? 82 : 74, 2 * Math.atan(Math.tan(h / 2) / scr.aspect) / RAD) };
  }
  /** Cameras bolted to the car: over the driver's helmet, or beside the air intake. */
  private mounted(mode: 'over' | 'pod', c: CarPose, scr: Screen, dt: number, look: number, shake: number): Shot {
    const M = CAMERA[mode], k = 1 - Math.exp(-dt * 6), lat = clamp(c.yawRate * c.speed / 30, -1, 1);
    this.gaze += (clamp(c.yawRate * 0.14, -0.14, 0.14) - this.gaze) * k; this.lean += (lat * M.lean * RAD - this.lean) * k; this.nod += (-0.010 * c.braking - this.nod) * k;
    const p = along([c.x, c.y, c.z], [c.left, M.p[0]], [c.up, M.p[1] + shake * 0.12], [c.fwd, M.p[2]]), pit = (M.pitch - (scr.portrait ? 3 : 0)) * RAD + this.nod, y = this.gaze + look;
    const dir = along([0, 0, 0], [c.fwd, Math.cos(y) * Math.cos(pit)], [c.left, Math.sin(y) * Math.cos(pit)], [c.up, Math.sin(pit)]), up = along([0, 0, 0], [c.up, Math.cos(this.lean)], [c.left, Math.sin(this.lean)]);
    return { p, look: along(p, [dir, 10]), up, near: 0.06, fov: (scr.portrait ? 82 : M.fov) + Math.min(6, c.speed * 0.07) };
  }
  private chase(c: CarPose, w: WorldContract, scr: Screen, dt: number, shake: number): Shot {
    const C = CAMERA.chase, half = SIZE.wheelbase / 2; this.yaw += wrap(c.a - this.yaw) * (1 - Math.exp(-dt * (3.4 + c.speed * 0.10)));
    const sx = Math.sin(this.yaw), cz = Math.cos(this.yaw), ax = c.x - Math.sin(c.a) * half, az = c.z - Math.cos(c.a) * half, free = CameraRig.springArm(w, ax, az, sx, cz, C.back);
    this.arm = free < this.arm ? free : this.arm + (free - this.arm) * (1 - Math.exp(-dt * 4));                                   // in at once, out gently
    const x = ax - sx * this.arm, z = az - cz * this.arm, el = -c.pitch, y = Math.max(c.y + C.up - Math.tan(el) * (this.arm + half), w.groundAt(x, z) + 0.75), t = Math.tan(el + C.tilt * RAD);
    // tail against a wall: no room behind, so rise above the car and look down on it instead of going through the barrier
    const tight = clamp((C.minArm + 0.7 - this.arm) / (C.minArm + 0.7), 0, 1), up = y + tight * 1.9, m = (a: number, b: number): number => a + (b - a) * tight;
    return { p: [x, up + shake * 0.5, z], look: [m(x + sx * 10, c.x + sx * 0.6), m(y + t * 10, c.y + 0.4), m(z + cz * 10, c.z + cz * 0.6)], up: [0, 1, 0], near: 0.3, fov: (scr.portrait ? 72 : C.fov) + Math.min(7, c.speed * 0.08) };
  }
  private tv(c: CarPose, w: WorldContract, scr: Screen): Shot {
    const T = CAMERA.tv, n = Math.round((c.s + 45) / T.every); this.stand = n; const s = ((n * T.every) % w.lapLength + w.lapLength) % w.lapLength, side = (w.curvature(s) > 0 ? -1 : 1) as 1 | -1;
    const p = w.point(s, side * Math.min(w.halfWidth(s, side) - 2.2, 19)), y = w.groundAt(p[0], p[1]) + (n % 3 === 0 ? 5.2 : 1.9), lx = c.x + Math.sin(c.a) * 1.2, lz = c.z + Math.cos(c.a) * 1.2, d = Math.hypot(lx - p[0], lz - p[1]);
    return { p: [p[0], y, p[1]], look: [lx, c.y + 0.55, lz], up: [0, 1, 0], near: 0.3, fov: clamp(2 * Math.atan((scr.portrait ? 6.2 : 3.6) / d) / RAD, T.fov[0], scr.portrait ? 70 : T.fov[1]) };
  }
  private top(c: CarPose, scr: Screen, dt: number): Shot {
    const T = CAMERA.top; this.yaw += wrap(c.a - this.yaw) * (1 - Math.exp(-dt * 2.2)); const h = T.height * (scr.portrait ? 1.4 : 1) + c.speed * 0.16, sx = Math.sin(this.yaw), cz = Math.cos(this.yaw), f = 1 + c.speed * 0.05;
    return { p: [c.x + sx * f, c.y + h, c.z + cz * f], look: [c.x + sx * f, c.y, c.z + cz * f], up: [sx, 0, cz], near: 0.5, fov: T.fov };
  }
}
