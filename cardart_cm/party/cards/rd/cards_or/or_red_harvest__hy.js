'use strict';
// Red Harvest (OB, 2026-12-23). A poppy field under a low red moon. She has swung a long scythe right through -> two foes go down with the stalks, one laid open across the middle, one falling back -> cut poppies and petals stand in the air along the blade's way.
// Anchor: the blade's sweep. Layers: sky, moon, far fields -> standing poppies -> foes -> blade's track, blade -> her, both fists on the snath -> near poppies, petals.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), B = require('../parts_bm'), U = require('../parts_du2'), Q = require('../parts_or4'), V = require('../parts_or5'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_red_harvest', { land: [700, 420] }), r = rng(4), lit = '#ff9c70', hz = 352;
  A2.sky(C, hz, '#1c1830', '#8c3c3c'); PV.halo(C, [742, 176], 420, 0.8, '#ff7048'); C.raw(`<circle cx="742" cy="176" r="96" fill="#e8603c" stroke="#5c1c14" stroke-width="3"/>`); for (const [x, y, a, b] of [[712, 150, 26, 17], [776, 196, 20, 13], [748, 122, 13, 8], [704, 208, 13, 9]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#b8402c" opacity="0.6"/>`);
  for (const [x, y, w, h] of [[300, 96, 260, 12], [880, 220, 260, 10], [560, 250, 230, 9], [120, 200, 200, 10], [1040, 70, 180, 12]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#3c1c34" opacity="0.7" ${SOFT}/><ellipse cx="${x + 20}" cy="${y + h * 0.6}" rx="${w * 0.8}" ry="${h * 0.3}" fill="#ff9468" opacity="0.4" ${SOFT}/>`);
  // hills, a line of poplars, a farm
  path(C, S([[-20, 318], [160, 296], [360, 322], [560, 306], [800, 326], [980, 300], [1140, 314], [1140, 420], [-20, 420]], 0.7), '#3c2438', 'stroke="#1c1020" stroke-width="3"'); for (const [x, h] of [[96, 80], [122, 96], [150, 74], [1010, 84], [1040, 66]]) body(C, S([[x - 9, 312], [x - 12, 312 - h * 0.5], [x - 3, 312 - h], [x + 4, 312 - h * 0.96], [x + 12, 312 - h * 0.45], [x + 9, 312]]), { col: '#2c1c30', dark: '#0c0810', lite: '#e07050', w: 2.6, r: 4, sh: [x < 700 ? -4 : 4, 2] });
  path(C, `M-10,340H1130V640H-10Z`, lg(C, [[0, '#5c2430'], [0.3, '#702428'], [1, '#2c1418']], 0, 340, 0, 612));
  // the field: rows of heads, small and thick far off, larger near; a mown swathe where the blade has been
  V.poppyRows(C, { y0: 346, y1: 440, seed: 3 });
  path(C, S([[190, 612], [260, 520], [430, 470], [640, 462], [860, 486], [1000, 540], [1040, 640], [180, 640]], 0.7), '#3c2c20', `opacity="0.75" ${SOFT}`); { const r2 = rng(5); for (let i = 0; i < 150; i++) { const x = 230 + r2() * 780, y = 480 + r2() * 120; line(C, [[x, y + 6], [x + (r2() - 0.5) * 5, y - 8 - r2() * 12]], 3, i % 2 ? '#6c7c3c' : '#94944c', 0.9); } }
  V.poppies(C, [[20, 470, 0.8], [66, 452, 0.7], [470, 438, 0.55], [520, 444, 0.6], [430, 446, 0.6]], { seed: 2 });
  // the foe further on: thrown back, cut across the breast
  const M2 = Y.foe(C, [[912, 552], [902, 480], [912, 410], [946, 350], [976, 318]], 0.68, -1, { L: [742, 176], lit, eyes: 'wide', seed: 7, head: -10, rimW: 3.8, glow: 0.4, near: { sh: [924, 364], el: [872, 318], wr: [858, 246], hand: 'open', drop: 0 } }); M2.sword([956, 376], [972, 456], [1022, 424], -30, 92, 8);
  V.slash(C, [868, 456], [950, 420], 5, [[0.3, 40, 4.4], [0.7, 22, 3.6]]);
  // the near foe: folding over the cut, knees gone; its axe has left its hand
  B.foeLeg(C, { rim: lit }, [682, 516], [634, 536], [646, 578], 176, 0.76);
  { const w = require('../parts_bw').battleAxe(C, [704, 268], [742, 176], { sd: 1, W: 62, lit: '#ffe8d8' }); }
  const M1 = Y.foe(C, [[722, 592], [732, 508], [714, 430], [664, 372], [622, 356]], 0.76, -1, { L: [700, 120], lit, eyes: 'wide', seed: 5, head: 2, rimW: 4, glow: 0.42, far: { sh: [700, 392], el: [772, 408], wr: [780, 340], hand: 'open', drop: 0 }, near: { sh: [668, 402], el: [616, 474], wr: [548, 456], hand: 'open', drop: 0 } });
  V.slash(C, [672, 494], [796, 454], 7, [[0.22, 26, 5], [0.5, 46, 5.4], [0.78, 60, 4.6]]);
  // the blade and the way it has come
  { const q = [[380, 596], [500, 612], [640, 590], [770, 540], [850, 470]]; for (const [o, w, op] of [[10, 34, 0.16], [4, 16, 0.2]]) C.raw(`<path d="${A.ribD(q.map(p => [p[0], p[1] + o]), [0.5, w * 0.4, w * 0.8, w, w * 0.7], 40, 0, 3)}" fill="#ffd8bc" opacity="${op}" ${SOFT}/>`); }
  const V2 = V.scythe(C, { a: [268, 206], b: [478, 556], tip: [858, 424], lit: '#ffd8c0', t1: 0.3, t2: 0.53 });
  // her
  V.under(C, 206, 606, 130, 11); const o = { at: [196, 346], scale: 0.86, torso: 16, head: 2, lit: { dx: 5, dy: 3, rim: lit } }, R0 = Q.seer(C, o, { n: { to: V2.g1, hand: 'fist', a: -40 }, f: { to: V2.g2, hand: 'fist', a: -30, dir: [0, 1] } }); R0.draw({ mid: () => { V2.shaft(); R0.over('f', ['index', 'middle', 'ring', 'little']); } });
  // cut poppies in the air, petals
  V.cutPoppies(C, [[430, 388, 0.9, -50], [512, 330, 0.8, 30], [560, 560, 1, 100], [604, 280, 0.75, -20], [820, 560, 0.95, 60], [380, 470, 0.95, 20], [470, 250, 0.6, 70]]); V.petals(C, 46, [340, 190, 640, 400], 6);
  V.poppies(C, [[40, 612, 1.3], [96, 634, 1.4], [350, 640, 1.3], [430, 652, 1.4], [936, 652, 1.3], [1006, 668, 1.35], [1070, 650, 1.35], [1116, 640, 1.4], [4, 640, 1.4]], { seed: 8 });
  return C.svg();
};
