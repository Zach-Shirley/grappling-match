/** Authored positions. Body 0 is the one on top, body 1 the one underneath, whose head points to -z. Left and right are the person's own. */
import { more } from './more.ts'; import { stand } from './stand.ts';
import { LEN as L, N, P, type Hold, type Pt, type V3 } from './solver.ts';
export interface Limb { to: V3; hint: V3; end?: V3 }
export interface Body { pelvis: V3; up: V3; front: V3; cUp: V3; cFront: V3; hUp: V3; hFront: V3; armL: Limb; armR: Limb; legL: Limb; legR: Limb }
export interface Pose { id: string; name: string; note: string; bodies: [Body, Body]; holds: Hold[] }
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V3, b: V3) => add(a, b, -1), dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Bend a two-bone limb from root towards a target, with the joint pushed towards a hint point. */
function bend(root: V3, to: V3, hint: V3, a: number, b: number): [V3, V3] { let d = sub(to, root), l = Math.hypot(...d); d = unit(d); l = Math.min(a + b - 0.004, Math.max(Math.abs(a - b) + 0.02, l)); const end = add(root, d, l), x = (a * a - b * b + l * l) / (2 * l), h = sub(hint, root), side = unit(add(h, d, -dot(h, d))); return [add(add(root, d, x), side, Math.sqrt(Math.max(0, a * a - x * x))), end]; }
export function points(b: Body, out: Float64Array, who: number): void {
  const set = (k: Pt, v: V3) => out.set(v, (who * N + P[k]) * 3), u = unit(b.up), f = unit(add(b.front, u, -dot(b.front, u))), l = cross(u, f), U = unit(b.cUp), F = unit(add(b.cFront, U, -dot(b.cFront, U))), S = cross(U, F), H = unit(b.hUp), G = unit(add(b.hFront, H, -dot(b.hFront, H)));
  const hl = add(b.pelvis, l, L.hip), hr = add(b.pelvis, l, -L.hip), waist = add(b.pelvis, u, L.waist), ribs = add(waist, unit(add(u, U)), L.ribs), neck = add(ribs, U, L.neck), sl = add(add(neck, U, -0.03), S, L.sh), sr = add(add(neck, U, -0.03), S, -L.sh), head = add(neck, H, L.head);
  set('hipL', hl); set('hipR', hr); set('waist', waist); set('navel', add(add(b.pelvis, u, 0.05), f, L.front)); set('ribs', ribs); set('chest', add(add(ribs, U, 0.1), F, L.front)); set('neck', neck); set('shL', sl); set('shR', sr); set('head', head); set('face', add(head, G, 0.05));
  for (const [s, root, arm] of [['L', sl, b.armL], ['R', sr, b.armR]] as [string, V3, Limb][]) { const [e, w] = bend(root, arm.to, arm.hint, L.armU, L.armL); set(('el' + s) as Pt, e); set(('wr' + s) as Pt, w); set(('ha' + s) as Pt, add(w, unit(arm.end ?? sub(w, e)), L.hand)); }
  for (const [s, root, leg] of [['L', hl, b.legL], ['R', hr, b.legR]] as [string, V3, Limb][]) { const [k, a] = bend(root, leg.to, leg.hint, L.thigh, L.shin); set(('kn' + s) as Pt, k); set(('an' + s) as Pt, a); set(('to' + s) as Pt, add(a, unit(leg.end ?? [0, 0, 1]), L.foot)); }
}
export function goalOf(q: Pose): Float64Array { const g = new Float64Array(N * 6); points(q.bodies[0], g, 0); points(q.bodies[1], g, 1); return g; }
const flat = { pelvis: [0, 0.105, 0] as V3, up: [0, 0, -1] as V3, front: [0, 1, 0] as V3, cUp: [0, -0.02, -1] as V3, cFront: [0, 1, 0] as V3, hUp: [0, 0.3, -1] as V3, hFront: [0, 1, 0.5] as V3 };
export const POSES: Pose[] = [
  { id: 'closed', name: 'Closed guard', note: 'Legs locked round the waist. The one underneath holds both wrists.', bodies: [
    { pelvis: [0, 0.34, 0.34], up: [0, 1, -0.22], front: [0, -0.2, -1], cUp: [0, 1, -0.42], cFront: [0, -0.4, -1], hUp: [0, 1, -0.35], hFront: [0, -0.35, -1], armL: { to: [-0.17, 0.33, -0.2], hint: [-0.45, 0.4, 0.2], end: [0.2, -0.2, -1] }, armR: { to: [0.17, 0.33, -0.2], hint: [0.45, 0.4, 0.2], end: [-0.2, -0.2, -1] }, legL: { to: [-0.14, 0.05, 0.5], hint: [-0.42, 0, -0.1], end: [0.2, -0.05, 1] }, legR: { to: [0.14, 0.05, 0.5], hint: [0.42, 0, -0.1], end: [-0.2, -0.05, 1] } },
    { ...flat, armL: { to: [0.23, 0.36, -0.14], hint: [0.5, 0.1, -0.3] }, armR: { to: [-0.23, 0.36, -0.14], hint: [-0.5, 0.1, -0.3] }, legL: { to: [0.02, 0.5, 0.58], hint: [0.6, 0.6, 0.1], end: [-0.8, 0.25, 0.35] }, legR: { to: [-0.02, 0.42, 0.6], hint: [-0.6, 0.6, 0.1], end: [0.8, 0.25, 0.35] } }],
    holds: [{ by: 'haL', who: 1, a: 'elR', b: 'wrR', t: 0.85, gap: 0.06 }, { by: 'haR', who: 1, a: 'elL', b: 'wrL', t: 0.85, gap: 0.06 }] },
  { id: 'side', name: 'Side control', note: 'Chest across chest, one arm under the head, one under the far arm.', bodies: [
    { pelvis: [0.58, 0.19, -0.2], up: [-1, 0.25, -0.12], front: [-0.1, -1, 0], cUp: [-1, 0.02, -0.1], cFront: [0, -1, 0], hUp: [-1, 0, -0.15], hFront: [-0.2, -0.8, -0.6], armL: { to: [-0.33, 0.09, -0.36], hint: [-0.3, 0.2, 0.1], end: [0.1, 0, -1] }, armR: { to: [-0.08, 0.06, -0.7], hint: [0.35, 0.1, -0.7], end: [-1, 0, 0.35] }, legL: { to: [0.7, 0.05, 0.24], hint: [0.1, 0, 0.32], end: [1, -0.05, 0.25] }, legR: { to: [1.3, 0.13, -0.46], hint: [0.9, -0.6, -0.4], end: [0.25, -1, -0.05] } },
    { ...flat, hFront: [-0.35, 1, 0.4], armL: { to: [0.36, 0.13, -0.1], hint: [0.5, 0, -0.4], end: [0.4, 0.5, 0.5] }, armR: { to: [0.08, 0.47, -0.24], hint: [-0.4, 0.6, -0.3], end: [1, -0.05, 0.1] }, legL: { to: [0.16, 0.05, 0.5], hint: [0.2, 0.9, 0.35] }, legR: { to: [-0.16, 0.05, 0.5], hint: [-0.2, 0.9, 0.35] } }],
    holds: [{ by: 'haR', who: 1, a: 'neck', b: 'ribs', t: 0.6, gap: 0.14 }, { by: 'haL', who: 1, a: 'hipL', b: 'knL', t: 0.1, gap: 0.12 }] },
  { id: 'mount', name: 'Mount', note: 'Sitting on the belly, knees tight, hands ready to post.', bodies: [
    { pelvis: [0, 0.36, -0.1], up: [0, 1, -0.5], front: [0, -0.5, -1], cUp: [0, 1, -0.9], cFront: [0, -0.9, -1], hUp: [0, 1, -0.8], hFront: [0, -0.9, -1], armL: { to: [-0.34, 0.1, -0.72], hint: [-0.6, 0.45, -0.4], end: [-0.2, -0.3, -1] }, armR: { to: [0.34, 0.1, -0.72], hint: [0.6, 0.45, -0.4], end: [0.2, -0.3, -1] }, legL: { to: [-0.23, 0.05, 0.14], hint: [-0.4, 0, -0.6], end: [0.15, -0.03, 1] }, legR: { to: [0.23, 0.05, 0.14], hint: [0.4, 0, -0.6], end: [-0.15, -0.03, 1] } },
    { ...flat, armL: { to: [0.17, 0.34, -0.12], hint: [0.35, 0, -0.2], end: [-0.2, 0.6, 0.6] }, armR: { to: [-0.17, 0.34, -0.12], hint: [-0.35, 0, -0.2], end: [0.2, 0.6, 0.6] }, legL: { to: [0.15, 0.05, 0.52], hint: [0.2, 0.9, 0.35] }, legR: { to: [-0.15, 0.05, 0.52], hint: [-0.2, 0.9, 0.35] } }],
    holds: [{ by: 'haL', who: 1, a: 'hipR', b: 'knR', t: 0.25, gap: 0.11 }, { by: 'haR', who: 1, a: 'hipL', b: 'knL', t: 0.25, gap: 0.11 }] },
];

