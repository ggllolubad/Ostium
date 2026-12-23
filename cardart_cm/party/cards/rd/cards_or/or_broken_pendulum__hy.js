'use strict';
// Hitch (OC, 2026-12-23). Inside a barbican. She has knocked the pawl out of the gate winch -> the portcullis fell one jerk, hung there on a line of small still stars -> and now it comes the rest of the way, on to the shield a foe has thrown up over its head.
// Anchor: the points in the shield. Layers: gate wall, arch, road in daylight -> foe, shield -> portcullis, its slot -> chain, pulleys -> winch, pawl -> her, mallet.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), B = require('../parts_bm'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), OF = require('../parts_orf'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_broken_pendulum', { land: [320, 290] }), r = rng(5), lit = '#ffe4b0', P = V.cam(520, 330, 1.55, 700), ax = [112, 528], ay = 214, fl = 556;
  // the wall of the gate, dressed stone, lit through the arch
  path(C, 'M-10,-10H1130V640H-10Z', '#2c261e'); G.masonry(C, (x, y) => [x, y], -20, 1140, 566, -20, { h: 47, bw: 104, col: ['#7c6e58', '#6e614d', '#887a62', '#625643'], joint: '#241c14', lite: '#e8d4a8', seed: 6, w: 3.6 });
  path(C, 'M-10,-10H1130V640H-10Z', rg(C, [[0, '#ffdc9c', 0.28], [0.45, '#3c2c1c', 0.1], [1, '#0c0806', 0.72]], [330, 330], 860));
  // the arch: what lies outside, then its deep reveal and voussoirs
  const cx = (ax[0] + ax[1]) / 2, hw = (ax[1] - ax[0]) / 2, arch = (k, y1 = fl) => `M${cx - hw - k},${y1}V${ay - 20}Q${cx - hw - k},${ay - 214 - k} ${cx},${ay - 232 - k}Q${cx + hw + k},${ay - 214 - k} ${cx + hw + k},${ay - 20}V${y1}Z`;
  body(C, arch(52), { col: '#9c8c70', dark: '#2c2218', lite: '#ffecc0', w: 5, r: 12, sh: [-6, 5], inside: () => { for (let i = 0; i < 9; i++) for (const s of [0, 1]) { const y = fl - i * 48, x = s ? cx + hw - 4 : cx - hw - 56; path(C, PL([[x, y], [x + 60, y], [x + 60, y - 46], [x, y - 46]]), i % 2 ? '#a89678' : '#8c7c62', 'stroke="#2c2218" stroke-width="4"'); line(C, [[x + 6, y - 42], [x + 54, y - 42]], 2, '#ffecc0', 0.5); } } });
  clip(C, arch(0), () => { A2.sky(C, 420, '#8cb0c0', '#fff0cc'); PV.halo(C, [250, 230], 300, 0.9, '#fff8dc');
    path(C, S([[90, 390], [180, 352], [300, 376], [420, 340], [560, 366], [560, 470], [90, 470]], 0.7), '#a4b0a0', 'stroke="#5c6c60" stroke-width="2"'); for (let i = 0; i < 40; i++) C.raw(`<ellipse cx="${f(100 + i * 11)}" cy="${f(414 + r() * 6)}" rx="${f(12 + r() * 8)}" ry="${f(10 + r() * 14)}" fill="${['#7c8c68', '#6c7c5c', '#8c9c74'][i % 3]}" stroke="#3c4c38" stroke-width="1.4"/>`);
    path(C, 'M80,424H560V640H80Z', '#a8a468'); path(C, PL([[300, 422], [336, 422], [600, 640], [60, 640]]), '#d8c090'); for (let i = 0; i < 90; i++) { const t = r(), y = 428 + t * 130, x = 100 + r() * 440; line(C, [[x, y], [x + 3 + t * 5, y - 3 - t * 5]], 1.4 + t, i % 2 ? '#7c8048' : '#8c7448', 0.6); } });
  // floor: big worn flags in perspective
  { const y0 = fl - 4; path(C, `M-10,${y0}H1130V640H-10Z`, '#7c6c54'); const Px = V.cam(520, 330, 1.55, 560); for (let i = 0; i < 5; i++) line(C, [[-10, y0 + 6 + i * i * 5], [1130, y0 + 6 + i * i * 5]], 3, '#2c2218', 0.8); for (let i = -12; i < 14; i++) line(C, [[520 + i * 92, y0], [520 + i * 128, 640]], 3, '#2c2218', 0.8); path(C, `M-10,${y0}H1130V640H-10Z`, rg(C, [[0, '#ffe8b0', 0.42], [0.5, '#7c6040', 0.1], [1, '#0c0806', 0.7]], [320, 570], 620)); path(C, `M-10,${y0 - 14}H1130V${y0 + 10}H-10Z`, '#0c0806', `opacity="0.4" ${SOFT}`); void Px; }
  // the foe: down on one knee under the weight, both fists in the shield's straps over its head
  const Lm = { rim: '#ffe0a8' }, kx = 318; V.under(C, kx, 578, 150, 12, 0.6);
  Q.T.backArm(C, { col: '#0c0908' }, [kx + 26, 402], [kx + 118, 372], [kx + 108, 304], 0.68, 'fist', '#f0d0a0');
  B.foeLeg(C, Lm, [kx + 14, 494], [kx + 84, 486], [kx + 78, 562], 4, 0.72);
  const M = G.foe(C, [kx - 6, 578], 296, 1, { k: 0.66, lean: [-8, -14, -8, 4, 14], w: [150, 128, 104, 90, 42], L: [300, 200], lit, eyes: 'wide', head: 10, seed: 5, glow: 0.2, shadow: false });
  require('../parts_bw').battleAxe(C, [62, 562], [168, 566], { sd: 1, W: 36 });
  // the shield, seen from a little below: planks, iron rim, its grips; the points gone through it
  const sc = [kx + 8, 268], sr = [150, 30], sa = 3, el = (k, dy = 0, n = 40) => V.ell([sc[0], sc[1] + dy], sr[0] * k, sr[1] * k, n, 0, 360, sa);
  M.arm(M.at(22.8, -0.5), [kx - 92, 372], [kx - 74, 304], 'fist');
  body(C, S(el(1, -12)), { col: '#5c6066', dark: '#1c2026', lite: '#e8eef0', w: 5, r: 5 }); body(C, S(el(1)), { col: '#6c7076', dark: '#1c2026', lite: '#f4f8f8', w: 5, r: 5, sh: [0, -4] });
  body(C, S(el(0.92, 1)), { col: '#8c6238', dark: '#2c180a', lite: '#ffd89c', w: 4, r: 8, inside: () => { for (let i = -4; i <= 4; i++) line(C, [[sc[0] + i * 32 - 6, sc[1] - 34], [sc[0] + i * 32 + 6, sc[1] + 36]], 3, '#2c180a', 0.9); } });
  for (const x of [-80, 100]) body(C, S([[sc[0] + x - 26, sc[1] + 6], [sc[0] + x, sc[1] + 20], [sc[0] + x + 26, sc[1] + 7], [sc[0] + x + 24, sc[1] + 15], [sc[0] + x, sc[1] + 30], [sc[0] + x - 24, sc[1] + 15]]), { col: '#4c3020', dark: '#1c0e08', lite: '#c08c5c', w: 3.4, r: 3 });
  M.grip([kx - 70, 289], 4); PV.gripFist(C, [kx + 109, 294], [1, 0.02], 0.66, { col: M.col, rim: '#f0d0a0', op: 0.9 });
  // the portcullis: seven oak bars shod with iron, five cross bars, all pinned; it runs in a slot in front of the arch
  const gb = 236, gx = [ax[0] - 10, ax[1] + 10], wood = { base: '#6c4c30', dark: '#1c1008', lite: '#c09460', edge: '#ffe4b0' }, iron = { base: '#5c6068', dark: '#16181c', lite: '#a8b0b8', edge: '#ffffff' };
  for (const x of [gx[0] - 14, gx[1] + 14]) { path(C, PL([[x - 15, -10], [x + 15, -10], [x + 15, fl], [x - 15, fl]]), '#0c0806'); line(C, [[x - 14, -10], [x - 14, fl]], 3, '#d8bc8c', 0.5); }
  // the line of still stars where it hung
  const bars = Array.from({ length: 7 }, (_, i) => gx[0] + 14 + i * (gx[1] - gx[0] - 28) / 6);
  for (const x of bars) { for (const [y, l, o] of [[-6, 40, 0.8]]) line(C, [[x - 9, y], [x - 9, y + l]], 2, '#ffe8c0', o); }
  for (let i = 4; i >= 0; i--) { const y = gb - 34 - i * 52; PV.fbar(C, [[gx[0] - 18, y], [cx, y + 1], [gx[1] + 18, y]], [11, 11, 11], { pal: wood, t: 5, grain: 12, seed: i + 3 }); }
  bars.forEach((x, i) => { PV.fbar(C, [[x, -20], [x, 90], [x, gb - 4]], [12, 12, 12], { pal: wood, t: 5, grain: 8, seed: i + 9 }); body(C, PL([[x - 13, gb - 26], [x + 13, gb - 26], [x + 12, gb - 4], [x + 1, gb + 34 + (i % 2) * 3], [x - 12, gb - 4]]), { col: '#6c727a', dark: '#1c2026', lite: '#ffffff', w: 4, r: 5, sh: [4, 3] }); for (let j = 0; j < 5; j++) { const y = gb - 34 - j * 52; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#8c949c" stroke="${INK}" stroke-width="3"/><circle cx="${f(x - 2)}" cy="${f(y - 2)}" r="2" fill="#fff"/>`); } });
  // where the points went in: split boards, splinters
  for (const x of bars.slice(2, 6)) if (Math.abs(x - sc[0]) < 140) { path(C, PL([[x - 15, 262], [x - 6, 254], [x + 3, 259], [x + 14, 253], [x + 10, 266], [x + 2, 272], [x - 8, 269]]), '#120a06', 'opacity="0.9"'); }
  B.shards(C, [[190, 250, 15, -40], [452, 246, 17, 220], [240, 226, 11, 250], [404, 224, 12, -70], [168, 288, 10, 20], [478, 286, 11, 150], [350, 220, 9, 280]], 'wood', 4);
  // the jolt: dust shaken out of the slots and off the bars, chips off the shield's rim
  { const r2 = rng(8); for (const [x, y, w, h] of [[gx[0] - 14, 250, 26, 60], [gx[1] + 14, 250, 26, 60], [190, 262, 34, 16], [462, 260, 34, 16]]) for (let i = 0; i < 6; i++) C.raw(`<ellipse cx="${f(x + (r2() - 0.5) * w * 1.6)}" cy="${f(y + (r2() - 0.5) * h * 2)}" rx="${f(w * (0.4 + r2() * 0.5))}" ry="${f(h * (0.2 + r2() * 0.2))}" fill="#e8d4ac" opacity="0.16" ${SOFT}/>`); let g = ''; for (let i = 0; i < 150; i++) { const s2 = i % 2 ? 1 : -1, x = sc[0] + s2 * (60 + r2() * 150), y = 236 + r2() * 120 * r2(); g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + r2() * 1.8)}" fill="${['#f4e4bc', '#c8a878', '#6c5030'][i % 3]}" opacity="0.8"/>`; } C.raw(g); }
  // the winch: two oak cheeks, a drum with the chain on it, a toothed iron wheel with no spokes; the pawl knocked out
  G.chain6(C, [[cx, -14], [cx, 20]], 12); // (over the arch it runs up through the vault)
  C.g('translate(-34,0)', () => {
  G.chain6(C, [[718, -14], [718, 180], [719, 392]], 13);
  V.under(C, 742, 578, 150, 13, 0.6); const oak = (a, b, w, s) => PV.fbar(C, [a, L2(a, b, 0.5), b], [w, w, w], { pal: wood, t: w * 0.4, grain: 9, seed: s });
  oak([836, 582], [806, 372], 13, 4); oak([770, 582], [806, 372], 13, 5);
  G.drum(C, [660, 432], [800, 432], 44, { chainFrom: 676, n: 5 });
  G.ratchet(C, 742 + 68, 432, 74, { turn: 11, n: 11 });
  oak([690, 582], [652, 370], 15, 6); oak([612, 582], [652, 370], 15, 7); oak([600, 580], [850, 580], 11, 8); C.raw(`<circle cx="652" cy="432" r="15" fill="#5c6068" stroke="${INK}" stroke-width="5"/><circle cx="648" cy="428" r="4" fill="#fff"/>`);
  });
  G.pawl(C, [764, 288], -150, 1.2); for (const [a, b] of [[[796, 350], [790, 366]], [[770, 346], [774, 362]], [[822, 346], [812, 362]]]) line(C, [a, b], 3.4, '#fff0c0', 0.95);
  // her: the mallet has just gone through
  V.under(C, 1000, 600, 120, 11, 0.55); const g = [908, 396], ma = 198; const R0 = Q.seer(C, { at: [1002, 342], scale: 0.86, mirror: true, torso: 14, head: 6, lit: { dx: -5, dy: 3, rim: '#ffe0a8' } }, { n: { to: g, hand: 'fist', a: -20 }, f: { to: [880, 272], hand: 'open', a: -6, dir: [0.4, 1] } });
  R0.draw({ mid: () => G.mallet(C, g, ma, 1) });
  return C.svg();
};
