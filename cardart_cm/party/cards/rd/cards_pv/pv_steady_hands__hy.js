'use strict';
// Steady Hands. Chain: the Pursuivant has just spanned his bow (string on the nut, no bolt yet) -> he holds it upright
// before him, butt at his belt, the prod above his head, and bows his head against it, eyes shut, the string an inch from
// his face -> a long slow breath: a short soft pale puff from his mouth that drifts over the taut string and thins to
// nothing (Shed stress). No foe; a quiet backdrop.
// 3D: the bow stands in front of his face in his own facing plane (tiller nearly upright, nose up); the string runs from
// the prod's tips down to the nut, which is at the height of his mouth. Close crop: chest up.
// Anchors: aim() puts the butt at his belt with the tiller at -76 deg, the far hand on the fore-end; the head is bowed
// toward the nut; the closed eyelid is drawn over the rig's own eye (measured in the head's frame: the iris at rig
// [357, 199]); the breath leaves the rig's own mouth (rig [378, 236]).
// Layers: figure (bow 'empty') -> eyelid -> breath.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_steady_hands', { land: [820, 120] });
  P.inkDefs(C);
  const s = 1.35, base = { head: 22, torso: 8 }, o = { at: [400, 720], scale: s, bow: 'empty' };
  const R0 = A.hero(C, base, o), pv = R0.J('torso');
  const Q = A.aim(C, base, o, { butt: [pv[0] + 70, pv[1] - 70], deg: -76, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  const R = Q.R; R.put();
  // the shut eye: a lid of his skin over the eye, its lash line a dark curve along its lower edge
  const eye = R.P('head', [357, 199]), ea = Math.atan2(R.P('head', [367, 199])[1] - eye[1], R.P('head', [367, 199])[0] - eye[0]) * 180 / Math.PI, es = 1.35;
  C.raw(`<g transform="translate(${f(eye[0])},${f(eye[1])}) rotate(${f(ea)}) scale(${es})"><path d="M-8,-3Q0,-7 8,-3L8,2Q0,4 -8,2Z" fill="#9a6e58"/><path d="M-8,1.5Q0,4.5 8,1.5" stroke="#1e120c" stroke-width="1.6" fill="none"/><path d="M-6,-3.5Q0,-6.5 6,-3.5" stroke="#c89a80" stroke-width="0.9" fill="none" opacity="0.7"/></g>`);
  // the breath: a few soft pale lobes from his mouth, drifting out over the string and down a little, each larger and
  // fainter than the last, gone within a hand's length
  const m = R.P('head', [380, 238]), B = Q.B, toward = [B.nut[0] - m[0], B.nut[1] - m[1]], tl = Math.hypot(toward[0], toward[1]) || 1, d = [toward[0] / tl * 0.6 + 0.8, toward[1] / tl * 0.6 + 0.25], dl = Math.hypot(d[0], d[1]), u = [d[0] / dl, d[1] / dl];
  const gid = 'br' + C.id_(); C.def(`<radialGradient id="${gid}"><stop offset="0" stop-color="#eef2f4" stop-opacity="1"/><stop offset="0.55" stop-color="#e4eaee" stop-opacity="0.55"/><stop offset="1" stop-color="#e4eaee" stop-opacity="0"/></radialGradient>`);
  for (const [t, r, op, wob] of [[8, 9, 0.55, 0], [22, 14, 0.42, 3], [40, 19, 0.3, -4], [62, 24, 0.18, 5], [86, 28, 0.08, -3]]) {
    const c = [m[0] + u[0] * t - u[1] * wob, m[1] + u[1] * t + u[0] * wob];
    C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(r * 1.25)}" ry="${f(r * 0.8)}" transform="rotate(${f(Math.atan2(u[1], u[0]) * 180 / Math.PI)} ${f(c[0])} ${f(c[1])})" fill="url(#${gid})" opacity="${op}"/>`); }
  A.log('pv_steady_hands', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} slide ${Q.slide} nut ${B.nut.map(Math.round)} prod ${B.prod.map(Math.round)} mouth ${m.map(Math.round)} eye ${eye.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
