'use strict';
// Cadence. Chain: the duelist beats the drum (the card's own, standing on the floor) with a drumstick in his fist ->
// the stick's head comes down on the drumhead (the beat brushed in above it) -> the head booms: rings of sound go out
// from it -> and he is already stepping to the beat, light on the balls of his feet, his rear heel up off the floor
// (Momentum; on a quick enough beat, Dodge).
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('du_catch_the_rhythm', { land: [720, 400] });
  const id = 'du_catch_the_rhythm', M = K.meta(id), at = [770, 452], h = 316, s = h / M.h, ip = [M.w / 2, M.h / 2];
  const toC = q => P.pinAt(ip, at, 0, s, q);
  // the drum, its own stick taken off it: the image clipped below the rim where the stick stood up out of it
  const cid = 'dr' + C.id_(); C.def(`<clipPath id="${cid}"><path d="M${[[0, 430], [40, 380], [200, 268], [400, 212], [560, 198], [700, 204], [860, 228], [1000, 282], [1115, 296], [1115, 1200], [0, 1200]].map(q => toC(q).map(v => f(v)).join(',')).join('L')}Z"/></clipPath>`);
  P.ground(C, at[0], 160); P.ground(C, 320, 190);
  // the beat's rings out from the drumhead
  const head = toC([528, 366]);
  for (const [r, op, w] of [[160, 0.75, 10], [225, 0.5, 8], [290, 0.32, 6]]) for (let k = 0; k < 3; k++) { const a0 = -2.7 + k * 1.05 + C.r() * 0.2, a1 = a0 + 0.62, pts = []; for (let i = 0; i <= 8; i++) { const t = a0 + (a1 - a0) * i / 8; pts.push([head[0] + Math.cos(t) * r, head[1] + Math.sin(t) * r * 0.62]); } P.dry(C, pts, w, C.pal[3], { dry: 0.9, op, bristles: 4, body: false }); }
  K.lit(C, () => { D.pin(C, id, ip, at, 0, s, { clip: cid, filter: 'url(#fig)' });
    // the drumhead painted over where the stick lay on it
    P.at(C, head, -9, 1, C2 => { const rx = 455 * s, ry = 128 * s; C2.cel(`M${f(-rx)},0A${f(rx)},${f(ry)} 0 1,1 ${f(rx)},0A${f(rx)},${f(ry)} 0 1,1 ${f(-rx)},0Z`, '#dccaa0', { w: 3, hatch: 0, tone: 0.18, light: poly([[-rx, -ry], [rx * 0.2, -ry], [rx * 0.2, -ry * 0.2], [-rx, -ry * 0.2]]) }); });
  });
  // the duelist striking the drumhead, light on his feet
  const pose = { torso: 8, head: 4, upperarm_n: -50, forearm_n: 25, hand_n: 4, upperarm_f: -100, forearm_f: 0, thigh_n: -64, shin_n: 92, thigh_f: 0, shin_f: 0, cape: -20 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 462], scale: 1.0, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const G = D.grip(R), L = 230, tip = [G.g[0] + G.u[0] * L, G.g[1] + G.u[1] * L];
  // the drumstick: its butt in his fist, its turned knob on the drumhead
  P.at(C, G.g, G.ang, 1, C2 => { C2.cel(poly([[-26, -6], [L - 26, -4.5], [L - 26, 4.5], [-26, 6], [-30, 0]]), '#9a6e42', { w: 3.5, shadow: poly([[-30, 1], [L, 1], [L, 8], [-30, 8]]), hatch: 0.2, light: poly([[-24, -5], [L - 30, -3.5], [L - 30, -1], [-24, -2]]) });
    C2.cel(smooth([[L - 30, -14], [L - 6, -16], [L + 8, 0], [L - 6, 16], [L - 30, 14], [L - 36, 0]], true, 0.7), '#8a5e36', { w: 3.5, shadow: poly([[L - 40, 2], [L + 10, 2], [L + 10, 20], [L - 40, 20]]), hatch: 0.25, light: poly([[L - 28, -12], [L - 8, -13], [L - 8, -6], [L - 28, -5]]) }); });
  K.lit(C, () => R.draw());
  // the beat: a brush stroke of the stick's swing down onto the head
  P.dry(C, hy.swingArc(G.g, tip, 34, 6).slice(0, 5), 14, C.pal[3], { dry: 1, op: 0.45, bristles: 4, body: false, profile: t => 0.3 + 0.7 * t });
  return C.svg();
};
