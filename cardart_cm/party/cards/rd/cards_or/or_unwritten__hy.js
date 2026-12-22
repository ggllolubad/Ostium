'use strict';
// Erasure (or_unwritten, or-b3 redraw, 2026-12-22). A vaulted cellar of records. The great register lies open; the foe's name is on it -> she pares the name off the page with a scribe's knife, letter by letter from its end -> across the desk the foe goes the same way: its edge flakes off like dry ink and blows away. Anchor: the name.
// Layers: vault -> foe, flakes -> her -> desk, register -> name, scraped place -> knife, hand.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_unwritten', { land: [470, 500] }), L = [560, 120], lit = '#ffe0a8'; N.archiveVault(C); PV.cageLantern(C, [560, -20], 0.7, 0, { glow: 320 });
  N.crumble(C, () => { const M = Y.foe(C, [[196, 640], [200, 520], [206, 420], [214, 326], [226, 264]], 1.06, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.16 }); M.arm([146, 350], [70, 420], [84, 300], 'open'); M.arm([278, 346], [360, 400], [390, 300], 'open', true); },
    [[74, 262, 24], [52, 300, 26], [96, 250, 18], [60, 360, 22], [82, 410, 24], [110, 330, 16], [150, 160, 26], [142, 210, 22], [168, 118, 22], [150, 290, 18], [112, 450, 26], [124, 500, 30], [96, 550, 30], [146, 430, 15], [190, 96, 16], [160, 250, 10], [380, 262, 16], [404, 300, 14]], { dir: [-0.55, -0.75], n: 110, far: 210, rim: lit });
  const o = { at: [900, 560], scale: 1.4, mirror: true, hide: ['hand_n'] }, w = [742, 452], R = O.orac(C, 'oracle', { torso: 14, head: 14 }, o, { n: w, f: [760, 520] }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: lit });
  N.deskTop(C, 420, { L: [520, 470], warm: '#9c6c44' }); const B = N.bigLedger(C, [[330, 418], [700, 410], [760, 600], [290, 612]]), P = B.P, ln = (txt, v, h, col, x0 = 0.1) => N.script(C, txt, (s, t) => { const k = h / 400; return P(x0 + s * k, v - t * h / 190); }, { nib: 0.27, col });
  ln('aldred  benedict', 0.16, 15, '#2c1c10'); ln('corvin  silvester', 0.32, 16, '#2c1c10'); ln('tristan  osmund', 0.9, 19, '#2c1c10');
  const e = ln('mortimer', 0.64, 33, '#8c1810', 0.08), k = 33 / 400, u = s => 0.08 + s * k; const a = P(u(e * 0.56), 0.55), b = P(u(e) + 0.03, 0.55); N.scraped(C, a, b, 60);
  ['ad horas', 'nomina', 'eorum qui', 'manent', 'in libro'].forEach((t, i) => N.script(C, t, (x, y) => B.Lf(0.88 - x * 0.092, 0.2 + i * 0.17 - y * 0.06), { nib: 0.26, col: i === 1 ? '#8c1810' : '#4a3420' }));
  K.lit(C, () => R.top(['upperarm_n', 'forearm_n']), { dx: 5, dy: 4, rim: lit });
  const h = R.J('hand_n'), kk = 0.54, tip = [a[0] + 6, a[1] + 12], g = [690, 470]; N.scrapeKnife(C, g, tip, { sd: -1 }); N.LOG('er ' + [a, b, h].map(q => q.map(Math.round)).join(' | '));
  N.cuffHand(C, R.J('forearm_n'), [h[0], h[1]], 26, () => A3.gloveHand(C, [h[0] + 4, h[1]], 168, kk, { sk: '#b8a088', side: -1, fg: { thumb: { d: -26, b: [18, 16], w: 32 }, index: { d: -4, b: [14, 20] }, middle: { d: 3, seg: [46, 30, 22], b: [40, 56] }, ring: { d: 10, seg: [42, 28, 20], b: [50, 60] }, little: { d: 18, seg: [32, 22, 16], b: [54, 60] } } }).draw(), { lite: lit });
  return C.svg();
};
