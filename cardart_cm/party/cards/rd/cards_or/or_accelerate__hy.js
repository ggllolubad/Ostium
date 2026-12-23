'use strict';
// Full Gallop (OA, 2026-12-23). A dyke road across flat country, windmills far off, wind in the grass. She stands in a light cart and gives two horses their heads: they are at full stretch, manes and tails flying -> the foe that stood in the road has been flung off it behind the wheels, its axe in the air.
// Anchor: the two horses. Layers: sky, mills, fields, canal -> dyke road -> foe, dust -> far horse -> near horse -> cart, she, reins -> wheel, dust, grass flying by.
const K = require('../r2kit'), PV = require('../parts_pv'), A2 = require('../parts_al2'), BW = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bm'), O5 = require('../parts_or5'), Q = require('../parts_or4'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_accelerate', { land: [780, 330] }), r = rng(8), lit = '#fff0c0', hz = 330;
  A2.sky(C, hz, '#4c80a0', '#f4e4b4'); PV.halo(C, [980, 250], 360, 0.8, '#fff0b8');
  for (const [x, y, k] of [[180, 90, 1.5], [470, 60, 1.1], [760, 120, 1.4], [1010, 60, 1.2], [330, 190, 0.9], [620, 230, 0.8]]) { for (const [dx, dy, z] of [[-90, 12, 40], [-44, -6, 54], [10, -14, 60], [66, 2, 48], [112, 14, 34]]) C.raw(`<ellipse cx="${x + dx * k}" cy="${y + dy * k}" rx="${z * 1.4 * k}" ry="${z * 0.42 * k}" fill="#fff8e8" opacity="0.6" ${SOFT}/>`); }
  // flat fields to the horizon, a canal, three windmills
  path(C, `M-10,${hz}H1130V460H-10Z`, lg(C, [[0, '#a8b478'], [0.4, '#8c9c50'], [1, '#6c7c3c']], 0, hz, 0, 450)); for (let i = 0; i < 9; i++) { const y = hz + 5 + i * i * 1.3; line(C, [[-10, y], [560, y - 1], [1130, y]], 1.6 + i * 0.5, i % 2 ? '#c8c880' : '#5c6c34', 0.55); } path(C, PL([[-10, 366], [1130, 352], [1130, 362], [-10, 382]]), '#a8ccd8', 'stroke="#4c6c78" stroke-width="2"');
  const mill = (x, y, k, a) => { body(C, PL([[x - 15 * k, y], [x - 10 * k, y - 62 * k], [x + 10 * k, y - 62 * k], [x + 15 * k, y]]), { col: '#8c7460', dark: '#33261e', lite: lit, w: 2.4, r: 4 }); body(C, S([[x - 12 * k, y - 61 * k], [x - 7 * k, y - 76 * k], [x + 7 * k, y - 76 * k], [x + 12 * k, y - 61 * k]], 0.5), { col: '#5c4438', dark: '#20140e', lite: lit, w: 2.4, r: 3 }); const h = [x + 1, y - 66 * k]; for (let i = 0; i < 4; i++) { const t = (a + i * 90) * U.D2, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], z = (d, o) => [h[0] + u[0] * d * k + n[0] * o * k, h[1] + u[1] * d * k + n[1] * o * k]; path(C, PL([z(12, 1), z(52, 1), z(52, 13), z(12, 10)]), '#e8dcc0', 'stroke="#4c3a2c" stroke-width="1.6"'); line(C, [h, z(54, 0)], 2.6, '#3a2a20'); } C.raw(`<circle cx="${f(h[0])}" cy="${f(h[1])}" r="${3.4 * k}" fill="#3a2a20"/>`); };
  mill(640, 340, 1.3, 24); mill(226, 336, 0.62, 58); mill(838, 338, 0.9, 8); for (let i = 0; i < 16; i++) { const x = 220 + i * 56 + r() * 20; if (Math.abs(x - 640) < 40) continue; C.raw(`<ellipse cx="${f(x)}" cy="${hz + 2}" rx="${f(9 + r() * 10)}" ry="${f(6 + r() * 5)}" fill="#5c7048"/>`); }
  // the dyke: grass slope, the road on its crown
  path(C, S([[-20, 430], [300, 424], [700, 428], [1140, 420], [1140, 660], [-20, 660]], 0.7), '#6c7c38', 'stroke="#2c3416" stroke-width="4"'); path(C, S([[-20, 462], [300, 454], [700, 458], [1140, 450], [1140, 660], [-20, 660]], 0.7), lg(C, [[0, '#b89868'], [0.35, '#d8b880'], [1, '#8c6c48']], 0, 454, 0, 612), 'stroke="#5c4428" stroke-width="3"');
  for (let i = 0; i < 90; i++) { const x = r() * 1130, h = 10 + r() * 18; line(C, [[x, 460], [x - 5, 460 - h * 0.6], [x - 14, 458 - h]], 2.4, i % 2 ? '#4c5c28' : '#a8b058', 0.9); } for (let i = 0; i < 60; i++) { const y = 472 + r() * 132, k = (y - 460) / 140, x = r() * 1130, l = 50 + 130 * k; line(C, [[x, y], [x + l / 2, y - 1], [x + l, y]], 1.6 + 2.6 * k, i % 2 ? '#7c5c38' : '#fff0c8', 0.35); } for (const y of [520, 580]) line(C, [[-10, y + 4], [560, y], [1130, y - 5]], 10, '#7c5c3c', 0.4);
  // the foe, flung off the road behind
  { const Lm = { rim: '#fff0c0' }; B.foeLeg(C, Lm, [128, 505], [120, 540], [98, 566], 4, 0.6); B.foeLeg(C, Lm, [166, 505], [190, 530], [192, 566], -14, 0.62); }
  path(C, PL([[34, 340], [40, 280], [50, 250], [66, 240], [108, 240], [104, 350]]), '#14100c');
  const M = Y.foe(C, [[172, 530], [128, 478], [98, 406], [92, 334], [104, 300]], 0.66, 1, { L: [500, 60], lit, eyes: 'wide', seed: 5, head: -26, rimW: 3.6, glow: 0.3, shadow: false, near: { sh: [122, 352], el: [178, 372], wr: [212, 318], hand: 'open', drop: 0 } }); M.arm([70, 350], [22, 318], [36, 256], 'open');
  { const c = [196, 172], a = -28 * U.D2, u = [Math.cos(a), Math.sin(a)], q = (t, o) => [c[0] + u[0] * t - u[1] * o, c[1] + u[1] * t + u[0] * o]; body(C, PL([q(-74, -5), q(44, -4.4), q(44, 4.4), q(-74, 5)]), { col: '#7a5434', dark: '#1e1108', lite: '#ffe0a8', w: 3.4, r: 2 }); BW.battleAxe(C, q(-74, 0), q(32, 0), { sd: -1, W: 48, part: 'head' }); }
  const puff = (x, y, k, o = 0.7) => { for (const [a, b, z] of [[-60, -4, 30], [-34, -24, 34], [0, -34, 36], [34, -18, 30], [58, -2, 24], [0, -6, 40]]) C.raw(`<ellipse cx="${f(x + a * k)}" cy="${f(y + b * k)}" rx="${f(z * 1.25 * k)}" ry="${f(z * 0.8 * k)}" fill="${b < -20 ? '#fff0cc' : '#dcbc88'}" opacity="${o}" ${SOFT}/>`); };
  puff(150, 602, 0.8, 0.7); puff(250, 602, 0.6, 0.7); puff(40, 596, 0.6);
  // the horses
  for (const [x, y] of [[620, 566], [700, 560], [900, 556]]) puff(x, y, 0.6, 0.6); C.raw(`<ellipse cx="830" cy="582" rx="230" ry="12" fill="#2c1c10" opacity="0.5" ${SOFT}/>`);
  const gn = [500, 318], gf = [536, 284], bend = (a, b, s) => [a, L2(a, b, 0.5).map((v, i) => i ? v + s : v), b], rein = (a, b, s) => { const q = bend(a, b, s); line(C, q, 7, INK); line(C, q, 3.8, '#8c3a24'); line(C, q.map(p => [p[0], p[1] - 1]), 1.2, '#ffc890', 0.8); };
  const H2 = O5.galloper(C, [886, 550], 0.96, { col: '#b0a498', mane: '#4c4440', dark: '#241c1c', lite: '#fff4dc', gait: 1, seed: 7, blaze: false }); rein(gf, H2.bit, 18);
  const H1 = O5.galloper(C, [796, 582], 1.02, { col: '#8a4e2c', lite: '#ffdca0', seed: 4 }); rein([gn[0] - 8, gn[1] - 3], H1.bit, 26);
  // the cart: floor, front board, she behind its side, reins through both fists
  const fl = 500, x0 = 236, x1 = 474;
  C.raw(`<ellipse cx="360" cy="592" rx="170" ry="11" fill="#2c1c10" opacity="0.55" ${SOFT}/>`);
  PV.fbar(C, [[x1 - 40, fl + 4], L2([x1 - 40, fl + 4], H1.trace, 0.5), H1.trace], [8, 7, 6], { pal: { base: '#7c5434', dark: '#1e1008', lite: '#b88c5c', edge: '#fff0c0' }, t: 3, grain: 4, seed: 6 });
  const o = { at: [352, 302], scale: 0.7, torso: 14, head: -4, rot: 3, lit: { dx: -4, dy: 5, rim: lit } }, R = Q.seer(C, o, { n: { to: gn, hand: 'fist', a: -30, dir: [0, 1] }, f: { to: gf, hand: 'fist', a: -30, dir: [0, 1] } });
  R.draw({ mid: () => { const t = [[gn[0] - 4, gn[1] + 10], [gn[0] - 14, gn[1] + 48], [gn[0] - 6, gn[1] + 84]]; line(C, t, 7, INK); line(C, t, 3.8, '#8c3a24'); } });
  clip(C, 'M501,290H560V360H501Z', () => rein([gn[0] - 8, gn[1] - 3], H1.bit, 26));
  // near side of the cart over her skirts
  body(C, S([[x0 - 10, 416], [x0 + 30, 428], [x1 - 60, 424], [x1 - 14, 380], [x1 + 14, 372], [x1 + 10, fl - 20], [x1 - 4, fl + 16], [x0 + 6, fl + 18], [x0 - 8, fl - 10]], 0.35), { col: '#8c6038', dark: '#22120a', lite: '#ffe8b0', w: 5.5, r: 10, sh: [-4, 6], inside: () => { for (const y of [448, 474]) { line(C, [[x0 - 12, y], [x1 + 14, y - 3]], 4, '#22120a', 0.85); line(C, [[x0 - 12, y + 4], [x1 + 14, y + 1]], 1.8, '#ffe0a8', 0.5); } for (const x of [x0 + 46, x0 + 122, x1 - 34]) { line(C, [[x, 410], [x + 2, 520]], 13, '#22120a'); line(C, [[x, 410], [x + 2, 520]], 8, '#6c4426'); } } });
  line(C, [[x0 - 10, 416], [x0 + 30, 427], [x1 - 60, 423], [x1 - 14, 380], [x1 + 14, 371]], 13, INK); line(C, [[x0 - 10, 416], [x0 + 30, 427], [x1 - 60, 423], [x1 - 14, 380], [x1 + 14, 371]], 7.5, '#a8743c');
  O5.solidWheel(C, [350, 522], 70, { a: 20, lit });
  puff(268, 590, 0.8, 0.75); puff(330, 604, 0.6, 0.7); for (const [x, y] of [[560, 600], [640, 604]]) puff(x, y, 0.5, 0.6);
  for (let i = 0; i < 26; i++) { const x = 180 + r() * 560, y = 500 + r() * 90; const s = 2 + r() * 4; path(C, PL([[x, y], [x + s, y - s * 0.6], [x + s * 1.6, y + s * 0.4], [x + s * 0.6, y + s]]), '#5c4028', 'stroke="#22120a" stroke-width="1"'); }
  return C.svg();
};
