import { SIZE, TUNE } from './carDimensions';
/** Fixed 120 Hz steps, no random numbers and no clock: the same inputs always give the same lap. */
export const STEP = 1 / 120, MAX_FRAME = 0.05;
const clamp = (v: number, a: number, b: number): number => v < a ? a : v > b ? b : v;

export class FixedStep {
  private acc = 0;
  /** Runs whole steps and returns how far we are into the next one (0 to 1), for smooth drawing. */
  advance(rawDt: number, step: () => boolean | void): number {
    this.acc += Math.min(Math.max(rawDt, 0), MAX_FRAME);
    while (this.acc >= STEP - 1e-9) { this.acc -= STEP; if (step() === false) { this.acc = 0; return 1; } }
    return this.acc / STEP;
  }
  reset(): void { this.acc = 0; }
}

export interface CarState { x: number; z: number; a: number; u: number; w: number; r: number; steer: number; th: number; slipF: number; slipR: number; ax: number }
export interface CarInput {
  quick?: number;                          // steering speed chosen by the player
  steer: number; pedal: number;            // -1 to 1; pedal below zero is the brake
  grip: number; slope: number;             // 1 is dry tarmac; sine of the climb
  drs: boolean; ers: boolean; kerb: boolean; air: boolean; direct: boolean; rolling: number;
  gear: number; manual: boolean; power: number;
}
export const newState = (): CarState => ({ x: 0, z: 0, a: 0, u: 0, w: 0, r: 0, steer: 0, th: 0, slipF: 0, slipR: 0, ax: 0 });
export const topOf = (gear: number): number => TUNE.gears[clamp(gear, 1, 8) - 1] / 3.6;
/** Pacejka's magic formula, normalised: force as a share of the maximum for a slip angle. */
export const magic = (slip: number): number => Math.sin(TUNE.grip.shape * Math.atan(slip / TUNE.grip.slipPeak * Math.tan(Math.PI / (2 * TUNE.grip.shape))));

/** Extra push in m/s2 from DRS, battery and a gear that fits badly. */
export function extraPush(u: number, th: number, i: Pick<CarInput, 'drs' | 'ers' | 'manual' | 'gear' | 'grip'>): number {
  if (th <= 0) return 0;
  let a = 0; const B = TUNE.body;
  if (i.drs) a += TUNE.drs.push;
  if (i.ers) a += TUNE.ers.deploy / (B.mass * Math.max(u, 28)) * th * 1.25;
  if (i.manual) { const q = u / topOf(i.gear), base = Math.min(B.accel * i.grip, B.powerPerKg / Math.max(u, 3)) * th, f = q > 1 ? -0.25 : q < 0.45 ? 0.42 + q * 0.75 : q < 0.75 ? 0.76 + (q - 0.45) * 0.8 : 1; a += base * (f - 1); }
  return a;
}

