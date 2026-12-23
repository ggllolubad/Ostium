'use strict';
// Catherine Wheel (repair 2026-12-22). Execution hill at dawn: he has the great spiked breaking wheel on his back and wades among the foes, turning so that
// their blows fall on it -> one axe is lodged in the rim, a club bursts to splinters on a spoke. Anchor: the wheel. Layers: sky, hill -> far foe
// (club) -> him -> wheel over his back -> fists on it -> axe in the rim -> near foe hauling on it -> splinters.
const K = require('../r2kit'), LV = require('../parts_lvb'), OE = require('../parts_grip'), F2 = require('../parts_fix2'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_martyrdom', { land: [560, 260] }), L = [250, 330], lit = '#ffc890', H = W.execHill(C, { sun: [214, 356] });
  H.ground();
  const wc = [606, 256], o = { at: [452, 372], scale: 0.9, mirror: true, feet: { n: [548, 562], f: [352, 560] } };
  // the club man, beyond the wheel
  const hit = [690, 208], FO = { spine: [[866, 560], [872, 480], [866, 396], [842, 330], [824, 296]], k: 0.9, face: -1, head: 14, L, lit, eyes: 'wide', seed: 6, glow: 0.2, far: { el: [930, 420], wr: [960, 500], hand: 'open', sh: [880, 370] }, near: { el: [866, 250], wr: [806, 164], hand: 'fist', sh: [846, 350] } };
  const R = W.him(C, { torso: 26, head: 2 }, o, { n: { to: [518, 124], len: 1.4, bend: -1 }, f: { to: [276, 296], len: 1.45, bend: 1, grip: 100 } });
  R.shadow(606); PV.cloak(C, FO);
  C.raw('<g filter="url(#fig)">'); const V = W.breakingWheel(C, wc, 186, { sq: 0.62, a: 14, lx: -1, lit, depth: [20, -4], tooth: 0.3 }); C.raw('</g>'); LV.whole(C, {}, () => F2.noFists(C, R, () => R.draw(), ['n']));
  // he is under it: its near rim passes over his back again
  LV.still(C, () => F2.noFists(C, R, () => R.top('n', ['fore', 'hand'], true), ['n'])); OE.overEdge(C, V.rim(210, 1.02), 52, 1.0);
  W.club(C, [806, 164], [716, 196], { W: 21, split: 74, seed: 5 }); PV.cloak && 0; W.chips(C, hit, -60, 17, { spread: 200, R: 120, seed: 8 });
  hy.regrip(C, [806, 164], [-0.94, 0.33]);
  // the axe, sunk in the rim, its owner hauling
  const bite = V.rim(30, 0.9), AW = 84, ud = [-0.62, -0.785], nd = [ud[1], -ud[0]], eye = [bite[0] - nd[0] * AW, bite[1] - nd[1] * AW], ha = [eye[0] - ud[0] * 176, eye[1] - ud[1] * 176], at = t => [ha[0] + (eye[0] - ha[0]) * t, ha[1] + (eye[1] - ha[1]) * t];
  W.battleAxe(C, ha, eye, { sd: -1, W: AW }); { const g = V.rim(40, 0.86), g2 = V.rim(20, 0.86), m = V.rim(30, 0.8); C.raw(`<path d="M${g.map(f)}Q${m.map(f)} ${g2.map(f)}Q${V.rim(30, 0.93).map(f)} ${g.map(f)}Z" fill="#7a5636" stroke="${INK}" stroke-width="4"/><path d="M${V.rim(46, 0.88).map(f)}L${V.rim(38, 0.92).map(f)}M${V.rim(22, 0.92).map(f)}L${V.rim(12, 0.87).map(f)}" stroke="#0a0604" stroke-width="5" stroke-linecap="round"/>`); } W.chips(C, bite, 60, 7, { spread: 160, R: 60, seed: 3, big: 0.8 });
  PV.cloak(C, { spine: [[1010, 650], [1030, 570], [1034, 480], [1016, 400], [1000, 360]], k: 1.1, face: -1, head: 4, L, lit, eyes: 'slit', seed: 9, glow: 0.2, far: { el: [920, 500], wr: at(0.42), hand: 'fist', sh: [980, 440] }, near: { el: [930, 590], wr: at(0.08), hand: 'fist', sh: [1004, 470] }, nearTop: true });
  return C.svg();
};
