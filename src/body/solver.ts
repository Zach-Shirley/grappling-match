/**
 * Two jointed bodies in contact. Each body is a set of points held at fixed distances; capsules round the bones give it
 * thickness. A pose says where the points would like to be, and relaxing it pushes bodies apart, off the mat and into reach.
 * Plain numbers only, so overlap can be measured in tests. Metres; y is up; the mat is y = 0.
 */
export const P = { hipL: 0, hipR: 1, waist: 2, navel: 3, ribs: 4, chest: 5, shL: 6, shR: 7, neck: 8, head: 9, elL: 10, elR: 11, wrL: 12, wrR: 13, haL: 14, haR: 15, knL: 16, knR: 17, anL: 18, anR: 19, toL: 20, toR: 21, face: 22 } as const;
export type Pt = keyof typeof P;
export const N = 23;
export type V3 = [number, number, number];
export const LEN = { hip: 0.098, waist: 0.11, front: 0.1, ribs: 0.17, neck: 0.22, sh: 0.185, head: 0.2, armU: 0.29, armL: 0.26, hand: 0.09, thigh: 0.43, shin: 0.42, foot: 0.17 };
/** Capsules: two points, radius, and how far flesh gives before it pushes back. */
export const CAPS: [number, number, number, number][] = [
  [P.hipL, P.hipR, 0.118, 0.02], [P.waist, P.ribs, 0.12, 0.03], [P.ribs, P.neck, 0.112, 0.015], [P.shL, P.shR, 0.082, 0.012], [P.neck, P.head, 0.058, 0.012], [P.head, P.face, 0.092, 0.008],
  [P.shL, P.elL, 0.05, 0.012], [P.shR, P.elR, 0.05, 0.012], [P.elL, P.wrL, 0.04, 0.008], [P.elR, P.wrR, 0.04, 0.008], [P.wrL, P.haL, 0.033, 0.012], [P.wrR, P.haR, 0.033, 0.012],
  [P.hipL, P.knL, 0.076, 0.018], [P.hipR, P.knR, 0.076, 0.018], [P.knL, P.anL, 0.05, 0.01], [P.knR, P.anR, 0.05, 0.01], [P.anL, P.toL, 0.038, 0.01], [P.anR, P.toR, 0.038, 0.01],
];
/** Lighter ends give way first: arms move out of the way of a torso, not the other way round. */
const W = new Float64Array(N).fill(1); for (const k of ['elL', 'elR', 'wrL', 'wrR', 'haL', 'haR'] as Pt[]) W[P[k]] = 3; for (const k of ['anL', 'anR', 'toL', 'toR', 'face'] as Pt[]) W[P[k]] = 2;
type Link = [number, number, number, number]; // a, b, shortest, longest
const link = (a: Pt, b: Pt, l: number, h = l): Link => [P[a], P[b], l, h], hy = Math.hypot, L = LEN;
const LINKS: Link[] = [
  link('hipL', 'hipR', L.hip * 2), link('hipL', 'waist', hy(L.hip, L.waist)), link('hipR', 'waist', hy(L.hip, L.waist)), link('hipL', 'navel', hy(L.hip, L.front, 0.05)), link('hipR', 'navel', hy(L.hip, L.front, 0.05)), link('waist', 'navel', hy(L.front, 0.06)),
  link('waist', 'ribs', L.ribs * 0.8, L.ribs * 1.04), link('navel', 'chest', 0.15, 0.4), link('hipL', 'shL', 0.3, 0.56), link('hipR', 'shR', 0.3, 0.56), link('hipL', 'shR', 0.36, 0.6), link('hipR', 'shL', 0.36, 0.6),
  link('shL', 'shR', L.sh * 2), link('ribs', 'neck', L.neck), link('ribs', 'chest', hy(L.front, 0.1)), link('neck', 'chest', hy(L.front, L.neck - 0.1)), link('ribs', 'shL', hy(L.sh, L.neck - 0.03)), link('ribs', 'shR', hy(L.sh, L.neck - 0.03)), link('neck', 'shL', hy(L.sh, 0.03)), link('neck', 'shR', hy(L.sh, 0.03)), link('chest', 'shL', hy(L.sh, L.front, L.neck - 0.13)), link('chest', 'shR', hy(L.sh, L.front, L.neck - 0.13)),
  link('neck', 'head', L.head), link('head', 'face', 0.05), link('neck', 'face', 0.17, 0.225), link('head', 'chest', 0.2, 0.4), link('head', 'shL', 0.19, 0.36), link('head', 'shR', 0.19, 0.36),
  link('shL', 'elL', L.armU), link('shR', 'elR', L.armU), link('elL', 'wrL', L.armL), link('elR', 'wrR', L.armL), link('wrL', 'haL', L.hand), link('wrR', 'haR', L.hand), link('elL', 'haL', 0.29, 0.36), link('elR', 'haR', 0.29, 0.36), link('shL', 'wrL', 0.13, 0.545), link('shR', 'wrR', 0.13, 0.545),
  link('hipL', 'knL', L.thigh), link('hipR', 'knR', L.thigh), link('knL', 'anL', L.shin), link('knR', 'anR', L.shin), link('anL', 'toL', L.foot), link('anR', 'toR', L.foot), link('knL', 'toL', 0.4, 0.58), link('knR', 'toR', 0.4, 0.58), link('hipL', 'anL', 0.17, 0.845), link('hipR', 'anR', 0.17, 0.845), link('waist', 'knL', 0.2, 0.55), link('waist', 'knR', 0.2, 0.55),
];
/** A hand (or foot) that holds on to a spot between two points of the other body. */
export interface Hold { by: Pt; who: 0 | 1; a: Pt; b: Pt; t: number; gap: number; k?: number }

