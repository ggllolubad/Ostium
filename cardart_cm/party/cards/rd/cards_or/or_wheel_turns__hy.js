'use strict';
// Fortune's Wheel (OB, 2026-12-23). A night fair. A foe swung its axe at her; she has just spun the painted wheel -> the blow is carried round over the wheel -> and the axe is sunk in the shoulder of the foe beside it.
// Anchor: the painted disc. Layers: sky, roofs, stalls, lamps -> trodden ground -> post, disc, leather tongue -> second foe -> axe -> first foe over its haft -> her, hand off the rim.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), B = require('../parts_bm'), U = require('../parts_du2'), Q = require('../parts_or4'), V = require('../parts_or5'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_wheel_turns', { land: [470, 240] }), r = rng(8), lit = '#ffc070';
  A2.sky(C, 420, '#141a38', '#4c3c54'); for (let i = 0; i < 90; i++) C.raw(`<circle cx="${f(r() * 1120)}" cy="${f(r() * 230)}" r="${f(0.8 + r() * 1.5)}" fill="#fff" opacity="${f(0.35 + r() * 0.6)}"/>`);
  // the town behind
  { let x = -20; while (x < 1130) { const w = 60 + r() * 60, h = 150 + r() * 90, t = 420 - h; path(C, PL([[x, 410], [x, t + 30], [x + w / 2, t - 10], [x + w, t + 30], [x + w, 410]]), r() < 0.5 ? '#2c3052' : '#363458', 'stroke="#0c0e1c" stroke-width="3"'); if (r() < 0.6) C.raw(`<rect x="${f(x + w * 0.4)}" y="${f(t + 36)}" width="11" height="14" fill="#ffc058" stroke="#0c0e1c" stroke-width="2"/>`); x += w * 0.96; } }
  PV.halo(C, [150, 330], 300, 0.6, '#ff9c40'); PV.halo(C, [800, 330], 330, 0.6, '#ff9c40');
  V.booth(C, 88, 452, 210, 236, { col: '#5c3a50', seed: 5, goods: 'fruit' }); V.booth(C, 690, 446, 190, 210, { col: '#3c4c5c', seed: 7 }); V.booth(C, 985, 456, 236, 250, { col: '#7c3828', seed: 9, goods: 'fruit' });
  for (const [x, y, k] of [[596, 214, 0.9], [856, 196, 0.8]]) { PV.fbar(C, [[x, y - 34], [x + 1, y + 100], [x, 452]], [5, 5, 6], { pal: { base: '#5c4028', dark: '#1a0e08', lite: '#a87c50', edge: '#ffd8a0' }, t: 3, grain: 4, seed: x }); PV.fbar(C, [[x - 4, y - 28], [x + 16, y - 30], [x + 34, y - 28]], [4, 4, 4], { pal: { base: '#5c4028', dark: '#1a0e08', lite: '#a87c50', edge: '#ffd8a0' }, t: 2, seed: x + 1 }); PV.halo(C, [x + 28, y + 14], 130, 0.8, '#ffb050'); require('../parts_bw6').hornLantern(C, [x + 28, y - 26], k); }
  // trodden earth, straw
  path(C, 'M-10,436H1130V640H-10Z', lg(C, [[0, '#2c2028'], [0.3, '#6c4c3a'], [1, '#4c3630']], 0, 436, 0, 612)); path(C, 'M-10,428H1130V462H-10Z', '#120a0c', `opacity="0.7" ${SOFT}`);
  for (let i = 0; i < 190; i++) { const x = r() * 1120, y = 456 + Math.pow(r(), 0.8) * 150, k = (y - 430) / 170; line(C, [[x, y], [x + (r() - 0.5) * 44 * k, y + (r() - 0.5) * 9]], 1.4 + 1.6 * k, i % 3 ? '#1c1010' : '#e0b468', 0.55); } for (const [x, w] of [[160, 200], [700, 190], [980, 200]]) C.raw(`<ellipse cx="${x}" cy="486" rx="${w}" ry="22" fill="#ffb050" opacity="0.28" ${SOFT}/>`);
  // the wheel on its post
  const c = [452, 236], R = 146; V.under(C, c[0], 560, 150, 13); const wd = { base: '#6a4628', dark: '#1a0e08', lite: '#b88850', edge: '#ffd8a0' };
  PV.fbar(C, [[c[0] - 92, 556], [c[0], 550], [c[0] + 92, 556]], [11, 12, 11], { pal: wd, t: 4, grain: 5, seed: 2 }); PV.fbar(C, [[c[0], 36], [c[0] + 1, 300], [c[0], 552]], [13, 13, 14], { pal: wd, t: 5, grain: 9, seed: 3 }); for (const s of [-1, 1]) PV.fbar(C, [[c[0] + s * 70, 546], [c[0] + s * 42, 498], [c[0] + s * 8, 446]], [8, 8, 8], { pal: wd, t: 3, grain: 4, seed: 6 + s });
  V.luckDisc(C, c, R, 7);
  body(C, S(V.ell(c, 13, 13, 14)), { col: '#8c8c90', dark: '#1c1c22', lite: '#fff', w: 4, r: 4 });
  // the leather tongue, flicked aside by the pegs
  body(C, S([[c[0] - 11, 58], [c[0] + 11, 58], [c[0] + 13, 78], [c[0] + 26, 98], [c[0] + 34, 112], [c[0] + 20, 110], [c[0] + 4, 94], [c[0] - 9, 78]], 0.6), { col: '#7c4424', dark: '#2c1006', lite: '#f0b070', w: 3.6, r: 4 }); for (const y of [64, 74]) C.raw(`<circle cx="${c[0]}" cy="${y}" r="3.4" fill="#c8a058" stroke="${INK}" stroke-width="2"/>`);
  // its turning: short streaks along the rim
  for (const [a0, a1, k, w] of [[-172, -128, 1.13, 8], [-160, -112, 1.2, 5], [-66, -20, 1.12, 8], [-52, -6, 1.19, 5], [24, 62, 1.12, 7], [120, 158, 1.12, 7]]) { const q = V.ell(c, R * k, R * k, 10, a0, a1); C.raw(`<path d="${A.ribD(q, [0.4, w * 0.6, w * 0.4, 0.4], 26, 0, 3)}" fill="#ffe8b0" opacity="0.75"/>`); }
  // the foe beside it, struck
  const M2 = Y.foe(C, [[958, 596], [962, 494], [958, 400], [972, 316], [986, 268]], 0.92, -1, { L: [700, 330], lit, eyes: 'wide', seed: 9, head: -10, rimW: 4, glow: 0.36 });
  M2.cleaver([956, 346], [900, 436], [866, 474], 106, -1, 1.0);
  // the first foe, swung right round
  const a = [716, 330], b = [916, 254]; { const q = [[262, 190], [320, 84], [440, 22], [600, 12], [770, 56], [880, 130], [926, 206]]; C.raw(`<path d="${A.ribD(q, [0.5, 14, 28, 22, 3], 50, 0, 3)}" fill="#ffe8c0" opacity="0.34"/>`); C.raw(`<path d="${A.ribD(q.map(p => [p[0], p[1] + 26]), [0.4, 5, 8, 6, 0.5], 50, 0, 3)}" fill="#fff4dc" opacity="0.6"/>`); }
  Q.T.backArm(C, { col: '#0c0807' }, [724, 318], [796, 372], L2(a, b, 0.58), 0.93, null, '#d8a468');
  const M1 = Y.foe(C, [[652, 596], [660, 496], [664, 402], [688, 314], [716, 264]], 0.93, 1, { L: [840, 330], lit, eyes: 'wide', seed: 4, head: 10, rimW: 4, glow: 0.36 });
  const X = V.axeIn(C, a, b, { sd: 1, W: 92, cut: 0.72 }); M1.grip(L2(a, b, 0.6), U.ang(a, b)); M1.arm([676, 334], [688, 420], L2(a, b, 0.16), null); M1.grip(L2(a, b, 0.16), U.ang(a, b));
  // her
  V.under(C, 158, 604, 130, 11); const R0 = Q.seer(C, { at: [150, 336], scale: 0.9, torso: 5, head: 2, lit: { dx: -5, dy: 3, rim: lit } }, { n: { to: [330, 312], hand: 'open', a: 14 }, f: { to: [262, 392], hand: 'open', a: 10, dir: [0, 1] } }); R0.draw();
  return C.svg();
};
