'use strict';
// Counterweight (helper C, 2026-12-22). A harbour quay by the crane, whose stone counterpoise hangs behind him. He has reached over a foe's shield and caught its rim behind the flanges of his mace -> he lets all his weight go back -> the foe comes off its feet and flies toward him, its shield first.
// Anchor: the flanges over the shield's top rim, [700, 262]. Layers: quay -> stone -> foe -> him -> mace -> shield.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), Z = require('../parts_bw7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_counterweight', { land: [700, 270] }), L = [720, 60], lit = '#fff2cc'; Z.craneQuay(C);
  // the crane: the stone on one end of the rope, him on the other; it runs over the block at the beam's end
  PV.fbar(C, [[-20, -2], [90, 8], [214, 22]], 34, { pal: { base: '#6e4c32', dark: '#170d07', lite: '#a87c50', edge: '#ffe4b4' }, t: 9, grain: 8, seed: 4 });
  const R = W.him(C, { torso: -34, head: 26 }, { at: [372, 420], scale: 0.86, feet: { n: [500, 562], f: [590, 548] } }, { n: { to: [418, 262], len: 1.4, bend: 1, mace: true, grip: 1, maxBend: 110 }, f: { to: [522, 263], len: 1.45, bend: 1, grip: 1, maxBend: 100 } });
  const bk = R.P('torso', [214, 300]), hk = [R.J('pelvis')[0] - 78, R.J('pelvis')[1] - 34]; void bk; const U = require('../parts_du2'); 
  U.ropeLine(C, [[118, 74], [116, 160], [114, 214]], 10); Z.stoneWeight(C, [102, 330], 128, 150, -3, { bare: true });
  for (const [x, y, l] of [[62, 196, 34], [92, 176, 26], [152, 186, 30]]) Z.line(C, [[x, y], [x, y + l]], 3, '#fff4d8', 0.55);
  { const k = 0.72, M0 = { rim: lit }, q = (x, y) => [x + 12, y - 4]; BM.foeLeg(C, M0, q(956, 460), q(1016, 458), q(1052, 512), 62, k); BM.foeLeg(C, M0, q(946, 474), q(966, 526), q(1004, 564), 130, k);
    const M = Y.foe(C, [q(996, 498), q(954, 436), q(906, 380), q(856, 340), q(830, 326)], k, -1, { L, lit, seed: 8, head: -18, eyes: 'wide', shadow: false }); M.sword(q(888, 350), q(944, 304), q(980, 240), -62, 142, 8);
    M.arm(q(850, 362), q(742, 408), [620, 384], 'fist'); }
  R.shadow(600); R.draw(); R.top('f', ['hand']);
  U.ropeLine(C, [[179, 74], Z.L2([179, 74], hk, 0.5), [hk[0] - 2, hk[1] + 2]], 10); U.ropeLine(C, [[hk[0] - 10, hk[1] - 16], [hk[0] + 8, hk[1] - 12]], 8);
  { const c = [148, 72]; Z.body(C, K.smooth([[122, 26], [174, 26], [184, 72], [170, 112], [126, 112], [112, 72]], true, 0.4), { col: '#7a5638', dark: '#1e120a', lite: '#ffdca8', w: 5, r: 6 }); C.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="31" fill="#6a727a" stroke="#0c0d0e" stroke-width="5"/><circle cx="${c[0]}" cy="${c[1]}" r="22" fill="none" stroke="#d8e0e4" stroke-width="3" opacity="0.7"/>`); const arc = Array.from({ length: 13 }, (_, i) => [c[0] - Math.cos(i / 12 * Math.PI) * 31, c[1] - Math.sin(i / 12 * Math.PI) * 31]); U.ropeLine(C, arc, 10); PV.rivet(C, c, 9, '#a8b0b6'); }
  { const p = hk; C.raw(`<path d="M${p[0] - 6},${p[1] - 4}C${p[0] + 6},${p[1] - 16} ${p[0] + 26},${p[1] - 8} ${p[0] + 22},${p[1] + 10}" fill="none" stroke="#0c0d0e" stroke-width="13" stroke-linecap="round"/><path d="M${p[0] - 6},${p[1] - 4}C${p[0] + 6},${p[1] - 16} ${p[0] + 26},${p[1] - 8} ${p[0] + 22},${p[1] + 10}" fill="none" stroke="#b8c0c6" stroke-width="6.6" stroke-linecap="round"/>`); }
  const sh = () => Z.sideShield(C, [588, 386], 98, 0.3, 5, -1, { lit }); sh(); R.top('n', ['mace']); Z.maceOn(C, R, 1.42);
  Z.clip(C, 'M530,284L614,284L632,300L632,500L530,500Z', sh); R.top('f', ['hand']); R.top('n', ['hand']);
  return C.svg();
};
