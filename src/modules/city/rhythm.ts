// The day of the city. One clock decides how many people and cars are out, where they gather and which way they walk.
import PLACES from '../../data/rwanda_places.json';
export { PLACES };
export type Phase = 'night' | 'early' | 'rush' | 'day' | 'lunch' | 'afternoon' | 'evening' | 'late';
export interface Rhythm { phase: Phase; people: number; cars: number; groups: number; commute: 0 | 1 | -1 }     // 1 = towards the hubs, -1 = home
const DAY: [number, Phase, number, number, number, 0 | 1 | -1][] = [       // from hour, phase, people, cars, groups of friends, commuting
  [0, 'night', .28, .3, .3, 0], [5, 'early', .6, .55, .4, 1], [6.75, 'rush', 1.12, 1.12, .7, 1], [9, 'day', .9, .9, 1, 0], [12, 'lunch', 1.08, .95, 1.3, 0],
  [14, 'day', .88, .9, 1, 0], [16, 'afternoon', 1.12, 1.1, 1.2, -1], [18.5, 'evening', .95, .95, 1.4, -1], [21.5, 'late', .55, .55, .8, 0],
];
export interface Hub { id: string; x: number; z: number; r: number }
/** How the hour changes one place: Remera fills up in the afternoon, the Convention Centre in the evening, downtown at work and lunch. */
const PULL: Record<string, Partial<Record<Phase, number>>> = {
  remera: { afternoon: 1.25, evening: 1.3, late: 1.5 }, amahoro: { afternoon: 1.15, evening: 1.15 }, kcc: { evening: 1.2, late: 1.4 }, cbd: { rush: 1.1, day: 1.1, lunch: 1.12, late: .7 },
};
export function hubsFrom(project: (lon: number, lat: number) => number[]): Hub[] { return Object.entries(PLACES.hubs).map(([id, h]) => { const [x, z] = project(h.lon, h.lat); return { id, x, z, r: h.radius }; }); }
export function rhythmAt(hour: number, x: number, z: number, hubs: Hub[]): Rhythm & { hub: string } {
  const h = ((hour % 24) + 24) % 24; let row = DAY[0]; for (const d of DAY) if (h >= d[0]) row = d;
  let k = 1, hub = ''; for (const q of hubs) if (Math.hypot(q.x - x, q.z - z) < q.r) { k = PULL[q.id]?.[row[1]] ?? 1; hub = q.id; break; }
  return { phase: row[1], people: Math.min(1.2, row[2] * k), cars: Math.min(1.15, row[3] * Math.min(1.1, k)), groups: row[4] * k, commute: row[5], hub };
}
/** Which way along a street leads to work (1) or home (-1): compares both ends with the nearest place of work. */
export function commuteDir(ax: number, az: number, bx: number, bz: number, hubs: Hub[], commute: number): 1 | -1 {
  let best = 1e12, dir: 1 | -1 = 1; for (const q of hubs) { const a = Math.hypot(ax - q.x, az - q.z), b = Math.hypot(bx - q.x, bz - q.z), d = Math.min(a, b); if (d < best) { best = d; dir = b < a ? 1 : -1; } }
  return (commute < 0 ? -dir : dir) as 1 | -1;
}
