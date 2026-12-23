'use strict';
// Counterweight (helper C, 2026-12-22). A harbour quay by the crane, whose stone counterpoise hangs behind him. He has reached over a foe's shield and caught its rim behind the flanges of his mace -> he lets all his weight go back -> the foe comes off its feet and flies toward him, its shield first.
// Anchor: the flanges over the shield's top rim, [700, 262]. Layers: quay -> stone -> foe -> him -> mace -> shield.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), Z = require('../parts_bw7'), Q4 = require('../parts_fix4'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_counterweight', { land: [700, 270] }), L = [720, 60], lit = '#fff2cc'; Z.craneQuay(C);
  // the crane: the stone on one end of the rope, him on the other; it runs over the block at the beam's end
  PV.fbar(C, [[-20, -2], [90, 8], [214, 22]], 34, { pal: { base: '#6e4c32', dark: '#170d07', lite: '#a87c50', edge: '#ffe4b4' }, t: 9, grain: 8, seed: 4 });
  const R = W.him(C, { torso: -34, head: 26 }, { at: [372, 420], scale: 0.86, feet: { n: [500, 562], f: [590, 548] } }, { n: { to: [430, 312], len: 1.3, bend: 1, mace: true, grip: -13, maxBend: 110 }, f: { to: [528, 289], len: 1.32, bend: 1, grip: -13, maxBend: 100 } });
  const bk = R.P('torso', [214, 300]); void bk; const U = require('../parts_du2'); 
  U.ropeLine(C, [[94, 74], [92, 160], [90, 214]], 10); Z.stoneWeight(C, [78, 330], 128, 150, -3, { bare: true });
  for (const [x, y, l] of [[38, 196, 34], [68, 176, 26], [128, 186, 30]]) Z.line(C, [[x, y], [x, y + l]], 3, '#fff4d8', 0.55);
  { const k = 0.72, M0 = { rim: lit }, q = (x, y) => [x + 12, y - 4]; BM.foeLeg(C, M0, q(956, 460), q(1016, 458), q(1052, 512), 62, k); BM.foeLeg(C, M0, q(946, 474), q(966, 526), q(1004, 564), 130, k);
    const M = Y.foe(C, [q(996, 498), q(954, 436), q(906, 380), q(856, 340), q(830, 326)], k, -1, { L, lit, seed: 8, head: -18, eyes: 'wide', shadow: false }); M.sword(q(888, 350), q(944, 304), q(980, 240), -62, 142, 8);
    M.arm(q(850, 362), q(742, 408), [620, 384], 'fist'); }
  R.shadow(600);
  // the rope runs behind his back to the hook
  const EY = Z.add([296, 440], (q => { const l = Math.hypot(...q); return [q[0] / l, q[1] / l]; })([154 - 296, 74 - 440]), 54); U.ropeLine(C, [[154, 74], Z.L2([154, 74], EY, 0.5), EY], 10);
  R.draw({ near: false }); Q4.unlit(() => { R.top('n', ['upper', 'fore']); });
  const BK = Q4.beltHook(C, [296, 440], -31, [154, 74], { w: 26, len: 54 }); U.ropeLine(C, [Z.add(BK.eye, BK.g, 34), Z.add(BK.eye, BK.g, 18), Z.add(BK.eye, BK.g, 4)], 10); for (const k of [16, 23]) { const q = Z.add(BK.eye, BK.g, k); U.ropeLine(C, [[q[0] - 9, q[1] + 2], [q[0] + 9, q[1] - 3]], 7); }
  { const c = [124, 72]; Z.body(C, K.smooth([[98, 26], [150, 26], [160, 72], [146, 112], [102, 112], [88, 72]], true, 0.4), { col: '#7a5638', dark: '#1e120a', lite: '#ffdca8', w: 5, r: 6 }); C.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="31" fill="#6a727a" stroke="#0c0d0e" stroke-width="5"/><circle cx="${c[0]}" cy="${c[1]}" r="22" fill="none" stroke="#d8e0e4" stroke-width="3" opacity="0.7"/>`); const arc = Array.from({ length: 13 }, (_, i) => [c[0] - Math.cos(i / 12 * Math.PI) * 31, c[1] - Math.sin(i / 12 * Math.PI) * 31]); U.ropeLine(C, arc, 10); PV.rivet(C, c, 9, '#a8b0b6'); }
  const sh = () => Z.sideShield(C, [588, 386], 98, 0.3, 5, -1, { lit }); sh(); { const m = R.maceHead_n, w = R.wr_n, v = [(m[0] - w[0]) / 204, (m[1] - w[1]) / 204]; Q4.darkHaft(C, [w[0] - v[0] * 34, w[1] - v[1] * 34], [m[0] - v[0] * 60, m[1] - v[1] * 60], 11); } Z.maceOn(C, R, 1.42);
  Z.clip(C, 'M530,284L614,284L632,300L632,500L530,500Z', sh); Q4.unlit(() => { R.top('f', ['hand']); R.top('n', ['hand']); });
  return C.svg();
};
