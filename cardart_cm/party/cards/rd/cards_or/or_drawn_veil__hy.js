'use strict';
// Drawn Veil (OA, 2026-12-22). A strolling company's stage in a market place after sunset. A foe in the crowd throws knives at the Duelist -> she runs the violet-black curtain along its rail in front of him -> three knives stand fast in its folds.
// Anchor: the curtain's leading edge in her hands. Layers: sky, roofs -> backcloth, posts, boards -> Duelist -> curtain -> knives -> her -> fingers -> footlights -> foe in the pit.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), U = require('../parts_du2'), Q = require('../parts_or4'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_drawn_veil', { land: [560, 300] }), r = rng(4), lit = '#ffcc88', fy = 452;
  // dusk over the market place: sky, gables, a church, a few lit windows
  A2.sky(C, 470, '#1c2448', '#d08a78'); let st = ''; for (let i = 0; i < 40; i++) st += `<circle cx="${f(r() * 1120)}" cy="${f(r() * 150)}" r="${f(0.8 + r() * 1.3)}" fill="#fff" opacity="0.7"/>`; C.raw(st);
  const gable = (x, w, y, h, c) => { path(C, PL([[x, 480], [x, y], [x + w / 2, y - h], [x + w, y], [x + w, 480]]), c, `stroke="${INK}" stroke-width="3"`); for (const [u, v] of [[0.28, 0.24], [0.66, 0.24], [0.28, 0.62], [0.66, 0.62]]) C.raw(`<rect x="${f(x + w * u - 7)}" y="${f(y + (480 - y) * v)}" width="15" height="20" fill="${r() < 0.55 ? '#ffc468' : '#161428'}" stroke="${INK}" stroke-width="2"/>`); };
  gable(-20, 90, 300, 70, '#2e2a48'); gable(58, 76, 330, 56, '#38304c'); gable(984, 82, 318, 66, '#38304c'); gable(1056, 96, 286, 80, '#2c2844');
  // the backcloth: a painted sea with a ship, laced into the frame
  const bc = 'M150,96H970V460H150Z'; path(C, bc, lg(C, [[0, '#8cb0b4'], [0.5, '#e0cc9c'], [0.52, '#3c7484'], [1, '#234c60']], 0, 96, 0, 460), `stroke="${INK}" stroke-width="5"`);
  clip(C, bc, () => { for (let j = 0; j < 6; j++) { const y = 290 + j * 30; let d = `M130,${y}`; for (let i = 0; i < 22; i++) d += `q${20},${-14 - j * 2} 40,0`; C.raw(`<path d="${d}V480H130Z" fill="${j % 2 ? '#3c7c8c' : '#2c6474'}" stroke="#16323e" stroke-width="2.6"/>`); }
    const sx = 846, sy = 306, P = (x, y) => [sx + x, sy + y]; path(C, S([P(-76, -18), P(-60, 22), P(48, 24), P(74, -24), P(30, -10), P(-40, -8)], 0.5), '#7c4c2c', `stroke="#2a1a10" stroke-width="4"`); line(C, [P(-6, -8), P(-4, -142)], 6, '#2a1a10'); path(C, S([P(-54, -126), P(48, -128), P(62, -80), P(50, -38), P(-58, -36), P(-44, -80)], 0.5), '#ecdcb8', `stroke="#3a2a1c" stroke-width="4"`); for (const x of [-24, 6, 34]) line(C, [P(x, -124), P(x + 8, -80), P(x, -40)], 6, '#b0503c', 0.7); path(C, PL([P(-4, -142), P(40, -154), P(-4, -164)]), '#b0503c', 'stroke="#2a1a10" stroke-width="2.6"');
    for (let i = 0; i < 9; i++) line(C, [[190 + i * 96, 90], [196 + i * 96, 280], [186 + i * 96, 470]], 22, '#141018', 0.16, SOFT); path(C, bc, '#180c20', 'opacity="0.24"'); });
  // posts, the rail, a string of small lanterns over the stage
  const wd = { pal: { base: '#6a4830', dark: '#1a0e08', lite: '#a87c54', edge: '#ffd49a' }, t: 9, grain: 8 };
  for (const x of [128, 992]) PV.fbar(C, [[x, -20], [x + 2, 230], [x, 470]], [19, 19, 20], { ...wd, seed: x });
  // boards toward us
  path(C, `M-10,${fy}H1130V600H-10Z`, lg(C, [[0, '#3a2416'], [0.5, '#8a5c34'], [1, '#c89050']], 0, fy, 0, 600)); for (let i = -9; i <= 9; i++) line(C, [[560 + i * 92, fy], [560 + i * 134, 600]], 3.2, '#1c0e06', 0.85); for (let i = 0; i < 34; i++) { const y = fy + 10 + r() * 120, x = r() * 1120; line(C, [[x, y], [x + (x - 560) * 0.05, y + 14]], 1.8, i % 2 ? '#1c0e06' : '#ffdca0', 0.45); } path(C, `M-10,${fy - 14}h1140v30h-1140Z`, '#0c0604', `opacity="0.6" ${SOFT}`);
  PV.fbar(C, [[-20, 44], [560, 48], [1140, 44]], [11, 11, 11], { ...wd, seed: 3, t: 5 });
  // the Duelist behind it, blade up
  const D = U.fit(C, 'duelist', { torso: 2 }, { at: [660, 332], scale: 0.9, hide: ['dagger', 'rapier'] }, { n: [756, 284], f: [738, 240], feet: { n: [622, 540], f: [762, 534] } });
  C.raw(`<ellipse cx="684" cy="578" rx="112" ry="10" fill="#0c0502" opacity="0.65" ${SOFT}/>`);
  K.lit(C, () => D.draw(), { dx: 4, dy: -4, rim: lit, solid: 1 }); U.rapier(C, [756, 284], -58, 250, { k: 1 }); K.lit(C, () => D.top(['hand_n']), { dx: 2, dy: 2, rim: lit });
  // the curtain, bunched where it comes from, drawn out to her hands
  const g1 = [596, 206], g2 = [592, 266], top = x => 58 + 3 * Math.sin(x / 40), cd = S([[66, 54], [200, 60], [340, 56], [480, 62], [604, 58], [618, 60], [610, 130], [604, 196], [614, 236], [610, 280], [626, 360], [636, 440], [620, 520, 1], [590, 536], [556, 522], [520, 540], [480, 524], [440, 542], [396, 526], [350, 544], [300, 528], [250, 544], [200, 528], [150, 542], [100, 530], [70, 540]], 0.55);
  C.raw(`<path d="${cd}" fill="#000" opacity="0.5" transform="translate(16,8)" ${SOFT}/>`);
  body(C, cd, { col: '#2e1f4c', dark: '#08040f', lite: '#a88ce0', w: 6, r: 20, sh: [-12, 6], kl: 0.6, inside: () => { const fold = (a, m, b, w) => { line(C, [a, m, b], w, '#0a0614', 0.75); line(C, [[a[0] + w * 0.8, a[1]], [m[0] + w * 0.8, m[1]], [b[0] + w * 0.9, b[1]]], w * 0.5, '#7c60b8', 0.5); };
    for (let i = 0; i < 15; i++) { const x = 84 + i * 27 + (i % 3) * 5; fold([x, 54], [x - 3 + r() * 8, 280], [x - 6 + r() * 14, 545], 9 + (i % 3) * 5); }
    for (const [x, w] of [[470, 9], [520, 11], [562, 8]]) { fold([x, 56], [L2([x, 100], g1, 0.55)[0], L2([x, 100], g1, 0.55)[1]], [g1[0] - 6, g1[1]], w); fold([g2[0] - 4, g2[1] + 4], [L2(g2, [x + 20, 500], 0.4)[0], 380], [x + 30, 535], w + 2); }
    line(C, [[70, 516], [340, 520], [628, 506]], 5, '#c8a860', 0.75); line(C, [[70, 526], [340, 530], [630, 516]], 2.4, '#c8a860', 0.6); } });
  for (let i = 0; i < 13; i++) { const x = 82 + i * 43.5; C.raw(`<circle cx="${f(x)}" cy="50" r="13" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${f(x)}" cy="50" r="13" fill="none" stroke="#d8b060" stroke-width="3.4"/>`); }
  // the three knives: points in the cloth, the cloth drawn in round each
  const knife = (p, a, L, pk = 1) => { const F = (x, y) => { const t = a * Math.PI / 180; return [p[0] + Math.cos(t) * x - Math.sin(t) * y, p[1] + Math.sin(t) * x + Math.cos(t) * y]; }; if (pk) { for (const [b, l0] of [[168, 1], [214, 0.8], [118, 0.75], [262, 0.55], [80, 0.5]]) { const t = (a + b) * Math.PI / 180, q = l => [p[0] + Math.cos(t) * l, p[1] + Math.sin(t) * l * 1.1]; line(C, [q(3), q(14 * l0), q(30 * l0)], 5 * l0 + 1, '#0a0614', 0.6); line(C, [[q(6)[0] + 3, q(6)[1] - 2], [q(14 * l0)[0] + 3, q(14 * l0)[1] - 2], [q(24 * l0)[0] + 3, q(24 * l0)[1] - 2]], 1.8, '#7c60b8', 0.6); } path(C, S([F(-6, -3), F(2, -8), F(8, 0), F(2, 8)]), '#05020a'); }
    body(C, PL([F(-4, -5), F(L * 0.2, -9.5), F(L * 0.5, -8), F(L * 0.5, 8), F(L * 0.2, 9.5), F(-4, 5)]), { col: '#c8d0d8', dark: '#4c545e', lite: '#ffffff', w: 3.6, r: 4, sh: [2, 4], inside: () => line(C, [F(0, 0), F(L * 0.5, 0)], 2, '#5c646e', 0.8) }); body(C, PL([F(L * 0.5, -12), F(L * 0.56, -12), F(L * 0.56, 12), F(L * 0.5, 12)]), { col: '#b08c48', dark: '#3a2810', lite: '#ffe8a8', w: 3, r: 2 }); body(C, S([F(L * 0.56, -5), F(L * 0.76, -8), F(L * 0.96, -6), F(L, 0), F(L * 0.96, 6), F(L * 0.76, 8), F(L * 0.56, 5)], 0.6), { col: '#7c3a28', dark: '#240c08', lite: '#ffb890', w: 3.6, r: 3 }); return F; };
  // her, walking it out
  const o = { at: [370, 336], scale: 0.87, torso: 14, head: 0, lit: { dx: -4, dy: -4, rim: lit } }; C.raw(`<ellipse cx="376" cy="592" rx="130" ry="10" fill="#0c0502" opacity="0.65" ${SOFT}/>`);
  const R = Q.seer(C, o, { n: { to: g2, hand: 'hook' }, f: { to: g1, hand: 'hook' } }); R.draw();
  // the bunched edge over her palms, her fingers over it
  { const d = A.ribD([[613, 90], [604, 150], g1, [(g1[0] + g2[0]) / 2 + 3, 238], g2, [606, 330], [622, 400]], [1, 8, 11, 12, 11, 9, 1], 50, 0, 3); body(C, d, { col: '#4a3478', dark: '#0a0614', lite: '#c0a8f0', w: 4.4, r: 5, sh: [4, 3] }); }
  for (const h of ['f', 'n']) K.lit(C, () => R.over(h, ['index', 'middle', 'ring', 'little']), { dx: -1, dy: -1, rim: '#a08c70' });
  knife([534, 92], 42, 80); knife([536, 366], 28, 88); knife([514, 452], 22, 88);
  // footlights along the lip
  const xs = [80, 240, 400, 560, 720]; for (const x of xs) PV.halo(C, [x, 574], 120, 0.6, '#ffb850'); body(C, PL([[-20, 594], [1140, 594], [1140, 640], [-20, 640]]), { col: '#5c3a20', dark: '#1a0c06', lite: '#ffc880', w: 5, r: 6 });
  for (const [i, x] of xs.entries()) { C.raw(`<rect x="${x - 6}" y="572" width="12" height="26" fill="#f4e4b8" stroke="${INK}" stroke-width="3"/>`); PV.flames(C, [{ b: [x, 574], a: -90, L: 34, w: 15, s: 2, ph: i }], { glow: 0.12 }); body(C, S([[x - 26, 618], [x - 28, 602], [x - 18, 594], [x, 588], [x + 18, 594], [x + 28, 602], [x + 26, 618]], 0.5), { col: '#a88448', dark: '#3a2410', lite: '#fff0b8', w: 4, r: 5 }); }
  // the thrower, down in front of the stage with his back to us, the next knife ready
  const M = Y.foe(C, [[1006, 900], [1004, 800], [1000, 700], [990, 600], [978, 548]], 1.2, -1, { L: [640, 420], lit: '#ffca88', eyes: 'none', rear: true, seed: 6, head: -6, rimW: 4.6, glow: 0.3 });
  M.arm([920, 610], [838, 560], [846, 470], null); knife([862, 372], 97, 104, 0); M.grip([848, 458], 97, 1);
  M.arm([1060, 610], [1106, 700], [1090, 800], 'open');
  return C.svg();
};
