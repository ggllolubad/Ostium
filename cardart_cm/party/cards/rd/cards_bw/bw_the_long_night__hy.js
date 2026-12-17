'use strict';
// The Long Night. Chain: the torch is driven into the snow at the camp's edge and burns on through the night: a real
// flame on its pitch-soaked head, its light a warm pool on the snow -> the cold presses in all round it: rime creeps up
// its haft, icicles hang under its head, frost lies on the snow up to the edge of the light -> out in the dark the eyes
// wait; the one foe that came close and struck stands crusted with frost (each strike: Frost, then Volatile Water).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_the_long_night', { land: [520, 300], course: 'frost' }); P.inkDefs(C);
  K.eyes(C, [[110, 260, 1, 0.8], [210, 470, 1.3, 0.9], [960, 150, 0.7, 0.6], [330, 110, 0.6, 0.5], [800, 120, 0.6, 0.5]]);
  const id = 'bw_the_long_night', h = 520, rot = 12, foot = P.objFr(id, [0, 0], h, rot, [0.92, 0.95]), at = [500 - foot[0], 604 - foot[1]], Fr = q => P.objFr(id, at, h, rot, q), top = Fr([0.2, 0.02]);   // its foot driven into the snow at x 500
  // the warm pool of light on the snow, then the snow
  C.raw(`<ellipse cx="${f(at[0])}" cy="590" rx="330" ry="40" fill="#ffc870" opacity="0.35" filter="url(#soft2)"/>`);
  C.glow(top[0], top[1] + 20, 260, '#ffb050', 0.45);
  P.drift(C, 150, 800, 602, 30);
  K.obj(C, id, { at, h, rot });
  P.rimeOn(C, id, at, h, rot, 'left', 0.45, 0.95, 9); P.rimeOn(C, id, at, h, rot, 'right', 0.45, 0.95, 9);
  P.iciclesUnder(C, id, at, h, rot, 0, 1, 34, { keep: (x, y) => y < 0.3 });
  // the flame: the game's own fire on its head
  C.raw(FX.impact(C.r, 'fire', [top[0] + 10, top[1] + 10], 70, { dir: [0.2, -1] }));
  P.puffs(C, [top[0] + 20, top[1] - 100], 120, { w: 30, n: 5, drift: 0.4, col: '#6a645c', shade: '#1a1612', op: 0.55 });
  const F = hy.foe(C, 'recoil', { at: [900, 610], h: 460 }); P.frostFoe(C, F, 16);
  P.drift(C, 760, 1060, 604, 22);
  P.snow(C, 30);
  return C.svg();
};
