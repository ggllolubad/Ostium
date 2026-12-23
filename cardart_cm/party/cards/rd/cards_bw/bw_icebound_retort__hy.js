'use strict';
// Icebound Retort (helper D, 2026-12-22, second version; repaired the same day). A frozen lake, wide and empty. His door has stood out in the frost until it is cased in ice, and long spikes of ice have grown from its face -> a foe has come at him behind its shield -> he puts his shoulder to the door and drives it forward: the longest spike goes clean through the shield beside the thing's fist.
// Anchor: the spike in the shield. Drawn upright facing right, then turned 13 deg and brought close (zoomed), then flipped (he is at the right). Layers: lake -> him -> door, ice on it -> spikes -> foe -> shield -> the spike's point, splinters -> foe's strap arm.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_icebound_retort', { land: [660, 330], course: 'frost' }), L = [420, 150], lit = '#d8ecf8'; F2.quietly(C, () => Z.openIce(C, {}), /^<path d="M(-?\d|1?\d\d|9[89]\d|1[01]\d\d)[\d.]*,[34]\d\d[^>]*stroke="#(4c4a3c|d8d0a8)"|#9cb4c8/);
  Z.zoomed(C, () => {
  const D0 = [[492, 188], [104, 30], [18, 420], [-26, 8]], D = (x, y) => [D0[0][0] + D0[1][0] * x + D0[2][0] * y, D0[0][1] + D0[1][1] * x + D0[2][1] * y];
  const R = W.him(C, { torso: 24, head: -8 }, { at: [308, 440], scale: 0.93, feet: { n: [174, 650], f: [420, 652] }, lit: { rim: '#e4f0fa' } }, { n: { to: [D(0, 0.62)[0] - 4, D(0, 0.62)[1]], len: 1.55, bend: 1 }, f: { to: [D(0, 0.38)[0] - 2, D(0, 0.38)[1]], len: 1.9, bend: 1 } }); F2.noFists(C, R, () => R.draw());
  Z.doorBox(C, ...D0, { seed: 5 }); { const q = Z.PL([D(0, 0), D(1, 0), D(1, 1), D(0, 1)]); C.raw(`<path d="${q}" fill="#a8dcf6" opacity="0.26"/>`); Z.hoar(C, q, { dens: 0.16, edge: 9, seed: 6, op: 0.8 }); C.raw(`<path d="${q}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`); W.crust(C, [D(-0.2, -0.01), D(0.4, 0), D(1, 0)], 14, { seed: 6 }); for (const [x, l, w] of [[0.1, 26, 7], [0.36, 40, 8], [0.72, 30, 7]]) W.icicle(C, D(x, 0.54), l, w, { seed: l }); }
  G.overEdge(C, D(-0.02, 0.62), 8, 1.08); G.overEdge(C, D(-0.02, 0.38), 8, 1.08);
  const M = Y.foe(C, [[1000, 690], [1006, 580], [1004, 480], [984, 398], [970, 356]], 1.06, -1, { L, lit, eyes: 'wide', seed: 6, head: -20, rimW: 4 }); { const q = (fx, fy) => { const dx = (536 - fx) / 1.28, dy = (fy - 322) / 1.28, c = Math.cos(13 * F2.D2), s = Math.sin(13 * F2.D2); return [706 + dx * c + dy * s, 322 - dx * s + dy * c]; }, h = q(58, 330), t = q(112, 96); M.axe(q(104, 560), q(44, 470), h, F2.deg(h, t), Math.hypot(t[0] - h[0], t[1] - h[1]), 62, -1, 40); }
  const a = 3, b = D(0.55, 0.24), Lg = 332; Z.iceThorn(C, D(0.5, 0.5), 16, 96, 16, { seed: 5 }); Z.iceThorn(C, b, a, Lg, 29, { seed: 3 }); Z.iceThorn(C, D(0.55, 0.78), 24, 100, 17, { seed: 8 });
  const S = F2.strapShield(C, [712, 330], 156, { a: 192, sq: 0.52 }), u = Z.dir(a), at = x => [b[0] + u[0] * Lg * x, b[1] + u[1] * Lg * x], hole = at(0.47);
  C.raw(`<path d="${Z.PL([[-20, -34], [-6, -56], [8, -30], [24, -14], [20, 22], [6, 50], [-8, 34], [-22, 18]].map(p => [hole[0] + p[0], hole[1] + p[1]]))}" fill="#0c0604" stroke="#c89868" stroke-width="2.4"/>`); Z.iceThorn(C, b, a, Lg, 32, { seed: 3, from: 0.47, root: false }); for (const [x, y, d, l, w] of [[-8, -34, -62, 56, 12], [2, 34, 66, 48, 12], [-16, 20, 112, 44, 10]]) B3.splinter(C, [hole[0] + x, hole[1] + y], d, l, w, Math.round(x + 40));
  // its shield arm, from its own shoulder: sleeve down to the elbow, up through the leather loop, the fist shut on the grip
  const g = [676, 408], ap = [738, 434]; G.strapGrip(C, g, 100, 1.1); F2.armStrap(C, ap, 112, 27, { part: 'under' }); M.arm([928, 428], [838, 486], [g[0] + 26, g[1] + 6], null); F2.armStrap(C, ap, 112, 27); M.grip(g, 100, 1.02);
  }, { c: [706, 322], to: [584, 322], a: 13, k: 1.28 });
  PV.snowFall(C, 22, 7); PV.flipCard(C);
  return C.svg();
};