/** Where a position sits on the mat, and which way it is turned or mirrored. */
export interface Place { x: number; z: number; yaw: number; mirror: boolean }
const turn = (v: V3, q: Place, move: boolean): V3 => { const x = q.mirror ? -v[0] : v[0], c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [x * c + v[2] * s + (move ? q.x : 0), v[1], -x * s + v[2] * c + (move ? q.z : 0)]; };
export { turn };
const limb = (l: Limb, q: Place): Limb => ({ to: turn(l.to, q, true), hint: turn(l.hint, q, true), end: l.end && turn(l.end, q, false) });
export function placed(b: Body, q: Place): Body { const v = (a: V3) => turn(a, q, false), m = q.mirror; return { pelvis: turn(b.pelvis, q, true), up: v(b.up), front: v(b.front), cUp: v(b.cUp), cFront: v(b.cFront), hUp: v(b.hUp), hFront: v(b.hFront), armL: limb(m ? b.armR : b.armL, q), armR: limb(m ? b.armL : b.armR, q), legL: limb(m ? b.legR : b.legL, q), legR: limb(m ? b.legL : b.legR, q) }; }
const swapLR = (k: Pt): Pt => (k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k) as Pt;
/** Holds of a pose for fighters: `top` says which fighter plays body 0. */
export const holdsOf = (q: Pose, top: 0 | 1, mirror: boolean): Hold[] => q.holds.map((h) => ({ ...h, who: (top ? 1 - h.who : h.who) as 0 | 1, ...(mirror ? { by: swapLR(h.by), a: swapLR(h.a), b: swapLR(h.b) } : {}) }));
/** Both fighters' bodies for a pose at a place. */
export const fighters = (q: Pose, at: Place, top: 0 | 1): [Body, Body] => { const a = placed(q.bodies[0], at), b = placed(q.bodies[1], at); return top ? [b, a] : [a, b]; };
const mv = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], md = (a: V3, b: V3, t: number) => unit(mv(unit(a), unit(b), t)), ml = (a: Limb, b: Limb, t: number): Limb => ({ to: mv(a.to, b.to, t), hint: mv(a.hint, b.hint, t), end: a.end && b.end ? md(a.end, b.end, t) : t < 0.5 ? a.end : b.end });
export const mix = (a: Body, b: Body, t: number): Body => ({ pelvis: mv(a.pelvis, b.pelvis, t), up: md(a.up, b.up, t), front: md(a.front, b.front, t), cUp: md(a.cUp, b.cUp, t), cFront: md(a.cFront, b.cFront, t), hUp: md(a.hUp, b.hUp, t), hFront: md(a.hFront, b.hFront, t), armL: ml(a.armL, b.armL, t), armR: ml(a.armR, b.armR, t), legL: ml(a.legL, b.legL, t), legR: ml(a.legR, b.legR, t) });
/** Smooth path through a list of keyframes, 0 to 1. */
export function along(keys: [Body, Body][], t: number): [Body, Body] { const n = keys.length - 1, x = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(x), f = x - i, e = f * f * (3 - 2 * f) * 0.5 + f * 0.5; return [mix(keys[i][0], keys[i + 1][0], e), mix(keys[i][1], keys[i + 1][1], e)]; }

