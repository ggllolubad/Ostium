'use strict';
// Deep Pressure (WB, 2026-12-22). The canons' choir in the crypt under the sunken cathedral. The Vessel presses both palms down in the air -> the vault breaks and black water comes through it in one column on the foe -> it goes down on its knee, its plates dent in under the weight.
// Layers: crypt -> hole -> column behind -> foe, plates -> column in front of its back, crown -> him. Anchor: the column on the dented plates.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M4 = require('../parts_ve4'), A5 = require('../parts_al5'), W5 = require('../parts_bw5'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_drowned_deep_pressure', { land: [420, 360] }), rim = '#b8f0d4';
  const c = H.choirCrypt(C, {}); c.ribs([[-5.4, -1.75, 4.2, 4.2, 22], [-1.75, 1.95, 4.2, 4.2, 22], [1.95, 5.6, 4.2, 4.2, 22]]); c.pillar(-1.75, 4.2); c.pillar(1.95, 4.2); c.flood({});
  H.vaultHole(C, 268, 560, 74); PV.halo(C, [420, 330], 330, 0.35, '#8ce0c0');
  const dk = ['#a8e4d0', '#1b4a42', '#020807'];
  H.pour(C, [[318, 20, 300, 420, 20], [350, 26, 338, 410, 44], [402, 30, 392, 400, 66], [456, 30, 462, 400, 70], [508, 26, 522, 410, 42], [538, 18, 566, 430, 16]], { cols: dk, join: 0.5, seed: 7 });
  G.shade(C, 450, 590, 200, 16, 0.8); H.rings(C, [450, 586], 200, 0.14, 2, { w: 4 });
  const lit = '#a8ecd0', k = 0.98;
  H.armed(C, { col: '#0a0d0c', rim: lit }, [470, 424], [596, 424], [640, 372], k * 0.9, -90, { kind: 'axe', L: 80, back: 240, side: 1, W: 62 });
  const M0 = { col: '#0a0d0c', rim: lit }; BM.foeLeg(C, M0, [440, 548], [572, 508], [560, 572], 4, 1.0, { boot: '#232c2c' });
  const M = PV.cloak(C, { spine: [[404, 606], [402, 552], [406, 492], [420, 434], [432, 390]], k, w: [150, 134, 112, 98, 44], face: 1, head: 16, L: [760, 240], lit, glow: 0.16, eyes: 'wide', shadow: false, seed: 5 });
  const at = M.at;
  H.dentPlate(C, [at(24.4, -0.96), at(25.4, -0.4), at(24.6, 0.5), at(22, 0.96), at(17, 0.9), at(13.4, 0.66), at(12.4, 0), at(13.4, -0.7), at(18, -0.98)], [[...at(20.4, -0.18), 52, -14, 0.8]], { rv: [at(23.4, 0.6), at(14.4, 0.5), at(14.6, -0.6), at(23, -0.78)], seed: 4, col: '#74888a' });
  H.line(C, [at(16.6, -0.94), at(15.8, -0.3), at(16.8, 0.2), at(15.6, 0.84)], 5, '#050908'); H.line(C, [at(16.2, -0.92), at(15.3, -0.3), at(16.3, 0.2), at(15.1, 0.8)], 2.4, '#d8f4e8', 0.7);
  H.barnacles(C, [at(21, -0.86), at(18.6, -0.9), at(16, -0.8), at(13.6, -0.6)], 24, { seed: 5, n: 11 }); H.barnacles(C, [at(23, 0.7), at(21, 0.86)], 18, { seed: 8, n: 5 }); H.barnacles(C, [at(4, 0.5), at(2, 0.8)], 22, { seed: 9, n: 6 });
  const cw = { cols: ['#e0fff0', '#4c9c88', '#04120f'] }, h0 = M.H(-30, -150), sl = at(24.6, -0.7);
  const sL = H.topOf(M, 318, 404, 9, 2), hd = [[-74, -112], [-67, -150], [-47, -178], [-22, -172], [10, -154], [42, -132], [60, -104]].map(q => M.H(...q)), ap = hd[2]; void h0; void sl;
  H.crownLow(C, [ap[0], ap[1] + 10], 56, 96, { n: 10, ...cw, seed: 3 }); H.crownLow(C, [sL[2][0], sL[2][1] + 6], 44, 74, { n: 5, ...cw, seed: 6 });
  const fo = { lite: '#eafff4', mid: '#a8d8c4', deep: '#2c6c5c' }; W5.foam(C, sL, 9, 10, { ...fo, n: 40, seed: 4 }); W5.foam(C, hd, 7, 6, { ...fo, n: 46, seed: 6 });
  G.spray(C, [sL[0][0], sL[0][1]], 14, 150, -170, -120, { seed: 4, z: 6, x: 20, col: '#d8fff0' }); G.spray(C, [ap[0] + 50, ap[1]], 14, 150, -60, -10, { seed: 7, z: 6, x: 20, col: '#d8fff0' });
  A5.foeArm(C, M, at(23.4, 0.6), [556, 494], [640, 446], k * 0.92, { hand: null }); PV.gripFist(C, [640, 446], [0, -1], k * 0.92, { col: M.col, rim: M.rim, op: 0.95 });
  for (const [x, y, z, t] of [[300, 178, 24, 20], [574, 128, 20, -30], [594, 262, 13, 50]]) { const u = t * Math.PI / 180, Q = (a, b) => [x + (a * Math.cos(u) - b * Math.sin(u)) * z, y + (a * Math.sin(u) + b * Math.cos(u)) * z]; H.body(C, H.PL([Q(-1.2, -0.7), Q(0.9, -0.8), Q(1.3, 0.1), Q(0.8, 0.8), Q(-0.9, 0.7), Q(-1.3, 0)]), { col: '#74907e', dark: '#0c1614', lite: '#d8ffe8', w: 4.4, r: 6 }); }
  const R = M4.monk(C, { torso: 7, head: 8 }, { at: [930, 332], scale: 0.8, mirror: true, lit: { dx: 5, dy: 4, rim } }, { n: { to: [782, 350], open: true, view: 'back', point: 172, bend: 1, len: 1.1, spread: 0.1, hand: 84 }, f: { to: [766, 266], open: true, view: 'back', point: 176, bend: 1, len: 1.15, spread: 0.1, hand: 80 } });
  G.shade(C, 930, 584, 120, 13); R.draw(); return C.svg(); };
