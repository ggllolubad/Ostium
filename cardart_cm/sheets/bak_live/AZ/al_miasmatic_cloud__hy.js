'use strict';
// Miasmatic Cloud (B+ pass 2026-12-22). A plague street by grey daylight, doors boarded. From close to us he swings an iron smoke-pot out in its cradle -> the smoke pours off it and drops -> one low rolling bank,
// torn along its top, crosses the street through three foes, each hidden to a different height. Layers: street -> far foe -> cloud -> middle foe -> cloud -> near foe -> cloud -> him -> pot -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_miasmatic_cloud', { land: [440, 430] }), c = A3.plagueDay(C, { v: [470, 268] }), lit = '#eef0cc', L = [470, 60], rb = (q, w, sd = 4) => A.ribD(q, w, 40, 0.34, sd), G1 = { body: '#8a9a62', shade: '#34402a', lite: '#eef4cc', lx: -0.2 };
  const F = [716, 262], a = -30, o = { at: [900, 420], scale: 1.12, mirror: true, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 10, head: 4, thigh_n: 20, shin_n: 12, thigh_f: -30, shin_f: 20 }, o, { f: F, n: [860, 372] }); PV.log('al_mc', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`);
  E3.stand(C, [520, 432], 0.5, { bend: [0, 0, 2, 4, 6], face: 1, head: 6, L, lit, eyes: 'wide', seed: 8, glow: 0.3, near: { el: [-104, -190], wr: [-140, -290], hand: 'open' }, far: { el: [110, -180], wr: [130, -280], hand: 'open' } });
  A3.gasMass(C, [rb([[640, 420], [520, 416], [420, 420], [300, 410]], [20, 34, 36, 16])], { ...G1, seed: 4, op: 0.8, tear: 26, thin: 0.5, deep: 14 });
  E3.stand(C, [346, 508], 0.72, { bend: [0, 0, 6, 16, 24], dy: [0, 0, 2, 8, 12], face: 1, head: 14, L, lit, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [-90, -150], wr: [-104, -50], hand: 'open' }, far: { el: [104, -200], wr: [60, -300], hand: 'open' } });
  A3.gasMass(C, [rb([[660, 470], [500, 480], [340, 480], [180, 470], [20, 480]], [30, 44, 46, 50, 40]), rb([[400, 480], [380, 400], [410, 350]], [40, 26, 6], 6), rb([[240, 470], [250, 390], [226, 330]], [40, 28, 8], 8)], { ...G1, seed: 9, op: 0.9, tear: 40, thin: 0.52, deep: 20 });
  E3.stand(C, [130, 600], 1.0, { bend: [0, 2, 8, 20, 30], dy: [0, 0, 4, 10, 14], face: 1, head: 6, L, lit, eyes: 'wide', seed: 5, glow: 0.3, nearTop: true, near: { el: [-96, -150], wr: [-120, -60], hand: 'open', sh: [-36, -236] }, far: { el: [130, -160], wr: [186, -96], hand: 'open', sh: [66, -238] } });
  K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit }); PV.halo(C, [640, 380], 88, 0.35, '#f4f4d0'); const T = A3.smokePot(C, F, a, 1.05, { lx: -1 }); R.top(['hand_f']);
  A3.gasMass(C, [rb([T.mouth, [T.mouth[0] - 62, T.mouth[1] - 24], [T.mouth[0] - 128, T.mouth[1] + 40], [T.mouth[0] - 150, T.mouth[1] + 130]], [16, 30, 40, 56], 3)], { ...G1, seed: 3, tear: 24, thin: 0.42, deep: 14 });
  A3.gasMass(C, [rb([[600, 520], [480, 552], [340, 556], [180, 560], [-40, 550]], [40, 62, 56, 66, 60]), rb([[430, 550], [450, 470], [420, 420]], [44, 28, 6], 5), rb([[110, 560], [80, 470], [130, 410]], [54, 34, 8], 7), rb([[250, 560], [280, 490], [262, 440]], [44, 26, 6], 9), rb([[620, 540], [720, 580], [800, 600]], [34, 26, 8], 2)], { ...G1, seed: 5, tear: 48, thin: 0.52 });
  return C.svg();
};
