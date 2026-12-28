// Google Photorealistic 3D Tiles inside the game. Built on its own into explore/kigali/gtiles.js and only downloaded when somebody
// switches the view on, which is only possible when the site has a key. It signs in the normal way with that key; there is no way round it.
// @ts-ignore - uses the copy of three.js that the game already loaded
import * as THREE from 'three';
// @ts-ignore
import { TilesRenderer } from '3d-tiles-renderer';
// @ts-ignore
import { GoogleCloudAuthPlugin, ReorientationPlugin, UnloadTilesPlugin } from '3d-tiles-renderer/plugins';
// @ts-ignore
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
// @ts-ignore
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
interface Host { key: string; scene: any; camera: any; renderer: any; lon: number; lat: number; groundAt(x: number, z: number): number; focus(): [number, number] }
const T: any = THREE, RAD = Math.PI / 180;
export function create(h: Host) {
  const tiles = new TilesRenderer(), draco = new DRACOLoader(); draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/');
  tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: h.key, autoRefreshToken: true }));
  tiles.registerPlugin(new ReorientationPlugin({ lat: h.lat * RAD, lon: h.lon * RAD, height: 0 }));
  tiles.registerPlugin(new UnloadTilesPlugin());
  const gltf = new GLTFLoader(tiles.manager); gltf.setDRACOLoader(draco); tiles.manager.addHandler(/\.(gltf|glb)$/, gltf);
  tiles.lruCache.maxBytesSize = 2.5e8; tiles.setCamera(h.camera); tiles.setResolutionFromRenderer(h.camera, h.renderer);
  // The library puts north on +z and west on +x. The game has south on +z and east on +x, so the whole thing is turned half round.
  const root = new T.Group(); root.rotation.y = Math.PI; root.add(tiles.group); h.scene.add(root);
  let ok: () => void, no: (e: Error) => void, seen = false, lift: number | null = null, next = 0; const first = new Promise<void>((a, b) => { ok = a; no = b; });
  const kick = setInterval(() => { h.camera.updateMatrixWorld(); tiles.update(); if (tiles.rootLoadingState === -1) { stop(); no(Error('Google refused the key. Check that it is allowed on this address and that the Map Tiles API is on.')); } }, 120), stop = () => { clearInterval(kick); clearTimeout(late); };       // asks until the first tile is here
  const late = setTimeout(() => { stop(); if (!seen) no(Error('Google didn’t answer in time. The key may be wrong, or not allowed on this address.')); }, 20000);
  tiles.addEventListener('load-model', () => { if (!seen) { seen = true; stop(); ok(); } });
  const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0);
  // Google measures height from the ellipsoid, our hills from the sea. The ground under you decides the difference, slowly and only when it is clear.
  const level = () => {
    const [x, z] = h.focus(), d: number[] = []; for (const [a, b] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) { ray.set(new T.Vector3(x + a, 9000, z + b), down); ray.far = 2e4; ray.firstHitOnly = true; const hit = ray.intersectObject(tiles.group, true)[0]; if (hit) d.push(h.groundAt(x + a, z + b) - (hit.point.y - root.position.y)); }
    if (d.length < 3) return; d.sort((a, b) => a - b); const m = d[d.length >> 1]; lift = lift === null ? m : lift + (m - lift) * .25; root.position.y = lift; root.updateMatrixWorld(true);
  };
  return {
    first, root, tiles,
    update() { h.camera.updateMatrixWorld(); tiles.setResolutionFromRenderer(h.camera, h.renderer); tiles.update(); const n = performance.now(); if (seen && n > next) { next = n + 900; level(); } },
    attribution() { const L = tiles.getAttributions([]); return ['Google', ...L.map((a: any) => a.value).filter(Boolean)].join(' · '); },
    dispose() { stop(); h.scene.remove(root); tiles.dispose(); draco.dispose(); },
  };
}
