'use strict';
// Erasure (or_unwritten; OS, 2026-12-23). A vaulted cellar of records. The great register lies open before her, its foot at her side of the desk; the foe's name is on it -> she pares the name off the page with a scribe's knife, letter by letter from its end, and the ink lifts off in flakes -> across the desk the foe goes the same way: its edge flakes off like dry ink and blows away. Anchor: the name.
// Layers: vault -> foe, flakes -> her -> desk, register -> name, scraped place -> knife, near hand.
const { K, PV, U, Y, Q, N, hy, armOver, LOG, P2 } = require('../parts_ors');
module.exports = () => {
  const C = hy.card('or_unwritten', { land: [470, 500] }), L = [560, 120], lit = '#ffe0a8'; N.archiveVault(C); PV.cageLantern(C, [560, -20], 0.7, 0, { glow: 320 });
  N.crumble(C, () => { const M = Y.foe(C, [[196, 640], [200, 520], [206, 420], [214, 326], [226, 264]], 1.06, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.16, near: { sh: [274, 340], el: [352, 400], wr: [386, 304], hand: 'open', drop: 0 } }); M.arm([146, 350], [70, 420], [84, 300], 'open'); },
    [[74, 262, 24], [52, 300, 26], [96, 250, 18], [60, 360, 22], [82, 410, 24], [110, 330, 16], [150, 160, 26], [142, 210, 22], [168, 118, 22], [150, 290, 18], [112, 450, 26], [124, 500, 30], [96, 550, 30], [146, 430, 15], [190, 96, 16], [160, 250, 10], [380, 262, 16], [404, 300, 14]], { dir: [-0.55, -0.75], n: 110, far: 210, rim: lit });
  const P = N.deskPage({ hy: 214, vx: 430, h: 0.395, F: 600 }, [726, 452], 11), xh = 0.0535, tl = 1.75, v0 = 0.19, e10 = 0.024 + xh * N.scriptW('morti'), top0 = (u, v) => P(u, v, 0.055), tip0 = top0(e10 + 0.002, v0 + 0.05), g = [tip0[0] + 122, tip0[1] - 98];
  const lt = { dx: -6, dy: 5, rim: lit }, R = Q.seer(C, { at: [908, 566], scale: 1.4, mirror: true, torso: 12, head: 12, lit: lt }, { n: { to: g, hand: 'fist', abs: -128, dir: [0.2, 1] }, f: { to: [780, 476], hand: 'fist', e: [850, 452] } }); R.draw();
  N.deskTop(C, 420, { L: [520, 470], warm: '#9c6c44' });
  const G = N.readersBook(C, P, 0.5, 0.42), BK = '#2c1c10', RD = '#a01810';
  [['aldred benedict', 0.365], ['corvin silvester', 0.085], ['tristan osmund', 0.03]].forEach(([t, v]) => N.writeOn(C, G, t, 0.04, v, 0.021, { nib: 0.27, col: BK, tall: 1.4 }));
  const e1 = N.writeOn(C, G, 'morti', 0.024, v0, xh, { nib: 0.33, col: RD, tall: tl }), e2 = 0.024 + xh * N.scriptW('mortimer'); N.paredAway(C, G, e1 - 0.01, e2, v0 - 0.012, v0 + 0.115); N.writeOn(C, G, 'mer', e1, v0, xh, { nib: 0.22, col: '#c88a70', tall: tl, op: 0.3 });
  [['nomina eorum', 0.33], ['qui manent', 0.27], ['in libro', 0.21], ['ad horas', 0.15], ['et annos', 0.09]].forEach(([t, v]) => N.writeOn(C, G, t, -0.43, v, 0.02, { nib: 0.25, col: '#5a4430', tall: 1.4 }));
  const tip = G(e1 + 0.002, v0 + 0.05); LOG(`unw tip ${P2(tip)} g ${P2(g)} nS ${P2(R.n.S)} nE ${P2(R.n.E)} nW ${P2(R.n.W)} fW ${P2(R.f.W)} fE ${P2(R.f.E)}`); lt.dx = -2; lt.dy = 2;
  N.scrapeKnife(C, g, tip, { sd: -1 }); armOver(C, R, 'n', `M0,0H${R.n.S[0] - 22}V417H1120V640H0Z`);
  N.inkFlakes(C, [tip[0] - 16, tip[1] - 6], [-0.78, -0.62], 64, { L: 190, spread: 70 });
  return C.svg();
};
