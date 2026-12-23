'use strict';
// Tip the Bowl (repair 2026-12-23). Temple steps by night: from the stair above he tips a broad stone bowl, brim full of fire, one hand on its far rim, the other flat under it -> the fire slides over the lip and falls -> onto the bowed hood of a foe on the steps below that had come up at him with an axe.
// Anchor: the bowl's low lip. Layers: sky, columns, steps -> foe, axe -> him -> falling fire -> bowl, fire in it -> hands -> blaze on the hood.
const K = require('../r2kit'), PV = require('../parts_pv'), M2 = require('../parts_vs2'), EL = require('../parts_el2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), G = require('../parts_ve10'), H = require('../parts_ve11'), Z = require('../parts_ve12'), X = require('../parts_fxb'), Y = require('../parts_vez'), { hy } = K;
module.exports = () => { const C = hy.card('ve_tip_the_bowl', { land: [480, 300] }), lit = '#ffb868', S = M2.templeSteps(C, { x0: 620, y0: 640 }); Z.farTown(C, 24, 600, x => 486 - 14 * Math.sin((x - 30) / 90), { k: 1.1 }); PV.halo(C, [520, 230], 340, 0.5, '#ff9a3c');
  const foe = () => B.foe(C, [404, 936], 560, 1, { bend: [6, 4, -2, -6, 2], head: 8, L: [520, 230], lit, eyes: 'wide', seed: 6, far: null }), F = foe();
  V.axe(C, Z.armed(C, F, 0.84), F.sh(-1), [250, 598], [200, 506], -108, 84, 74, 1, 70, 15); V.foeArm(C, F, F.sh(1), [516, 598], [576, 530], { open: -62, flip: true, curl: 0.14 }, 0.84);
  const bp = [546, 226], a = -34, R0 = 104, P = (x, y) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [bp[0] + x * c - y * s, bp[1] + x * s + y * c]; }, lip = P(-R0 * 1.0, 8), hit = [416, 358], T = { k: 1.12, tint: [1.06, 1, 0.92], w: 3.2 };
  const R = M.monk(C, { torso: 14, head: 10 }, { at: [812, 318], scale: 0.84, mirror: true, lit: { dx: 5, rim: '#ffc890' }, legs: { n: { a: [886, S.y(886) - 26] }, f: { a: [772, S.y(772) - 24] } } }, { n: { to: P(24, 74), flat: true, point: 146, cup: 0.3, bend: 1, drop: 40 }, f: { to: P(R0 * 0.96, -9), grip: a + 4, bend: 1, view: 'palm', drop: 26, len: 1, roll: 0.3 } });
  { const q = R.parts.n; q.all = q.mouth + q.fore + q.front + q.sleeve; }
  H.crisp(C, () => R.draw(), T); R.heart('fire', 44, 0.6);
  G.fireLick(C, [[lip[0] + 20, lip[1] - 8], [lip[0] - 8, lip[1] + 2], [lip[0] - 26, lip[1] + 36], [hit[0] + 10, hit[1] - 40], [hit[0] + 2, hit[1] + 6]].reverse(), 30, { seed: 6 });
  M2.stoneBowl(C, bp, a, R0, { lx: -1, lite: '#8c7a68', fill: C2 => { C2.raw(`<ellipse cx="-6" cy="0" rx="${R0 * 0.93}" ry="${R0 * 0.25}" fill="#ffb040"/><ellipse cx="-16" cy="2" rx="${R0 * 0.7}" ry="${R0 * 0.16}" fill="#fff0b0"/>`); } });
  PV.flames(C, [[-70, -96, 70, 20], [-40, -84, 96, 24], [-6, -92, 110, 26], [30, -80, 84, 24], [58, -92, 50, 18]].map(([x, an, L2, w], i) => ({ b: P(x, 6), a: an, L: L2, w, s: i % 2 ? 8 : -8, ph: i })), {});
  H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['front']); }, T);
  B.noWash(C, () => EL.hit(C, 'fire', hit, 70, { dir: [-0.2, -1], avoid: F.eyesAt, seed: 5 }));
  // his whole hood again before that blaze, peak and all; the fire runs down both sides of it and licks up from the cloth
  V.clipIn(C, 'M330,330H512V470L470,500H360L330,470Z', foe);
  { const e = [[361, 440], [368, 404], [388, 364], [406, 343], [416, 340], [428, 350], [450, 374], [468, 400], [476, 428]]; Y.L(C, e, 20, '#ff7a20', 0.55, 'filter="url(#soft)"'); Y.L(C, e, 6, '#e0681a', 0.9); Y.L(C, e, 2.6, '#ffd27a', 0.95); }
  PV.flames(C, [[[362, 432], -112, 46, 14], [[366, 408], -116, 60, 17], [[380, 378], -108, 54, 16], [[455, 380], -66, 56, 16], [[471, 404], -60, 58, 16], [[477, 430], -62, 40, 12]].map(([b, an, L2, w], i) => ({ b, a: an, L: L2, w, s: i % 2 ? 7 : -7, ph: i })), {});
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
