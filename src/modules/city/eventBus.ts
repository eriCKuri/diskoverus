// Something happened at a place. Whoever is close enough hears about it. Works without any AI service: it is a list and a distance.
import type { WorldEvent, WorldEventType } from './contracts';
export const EVENT_RULES: Record<WorldEventType, { radius: number; every: number }> = {
  honk: { radius: 28, every: .35 }, near_miss: { radius: 22, every: 1.2 }, bump: { radius: 34, every: .8 },
  speeding: { radius: 32, every: 2.6 }, drift: { radius: 36, every: 2.2 }, emote: { radius: 16, every: 1.1 }, pursuit: { radius: 42, every: 1.6 },
};
export class SpatialEventBus {
  readonly recent: WorldEvent[] = [];
  private last: Record<string, number> = {}; private streaks: Record<string, [number, number]> = {}; private ears: ((e: WorldEvent) => void)[] = [];
  constructor(private now: () => number) {}
  on(f: (e: WorldEvent) => void) { this.ears.push(f); return () => { this.ears = this.ears.filter(g => g !== f); }; }
  /** Returns the event, or null when the same source did the same thing a moment ago. */
  emit(type: WorldEventType, x: number, z: number, o: { intensity?: number; source?: string; radius?: number } = {}): WorldEvent | null {
    const t = this.now(), r = EVENT_RULES[type], source = o.source || 'player', k = type + '|' + source;
    if (this.last[k] !== undefined && t >= this.last[k] && t - this.last[k] < r.every) return null;
    this.last[k] = t; const s = this.streaks[k], streak = s && t - s[0] < 6 ? s[1] + 1 : 1; this.streaks[k] = [t, streak];
    const e: WorldEvent = { type, x, z, radius: o.radius || r.radius, intensity: Math.min(1, Math.max(0, o.intensity ?? .5)), source, t, streak };
    this.recent.push(e); if (this.recent.length > 32) this.recent.shift(); for (const f of this.ears) f(e); return e;
  }
}
