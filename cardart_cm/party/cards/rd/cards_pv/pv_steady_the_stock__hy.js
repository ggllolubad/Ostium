'use strict';
// Steady the Stock (redrawn 2026-12-22, new place). A joiner's shop by day. He has laid his bow on the bench and a stuffed roll cut from an old green vestment on its butt, for his cheek -> one waxed cord goes round stock and pad, turn beside turn, over the top and under -> his far hand holds the pad down, his near fist hauls the free end tight: the roll bulges between the turns.
// 3D: he stands behind the bench, facing left; the bow lies along it, its upper face up. Layers: shop -> him -> bench -> bow -> pad -> cord -> arms again, the cord's end in the fist.
const K = require('../r2kit'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), X = require('../parts_x1'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_steady_the_stock', { land: [600, 420] }), lit = '#fff0cc'; Q6.joinerShop(C);
  const bw = G.bow(C, { butt: [872, 510], dir: [-1, 0] }, { s: 1.32, frame: V.floorFrame(183, 34), draw: 0, span: 0.9, stirrup: 1.1 }), P = bw.P, a0 = 0.06, a1 = 1.42, HT = 36, turns = [0.22, 0.34, 1.12, 1.24];
  const hp = a => { const e = Math.max(0, 1 - Math.pow(Math.abs((a - (a0 + a1) / 2) / ((a1 - a0) / 2)), 3.2)); let h = HT * Math.sqrt(e); for (const t of turns) h -= 7 * Math.exp(-Math.pow((a - t) / 0.035, 2)); return h; };
  const last = P(turns[0], 12 + hp(turns[0]), -2), fist = [1010, 330], hold = P(1.5, 30, -4), o = { at: [846, 442], scale: 1.0, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, ga = Math.atan2(last[1] - fist[1], last[0] - fist[0]) * 57.3;
  const arms = () => ({ f: { to: [hold[0] - 4, hold[1] - 6], hand: 'clasp', span: 1.3, grip: 184, front: true, elbow: -1 }, n: { to: fist, hand: 'fist', grip: ga + 180, elbow: -1 } }), him = x => G.man(C, { torso: 13, head: 20 }, { ...o, ...x }, x.only ? { ...arms(), top: H => { H.fore('n'); H.back('n'); H.card(end); H.hand('n'); H.card(() => PR.gloveFist(C, fist, ga + 180, 1.0, { fa: 172 })); } } : arms()).put();
  him({}); X.tableTop(C, 414, 660, { seed: 7 });
  G.soft(C, 650, 542, 270, 13, 0.7); for (const k of [-1, 1]) { const a = bw.tip(k), b = P(bw.PA, 0, 0); G.soft(C, (a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 + 13, 44, 20, 0.6); }
  V.withRaw(C, t => t.includes('#4c5258') ? '' : t, () => bw.back()); bw.front();
  // the pad: a stuffed roll, a gold stripe along it, a stitched seam
  const N = 60, as = Array.from({ length: N + 1 }, (_, i) => a0 + (a1 - a0) * i / N), pad = G.PLc([...as.map(a => P(a, 12 + hp(a), 0)), ...as.slice().reverse().map(a => P(a, 6 - hp(a) * 0.1, 17))]);
  X.body(C, pad, { col: '#4a6a5a', dark: '#0e1a14', lite: '#d0ecd8', w: 5.5, r: 17, sh: [6, 12], inside: () => { const strip = (k0, k1, c) => C.raw(`<path d="${G.PLc([...as.map(a => P(a, 12 + hp(a) * k0, 15 * (1 - k0) + 2)), ...as.slice().reverse().map(a => P(a, 12 + hp(a) * k1, 15 * (1 - k1) + 2))])}" fill="${c}"/>`);  for (let i = 0; i < 90; i++) { const a = a0 + (i * 37 % 100) / 100 * (a1 - a0), k = (i * 53 % 100) / 100, p = P(a, 12 + hp(a) * k, 14 * (1 - k)); C.raw(`<path d="M${p.map(f)}l4,-1" stroke="#0c1610" stroke-width="1.2" opacity="0.4"/>`); } } });
  C.raw(`<path d="${G.PLc(as.slice(3, -3).map(a => P(a, 12 + hp(a) * 0.86, 3)), false)}" stroke="#ffe0b8" stroke-width="2.2" stroke-dasharray="7 5" fill="none" opacity="0.85"/>`);
  // one cord: each turn comes up from under the stock, over the roll and down behind it; the first turn's end is tucked under the second
  const cord = (q, w = 8) => { const d = smooth(q, false, 0.8); C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${w + 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#dcc898" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#7a6238" stroke-width="${w}" fill="none" stroke-dasharray="2 6"/><path d="${d}" stroke="#fff6dc" stroke-width="${w * 0.22}" fill="none" stroke-linecap="round" opacity="0.7" transform="translate(-1.6,-1.6)"/>`); };
  const round = t => [P(t + 0.05, -20, 13), P(t + 0.03, 2, 19), P(t + 0.015, 12 + hp(t) * 0.55, 13), P(t, 13 + hp(t), 1), P(t - 0.01, 12 + hp(t) * 0.94, -9)];
  cord([P(1.24, -15, 12), P(1.28, -16, 34), P(1.4, -16, 52), P(1.62, -16, 44), P(1.78, -16, 58)], 7); G.clip(C, G.PLc([[400, 300], [1000, 300], P(-0.3, -15.5, 14), P(1.8, -15.5, 14)]), () => { for (const t of turns.slice().reverse()) cord(round(t)); });
  const end = () => cord([P(turns[0] + 0.012, 12 + hp(turns[0]) * 0.8, 6), last, [last[0] + (fist[0] - last[0]) * 0.5, last[1] + (fist[1] - last[1]) * 0.5], fist, [fist[0] + 14, fist[1] - 17], [fist[0] + 28, fist[1] - 4], [fist[0] + 31, fist[1] + 26], [fist[0] + 24, fist[1] + 58], [fist[0] + 30, fist[1] + 88]]);
  him({ only: 'upper', glow: 0 });
  return C.svg();
};
