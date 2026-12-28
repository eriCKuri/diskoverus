// Small things that happen on the street now and then. This part only decides what and when; the game builds the scene.
export type MicroKind = 'stranded_car' | 'weaving_moto' | 'street_performer' | 'lost_tourist';
const KINDS: { k: MicroKind; w: number; from: number; to: number }[] = [
  { k: 'stranded_car', w: 1, from: 6, to: 23 }, { k: 'weaving_moto', w: .8, from: 6, to: 22 }, { k: 'street_performer', w: 1, from: 10, to: 22 }, { k: 'lost_tourist', w: 1, from: 7, to: 21 },
];
export class MicroDirector {
  private wait: number; private bag: MicroKind[] = [];
  constructor(private rnd: () => number = Math.random, private gap: [number, number] = [38, 75], first = 22) { this.wait = first; }
  /** Call often. Returns the kind to start now, or null. Every kind comes round before one repeats. */
  tick(dt: number, hour: number, free: boolean): MicroKind | null {
    if (!free) { this.wait = Math.max(this.wait, 8); return null; } if ((this.wait -= dt) > 0) return null;
    const ok = (k: MicroKind) => { const d = KINDS.find(q => q.k === k)!; return hour >= d.from && hour < d.to; };
    let pool = this.bag.filter(ok); if (!pool.length) { this.bag = KINDS.map(q => q.k); pool = this.bag.filter(ok); } if (!pool.length) { this.wait = 20; return null; }
    const k = pool[Math.min(pool.length - 1, this.rnd() * pool.length | 0)]; this.bag.splice(this.bag.indexOf(k), 1); this.wait = this.gap[0] + this.rnd() * (this.gap[1] - this.gap[0]); return k;
  }
  /** The scene found no room: try again soon, with this kind back in the bag. */
  retry(k: MicroKind) { this.bag.push(k); this.wait = 4; }
}
/** A right answer and two wrong ones for "which way is it?". North is up the map, which is -z. */
export function compass(dx: number, dz: number, rnd: () => number): { right: string; options: string[] } {
  const N = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], i = (Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8, s = rnd() < .5 ? 2 : 6;
  const o = [N[i], N[(i + 4) % 8], N[(i + s) % 8]]; for (let a = 2; a > 0; a--) { const b = rnd() * (a + 1) | 0;[o[a], o[b]] = [o[b], o[a]]; } return { right: N[i], options: o };
}
