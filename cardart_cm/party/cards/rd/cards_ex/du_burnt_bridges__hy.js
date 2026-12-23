'use strict';
// Burnt Bridges (exhaust set; repair 2026-12-22). The timber bridge he came over burns behind him: its middle has fallen in, both broken ends stand charred and alight over the gap -> there is no way back, so he goes forward: off the last sound planks, the rapier at full reach -> home in the foe that waits on the bank.
// Anchor: the rapier's point in the foe's breast. Layers: far rail and beam -> planks -> near beam, posts -> fire, smoke -> bank -> foe -> him, rapier -> the wound.
const K = require('../r2kit'), F7 = require('../parts_fix7'), F1 = require('../parts_fix1'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_burnt_bridges', { land: [880, 280] }), L = [240, 380], lit = '#ffc488'; F7.gorge(C);
  F7.burntBridge(C, { yf: 452, yn: 516, end: 640, gap: [126, 296] });
  // the foe on the bank, an axe in one hand, the other hand thrown up
  C.raw('<ellipse cx="960" cy="500" rx="120" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const M = Y.foe(C, [[966, 500], [964, 424], [956, 344], [938, 276], [922, 238]], 0.76, -1, { L, lit, eyes: 'wide', seed: 6, head: -4, rimW: 3.8 }); M.axe([984, 290], [1056, 330], [1072, 258], -84, 88, 58, -1, 84);
  M.arm([922, 290], [846, 258], [820, 168], 'open');
  const o = { at: [532, 312], scale: 0.86, rot: 12, hide: ['rapier', 'dagger'] }, g = [738, 264], tip = [906, 322], a = U.ang(g, tip);
  const R = U.fit(C, 'duelist', { torso: 20, head: -12, cape: 44, sash: 36 }, o, { n: g, f: [402, 250], feet: { n: [662, 466], f: [388, 446] }, heel: { n: 6, f: 48 }, aimN: a }), hb = R.bbox('hand_n'), p = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2], a2 = U.ang(p, tip), u = [Math.cos(a2 * U.D2), Math.sin(a2 * U.D2)];
  F1.stab(C, tip, u, 0.95, { runs: [[-8, 30, 4.4], [3, 84, 6.2], [13, 46, 4]], rim: lit });
  K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: '#ffb060' }); U.rapier(C, p, a2, Math.hypot(tip[0] - p[0], tip[1] - p[1]) + 3, { k: 1.12, lit: '#ffe8c0' }); R.top(['hand_n']);
  return C.svg();
};
