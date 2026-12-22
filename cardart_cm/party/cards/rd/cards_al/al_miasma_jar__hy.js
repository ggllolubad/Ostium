'use strict';
// Miasma Jar (B+ pass 2026-12-22). The foot of a cellar stair, dark, one lit door above. In front of us a great jar has burst on the flags -> yellow gas boils up out of its broken body and piles against the casks ->
// it has two foes half swallowed, one to the eyes -> at the head of the stair he hauls the door shut on them. Layers: cellar -> door light -> him -> leaf -> gas -> foe -> gas -> foe -> gas -> jar.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_miasma_jar', { land: [420, 430] }), c = A3.cellarStair(C), lit = '#f0e6a0', L = [900, 160], rb = (q, w, sd = 4) => A.ribD(q, w, 40, 0.34, sd), G1 = { body: '#c2ac2c', shade: '#4e400c', lite: '#fff0a0', lx: 0.7 };
  A3.roomDark(C, [880, 190], 150, 900, 0.8);
  const k = c.leaf(68), o = { at: [918, 158], scale: 0.415, hide: ['flask'] }, hd = [986, 126], R = A.fig(C, { torso: -12, head: 0, thigh_n: 12, thigh_f: -18 }, o, { n: [hd[0] - 4, hd[1] + 8], f: [hd[0] - 4, hd[1] - 14] }); PV.log('al_mj', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} k ${k.map(Math.round)}`); K.lit(C, () => R.draw(), { dx: -3, dy: 2, rim: '#fff8d8' });
  A.tube(C, [[hd[0], hd[1] - 30], [hd[0] - 3, hd[1]], [hd[0], hd[1] + 28]], 7, 7, { col: '#5a5650', dark: '#100e0c', lite: '#f0ecd0', w: 3 }); R.top(['hand_n', 'hand_f']);
  A3.gasMass(C, [rb([[560, 470], [440, 400], [300, 370], [120, 380], [-40, 360]], [40, 90, 100, 90, 80]), rb([[360, 390], [330, 280], [380, 180], [340, 100]], [80, 66, 40, 10], 7), rb([[120, 380], [90, 270], [140, 190]], [70, 46, 12], 5), rb([[600, 470], [700, 420], [800, 380]], [40, 34, 10], 3)], { ...G1, seed: 7, op: 0.62, tear: 56, thin: 0.5 });
  E3.stand(C, [196, 590], 0.98, { bend: [-10, 0, 8, 10, 6], dy: [0, 2, 6, 12, 16], face: 1, head: 2, L, lit, eyes: 'wide', seed: 5, glow: 0.3, nearTop: true, near: { el: [-104, -176], wr: [-150, -290], hand: 'open', sh: [-44, -236] }, far: { el: [120, -190], wr: [160, -306], hand: 'open', sh: [60, -238] } });
  A3.gasMass(C, [rb([[600, 500], [480, 480], [330, 470], [160, 500], [-40, 480]], [36, 60, 70, 60, 60]), rb([[270, 480], [244, 380], [290, 300], [262, 240]], [54, 44, 26, 6], 7), rb([[90, 500], [70, 400], [110, 340]], [50, 30, 8], 9)], { ...G1, seed: 12, op: 0.88, tear: 50, thin: 0.55 });
  E3.stand(C, [420, 574], 0.86, { bend: [10, 4, -4, -14, -24], dy: [0, 4, 12, 24, 30], face: -1, head: 14, L, lit, eyes: 'wide', seed: 8, glow: 0.3, nearTop: true, near: { el: [-90, -150], wr: [-140, -84], hand: 'open', sh: [-26, -230] }, far: { el: [116, -150], wr: [190, -170], hand: 'open', sh: [54, -234] } });
  const B = [640, 560]; A3.brokenJar(C, B, 1.06, { part: 'back' });
  A3.gasMass(C, [rb([[B[0], B[1] - 176], [B[0] - 16, B[1] - 222], [B[0] - 70, B[1] - 260], [B[0] - 60, B[1] - 370]], [50, 70, 58, 12], 6), rb([[B[0] - 40, B[1] - 200], [500, 440], [410, 480], [280, 550], [120, 590]], [56, 64, 56, 48, 34], 8), rb([[B[0] + 10, B[1] - 190], [B[0] + 80, B[1] - 210], [B[0] + 134, B[1] - 170]], [36, 30, 8], 3), rb([[470, 480], [440, 390], [470, 330]], [44, 30, 8], 5)], { ...G1, seed: 5, tear: 44, thin: 0.5, deep: 24 });
  A3.brokenJar(C, B, 1.06, { part: 'neck' }); A3.brokenJar(C, B, 1.06, { part: 'front' });
  return C.svg();
};
