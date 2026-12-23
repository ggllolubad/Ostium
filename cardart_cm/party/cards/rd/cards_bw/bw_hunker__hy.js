'use strict';
// Hunker (batch bw-A, 2026-12-22). A harbour slip in a storm. A wave taller than he is comes in over the slip -> he has gone down low and square behind his door, boots sunk to the ankle in the silt -> it falls on the planks and is parted: white water goes by on both sides of him and leaves him where he was.
// Anchor: the door's near edge, where the wave splits. Repaired the same day: the wave is one mass of water with broken lines of foam along its curl; the door's boards stay dry wood behind the spray; the beacon stands far out at the left. Layers: sky, mole, sea, quay, slip -> wave -> water going by behind -> him -> door -> silt -> foam on the door -> water going by in front.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hunker', { land: [600, 300] }); F2.harbourFar(C);
  const q = [[572, 236], [688, 212], [702, 570], [598, 590]]; F2.bigWave(C, [[574, 214], [580, 320], [590, 460], [600, 590]]);
  // the part that goes by behind him
  Z.runOff(C, [[600, 440], [700, 420], [800, 428], [920, 416], [1040, 428], [1150, 414]], { seed: 5, y1: 540 }); Z.foam(C, [[620, 440], [720, 420], [830, 428], [930, 416], [1040, 428], [1150, 414]], [30, 24, 22, 20, 14, 10], 0, { seed: 8, n: 110, bits: 1.2 }); Z.foam(C, [[900, 498], [1000, 486], [1150, 492]], 7, 5, { seed: 18, n: 30 });
  Z.soft(C, 976, 584, 60, 7, 0.75); const R = W.him(C, { torso: 24, head: -26 }, { at: [886, 402], scale: 0.82, mirror: true, feet: { n: [984, 540], f: [762, 540] } }, { n: { to: [706, 408], len: 1.7, bend: 1 }, f: { to: [716, 300], len: 1.75, bend: 1 } });
  F2.noFists(C, R, () => R.draw()); Z.hisDoor(C, q, { edge: 'r', th: [24, 8], top: [24, 8], kn: 'l', lx: -1 }); OE.overEdge(C, [696, 300], 180, 1.0); OE.overEdge(C, [704, 408], 180, 1.0);
  Z.silt(C, [752, 572], 92, 28, { seed: 6 });
  // the wave on the planks: its head bursts wide on the top corner and is thrown back over itself, low and broad; white churn down the edge
  Z.foam(C, [[300, 160], [390, 122], [470, 118], [530, 150]], 9, 30, { seed: 11, n: 70 });
  // where it meets the boards: torn, in pieces, no column
  for (const [q, w, sd] of [[[[572, 226], [580, 262], [578, 300]], [16, 12, 3], 23], [[[582, 344], [590, 366], [588, 392]], [4, 10, 5], 24], [[[594, 470], [600, 504], [598, 530]], [4, 9, 4], 25]]) Z.foam(C, q, w, 0, { seed: sd, n: 26, s: 0.9, bits: 2 }); Z.spots(C, [590, 320], 0, 110, 90, 22, { seed: 31 });
  Z.foam(C, [[548, 452], [580, 420], [622, 408]], [10, 30, 6], 0, { seed: 12, n: 34, bits: 2.4 }); Z.spots(C, [590, 430], -50, 120, 130, 26, { seed: 19 });
  Z.foam(C, [[546, 596], [590, 574], [650, 582]], [18, 26, 10], 0, { seed: 13, n: 40, bits: 1.4 });
  Z.foam(C, [[470, 128], [530, 128], [580, 160], [628, 206], [668, 214]], 34, 9, { seed: 21, n: 90, s: 1.2, bits: 2.2 }); Z.spots(C, [560, 170], -60, 150, 220, 70, { seed: 5 });
  // the part that goes by in front, breaking low past his boots
  Z.runOff(C, [[330, 644], [440, 612], [560, 566], [700, 590], [880, 604], [1140, 588]]);
  Z.foam(C, [[380, 626], [480, 596], [580, 572], [700, 594], [880, 610], [1140, 592]], 30, 9, { seed: 16, n: 90, bits: 1 });
  Z.spots(C, [590, 430], 0, 100, 120, 26, { seed: 15 });
  return C.svg();
};
