'use strict';
// Steady Hands. Chain: the Pursuivant has just spanned his bow (string on the nut, no bolt yet) -> he holds it raised
// before him, the muzzle up, and bows his head against it, eyes shut, the string an inch from
// his face -> a long slow breath: a short soft pale puff from his mouth that drifts over the taut string and thins to
// nothing (Shed stress). No foe; a quiet backdrop.
// 3D: the bow is held raised before him along his facing, butt at the hip, muzzle up at 38 deg, so the string and nut
// come up under his bowed face. Close crop: chest up.
// Anchors: aim() keeps the butt at its rest place at the hip and lifts the tiller to -38 deg, the far hand on the fore-end; the head is bowed
// toward the nut; the closed eyelid is drawn over the rig's own eye (measured in the head's frame: the iris at rig
// [357, 199]); the breath leaves the rig's own mouth (rig [378, 236]).
// Layers: figure (bow 'empty') -> eyelid -> breath.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_steady_hands', { land: [230, 80] });
  P.inkDefs(C);
  const s = 1.6, base = { head: 30, torso: 16 }, o = { at: [360, 690], scale: s, bow: 'empty' };
  const R0 = A.hero(C, base, o), B0 = A.bow(R0);
  // the bow raised from the low ready: the butt kept at the hip, the muzzle lifted to 38 deg so the nut and string come
  // up under his bowed face
  const Q = A.aim(C, base, o, { butt: B0.butt, deg: -38, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  const R = Q.R; R.put();
  // the rig draws the bow behind his head; here it is held in front of his chest and chin, so it and both fists go over
  R.over(['crossbow', 'hand_f']); R.over(['hand_n']);
  // the shut eye: a lid of his skin over the eye, its lash line a dark curve along its lower edge
  const eye = R.P('head', [357, 199]), ea = Math.atan2(R.P('head', [367, 199])[1] - eye[1], R.P('head', [367, 199])[0] - eye[0]) * 180 / Math.PI, es = 0.62 * s;
  C.raw(`<g transform="translate(${f(eye[0])},${f(eye[1])}) rotate(${f(ea)}) scale(${es})"><path d="M-8,-4Q0,-8 8,-4L8,2Q0,4 -8,2Z" fill="#6e4a3a"/><path d="M-8,1.5Q0,4.5 8,1.5" stroke="#140a06" stroke-width="2.2" fill="none"/><path d="M-6,-4.5Q0,-7.5 6,-4.5" stroke="#a87a62" stroke-width="1" fill="none" opacity="0.6"/></g>`);
  // the breath: a few soft pale lobes from his mouth, drifting out over the string and down a little, each larger and
  // fainter than the last, gone within a hand's length
  const m = R.P('head', [380, 238]), B = Q.B, toward = [B.nut[0] - m[0], B.nut[1] - m[1]], tl = Math.hypot(toward[0], toward[1]) || 1, d = [1, 0.12], dl = Math.hypot(d[0], d[1]), u = [d[0] / dl, d[1] / dl];
  // soft lobes (cool, lit on top, a cool shade under each, as the set's steam puffs), growing and fading as they go
  const CK = require('../../card_kit');
  for (const [t, r, op, wob] of [[10, 10, 0.85, 0], [30, 16, 0.75, 3], [56, 22, 0.58, -4], [88, 28, 0.4, 5], [124, 33, 0.22, -3], [160, 36, 0.1, 4]]) {
    const c = [m[0] + u[0] * t - u[1] * wob, m[1] + u[1] * t + u[0] * wob];
    for (let k = 0; k < 2; k++) { const cc = [c[0] + (C.r() - 0.5) * r * 0.6, c[1] + (C.r() - 0.5) * r * 0.4], d = CK.pathD(CK.blob(C.r, cc, r * (0.7 + C.r() * 0.3), 12, 0.3, 0.75), true);
      C.raw(`<path d="${d}" fill="#6a7a86" opacity="${f(op * 0.35)}" transform="translate(2,${f(r * 0.25)})" filter="url(#soft)"/><path d="${d}" fill="#e8f0f4" opacity="${f(op)}" filter="url(#soft)"/>`); } }
  A.log('pv_steady_hands', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} slide ${Q.slide} nut ${B.nut.map(Math.round)} prod ${B.prod.map(Math.round)} mouth ${m.map(Math.round)} eye ${eye.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
