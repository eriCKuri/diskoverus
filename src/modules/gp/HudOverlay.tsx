import type { HudSnapshot } from './hudSnapshot';
/** The race screen. It is drawn once, then only the texts that changed are touched. It knows nothing but the snapshot. */
type Child = Node | string | Child[];
function h(tag: string, props: Record<string, string> | null, ...kids: Child[]): HTMLElement {
  const e = document.createElement(tag); for (const k in props || {}) e.setAttribute(k, props![k]); for (const c of (kids as Child[][]).flat(9) as (Node | string)[]) e.append(c as Node); return e;
}
export interface Look { teams: readonly (readonly string[])[]; tyres: Record<string, readonly [string, string, ...unknown[]]>; tyreColour(t: number): string; time(t: number): string; path: readonly (readonly number[])[] }
const set = (e: Element, t: string): void => { if (e.textContent !== t) e.textContent = t; };
const css = (e: HTMLElement, k: string, v: string): void => { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v); };
export class HudOverlay {
  readonly nodes: Record<'twb' | 'tmap' | 'f1i' | 'rev' | 'f1tel' | 'pill', HTMLElement>; rowsShown = 20; shown: HudSnapshot | null = null;
  private box: number[] | null = null; private el: Record<string, HTMLElement>; private rows: HTMLElement[]; private temps: HTMLElement[]; private bars: HTMLElement[]; private secs: HTMLElement[];
  constructor(private look: Look) {
    const row = () => <div class="tr"><b></b><i></i><span></span><em></em><u></u></div>;
    this.rows = Array.from({ length: 20 }, row); const lap = <b></b>, pos = <span></span>, lt = <b></b>, dl = <em id="dlt"></em>, last = <span></span>, best = <span></span>, ty = <i></i>, wear = <u></u>;
    this.temps = ['FL', 'FR', 'RL', 'RR'].map(k => <span class={k}></span>); this.bars = [<u></u>, <u></u>, <u></u>]; this.secs = [0, 1, 2].map(i => <span></span>);
    const twb = <div id="twb"><div id="twh">Lap {lap}{pos}</div><div id="tw">{this.rows}</div></div>;
    const f1i = <div id="f1i"><div id="f1l">{lt}{dl}{last}{best}</div><div class="f1r"><div id="f1t">{ty}<div>{wear}</div></div><div id="secs">{this.secs}</div></div></div>;
    const tel = <div id="f1tel"><div class="car"></div><div class="tt">{this.temps}</div><div class="tb"><i class="e">{this.bars[0]}</i><i class="t">{this.bars[1]}</i><i class="b">{this.bars[2]}</i></div></div>;
    this.el = { lap, pos, lt, dl, last, best, ty, wear }; this.nodes = { twb, tmap: <canvas id="tmap" width="10" height="10"></canvas>, f1i, rev: <div id="rev">{Array.from({ length: 12 }, () => <i></i>)}</div>, f1tel: tel, pill: <div id="gpill" role="status" hidden=""></div> };
  }
  update(s: HudSnapshot): void {
    this.shown = s; const E = this.el, L = this.look, T = L.time; set(E.lap, s.lap + '/' + s.laps); set(E.pos, s.solo ? '' : 'P' + s.pos);
    let list = s.rows.map((_, i) => i); if (list.length > this.rowsShown) { const k = this.rowsShown - 3, a = Math.min(Math.max(s.pos - 1 - (k >> 1), 3), s.rows.length - k); list = [0, 1, 2, ...Array.from({ length: k }, (_, i) => a + i)]; }
    this.rows.forEach((r, j) => { const q = s.rows[list[j]], off = !q || s.solo; if (r.hidden !== off) r.hidden = off; if (off) return; const c = r.children, n = 'tr' + (q.me ? ' me' : ''); if (r.className !== n) r.className = n; set(c[0], '' + q.pos); css(c[1] as HTMLElement, 'background', L.teams[q.team][1]); set(c[2], q.label); set(c[3], q.gap); set(c[4], q.tyre); css(c[4] as HTMLElement, 'color', L.tyres[q.tyre][1]); });
    set(E.lt, T(s.lapTime)); set(E.dl, s.delta === null ? '' : (s.delta < 0 ? '−' : '+') + Math.abs(s.delta).toFixed(2)); E.dl.className = s.delta !== null && s.delta < 0 ? 'g' : 'r'; set(E.last, 'Last ' + T(s.last)); set(E.best, 'Best ' + T(s.best));
    set(E.ty, s.tyre); css(E.ty, 'border-color', L.tyres[s.tyre][1]); css(E.wear, 'width', Math.round(s.tyreLeft * 100) + '%'); css(E.wear, 'background', s.tyreLeft > .45 ? '#39c86a' : s.tyreLeft > .2 ? '#ffcf24' : '#ff4a3d');
    this.secs.forEach((e, i) => { const q = s.sectors[i]; set(e, q && q.c ? `S${i + 1} ${q.c.toFixed(1)}` : `S${i + 1} –`); if (e.className !== (q ? q.d : '')) e.className = q ? q.d : ''; });
    const rv = Math.min(1, Math.max(0, (s.car.rev - .42) / .56)); Array.from(this.nodes.rev.children).forEach((e, i) => { const k = rv * 12 > i ? i < 5 ? 'g' : i < 9 ? 'r' : 'b' : ''; if (e.className !== k) e.className = k; });
    s.car.tyres.forEach((t, i) => { set(this.temps[i], Math.round(t) + '°'); css(this.temps[i], '--c', L.tyreColour(t)); }); [s.car.ers, Math.max(0, s.car.th), Math.max(0, -s.car.th)].forEach((v, i) => css(this.bars[i], 'height', Math.round(v * 100) + '%'));
    const P = this.nodes.pill; if (P.hidden !== !s.pill) P.hidden = !s.pill; if (s.pill) { set(P, s.pill.text); if (P.dataset.t !== s.pill.tone) P.dataset.t = s.pill.tone; }
    this.map(s);
  }
  private map(s: HudSnapshot): void {
    const c = this.nodes.tmap as HTMLCanvasElement, g = c.getContext('2d')!, w = c.width, p = this.look.path; if (!w || !p) return;
    if (!this.box) { const X = p.map(q => q[0]), Z = p.map(q => q[1]); this.box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; }
    const [a, b, d, e] = this.box, k = w * .88 / Math.max(b - a, e - d), X = (x: number) => w / 2 + (x - (a + b) / 2) * k, Z = (z: number) => w / 2 + (z - (d + e) / 2) * k, u = w / 100; g.clearRect(0, 0, w, w); g.lineJoin = 'round';
    for (const [l, q] of [[3.6, 'rgba(8,10,12,.75)'], [1.9, '#f4f4f2']] as [number, string][]) { g.lineWidth = l * u; g.strokeStyle = q; g.beginPath(); for (let i = 0; i < p.length; i += 3) g.lineTo(X(p[i][0]), Z(p[i][1])); g.closePath(); g.stroke(); }
    for (const o of s.dots.filter(o => !o.me).concat(s.dots.filter(o => o.me))) { g.fillStyle = o.me ? '#fff' : this.look.teams[o.team][1]; g.strokeStyle = o.me ? this.look.teams[o.team][1] : '#0c0c0c'; g.lineWidth = (o.me ? 1.8 : .6) * u; g.beginPath(); g.arc(X(o.x), Z(o.z), (o.me ? 3 : 2.1) * u, 0, 7); g.fill(); g.stroke(); }
  }
}
