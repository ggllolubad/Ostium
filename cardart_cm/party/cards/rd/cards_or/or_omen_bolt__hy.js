'use strict';
// Portent (OA, 2026-12-22). Vineyard terraces at night. She stands on the upper terrace and points -> a comet with two tails comes down out of the stars exactly along her finger -> on to the foe between the vines below.
// Anchor: the comet. Layers: sky, hills, village -> far terraces -> middle terrace -> foe -> comet -> near vines -> her on her wall.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), B = require('../parts_bm'), U = require('../parts_du2'), Q = require('../parts_or4'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_omen_bolt', { land: [330, 330] }), r = rng(12), lit = '#ffe2b0', cold = '#c8d8ff';
  A2.sky(C, 380, '#0c1430', '#4c5c88'); let st = ''; for (let i = 0; i < 170; i++) { const z = Math.pow(r(), 3); st += `<circle cx="${f(r() * 1120)}" cy="${f(r() * 330)}" r="${f(0.7 + z * 2.2)}" fill="${i % 5 ? '#ffffff' : '#ffe8c0'}" opacity="${f(0.4 + r() * 0.6)}"/>`; } C.raw(st);
  // hills folded with terraces, a village and its tower on the crest
  path(C, S([[-20, 300], [120, 268], [260, 292], [420, 262], [600, 292], [780, 250], [960, 270], [1140, 232], [1140, 460], [-20, 460]], 0.7), '#2c3858', 'stroke="#101a30" stroke-width="3"');
  for (const [x, w, h] of [[404, 20, 18], [424, 24, 24], [450, 16, 44], [468, 26, 20], [496, 20, 16]]) { path(C, PL([[x, 272], [x, 268 - h], [x + w / 2, 258 - h], [x + w, 268 - h], [x + w, 272]]), '#1c2440', 'stroke="#0c1226" stroke-width="2.4"'); if (w > 21) C.raw(`<rect x="${x + 9}" y="${262 - h * 0.4}" width="6" height="7" fill="#ffc860"/>`); }
  for (let j = 0; j < 5; j++) { const y = x => 306 + j * 19 + 14 * Math.sin(x / 170 + j * 0.6); const q = []; for (let i = 0; i <= 28; i++) q.push([-20 + i * 42, y(-20 + i * 42)]); path(C, `${S(q, 0.8, false)}L1160,520L-20,520Z`, mix('#34445c', '#2c3c44', j / 5), 'stroke="#10182a" stroke-width="2.4"'); for (let i = 0; i < 74; i++) { const x = -10 + i * 15.4 + r() * 5; C.raw(`<ellipse cx="${f(x)}" cy="${f(y(x) - 3)}" rx="${f(5 + j)}" ry="${f(4 + j * 0.8)}" fill="${r() < 0.5 ? '#40584c' : '#223430'}" stroke="#101a20" stroke-width="1.4"/>`); } }
  // the middle terrace where the foe is: its back row of vines, trodden earth, its wall
  const ty = x => 402 + 8 * Math.sin(x / 210); { const q = []; for (let i = 0; i <= 28; i++) q.push([-20 + i * 42, ty(-20 + i * 42)]); path(C, `${S(q, 0.8, false)}L1160,640L-20,640Z`, lg(C, [[0, '#4c4c50'], [0.4, '#6c6460'], [1, '#3c3438']], 0, 400, 0, 600), `stroke="#14141c" stroke-width="3"`); }
  Q.vines(C, -20, 1140, x => ty(x) + 12, 0.86, { seed: 7, gap: [[160, 372]] });
  PV.halo(C, [330, 470], 420, 0.75, '#ffd8a0'); for (const [a, b, o2] of [[420, 70, 0.22], [280, 46, 0.3]]) C.raw(`<ellipse cx="320" cy="520" rx="${a}" ry="${b}" fill="#ffdca8" opacity="${o2}" ${SOFT}/>`);
  for (let i = 0; i < 80; i++) { const x = r() * 760, y = 440 + r() * 130; line(C, [[x, y], [x + 6 + r() * 14, y + 1]], 2, i % 2 ? '#241c20' : '#d8c0a0', 0.4); }
  // the foe: thrown back, sword still in its fist
  const h = [318, 330], M = Y.foe(C, [[258, 560], [262, 462], [254, 370], [226, 288], [196, 244]], 0.92, 1, { L: [340, 318], lit, eyes: 'wide', seed: 5, head: -14, rimW: 4.4, glow: 0.4, near: { sh: [272, 318], el: [344, 402], wr: [424, 402], hand: 'open', drop: 0 } });
  M.sword([190, 312], [96, 322], [64, 238], -104, 170, 9);
  // the comet, and what it does where it strikes: a hard light, cloth and leaves torn off, earth thrown up
  Q.comet(C, h, 38, -36, 760, { bend: 0.16 });
  { const r2 = rng(8); for (let i = 0; i < 15; i++) { const a = (62 + i * 8.6 + r2() * 5) * U.D2, l0 = 50 + r2() * 12, l = 14 + r2() * 40; line(C, [[h[0] + Math.cos(a) * l0, h[1] + Math.sin(a) * l0], [h[0] + Math.cos(a) * (l0 + l), h[1] + Math.sin(a) * (l0 + l)]], 2 + r2() * 3, i % 3 ? '#ffd890' : '#ffffff', 0.9); } }
  // the near row of vines, between him and her
  Q.vines(C, 448, 752, 604, 1.02, { seed: 11, step: 100, lit: '#ffdca8', leaf: ['#54603c', '#64683c', '#384830', '#74683c'] });
  // her terrace: a dry stone wall, turf on its lip
  const wy = x => 528 + 5 * Math.sin(x / 60); Q.dryWall(C, 752, 1140, wy, () => 640, { lit: '#ffe4c0', bh: 24 }); body(C, S([[738, 530], [760, 514], [860, 508], [980, 512], [1140, 506], [1140, 540], [1060, 536], [960, 546], [880, 534], [800, 546], [752, 542]], 0.7), { col: '#4c5840', dark: '#141c18', lite: '#ffe0b0', w: 4, r: 6 }); for (let i = 0; i < 60; i++) { const x = 750 + r() * 380; line(C, [[x, 520], [x + 2, 508], [x - 5 + r() * 10, 496 - r() * 6]], 2.4, i % 2 ? '#3c4a38' : '#7c8458', 0.9); }
  C.raw(`<ellipse cx="960" cy="522" rx="96" ry="8" fill="#05060a" opacity="0.6" ${SOFT}/>`);
  const o = { at: [952, 296], scale: 0.77, mirror: true, torso: 8, head: 2, lit: { dx: 5, dy: 3, rim: lit } }, R = Q.seer(C, o, { n: { to: [738, 264], hand: 'point', a: -2, k: 0.42 }, f: { to: [812, 344], hand: 'open', dir: [0.2, 1] } }); R.draw();
  return C.svg();
};
