/** One frozen picture of the race per frame. Every number on screen, on the steering wheel and on the map is read from it and from nothing else. */
export const PLAYER = 'YOU';
export interface Entry { me?: number | boolean; c: string; t: number; prog: number; fin?: number; gap?: number; ty: string; tw: number; retired?: number; pit: boolean; x: number; z: number }
export interface Source {
  state: string; mode: string; laps: number; lapLength: number; done: boolean; entries: Entry[];
  me: { lap: number; lt: number; last: number; best: number }; delta: number | null;
  car: { speed: number; gear: number; rpm: number; rev: number; th: number; drs: boolean; drsReady: boolean; ers: number; ersOn: boolean; tyres: readonly number[]; brakes: readonly number[]; pitting: boolean; damaged: boolean };
  box: string; flag: string; sectors: readonly { c: number; d: string }[];
}
export interface Row { pos: number; label: string; me: boolean; team: number; gap: string; tyre: string; out: boolean }
export interface Pill { text: string; tone: 'go' | 'on' | 'warn' | 'info' }
export interface HudSnapshot {
  readonly frame: number; readonly solo: boolean; readonly pos: number; readonly cars: number; readonly lap: number; readonly laps: number;
  readonly lapTime: number; readonly last: number; readonly best: number; readonly delta: number | null; readonly rows: readonly Row[];
  readonly tyre: string; readonly tyreLeft: number; readonly gapAhead: number | null;
  readonly car: Readonly<Source['car']>; readonly pill: Pill | null; readonly sectors: Source['sectors'];
  readonly dots: readonly { x: number; z: number; team: number; me: boolean }[];
}
const FLAG: Record<string, string> = { yellow: 'Yellow flag', blue: 'Blue flag', white: 'Slow car ahead', warn: 'Track limits', chequered: 'Chequered flag' };
let frame = 0;
export const rank = (e: readonly Entry[]): Entry[] => e.slice().sort((a, b) => (a.fin || b.fin) ? (a.fin ? b.fin ? a.fin - b.fin : -1 : 1) : b.prog - a.prog);

function pillOf(s: Source): Pill | null {                                               // one message at most, the most urgent first
  if (s.state !== 'go') return null;
  if (FLAG[s.flag]) return { text: FLAG[s.flag], tone: 'warn' };
  if (s.car.pitting) return { text: 'Pit lane', tone: 'info' };
  if (s.car.damaged) return { text: 'Damage: box for repairs', tone: 'warn' };
  if (s.car.ersOn) return { text: 'ERS ' + Math.round(s.car.ers * 100) + '%', tone: 'on' };
  if (s.car.drs) return { text: 'DRS open', tone: 'go' };
  if (s.car.drsReady) return { text: 'DRS ready', tone: 'go' };
  if (s.box) return { text: 'Box this lap', tone: 'info' };
  return null;
}
export function buildSnapshot(s: Source): HudSnapshot {
  const O = rank(s.entries), lead = O[0], mi = O.findIndex(e => e.me);
  const rows = O.map((e, i): Row => {
    const prev = O[i - 1]; let gap = '–';
    if (s.state !== 'go') gap = i ? '' : 'Grid'; else if (e.retired) gap = 'OUT'; else if (e.pit) gap = 'PIT'; else if (!i) gap = e.fin ? 'Winner' : 'Leader';
    else if (lead.prog - e.prog > s.lapLength && !e.fin) gap = '+' + Math.floor((lead.prog - e.prog) / s.lapLength) + ' LAP'; else if (e.fin && lead.fin) gap = '+' + (e.fin - lead.fin).toFixed(1);
    else if (e.gap !== undefined) gap = '+' + Math.max(0, e.gap - (prev.fin ? 0 : prev.gap || 0)).toFixed(3);
    return Object.freeze({ pos: i + 1, label: e.me ? PLAYER : e.c, me: !!e.me, team: e.t, gap, tyre: e.ty, out: !!e.retired });
  });
  const me = O[mi], ahead = O[mi - 1];
  return Object.freeze({
    frame: ++frame, solo: O.length < 2, pos: mi + 1, cars: O.length, lap: Math.min(s.laps, Math.max(1, s.me.lap || 1)), laps: s.laps, lapTime: s.me.lt || 0, last: s.me.last || 0, best: s.me.best || 0,
    delta: s.delta, rows: Object.freeze(rows), tyre: me.ty, tyreLeft: 1 - Math.min(1, Math.max(0, me.tw)), gapAhead: ahead && ahead.gap !== undefined && me.gap !== undefined ? Math.max(0, me.gap - ahead.gap) : null,
    car: Object.freeze({ ...s.car, tyres: Object.freeze(s.car.tyres.slice()), brakes: Object.freeze(s.car.brakes.slice()) }), pill: pillOf(s), sectors: s.sectors,
    dots: Object.freeze(O.filter(e => !e.retired).map(e => ({ x: e.x, z: e.z, team: e.t, me: !!e.me }))),
  });
}
/** Contradictions a snapshot must never hold. An empty list is a good snapshot. */
export function check(s: HudSnapshot): string[] {
  const bad: string[] = [], me = s.rows.filter(r => r.me); if (me.length !== 1) bad.push('player rows: ' + me.length); if (me[0] && me[0].pos !== s.pos) bad.push('two positions'); if (me[0] && me[0].label !== PLAYER) bad.push('label ' + me[0].label);
  if (s.rows.some((r, i) => r.pos !== i + 1)) bad.push('order'); if (s.dots.filter(d => d.me).length > 1) bad.push('dots'); if (!Object.isFrozen(s)) bad.push('not frozen'); return bad;
}
/** Lap delta: your time at this very spot against your best lap at the same spot. */
export class DeltaTimer {
  private cur: number[] = []; private bestLap: number[] | null = null; private lap = -1; private t = 0; private ps = 0; private pt = 0; private readonly bin = 20;
  sample(lap: number, s: number, lapTime: number, bestTime: number, lastTime: number): number | null {
    if (lap !== this.lap) { if (lap === this.lap + 1 && this.lap > 0 && this.cur.length && (!this.t || lastTime <= this.t)) { this.bestLap = this.cur; this.t = lastTime; } this.cur = [0]; this.lap = lap; this.ps = s; this.pt = lapTime; }
    // note the exact moment each 20 m mark was passed
    for (let m = Math.floor(this.ps / this.bin) + 1; m * this.bin <= s; m++) if (this.cur[m] === undefined) this.cur[m] = this.pt + (lapTime - this.pt) * (m * this.bin - this.ps) / Math.max(s - this.ps, 1e-6);
    this.ps = s; this.pt = lapTime; const i = Math.floor(s / this.bin);
    const b = this.bestLap; if (!b || b[i] === undefined) return null; const n = b[i + 1] === undefined ? this.t : b[i + 1], f = s / this.bin - i; return lapTime - (b[i] + (n - b[i]) * f);
  }
  reset(): void { this.cur = []; this.bestLap = null; this.lap = -1; this.t = 0; }
}
