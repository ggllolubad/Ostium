'use strict';
// Glamour (turn_the_glass; hx-b3 2026-12-22). A strolling players' stage by night, footlights lit. Leaning out from behind the curtain she has just tied a painted player's mask over the foe's face and lets the ribbon go -> seeing whatever it shows, the foe swings with all its strength -> into the foe beside it, its own fellow, whose hand comes up too late.
// Anchor: the mask. Layers: stage -> struck foe -> masked foe -> mask, ribbon -> cleaver in the wound -> her -> curtain -> her hand on it -> footlights.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), O = require('../parts_or2'), T3 = require('../parts_du3'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('turn_the_glass', { land: [560, 260] }), L = [560, 560], lit = '#ffcf90', S = H.carnivalStage(C);
  const V = Y.foe(C, [[872, 700], [878, 590], [880, 490], [882, 392], [870, 330]], 1.0, -1, { L, lit, eyes: 'wide', seed: 8, head: -16, rimW: 4 }); V.arm([936, 404], [1000, 470], [1004, 372], 'open', true); 
  const M = Y.foe(C, [[446, 700], [452, 580], [470, 460], [500, 360], [528, 300]], 1.1, 1, { L, lit, eyes: 'none', seed: 5, head: 0, rimW: 4.2 });
  // the ribbon round the hood to a bow at its back, tails loose
  const h = M.headC, rb = (q, w) => { X.line(C, q, w + 5, INK); X.line(C, q, w, '#c03a2c'); X.line(C, q.map(p => [p[0], p[1] - w * 0.25]), w * 0.25, '#ffb090', 0.8); }; rb([[h[0] + 4, h[1] - 22], [h[0] - 32, h[1] - 16], [h[0] - 62, h[1] + 2]], 11); { const b = [h[0] - 64, h[1] + 4]; rb([b, [b[0] - 22, b[1] + 30], [b[0] - 12, b[1] + 62], [b[0] - 30, b[1] + 92]], 10); rb([b, [b[0] - 4, b[1] + 28], [b[0] + 10, b[1] + 50], [b[0] + 4, b[1] + 80]], 9); for (const d of [-1, 1]) X.body(C, smooth([b, [b[0] - 26, b[1] + d * 10 - 14], [b[0] - 40, b[1] + d * 22 - 6], [b[0] - 26, b[1] + d * 22 + 4]], true, 0.8), { col: '#c03a2c', dark: '#4a0c0a', lite: '#ffb090', w: 4, r: 5 }); C.raw(`<circle cx="${b[0]}" cy="${b[1]}" r="8" fill="#d84a38" stroke="${INK}" stroke-width="4"/>`); }
  H.paintedMask(C, [h[0] + 40, h[1] + 14], 58, 84, 8, 1);
  const cv = M.cleaver([540, 400], [664, 440], [716, 322], 30, -1, 1.25); U.LOG('glam ' + JSON.stringify([cv.bite, cv.edge]));
  { const b = [[790, 430], [826, 446], [862, 448]]; T3.slit(C, b, 10); for (const [q, w, k] of [[[[806, 440], [800, 480], [806, 524]], 7, 1], [[[830, 448], [834, 500], [828, 566]], 9, 2], [[[850, 450], [852, 478], [848, 506]], 6, 3]]) H.bloodRun(C, q, w, k); for (const [x, y, r, a] of [[768, 440, 8, 160], [742, 430, 6, 175], [752, 466, 7, 150], [716, 452, 5, 165], [780, 480, 6, 130], [728, 486, 5, 150]]) H.flung(C, [x, y], r, a, { col: '#ae1f15', ink: '#2c0403', dot: '#ffd0c0' }); }
  const o = { at: [150, 470], scale: 1.2, hide: ['pin', 'poppet', 'hand_f', 'upperarm_n', 'forearm_n', 'hand_n'] }, gn = [118, 392], gf = [384, 296], R = U.fit(C, 'hexweaver', { torso: 14, head: 2 }, o, { n: gn, f: gf }); K.lit(C, () => { R.draw(); require('../parts_hxu').palm6(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')) + 10, 1.2, { palm: true }); }, { dx: 7, dy: 4, rim: lit });
  S.curtain(-1); S.lights();
  return C.svg();
};
