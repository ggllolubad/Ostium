'use strict';
// Dial (or_clock_face; OT, 2026-12-23). A clock chamber of bare stone, one night window. A great brass dial hangs on the wall -> the Chronomancer brings her mallet round in both fists into its face at the eighth hour -> the brass is stove in there and split -> the hour's plate is off and falling: one hour less.
// Anchor: the mallet's head at the dent. Layers: wall, window, floor -> dial, dent, cracks -> falling plate -> far arm -> her -> mallet -> near fist.
const { K, PV, Q, G, P, hy, f, INK, SOFT, body, PL, line, brassDial, hourPlate, starCrack, lancet, nightIn, rng, D2, S, clip } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_clock_face', { land: [560, 330] }), yb = 520, lit = '#ffdf9c', c = [752, 262], RR = 218; P.inkDefs(C);
  G.wall(C, yb, [860, 60], { lf: [690, 240], lr: 700, dark: 0.93, warm: 0.3 }); G.flags(C, yb, { vp: [560, -300], lp: [560, 600], lr: 520, col: '#605852', lop: 0.4 });
  lancet(C, 1022, 96, 66, 214, () => nightIn(C, [1022, 96, 66, 214], { moon: [1062, 150], mr: 14 })); PV.halo(C, c, 330, 0.35, '#ffd070');
  // two forged hooks it hangs from
  for (const x of [-60, 60]) body(C, PL([[c[0] + x - 7, 14], [c[0] + x + 7, 14], [c[0] + x + 7, 66], [c[0] + x - 7, 66]]), { col: '#4c4c56', dark: '#0c0c10', lite: '#c0c4d0', w: 4, r: 3 });
  const at = brassDial(C, c, RR, { skip: [8], time: [-72, 18] }), h = at(150, RR * 0.74);
  { const r = rng(5), q = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832, k = 46 + r() * 12; return [h[0] + Math.cos(a) * k, h[1] + Math.sin(a) * k * 0.92]; }); C.raw(`<path d="${S(q)}" fill="#3c2408" opacity="0.75" ${SOFT}/>`); clip(C, `M${c[0] - RR + 14},${c[1]}a${RR - 14},${RR - 14} 0 1 0 ${2 * RR - 28},0a${RR - 14},${RR - 14} 0 1 0 ${28 - 2 * RR},0Z`, () => starCrack(C, h, 150, { n: 12, seed: 6, dark: '#1c0e04', lite: '#ffeeb8', w: 4.4 })); }
  // the plate, knocked off, turning as it falls
  { const p = [614, 500]; for (const [x, y, l] of [[-22, -52, 46], [4, -58, 62], [28, -50, 40]]) line(C, [[p[0] + x, p[1] + y - l], [p[0] + x, p[1] + y]], 3, '#fff0c0', 0.6); hourPlate(C, p, 24, 66, 60, 8, { lw: 5 }); for (const [x, y] of [[548, 446], [668, 452], [566, 540]]) C.raw(`<circle cx="${x}" cy="${y}" r="5" fill="#e0b860" stroke="${INK}" stroke-width="3"/>`); }
  // the mallet: ash haft, iron-bound head, its face on the dent
  const hd = [h[0] - 20, h[1] + 4], ga = [396, 452], l = Math.hypot(hd[0] - ga[0], hd[1] - ga[1]), u = [(hd[0] - ga[0]) / l, (hd[1] - ga[1]) / l], n = [-u[1], u[0]], q = (s, o) => [ga[0] + u[0] * s + n[0] * o, ga[1] + u[1] * s + n[1] * o], an = Math.atan2(u[1], u[0]) / D2;
  const mallet = () => { body(C, PL([q(-60, -10), q(l, -8), q(l, 8), q(-60, 10)]), { col: '#8c6438', dark: '#241408', lite: '#f0c890', w: 5, r: 4 }); body(C, S([q(l - 34, -60), q(l + 34, -62), q(l + 38, 0), q(l + 34, 62), q(l - 34, 60), q(l - 38, 0)], 0.25), { col: '#94704a', dark: '#2c1a0c', lite: '#ffe0a8', w: 5.5, r: 12, sh: [5, 6], inside: () => { for (const x of [-18, 0, 18]) line(C, [q(l + x, -58), q(l + x + 2, 0), q(l + x, 58)], 2.4, '#4c3018', 0.6); } }); for (const y of [-40, 40]) body(C, PL([q(l - 39, y - 8), q(l + 39, y - 8), q(l + 39, y + 8), q(l - 39, y + 8)]), { col: '#6c727a', dark: '#1c2026', lite: '#fff', w: 4, r: 3 }); };
  C.raw(`<ellipse cx="236" cy="606" rx="190" ry="12" fill="#000" opacity="0.6" ${SOFT}/>`);
  Q.seer(C, { cls: 'oracle_chronomancer', at: [216, 490], scale: 1.26, torso: 12, head: -4, lit: { dx: 5, dy: 5, rim: lit } }, { n: { to: q(0, 0), hand: 'fist', abs: an + 84, e: [262, 438], }, f: { to: q(74, 0), hand: 'fist', abs: an + 60, e: [380, 352] } }).draw({ back: mallet });
  return C.svg();
};
