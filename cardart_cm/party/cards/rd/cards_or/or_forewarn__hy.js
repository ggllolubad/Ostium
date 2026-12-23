'use strict';
// Forewarn (OR, 2026-12-23). An old apple orchard in the last sun, a ladder and baskets left standing. The Oracle, close at the Bulwark's back, her mouth at his ear, one hand on his shoulder, points past his helmet -> there, out from between the trunks, comes a foe with its axe already up -> he has his door up toward it before the blow is even begun.
// Anchor: her pointing hand. Layers: sky, orchard -> foe -> her, pointing arm -> Bulwark and door -> her other hand on his shoulder.
const { K, A2, PV, Q, hy, f, foe, appleTree, line, S, PL, body, path, SOFT, rng, lg, INK } = require('../parts_orr'), P = require('../r2parts');
module.exports = () => {
  const C = hy.card('or_forewarn', { land: [800, 210] }), r = rng(9), lit = '#ffdca0'; P.inkDefs(C);
  A2.sky(C, 380, '#5c6488', '#ffd098'); PV.halo(C, [760, 330], 400, 0.95, '#ffe8b0'); for (let i = 0; i < 7; i++) { const x = r() * 1120, y = 30 + r() * 190, w = 130 + r() * 140; path(C, S([[x - w, y + 7], [x - w * 0.5, y - 8], [x, y - 13], [x + w * 0.6, y - 6], [x + w, y + 5], [x, y + 11]]), i % 2 ? '#7c7090' : '#ffc090', `opacity="0.45" ${SOFT}`); }
  path(C, S([[-20, 350], [220, 326], [460, 344], [720, 330], [960, 342], [1140, 322], [1140, 440], [-20, 440]], 0.7), '#7c7484', 'stroke="#4c4860" stroke-width="3"');
  path(C, S([[-20, 384], [300, 374], [700, 380], [1140, 372], [1140, 660], [-20, 660]], 0.7), lg(C, [[0, '#b8a058'], [0.3, '#7c7c40'], [1, '#33391f']], 0, 372, 0, 612), 'stroke="#2c2f18" stroke-width="3"');
  for (const [x, y, h, s, d] of [[560, 392, 96, 3, 0.4], [670, 394, 104, 5, 0.4], [792, 392, 98, 7, 0.4], [486, 408, 148, 9, 0.22], [652, 410, 0, 1, 0], [1010, 404, 140, 6, 0.24]]) if (h) appleTree(C, x, y, h, { seed: s, dim: d, lit, fruit: h > 110 });
  // long evening shadows and grass, windfalls
  for (const [x, y] of [[486, 410], [1010, 406]]) path(C, PL([[x - 8, y], [x + 8, y], [x + 60, y + 50], [x - 80, y + 52]]), '#2c331a', `opacity="0.4" ${SOFT}`);
  for (let i = 0; i < 190; i++) { const x = r() * 1130, y = 388 + Math.pow(r(), 0.7) * 224, k = (y - 376) / 230; line(C, [[x, y], [x + 1, y - 5 - k * 9], [x - 4 + r() * 8, y - 8 - k * 16]], 1.3 + k * 1.5, i % 3 ? '#c0b060' : '#26301a', 0.65); }
  appleTree(C, 40, 520, 440, { seed: 12, lit, w: 1.1 }); appleTree(C, 1096, 500, 380, { seed: 21, lit });
  // a ladder up into the right-hand tree, a basket of apples at its foot
  { const a = [1000, 566], b = [1052, 226]; for (const o of [0, 34]) PV.fbar(C, [[a[0] + o, a[1] - o * 0.2], [(a[0] + b[0]) / 2 + o, (a[1] + b[1]) / 2], [b[0] + o * 0.8, b[1]]], [6, 5.4, 5], { pal: { base: '#8c6a48', dark: '#24160c', lite: '#c8a070', edge: lit }, t: 3, grain: 4, seed: 4 + o }); for (let i = 1; i < 11; i++) { const t = i / 11, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; line(C, [[x, y], [x + 34, y - 5]], 7, INK); line(C, [[x, y], [x + 34, y - 5]], 3.4, '#b08c60'); } }
  const F = foe(C, [900, 594], 0.9, -1, { L: [700, 330], lit, head: 6, bend: [-20, -4, 0, 16, 34], near: { sh: [40, -290], el: [104, -230], wr: [140, -308], hand: 'open' } }); F.axe([-104, -350], [-92, -440], -66, 96, 1, 72, 74);
  // the Bulwark's place first, so that she can be set to him
  const pose = { torso: 14, head: 4, thigh_n: -60, shin_n: 80, thigh_f: 30, shin_f: 30, upperarm_f: -14, forearm_f: -6, upperarm_n: -20, forearm_n: -30, hand_n: 40 }, X0 = new (require('../kit').Card)('x', { back: false }), B0 = P.bulwark(C, pose, [452, 590], 1.02, { rot: -3, hide: ['bedroll'] }), hb = B0.bbox('head'), tb = B0.bbox('torso');
  C.raw(`<ellipse cx="430" cy="610" rx="250" ry="13" fill="#12140a" opacity="0.6" ${SOFT}/>`);
  const o = { at: [hb[0] - 132, 470], scale: 1.06, torso: 14, head: 10, lit: { dx: 5, dy: 4, rim: lit } }, R = Q.seer(C, o, { n: { to: [tb[0] + 46, tb[1] + 34], hand: 'flat', abs: 16, dir: [-0.2, 1] }, f: { to: [hb[2] + 40, hb[1] - 34], hand: 'point', abs: -6, dir: [0, 1], up: 1 } });
  require('fs').appendFileSync('/tmp/du.log', `or_forewarn head ${hb.map(Math.round)} torso ${tb.map(Math.round)}\n`); void X0;
  R.draw({ near: false }); B0.put(); K.lit(C, () => {}, {}); require('../parts_sh1').halo(C, 0, () => R.wrap(() => R.arm('n')));
  return C.svg();
};
