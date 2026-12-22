/** Turns the state of a match into two bodies in contact: which pose, how far through a move, who holds what, where the weight is. */
import * as THREE from 'three';
import { along, compose, fighters, HERE, keysOf, mix, PATHS, points, poseOf, holdsOf, type Body, type Place } from '../body/poses.ts';
import { FIGHT } from '../body/stand.ts';
import { Skin, type Look } from '../body/skin.ts';
import { N, P, Pair, type Hold, type Pt, type V3 } from '../body/solver.ts';
import type { Match, Who } from '../sim/match.ts';
const ROUNDS = 12, AFTER = 5, SPEED = 7.5;
const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];
/** The one on top leans with the balance point, and the one underneath gives a little. */
function lean(b: Body, x: number, z: number, k: number, top: boolean, share = 0.22): Body { const s = (top ? 1 : share) * k; return { ...b, pelvis: add(b.pelvis, x * 0.05 * s, 0, -z * 0.06 * s), up: add(b.up, x * 0.22 * s, 0, -z * 0.28 * s), cUp: add(b.cUp, x * 0.42 * s, top ? -Math.max(0, z) * 0.25 * s : 0, -z * 0.5 * s), hUp: add(b.hUp, x * 0.2 * s, 0, -z * 0.2 * s) }; }
export class Actors {
  pair = new Pair(); skins: [Skin, Skin]; place: Place = { ...HERE }; private cur: [Body, Body]; private keys: [Body, Body][] | null = null; private keyId = ''; private g = new Float64Array(N * 6); private old = new Float64Array(N * 6); private flips = 0; private turns = 0; private sprawl = 0; private slow = 0; shown = 0; private breath = 0; soft: Hold[] = [];
  constructor(looks: [Look, Look]) { this.skins = [new Skin(looks[0], 0), new Skin(looks[1], 1)]; this.cur = fighters(poseOf('closed'), this.place, 1); this.snap(); }
  /** Jump to the current pose with no motion. */
  snap(): void { points(this.cur[0], this.g, 0); points(this.cur[1], this.g, 1); this.pair.p.set(this.g); this.pair.holds = []; for (let i = 0; i < 5; i++) this.pair.relax(this.g, 0.06, 30); }
  reset(m: Match): void { this.place = { ...HERE }; this.keys = null; this.keyId = ''; this.flips = m.flips; this.turns = m.turns; this.sprawl = 0; m.moved = null; this.cur = this.pose(m); this.shown = 0; this.snap(); }
  /** On the feet both lean alike: the one driven back stands taller, whichever seat they are in. */
  private across(b: Body, x: number, z: number): Body { const o = lean({ ...b, up: [-b.up[0], b.up[1], -b.up[2]], cUp: [-b.cUp[0], b.cUp[1], -b.cUp[2]], hUp: [-b.hUp[0], b.hUp[1], -b.hUp[2]], pelvis: [-b.pelvis[0], b.pelvis[1], -b.pelvis[2]] }, -x, -z, 1, true); const r = (v: V3): V3 => [-v[0], v[1], -v[2]]; return { ...o, up: r(o.up), cUp: r(o.cUp), hUp: r(o.hUp), pelvis: r(o.pelvis) }; }
  private pose(m: Match): [Body, Body] { const q = poseOf(m.pos), [x, z] = m.bal, feet = m.pos === 'feet', b: [Body, Body] = [lean(q.bodies[0], x, z, 1, true), feet ? this.across(q.bodies[1], x, z) : lean(q.bodies[1], x, z, 1, false, m.pos === 'back' ? 0.8 : 0.22)]; if (feet || m.pos === 'back') return fighters({ ...q, bodies: b }, this.place, m.top);
    for (const k of [0, 1]) if (m.posts[k] > 0) { const s = k ? 1 : -1, h = { to: [s * 0.52 + b[0].pelvis[0] * 0.5, 0.075, b[0].pelvis[2] - 0.34] as V3, hint: [s * 0.8, 0.7, b[0].pelvis[2] + 0.1] as V3, end: [s * 0.5, -0.25, -0.8] as V3 }; if (k) b[0] = { ...b[0], armR: h }; else b[0] = { ...b[0], armL: h }; }
    return fighters({ ...q, bodies: b }, this.place, m.top); }
  /** Where a point of the balance wheel lies on the mat, as a direction. */
  dir(x: number, z: number): [number, number] { const s = this.place.mirror ? -1 : 1, c = Math.cos(this.place.yaw), n = Math.sin(this.place.yaw), a = x * s, b = -z; return [a * c + b * n, -a * n + b * c]; }
  /** The other way round: a direction on the mat, as balance-wheel numbers. */
  undir(x: number, z: number): [number, number] { const s = this.place.mirror ? -1 : 1, c = Math.cos(this.place.yaw), n = Math.sin(this.place.yaw); return [(x * c - z * n) * s, -(x * n + z * c)]; }
  /** Which side of the wheel a fighter's own left (0) or right (1) hand works on. */
  handSide(m: { top: Who; pos: string }, w: Who, hand: 0 | 1): 0 | 1 { const top = m.top === w && m.pos !== 'back', k = top ? hand : 1 - hand; return (this.place.mirror ? 1 - k : k) as 0 | 1; }
  update(m: Match, dt: number): void {
    if ((m.flips - this.flips) % 2) this.place = { ...this.place, mirror: !this.place.mirror }; this.flips = m.flips; if ((m.turns - this.turns) % 2) this.place = compose(this.place, { x: 0, z: 0, yaw: Math.PI, mirror: false }); this.turns = m.turns;
    if (m.moved) { const q = m.moved; if (q.path) this.place = compose(this.place, PATHS[q.path].land); else if (q.swap && m.pos === 'closed') this.place = compose(this.place, { x: 0.35, z: -0.4, yaw: -Math.PI / 2, mirror: false }); else if (q.swap || m.pos === 'closed') this.place = { ...HERE }; this.slow = q.path ? 0.25 : 0.9; m.moved = null; this.keys = null; this.keyId = ''; }
    const a = m.att; let want: [Body, Body], rate = 9; this.slow = Math.max(0, this.slow - dt);
    if (a) { const id = a.move.id + a.by + a.chained; if (this.keyId !== id) { this.keyId = id; this.keys = keysOf(PATHS[a.move.path], this.place, m.top); if (!a.chained) this.shown = 0; } const p = a.wind > 0 ? 0.1 * (1 - a.wind / a.move.wind) : Math.max(0.1, Math.min(a.move.tap ? 1 : 0.94, a.move.tap ? 0.25 + a.p * 0.95 : a.p)); this.shown += (p - this.shown) * (1 - Math.exp(-dt * 8)); want = along(this.keys!, this.shown); const [x, z] = this.dir(m.bal[0], m.bal[1]), T = m.top, f = 0.35 * (1 - this.shown); want[T] = { ...want[T], cUp: add(want[T].cUp, x * f, 0, z * f) }; const post = m.posts[0] > 0 || m.posts[1] > 0; this.sprawl += ((post && m.pos === 'feet' ? 0.85 : 0) - this.sprawl) * (1 - Math.exp(-dt * 7)); if (this.sprawl > 0.02) { const s = fighters(poseOf('sprawl'), this.place, m.top), e = this.sprawl * (1 - this.shown * 0.5); want = [mix(want[0], s[0], e), mix(want[1], s[1], e)]; } if (post && m.pos === 'back') { const w = 1 - T, q = poseOf('back'), s = fighters({ ...q, bodies: [q.bodies[0], { ...q.bodies[1], ...FIGHT }] }, this.place, m.top)[w]; want[w] = { ...want[w], armL: s.armL, armR: s.armR }; } else if (post && m.pos !== 'feet') { const q = this.pose(m)[T]; for (const s of ['armL', 'armR'] as const) if (q[s].to[1] < 0.09) want[T] = { ...want[T], [s]: q[s] }; } rate = 11; }
    else { this.keyId = ''; this.sprawl = 0; this.shown *= Math.exp(-dt * 5); want = this.pose(m); if (this.slow > 0) rate = 4.5; }
    const e = 1 - Math.exp(-dt * rate); this.breath += dt * (1.4 + 2.2 * (2 - m.f[0].energy - m.f[1].energy)); for (const w of [0, 1] as Who[]) { this.cur[w] = mix(this.cur[w], want[w], e); points(this.cur[w], this.g, w); const i = (w * N + P.chest) * 3, b = Math.sin(this.breath + w * 2) * 0.006 * (1.4 - m.f[w].energy); this.g[i + 1] += b; }
    // what the hands are holding
    const H: Hold[] = [], mir = this.place.mirror; if (a && this.shown > 0.55 && a.move.tap) H.push(...holdsOf(poseOf(PATHS[a.move.path].to), m.top, mir)); else for (const k of [0, 1]) { const w = m.links[k]; if (w < 0) continue; const side = (who: Who): 'L' | 'R' => ((m.top === who && m.pos !== 'back') === (k === 0) ? !mir : mir) ? 'L' : 'R', me = side(w as Who), it = side((1 - w) as Who); H.push({ by: ('ha' + me) as Pt, who: w as Who, a: ('el' + it) as Pt, b: ('wr' + it) as Pt, t: 0.82, gap: 0.062, k: 0.3 }); }
    this.pair.holds = H; const n = dt > 0.024 ? 2 : 1; const p = this.pair.p, o = this.old; o.set(p); for (let i = 0; i < n; i++) this.pair.relax(this.g, 0.16, ROUNDS);
    // a limb that pops round another one is slowed to a human speed, then the joints are pulled straight again
    const top = SPEED * Math.max(dt, 0.004); let cut = false; for (let i = 0; i < p.length; i += 3) { const d = Math.hypot(p[i] - o[i], p[i + 1] - o[i + 1], p[i + 2] - o[i + 2]); if (d > top) { const k = top / d; cut = true; for (let q = i; q < i + 3; q++) p[q] = o[q] + (p[q] - o[q]) * k; } } if (cut) this.pair.relax(null, 0, AFTER); this.skins.forEach((s) => s.update(this.pair.p, H, 1 - Math.exp(-dt * 12)));
  }
  middle(out: THREE.Vector3): THREE.Vector3 { const p = this.pair.p; out.set(0, 0, 0); for (const w of [0, 1]) for (const k of [P.waist, P.neck]) { const i = (w * N + k) * 3; out.x += p[i] / 4; out.y += p[i + 1] / 4; out.z += p[i + 2] / 4; } return out; }
}
