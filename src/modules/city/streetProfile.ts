// What the street thinks of you. Below zero is chaos, above zero is kindness, and it fades by itself.
export type StreetTier = 'friend' | 'neutral' | 'noticed' | 'wild';
export type Deed = 'honk' | 'speeding' | 'near_miss' | 'bump' | 'drift' | 'greet' | 'gave_way' | 'helped' | 'police';
export const DEEDS: Record<Deed, number> = { honk: -3, speeding: -5, near_miss: -9, bump: -16, drift: -6, greet: 7, gave_way: 9, helped: 32, police: 45 };
export class StreetProfile {
  value = 0; tier: StreetTier = 'neutral'; private listeners: ((t: StreetTier, was: StreetTier) => void)[] = [];
  onTier(f: (t: StreetTier, was: StreetTier) => void) { this.listeners.push(f); }
  add(d: Deed, k = 1) { this.set(this.value + DEEDS[d] * k); }
  set(v: number) {
    this.value = Math.max(-100, Math.min(100, v)); v = this.value; const w = this.tier;
    // a little slack on the way back, so the label never flickers
    const t: StreetTier = v >= (w === 'friend' ? 30 : 42) ? 'friend' : v <= (w === 'wild' ? -52 : -64) ? 'wild' : v <= (w === 'noticed' || w === 'wild' ? -20 : -30) ? 'noticed' : 'neutral';
    if (t !== w) { this.tier = t; for (const f of this.listeners) f(t, w); }
  }
  /** `calm` is true while you drive within the limit. Chaos is forgiven faster when you behave. */
  tick(dt: number, calm: boolean) { const v = this.value; if (v) this.set(Math.abs(v) < .02 ? 0 : v - Math.sign(v) * dt * (v < 0 ? calm ? 1.1 : .35 : .22)); }
}
