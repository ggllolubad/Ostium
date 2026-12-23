'use strict';
// Communion (repair 2026-12-23). The chancel of a small church, evening: the Alchemist has knelt at the altar -> what is poisoning them leaves their open mouth as a thin green vapour, arches over and falls into the chalice he holds upright before them -> it is already in him: green runs up from the chalice's fist into his breast; his other palm lies under its foot.
// Anchor: the chalice. Layers: chancel -> kneeler -> him without the near arm -> chalice, vapour -> near fist, green in the arm and breast.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), H8 = require('../parts_ve8'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy, f, smooth } = K;
module.exports = () => { const C = hy.card('ve_take_into_me', { land: [560, 260] }); Z.chancel(C, {}); const lt = { dx: 5, rim: '#ffd8a0' };
  V.shade(C, 440, 596, 170, 13, 0.6);
  const kn = A.fig(C, { torso: 4, head: -12, apron: 0, thigh_n: 6, shin_n: 84, thigh_f: -76, shin_f: 74 }, { cls: 'alchemist', at: [398, 452], scale: 0.84, hide: ['flask', 'apron'] }, { n: [486, 430], f: [508, 418] }); H.crisp(C, () => K.lit(C, () => kn.draw(), { dx: 4, dy: 3, rim: '#e8b878' }), { k: 1.14, w: 3.4 });
  const mo = kn.mouth(), ch = [604, 330], k = 0.9, lip = [ch[0], ch[1] - 90 * k];
  const R = M.monk(C, { torso: 12, head: 2 }, { at: [778, 360], scale: 0.94, mirror: true, lit: lt, legs: { n: { a: [858, 566] }, f: { a: [716, 566] } } }, { n: { to: [ch[0] + 2, ch[1] + 2], grip: -90, bend: 1, len: 1.05, drop: 46 }, f: { to: [ch[0] + 4, ch[1] + 60 * k + 12], flat: true, point: 176, cup: 0.25, bend: 1, len: 1.1, drop: 34 } });
  R.shadow(858, 596, 90); R.shadow(718, 596, 90); H.crisp(C, () => R.draw({ near: false }), { k: 1.14, tint: [1.05, 1, 0.94] });
  PV.halo(C, lip, 90, 0.55, '#8ac030'); H.crisp(C, () => R.top('f', ['back']), { w: 3 }); Z.chalice(C, ch, k, { fill: '#a8d850' });
  const q = [mo, [mo[0] + 24, mo[1] - 12], [mo[0] + 62, mo[1] - 20], [lip[0] - 22, mo[1] - 12], [lip[0] - 3, mo[1] + 14], [lip[0], lip[1] + 5]]; H8.torn(C, () => { for (const [w0, w1, sd] of [[4, 17, 6], [3, 9, 9]]) U.breath(C, q, w0, w1, { seed: sd, col: '#b4e45c', shade: '#3c6a14', op: 0.95 }); }, { k: 17, freq: 0.035, seed: 4 }); for (const [a, dy, w] of [[0, -16, 4], [1, -30, 5], [2, 13, 3.4]]) C6.wisp(C, [[q[1][0] + a * 14, q[1][1]], [q[2][0] - 4 + a * 10, q[2][1] + dy * 0.7], [q[3][0] - 20 + a * 8, q[3][1] + dy], [q[3][0] + 22 + a * 6, q[3][1] + dy * 1.5]], w, { col: '#a4d454', op: 0.75, seed: 3 + a });
  Z.chaliceLip(C, ch, k); H.crisp(C, () => { R.top('f', ['front']); R.top('n'); }, { k: 1.14, tint: [1.05, 1, 0.94], w: 3 });
  R.veins('n', 'toxin', 1); PV.halo(C, R.breast(), 70, 0.5, '#7ab020');
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
