// Zone registry and map loader. Every road, shore and place in the game comes from a mapped dataset.
// If a dataset is missing or broken the game stops and says so. It never invents a road.
export type ZoneId = 'kigali' | 'akagera' | 'volcanoes' | 'lake_kivu' | 'nyungwe';
export type LonLat = [number, number];
export type Pt = [number, number];
export interface Zone {
  id: ZoneId; name: string; key: string; page: string; file: string;
  origin: LonLat;          // the point that is 0,0 in the game
  metres: Pt;              // metres in one degree of longitude and of latitude
  half: Pt;                // half the width and height that is modelled
  needs: ('roads' | 'heights' | 'water' | 'buildings')[];
  source: string;
}
const OSM = 'OpenStreetMap contributors (ODbL)';
export const ZONES: Record<ZoneId, Zone> = {
  kigali: { id: 'kigali', name: 'Kigali', key: 'kigali', page: 'index.html', file: 'city.json', origin: [30.0835, -1.9555], metres: [111130, 110600], half: [8560, 3152], needs: ['roads', 'heights', 'water', 'buildings'], source: OSM },
  akagera: { id: 'akagera', name: 'Akagera', key: 'akagera', page: 'parks.html', file: 'a_akagera.json', origin: [30.745, -1.898], metres: [111259, 110574], half: [8000, 8000], needs: ['roads', 'heights', 'water'], source: OSM },
  volcanoes: { id: 'volcanoes', name: 'Volcanoes', key: 'volcanoes', page: 'parks.html', file: 'a_volcanoes.json', origin: [29.52, -1.464], metres: [111283, 110574], half: [10000, 10000], needs: ['roads', 'heights'], source: OSM },
  lake_kivu: { id: 'lake_kivu', name: 'Lake Kivu', key: 'kivu', page: 'parks.html', file: 'a_kivu.json', origin: [29.338, -2.048], metres: [111249, 110574], half: [6000, 6000], needs: ['roads', 'heights', 'water'], source: OSM },
  nyungwe: { id: 'nyungwe', name: 'Nyungwe', key: 'nyungwe', page: 'parks.html', file: 'a_nyungwe.json', origin: [29.2035, -2.479], metres: [111216, 110574], half: [4000, 4000], needs: ['roads', 'heights'], source: OSM },
};
export const zoneOf = (key: string): Zone | undefined => Object.values(ZONES).find(z => z.key === key || z.id === key);

export const project = (z: Zone, [lon, lat]: LonLat): Pt => [(lon - z.origin[0]) * z.metres[0], -(lat - z.origin[1]) * z.metres[1]];
export const unproject = (z: Zone, [x, y]: Pt): LonLat => [z.origin[0] + x / z.metres[0], z.origin[1] - y / z.metres[1]];

export interface MapData { lines: { p: Pt[]; tags: Record<string, unknown> }[]; areas: { p: Pt[]; tags: Record<string, unknown> }[]; points: { p: Pt; tags: Record<string, unknown> }[] }
/** Reads a GeoJSON FeatureCollection into game metres. Throws on anything that is not real map data. */
export function readGeoJson(z: Zone, g: any): MapData {
  if (!g || g.type !== 'FeatureCollection' || !Array.isArray(g.features)) throw new ZoneError(z, ['This is not a GeoJSON FeatureCollection']);
  const o: MapData = { lines: [], areas: [], points: [] }, bad: string[] = [];
  const pt = (c: any, i: number): Pt => { if (!Array.isArray(c) || !isFinite(c[0]) || !isFinite(c[1])) { bad.push(`Feature ${i} has a broken coordinate`); return [0, 0]; } return project(z, [c[0], c[1]]); };
  g.features.forEach((f: any, i: number) => {
    const t = f.properties || {}, s = f.geometry; if (!s) { bad.push(`Feature ${i} has no shape`); return; }
    const c = s.coordinates;
    if (s.type === 'Point') o.points.push({ p: pt(c, i), tags: t });
    else if (s.type === 'LineString') o.lines.push({ p: c.map((q: any) => pt(q, i)), tags: t });
    else if (s.type === 'MultiLineString') for (const l of c) o.lines.push({ p: l.map((q: any) => pt(q, i)), tags: t });
    else if (s.type === 'Polygon') o.areas.push({ p: c[0].map((q: any) => pt(q, i)), tags: t });
    else if (s.type === 'MultiPolygon') for (const l of c) o.areas.push({ p: l[0].map((q: any) => pt(q, i)), tags: t });
    else bad.push(`Feature ${i} has the unknown shape ${s.type}`);
  });
  if (bad.length) throw new ZoneError(z, bad);
  return o;
}
/** The roads of a loaded zone as GeoJSON, to lay over a real map and compare. */
export function roadsAsGeoJson(z: Zone, d: any) {
  const L: Pt[][] = z.id === 'kigali' ? d.edges.map((e: any) => e[3]) : d.p.map((e: any) => e.slice(1));
  return { type: 'FeatureCollection', features: L.map(p => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: p.map(q => unproject(z, q).map(v => +v.toFixed(6))) } })) };
}

