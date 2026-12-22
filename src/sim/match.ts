/**
 * The contest. Both fighters fight over one balance point: where the weight of the one on top sits. Every attack is strong
 * when that point, the grips and the energy suit it, and is pushed back when they do not. Nothing is rolled: the same
 * inputs always give the same match. No drawing here. Fixed steps of 1/60 s.
 *
 * Frame: x is across (+1 is the left hand of the one underneath), z is along (+1 towards the head of the one underneath, -1 towards the legs).
 */
export const DT = 1 / 60;
export type Who = 0 | 1; export type Pos = 'closed' | 'half' | 'side' | 'mount';
export interface Input { x: number; z: number; hands: [boolean, boolean]; move: number; effort: boolean }
export const still = (): Input => ({ x: 0, z: 0, hands: [false, false], move: 0, effort: false });
export interface Move {
  id: string; name: string; from: Pos; by: 'top' | 'bottom'; key: number; path: string; tap?: true; to?: Pos; swap?: boolean;
  /** Where the balance point should be for this to be strong. */
  zone: [number, number]; base: number; wind: number; pace: number; cost: number;
  /** What the attacker's and defender's hold on the near arm, and a hand on the mat, are worth. */
  mine: number; theirs: number; post: number; either?: true;
  points?: [number, string]; fail?: { to: Pos; swap: boolean }; tip: string; answer: string;
}
export const MOVES: Move[] = [
  { id: 'hipbump', name: 'Hip bump sweep', from: 'closed', by: 'bottom', key: 1, path: 'hipbump', to: 'mount', swap: true, zone: [0.5, -0.65], base: 0.2, wind: 0.38, pace: 0.62, cost: 0.1, mine: 0.3, theirs: 0, post: -0.7, either: true, points: [2, 'Sweep'], tip: 'Strong when they sit back and you hold the arm on that side.', answer: 'Put a hand on the mat, or drive your weight forward.' },
  { id: 'kimura', name: 'Kimura', from: 'closed', by: 'bottom', key: 2, path: 'kimura', tap: true, zone: [0.5, 0.2], base: -0.12, wind: 0.4, pace: 0.56, cost: 0.09, mine: 0.2, theirs: -0.2, post: 0.55, either: true, tip: 'Take the arm they put on the mat.', answer: 'Free that arm and shift your weight away from it.' },
  { id: 'guillotine', name: 'Guillotine', from: 'closed', by: 'bottom', key: 3, path: 'guillotine', tap: true, zone: [0, 0.95], base: 0.194, wind: 0.36, pace: 0.56, cost: 0.12, mine: 0.05, theirs: -0.2, post: 0, fail: { to: 'half', swap: false }, tip: 'Strong when they drive forward with the head low.', answer: 'Straighten up: pull your weight back.' },
  { id: 'open', name: 'Open the guard', from: 'closed', by: 'top', key: 1, path: 'open', to: 'half', zone: [0, -0.6], base: -0.070, wind: 0.5, pace: 0.42, cost: 0.08, mine: 0.12, theirs: -0.2, post: 0, tip: 'Sit back with a straight posture and both arms free.', answer: 'Hold the wrists and pull them down onto you.' },
  { id: 'stand', name: 'Quick pass', from: 'closed', by: 'top', key: 2, path: 'stand', to: 'side', zone: [-0.6, -0.35], base: 0.08, wind: 0.55, pace: 0.36, cost: 0.13, mine: 0.25, theirs: -0.3, post: 0, either: true, points: [3, 'Guard pass'], tip: 'Skips half guard. Needs an arm pinned and your weight off to one side.', answer: 'Hold the wrists and drag them back to the middle.' },
  { id: 'pass', name: 'Knee slide pass', from: 'half', by: 'top', key: 1, path: 'pass', to: 'side', zone: [0.6, 0.35], base: 0.020, wind: 0.42, pace: 0.44, cost: 0.08, mine: 0.22, theirs: -0.22, post: 0, points: [3, 'Guard pass'], tip: 'Weight up and across, near arm pinned.', answer: 'Push them back towards the caught leg.' },
  { id: 'recover', name: 'Recover guard', from: 'half', by: 'bottom', key: 1, path: 'recover', to: 'closed', zone: [0, -0.75], base: 0.1, wind: 0.36, pace: 0.5, cost: 0.07, mine: 0.16, theirs: -0.2, post: 0, tip: 'Strong when their weight is down by your legs.', answer: 'Get your chest up over theirs.' },
  { id: 'roll', name: 'Half guard sweep', from: 'half', by: 'bottom', key: 2, path: 'roll', to: 'half', swap: true, zone: [0.75, 0.6], base: 0.36, wind: 0.4, pace: 0.52, cost: 0.11, mine: 0.3, theirs: -0.1, post: -0.65, points: [2, 'Sweep'], tip: 'Strong when they overreach up and across and you hold that arm.', answer: 'Post that hand, or pull back over the caught leg.' },
  { id: 'step', name: 'Step over to mount', from: 'side', by: 'top', key: 1, path: 'step', to: 'mount', zone: [-0.2, -0.7], base: -0.124, wind: 0.42, pace: 0.48, cost: 0.08, mine: 0.16, theirs: -0.16, post: 0, points: [4, 'Mount'], tip: 'Slide your weight down over the hips first.', answer: 'Drag their weight up towards your head.' },
  { id: 'americanaSide', name: 'Americana', from: 'side', by: 'top', key: 2, path: 'americanaSide', tap: true, zone: [-0.6, 0.5], base: -0.168, wind: 0.42, pace: 0.56, cost: 0.1, mine: 0.42, theirs: -0.25, post: 0, tip: 'Pin the far arm, weight across and up.', answer: 'Free the arm and push them down towards your legs.' },
  { id: 'shrimp', name: 'Hip escape', from: 'side', by: 'bottom', key: 1, path: 'shrimp', to: 'half', zone: [0.3, 0.7], base: -0.039, wind: 0.36, pace: 0.5, cost: 0.08, mine: 0.16, theirs: -0.18, post: 0, tip: 'Strong when their weight is up by your head.', answer: 'Drop your weight onto the hips.' },
  { id: 'bridgeSide', name: 'Bridge and turn over', from: 'side', by: 'bottom', key: 2, path: 'bridgeSide', to: 'side', swap: true, zone: [-0.8, 0], base: 0.236, wind: 0.36, pace: 0.55, cost: 0.13, mine: 0.3, theirs: 0, post: -0.6, tip: 'Strong when they reach too far across you.', answer: 'Post the far hand and sit back.' },
  { id: 'armbar', name: 'Armbar', from: 'mount', by: 'top', key: 1, path: 'armbar', tap: true, zone: [0.6, -0.3], base: -0.189, wind: 0.45, pace: 0.56, cost: 0.11, mine: 0.4, theirs: 0.1, post: 0, either: true, fail: { to: 'closed', swap: true }, tip: 'Upright, to the side of an arm you hold. Lose it and you end up underneath.', answer: 'Pull the arm out and drag their weight forward.' },
  { id: 'americana', name: 'Americana', from: 'mount', by: 'top', key: 2, path: 'americana', tap: true, zone: [0.35, 0.65], base: -0.203, wind: 0.42, pace: 0.56, cost: 0.1, mine: 0.42, theirs: -0.25, post: 0, either: true, tip: 'Pin an arm to the mat with your weight forward.', answer: 'Free the arm and push them back to your hips.' },
  { id: 'bridge', name: 'Bridge and roll', from: 'mount', by: 'bottom', key: 1, path: 'bridge', to: 'closed', swap: true, zone: [0.55, 0.6], base: 0.2, wind: 0.36, pace: 0.55, cost: 0.12, mine: 0.36, theirs: 0, post: -0.65, either: true, tip: 'Trap an arm, then roll to that side when they lean forward.', answer: 'Post on that side, or sit back.' },
  { id: 'elbow', name: 'Elbow escape', from: 'mount', by: 'bottom', key: 2, path: 'elbow', to: 'half', zone: [0, -0.7], base: -0.05, wind: 0.38, pace: 0.48, cost: 0.08, mine: 0.14, theirs: -0.16, post: 0, tip: 'Strong when they sit back on your hips.', answer: 'Bring your weight forward again.' },
];
/** What an attack can turn into when the defence answers it. */
export const CHAINS: Record<string, string[]> = { hipbump: ['kimura', 'guillotine'], kimura: ['hipbump', 'guillotine'], guillotine: ['hipbump'], open: ['stand'], stand: ['open'], recover: ['roll'], roll: ['recover'], shrimp: ['bridgeSide'], bridgeSide: ['shrimp'], armbar: ['americana'], americana: ['armbar'], americanaSide: ['step'], step: ['americanaSide'], bridge: ['elbow'], elbow: ['bridge'] };
export const moveOf = (id: string): Move => MOVES.find((m) => m.id === id)!;
export const movesFor = (pos: Pos, by: 'top' | 'bottom'): Move[] => MOVES.filter((m) => m.from === pos && m.by === by);

