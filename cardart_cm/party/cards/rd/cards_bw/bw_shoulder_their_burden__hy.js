'use strict';
// Yoke (live repair 2026-12-22). A long uphill road: he strides up it with a plain straight carrying pole across his shoulder behind the helm, a full grain sack hung by a rope at each end, both hands on the pole
// -> behind him the duelist and the alchemist, who had carried them, walk upright and easy. Anchor: the pole on his shoulder.
// Layers: hills, road -> companions -> sacks, pole -> him -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), F5 = require('../parts_fix5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_shoulder_their_burden', { land: [900, 240] }), H = W.hillRoad(C), sh0 = (x, w, y) => C.raw(`<ellipse cx="${x}" cy="${f(y || H.y(x) + 8)}" rx="${w}" ry="11" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  sh0(118, 66); sh0(272, 66);
  const a = A.fig(C, { torso: -4, head: -6 }, { cls: 'alchemist', at: [116, 370], scale: 0.73, hide: ['flask'] }, { n: [182, 390], f: [62, 378] }); K.lit(C, () => a.draw());
  const d = A.fig(C, { torso: -6, head: -4 }, { cls: 'duelist', at: [276, 350], scale: 0.73, hide: ['rapier', 'dagger'] }, { n: [350, 262], f: [230, 358] }); K.lit(C, () => d.draw());
  const o = { at: [712, 306], scale: 0.82, feet: { n: [604, 488], f: [804, 446] } }, pose = { torso: 5, head: 0 };
  const R0 = W.him(new (require('../kit').Card)('x', { back: false }), pose, o, { n: { to: [760, 200] } }), s = R0.sh_n, n = [s[0] - 256, s[1] - 36], e = [s[0] + 264, s[1] - 14], at = t => [n[0] + (e[0] - n[0]) * t, n[1] + (e[1] - n[1]) * t], g = Math.atan2(e[1] - n[1], e[0] - n[0]) * 180 / Math.PI;
  const R = W.him(C, pose, o, { n: { to: [at(0.73)[0], at(0.73)[1] + 2], len: 1.3, bend: 1, grip: g }, f: { to: [at(0.85)[0], at(0.85)[1] + 2], len: 1.35, bend: 1, grip: g } });
  sh0(614, 60, 532); sh0(816, 60, 490);
  C.raw('<g filter="url(#fig)">'); const q0 = at(0.05), q1 = at(0.95); F5.tiedSack(C, q0, 84, 146, 148, 5, { seed: 4 }); F5.tiedSack(C, q1, 84, 146, 148, -5, { seed: 9, patch: 0 }); F5.carryPole(C, n, e, 21); F5.lash(C, q0, 21); F5.lash(C, q1, 21); C.raw('</g>');
  R.draw(); C.def('<clipPath id="yk"><path d="M822,0H1120V300H822ZM400,0H675V300H400Z"/></clipPath>'); C.raw('<g clip-path="url(#yk)">'); F5.carryPole(C, n, e, 21); F5.lash(C, q0, 21); F5.lash(C, q1, 21); C.raw('</g>');   // clear of his glow, solid between the fists
  R.top('f', ['hand']); R.top('n', ['fore', 'hand']);
  C.def('<clipPath id="yk2"><path d="M854,60H877V140H854ZM914,60H1120V300H914Z"/></clipPath>'); C.raw('<g clip-path="url(#yk2)">'); F5.carryPole(C, n, e, 21); F5.lash(C, q1, 21); C.raw('</g>');
  return C.svg();
};