const G = POSES[0].bodies;
POSES.push(
  { id: 'bump1', name: 'Hip bump: sitting up', note: 'The one underneath sits up on one hand, throws an arm over the shoulder and drives the hips in.', bodies: [
    { ...G[0], pelvis: [0.06, 0.34, 0.42], up: [0.12, 1, 0.12], cUp: [0.26, 1, 0.2], cFront: [0, -0.1, -1], hUp: [0.2, 1, 0.1], hFront: [0.2, -0.2, -1], armL: { to: [-0.14, 0.3, 0.02], hint: [-0.5, 0.4, 0.4], end: [0.3, -0.4, -1] }, armR: { to: [0.34, 0.36, 0.02], hint: [0.6, 0.4, 0.4], end: [0, -0.5, -1] } },
    { pelvis: [-0.01, 0.17, 0.06], up: [0.06, 1, -0.15], front: [0.15, 0.2, 1], cUp: [0.22, 1, 0.12], cFront: [0.45, 0.1, 1], hUp: [0.1, 1, 0.1], hFront: [0.5, 0, 1], armL: { to: [0.42, 0.07, -0.28], hint: [0.5, 0.4, -0.6], end: [0.3, -0.5, -0.8] }, armR: { to: [0.36, 0.76, 0.42], hint: [-0.3, 0.9, 0.3], end: [0.5, -0.7, 0.2] }, legL: { to: [0.3, 0.12, 0.74], hint: [0.62, 0.4, 0.2], end: [-0.3, 0.1, 1] }, legR: { to: [-0.12, 0.34, 0.78], hint: [-0.6, 0.5, 0.2], end: [0.5, 0.1, 1] } }],
    holds: [{ by: 'haR', who: 1, a: 'shR', b: 'elR', t: 0.5, gap: 0.08 }] },
  { id: 'bump2', name: 'Hip bump: going over', note: 'Hips high, the top fighter tips over the trapped arm.', bodies: [
    { pelvis: [0.26, 0.27, 0.46], up: [0.85, 0.62, 0.25], front: [-0.35, 0.25, -1], cUp: [1, 0.3, 0.3], cFront: [-0.3, 0.4, -1], hUp: [1, 0.45, 0.25], hFront: [-0.2, 0.5, -1], armL: { to: [0.3, 0.62, 0.12], hint: [0.6, 0.9, 0.5], end: [-0.4, 0.3, -1] }, armR: { to: [0.5, 0.12, 0.08], hint: [0.9, 0, 0.3], end: [-0.4, -0.2, -1] }, legL: { to: [-0.1, 0.3, 0.86], hint: [-0.2, 0.5, 0.2], end: [-0.5, 0.2, 1] }, legR: { to: [0.0, 0.06, 0.72], hint: [0, 0, 0.1], end: [-0.6, 0, 1] } },
    { pelvis: [0.02, 0.36, 0.2], up: [0.4, 1, 0.1], front: [0.8, -0.35, 0.8], cUp: [0.75, 0.8, 0.25], cFront: [0.6, -0.6, 0.6], hUp: [0.8, 0.8, 0.3], hFront: [0.6, -0.6, 0.5], armL: { to: [0.62, 0.07, -0.22], hint: [0.3, 0.6, -0.7], end: [0.5, -0.3, -0.4] }, armR: { to: [0.68, 0.5, 0.42], hint: [0.3, 0.9, 0.7], end: [0.5, -0.6, 0] }, legL: { to: [-0.02, 0.05, -0.12], hint: [0.5, 0, -0.1], end: [-1, 0, -0.4] }, legR: { to: [0.02, 0.2, 0.92], hint: [-0.3, 0.8, 0.8], end: [0.8, -0.2, 0.6] } }],
    holds: [] });
