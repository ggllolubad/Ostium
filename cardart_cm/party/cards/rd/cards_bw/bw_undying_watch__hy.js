'use strict';
// Undying Watch (batch bw-b2, 2026-12-22). From the top of a town gate at night. On an iron spike in the battlement sits the skull of the last man who kept it, and somebody still lights a candle in it: the flame stands in its eye, wax has run down the cheek -> its light falls out over the road -> three armed hooded things coming up to the gate have stopped dead at the edge of that light, staring up.
// Anchor: the lit eye. Layers: night, road -> foes far to near -> battlement -> spike -> skull.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_undying_watch', { land: [420, 220] }), L = [440, 190], lit = '#ffc47c'; B4.overGate(C, { pool: [830, 540] });
  const sp = (x, y, k) => [[x, y], [x + 2 * k, y - 98 * k], [x + 10 * k, y - 198 * k], [x + 24 * k, y - 286 * k], [x + 34 * k, y - 330 * k]], F = (x, y, k, o, fn) => { const M = Y.foe(C, sp(x, y, k), k, -1, Object.assign({ L, lit, rimW: 3.4, eyes: 'wide', head: -24 }, o)); fn(M, (a, b) => [x + a * k, y + b * k]); };
  F(760, 470, 0.36, { seed: 4 }, (M, S) => { M.arm(S(-40, -280), S(-120, -250), S(-150, -330), 'open'); M.axe(S(60, -280), S(130, -240), S(150, -320), -80, 60, 40, -1, 40); });
  F(1010, 530, 0.52, { seed: 7 }, (M, S) => { M.sword(S(60, -270), S(130, -190), S(100, -110), 70, 90, 8); M.arm(S(-40, -280), S(-130, -270), S(-160, -360), 'open'); });
  F(850, 604, 0.62, { seed: 9 }, (M, S) => { M.cleaver(S(70, -270), S(150, -210), S(190, -130), 60, -1, 1.1); M.arm(S(-40, -280), S(-130, -240), S(-150, -340), 'open'); });
  C.raw(`<path d="M480,186L1010,420L1130,640L600,640Z" fill="#ffc070" opacity="0.13" filter="url(#soft)"/>`);
  B4.merlons(C, { L: [400, 240], y: 484 });
  A.tube(C, [[356, 424], [357, 340], [358, 250]], 26, 15, { col: '#4a4c52', dark: '#0c0d10', lite: '#ffc880', w: 5 }); C.raw(`<path d="M318,404H396V386Q357,370 318,386Z" fill="#4a4c52" stroke="${INK}" stroke-width="5"/>`);
  B4.watchSkull(C, [400, 180], 2.12, 5);
  return C.svg();
};