/** One step of 1/120 s. Bicycle model: front and rear axle each slide at an angle and push back by the magic formula, inside a friction ellipse. */
export function stepCar(s: CarState, i: CarInput): void {
  const dt = STEP, B = TUNE.body, G = TUNE.grip, L = SIZE.wheelbase, lf = L * (1 - B.frontWeight), lr = L * B.frontWeight, av = Math.abs(s.u);
  s.th += (i.pedal - s.th) * Math.min(1, dt * (Math.abs(i.pedal) < Math.abs(s.th) ? 11 : 6.5));
  const th = Math.abs(s.th) < 0.02 ? 0 : s.th, grip = i.grip * (i.kerb ? G.kerb : 1);
  // along the car
  let a = 0;
  if (!i.air) {
    if (th > 0) a = s.u < -0.3 ? 9 * grip : Math.min(B.accel * grip, B.powerPerKg * i.power / Math.max(av, 3)) * th;
    else if (th < 0) a = s.u > 0.4 ? B.brake * grip * th : (av < 6 ? 3.2 * th : 0);
    else a = -Math.sign(s.u) * Math.min(av / dt, 1.1);
    if (i.pedal || av > 0.7) a -= 9.81 * i.slope * 0.85;
    if (av > 0.3) a -= Math.sign(s.u) * i.rolling;
  }
  a -= B.drag * s.u * av * (i.drs ? TUNE.drs.drag : 1); a += extraPush(av, th, i); s.ax = a;
  // steering: full lock always asks for just under the most the front tyres can give at this speed
  const x = Math.sign(i.steer) * Math.pow(Math.abs(i.steer), i.direct ? 1 : 1.25), back = Math.abs(x) < Math.abs(s.steer) || x * s.steer < 0;
  s.steer += clamp(x - s.steer, -1, 1) * (1 - Math.exp(-dt * ((i.direct ? 13 : back ? 10 : 6.2 - Math.min(2, av * 0.035)) * (i.quick || 1))));
  const cap = grip * G.base * (1 + av * G.perSpeed), kin = Math.atan(cap * L / Math.max(av * av, 9)), delta = s.steer * Math.min(B.lock, kin + G.slipPeak * 0.92 * clamp((av - 5) / 10, 0, 1));
  const blend = i.air ? 0 : clamp((av - 5) / 6, 0, 1);
  if (blend > 0) {
    const vx = Math.max(av, 4), use = clamp(Math.abs(th < 0 ? B.brake * th : a) / B.brake, 0, 1), ell = Math.sqrt(1 - 0.30 * use * use);
    s.slipF = delta - Math.atan((s.w + lf * s.r) / vx); s.slipR = -Math.atan((s.w - lr * s.r) / vx);
    const Ff = B.mass * cap * (lr / L) * ell * magic(s.slipF), Fr = B.mass * cap * (lf / L) * G.rear * ell * magic(s.slipR);
    s.w += ((Ff + Fr) / B.mass - vx * s.r) * dt; s.r += (lf * Ff - lr * Fr) / B.inertia * dt;
    if (i.kerb) { s.r *= 1 - 1.4 * dt; s.w *= 1 - 0.8 * dt; }                         // kerbs shake energy out of a slide
  } else { s.slipF = s.slipR = 0; }
  if (blend < 1 && !i.air) { const kr = s.u * Math.tan(clamp(s.steer * B.lock, -B.lock, B.lock)) / L, k = (1 - blend) * Math.min(1, dt * 14); s.r += (kr - s.r) * k; s.w += (0 - s.w) * k; }
  s.u += a * dt; if (!i.pedal && Math.abs(s.u) < 0.12) s.u = 0;
  s.a += s.r * dt;
  const sn = Math.sin(s.a), cs = Math.cos(s.a); s.x += (sn * s.u + cs * s.w) * dt; s.z += (cs * s.u - sn * s.w) * dt;
}

export interface WallHit { speed: number; side: 1 | -1 }
/** Keeps the car inside the barrier. Returns how hard it struck. */
export function hitWall(s: CarState, q: { o: number; ux: number; uz: number }, halfWidth: number): WallHit | null {
  const side = (q.o < 0 ? -1 : 1) as 1 | -1, ex = Math.abs(q.o) - (halfWidth - 1.15); if (ex <= 0) return null;
  s.x += q.uz * side * ex; s.z -= q.ux * side * ex;
  let w = Math.atan2(q.ux, q.uz); if (Math.cos(w - s.a) < 0) w += Math.PI;
  const e = Math.atan2(Math.sin(w - s.a), Math.cos(w - s.a)), into = Math.abs(Math.sin(e)), speed = into * Math.abs(s.u) * 0.55;
  s.a += e * Math.min(1, STEP * 9); s.u *= 1 - Math.min(0.5, into * 1.1) * Math.min(1, STEP * 16); s.r *= 0.6; s.w *= 0.6;
  return { speed, side };
}

/** Battery: share of a full store, after dt seconds. */
export const battery = (e: number, dt: number, on: boolean, braking: boolean, coasting: boolean): number =>
  clamp(e + (on ? -TUNE.ers.deploy : TUNE.ers.harvest * (braking ? 1.25 : coasting ? 0.4 : 0.1)) / TUNE.ers.store * dt, 0, 1);
/** Carbon discs heat up by the energy they take out of the car, and cool in the air. */
export function discHeat(t: number, dt: number, slowing: number, u: number, share: number): number {
  const K = TUNE.brakes, p = TUNE.body.mass * slowing * u * share / 2;
  return clamp(t + p * dt / (K.discKg * K.cp) - (t - K.ambient) * (K.air + K.airV * u) * dt, K.ambient, 1150);
}
