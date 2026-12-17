'use strict';
// Iron Rose. Chain: a rose forged of iron lies on the stone: a full bloom of hammered petals, a stem bristling with iron
// thorns -> the bulwark has closed his hand on it and let go: his blood is on its thorns and has run down the stem into
// a small pool on the stone (Lose 1 HP; his Thorns double).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_rose_of_iron', { land: [560, 260] });
  // the stone it lies on
  require('../surf').slab(C, 90, 1030, 468, 566);
  const S = require('../parts').steelFill(C);
  // the stem, lying across the stone from lower left up to the bloom, with thorns and two leaves
  const stem = [[220, 545], [400, 525], [580, 505], [700, 460]];
  const Pp = require('../../card_kit').catmull(stem, 8), N = require('../../card_kit').normals(Pp);
  C.cel(require('../../card_kit').pathD([...Pp.map((q, i) => [q[0] + N[i][0] * 7, q[1] + N[i][1] * 7]), ...Pp.slice().reverse().map((q, j) => { const i = Pp.length - 1 - j; return [q[0] - N[i][0] * 7, q[1] - N[i][1] * 7]; })], true), S, { w: 3.5, tone: 0.15 });
  for (let i = 3; i < Pp.length - 2; i += 3) { const sg = i % 2 ? 1 : -1; P.spike(C, [Pp[i][0] + N[i][0] * 7 * sg, Pp[i][1] + N[i][1] * 7 * sg], Math.atan2(N[i][1] * sg, N[i][0] * sg) * 180 / Math.PI - 30 * sg, 18); }
  for (const [q, a] of [[[380, 522], -40], [[520, 506], 30]]) P.at(C, q, a, 1.1, C2 => { C2.cel('M0,0C12,-18 40,-18 56,0C40,16 12,16 0,0Z', S, { w: 3, shadow: 'M0,0L56,0C40,16 12,16 0,0Z', hatch: 0.2 }); C2.line('M2,0L52,0', { w: 1.4, col: '#140a06', op: 0.7 }); });
  // the bloom: rings of hammered petals, each curled at its lip, darker in the heart; inked, lit from the upper left
  const bc = [770, 400];
  P.at(C, bc, -12, 1.7, C2 => { for (const [r, n, off] of [[92, 6, 0], [70, 5, 0.5], [48, 5, 0.2]]) for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2, c = [Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.35];
      C2.cel(`M${f(c[0] - r * 0.45)},${f(c[1] + r * 0.1)}C${f(c[0] - r * 0.5)},${f(c[1] - r * 0.45)} ${f(c[0] + r * 0.5)},${f(c[1] - r * 0.5)} ${f(c[0] + r * 0.45)},${f(c[1] + r * 0.1)}C${f(c[0] + r * 0.25)},${f(c[1] + r * 0.28)} ${f(c[0] - r * 0.25)},${f(c[1] + r * 0.28)} ${f(c[0] - r * 0.45)},${f(c[1] + r * 0.1)}Z`, S, { w: 3.2, shadow: `M${f(c[0] - r * 0.45)},${f(c[1] + r * 0.1)}L${f(c[0] + r * 0.45)},${f(c[1] + r * 0.1)}L${f(c[0] + r * 0.45)},${f(c[1] + r * 0.4)}L${f(c[0] - r * 0.45)},${f(c[1] + r * 0.4)}Z`, hatch: 0.25, light: `M${f(c[0] - r * 0.35)},${f(c[1] - r * 0.1)}C${f(c[0] - r * 0.3)},${f(c[1] - r * 0.3)} ${f(c[0] + r * 0.1)},${f(c[1] - r * 0.38)} ${f(c[0] + r * 0.2)},${f(c[1] - r * 0.3)}L${f(c[0] - r * 0.25)},${f(c[1] - r * 0.05)}Z`, li: 'rgba(255,255,255,0.5)' }); }
    C2.cel('M-16,4C-18,-14 14,-18 18,-2C20,10 4,16 -4,10C-10,6 -6,-4 2,-2', '#3a3c42', { w: 3, tone: 0 }); });
  // his blood on the thorns and run down the stem into a pool on the stone
  P.blood(C, [Pp[9][0], Pp[9][1] - 10], 6, { runs: 1, run: 16, fleck: 1 }); P.blood(C, [Pp[15][0], Pp[15][1] - 8], 5, { runs: 1, run: 14, fleck: 0 });
  P.blood(C, [470, 534], 16, { runs: 0, fleck: 3 });
  return C.svg();
};
