'use strict';
// Witch's Bridle (pv-b, third picture, 2026-12-22). A farrier's yard at dusk, the forge open and red at the right. Close to us a big pale grey horse in a leather bridle, the iron bit hot in its mouth; it snorts smoke and embers -> the Pursuivant stands at its neck, quiet, one hand on the cheek strap -> far across the yard two armed foes come on with their robes alight, and the blue wards round them are crumbling into sparks.
// Anchor: the horse's head. Layers: yard -> far foes -> horse -> him -> hand on the strap -> breath.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S2 = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_witchs_bridle', { land: [440, 330] }), lit = '#ffb870'; Z.forgeYard(C);
  // far off: two foes, alight, their wards going
  for (const [x, y, k, w, sd] of [[92, 474, 0.42, 'axe', 4], [246, 440, 0.35, 'sword', 6]]) { PV.halo(C, [x, y - 150 * k], 260 * k, 0.8, '#ff8a34'); const M = Y.foe(C, [[x - 34 * k, y], [x - 26 * k, y - 98 * k], [x - 10 * k, y - 188 * k], [x + 18 * k, y - 262 * k], [x + 38 * k, y - 304 * k]], k, 1, { L: [560, 300], lit: '#ffa850', eyes: 'wide', seed: sd, rimW: 2.8, glow: 0.05, wind: 0.5, head: 2 }); if (w === 'axe') M.axe([x - 14 * k, y - 250 * k], [x - 70 * k, y - 300 * k], [x - 66 * k, y - 390 * k], -66, 130 * k, 110 * k, 1, 70 * k); else M.sword([x - 14 * k, y - 250 * k], [x - 70 * k, y - 300 * k], [x - 64 * k, y - 384 * k], -64, 230 * k, 9); M.arm([x + 14 * k, y - 236 * k], [x + 74 * k, y - 190 * k], [x + 130 * k, y - 216 * k], 'open'); Z.burning(C, [[x - 20 * k, y - 6 * k, 170 * k, 60 * k, -16], [x - 30 * k, y - 190 * k, 130 * k, 30 * k, -20]], sd); PV.wardEgg(C, [x - 4 * k, y - 210 * k], 176 * k, 262 * k, { open: [-70, 96], seed: sd, cracks: 4 }); PV.wardPlates(C, [[x + 120 * k, y - 380 * k, 26 * k], [x + 156 * k, y - 290 * k, 22 * k], [x + 90 * k, y - 470 * k, 22 * k], [x + 150 * k, y - 120 * k, 22 * k], [x - 130 * k, y - 190 * k, 22 * k], [x + 10 * k, y - 520 * k, 18 * k]]); for (let i = 0; i < 9; i++) PV.fleck(C, [x + (70 + i * 17 % 120) * k, y - (60 + i * 53) * k], 2, [0.2, -1], 3); }
  const p = [668, 116], Q = Z.horseHead(C, p, 0.98, 40), chk = Q(150, 72);
  const R = Z.him(C, { torso: 2, head: 4 }, { at: [872, 500], scale: 1.0, mirror: true }, { f: chk, n: [770, 404] }, { lit, dx: 5 }); R.put(); PV.log('wb', JSON.stringify([chk, Q(392, 42)]));
  { const b = Q(330, 118), g = R.fistAt('n'); Z.strap(C, [b, [b[0] + 60, b[1] + 60], [(b[0] + g[0]) / 2 + 10, g[1] + 52], [g[0] - 50, g[1] + 26], [g[0] - 2, g[1] - 2], [g[0] + 6, g[1] + 34], [g[0] - 2, g[1] + 78]], 15, { col: '#7a4428', seed: 9 }); }
  R.over(['hand_n']); R.over(['forearm_f', 'hand_f']);
  Z.snort(C, Q(400, 44), [-1, 0.42], 250);
  return C.svg();
};