export class ZoneError extends Error { constructor(public zone: Zone, public problems: string[]) { super(`${zone.name}: ${problems[0]}`); this.name = 'ZoneError'; } }

/** Checks the compact map file of a zone: enough data, no broken numbers, nothing outside the mapped area. */
export function checkZone(z: Zone, d: any): string[] {
  const bad: string[] = [], len = (v: any) => Array.isArray(v) ? v.length : 0;
  if (!d) return ['The map file is empty'];
  const line = (p: Pt[], what: string) => {
    if (len(p) < 2) { bad.push(`${what} has fewer than two points`); return; }
    for (const q of p) if (!isFinite(q[0]) || !isFinite(q[1])) { bad.push(`${what} has a broken point`); return; }
  };
  if (z.id === 'kigali') {
    if (len(d.nodes) < 1000 || len(d.edges) < 1000) bad.push('The street network is missing');
    else d.edges.forEach((e: any, i: number) => { if (!d.nodes[e[0]] || !d.nodes[e[1]]) bad.push(`Street ${i} leads to a corner that doesn’t exist`); line(e[3], `Street ${i}`); });
    if (len(d.h) !== d.nx * d.nz) bad.push('The hills don’t match their grid');
    if (len(d.b) < 1000) bad.push('The buildings are missing');
    if (!len(d.water)) bad.push('The lakes and wetlands are missing');
  } else {
    if (len(d.p) < 20) bad.push('The roads and trails are missing'); else d.p.forEach((p: any, i: number) => line(p.slice(1), `Trail ${i}`));
    if (!(d.n > 100) || !(d.s > 1000)) bad.push('The size of the height map is missing');
    if (z.needs.includes('water') && !len(d.w)) bad.push('The lake is missing');
    if (len(d.c) !== 2 || Math.hypot(d.c[0] - z.origin[0], d.c[1] - z.origin[1]) > .02) bad.push('The map is not centred where this area is');
  }
  return bad;
}
/** Stops the game with a clear message if a map is wrong. */
export function requireZone(key: string, d: any): Zone {
  const z = zoneOf(key); if (!z) throw Error(`There is no zone called ${key}`);
  const bad = checkZone(z, d); if (bad.length) { failLoud(z, bad); throw new ZoneError(z, bad); } return z;
}
export function failLoud(z: Zone, problems: string[]) {
  const old = document.getElementById('zfail'); if (old) old.remove();
  const e = document.createElement('div'); e.id = 'zfail'; e.setAttribute('role', 'alert');
  e.style.cssText = 'position:fixed;inset:auto 16px 16px 16px;max-width:560px;margin:auto;z-index:99;background:#2a0d10;color:#fff;border:2px solid #ff5a5f;border-radius:16px;padding:16px 18px;font:15px/1.45 Inter,Arial,sans-serif';
  const h = document.createElement('b'); h.textContent = `The map of ${z.name} didn’t load properly. Reload to try again.`; e.append(h);
  const l = document.createElement('ul'); l.style.cssText = 'margin:8px 0 0;padding-left:18px;color:#ffc9cb';
  for (const p of problems.slice(0, 6)) { const i = document.createElement('li'); i.textContent = p; l.append(i); }
  if (problems.length > 6) { const i = document.createElement('li'); i.textContent = `and ${problems.length - 6} more`; l.append(i); }
  const f = document.createElement('small'); f.textContent = `File: ${z.file}`; e.append(l, f); document.body.append(e);
}
