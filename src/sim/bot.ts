/**
 * Opponents. A bot is given only what it could feel through contact or see: the balance point, the grips, hands on the mat and an attack
 * that has already begun, all late by its reaction time and a little blurred. It never sees inputs or the other fighter's energy as a number.
 */
import { bestSide, facing, movesFor, role, still, suits, type Input, Match, type Move, type Scene, type Who } from './match.ts';
export interface Skill { name: string; belt: string; react: number; blur: number; think: number; nerve: number; answer: number; chain: number; plan: number; time: number; /** Seconds of hesitation between their own attacks. */ gap: number; /** How firmly they steer the weight, 0 to 1. */ steer: number }
export const LEVELS: Skill[] = [
  { name: 'First week', belt: 'White', react: 0.85, blur: 0.6, think: 2.6, nerve: -0.2, answer: 0.08, chain: 0.02, plan: 0.05, time: 0.03, gap: 11, steer: 0.45 },
  { name: 'Regular', belt: 'Blue', react: 0.47, blur: 0.3, think: 1.0, nerve: -0.04, answer: 0.5, chain: 0.25, plan: 0.35, time: 0.2, gap: 2.5, steer: 0.88 },
  { name: 'Competitor', belt: 'Purple', react: 0.36, blur: 0.2, think: 0.7, nerve: 0.02, answer: 0.72, chain: 0.5, plan: 0.6, time: 0.42, gap: 0.8, steer: 0.97 },
  { name: 'Coach', belt: 'Brown', react: 0.28, blur: 0.12, think: 0.48, nerve: 0.05, answer: 0.88, chain: 0.75, plan: 0.82, time: 0.65, gap: 0, steer: 1 },
  { name: 'Champion', belt: 'Black', react: 0.22, blur: 0.06, think: 0.34, nerve: 0.07, answer: 0.97, chain: 0.95, plan: 1, time: 0.85, gap: 0, steer: 1 },
];
export interface Style { name: string; note: string; taste: Record<string, number>; push: number; safe: number }
export const STYLES: Style[] = [
  { name: 'Steady', note: 'No favourite. Takes what is open.', taste: {}, push: 1, safe: 1 },
  { name: 'Pressure passer', note: 'Heavy on top, always moving past the legs.', taste: { double: 0.12, open: 0.12, stand: 0.1, pass: 0.14, step: 0.08 }, push: 1.1, safe: 1.1 },
  { name: 'Guard player', note: 'Happy underneath. Sweeps come in pairs.', taste: { pull: 0.2, halfBack: 0.08, hipbump: 0.12, roll: 0.12, recover: 0.08, bridge: 0.05 }, push: 1, safe: 0.9 },
  { name: 'Submission hunter', note: 'Gives up position to chase an arm or a neck.', taste: { kimura: 0.14, guillotine: 0.12, armbar: 0.14, americana: 0.1, americanaSide: 0.1, choke: 0.12, armbarBack: 0.1, mountBack: 0.08, sideBack: 0.08 }, push: 0.95, safe: 0.7 },
];
interface Snap extends Scene { t: number; late: boolean; flips: number; surge: boolean; push: [number, number]; spent: boolean }
export class Bot {
  me: Who; skill: Skill; style: Style; private seed: number; private log: Snap[] = []; private next = 0; private goal: [number, number] = [0, 0]; private plan: Move | null = null; private react: { id: string; ok: boolean } | null = null; private off = [0, 0]; private hand = 0.5; private seen = ''; private went = -99; private push = [0, 0]; private tried: Record<string, number> = {};
  /** For tuning only: pick plans evenly so every move gets measured. */ even = false;
  constructor(me: Who, skill: Skill, style: Style = STYLES[0], seed = 1) { this.me = me; this.skill = skill; this.style = style; this.seed = (seed * 2654435761) >>> 0 || 1; }
  private r(): number { let x = this.seed; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.seed = x >>> 0; return this.seed / 4294967296; }
  private worth(s: Scene, m: Move, by: Who): number { return suits(s, m, by, bestSide(s, m, by)) + (by === this.me ? this.style.taste[m.id] ?? 0 : 0); }
  act(g: Match): Input {
    const out = still(), k = this.skill, me = this.me, o = (1 - me) as Who; this.log.push({ t: g.t, pos: g.pos, top: g.top, bal: [...g.bal], links: [...g.links], posts: [...g.posts], att: g.att && { ...g.att }, late: g.f[o].late > 0, flips: g.flips, surge: g.f[o].surge > 0, push: [...g.f[o].want], spent: g.f[o].rest > 0.1 && g.f[o].surge <= 0 }); while (this.log.length > 1 && this.log[1].t <= g.t - k.react) this.log.shift();
    let s = this.log[0]; if (s.pos !== g.pos || s.top !== g.top || g.settle > 0) return out; const turned = (g.flips - s.flips) % 2 !== 0; if (turned) return out; const back = s.pos === 'feet' && s.top !== me && !s.att; if (back) s = { ...facing(s, me), push: [-s.push[0], -s.push[1]] }; const mine = g.f[me].energy, opts = g.options(me), key = s.pos + (s.pos === 'feet' ? '' : s.top); if (key !== this.seen) { this.seen = key; this.plan = null; this.next = g.t; }
    if (g.t >= this.next) { this.next = g.t + k.think * (0.7 + 0.6 * this.r()); this.off = [(this.r() - 0.5) * 2 * k.blur, (this.r() - 0.5) * 2 * k.blur]; for (const i of [0, 1]) this.push[i] = this.push[i] * 0.3 + (s.push[i] + (this.r() - 0.5) * 3 * k.blur) * 0.7; this.consider(s, mine); }
    const at: [number, number] = [s.bal[0] + this.off[0], s.bal[1] + this.off[1]], v: Scene = { ...s, bal: at }, a = s.att; let aim = this.goal;
    if (a && g.att && a.by === o) { // under attack: move the balance away from where they need it, deal with the arm, push at the right moment
      const id = a.move.id + a.chained; if (this.react?.id !== id) this.react = { id, ok: this.r() < k.answer }; const m = a.move, z = m.zone;
      if (this.react.ok) { const d = [at[0] - z[0], at[1] - z[1]], l = Math.hypot(d[0], d[1]) || 1; aim = [at[0] + d[0] / l, at[1] + d[1] / l]; if (g.top === me && m.key === 1 && m.id === 'hipbump' && k.plan > 0.5) aim = [-0.7, 0.35]; const side = z[0] >= 0 ? 1 : 0; if (s.links[side] === o) out.hands[side] = this.r() < 0.12; else if (m.post < 0 && a.p > 0.24 && s.posts[side] <= 0 && s.links[side] !== me) out.hands[side] = this.r() < 0.1; else if (m.post < 0 && a.p > 0.24 && s.posts[0] <= 0 && s.posts[1] <= 0) out.hands[1 - side] = this.r() < 0.1; if (z[0] === 0 && s.links[1 - side] === o) out.hands[1 - side] = this.r() < 0.08; } else aim = [this.off[0] * 2, this.off[1] * 2];
      if ((s.surge && this.r() < k.time * 0.2) || (a.p > 0.62 && this.r() < 0.02 + k.time * 0.06)) out.effort = mine > 0.12;
    } else if (g.att && g.att.by === me) { const m = g.att.move; aim = [m.zone[0] * 1.1, m.zone[1] * 1.1]; const now = this.worth(v, m, me); if (g.att.wind <= 0) { const gift = s.posts[1] > 0 || ((s.pos === 'feet' || s.pos === 'back') && s.posts[0] > 0); if ((now < 0.12 || gift) && opts.length && this.r() < k.chain * (gift ? 0.3 : 0.12)) { const b = opts.map((q) => [this.worth(v, q, me), q] as const).sort((x, y) => y[0] - x[0])[0]; if (b[0] > now + (gift ? 0 : 0.12)) out.move = b[1].key; } if (now > -0.12 && this.r() < 0.015 + k.time * 0.05 && mine > 0.2) out.effort = true; } const side = m.zone[0] >= 0 ? 1 : 0; if (m.mine > 0 && s.links[side] !== me) out.hands[side] = this.r() < 0.06; }
    else { this.react = null; if (s.late && opts.length && mine > 0.2 && this.r() < 0.03 + 0.2 * k.plan * k.plan) { const b = opts.map((q) => [this.worth(v, q, me), q] as const).sort((x, y) => y[0] - x[0])[0]; if (b[0] > -0.16) this.plan = b[1]; } const m = this.plan; if (m && opts.includes(m)) { const side = bestSide(v, m, me), h = m.zone[0] === 0 ? (this.hand > 0.5 ? 1 : 0) : m.zone[0] * side > 0 ? 1 : 0; aim = [m.zone[0] * side, m.zone[1]]; if (s.links[h] !== me && m.mine > 0.1) out.hands[h] = this.r() < 0.03 + 0.05 * k.plan; const w = this.worth(v, m, me) + (s.late ? 0.3 : 0) + (s.spent ? 0.1 * k.plan : 0); if (w > k.nerve - 0.3 && w < k.nerve + 0.1 && mine > 0.45 && this.r() < k.time * 0.03) out.effort = true; if (w > k.nerve && mine > 0.22 + 0.15 * k.plan && g.t - this.went > k.gap && this.r() < 0.04 + 0.1 * k.plan) { this.went = g.t; out.move = m.key; this.tried[m.id] = (this.tried[m.id] ?? 0) + 1; } } else for (const h of [0, 1]) if (s.links[h] === o && this.r() < 0.02 * (0.4 + k.plan)) out.hands[h] = true; }
    const dx = aim[0] - at[0], dz = aim[1] - at[1], l = Math.hypot(dx, dz); if (l > 0.06) { const p = Math.min(1, l * 2.6) * this.style.push * k.steer / l; out.x = dx * p; out.z = dz * p; } if (back) { out.x *= -1; out.z *= -1; out.hands.reverse(); } return out;
  }
  /** Choose between resting somewhere safe and setting up an attack: what do I gain there, and what do I give away? */
  private consider(s: Scene, energy: number): void {
    this.hand = this.r(); const me = this.me, o = (1 - me) as Who, k = this.skill, mine = movesFor(s.pos, role(s, me)), theirs = movesFor(s.pos, role(s, o)); let best = -9;
    if (energy < 0.3 && this.r() < k.plan) { this.plan = null; this.goal = [0, 0]; for (const z of [-0.4, 0, 0.4]) for (const x of [-0.4, 0, 0.4]) { const v = -Math.max(...theirs.map((m) => this.worth({ ...s, bal: [x, z] }, m, o))); if (v > best) { best = v; this.goal = [x, z]; } } return; }
    this.plan = null; for (const id in this.tried) this.tried[id] *= 0.93; for (const m of mine) for (const side of m.either ? [1, -1] : [1]) { const bal: [number, number] = [m.zone[0] * side, m.zone[1]], v: Scene = { ...s, bal }, give = Math.max(...theirs.map((q) => this.worth(v, q, o))), far = Math.hypot(bal[0] - s.bal[0], bal[1] - s.bal[1]), w = this.worth(v, m, me) - 0.45 * k.plan * this.style.safe * Math.max(0, give) - 0.22 * k.plan * far + 0.3 * k.plan * (far > 0.05 ? ((bal[0] - s.bal[0]) * this.push[0] + (bal[1] - s.bal[1]) * this.push[1]) / far : 0) + (this.r() - 0.5) * (0.4 + 0.45 * (1 - k.plan)) - (this.tried[m.id] ?? 0) * (0.06 + 0.12 * k.plan) + (this.even ? this.r() * 3 : 0); if (w > best) { best = w; this.plan = m; } }
  }
}
export function duel(a: Bot, b: Bot, top: Who = 1, length = 180): Match { const g = new Match(top, length).begun(top); for (let i = 0; i < 60 * 260 && !g.over; i++) g.step([a.act(g), b.act(g)]); return g; }
