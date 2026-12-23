'use strict';
// Tangle (or_red_knot; OT, 2026-12-23). A tower room with a loom. The Fatebinder holds a snarl of red thread stretched between her two raised hands, a cat's cradle gone wrong -> strands run off it to the wrists of the Duelist and the Bulwark, who have both pulled -> everything draws tight.
// Anchor: her two fists. Layers: room, loom -> companions, turns on their wrists -> strands to them -> her far fist -> her -> snarl -> near fist, turns.
const { K, PV, Q, W, U, O, hy, f, INK, SOFT, wraps, shade, L2 } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_red_knot', { land: [600, 220] }), lit = '#e4dcd0'; require('../parts_ors').loomRoom2(C);
  const dw = [214, 268], bw = [900, 222]; U.feetShadow(C, [30, 180], 604); const Du = U.fit(C, 'duelist', { torso: -10, head: 0, cape: 6 }, { at: [104, 392], scale: 0.98, hide: ['rapier', 'dagger'] }, { n: dw, f: [62, 330], feet: { n: [176, 560], f: [4, 562] } }); K.lit(C, () => Du.draw(), { dx: -5, dy: 4, rim: '#e8e0f0', solid: 1 });
  const Bu = W.him(C, { torso: -8, head: -4 }, { at: [1012, 396], scale: 0.98, mirror: true, hide: ['bedroll'], feet: { n: [946, 584], f: [1084, 582] } }, { n: { to: bw, grip: -100, bend: 1, len: 1.35 }, f: { to: [1080, 390], grip: 60 } }); Bu.shadow(606); Bu.draw(); Bu.top('n');
  const hn = [622, 300], hf = [796, 280], hd = Du.J('hand_n'), ed = Du.J('forearm_n'), dA = Math.atan2(hd[1] - ed[1], hd[0] - ed[0]) * 57.3, dp = [hd[0] - Math.cos(dA / 57.3) * 30, hd[1] - Math.sin(dA / 57.3) * 30 + 2]; let bp = [bw[0] + 14, bw[1] + 38], bA = -70; try { const a = Bu.wr_n, b = Bu.el_n; bA = Math.atan2(a[1] - b[1], a[0] - b[0]) * 57.3; bp = [a[0] - Math.cos(bA / 57.3) * 14, a[1] - Math.sin(bA / 57.3) * 14]; } catch (e) { }
  require('fs').appendFileSync('/tmp/du.log', `or_red_knot d ${dp.map(Math.round)} ${Math.round(dA)} b ${bp.map(Math.round)} ${Math.round(bA)}\n`);
  const R = Q.seer(C, { cls: 'oracle_fatebinder', at: [486, 478], scale: 1.3, torso: 4, head: 6, hide: ['quill'], lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: hn, hand: 'fist', abs: -24, dir: [-0.1, 1] }, f: { to: hf, hand: 'fist', abs: -14, dir: [0.1, 1] } });
  for (const [y, z] of [[-2, 6], [12, 5]]) { O.redThread(C, [[hf[0], hf[1] + y], L2(hf, bp, 0.5).map((v, i) => v + (i ? 4 + y * 0.6 : 0)), [bp[0] - 6, bp[1] + y * 0.7]], z); } const left = () => { for (const [y, z] of [[-2, 6], [12, 5]]) O.redThread(C, [[hn[0] - 26, hn[1] + y], [420, 286 + y], [dp[0] + 10, dp[1] + y * 0.7 + 4]], z); };
  wraps(C, bp, bA, 21, 4, { gap: 9 });
  R.draw({ mid: () => O.snarl(C, hn, hf) }); K.lit(C, () => R.over('f', ['index', 'middle', 'ring', 'little']), { dx: 2, dy: 2, rim: lit, solid: 1 });
  left(); wraps(C, dp, dA, 23, 3);
  for (const h of [R.n, R.f]) { const a = h.an / 57.3, t = 34 * h.k / 0.48; wraps(C, [h.W[0] + Math.cos(a) * (t + 10), h.W[1] + Math.sin(a) * (t + 10)], h.an, 24, 3, { t: 5, gap: 8 }); }
  return C.svg();
};