const near = new Float64Array(3); // s, t, distance
function closest(p: Float64Array, a: number, b: number, c: number, d: number): void {
  const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2], wx = p[a] - p[c], wy = p[a + 1] - p[c + 1], wz = p[a + 2] - p[c + 2];
  const A = ux * ux + uy * uy + uz * uz, B = ux * vx + uy * vy + uz * vz, C = vx * vx + vy * vy + vz * vz, D = ux * wx + uy * wy + uz * wz, E = vx * wx + vy * wy + vz * wz, q = A * C - B * B, cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
  let s = q > 1e-9 ? cl((B * E - C * D) / q) : 0.5; let t = C > 1e-9 ? cl((B * s + E) / C) : 0; s = A > 1e-9 ? cl((B * t - D) / A) : 0; t = C > 1e-9 ? cl((B * s + E) / C) : 0;
  near[0] = s; near[1] = t; near[2] = Math.hypot(wx + ux * s - vx * t, wy + uy * s - vy * t, wz + uz * s - vz * t);
}
const SELF: [number, number][] = []; for (let i = 0; i < CAPS.length; i++) for (let j = i + 1; j < CAPS.length; j++) { const A = CAPS[i], B = CAPS[j], share = [A[0], A[1]].some((k) => k === B[0] || k === B[1]); if (!share && (i >= 6 || j >= 6) && !(i < 6 && j >= 12 && j <= 13)) SELF.push([i, j]); }

