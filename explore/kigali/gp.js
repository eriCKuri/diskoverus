"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: !0 });
  };

  // carDimensions.ts
  var carDimensions_exports = {};
  __export(carDimensions_exports, {
    BOUNDS: () => BOUNDS,
    CAMERA: () => CAMERA,
    SIZE: () => SIZE,
    TUNE: () => TUNE,
    WHEELS: () => WHEELS
  });
  var mm = (v) => v / 1e3, SIZE = {
    wheelbase: mm(3400),
    length: mm(5630),
    width: mm(1900),
    height: mm(950),
    frontWing: mm(1950),
    rearWing: mm(1230),
    rearWingTop: mm(910),
    floor: mm(1400),
    frontOverhang: mm(1225),
    rearOverhang: mm(1005),
    clearance: mm(30),
    cockpit: [mm(525), mm(850)],
    halo: { ring: mm(610), strut: mm(50) },
    mirror: [mm(150), mm(50), mm(1650)],
    tyre: { front: mm(305), rear: mm(405), d: mm(720), rim: mm(457.2) },
    camber: [-0.04, -0.018],
    // our choice: not on the sheet
    wheel: { w: mm(275), h: mm(155), grip: mm(35), lcd: [mm(110), mm(64)], span: mm(245), dial: mm(22), z: 0.52, y: 0.535, tilt: -0.42 }
  }, BOUNDS = {
    min: [-SIZE.frontWing / 2, SIZE.clearance, -SIZE.wheelbase / 2 - SIZE.rearOverhang],
    max: [SIZE.frontWing / 2, SIZE.clearance + SIZE.height, SIZE.wheelbase / 2 + SIZE.frontOverhang]
  }, R = SIZE.tyre.d / 2, wx = (w, camber) => SIZE.width / 2 - w / 2 + R * Math.sin(camber), WHEELS = [["FL", 1, !0], ["FR", -1, !0], ["RL", 1, !1], ["RR", -1, !1]].map(([name, side, front]) => {
    let width = front ? SIZE.tyre.front : SIZE.tyre.rear, camber = SIZE.camber[front ? 0 : 1];
    return { name, x: side * wx(width, camber), y: R, z: (front ? 1 : -1) * SIZE.wheelbase / 2, front, width, camber };
  }), TUNE = {
    body: { mass: 798, inertia: 1100, frontWeight: 0.45, drag: 104e-5, maxSpeed: 94, accel: 16.5, powerPerKg: 700, brake: 23.5, lock: 0.42 },
    grip: { base: 26.5, perSpeed: 65e-4, slipPeak: 0.1, shape: 1.6, rear: 1.07, kerb: 0.88 },
    gears: [98, 136, 172, 208, 245, 283, 318, 354],
    rpm: { idle: 4e3, max: 12500 },
    ers: { store: 4e6, deploy: 12e4, harvest: 12e4 },
    drs: { drag: 0.8, push: 1.4 },
    brakes: { front: 0.56, discKg: 0.7, cp: 1600, air: 0.012, airV: 9e-4, glow: [600, 1e3], ambient: 28 },
    flex: { front: 0.03, rear: 0.012, ref: 88 }
  }, CAMERA = {
    // 0.65 m behind the steering wheel, 0.68 m above the cockpit floor (which lies 0.15 m above the road), one eye beside the strut so it never hides the apex
    helmet: { p: [0.032, 0.83, -0.13], hfov: 90, hfovFast: 95, lean: [3, 8], gaze: 0.2, pitch: -4.5 },
    over: { p: [0, 1.46, -0.5], pitch: -31, fov: 74, lean: 3 },
    pod: { p: [0.4, 1.36, -0.98], pitch: -12, fov: 62, lean: 2 },
    chase: { back: 4.8, up: 1.45, tilt: -12, fov: 50, minArm: 1.9, wallGap: 0.55 },
    tv: { every: 230, fov: [7, 52] },
    top: { height: 24, fov: 44 }
  };

  // physicsStep.ts
  var physicsStep_exports = {};
  __export(physicsStep_exports, {
    FixedStep: () => FixedStep,
    MAX_FRAME: () => MAX_FRAME,
    STEP: () => STEP,
    battery: () => battery,
    discHeat: () => discHeat,
    extraPush: () => extraPush,
    hitWall: () => hitWall,
    magic: () => magic,
    newState: () => newState,
    stepCar: () => stepCar,
    topOf: () => topOf
  });
  var STEP = 1 / 120, MAX_FRAME = 0.05, clamp = (v, a, b) => v < a ? a : v > b ? b : v, FixedStep = class {
    constructor() {
      this.acc = 0;
    }
    /** Runs whole steps and returns how far we are into the next one (0 to 1), for smooth drawing. */
    advance(rawDt, step) {
      for (this.acc += Math.min(Math.max(rawDt, 0), MAX_FRAME); this.acc >= STEP - 1e-9; )
        if (this.acc -= STEP, step() === !1)
          return this.acc = 0, 1;
      return this.acc / STEP;
    }
    reset() {
      this.acc = 0;
    }
  }, newState = () => ({ x: 0, z: 0, a: 0, u: 0, w: 0, r: 0, steer: 0, th: 0, slipF: 0, slipR: 0, ax: 0 }), topOf = (gear) => TUNE.gears[clamp(gear, 1, 8) - 1] / 3.6, magic = (slip) => Math.sin(TUNE.grip.shape * Math.atan(slip / TUNE.grip.slipPeak * Math.tan(Math.PI / (2 * TUNE.grip.shape))));
  function extraPush(u, th, i) {
    if (th <= 0) return 0;
    let a = 0, B = TUNE.body;
    if (i.drs && (a += TUNE.drs.push), i.ers && (a += TUNE.ers.deploy / (B.mass * Math.max(u, 28)) * th * 1.25), i.manual) {
      let q = u / topOf(i.gear), base = Math.min(B.accel * i.grip, B.powerPerKg / Math.max(u, 3)) * th, f = q > 1 ? -0.25 : q < 0.45 ? 0.42 + q * 0.75 : q < 0.75 ? 0.76 + (q - 0.45) * 0.8 : 1;
      a += base * (f - 1);
    }
    return a;
  }
  function stepCar(s, i) {
    let dt = STEP, B = TUNE.body, G = TUNE.grip, L = SIZE.wheelbase, lf = L * (1 - B.frontWeight), lr = L * B.frontWeight, av = Math.abs(s.u);
    s.th += (i.pedal - s.th) * Math.min(1, dt * (Math.abs(i.pedal) < Math.abs(s.th) ? 11 : 6.5));
    let th = Math.abs(s.th) < 0.02 ? 0 : s.th, grip = i.grip * (i.kerb ? G.kerb : 1), a = 0;
    i.air || (th > 0 ? a = s.u < -0.3 ? 9 * grip : Math.min(B.accel * grip, B.powerPerKg * i.power / Math.max(av, 3)) * th : th < 0 ? a = s.u > 0.4 ? B.brake * grip * th : av < 6 ? 3.2 * th : 0 : a = -Math.sign(s.u) * Math.min(av / dt, 1.1), (i.pedal || av > 0.7) && (a -= 9.81 * i.slope * 0.85), av > 0.3 && (a -= Math.sign(s.u) * i.rolling)), a -= B.drag * s.u * av * (i.drs ? TUNE.drs.drag : 1), a += extraPush(av, th, i), s.ax = a;
    let x = Math.sign(i.steer) * Math.pow(Math.abs(i.steer), i.direct ? 1 : 1.25), back = Math.abs(x) < Math.abs(s.steer) || x * s.steer < 0;
    s.steer += clamp(x - s.steer, -1, 1) * (1 - Math.exp(-dt * ((i.direct ? 13 : back ? 10 : 6.2 - Math.min(2, av * 0.035)) * (i.quick || 1))));
    let cap = grip * G.base * (1 + av * G.perSpeed), kin = Math.atan(cap * L / Math.max(av * av, 9)), delta = s.steer * Math.min(B.lock, kin + G.slipPeak * 0.92 * clamp((av - 5) / 10, 0, 1)), blend = i.air ? 0 : clamp((av - 5) / 6, 0, 1);
    if (blend > 0) {
      let vx = Math.max(av, 4), use = clamp(Math.abs(th < 0 ? B.brake * th : a) / B.brake, 0, 1), ell = Math.sqrt(1 - 0.3 * use * use);
      s.slipF = delta - Math.atan((s.w + lf * s.r) / vx), s.slipR = -Math.atan((s.w - lr * s.r) / vx);
      let Ff = B.mass * cap * (lr / L) * ell * magic(s.slipF), Fr = B.mass * cap * (lf / L) * G.rear * ell * magic(s.slipR);
      s.w += ((Ff + Fr) / B.mass - vx * s.r) * dt, s.r += (lf * Ff - lr * Fr) / B.inertia * dt, i.kerb && (s.r *= 1 - 1.4 * dt, s.w *= 1 - 0.8 * dt);
    } else
      s.slipF = s.slipR = 0;
    if (blend < 1 && !i.air) {
      let kr = s.u * Math.tan(clamp(s.steer * B.lock, -B.lock, B.lock)) / L, k = (1 - blend) * Math.min(1, dt * 14);
      s.r += (kr - s.r) * k, s.w += (0 - s.w) * k;
    }
    s.u += a * dt, !i.pedal && Math.abs(s.u) < 0.12 && (s.u = 0), s.a += s.r * dt;
    let sn = Math.sin(s.a), cs = Math.cos(s.a);
    s.x += (sn * s.u + cs * s.w) * dt, s.z += (cs * s.u - sn * s.w) * dt;
  }
  function hitWall(s, q, halfWidth) {
    let side = q.o < 0 ? -1 : 1, ex = Math.abs(q.o) - (halfWidth - 1.15);
    if (ex <= 0) return null;
    s.x += q.uz * side * ex, s.z -= q.ux * side * ex;
    let w = Math.atan2(q.ux, q.uz);
    Math.cos(w - s.a) < 0 && (w += Math.PI);
    let e = Math.atan2(Math.sin(w - s.a), Math.cos(w - s.a)), into = Math.abs(Math.sin(e)), speed = into * Math.abs(s.u) * 0.55;
    return s.a += e * Math.min(1, STEP * 9), s.u *= 1 - Math.min(0.5, into * 1.1) * Math.min(1, STEP * 16), s.r *= 0.6, s.w *= 0.6, { speed, side };
  }
  var battery = (e, dt, on, braking, coasting) => clamp(e + (on ? -TUNE.ers.deploy : TUNE.ers.harvest * (braking ? 1.25 : coasting ? 0.4 : 0.1)) / TUNE.ers.store * dt, 0, 1);
  function discHeat(t, dt, slowing, u, share) {
    let K = TUNE.brakes, p = TUNE.body.mass * slowing * u * share / 2;
    return clamp(t + p * dt / (K.discKg * K.cp) - (t - K.ambient) * (K.air + K.airV * u) * dt, K.ambient, 1150);
  }

  // cameraRig.ts
  var cameraRig_exports = {};
  __export(cameraRig_exports, {
    CameraRig: () => CameraRig,
    MODES: () => MODES
  });
  var MODES = [
    { id: "chase", view: 0, label: "Behind the car" },
    { id: "over", view: 3, label: "Cockpit" },
    { id: "pod", view: 4, label: "On top of the car" },
    { id: "helmet", view: 2, label: "Driver\u2019s eyes" },
    { id: "tv", view: 5, label: "TV" },
    { id: "top", view: 6, label: "From above" }
  ], RAD = Math.PI / 180, clamp2 = (v, a, b) => v < a ? a : v > b ? b : v, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), along = (o, ...t) => {
    let r = [o[0], o[1], o[2]];
    for (let [d, k] of t) for (let i = 0; i < 3; i++) r[i] += d[i] * k;
    return r;
  }, CameraRig = class _CameraRig {
    constructor() {
      this.mode = null;
      this.yaw = 0;
      this.gaze = 0;
      this.lean = 0;
      this.nod = 0;
      this.arm = CAMERA.chase.back;
      this.stand = -1;
    }
    /** Changing camera or putting the car somewhere else: start fresh instead of sweeping across the track. */
    cut() {
      this.mode = null;
    }
    /** Longest free arm, up to `want`, before the camera would pass through a barrier. */
    static springArm(w, x, z, dx, dz, want) {
      let C = CAMERA.chase, free = 0.1;
      for (let d = 0.1; d <= want + 1e-6; d = d + 0.29 > want && d < want ? want : d + 0.29) {
        let q = w.nearest(x - dx * d, z - dz * d);
        if (Math.abs(q.o) > w.halfWidth(q.s, q.o < 0 ? -1 : 1) - C.wallGap) break;
        free = d;
      }
      return free;
    }
    update(mode, c, w, scr, dt, look = 0, shake = 0) {
      let cut = this.mode !== mode;
      return cut && (this.yaw = c.a, this.arm = CAMERA.chase.back, this.stand = -1, this.gaze = this.lean = this.nod = 0), this.mode = mode, { ...mode === "helmet" ? this.helmet(c, scr, dt, look, shake) : mode === "over" || mode === "pod" ? this.mounted(mode, c, scr, dt, look, shake) : mode === "chase" ? this.chase(c, w, scr, dt, shake) : mode === "tv" ? this.tv(c, w, scr) : this.top(c, scr, dt), cut };
    }
    helmet(c, scr, dt, look, shake) {
      let H = CAMERA.helmet, k = 1 - Math.exp(-dt * 7), lat = c.yawRate * c.speed, g = clamp2(Math.abs(lat) / 30, 0, 1), lean = g < 0.06 ? 0 : Math.sign(lat) * (H.lean[0] * Math.min(1, (g - 0.06) * 6) + (H.lean[1] - H.lean[0]) * g) * RAD;
      this.gaze += (clamp2(c.yawRate * H.gaze, -0.2, 0.2) - this.gaze) * k, this.lean += (lean - this.lean) * k, this.nod += (-0.012 * c.braking - this.nod) * k;
      let p = along([c.x, c.y, c.z], [c.left, H.p[0] + this.lean * 0.1], [c.up, H.p[1] + shake * 0.1], [c.fwd, H.p[2] + this.nod * 0.8]), wide = scr.aspect > 1.8, pit = (H.pitch - (wide ? 2.5 : 0) - (scr.portrait ? 7 : 0)) * RAD + this.nod, y = this.gaze + look, dir = along([0, 0, 0], [c.fwd, Math.cos(y) * Math.cos(pit)], [c.left, Math.sin(y) * Math.cos(pit)], [c.up, Math.sin(pit)]), up = along([0, 0, 0], [c.up, Math.cos(this.lean)], [c.left, Math.sin(this.lean)]), h2 = (wide ? H.hfovFast : H.hfov + (H.hfovFast - H.hfov) * clamp2(c.speed / 90, 0, 1)) * RAD;
      return { p, look: along(p, [dir, 10]), up, near: 0.05, fov: Math.min(scr.portrait ? 82 : 74, 2 * Math.atan(Math.tan(h2 / 2) / scr.aspect) / RAD) };
    }
    /** Cameras bolted to the car: over the driver's helmet, or beside the air intake. */
    mounted(mode, c, scr, dt, look, shake) {
      let M = CAMERA[mode], k = 1 - Math.exp(-dt * 6), lat = clamp2(c.yawRate * c.speed / 30, -1, 1);
      this.gaze += (clamp2(c.yawRate * 0.14, -0.14, 0.14) - this.gaze) * k, this.lean += (lat * M.lean * RAD - this.lean) * k, this.nod += (-0.01 * c.braking - this.nod) * k;
      let p = along([c.x, c.y, c.z], [c.left, M.p[0]], [c.up, M.p[1] + shake * 0.12], [c.fwd, M.p[2]]), pit = (M.pitch - (scr.portrait ? 3 : 0)) * RAD + this.nod, y = this.gaze + look, dir = along([0, 0, 0], [c.fwd, Math.cos(y) * Math.cos(pit)], [c.left, Math.sin(y) * Math.cos(pit)], [c.up, Math.sin(pit)]), up = along([0, 0, 0], [c.up, Math.cos(this.lean)], [c.left, Math.sin(this.lean)]);
      return { p, look: along(p, [dir, 10]), up, near: 0.06, fov: (scr.portrait ? 82 : M.fov) + Math.min(6, c.speed * 0.07) };
    }
    chase(c, w, scr, dt, shake) {
      let C = CAMERA.chase, half = SIZE.wheelbase / 2;
      this.yaw += wrap(c.a - this.yaw) * (1 - Math.exp(-dt * (3.4 + c.speed * 0.1)));
      let sx = Math.sin(this.yaw), cz = Math.cos(this.yaw), ax = c.x - Math.sin(c.a) * half, az = c.z - Math.cos(c.a) * half, free = _CameraRig.springArm(w, ax, az, sx, cz, C.back);
      this.arm = free < this.arm ? free : this.arm + (free - this.arm) * (1 - Math.exp(-dt * 4));
      let x = ax - sx * this.arm, z = az - cz * this.arm, el = -c.pitch, y = Math.max(c.y + C.up - Math.tan(el) * (this.arm + half), w.groundAt(x, z) + 0.75), t = Math.tan(el + C.tilt * RAD), tight = clamp2((C.minArm + 0.7 - this.arm) / (C.minArm + 0.7), 0, 1), up = y + tight * 1.9, m = (a, b) => a + (b - a) * tight;
      return { p: [x, up + shake * 0.5, z], look: [m(x + sx * 10, c.x + sx * 0.6), m(y + t * 10, c.y + 0.4), m(z + cz * 10, c.z + cz * 0.6)], up: [0, 1, 0], near: 0.3, fov: (scr.portrait ? 72 : C.fov) + Math.min(7, c.speed * 0.08) };
    }
    tv(c, w, scr) {
      let T2 = CAMERA.tv, n = Math.round((c.s + 45) / T2.every);
      this.stand = n;
      let s = (n * T2.every % w.lapLength + w.lapLength) % w.lapLength, side = w.curvature(s) > 0 ? -1 : 1, p = w.point(s, side * Math.min(w.halfWidth(s, side) - 2.2, 19)), y = w.groundAt(p[0], p[1]) + (n % 3 === 0 ? 5.2 : 1.9), lx = c.x + Math.sin(c.a) * 1.2, lz = c.z + Math.cos(c.a) * 1.2, d = Math.hypot(lx - p[0], lz - p[1]);
      return { p: [p[0], y, p[1]], look: [lx, c.y + 0.55, lz], up: [0, 1, 0], near: 0.3, fov: clamp2(2 * Math.atan((scr.portrait ? 6.2 : 3.6) / d) / RAD, T2.fov[0], scr.portrait ? 70 : T2.fov[1]) };
    }
    top(c, scr, dt) {
      let T2 = CAMERA.top;
      this.yaw += wrap(c.a - this.yaw) * (1 - Math.exp(-dt * 2.2));
      let h2 = T2.height * (scr.portrait ? 1.4 : 1) + c.speed * 0.16, sx = Math.sin(this.yaw), cz = Math.cos(this.yaw), f = 1 + c.speed * 0.05;
      return { p: [c.x + sx * f, c.y + h2, c.z + cz * f], look: [c.x + sx * f, c.y, c.z + cz * f], up: [sx, 0, cz], near: 0.5, fov: T2.fov };
    }
  };

  // hudSnapshot.ts
  var hudSnapshot_exports = {};
  __export(hudSnapshot_exports, {
    DeltaTimer: () => DeltaTimer,
    PLAYER: () => PLAYER,
    buildSnapshot: () => buildSnapshot,
    check: () => check,
    rank: () => rank
  });
  var PLAYER = "YOU", FLAG = { yellow: "Yellow flag", blue: "Blue flag", white: "Slow car ahead", warn: "Track limits", chequered: "Chequered flag" }, frame = 0, rank = (e) => e.slice().sort((a, b) => a.fin || b.fin ? a.fin ? b.fin ? a.fin - b.fin : -1 : 1 : b.prog - a.prog);
  function pillOf(s) {
    return s.state !== "go" ? null : FLAG[s.flag] ? { text: FLAG[s.flag], tone: "warn" } : s.car.pitting ? { text: "Pit lane", tone: "info" } : s.car.damaged ? { text: "Damage: box for repairs", tone: "warn" } : s.car.ersOn ? { text: "ERS " + Math.round(s.car.ers * 100) + "%", tone: "on" } : s.car.drs ? { text: "DRS open", tone: "go" } : s.car.drsReady ? { text: "DRS ready", tone: "go" } : s.box ? { text: "Box this lap", tone: "info" } : null;
  }
  function buildSnapshot(s) {
    let O = rank(s.entries), lead = O[0], mi = O.findIndex((e) => e.me), rows = O.map((e, i) => {
      let prev = O[i - 1], gap = "\u2013";
      return s.state !== "go" ? gap = i ? "" : "Grid" : e.retired ? gap = "OUT" : e.pit ? gap = "PIT" : i ? lead.prog - e.prog > s.lapLength && !e.fin ? gap = "+" + Math.floor((lead.prog - e.prog) / s.lapLength) + " LAP" : e.fin && lead.fin ? gap = "+" + (e.fin - lead.fin).toFixed(1) : e.gap !== void 0 && (gap = "+" + Math.max(0, e.gap - (prev.fin ? 0 : prev.gap || 0)).toFixed(3)) : gap = e.fin ? "Winner" : "Leader", Object.freeze({ pos: i + 1, label: e.me ? "YOU" : e.c, me: !!e.me, team: e.t, gap, tyre: e.ty, out: !!e.retired });
    }), me = O[mi], ahead = O[mi - 1];
    return Object.freeze({
      frame: ++frame,
      solo: O.length < 2,
      pos: mi + 1,
      cars: O.length,
      lap: Math.min(s.laps, Math.max(1, s.me.lap || 1)),
      laps: s.laps,
      lapTime: s.me.lt || 0,
      last: s.me.last || 0,
      best: s.me.best || 0,
      delta: s.delta,
      rows: Object.freeze(rows),
      tyre: me.ty,
      tyreLeft: 1 - Math.min(1, Math.max(0, me.tw)),
      gapAhead: ahead && ahead.gap !== void 0 && me.gap !== void 0 ? Math.max(0, me.gap - ahead.gap) : null,
      car: Object.freeze({ ...s.car, tyres: Object.freeze(s.car.tyres.slice()), brakes: Object.freeze(s.car.brakes.slice()) }),
      pill: pillOf(s),
      sectors: s.sectors,
      dots: Object.freeze(O.filter((e) => !e.retired).map((e) => ({ x: e.x, z: e.z, team: e.t, me: !!e.me })))
    });
  }
  function check(s) {
    let bad = [], me = s.rows.filter((r) => r.me);
    return me.length !== 1 && bad.push("player rows: " + me.length), me[0] && me[0].pos !== s.pos && bad.push("two positions"), me[0] && me[0].label !== "YOU" && bad.push("label " + me[0].label), s.rows.some((r, i) => r.pos !== i + 1) && bad.push("order"), s.dots.filter((d) => d.me).length > 1 && bad.push("dots"), Object.isFrozen(s) || bad.push("not frozen"), bad;
  }
  var DeltaTimer = class {
    constructor() {
      this.cur = [];
      this.bestLap = null;
      this.lap = -1;
      this.t = 0;
      this.ps = 0;
      this.pt = 0;
      this.bin = 20;
    }
    sample(lap, s, lapTime, bestTime, lastTime) {
      lap !== this.lap && (lap === this.lap + 1 && this.lap > 0 && this.cur.length && (!this.t || lastTime <= this.t) && (this.bestLap = this.cur, this.t = lastTime), this.cur = [0], this.lap = lap, this.ps = s, this.pt = lapTime);
      for (let m = Math.floor(this.ps / this.bin) + 1; m * this.bin <= s; m++) this.cur[m] === void 0 && (this.cur[m] = this.pt + (lapTime - this.pt) * (m * this.bin - this.ps) / Math.max(s - this.ps, 1e-6));
      this.ps = s, this.pt = lapTime;
      let i = Math.floor(s / this.bin), b = this.bestLap;
      if (!b || b[i] === void 0) return null;
      let n = b[i + 1] === void 0 ? this.t : b[i + 1], f = s / this.bin - i;
      return lapTime - (b[i] + (n - b[i]) * f);
    }
    reset() {
      this.cur = [], this.bestLap = null, this.lap = -1, this.t = 0;
    }
  };

  // HudOverlay.tsx
  function h(tag, props, ...kids) {
    let e = document.createElement(tag);
    for (let k in props || {}) e.setAttribute(k, props[k]);
    for (let c of kids.flat(9)) e.append(c);
    return e;
  }
  var set = (e, t) => {
    e.textContent !== t && (e.textContent = t);
  }, css = (e, k, v) => {
    e.style.getPropertyValue(k) !== v && e.style.setProperty(k, v);
  }, HudOverlay = class {
    constructor(look) {
      this.look = look;
      this.rowsShown = 20;
      this.shown = null;
      this.box = null;
      let row = () => /* @__PURE__ */ h("div", { class: "tr" }, /* @__PURE__ */ h("b", null), /* @__PURE__ */ h("i", null), /* @__PURE__ */ h("span", null), /* @__PURE__ */ h("em", null), /* @__PURE__ */ h("u", null));
      this.rows = Array.from({ length: 20 }, row);
      let lap = /* @__PURE__ */ h("b", null), pos = /* @__PURE__ */ h("span", null), lt = /* @__PURE__ */ h("b", null), dl = /* @__PURE__ */ h("em", { id: "dlt" }), last = /* @__PURE__ */ h("span", null), best = /* @__PURE__ */ h("span", null), ty = /* @__PURE__ */ h("i", null), wear = /* @__PURE__ */ h("u", null);
      this.temps = ["FL", "FR", "RL", "RR"].map((k) => /* @__PURE__ */ h("span", { class: k })), this.bars = [/* @__PURE__ */ h("u", null), /* @__PURE__ */ h("u", null), /* @__PURE__ */ h("u", null)], this.secs = [0, 1, 2].map((i) => /* @__PURE__ */ h("span", null));
      let twb = /* @__PURE__ */ h("div", { id: "twb" }, /* @__PURE__ */ h("div", { id: "twh" }, "Lap ", lap, pos), /* @__PURE__ */ h("div", { id: "tw" }, this.rows)), f1i = /* @__PURE__ */ h("div", { id: "f1i" }, /* @__PURE__ */ h("div", { id: "f1l" }, lt, dl, last, best), /* @__PURE__ */ h("div", { class: "f1r" }, /* @__PURE__ */ h("div", { id: "f1t" }, ty, /* @__PURE__ */ h("div", null, wear)), /* @__PURE__ */ h("div", { id: "secs" }, this.secs))), tel = /* @__PURE__ */ h("div", { id: "f1tel" }, /* @__PURE__ */ h("div", { class: "car" }), /* @__PURE__ */ h("div", { class: "tt" }, this.temps), /* @__PURE__ */ h("div", { class: "tb" }, /* @__PURE__ */ h("i", { class: "e" }, this.bars[0]), /* @__PURE__ */ h("i", { class: "t" }, this.bars[1]), /* @__PURE__ */ h("i", { class: "b" }, this.bars[2])));
      this.el = { lap, pos, lt, dl, last, best, ty, wear }, this.nodes = { twb, tmap: /* @__PURE__ */ h("canvas", { id: "tmap", width: "10", height: "10" }), f1i, rev: /* @__PURE__ */ h("div", { id: "rev" }, Array.from({ length: 12 }, () => /* @__PURE__ */ h("i", null))), f1tel: tel, pill: /* @__PURE__ */ h("div", { id: "gpill", role: "status", hidden: "" }) };
    }
    update(s) {
      this.shown = s;
      let E = this.el, L = this.look, T2 = L.time;
      set(E.lap, s.lap + "/" + s.laps), set(E.pos, s.solo ? "" : "P" + s.pos);
      let list = s.rows.map((_, i) => i);
      if (list.length > this.rowsShown) {
        let k = this.rowsShown - 3, a = Math.min(Math.max(s.pos - 1 - (k >> 1), 3), s.rows.length - k);
        list = [0, 1, 2, ...Array.from({ length: k }, (_, i) => a + i)];
      }
      this.rows.forEach((r, j) => {
        let q = s.rows[list[j]], off = !q || s.solo;
        if (r.hidden !== off && (r.hidden = off), off) return;
        let c = r.children, n = "tr" + (q.me ? " me" : "");
        r.className !== n && (r.className = n), set(c[0], "" + q.pos), css(c[1], "background", L.teams[q.team][1]), set(c[2], q.label), set(c[3], q.gap), set(c[4], q.tyre), css(c[4], "color", L.tyres[q.tyre][1]);
      }), set(E.lt, T2(s.lapTime)), set(E.dl, s.delta === null ? "" : (s.delta < 0 ? "\u2212" : "+") + Math.abs(s.delta).toFixed(2)), E.dl.className = s.delta !== null && s.delta < 0 ? "g" : "r", set(E.last, "Last " + T2(s.last)), set(E.best, "Best " + T2(s.best)), set(E.ty, s.tyre), css(E.ty, "border-color", L.tyres[s.tyre][1]), css(E.wear, "width", Math.round(s.tyreLeft * 100) + "%"), css(E.wear, "background", s.tyreLeft > 0.45 ? "#39c86a" : s.tyreLeft > 0.2 ? "#ffcf24" : "#ff4a3d"), this.secs.forEach((e, i) => {
        let q = s.sectors[i];
        set(e, q && q.c ? `S${i + 1} ${q.c.toFixed(1)}` : `S${i + 1} \u2013`), e.className !== (q ? q.d : "") && (e.className = q ? q.d : "");
      });
      let rv = Math.min(1, Math.max(0, (s.car.rev - 0.42) / 0.56));
      Array.from(this.nodes.rev.children).forEach((e, i) => {
        let k = rv * 12 > i ? i < 5 ? "g" : i < 9 ? "r" : "b" : "";
        e.className !== k && (e.className = k);
      }), s.car.tyres.forEach((t, i) => {
        set(this.temps[i], Math.round(t) + "\xB0"), css(this.temps[i], "--c", L.tyreColour(t));
      }), [s.car.ers, Math.max(0, s.car.th), Math.max(0, -s.car.th)].forEach((v, i) => css(this.bars[i], "height", Math.round(v * 100) + "%"));
      let P = this.nodes.pill;
      P.hidden !== !s.pill && (P.hidden = !s.pill), s.pill && (set(P, s.pill.text), P.dataset.t !== s.pill.tone && (P.dataset.t = s.pill.tone)), this.map(s);
    }
    map(s) {
      let c = this.nodes.tmap, g = c.getContext("2d"), w = c.width, p = this.look.path;
      if (!w || !p) return;
      if (!this.box) {
        let X2 = p.map((q) => q[0]), Z2 = p.map((q) => q[1]);
        this.box = [Math.min(...X2), Math.max(...X2), Math.min(...Z2), Math.max(...Z2)];
      }
      let [a, b, d, e] = this.box, k = w * 0.88 / Math.max(b - a, e - d), X = (x) => w / 2 + (x - (a + b) / 2) * k, Z = (z) => w / 2 + (z - (d + e) / 2) * k, u = w / 100;
      g.clearRect(0, 0, w, w), g.lineJoin = "round";
      for (let [l, q] of [[3.6, "rgba(8,10,12,.75)"], [1.9, "#f4f4f2"]]) {
        g.lineWidth = l * u, g.strokeStyle = q, g.beginPath();
        for (let i = 0; i < p.length; i += 3) g.lineTo(X(p[i][0]), Z(p[i][1]));
        g.closePath(), g.stroke();
      }
      for (let o of s.dots.filter((o2) => !o2.me).concat(s.dots.filter((o2) => o2.me)))
        g.fillStyle = o.me ? "#fff" : this.look.teams[o.team][1], g.strokeStyle = o.me ? this.look.teams[o.team][1] : "#0c0c0c", g.lineWidth = (o.me ? 1.8 : 0.6) * u, g.beginPath(), g.arc(X(o.x), Z(o.z), (o.me ? 3 : 2.1) * u, 0, 7), g.fill(), g.stroke();
    }
  };

  // popupPolicy.ts
  var popupPolicy_exports = {};
  __export(popupPolicy_exports, {
    DEFAULTS: () => DEFAULTS,
    HINT_WINDOW: () => HINT_WINDOW,
    RADIO_MAX: () => RADIO_MAX,
    hintsAllowed: () => hintsAllowed,
    radioAllowed: () => radioAllowed
  });
  var DEFAULTS = { showHints: !1, immersive: !1 }, RADIO_MAX = 2.5, HINT_WINDOW = 5, hintsAllowed = (set2, seconds, touched) => set2.showHints || seconds < HINT_WINDOW && !touched, radioAllowed = (set2, solo, asked) => !solo && (asked || set2.showHints);

  // signage.ts
  var signage_exports = {};
  __export(signage_exports, {
    ALLOWED: () => ALLOWED,
    rejected: () => rejected,
    sign: () => sign
  });
  var ALLOWED = ["RWANDA", "AFRICA GP", "AFRICA GRAND PRIX", "DISKOVER KIGALI", "DISKOVER US", "KIGALI 250", "THOUSAND HILLS", "WELCOME TO RWANDA", "150", "100", "50"], rejected = [];
  function sign(text) {
    return ALLOWED.includes(text) ? text : (rejected.push(text), "RWANDA");
  }

  // index.ts
  var D = SIZE, T = TUNE;
  Object.assign(globalThis, { GP: { ...carDimensions_exports, ...physicsStep_exports, ...cameraRig_exports, ...hudSnapshot_exports, ...popupPolicy_exports, ...signage_exports, HudOverlay }, F1S: { size: D, body: T.body, gears: T.gears, rpm: T.rpm, ers: T.ers, drs: T.drs, brakes: T.brakes, flex: T.flex } });
})();