export interface Attempt { move: Move; by: Who; wind: number; p: number; best: number; chained: number; t: number }
export interface Scene { pos: Pos; top: Who; bal: [number, number]; links: [number, number]; posts: [number, number]; att: Attempt | null }
export type Ev = { t: number; kind: 'start' | 'chain' | 'land' | 'fail' | 'tap' | 'points' | 'adv' | 'grip' | 'strip' | 'post' | 'effort' | 'warn' | 'half' | 'end'; who: Who; what: string; n?: number };
export const role = (s: { top: Who }, w: Who): 'top' | 'bottom' => (s.top === w ? 'top' : 'bottom');
/** Commitment bonus shared by every attack: the one who moves first has the initiative. */
export const EDGE = 0.12;
const cl = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** How well the situation suits a move, before energy and effort. Side 1 works on the +x arm, -1 on the other. */
export function suits(s: Scene, m: Move, by: Who, side: 1 | -1 = 1): number {
  const i = side > 0 ? 1 : 0, fit = 1 - Math.hypot(s.bal[0] - m.zone[0] * side, s.bal[1] - m.zone[1]) / 0.85, a = m.zone[0] === 0 ? [0, 1] : [m.zone[0] * side > 0 ? 1 : 0]; let v = m.base + EDGE + 0.72 * cl(fit, -0.75, 1);
  for (const k of a) v += (s.links[k] === by ? m.mine : s.links[k] === 1 - by ? m.theirs : 0) / (a.length === 2 ? 1.4 : 1) + (s.posts[k] > 0 ? m.post : 0); return v + (i ? 0 : 0);
}
export const bestSide = (s: Scene, m: Move, by: Who): 1 | -1 => (m.either && suits(s, m, by, -1) > suits(s, m, by, 1) ? -1 : 1);
export interface Fighter { energy: number; late: number; busy: [number, number]; want: [number, number]; surge: number; rest: number; idle: number; held: boolean }

