// How the law works in the city, in three steps. Nobody chases you for speeding.
// 0: a camera logs a fine. 1: an officer at a junction waves you down to settle it. 2: only serious acts start a pursuit.
export type Crime = 'person' | 'crash' | 'evade';
export const WEIGHT: Record<Crime, number> = { person: 1.75, crash: 1.1, evade: 3 };
export const PURSUIT_AT = 3, FORGET = 1 / 90;             // points a second
export interface Settled { paid: number; short: number; count: number }
export class Enforcement {
  unpaid = 0; count = 0; minor = ''; serious = 0; log: { what: string; francs: number }[] = [];
  /** The amount for a speed, in francs. Nothing within 6 km/h of the limit. The amounts belong to the game. */
  static speedFine(kmh: number, limit: number): number { const o = kmh - limit; return o <= 6 ? 0 : o > 30 ? 50000 : 25000; }
  fine(what: string, francs: number) { this.unpaid += francs; this.count++; this.log.push({ what, francs }); if (this.log.length > 12) this.log.shift(); }
  /** An officer saw something small: he will want a word, but it is no reason to chase anybody. */
  flag(what: string) { this.minor = what; }
  get wanted(): 0 | 1 | 2 { return this.serious >= PURSUIT_AT ? 2 : this.unpaid > 0 || this.minor ? 1 : 0; }
  /** Returns true when it has become serious enough for a pursuit. */
  crime(k: Crime): boolean { this.serious = Math.min(6, this.serious + WEIGHT[k]); return this.serious >= PURSUIT_AT; }
  tick(dt: number) { this.serious = Math.max(0, this.serious - dt * FORGET); }
  settle(money: number): Settled { const paid = Math.max(0, Math.min(money, this.unpaid)), r = { paid, short: this.unpaid - paid, count: this.count }; this.clear(); return r; }
  clear() { this.unpaid = this.count = this.serious = 0; this.minor = ''; this.log.length = 0; }
}