export class Pair {
  /** Both bodies' points: body 0 then body 1. */
  p = new Float64Array(N * 6); v = new Float64Array(N * 6);
  holds: Hold[] = [];
  private push(a: number, b: number, c: number, d: number, s: number, t: number, want: number, k: number, wa: number, wb: number, wc: number, wd: number, goal: Float64Array | null = null): void {
    const p = this.p; let m = near[2]; let nx = p[a] + (p[b] - p[a]) * s - p[c] - (p[d] - p[c]) * t, ny = p[a + 1] + (p[b + 1] - p[a + 1]) * s - p[c + 1] - (p[d + 1] - p[c + 1]) * t, nz = p[a + 2] + (p[b + 2] - p[a + 2]) * s - p[c + 2] - (p[d + 2] - p[c + 2]) * t;
    if (m < 1e-5) { nx = 0; ny = 1; nz = 0; } else { nx /= m; ny /= m; nz /= m; }
    // two limbs caught on the wrong sides of each other slip past instead of staying wedged
    if (goal) { const q = (o: number) => goal[a + o] + (goal[b + o] - goal[a + o]) * s - goal[c + o] - (goal[d + o] - goal[c + o]) * t; const gx = q(0), gy = q(1), gz = q(2); if (gx * nx + gy * ny + gz * nz < -0.7 * want) { nx = -nx; ny = -ny; nz = -nz; m = -m; k *= 0.35; } }
    const f = [(1 - s) * wa, s * wb, -(1 - t) * wc, -t * wd], sum = (1 - s) * f[0] + s * f[1] - (1 - t) * f[2] - t * f[3]; if (sum < 1e-9) return; const l = ((want - m) * k) / sum;
    [a, b, c, d].forEach((i, q) => { p[i] += nx * l * f[q]; p[i + 1] += ny * l * f[q]; p[i + 2] += nz * l * f[q]; });
  }
  /** Pull towards a target pose, then settle joints, contact, holds and the mat. */
  relax(goal: Float64Array | null, pull = 0.1, rounds = 30): void {
    const p = this.p;
    for (let r = 0; r < rounds; r++) {
      if (goal) { const k = pull * (1 - r / rounds); for (let i = 0; i < p.length; i++) p[i] += (goal[i] - p[i]) * k; }
      else for (let i = 1; i < p.length; i += 3) p[i] -= 0.0009; // weight
      for (const h of this.holds) { const me = (h.who * N + P[h.by]) * 3, o = (1 - h.who) * N, a = (o + P[h.a]) * 3, b = (o + P[h.b]) * 3; let dx = p[a] + (p[b] - p[a]) * h.t - p[me], dy = p[a + 1] + (p[b + 1] - p[a + 1]) * h.t - p[me + 1], dz = p[a + 2] + (p[b + 2] - p[a + 2]) * h.t - p[me + 2]; const d = Math.hypot(dx, dy, dz) || 1, f = ((d - h.gap) / d) * (h.k ?? 0.5); if (d <= h.gap) continue; dx *= f; dy *= f; dz *= f; p[me] += dx * 0.75; p[me + 1] += dy * 0.75; p[me + 2] += dz * 0.75; for (const [q, t] of [[a, 1 - h.t], [b, h.t]]) { p[q] -= dx * 0.25 * t; p[q + 1] -= dy * 0.25 * t; p[q + 2] -= dz * 0.25 * t; } }
      for (let B = 0; B < 2; B++) for (const [i, j] of SELF) { const A = CAPS[i], C = CAPS[j], o = B * N, a = (o + A[0]) * 3, b = (o + A[1]) * 3, c = (o + C[0]) * 3, d = (o + C[1]) * 3; closest(p, a, b, c, d); const want = A[2] + C[2] - A[3] - C[3] - 0.012; if (near[2] < want) this.push(a, b, c, d, near[0], near[1], want, 0.4, W[A[0]], W[A[1]], W[C[0]], W[C[1]]); }
      for (let i = 0; i < CAPS.length; i++) for (let j = 0; j < CAPS.length; j++) { const A = CAPS[i], C = CAPS[j], a = A[0] * 3, b = A[1] * 3, c = (N + C[0]) * 3, d = (N + C[1]) * 3; closest(p, a, b, c, d); const want = A[2] + C[2] - (A[3] + C[3]) * 0.6; if (near[2] < want) this.push(a, b, c, d, near[0], near[1], want, 0.6, W[A[0]], W[A[1]], W[C[0]], W[C[1]], i >= 6 && j >= 6 ? goal : null); }
      for (let q = 0; q < 2; q++) for (let B = 0; B < 2; B++) for (const [i, j, lo, hi] of LINKS) { const a = (B * N + i) * 3, b = (B * N + j) * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6, want = d < lo ? lo : d > hi ? hi : d; if (want === d) continue; const f = (d - want) / d / (W[i] + W[j]); p[a] += dx * f * W[i]; p[a + 1] += dy * f * W[i]; p[a + 2] += dz * f * W[i]; p[b] -= dx * f * W[j]; p[b + 1] -= dy * f * W[j]; p[b + 2] -= dz * f * W[j]; }
      for (let B = 0; B < 2; B++) for (const C of CAPS) for (const k of [C[0], C[1]]) { const y = (B * N + k) * 3 + 1, m = C[2] - C[3]; if (p[y] < m) p[y] = m; }
    }
  }
  /** Deepest place where one body is inside the other beyond what flesh gives, in metres, and which parts. */
  overlap(): { depth: number; a: number; b: number } { let depth = 0, x = -1, y = -1; CAPS.forEach((A, i) => CAPS.forEach((C, j) => { closest(this.p, A[0] * 3, A[1] * 3, (N + C[0]) * 3, (N + C[1]) * 3); const g = A[2] + C[2] - A[3] - C[3] - near[2]; if (g > depth) { depth = g; x = i; y = j; } })); return { depth, a: x, b: y }; }
  /** Worst stretch or squeeze of any bone or joint limit, in metres. */
  strain(): { by: number; link: string } { let by = 0, name = ''; const K = Object.keys(P); for (let B = 0; B < 2; B++) for (const [i, j, lo, hi] of LINKS) { const a = (B * N + i) * 3, b = (B * N + j) * 3, d = Math.hypot(this.p[b] - this.p[a], this.p[b + 1] - this.p[a + 1], this.p[b + 2] - this.p[a + 2]), s = Math.max(lo - d, d - hi); if (s > by) { by = s; name = `${B} ${K[i]}-${K[j]}`; } } return { by, link: name }; }
}
