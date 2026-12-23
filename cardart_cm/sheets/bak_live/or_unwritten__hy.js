'use strict';
// Erasure (or_unwritten, or-b3 redraw, 2026-12-22). A vaulted cellar of records. The great register lies open before her, its foot at her side of the desk; the foe's name is on it -> she pares the name off the page with a scribe's knife, letter by letter from its end, and the ink lifts off in flakes -> across the desk the foe goes the same way: its edge flakes off like dry ink and blows away. Anchor: the name.
// Layers: vault -> foe, flakes -> her -> desk, register -> name, scraped place -> knife, hand.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), U = require('../parts_du2'), Y = require('../parts_x2'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_unwritten', { land: [470, 500] }), L = [560, 120], lit = '#ffe0a8'; N.archiveVault(C); PV.cageLantern(C, [560, -20], 0.7, 0, { glow: 320 });
  N.crumble(C, () => { const M = Y.foe(C, [[196, 640], [200, 520], [206, 420], [214, 326], [226, 264]], 1.06, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.16 }); M.arm([146, 350], [70, 420], [84, 300], 'open'); M.arm([278, 346], [360, 400], [390, 300], 'open', true); },
    [[74, 262, 24], [52, 300, 26], [96, 250, 18], [60, 360, 22], [82, 410, 24], [110, 330, 16], [150, 160, 26], [142, 210, 22], [168, 118, 22], [150, 290, 18], [112, 450, 26], [124, 500, 30], [96, 550, 30], [146, 430, 15], [190, 96, 16], [160, 250, 10], [380, 262, 16], [404, 300, 14]], { dir: [-0.55, -0.75], n: 110, far: 210, rim: lit });
  const o = { at: [900, 560], scale: 1.4, mirror: true, hide: ['hand_n'] }, w = [716, 424], R = O.orac(C, 'oracle', { torso: 14, head: 14 }, o, { n: w, f: [760, 520] }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: lit });
  N.deskTop(C, 420, { L: [520, 470], warm: '#9c6c44' });
  // the register, built flat on the desk facing her: her lines run from our right to our left, heads of the letters toward us
  const P = N.deskPage({ hy: 214, vx: 430, h: 0.395, F: 600 }, [726, 452], 11), G = N.readersBook(C, P, 0.5, 0.42), BK = '#2c1c10', RD = '#a01810';
  [['aldred benedict', 0.365], ['corvin silvester', 0.085], ['tristan osmund', 0.03]].forEach(([t, v]) => N.writeOn(C, G, t, 0.04, v, 0.021, { nib: 0.27, col: BK, tall: 1.4 }));
  const xh = 0.0535, tl = 1.75, v0 = 0.19, e1 = N.writeOn(C, G, 'morti', 0.024, v0, xh, { nib: 0.33, col: RD, tall: tl }), e2 = 0.024 + xh * N.scriptW('mortimer'); N.paredAway(C, G, e1 - 0.01, e2, v0 - 0.012, v0 + 0.115); N.writeOn(C, G, 'mer', e1, v0, xh, { nib: 0.22, col: '#c88a70', tall: tl, op: 0.3 });
  [['nomina eorum', 0.33], ['qui manent', 0.27], ['in libro', 0.21], ['ad horas', 0.15], ['et annos', 0.09]].forEach(([t, v]) => N.writeOn(C, G, t, -0.43, v, 0.02, { nib: 0.25, col: '#5a4430', tall: 1.4 }));
  const tip = G(e1 + 0.002, v0 + 0.05), g = [tip[0] + 136, tip[1] - 70]; N.LOG('er ' + [tip, g, R.J('hand_n'), R.J('forearm_n'), R.J('upperarm_n')].map(q => q.map(Math.round)).join(' | '));
  K.lit(C, () => R.top(['upperarm_n']), { dx: 5, dy: 4, rim: lit });
  // knife: its edge at the end of what is left of the name; her hand closed on the handle, the sleeve coming in from her side
  const wr = [g[0] + 60, g[1] - 16], q = N.fr(g, U.ang(g, tip));
  N.cuffHand(C, R.J('forearm_n'), wr, 27, () => { X.body(C, N.S([q(-46, 8), q(-44, 30), [wr[0] + 14, wr[1] - 16], [wr[0] + 22, wr[1] + 16], q(-20, 44), q(22, 40), q(44, 24), q(46, 6)], 0.7), { col: '#a48c74', dark: '#2a1c14', lite: '#ffe8c8', w: 5, r: 9 }); N.scrapeKnife(C, g, tip, { sd: -1 }); N.fingersRound(C, g, 13, { a: U.ang(g, tip), k: 0.98, sk: '#b8a088' }); }, { lite: lit, t0: 0.04 });
  N.inkFlakes(C, [tip[0] - 16, tip[1] - 6], [-0.78, -0.62], 64, { L: 190, spread: 70 });
  return C.svg();
};
