// The shapes that the living city is built on. Nothing here knows about three.js or about how the city is drawn.
export type SurfaceType = 'asphalt' | 'stone' | 'sidewalk' | 'grass';
/** What is under a point. Everything that touches the ground asks the same table: wheels, feet, dust and sound. */
export interface SurfaceQueryResult { height: number; surfaceType: SurfaceType; slopeNormal: [number, number, number]; grip: number }
/** One street as the map file holds it (city.json, "edges"), unpacked. */
export interface RoadSegmentConfig { from: number; to: number; kind: 'side' | 'main'; points: [number, number][]; nameIndex: number; medianHalf: number; surface: SurfaceType; grounds: number }

export type WorldEventType = 'honk' | 'near_miss' | 'bump' | 'speeding' | 'drift' | 'emote' | 'pursuit';
export interface WorldEvent { type: WorldEventType; x: number; z: number; radius: number; intensity: number; source: string; t: number; streak: number }

export type NPCTrait = 'chill' | 'annoyed' | 'curious' | 'dramatic';
export type NPCState = 'idle' | 'walk' | 'commute' | 'react_funny' | 'react_annoyed' | 'react_friendly' | 'film_player' | 'flee';
/** What somebody does for a living, or is doing here. It sets where they stand, what they wear and how they take things. */
export type NPCRole = 'moto_rider' | 'commuter' | 'traffic_police' | 'street_vendor' | 'tourist' | 'driver' | 'local';
export interface NPCMind { role: NPCRole; trait: NPCTrait; state: NPCState; coolUntil: number }

export type RegionId = 'kigali_city' | 'bugesera_circuit' | 'musanze_volcanoes' | 'akagera_park' | 'lake_kivu' | 'nyungwe_forest';
export interface RegionConfig { id: RegionId; name: string; lon: number; lat: number; page: string; status: 'ready' | 'planned'; population: number }
