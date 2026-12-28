// The regions of the game and the one place that switches between them. Leaving a region always clears it first.
import PLACES from '../../data/rwanda_places.json';
import type { RegionConfig, RegionId } from './contracts';
const R = PLACES.regions, K = PLACES.hubs.kcc;
export const REGIONS: Record<RegionId, RegionConfig> = {
  kigali_city: { id: 'kigali_city', name: 'Kigali', lon: K.lon, lat: K.lat, page: '', status: 'ready', population: 1 },
  bugesera_circuit: { id: 'bugesera_circuit', name: 'Bugesera circuit', lon: R.bugesera_circuit.lon, lat: R.bugesera_circuit.lat, page: '', status: 'ready', population: 0 },
  akagera_park: { id: 'akagera_park', name: 'Akagera', lon: R.akagera_park.lon, lat: R.akagera_park.lat, page: 'parks.html#akagera', status: 'ready', population: 0 },
  musanze_volcanoes: { id: 'musanze_volcanoes', name: 'Volcanoes', lon: R.musanze_volcanoes.lon, lat: R.musanze_volcanoes.lat, page: 'parks.html#volcanoes', status: 'ready', population: 0 },
  lake_kivu: { id: 'lake_kivu', name: 'Lake Kivu', lon: R.lake_kivu.lon, lat: R.lake_kivu.lat, page: 'parks.html#kivu', status: 'ready', population: 0 },
  nyungwe_forest: { id: 'nyungwe_forest', name: 'Nyungwe', lon: 29.2035, lat: -2.479, page: 'parks.html#nyungwe', status: 'ready', population: 0 },
};
export interface RegionAdapter { load?(c: RegionConfig): void; unload?(c: RegionConfig): void }
export class RegionManager {
  current: RegionId | null = null; private a: Partial<Record<RegionId, RegionAdapter>> = {};
  constructor(private open: (page: string) => void = p => { location.href = p; }) {}
  register(id: RegionId, a: RegionAdapter) { this.a[id] = a; return this; }
  /** Moves to a region. Returns false when you are already there or it isn't built yet. */
  enter(id: RegionId): boolean {
    const c = REGIONS[id]; if (!c || c.status !== 'ready' || id === this.current) return false; const old = this.current;
    if (old) this.a[old]?.unload?.(REGIONS[old]); if (c.page) { this.current = null; this.open(c.page); return true; } this.current = id; this.a[id]?.load?.(c); return true;
  }
}
/** Frees everything below an object on the graphics card. Shared pieces can be kept with `keep`. */
export function disposeTree(o: any, keep: (thing: any) => boolean = () => false) {
  o.traverse((m: any) => { if (m.geometry && !keep(m.geometry)) m.geometry.dispose(); for (const t of m.material ? Array.isArray(m.material) ? m.material : [m.material] : []) { if (keep(t)) continue; for (const k in t) if (t[k] && t[k].isTexture && !keep(t[k])) t[k].dispose(); t.dispose(); } });
  if (o.parent) o.parent.remove(o);
}
