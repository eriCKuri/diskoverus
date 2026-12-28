// Where the look of the world comes from. The game always runs on the local city. Google's 3D tiles are an extra that needs your own key.
export interface WorldTilesProvider {
  readonly id: 'local' | 'google'; readonly ready: boolean;
  start(): Promise<void>; update(): void; attribution(): string; dispose(): void;
}
/** Adapter B, the default: the city made from OpenStreetMap that ships with the game. Needs no key and no network. */
export class LocalCityProvider implements WorldTilesProvider {
  readonly id = 'local'; ready = false; constructor(private show: (on: boolean) => void) {}
  async start() { this.show(true); this.ready = true; } update() {} attribution() { return '© OpenStreetMap contributors'; } dispose() { this.show(false); this.ready = false; }
}
export interface GoogleHost { key: string; bundle: string; scene: any; camera: any; renderer: any; lon: number; lat: number; groundAt(x: number, z: number): number; focus(): [number, number]; show(on: boolean): void; credit(text: string, on: boolean): void }
/** Adapter A: Google Photorealistic 3D Tiles. Without a key it refuses to start. The library is only downloaded when it starts. */
export class GoogleTilesProvider implements WorldTilesProvider {
  readonly id = 'google'; ready = false; private t: any = null;
  constructor(private h: GoogleHost) {}
  async start() {
    if (!this.h.key) throw Error('There is no Google Maps key, so the real 3D view stays off.');
    const w = window as any;
    if (!w.GTILES) await new Promise<void>((ok, no) => { const s = document.createElement('script'); s.src = this.h.bundle; s.onload = () => ok(); s.onerror = () => no(Error('The 3D view didn’t download. Try again.')); document.head.append(s); });
    this.t = w.GTILES.create(this.h); await this.t.first; this.h.show(false); this.ready = true;
  }
  update() { if (!this.t) return; this.t.update(); this.h.credit(this.attribution(), true); }
  attribution() { return this.t ? this.t.attribution() : ''; }
  dispose() { if (this.t) this.t.dispose(); this.t = null; this.ready = false; this.h.credit('', false); this.h.show(true); }
}
/** Reads the key that the build put on the site. The file in the repository is empty on purpose. */
export async function tilesKey(url: string): Promise<string> { try { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) return ''; const t = (await r.text()).trim(); return /^[\w-]{20,}$/.test(t) ? t : ''; } catch { return ''; } }
