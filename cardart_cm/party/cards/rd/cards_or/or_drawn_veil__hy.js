'use strict';
// Drawn Veil (OA, 2026-12-22). A strolling company's stage in a market place after sunset. A foe in the crowd throws knives at the Duelist -> she runs the violet-black curtain along its rail in front of him -> three knives stand fast in its folds.
// Anchor: the curtain's leading edge in her hands. It hangs from a rail at breast height, so he is seen over it. Layers: sky, roofs -> backcloth, posts, boards -> Duelist -> rail, curtain, rings -> knives -> her -> fingers -> footlights -> foe in the pit.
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
    const sx = 890, sy = 264, P = (x, y) => [sx + x, sy + y]; path(C, S([P(-76, -18), P(-60, 22), P(48, 24), P(74, -24), P(30, -10), P(-40, -8)], 0.5), '#7c4c2c', `stroke="#2a1a10" stroke-width="4"`); line(C, [P(-6, -8), P(-4, -142)], 6, '#2a1a10'); path(C, S([P(-54, -126), P(48, -128), P(62, -80), P(50, -38), P(-58, -36), P(-44, -80)], 0.5), '#ecdcb8', `stroke="#3a2a1c" stroke-width="4"`); for (const x of [-24, 6, 34]) line(C, [P(x, -124), P(x + 8, -80), P(x, -40)], 6, '#b0503c', 0.7); path(C, PL([P(-4, -142), P(40, -154), P(-4, -164)]), '#b0503c', 'stroke="#2a1a10" stroke-width="2.6"');
    for (let i = 0; i < 9; i++) line(C, [[190 + i * 96, 90], [196 + i * 96, 280], [186 + i * 96, 470]], 22, '#141018', 0.16, SOFT); path(C, bc, '#180c20', 'opacity="0.24"'); });
  // posts, the rail, a string of small lanterns over the stage
  const wd = { pal: { base: '#6a4830', dark: '#1a0e08', lite: '#a87c54', edge: '#ffd49a' }, t: 9, grain: 8 };
  for (const x of [128, 992]) PV.fbar(C, [[x, -20], [x + 2, 230], [x, 470]], [19, 19, 20], { ...wd, seed: x });
  // boards toward us
  path(C, `M-10,${fy}H1130V600H-10Z`, lg(C, [[0, '#3a2416'], [0.5, '#8a5c34'], [1, '#c89050']], 0, fy, 0, 600)); for (let i = -9; i <= 9; i++) line(C, [[560 + i * 92, fy], [560 + i * 134, 600]], 3.2, '#1c0e06', 0.85); for (let i = 0; i < 34; i++) { const y = fy + 10 + r() * 120, x = r() * 1120; line(C, [[x, y], [x + (x - 560) * 0.05, y + 14]], 1.8, i % 2 ? '#1c0e06' : '#ffdca0', 0.45); } path(C, `M-10,${fy - 14}h1140v30h-1140Z`, '#0c0604', `opacity="0.6" ${SOFT}`);
  // the Duelist behind it, blade up
  const dg = [744, 176], D = U.fit(C, 'duelist', { torso: 2 }, { at: [628, 312], scale: 0.88, hide: ['dagger', 'rapier'] }, { n: dg, f: [704, 246], feet: { n: [600, 540], f: [720, 534] } });
  K.lit(C, () => D.draw(), { dx: 4, dy: -4, rim: lit, solid: 1 }); U.rapier(C, dg, -46, 210, { k: 1 }); K.lit(C, () => D.top(['hand_n']), { dx: 2, dy: 2, rim: lit });
  // the rail on its two stands
  const ry = 212, x0 = 408, x1 = 926; C.raw(`<ellipse cx="660" cy="582" rx="330" ry="12" fill="#0c0502" opacity="0.6" ${SOFT}/>`);
  for (const x of [352, 948]) { body(C, PL([[x - 34, 584], [x - 26, 570], [x + 26, 570], [x + 34, 584]]), { col: '#5c3a20', dark: '#1a0c06', lite: '#ffc880', w: 4, r: 4 }); PV.fbar(C, [[x, ry - 16], [x + 1, 380], [x, 576]], [9, 9, 10], { ...wd, seed: x, t: 5 }); C.raw(`<circle cx="${x}" cy="${ry - 24}" r="12" fill="#b88c40" stroke="${INK}" stroke-width="4"/><circle cx="${x - 3}" cy="${ry - 27}" r="4" fill="#ffe8a8"/>`); }
  PV.fbar(C, [[330, ry], [650, ry + 2], [968, ry]], [7, 7, 7], { pal: { base: '#8a6438', dark: '#241408', lite: '#c89858', edge: '#ffe0a0' }, t: 3, grain: 4, seed: 3 });
  // the curtain, run out from the right-hand stand to her hands
  const g1 = [418, 272], g2 = [402, 344], hem = []; for (let i = 0; i <= 13; i++) hem.push([446 + i * 37, (i % 2 ? 566 : 580) - (i < 2 ? 14 : 0)]);
  const cd = S([[426, ry + 12], [436, ry + 9], [560, ry + 14], [700, ry + 10], [840, ry + 14], [930, ry + 10], [938, ry + 40], [930, 380], [938, 520], [934, 578, 1], ...hem.slice().reverse(), [424, 500], [400, 400], [394, 350], [402, 318], [410, 280], [416, 250]].map(q => q.slice(0, 2)), 0.6);
  C.raw(`<path d="${cd}" fill="#000" opacity="0.5" transform="translate(-10,8)" ${SOFT}/>`);
  body(C, cd, { col: '#38265e', dark: '#0a0614', lite: '#b89cf0', w: 6, r: 18, sh: [10, 6], kl: 0.7, inside: () => { const fold = (q, w) => { const d2 = S(q, 0.8, false), d3 = S(q.map(p => [p[0] + w * 0.95, p[1]]), 0.8, false); C.raw(`<path d="${d2}" stroke="#0a0614" stroke-width="${f(w * 1.7)}" fill="none" opacity="0.42" stroke-linecap="round" ${SOFT}/><path d="${d2}" stroke="#0a0614" stroke-width="${f(w * 0.5)}" fill="none" opacity="0.8" stroke-linecap="round"/><path d="${d3}" stroke="#8468c4" stroke-width="${f(w * 0.75)}" fill="none" opacity="0.42" stroke-linecap="round" ${SOFT}/>`); };
    // slack folds hanging plumb at the right, the nearer ones dragged to her hands
    for (let i = 0; i < 9; i++) { const x = 612 + i * 37 + (i % 3) * 5; fold([[x, ry + 8], [x - 5 + r() * 9, 330], [x + 4 - r() * 9, 450], [x - 4 + r() * 8, 584]], 9 + (i % 3) * 4); }
    for (const [x, xb, g, w] of [[452, 0, g1, 7], [492, 0, g1, 9], [534, 0, g1, 9], [578, 0, g1, 8]]) fold([[x, ry + 8], [L2([x, ry], g, 0.45)[0] + 6, L2([x, ry], g, 0.45)[1] - 4], [g[0] + 6, g[1] + 2]], w);
    for (const [xb, w] of [[452, 9], [492, 11], [536, 11], [582, 10]]) fold([[g2[0] + 6, g2[1] + 2], [L2(g2, [xb, 570], 0.4)[0] + 16, L2(g2, [xb, 570], 0.4)[1] - 12], [xb - 4, 520], [xb, 584]], w); fold([[g2[0] + 8, g2[1] - 4], [500, 366], [590, 420]], 7); fold([[g1[0] + 8, g1[1] + 4], [510, 300], [596, 306]], 6);
    const hs = hem.map(p => [p[0], p[1] - 24]); C.raw(`<path d="${S([[424, 536], ...hs, [940, 552]], 0.6, false)}" stroke="#d8b468" stroke-width="5" fill="none" opacity="0.8"/><path d="${S([[424, 546], ...hs.map(p => [p[0], p[1] + 10]), [940, 562]], 0.6, false)}" stroke="#d8b468" stroke-width="2.2" fill="none" opacity="0.65"/>`); } });
  for (let i = 0; i < 13; i++) { const x = 434 + i * 41 - (i > 8 ? 0 : 0); C.raw(`<ellipse cx="${f(x)}" cy="${ry + 3}" rx="9" ry="14" fill="none" stroke="${INK}" stroke-width="6.5"/><ellipse cx="${f(x)}" cy="${ry + 3}" rx="9" ry="14" fill="none" stroke="#e0b868" stroke-width="3.2"/>`); }
  // the three knives: points in the cloth, the cloth drawn in round each
  const knife = (p, a, L, pk = 1) => { const F = (x, y) => { const t = a * Math.PI / 180; return [p[0] + Math.cos(t) * x - Math.sin(t) * y, p[1] + Math.sin(t) * x + Math.cos(t) * y]; }; if (pk) { C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="20" ry="26" fill="#05020a" opacity="0.55" ${SOFT}/>`); for (const [b, l0] of [[200, 1], [250, 0.8], [150, 0.8], [100, 0.7]]) { const t = (a + b) * Math.PI / 180, q = l => [p[0] + Math.cos(t) * l, p[1] + Math.sin(t) * l * 1.2], w = 5 * l0; C.raw(`<path d="M${q(4).map(f)}Q${[q(22 * l0)[0] + 4, q(22 * l0)[1] + 5].map(f)} ${q(48 * l0).map(f)}" stroke="#0a0614" stroke-width="${f(w * 1.6)}" fill="none" stroke-linecap="round" opacity="0.5" ${SOFT}/>`); } line(C, [[F(6, 0)[0] + 3, F(6, 0)[1] + 16], [F(L * 0.5, 0)[0] + 8, F(L * 0.5, 0)[1] + 26], [F(L, 0)[0] + 14, F(L, 0)[1] + 34]], 17, '#05020a', 0.5, SOFT); }
    body(C, PL([F(pk ? 0 : -4, pk ? -8.5 : -5), F(L * 0.2, -9.5), F(L * 0.5, -8), F(L * 0.5, 8), F(L * 0.2, 9.5), F(pk ? 0 : -4, pk ? 8.5 : 5)]), { col: '#c8d0d8', dark: '#4c545e', lite: '#ffffff', w: 3.6, r: 4, sh: [2, 4], inside: () => line(C, [F(0, 0), F(L * 0.5, 0)], 2, '#5c646e', 0.8) }); body(C, PL([F(L * 0.5, -12), F(L * 0.56, -12), F(L * 0.56, 12), F(L * 0.5, 12)]), { col: '#b08c48', dark: '#3a2810', lite: '#ffe8a8', w: 3, r: 2 }); body(C, S([F(L * 0.56, -5), F(L * 0.76, -8), F(L * 0.96, -6), F(L, 0), F(L * 0.96, 6), F(L * 0.76, 8), F(L * 0.56, 5)], 0.6), { col: '#7c3a28', dark: '#240c08', lite: '#ffb890', w: 3.6, r: 3 });
    if (pk) { line(C, [F(5, -17), F(0, -8), F(-1, 0), F(0, 8), F(5, 17)], 6, '#05020a'); line(C, [F(-3, -14), F(-6, 0), F(-3, 14)], 2, '#b098e8', 0.75); } return F; };
  knife([566, 306], 30, 92); knife([690, 280], 36, 88); knife([640, 414], 22, 92);
  // her, leaning back on it
  const o = { at: [252, 340], scale: 0.89, rot: -9, torso: -4, head: 6, lit: { dx: 5, dy: -4, rim: lit } }; C.raw(`<ellipse cx="282" cy="596" rx="120" ry="9" fill="#0c0502" opacity="0.65" ${SOFT}/>`);
  const R = Q.seer(C, o, { n: { to: g2, hand: 'hook' }, f: { to: g1, hand: 'hook' } }); R.draw();
  // the bunched edge over her palms, her fingers over it
  { const d = A.ribD([[424, ry + 22], [420, 244], g1, [408, 306], g2, [404, 400], [420, 470]], [2, 9, 12, 13, 12, 10, 2], 50, 0, 3); body(C, d, { col: '#4c3680', dark: '#0a0614', lite: '#c8b0f8', w: 4.4, r: 5, sh: [4, 3] }); }
  for (const h of ['f', 'n']) K.lit(C, () => R.over(h, ['index', 'middle', 'ring', 'little']), { dx: 1, dy: -1, rim: '#a08c70' });
  // footlights along the lip
  const xs = [80, 240, 400, 560, 720]; for (const x of xs) PV.halo(C, [x, 574], 120, 0.6, '#ffb850'); body(C, PL([[-20, 594], [1140, 594], [1140, 640], [-20, 640]]), { col: '#5c3a20', dark: '#1a0c06', lite: '#ffc880', w: 5, r: 6 });
  for (const [i, x] of xs.entries()) { C.raw(`<rect x="${x - 6}" y="572" width="12" height="26" fill="#f4e4b8" stroke="${INK}" stroke-width="3"/>`); PV.flames(C, [{ b: [x, 574], a: -90, L: 34, w: 15, s: 2, ph: i }], { glow: 0.12 }); body(C, S([[x - 26, 618], [x - 28, 602], [x - 18, 594], [x, 588], [x + 18, 594], [x + 28, 602], [x + 26, 618]], 0.5), { col: '#a88448', dark: '#3a2410', lite: '#fff0b8', w: 4, r: 5 }); }
  // the thrower, down in front of the stage with his back to us, the next knife ready
  const M = Y.foe(C, [[1006, 900], [1004, 800], [1000, 700], [990, 600], [978, 548]], 1.2, -1, { L: [640, 420], lit: '#ffca88', eyes: 'none', rear: true, seed: 6, head: -6, rimW: 4.6, glow: 0.3 });
  M.arm([920, 610], [838, 560], [846, 470], null); knife([866, 350], 97, 176, 0); M.grip([848, 458], 97, 1);
  M.arm([1060, 610], [1106, 700], [1090, 800], 'open');
  return C.svg();
};
