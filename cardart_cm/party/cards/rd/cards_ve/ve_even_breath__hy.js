'use strict';
// Plainsong. In a hill chapel he and the Oracle sing before a man-high choir board; its square notes have left the staves and stand in the air as small even lights, and the arrows shot in at the open door hang slowed among them.
// Anchor: the rows of lit notes between board and door. Layers: chapel, archer in the door -> board -> notes, arrows -> the two singers.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), PT = require('../r2parts'), Q4 = require('../parts_or4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_even_breath', { land: [720, 250] }), c = B.hillChapel(C, { door: [3.1, 4.3] }); const lit = '#fff0c4';
  // the archer on the threshold, against the evening
  { const x = c.dm + 12, y = c.doorY + 8, k = c.s(4.62) * 1.8; V.shade(C, x, y, 60, 7, 0.6); const g = [x - 62, y - k * 0.7]; B.longBow(C, g, 180, 150, 34); const F = B.foe(C, [x, y], k, -1, { bend: [4, 2, 0, -2, -4], L: [x - 100, 240], lit: '#ffe0a8', seed: 5, far: null, shadow: false }); F.arm(F.sh(-1), [x + 44, y - k * 0.66], [x - 2, y - k * 0.71], null); B.flyArrow(C, [g[0] - 16, g[1]], 180, 80, { k: 0.6, held: 0 }); F.arm(F.sh(1), [x - 34, y - k * 0.66], g, null); F.grip(g, 90); F.grip([x - 2, y - k * 0.7], 90); }
  const b = B.choirBoard(C, [424, 150], [574, 102], [574, 520], [424, 474], { n: 5, gone: (s, i) => i > 2, foot: 44 });
  // the notes in the air: the staves run on, level, evenly spaced; between their rows the arrows, all but stopped
  for (let s = 0; s < 6; s++) for (let i = 0; i < 4; i++) { const x = 630 + i * 62, y = 98 + s * 66 + [0, -12, 10, 0][(i + s) % 4]; if (x < 800 || s < 1 || s > 4) B.noteLight(C, [x, y], 9.5); }
  for (const [x, y, a, L] of [[652, 134, 177, 150], [608, 200, 172, 140], [676, 264, 178, 146], [616, 336, 169, 150], [664, 398, 175, 156]]) B.flyArrow(C, [x, y], a, L, { k: 1.15 });
  const R = M.monk(C, { torso: 2, head: -4 }, { at: [120, 364], scale: 0.75, lit: { rim: '#fff4d0' } }, { n: { to: [222, 300], open: true, view: 'palm', point: -50, bend: 1 }, f: { to: [250, 236], open: true, view: 'palm', point: -70, bend: 1 } });
  const S = Q4.seer(C, { at: [312, 380], scale: 0.72, torso: 2, head: -4 }, { n: { to: [392, 330], hand: 'open' }, f: { to: [404, 270], hand: 'open' } });
  void S; void R; V.bright(C, 1.1, () => R.draw()); S.draw();
  for (const [x, y, z] of [[166, 196, 4.6], [190, 164, 5.6], [214, 128, 6.6], [382, 216, 4.6], [394, 176, 5.6], [398, 130, 6.6]]) B.noteLight(C, [x, y], z, -12);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
