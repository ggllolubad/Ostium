'use strict';
// The Briar Mirror (hybrid, legendary): the mirrorhex stands forward holding up a hand mirror framed in briars; a foe's
// blow lands on the glass and the briars close round its arm, leaving dark Hex marks. She takes the blow herself; the
// arm is caught where it met the glass.
const hy = require('../hy');
const S = require('../scene2');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('briar_mirror', { land: [520, 220] });
  const RIG = 'hexweaver_mirrorhex', O = { at: [250, 430], scale: 0.9, hide: ['mirror', 'handbell', 'staff'] };
  const M = [500, 200];
  let pose = { torso: 8, head: 4, thigh_n: -36, shin_n: 34, thigh_f: 30, shin_f: 4 };
  pose = S.ik(C, RIG, pose, O, 'n', [M[0] - 10, M[1] + 110]);
  const R = hy.heroProbe(C, RIG, pose, O);
  // the foe's blow come down onto the glass: its hand at the glass's far edge
  const F = hy.foeAt(C, 'hack', 'hand', [M[0] + 66, M[1] - 10], { h: 480, feet: 610, F: [[-150, -500], [-262, -500]] });
  R.draw();
  S.handMirror(C, M, 74, 4, { frame: '#2a1e18', glass: '#4a4058' });
  // the briars of the frame, out round the rim and closing on the foe's arm
  const ring = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2; ring.push([M[0] + Math.cos(a) * 92, M[1] + Math.sin(a) * 92]); }
  S.briar(C, ring, { w: 7, thorn: 13, every: 20, seed: 1 });
  const el = F.elbow, hd = F.hand, u = S.unit(hd, el), n = [-u[1], u[0]], coil = [];
  for (let i = 0; i <= 10; i++) { const p = S.lerp(hd, el, i / 10 * 0.9); coil.push([p[0] + n[0] * Math.sin(i * 1.3) * 20, p[1] + n[1] * Math.sin(i * 1.3) * 20]); }
  S.briar(C, [[M[0] + 80, M[1] - 40]].concat(coil), { w: 6, thorn: 12, every: 18, seed: 2 });
  // the Hex marks left on the arm: small dark sigils, violet at the edge
  for (let i = 0; i < 3; i++) { const p = S.lerp(hd, el, 0.25 + i * 0.25); C.raw(`<g transform="translate(${f(p[0] + n[0] * 26)},${f(p[1] + n[1] * 26)})"><path d="M-9,-9L9,9M9,-9L-9,9M0,-12L0,12" stroke="${C.pal[3]}" stroke-width="6" opacity="0.7"/><path d="M-9,-9L9,9M9,-9L-9,9M0,-12L0,12" stroke="#0a0610" stroke-width="3"/></g>`); }
  // where the blow met the glass: a star of cracks
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3, r = 30 + (i % 3) * 16; C.line(`M${M[0] + 40},${M[1] - 14}L${f(M[0] + 40 + Math.cos(a) * r)},${f(M[1] - 14 + Math.sin(a) * r)}`, { w: 2.2, col: '#e8e0f8', op: 0.85 }); }
  return C.svg();
};
