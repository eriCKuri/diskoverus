// The camera that never hides behind a wall or a tree, one button for the nearest thing, and messages that stay out of the way.

// ---------- camera
/** Walks out along the arm in small steps and stops short of the first thing in the way. Comes in fast, eases back out. */
export class SpringArm {
  d = 0;
  reach(want: number, blocked: (t: number) => boolean, dt: number, min = 1.3, step = .4): number {
    let free = want; for (let t = min; t <= want; t += step) if (blocked(t)) { free = Math.max(min, t - .45); break; }
    if (!this.d || free < this.d) this.d = free; else this.d += (free - this.d) * (1 - Math.exp(-Math.min(.05, dt) * 3.5)); return this.d;
  }
  snap() { this.d = 0; }
}
/** Shared by every leaf material: leaves nearer than the player dissolve in a fine grid of dots. */
export const LEAF = { uFade: { value: 0 } };
export function fadeLeaves(m: any) {
  const old = m.onBeforeCompile;
  m.onBeforeCompile = (s: any, r: any) => {
    if (old) old.call(m, s, r); s.uniforms.uFade = LEAF.uFade; if (!s.fragmentShader.includes('varying vec3 vEp;')) return;
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vEp;', 'varying vec3 vEp;uniform float uFade;')
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif(uFade>0.){float fd=length(vEp);if(fd<uFade){vec2 g=floor(mod(gl_FragCoord.xy,4.));float b=mod(g.x*2.+g.y*3.+floor(g.x*.5)*5.+floor(g.y*.5)*7.,16.)/16.;if(smoothstep(uFade*.55,uFade,fd)<=b+.03)discard;}}');
  };
  const key = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.customProgramCacheKey = () => key + 'fade1'; return m;
}
export const setFade = (cameraFadeRadius: number) => { LEAF.uFade.value = cameraFadeRadius; };

// ---------- the one thing you can do here
export interface Interactable { id: string; label: string; x: number; z: number; r: number; run: () => void; rank?: number }
let held = '';
/** The closest thing in reach, with what you are facing first. The current choice is kept until something is clearly better. */
export function nearestInteractable(list: Interactable[], x: number, z: number, facing: number): Interactable | null {
  let best: Interactable | null = null, bs = Infinity;
  for (const i of list) { const dx = i.x - x, dz = i.z - z, d = Math.hypot(dx, dz); if (d > i.r) continue; const f = d > .01 ? (dx * Math.sin(facing) + dz * Math.cos(facing)) / d : 1; const s = d * (1.35 - .35 * f) - (i.rank || 0) * 100 - (i.id === held ? .5 : 0); if (s < bs) { bs = s; best = i; } }
  held = best ? best.id : ''; return best;
}

// ---------- messages
export interface PolicyOptions { cooldown: number; cap: number; still: number }
/** Tips wait until you stop, keep their distance from each other, and run out. Warnings and money are not tips. */
export class PopupPolicy {
  private last = -1e9; private shown = 0; private wait: { f: () => void; until: number } | null = null; moving = false;
  constructor(private o: PolicyOptions = { cooldown: 10, cap: 8, still: .5 }) {}
  isMoving(speed: number, touching: boolean) { return this.moving = Math.abs(speed) > this.o.still || touching; }
  tip(now: number, show: () => void) { if (this.shown < this.o.cap) this.wait = { f: show, until: now + 25 }; }
  tick(now: number) { const w = this.wait; if (!w) return; if (now > w.until) { this.wait = null; return; } if (this.moving || now - this.last < this.o.cooldown) return; this.wait = null; this.last = now; this.shown++; w.f(); }
  clear() { this.wait = null; }
  get count() { return this.shown; }
}
/** A small pill in the corner that stands for a place. The full card opens only when it is tapped. */
export class PlaceBadge {
  private b: HTMLButtonElement; private open: (() => void) | null = null; at: unknown = null;
  constructor(host: HTMLElement) { const b = this.b = document.createElement('button'); b.id = 'poib'; b.type = 'button'; b.hidden = true; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.500s-7-6.500-7-12a7 7 0 0 1 14 0c0 5.500-7 12-7 12z"/><circle cx="12" cy="9.500" r="2.500"/></svg><span></span>'; b.onclick = () => { const f = this.open; this.hide(); if (f) f(); }; host.append(b); }
  show(name: string, open: () => void) { this.open = open; (this.b.lastChild as HTMLElement).textContent = name; this.b.setAttribute('aria-label', 'About ' + name); this.b.hidden = false; }
  hide() { this.b.hidden = true; this.open = null; }
  get visible() { return !this.b.hidden; }
}
