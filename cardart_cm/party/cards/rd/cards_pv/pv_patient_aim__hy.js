'use strict';
// Patient Aim. Prone, wide. Chain: the Pursuivant lies flat behind a low broken wall at the left, the bow's fore-end
// resting on its top, his cheek on the stock, holding the aim -> the foe line shuffling closer across the floor at the
// right (four hooded foes, the nearest a step ahead of the rest, darker the further back) -> he waits for the shot
// (+4 if his bow was already Spanned).
// 3D: he lies along the floor, head toward the foes; the figure is the rig turned 84 deg (parts_pv hero o.free, which
// is not clamped to the card's tilt), arms solved by aim() with the butt at his cheek and the tiller level; the floor
// line is his body's measured underside; the wall stands just ahead of his head, its top under the fore-end.
// Layers: floor (fades) -> foes (back to front) -> figure -> wall (over his arms' lower half and the bow's lower edge) ->
// the bow's fore-end over the wall's top.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_patient_aim', { land: [900, 220] });
  P.inkDefs(C);
  const s = 0.75, base = { head: -70, thigh_n: 0, thigh_f: 6, shin_n: 0, shin_f: 4, foot_n: 60, foot_f: 60 }, o = { at: [260, 478], scale: s, rot: 84, free: true, skip: [A.RUN.pavise, A.RUN.guige] };
  const R0 = A.hero(C, base, o), hj = R0.J('head');
  const Q = A.aim(C, base, o, { butt: [hj[0] + 10, hj[1] - 8], deg: 0, ua: [-180, 180, 6], fa: [-160, 40, 6], bend: [-150, 5], wrist: [-180, 180] });
  const R = Q.R, B = Q.B;
  const floorY = Math.max(...R.pts('torso').map(p => p[1])) + 2;
  S.floorFade(C, floorY - 180, { col: '#3e3226', op: 0.88, band: 110 });
  // the foe line, shuffling closer: four hooded foes, the nearest a step ahead and bigger
  for (const [x, h, back, dy] of [[1035, 340, true, -40], [960, 350, true, -36], [885, 360, true, -30], [795, 380, false, -16]]) hy.foe(C, 'stand', { at: [x, floorY + dy], h, back });   // a few strides off, the nearest a step ahead
  R.put();
  // the low wall just ahead of his head, its top under the fore-end
  const rest = B.at(2.6, 17), wx0 = rest[0] - 80, wx1 = rest[0] + 70;
  A.rubbleWall(C, wx0, wx1, x => rest[1] + 2 + 6 * Math.sin(x * 0.07) + (x > rest[0] + 30 ? 12 : 0), floorY + 4, 17);
  R.over(['crossbow', 'hand_f']);
  A.log('pv_patient_aim', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} floor ${Math.round(floorY)} rest ${rest.map(Math.round)}`);
  return C.svg();
};
