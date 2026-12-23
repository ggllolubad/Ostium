'use strict';
// Lancet (helper G, 2026-12-22). In a barge's cabin, green light off the river. A barber's folding lancet lies open on its linen roll -> tortoiseshell scales laid back, the leaf of the blade bare -> the last of the blood soaking into the linen at its point.
// Anchor: the red spot at the point. Layers: cabin window, table -> roll, tools, pocket -> lancet -> river light -> drop.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), X = require('../parts_x1'), T = require('../parts_du7'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_lancet', { land: [880, 330] }); T.bargeCabin(C, {});
  const tl = [150, 300], tr = [960, 286], br = [1010, 566], bl = [56, 606], Q = T.toolRoll(C, tl, tr, br, bl);
  // tools standing out of the pocket at the roll's far side: a probe, bone handles, scissors' rings
  const st = { col: '#8c9890', dark: '#1c2420', lite: '#eefae8', w: 4 }, bone = { col: '#c4b48c', dark: '#4a3c20', lite: '#fffbe0', w: 4 }, tool = (u, v, w0, w1, o) => A.tube(C, [Q(u, 0.24), Q(u, (0.24 + v) / 2), Q(u - 0.004, v)], w0, w1, o);
  tool(0.1, -0.12, 9, 5, st); tool(0.21, -0.13, 15, 24, bone); for (const u of [0.325, 0.372]) { const p = Q(u, -0.07); for (const [s, w] of [[INK, 15], [st.col, 9], [st.lite, 2.4]]) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="16" ry="21" fill="none" stroke="${s}" stroke-width="${w}" transform="rotate(${u < 0.35 ? -14 : 14} ${f(p[0])} ${f(p[1])})"/>`); } tool(0.348, 0.01, 16, 12, st); tool(0.49, -0.1, 13, 9, st); tool(0.63, -0.15, 15, 25, bone); tool(0.765, -0.07, 10, 8, st);
  const dash = 'stroke-dasharray="9 7"'; X.body(C, T.S([Q(0.0, 0.1), Q(0.25, 0.115), Q(0.5, 0.1), Q(0.75, 0.115), Q(0.93, 0.1), Q(0.935, 0.33), Q(0.5, 0.345), Q(-0.004, 0.335)], 0.3), { col: '#d4ceb0', dark: '#6c684a', lite: '#ffffff', w: 5, r: 9 }); X.line(C, [Q(0.01, 0.135), Q(0.5, 0.135), Q(0.925, 0.135)], 2.6, '#6c684a', 0.8, dash); X.line(C, [Q(0.01, 0.315), Q(0.5, 0.325), Q(0.925, 0.31)], 2.6, '#6c684a', 0.8, dash); for (const u of [0.155, 0.27, 0.425, 0.555, 0.7, 0.83]) X.line(C, [Q(u, 0.12), Q(u + 0.002, 0.22), Q(u + 0.001, 0.32)], 3, '#5c583c', 0.8, dash);
  // its far end still rolled up
  T.linenRoll(C, [tr[0] + 8, tr[1] - 12], [br[0] + 4, br[1] - 4], 58, 92);
  const V = T.lancet(C, [450, 452], -11, 412, 350, 1.12, { fan: 10 });
  T.caustic(C, T.S([tl, tr, br, bl], 0.1), [40, 290, 1060, 640], { op: 0.17, seed: 5, s: 120 });
  // the drop stands at the point; what ran down the steel behind it, what has gone into the linen under it
  { const e = V.tip, ring = (rx, ry, sd, j) => T.S(Array.from({ length: 16 }, (_, i) => { const t = i / 16 * 6.2832, k = 1 + j * Math.sin(i * 2.3 + sd) + j * 0.7 * Math.sin(i * 4.1); return [e[0] + 12 + Math.cos(t) * rx * k, e[1] + 10 + Math.sin(t) * ry * k]; }), 0.9); C.raw(`<path d="${ring(62, 25, 1, 0.09)}" fill="#c8705c" opacity="0.55" filter="${A.blurF(C, 3)}"/><path d="${ring(52, 20, 2, 0.1)}" fill="#96180f" filter="${A.blurF(C, 1)}"/><path d="${ring(33, 12, 3, 0.06)}" fill="#b81a10"/>`); X.line(C, [[e[0] - 8, e[1] + 5], [e[0] + 6, e[1] + 2], [e[0] + 22, e[1] + 4]], 3.4, '#ffb4a0', 0.8);
    T.inside(C, T.PL([V.at(300, -40), V.at(420, -40), V.at(420, 40), V.at(300, 40)]), () => 0); C.raw(`<path d="${T.S([V.at(330, 4), V.at(362, -1), V.at(396, -4), V.at(413, 0), V.at(392, 6), V.at(360, 13), V.at(338, 14)], 0.8)}" fill="#b4140e"/>`); X.line(C, [V.at(346, 7), V.at(372, 5), V.at(398, 1)], 2.4, '#ff9a80', 0.8); }
  return C.svg();
};