export class Match implements Scene {
  pos: Pos = 'closed'; top: Who; bal: [number, number] = [0, 0]; vel: [number, number] = [0, 0]; links: [number, number] = [-1, -1]; posts: [number, number] = [0, 0]; att: Attempt | null = null;
  t = 0; clock: number; half = 1; length: number; f: [Fighter, Fighter]; points: [number, number] = [0, 0]; advs: [number, number] = [0, 0]; warns: [number, number] = [0, 0];
  pend: { who: Who; n: number; what: string; t: number }[] = []; settle = 1.3; over: { who: Who | -1; how: string } | null = null; events: Ev[] = []; flips = 0;
  /** Set when the view must move to a new position: the path taken, or none for a plain reset. */
  moved: { path: string | null; swap: boolean } | null = null;
  constructor(top: Who = 1, length = 90) { this.top = top; this.clock = this.length = length; const n = (): Fighter => ({ energy: 1, late: 0, busy: [0, 0], want: [0, 0], surge: 0, rest: 0, idle: 0, held: false }); this.f = [n(), n()]; }
  private say(kind: Ev['kind'], who: Who, what = '', n?: number): void { this.events.push({ t: this.t, kind, who, what, n }); }
  /** Mirror left and right, so that every attack runs towards +x. */
  private flip(): void { this.bal[0] *= -1; this.vel[0] *= -1; this.links.reverse(); this.posts.reverse(); this.f.forEach((f) => f.busy.reverse()); this.flips++; }
  options(w: Who): Move[] { if (this.over || this.settle > 0 || this.f[w].late > 0) return []; const mine = movesFor(this.pos, role(this, w)), a = this.att; if (!a) return mine; return a.by === w && a.wind <= 0 && a.chained < 2 ? mine.filter((m) => CHAINS[a.move.id]?.includes(m.id)) : []; }
  private begin(w: Who, m: Move): void {
    const f = this.f[w], a = this.att; if (f.energy < 0.06) return; const side = a ? 1 : bestSide(this, m, w); if (side < 0) this.flip();
    f.energy = Math.max(0, f.energy - m.cost * (a ? 0.6 : 1)); f.idle = 0; this.att = { move: m, by: w, wind: m.wind * (a ? 0.4 : 1), p: a ? 0.3 : 0.2, best: 0, chained: a ? a.chained + 1 : 0, t: 0 }; this.say(a ? 'chain' : 'start', w, m.id);
  }
  /** How fast the attack is moving, -1 to 1. This is what both fighters feel. */
  force(): number { const a = this.att; if (!a) return 0; const o = (1 - a.by) as Who, A = this.f[a.by], D = this.f[o]; return cl(suits(this, a.move, a.by) + (A.energy - D.energy) * 0.22 + (A.surge > 0 ? 0.42 : 0) - (D.surge > 0 ? 0.42 : 0) + (D.late > 0 ? 0.3 : 0) + (a.chained ? 0.1 : 0), -1, 1); }
  private place(to: Pos, swap: boolean, path: string | null): void { this.pos = to; if (swap) this.top = (1 - this.top) as Who; this.bal = [0, 0]; this.vel = [0, 0]; this.links = [-1, -1]; this.posts = [0, 0]; this.att = null; this.settle = 0.45; this.moved = { path, swap }; }
  private lose(who: Who): void { for (const q of this.pend) if (q.who === who) { this.advs[who]++; this.say('adv', who, q.what); } this.pend = this.pend.filter((q) => q.who !== who); }
  step(inp: [Input, Input]): void {
    if (this.over) return; this.t += DT; if (this.settle > 0) this.settle -= DT; else this.clock -= DT;
    for (const w of [0, 1] as Who[]) {
      const f = this.f[w], i = inp[w], top = this.top === w, atk = this.att?.by === w; f.late = Math.max(0, f.late - DT); f.surge = Math.max(0, f.surge - DT); f.rest = Math.max(0, f.rest - DT); const l = Math.max(1, Math.hypot(i.x, i.z)); f.want = [i.x / l, i.z / l]; const work = Math.min(1, Math.hypot(i.x, i.z));
      f.energy = cl(f.energy + DT * ((this.att ? (atk ? -0.045 : -0.02) : 0.042) - work * 0.014 - (this.links[0] === w ? 0.006 : 0) - (this.links[1] === w ? 0.006 : 0) - (!top && (this.pos === 'mount' || this.pos === 'side') ? 0.012 : 0)), 0, 1);
      if (i.effort && f.rest <= 0 && f.energy > 0.08 && this.settle <= 0) { f.surge = 0.45; f.rest = 1.15; f.energy -= 0.055; this.say('effort', w); }
      for (const k of [0, 1]) { const was = f.busy[k]; f.busy[k] = Math.max(0, was - DT); if (!i.hands[k] || f.busy[k] > 0 || this.settle > 0) continue; const o = (1 - w) as Who, m = this.att?.move;
        if (this.links[k] === o) { this.links[k] = -1; f.busy[k] = 0.3; this.f[o].busy[k] = 1.1 - 0.4 * this.f[o].energy; f.energy = Math.max(0, f.energy - 0.03); this.say('strip', w, '', k); }
        else if (top && this.att && !atk && m!.post < 0) { if (this.posts[k] <= 0) { this.posts[k] = 1.35; if (this.links[k] === w) this.links[k] = -1; f.busy[k] = 0.5; this.say('post', w, '', k); } }
        else if (this.links[k] < 0 && this.posts[k] <= 0) { this.links[k] = w; f.busy[k] = 0.45; f.energy = Math.max(0, f.energy - 0.015); this.say('grip', w, '', k); } }
      if (!this.att && this.settle <= 0) f.idle += DT; if (f.idle > 24) { f.idle = 6; this.warns[w]++; this.say('warn', w, this.warns[w] > 1 ? 'Penalty: no attack' : 'Referee: attack'); if (this.warns[w] === 2) this.advs[1 - w]++; else if (this.warns[w] > 2) this.points[1 - w] += 2; }
      if (i.move) { const m = this.options(w).find((q) => q.key === i.move); if (m) this.begin(w, m); }
    }
    for (const k of [0, 1]) { this.posts[k] = Math.max(0, this.posts[k] - DT); const h = this.links[k]; if (h >= 0 && this.f[h as Who].energy < 0.03) this.links[k] = -1; }
    // the balance point: the one on top steers it, the one underneath drags it about, more so with grips
    const T = this.f[this.top], B = this.f[1 - this.top], bw = (1 - this.top) as Who, tw = this.top, free = this.settle > 0 ? 0 : 1, lead = (w: Who) => (!this.att ? 1 : this.att.by === w ? 1.08 : 0.85), tp = (4.7 + (T.surge > 0 && !this.att ? 3 : 0)) * (0.55 + 0.45 * T.energy) * (T.late > 0 ? 0.35 : 1) * lead(tw), bp = (4.1 + (this.links[0] === bw ? 0.8 : 0) + (this.links[1] === bw ? 0.8 : 0) - (this.links[0] === tw ? 0.6 : 0) - (this.links[1] === tw ? 0.6 : 0) + (B.surge > 0 && !this.att ? 4 : 0)) * (0.55 + 0.45 * B.energy) * (B.late > 0 ? 0.35 : 1) * lead(bw);
    for (const k of [0, 1]) { this.vel[k] += (T.want[k] * tp + B.want[k] * bp - this.bal[k] * 2.2) * DT * free - this.vel[k] * 3.4 * DT; this.bal[k] += this.vel[k] * DT; } const r = Math.hypot(...this.bal); if (r > 1) { this.bal[0] /= r; this.bal[1] /= r; this.vel[0] *= 0.6; this.vel[1] *= 0.6; }
    const a = this.att; if (a) {
      a.t += DT; if (a.wind > 0) a.wind -= DT; else { a.p += this.force() * a.move.pace * DT * (a.move.tap ? 1 : 1.25) - Math.max(0, a.t - (a.move.tap ? 3.2 : 2.6)) * 0.11 * DT - (this.f[a.by].energy < 0.05 ? 0.12 * DT : 0); a.best = Math.max(a.best, a.p); }
      if (a.p >= 1) { if (a.move.tap) { this.over = { who: a.by, how: a.move.name }; this.say('tap', a.by, a.move.id); return; } this.lose((1 - a.by) as Who); const m = a.move; this.say('land', a.by, m.id); this.place(m.to!, !!m.swap, m.path); this.f[1 - a.by].late = 0.35; if (m.points) this.pend.push({ who: a.by, n: m.points[0], what: m.points[1], t: 0 }); if (m.id === 'hipbump') this.pend.push({ who: a.by, n: 4, what: 'Mount', t: -0.5 }); }
      else if (a.p <= 0) { const m = a.move; if (m.tap && a.best > 0.6) { this.advs[a.by]++; this.say('adv', a.by, 'Near submission'); } this.say('fail', a.by, m.id); this.f[a.by].late = 0.95; this.f[1 - a.by].idle = 0; this.att = null; if (m.fail) { this.lose(a.by); this.place(m.fail.to, m.fail.swap, null); } }
    }
    for (const q of [...this.pend]) if (!this.att || this.att.by === q.who) { q.t += DT; if (q.t >= 3) { this.points[q.who] += q.n; this.say('points', q.who, q.what, q.n); this.pend.splice(this.pend.indexOf(q), 1); } }
    if (this.clock <= 0 && !(this.att && this.clock > -4)) this.whistle();
  }
  private whistle(): void {
    if (this.half === 1) { this.half = 2; this.clock = this.length; const top = (1 - this.start) as Who; this.pend = []; this.place('closed', this.top !== top, null); this.settle = 1.6; this.f.forEach((f) => { f.energy = Math.min(1, f.energy + 0.4); f.late = f.idle = 0; }); this.say('half', top); return; }
    const d = this.points[0] - this.points[1] || this.advs[0] - this.advs[1] || this.warns[1] - this.warns[0]; this.over = { who: d > 0 ? 0 : d < 0 ? 1 : -1, how: this.points[0] !== this.points[1] ? 'points' : d ? 'advantages' : 'draw' }; this.say('end', d >= 0 ? 0 : 1, this.over.how);
  }
  get start(): Who { return this.first; } private first: Who = 0; begun(top: Who): this { this.first = this.top = top; return this; }
}
