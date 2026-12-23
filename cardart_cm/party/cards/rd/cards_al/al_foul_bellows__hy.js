'use strict';
// Foul Bellows (B+ pass 2026-12-22). A tanner's yard, hides drying. He throws his weight on a huge pair of bellows, both arms on its boards at chest height, the nozzle down at the ground ahead -> the foul gas hits the
// stones and spreads low -> it rolls over the knees of three foes, tears, and climbs the first. Layers: yard -> far gas -> far foes -> gas -> first foe -> near gas -> him -> bellows -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), AZ = require('../parts_alz'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_foul_bellows', { land: [700, 470] }), c = A3.tanYard(C), wall = AZ.stoneWall(C, 470, 660, 158, 382, { seed: 6 }), lit = '#e4e6a8', L = [420, 120];
  const o = { at: [184, 366], scale: 0.98, hide: ['flask', 'apron'] }, U = [292, 200], D = [306, 306], N = [474, 392], R = M4.man(C, { torso: 14, head: 6, thigh_n: 22, shin_n: 16, thigh_f: -36, shin_f: 24 }, { ...o, fore: [1, 1.3], lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: D, grip: 208 }, f: { to: U, grip: 220, front: true } });
  const G1 = { body: '#a9a83a', shade: '#3e4414', lite: '#f0f09c' }, rb = (q, w, sd = 4) => A.ribD(q, w, 40, 0.3, sd);
  A3.gasMass(C, [rb([[640, 470], [800, 462], [960, 466], [1160, 452]], [20, 46, 56, 60]), rb([[900, 470], [930, 380], [900, 310]], [50, 34, 10], 6), rb([[1090, 460], [1110, 360], [1080, 280]], [44, 30, 8], 8)], { ...G1, seed: 9, op: 0.6, tear: 40, thin: 0.5 });
  E3.stand(C, [1046, 536], 0.68, { bend: [0, 0, 4, 10, 18], face: -1, head: 10, L, lit, eyes: 'wide', seed: 8, glow: 0.3, near: { el: [-96, -170], wr: [-120, -90], hand: 'open' }, far: { el: [96, -210], wr: [80, -330], hand: 'open' } });
  E3.stand(C, [896, 560], 0.8, { bend: [0, 6, 14, 22, 28], dy: [0, 0, 4, 8, 10], face: -1, head: 6, L, lit, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [-96, -170], wr: [-116, -60], hand: 'open' }, far: { el: [120, -160], wr: [130, -60], hand: 'open' } });
  A3.gasMass(C, [rb([[690, 540], [820, 520], [960, 526], [1160, 500]], [16, 40, 50, 56]), rb([[900, 530], [872, 440], [896, 380]], [46, 30, 8], 6)], { ...G1, seed: 14, op: 0.85, tear: 44, thin: 0.54 });
  E3.stand(C, [728, 590], 0.94, { bend: [16, 4, -4, 10, 26], dy: [0, 2, 8, 14, 18], face: -1, head: -4, L, lit, eyes: 'wide', seed: 5, glow: 0.3, nearTop: true, near: { el: [-108, -210], wr: [-124, -330], hand: 'open', sh: [-40, -236] }, far: { el: [120, -160], wr: [130, -50], hand: 'open', sh: [70, -238] } });
  A2.shadow(C, 190, 590, 220, 16); R.put();
  const T = A.bellows(C, N, U, D).tip; R.put({ arms: true });
  // out of the nozzle, onto the stones, and away low
  A3.gasMass(C, [rb([[T[0] - 2, T[1] - 2], [T[0] + 30, T[1] + 34], [T[0] + 76, T[1] + 84]], [7, 20, 40])], { ...G1, seed: 3, tear: 15, deep: 8, thin: 0.36, fx: 0.016, fy: 0.024 });
  A3.gasMass(C, [rb([[T[0] + 40, T[1] + 80], [660, 560], [760, 572], [900, 580], [1040, 576], [1170, 560]], [26, 54, 56, 50, 58, 60]), rb([[700, 560], [676, 470], [716, 390], [690, 330]], [60, 46, 26, 6], 6), rb([[820, 570], [846, 500], [824, 440]], [44, 30, 8], 7), rb([[800, 560], [872, 506], [930, 486], [980, 520]], [30, 44, 40, 24], 11), rb([[600, 590], [540, 596], [500, 604]], [30, 18, 6], 3)], { ...G1, seed: 5, tear: 50, thin: 0.55, deep: 22 });
  return C.svg();
};
