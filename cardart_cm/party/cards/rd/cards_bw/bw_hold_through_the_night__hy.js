'use strict';
// Nightwatch (batch bw-B2, 2026-12-22). A bare hilltop in deep snow over a sleeping village. One sky: the last of the sunset at the left, full night at the right -> all through it he has stood here with his door on its foot before him, both hands on it, and the snow has come up to his knees; he and the door are one dark shape with the moon along its edge
// -> on the door's hook one small horn lantern burns. Anchor: the lantern. Layers: sky, valley, hill -> him + door (nightShape) -> drift over his shins -> lantern, its light on the boards and the snow.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hold_through_the_night', { land: [700, 260] }); const H = B.watchHill(C, { moon: [1000, 112] });
  let R; B.nightShape(C, () => {
    R = W.him(C, { torso: 1, head: -2 }, { at: [590, 316], scale: 0.79, feet: { n: [566, 528], f: [622, 530] } }, { n: { to: [686, 256], len: 1.3, bend: 1, grip: 86 }, f: { to: [690, 196], len: 1.3, bend: 1, grip: 86 } });
    R.draw({ near: false }); X.frontDoor(C, [[688, 122], [802, 138], [806, 536], [686, 556]], { th: 22, seed: 6 }); G2.overEdge(C, [668, 194], 0, 0.92); R.top('n', ['upper', 'fore'], true); G2.overEdge(C, [667, 262], 0, 0.95);
    // the hook: a forged arm off the door's edge
    B.line(C, [[790, 178], [824, 172], [848, 160], [860, 164], [862, 178]], 10, '#000'); B.line(C, [[796, 206], [822, 190], [840, 168]], 8, '#000'); }, { d: [-4, 3] });
  // the lantern and what it lights: the edge of the boards, his nearer gauntlet's side, the snow below
  B.clip(C, B.PL([[688, 122], [802, 138], [806, 536], [686, 556]]), () => { PV.halo(C, [840, 236], 190, 0.95, '#ff9c3c'); PV.halo(C, [822, 236], 80, 0.6, '#ffd080'); });
  B.hornLantern(C, [861, 176], 0.92); PV.halo(C, [856, 520], 170, 0.7, '#ffb050');
  // snow to the knees: a drift heaped against him and the door, longer on the lee side
  const top = [[180, 660], [300, 604], [420, 556], [520, 500], [560, 474], [606, 480], [650, 470], [700, 496], [770, 504], [820, 500], [880, 528], [1000, 566], [1130, 620], [1200, 660]]; C.raw(`<path d="${smooth(top, false, 0.9)}L1200,670H180Z" fill="${B.lin(C, [[0, '#9c94bc'], [0.35, '#88a4dc'], [0.68, '#f0c08c'], [0.78, '#a8b0d8'], [1, '#4468b4']], [330, 0, 1080, 0])}"/>`); C.raw(`<path d="${smooth(top.map(p => [p[0], p[1] + 44]), false, 0.9)}L1200,700H180Z" fill="#4c68ac" opacity="0.5" filter="url(#soft)"/>`); B.line(C, top, 5, '#f4f8ff', 0.9);
  for (const q of [[[520, 540], [580, 530], [650, 534]], [[690, 548], [760, 540], [840, 548]], [[440, 576], [520, 566], [610, 572]], [[720, 584], [820, 574], [920, 584]]]) B.line(C, q, 3, '#f0f4ff', 0.5);
  // the lantern finds the near edge of his helm and the visor's ridge
  B.nightShape(C, () => R.only(['head']), { d: [-3, 0], rim: '#ffb45c', k: 0.24 });
  // snow lying on his shoulders, his helm, the door's top
  W.settle(C, () => R.only(['head']), 9, { seed: 4 }); W.crust(C, [[676, 128], [690, 121], [746, 129], [802, 138]], 9, { seed: 5 });
  return C.svg();
};
