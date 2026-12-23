'use strict';
// Cruet. Close, in a sacristy: from a tiny glass cruet he lets one drop of fire fall on the small flame on a foe's sleeve; it stands up twice, two great flames side by side.
// Anchor: the drop between lip and sleeve. Layers: cupboards -> foe -> its armed sleeve, flames -> him, cruet, drop.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_double_spit', { land: [760, 260] }); B.sacristy(C, {}); const lit = '#ffb868';
  PV.halo(C, [800, 300], 420, 0.8, '#ff9434');
  const F = B.foe(C, [1040, 960], 850, -1, { bend: [0, 0, 6, 4, 0], head: -10, L: [760, 260], lit, eyes: 'wide', seed: 5, far: null });
  F.arm(F.sh(-1), [1120, 520], [1090, 600], 'fist');
  F.sword(F.sh(1), [908, 552], [646, 486], 178, 204, 13);
  const sl = 0.17, fy = x => 474 + (x - 730) * sl; B.tallFlame(C, 738, fy(738), 340, 46, 3, { lean: 10, sl, halo: 0 }); B.tallFlame(C, 884, fy(884), 340, 46, 3, { lean: 10, sl, halo: 0 });
  // the cloth's edge again over their roots, glowing where they bite
  { const q = [682, 730, 790, 850, 910, 950].map((x, i) => [x, fy(x) + 11 + (i % 2 ? 2 : -1)]); C.raw(`<path d="${A.ribD(q, [3, 9, 8, 9, 8, 2], 40, 0.3, 4)}" fill="#0c0705"/><path d="${B.S(q.map((p, i) => [p[0], p[1] - 8 + (i % 2) * 2]), false)}" stroke="#ff9a3c" stroke-width="3" fill="none" stroke-dasharray="26 7 12 5" opacity="0.9"/>`); }
  const o = { at: [236, 730], scale: 1.46, lit: { rim: '#ffd090' } }, g = [552, 306], a = 50, k = 1.4, u = a * Math.PI / 180, hd = [g[0] + (-63 * Math.cos(u) + 20 * Math.sin(u)) * k, g[1] + (-63 * Math.sin(u) - 20 * Math.cos(u)) * k];
  const R = M.monk(C, { torso: 10, head: 0 }, o, { f: { to: hd, grip: a - 90, bend: -1, drop: 30, hand: 72, view: 'palm' }, n: { to: [396, 660], grip: 0, bend: 1, drop: 40 } });
  V.bright(C, 1.15, () => R.draw());
  const c = B.cruet(C, g, a, k, { lev: 26 }); V.bright(C, 1.15, () => { R.top('f', ['hand']); R.top('n'); });
  C.raw(`<path d="${A.ribD([[c.lip[0] + 3, c.lip[1] + 2], [c.lip[0] + 5, c.lip[1] + 30], [c.lip[0] + 6, c.lip[1] + 62]], [4, 1.6, 2.4], 20, 0, 3)}" fill="#f8a030" opacity="0.85"/>`);
  B.dreg(C, [c.lip[0] + 6, c.lip[1] + 74], 14, 'fire');
  return C.svg(); };
