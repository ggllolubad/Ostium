'use strict';
// Fulminating Gold (B+ pass 2026-12-22). A goldsmith's shop by day. From the far side of the room he slings a pinch of gold grains across his body -> they fly in a loose sheet of small bright specks ->
// where they strike the foe each goes off by itself: six small hard bursts and pits, smoke dragging back off them. Layers: shop -> him -> foe -> smoke -> pops -> grains -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K, { line } = require('../parts_x1');
module.exports = () => {
  const C = hy.card('al_fulminating_gold', { land: [360, 330] }), c = A3.goldShop(C), lit = '#ffe2a0', L = [600, 200], r = PV.rng11(7);
  A3.scales(C, c.P(-0.92, 0.82, 3.1), 0.6);
  const o = { at: [850, 326], scale: 0.92, mirror: true, hide: ['flask', 'apron'] }, F = [648, 214], R = A.fig(C, { torso: 6, head: 4, thigh_n: 2, shin_n: 4, thigh_f: -8, shin_f: 6 }, o, { f: F, n: [802, 268] }); PV.log('al_fulm', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`); A2.shadow(C, 850, 590, 130, 13); K.lit(C, () => R.draw(), { dx: -7, dy: 3, rim: lit });
  const M = E3.stand(C, [300, 600], 1.06, { bend: [40, 16, -8, -30, -34], dy: [0, 2, 8, 16, 18], face: 1, head: -10, L, lit, eyes: 'wide', seed: 5, glow: 0.34, nearTop: true, near: { el: [-120, -150], wr: [-190, -220], hand: 'open', sh: [-64, -236] }, far: { el: [116, -200], wr: [150, -316], hand: 'open', sh: [40, -240] } });
  const P = [[M.at(21, 0.62), 52, 0], [M.at(16, 0.05), 50, 2], [M.at(17.5, -0.72), 44, 1], [M.at(10, 0.66), 58, 1], [M.H(26, -154), 40, 0], [M.at(5.5, -0.2), 34, 2]];
  for (const [i, [p, z]] of P.entries()) if (i !== 0) A3.gasMass(C, [A.ribD([p, [p[0] - 34, p[1] - 34], [p[0] - 50, p[1] - 86]], [z * 0.3, z * 0.55, z * 0.2], 20, 0.3, i)], { body: '#8a8478', shade: '#2c2824', lite: '#f0e0b8', seed: 3 + i, tear: 13, deep: 7, thin: 0.42, fx: 0.018, fy: 0.02, op: 0.85 });
  P.forEach(([p, z, st], i) => A3.pop(C, p, z, { st, seed: 3 + i, a: i }));
  for (let i = 0; i < 40; i++) { const t = Math.pow(r(), 0.8), y = (r() - 0.5) * (20 + 190 * t), p = [F[0] - 34 - t * 224, F[1] - 4 + t * t * 80 + y - 30 * Math.sin(t * 3)], z = 3.4 + r() * 4.6, q = [[p[0] - z, p[1]], [p[0] - z * 0.2, p[1] - z], [p[0] + z, p[1] - z * 0.2], [p[0] + z * 0.3, p[1] + z * 0.9]]; line(C, [[p[0] + 8 + z, p[1] - 3], [p[0] + 24 + z * 2, p[1] - 9]], z * 0.5, '#ffd870', 0.5); C.raw(`<path d="${A2.PL(q)}" fill="#ffbe2c" stroke="#2a1604" stroke-width="2.6"/><path d="${A2.PL([q[0], q[1], p])}" fill="#fff8d0"/>`); }
  const ds = [792, 258], v = A.lathe(C, ds, [[0, 18], [8, 34], [18, 42]], { e: 0.24, col: '#a8a49a', dark: '#26221e', lite: '#fff6e0', w: 4.4, top: 'open', inside: '#8a5a14', lx: -1 }); C.raw(`<path d="${smooth([[ds[0] - 38, ds[1] - 18], [ds[0] - 14, ds[1] - 32], [ds[0] + 8, ds[1] - 36], [ds[0] + 38, ds[1] - 18], [ds[0], ds[1] - 10]], true, 0.7)}" fill="#e8a828" stroke="#3a2006" stroke-width="3"/>`); for (let i = 0; i < 16; i++) C.raw(`<circle cx="${f(ds[0] - 26 + r() * 52)}" cy="${f(ds[1] - 16 - r() * 9)}" r="2" fill="#fff2b0"/>`); R.top(['hand_n']);
  R.top(['hand_f']);
  return C.svg();
};
