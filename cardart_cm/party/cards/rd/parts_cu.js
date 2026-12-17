'use strict';
// helpers for batch "cu" (the self-made curses and the cards that add or clear them)
const K = require('./r2kit'), { hy, f } = K, A = require('./parts_al');
const cen = pts => [pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length];
const g = v => Math.round(v * 10) / 10;
// solve an arm (s = 'n' | 'f') so the fist's centre lands nearest target; scans upper arm ua and forearm fa (degrees)
function reachS(C, cls, base, o, s, target, { ua = [-180, 180, 6], fa = [-150, 150, 6], score } = {}) {
  let best = null;
  for (let u = ua[0]; u <= ua[1]; u += ua[2]) for (let a = fa[0]; a <= fa[1]; a += fa[2]) {
    const pose = Object.assign({}, base, { ['upperarm_' + s]: u, ['forearm_' + s]: a });
    const R = o.mirror ? A.heroM(C, cls, pose, o) : hy.heroProbe(C, cls, pose, o);
    const q = cen(R.pts('hand_' + s)); let d = Math.hypot(q[0] - target[0], q[1] - target[1]);
    if (score) d += score(R, pose);
    if (!best || d < best.d) best = { d, pose, q };
  }
  return best;
}
// a crack in glass or ink along pts: a dark jagged line with a lit lip on one side and short side-branches
function crack(C, pts, { w = 3, lit = '#f4f6ee', branch = 3 } = {}) {
  const r = C.r, d = 'M' + pts.map(q => `${g(q[0])},${g(q[1])}`).join('L');
  C.raw(`<path d="${d}" fill="none" stroke="#f4f6ee" stroke-width="${w + 2.4}" stroke-linejoin="miter" opacity="0.55" transform="translate(-1.6,-1.6)"/>`);
  C.raw(`<path d="${d}" fill="none" stroke="#14100c" stroke-width="${w}" stroke-linejoin="miter"/>`);
  for (let k = 0; k < branch; k++) { const i = 1 + Math.floor(r() * (pts.length - 2)), p = pts[i], q = pts[i + 1] || pts[i - 1], u = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...u) || 1, nrm = [-u[1] / L, u[0] / L], sd = k % 2 ? 1 : -1, l = 10 + r() * 14;
    C.raw(`<path d="M${g(p[0])},${g(p[1])}L${g(p[0] + nrm[0] * sd * l + u[0] / L * l * 0.5)},${g(p[1] + nrm[1] * sd * l + u[1] / L * l * 0.5)}" stroke="#14100c" stroke-width="${w * 0.6}" fill="none"/>`); }
}
// a jagged polyline from a to b (n segments, amp px off the line)
function jag(C, a, b, n = 6, amp = 8) { const out = [a], u = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...u), nrm = [-u[1] / L, u[0] / L];
  for (let i = 1; i < n; i++) { const t = i / n, o = (i % 2 ? 1 : -1) * amp * (0.5 + C.r() * 0.6); out.push([a[0] + u[0] * t + nrm[0] * o, a[1] + u[1] * t + nrm[1] * o]); }
  out.push(b); return out; }
module.exports = { reachS, crack, jag, cen, g };
