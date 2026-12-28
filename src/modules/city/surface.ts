// One question, one answer: what is the ground at this spot?
import type { SurfaceQueryResult, SurfaceType } from './contracts';
/** Codes of the 2 m grid that the roads are painted into. 4 is the grand prix circuit. */
export const SURFACE_OF: SurfaceType[] = ['grass', 'asphalt', 'asphalt', 'sidewalk', 'asphalt', 'stone'];
export interface SurfaceHost { code(x: number, z: number): number; ground(x: number, z: number): number; normal(x: number, z: number): number[]; grip: number[] }
export const surfaceLookup = (h: SurfaceHost) => (x: number, z: number): SurfaceQueryResult => { const c = h.code(x, z); return { height: h.ground(x, z), surfaceType: SURFACE_OF[c] || 'grass', slopeNormal: h.normal(x, z) as [number, number, number], grip: h.grip[c] ?? h.grip[0] }; };
