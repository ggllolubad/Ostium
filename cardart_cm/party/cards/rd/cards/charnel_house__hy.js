'use strict';
// The Charnel House (hybrid, legendary): behind the foes stands a bone-house with its door open; the sick foes lean
// toward it, one step at a time, as if pulled. The doomsayer stands aside, holding the door's key. Cold light comes from
// inside the door; the foes' shadows fall toward the viewer.
const hy = require('../hy');
const S = require('../scene2');
const { smooth, capsule, f } = require('../kit');
module.exports = () => {
  const C = hy.card('charnel_house', { land: [860, 300] });
  // the bone-house: a squat stone house under a steep roof, its walls set with rows of skulls, the door open and lit
  const H0 = 700, H1 = 1040, ROOF = 90, EAVE = 210, BASE = 470, D0 = 820, D1 = 920;
  C.cel(`M${H0 - 20},${EAVE}L${(H0 + H1) / 2},${ROOF}L${H1 + 20},${EAVE}Z`, '#2a2622', { w: 5, rough: false });
  C.cel(`M${H0},${EAVE}L${H1},${EAVE}L${H1},${BASE}L${H0},${BASE}Z`, '#4a4640', { w: 5, rough: false });
  for (let r = 0; r < 4; r++) for (let x = H0 + 22; x < H1 - 10; x += 30) { if (x > D0 - 20 && x < D1 + 10 && r > 0) continue; const y = EAVE + 26 + r * 50;
    C.raw(`<path d="M${x - 11},${y}a11,12 0 1,1 22,0l-2,8l-18,0Z" fill="#cfc4a8" stroke="#16120e" stroke-width="2"/><circle cx="${x - 4}" cy="${y}" r="3" fill="#16120e"/><circle cx="${x + 4}" cy="${y}" r="3" fill="#16120e"/>`); }
  C.fill(`M${D0},${BASE}L${D0},${EAVE + 80}A${(D1 - D0) / 2},${(D1 - D0) / 2} 0 0,1 ${D1},${EAVE + 80}L${D1},${BASE}Z`, '#d8f0e0');
  S.glow(C, [(D0 + D1) / 2, BASE - 100], 200, '#c8f0d8', 0.55);
  C.cel(`M${D1},${BASE}L${D1},${EAVE + 80}L${D1 + 40},${EAVE + 96}L${D1 + 40},${BASE + 8}Z`, '#3a2a1c', { w: 4, rough: false });
  // the cold light along the ground toward us, and the foes' long shadows on it, cast toward the viewer
  C.fill(`M${D0},${BASE}L${D1},${BASE}L${D1 + 160},612L${D0 - 300},612Z`, '#c8f0d8', 0.18);
  const F0 = [{ pose: 'pulled', x: 520, h: 420, flip: true }, { pose: 'pulled', x: 660, h: 440, flip: true }, { pose: 'doubled', x: 780, h: 380, flip: true }];
  for (const o of F0) C.fill(`M${o.x - 30},610L${o.x + 40},610L${o.x - 60},612L${o.x - 120},612Z`, '#000000', 0.5);
  for (const o of F0) C.fill(smooth([[o.x - 40, 600], [o.x + 40, 600], [o.x - 30, 640], [o.x - 150, 640]], true, 0.4), '#06040a', 0.55);
  const F = S.foes(C, F0);
  // the doomsayer aside, a great iron key in hand
  const RIG = 'hexweaver_doomsayer', O = { at: [200, 420], scale: 0.86, hide: ['handbell', 'staff', 'pin'] };
  let pose = { torso: -4, head: 10, thigh_n: -10, shin_n: 6, thigh_f: 10, shin_f: 2, upperarm_f: 150, forearm_f: -100 };
  pose = S.ik(C, RIG, pose, O, 'n', [330, 320]);
  const R = hy.heroProbe(C, RIG, pose, O); R.draw();
  const k0 = R.J('hand_n'), u = [0.2, 0.98], n = [-u[1], u[0]], at = (k, w) => [k0[0] + u[0] * k + n[0] * w, k0[1] + u[1] * k + n[1] * w];
  C.raw('<g filter="url(#fig)">');
  C.cel(capsule(at(-24, 0), at(120, 0), 7, 7), '#3a3a3e', { w: 3.5, rough: false });
  C.raw(`<circle cx="${f(at(-40, 0)[0])}" cy="${f(at(-40, 0)[1])}" r="20" fill="none" stroke="#16120e" stroke-width="12"/><circle cx="${f(at(-40, 0)[0])}" cy="${f(at(-40, 0)[1])}" r="20" fill="none" stroke="#3a3a3e" stroke-width="6"/>`);
  C.cel(`M${f(at(96, 0)[0])},${f(at(96, 0)[1])}L${f(at(96, -30)[0])},${f(at(96, -30)[1])}L${f(at(110, -30)[0])},${f(at(110, -30)[1])}L${f(at(110, -16)[0])},${f(at(110, -16)[1])}L${f(at(120, -16)[0])},${f(at(120, -16)[1])}L${f(at(120, 0)[0])},${f(at(120, 0)[1])}Z`, '#3a3a3e', { w: 3.5, rough: false });
  C.raw('</g>');
  S.night(C, [[(D0 + D1) / 2, BASE - 60, 420], [R.J('head')[0], R.J('head')[1] + 80, 260]], 0.5);
  return C.svg();
};
