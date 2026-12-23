'use strict';
// Thurible. In the crossing of a great church he hauls on the pull rope; at its other end a man-high censer flies up the nave, and its smoke comes down behind it like a breaking wave over four foes.
// Anchor: the censer. Layers: nave -> ropes -> smoke behind -> foes -> smoke over them -> censer -> rope, him.
const K = require('../r2kit'), PV = require('../parts_pv'), S = require('../surf'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_heavy_air', { land: [420, 330] }); C6.crossingNave(C, { skip: [-1] }); const lit = '#ffd8a0';
  const cen = [236, 158], a = 50, LA = C6.lobesAlong;
  // the back of the wave
  const back = [...LA([[400, 214], [470, 190], [540, 180]], [18, 28, 40], 9, { seed: 3 }), ...LA([[800, 620], [806, 480], [772, 350], [700, 260], [600, 206], [520, 190]], [74, 80, 78, 66, 56, 44], 30, { seed: 5 }), ...LA([[690, 580], [702, 450], [680, 350], [610, 280]], [78, 76, 66, 54], 14, { seed: 6 })];
  C.raw('<ellipse cx="640" cy="330" rx="300" ry="260" fill="#0e0a0c" opacity="0.5" style="filter:blur(50px)"/>'); C6.softSmoke(C, back, { seed: 5, op: 1, dens: 1, thin: [3, -0.2], cols: ['#4c4450', '#a89c94', '#fff2dc'], tear: 60 });
  const foe = (x, y, H, s, seed, b, o = {}) => V.foe(C, [x, y], H, s, { bend: b, L: [600, 60], lit, eyes: 'wide', seed, head: -8, far: null, ...o });
  const F1 = foe(594, 600, 320, 1, 9, [0, 8, 4, -10, -20]); F1.arm(F1.sh(1), [650, 434], [652, 510], 'open');
  const F2 = foe(420, 604, 330, 1, 7, [6, 0, -6, -16, -26]); F2.arm(F2.sh(1), [474, 436], [480, 512], 'open');
  const F3 = foe(266, 604, 326, 1, 4, [0, 0, -4, -10, -16]); C6.foeSword(C, F3, F3.sh(-1), [202, 440], [186, 374], -99, 96, 10); F3.arm(F3.sh(1), [316, 436], [320, 512], 'open');
  const F4 = foe(76, 602, 322, 1, 6, [0, 0, 0, -6, -10]); F4.arm(F4.sh(1), [126, 436], [116, 362], 'open');
  // its crest coming over them, thin enough to see them through, and its foot running round their hems
  C6.softSmoke(C, [...LA([[660, 270], [580, 226], [510, 226], [450, 254], [404, 296]], [54, 48, 42, 32, 20], 17, { seed: 8 }), ...LA([[720, 330], [704, 430], [700, 530]], [50, 54, 56], 10, { seed: 9 })], { seed: 9, op: 0.95, dens: 1, thin: [3, -0.3], cols: ['#5c5058', '#bcb0a4', '#fff6e4'] });
  C6.softSmoke(C, LA([[620, 356], [600, 460], [604, 560]], [40, 44, 48], 7, { seed: 14 }), { seed: 15, op: 0.5 });
  C6.softSmoke(C, LA([[720, 604], [600, 606], [480, 610], [350, 612], [230, 614], [110, 616]], [52, 44, 38, 32, 26, 16], 26, { seed: 12, j: 0.4 }), { seed: 12, op: 0.95, tear: 50, dens: 1 });
  for (const [q, w, sd] of [[[[470, 300], [410, 330], [360, 320], [316, 344]], 7, 3], [[[520, 262], [440, 286], [380, 262], [330, 276]], 6, 5], [[[640, 200], [560, 158], [500, 150], [440, 166]], 9, 7], [[[330, 590], [270, 574], [210, 586], [150, 572]], 6, 9], [[[770, 250], [742, 200], [752, 160], [728, 124]], 8, 11]]) C6.wisp(C, q, w, { seed: sd, op: 0.55 });
  // the censer and its rope; threads out of the holes of its lid run together into the trail
  const g = C6.greatCenser(C, cen, 74, a), top = [640, -70]; S.rope(C, [g.ring, M.lerp(g.ring, top, 0.5), top], 13);
  for (const [u, v, dy, w] of [[-0.5, -0.44, 6, 5], [-0.05, -0.36, 14, 6], [0.4, -0.4, 22, 6], [0.12, -0.78, -4, 5], [0.7, -0.24, 30, 5], [0.42, -0.76, 8, 5]]) { const p = g.Q(u, v); C6.wisp(C, [p, [p[0] + 26, p[1] - 14 + dy * 0.3], [p[0] + 70, p[1] + 6 + dy * 0.3], [(p[0] + 440) / 2 + 40, 188 + dy * 0.6], [440, 196 + dy * 0.5]], w, { seed: Math.round(u * 20) + 13, op: 0.75 }); }
  const lt = { dx: 5, rim: '#c4a478' }, R = M.monk(C, { torso: -8, head: -2 }, { at: [944, 370], scale: 0.8, mirror: true, lit: lt, legs: { n: { a: [1000, 570] }, f: { a: [892, 566] } } }, { n: { to: [872, 276], grip: -88, bend: 1, drop: 40 }, f: { to: [868, 176], grip: -88, bend: 1, drop: 40 } });
  V.shade(C, 946, 594, 120, 12, 0.75); V.shade(C, 1000, 592, 44, 7, 0.7); V.shade(C, 884, 590, 44, 7, 0.7); C6.inked(C, () => R.draw(), { k: 1.12 }); S.rope(C, [[866, -20], [869, 140], [872, 300], [870, 430], [880, 560], [852, 606]], 13); lt.dx = 2.4; V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n', ['hand']); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
