'use strict';
// War Drum. Chain: the bulwark has put his door down; he carries the war drum in his free hand -> he beats it with his
// mace -> the drumhead booms (dry-brush rings going out from it) -> in the dark every foe's eyes turn to him (Taunt),
// and the beat steadies him (shed stress).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_k_come_on_then', { land: [560, 240] });
  K.eyes(C, [[110, 170, 0.8, 0.7], [210, 450, 1.2, 0.9], [1000, 150, 0.8, 0.7], [1040, 380, 1.3, 1], [930, 520, 1.1, 0.8]]);
  const base = { torso: 6, head: 8, upperarm_f: -50, forearm_f: 10, thigh_n: -10, shin_n: 10, thigh_f: 10 }, at = [420, 500], sc = 0.86;
  const R0 = hy.heroProbe(C, 'bulwark', base, { at, scale: sc, hide: ['door'] }), hf = R0.J('hand_f');
  // the drum, held at his hip by its rim in his far hand, head turned up to the blows
  const id = 'bw_k_come_on_then', dh = 250, dat = [hf[0] + 70, hf[1] + 60], head = P.objFr(id, dat, dh, -8, [0.5, 0.16]);
  // the mace arm: the pose that brings the mace's head down onto the drumhead
  let best; for (const u of [-110, -90, -70, -50, -30]) for (const fa of [0, 20, 40, 60, 80, 100]) { const R = hy.heroProbe(C, 'bulwark', Object.assign({}, base, { upperarm_n: u, forearm_n: fa }), { at, scale: sc, hide: ['door'] }); let t; try { t = R.tip('mace'); } catch (e) { continue; } const d = Math.hypot(t[0] - head[0], t[1] - head[1] + 18); if (!best || d < best.d) best = { d, u, fa }; }
  for (const [r, op, w] of [[150, 0.8, 10], [220, 0.55, 8], [290, 0.35, 6]]) for (let k = 0; k < 3; k++) { const a0 = -2.4 + k * 1.0 + C.r() * 0.2, a1 = a0 + 0.6, pts = []; for (let i = 0; i <= 8; i++) { const t = a0 + (a1 - a0) * i / 8; pts.push([head[0] + Math.cos(t) * r, head[1] + Math.sin(t) * r * 0.7]); } P.dry(C, pts, w, C.pal[3], { dry: 0.9, op, bristles: 4, body: false }); }
  const R = P.bulwark(C, Object.assign({}, base, { upperarm_n: best.u, forearm_n: best.fa }), at, sc, { hide: ['door'] });
  K.obj(C, id, { at: dat, h: dh, rot: -8 });
  R.put();   // after the drum: his far hand closes over its rim and the mace's head lands on its head
  C.streaks({ from: [head[0] - 20, head[1] - 70], dir: [-0.5, -1], n: 5, len: 90, spread: 60, col: C.pal[3], op: 0.5 });
  return C.svg();
};
