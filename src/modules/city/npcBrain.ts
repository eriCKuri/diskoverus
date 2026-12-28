// How people on the street take things. Four characters, a small table of odds, short lines. No network, no AI service.
import type { NPCMind, NPCRole, NPCState, NPCTrait, WorldEvent, WorldEventType } from './contracts';
import type { StreetTier } from './streetProfile';
type Rng = () => number;
const TRAITS: [NPCTrait, number][] = [['chill', .36], ['curious', .26], ['annoyed', .2], ['dramatic', .18]];
export function traitOf(r: number): NPCTrait { for (const [t, w] of TRAITS) { if (r < w) return t; r -= w; } return 'chill'; }
export const newMind = (r: number, role: NPCRole = 'commuter'): NPCMind => ({ role, trait: traitOf(r), state: 'idle', coolUntil: 0 });

type Odds = Partial<Record<NPCState, number>>;          // what is left over means: takes no notice
const TABLE: Record<WorldEventType, Record<NPCTrait, Odds>> = {
  honk: { chill: { react_friendly: .3, react_funny: .15 }, curious: { react_friendly: .25, film_player: .2 }, annoyed: { react_annoyed: .75 }, dramatic: { react_funny: .5, flee: .25 } },
  speeding: { chill: { react_annoyed: .15 }, curious: { film_player: .5 }, annoyed: { react_annoyed: .7 }, dramatic: { react_funny: .35, flee: .35 } },
  near_miss: { chill: { react_annoyed: .4 }, curious: { film_player: .35, react_annoyed: .3 }, annoyed: { react_annoyed: .9 }, dramatic: { react_funny: .35, flee: .6 } },
  bump: { chill: { react_annoyed: .5 }, curious: { film_player: .75 }, annoyed: { react_annoyed: .9 }, dramatic: { react_funny: .5, flee: .35 } },
  drift: { chill: { react_friendly: .2 }, curious: { film_player: .65 }, annoyed: { react_annoyed: .65 }, dramatic: { react_funny: .6, flee: .2 } },
  emote: { chill: { react_friendly: .8 }, curious: { react_friendly: .85 }, annoyed: { react_friendly: .4 }, dramatic: { react_friendly: .5, react_funny: .4 } },
  pursuit: { chill: { film_player: .4, flee: .25 }, curious: { film_player: .85 }, annoyed: { react_annoyed: .4, flee: .4 }, dramatic: { flee: .85 } },
};
/** Some jobs change the odds, whatever the character. */
const ROLE: Partial<Record<NPCRole, Partial<Record<WorldEventType, Odds>>>> = {
  moto_rider: { honk: { react_friendly: .75, react_annoyed: .1 }, drift: { react_funny: .85 }, speeding: { react_funny: .3, react_annoyed: .3 } },
  commuter: { bump: { film_player: .45, react_annoyed: .35 } },
  street_vendor: { near_miss: { react_funny: .55, react_annoyed: .4 }, bump: { react_funny: .5, react_annoyed: .45 }, emote: { react_friendly: .95 }, honk: { react_friendly: .5, react_annoyed: .25 } },
  tourist: { honk: { film_player: .45, react_friendly: .3 }, speeding: { film_player: .8 }, drift: { film_player: .9 }, bump: { film_player: .6, flee: .3 }, emote: { react_friendly: .95 } },
  traffic_police: { honk: {}, speeding: {}, near_miss: {}, bump: {}, drift: {}, emote: { react_friendly: .8 }, pursuit: {} },
};
export const LINES: Partial<Record<NPCState, Partial<Record<WorldEventType, string[]>> & { any: string[] }>> = {
  react_friendly: { any: ['Muraho!', 'Hello!', 'Amakuru?'], honk: ['Muraho!', 'Yes, I see you!', 'Hello!'] },
  react_funny: { any: ['Haha!', 'Eh eh eh!', 'My heart!'], honk: ['Haha, I heard you!', 'My ears!', 'Is it a wedding?'], bump: ['Eh! My heart!', 'It wasn’t me!'], drift: ['Haha! Again!', 'Is this the circuit?'], speeding: ['Is the food burning?', 'Eh eh eh!'] },
  react_annoyed: { any: ['Buhoro!', 'Eh!', 'Slow down!'], honk: ['Enough with the horn!', 'Eh! I’m walking!', 'Patience!'], bump: ['Look where you’re going!', 'Eh! Careful!'], near_miss: ['Watch it!', 'That was close!'] },
  film_player: { any: ['I’m filming this', 'Look at this one', 'Wait, my phone'], pursuit: ['Did you see that?', 'I’m filming this'] },
  flee: { any: ['Eh!', 'Move!', 'Watch out!'], pursuit: ['Police! Move!', 'Off the road!'] },
};
export const STAY: Partial<Record<NPCState, [number, number]>> = { react_friendly: [1.6, 2.6], react_funny: [1.8, 2.8], react_annoyed: [1.8, 3], film_player: [4, 6.5], flee: [1.1, 1.6] };
export interface Reaction { state: NPCState; wait: number; stay: number; line: string }
/** Decides what one person does about one event. `ring` 0 is close by; further away nobody spends any thought on it. */
export function react(m: NPCMind, e: WorldEvent, dist: number, tier: StreetTier, ring: number, rnd: Rng): Reaction | null {
  if (ring > 0 || dist > e.radius || e.t < m.coolUntil) return null;
  const o: Odds = { ...(ROLE[m.role]?.[e.type] || TABLE[e.type][m.trait]) }, near = 1 - dist / e.radius * .55, loud = .75 + e.intensity * .5;
  if (e.type === 'honk' && e.streak > 2) { o.react_annoyed = (o.react_annoyed || 0) + .12 * (e.streak - 2); o.react_friendly = 0; }
  if (m.role !== 'traffic_police') if (tier === 'wild' || tier === 'noticed') { o.film_player = (o.film_player || 0) + (tier === 'wild' ? .3 : .12); if (o.react_friendly) o.react_friendly *= tier === 'wild' ? .2 : .6; }
  if (tier === 'friend' && e.type !== 'bump' && e.type !== 'near_miss') { o.react_friendly = (o.react_friendly || 0) + .35; if (o.react_annoyed) o.react_annoyed *= .4; }
  let r = rnd() / (near * loud), st: NPCState | null = null;
  for (const k in o) { const w = o[k as NPCState]!; if (r < w) { st = k as NPCState; break; } r -= w; }
  if (!st) { m.coolUntil = e.t + 1; return null; }
  const s = STAY[st]!, L = LINES[st]!, l = L[e.type] || L.any, stay = s[0] + rnd() * (s[1] - s[0]), wait = st === 'flee' ? rnd() * .15 : .12 + rnd() * .5 + dist * .012;
  m.state = st; m.coolUntil = e.t + wait + stay + 3 + rnd() * 5;
  return { state: st, wait, stay, line: rnd() < .62 ? l[Math.min(l.length - 1, rnd() * l.length | 0)] : '' };
}
/** 0 = everything, 1 = only movement, 2 = moved at half the rate and drawn as one far crowd. */
export const simRing = (d: number) => d < 45 ? 0 : d < 115 ? 1 : 2;