/** The moves as paths of poses. `land` is where the next position sits, measured in the frame of the one it left; `swap` when top and bottom trade places. */
export interface Path { via: string[]; to: string; land: Place; swap: boolean }
const HERE: Place = { x: 0, z: 0, yaw: 0, mirror: false };
const at = (x = 0, z = 0, yaw = 0): Place => ({ x, z, yaw, mirror: false });
POSES.push(...more(POSES[0].bodies, POSES[1].bodies, POSES[2].bodies)); POSES.push(...stand(POSES[0].bodies[1], POSES.find((q) => q.id === 'armbar')!.bodies));
export const PATHS: Record<string, Path> = {
  double: { via: ['feet', 'shot', 'dump'], to: 'half', land: at(-0.02, -0.42), swap: false }, single: { via: ['feet', 'leg', 'trip'], to: 'closed', land: at(0, -0.5), swap: false }, pull: { via: ['feet', 'sit'], to: 'closed', land: at(0, 0.1, Math.PI), swap: true },
  mountBack: { via: ['mount', 'spoon'], to: 'back', land: at(0.12, 0), swap: false }, sideBack: { via: ['side', 'spoon'], to: 'back', land: at(0.12, 0), swap: false }, halfBack: { via: ['half', 'under', '^spoon'], to: 'back', land: at(0.12, 0), swap: true },
  choke: { via: ['back'], to: 'choke', land: at(), swap: false }, armbarBack: { via: ['back', 'spin'], to: 'armbar', land: at(-0.02, 0.12), swap: false },
  slide: { via: ['back', 'slide'], to: 'half', land: { x: 0.18, z: 0.2, yaw: 0, mirror: true }, swap: false }, turnIn: { via: ['back', 'slide', 'turnin'], to: 'closed', land: at(0, 0), swap: true },
  hipbump: { via: ['closed', 'bump1', 'bump2'], to: 'mount', land: at(0.36, 0.44, -2.3), swap: true },
  kimura: { via: ['closed'], to: 'kimura', land: at(), swap: false }, guillotine: { via: ['closed'], to: 'guillotine', land: at(), swap: false },
  open: { via: ['closed', 'open'], to: 'half', land: at(), swap: false }, recover: { via: ['half', 'open'], to: 'closed', land: at(), swap: false }, pass: { via: ['half'], to: 'side', land: at(), swap: false },
  stand: { via: ['closed', 'open'], to: 'side', land: at(), swap: false }, roll: { via: ['half', 'bridge2'], to: 'half', land: at(0.5, 0), swap: true },
  bridgeSide: { via: ['side', '~bridge2'], to: 'side', land: at(-0.5, 0), swap: true },
  step: { via: ['side', 'step'], to: 'mount', land: at(), swap: false }, shrimp: { via: ['side', 'shrimp'], to: 'half', land: at(), swap: false }, americanaSide: { via: ['side'], to: 'americanaSide', land: at(), swap: false },
  bridge: { via: ['mount', 'bridge1', 'bridge2'], to: 'closed', land: at(0.42, 0), swap: true }, elbow: { via: ['mount'], to: 'half', land: at(), swap: false }, americana: { via: ['mount'], to: 'americana', land: at(), swap: false }, armbar: { via: ['mount', 'armbar1'], to: 'armbar', land: at(), swap: false },
};
export const poseOf = (id: string): Pose => POSES.find((q) => q.id === id)!;
export const compose = (a: Place, b: Place): Place => { const [x, , z] = turn([b.x, 0, b.z], a, true); return { x, z, yaw: a.yaw + (a.mirror ? -b.yaw : b.yaw), mirror: a.mirror !== b.mirror }; };
/** Keyframes of a move (~ mirrored, ^ with the roles exchanged) for both fighters. */
export const keysOf = (q: Path, at: Place, top: 0 | 1): [Body, Body][] => [...q.via.map((id) => (id[0] === '^' ? fighters(poseOf(id.slice(1)), at, (1 - top) as 0 | 1) : id[0] === '~' ? fighters(poseOf(id.slice(1)), { ...at, mirror: !at.mirror }, top) : fighters(poseOf(id), at, top))), fighters(poseOf(q.to), compose(at, q.land), q.swap ? ((1 - top) as 0 | 1) : top)];
export { HERE };
