/** Every number of the car. Metres, kilograms, seconds, watts, joules, degrees Celsius. Module physics never sees a millimetre. */
const mm = (v: number): number => v / 1000;                                           // the sheet is in millimetres: converted here, once, at build time

export const SIZE = {
  wheelbase: mm(3400), length: mm(5630), width: mm(1900), height: mm(950),
  frontWing: mm(1950), rearWing: mm(1230), rearWingTop: mm(910), floor: mm(1400),
  frontOverhang: mm(1225), rearOverhang: mm(1005), clearance: mm(30),
  cockpit: [mm(525), mm(850)], halo: { ring: mm(610), strut: mm(50) }, mirror: [mm(150), mm(50), mm(1650)],
  tyre: { front: mm(305), rear: mm(405), d: mm(720), rim: mm(457.2) },
  camber: [-0.040, -0.018],                                                            // our choice: not on the sheet
  wheel: { w: mm(275), h: mm(155), grip: mm(35), lcd: [mm(110), mm(64)], span: mm(245), dial: mm(22), z: 0.520, y: 0.535, tilt: -0.42 },
} as const;

/** Car space: x to the left, y up from the road, z forward, origin on the road in the middle of the wheelbase.
 *  The sheet measures height from the underside (reference plane), which rides `clearance` above the road. */
export const BOUNDS = {
  min: [-SIZE.frontWing / 2, SIZE.clearance, -SIZE.wheelbase / 2 - SIZE.rearOverhang],
  max: [SIZE.frontWing / 2, SIZE.clearance + SIZE.height, SIZE.wheelbase / 2 + SIZE.frontOverhang],
} as const;

/** Wheel pivots: FL, FR, RL, RR. The sheet's track widths (1.620 and 1.550) plus its tyre widths give a car 1.925 and 1.955 wide,
 *  so the hard limit of 1.900 wins and the wheel centres follow from it. */
const R = SIZE.tyre.d / 2;
const wx = (w: number, camber: number): number => SIZE.width / 2 - w / 2 + R * Math.sin(camber);
export interface WheelPivot { name: 'FL' | 'FR' | 'RL' | 'RR'; x: number; y: number; z: number; front: boolean; width: number; camber: number }
export const WHEELS: readonly WheelPivot[] = ([['FL', 1, true], ['FR', -1, true], ['RL', 1, false], ['RR', -1, false]] as const).map(([name, side, front]) => {
  const width = front ? SIZE.tyre.front : SIZE.tyre.rear, camber = SIZE.camber[front ? 0 : 1];
  return { name, x: side * wx(width, camber), y: R, z: (front ? 1 : -1) * SIZE.wheelbase / 2, front, width, camber };
});

/** Game values, tuned to drive well against the rivals. These are NOT from a rule book. */
export const TUNE = {
  body: { mass: 798, inertia: 1100, frontWeight: 0.45, drag: 0.00104, maxSpeed: 94, accel: 16.5, powerPerKg: 700, brake: 23.5, lock: 0.42 },
  grip: { base: 26.5, perSpeed: 0.0065, slipPeak: 0.10, shape: 1.6, rear: 1.07, kerb: 0.88 },
  gears: [98, 136, 172, 208, 245, 283, 318, 354],
  rpm: { idle: 4000, max: 12500 },
  ers: { store: 4e6, deploy: 120e3, harvest: 120e3 },
  drs: { drag: 0.8, push: 1.4 },
  brakes: { front: 0.56, discKg: 0.70, cp: 1600, air: 0.012, airV: 0.0009, glow: [600, 1000], ambient: 28 },
  flex: { front: 0.030, rear: 0.012, ref: 88 },
} as const;

export const CAMERA = {
  // 0.65 m behind the steering wheel, 0.68 m above the cockpit floor (which lies 0.15 m above the road), one eye beside the strut so it never hides the apex
  helmet: { p: [0.032, 0.83, -0.13], hfov: 90, hfovFast: 95, lean: [3, 8], gaze: 0.20, pitch: -4.5 },
  over: { p: [0, 1.46, -0.50], pitch: -31, fov: 74, lean: 3 },
  pod: { p: [0.40, 1.36, -0.98], pitch: -12, fov: 62, lean: 2 },
  chase: { back: 4.8, up: 1.45, tilt: -12, fov: 50, minArm: 1.9, wallGap: 0.55 },
  tv: { every: 230, fov: [7, 52] },
  top: { height: 24, fov: 44 },
} as const;
