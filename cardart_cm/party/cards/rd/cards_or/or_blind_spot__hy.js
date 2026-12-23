'use strict';
// Blind Spot (OS, 2026-12-23). A back passage hung with coats, one lantern. A foe has come up behind a man in a broad hat -> its axe is buried in his shoulder -> there is no man in it: his cloak and hat on a wooden coat stand, straw and the wooden post
// showing in the cut -> the duelist himself, a body's width away and looking back over his shoulder, is striding out by the side door. Anchor: the decoy. Layers: passage -> duelist -> decoy, cut, axe -> foe's arms -> foe.
const { K, PV, U, X, Y, N, W, Q, hy, f, smooth, INK, decoy2 } = require('../parts_ors');
module.exports = () => {
  const C = hy.card('or_blind_spot', { land: [560, 260] }), L = [700, 60], lit = '#ffd8a0'; N.coatPassage(C, { side: true }); PV.cageLantern(C, [706, -6], 0.8, 4, { glow: 300 });
  // him, going
  const o = { at: [866, 372], scale: 1.02, hide: ['rapier', 'dagger', 'head', 'hair_queue'] }, P0 = { torso: 26, head: 0, sash: 10, cape: 14 }, A0 = { n: [986, 300], f: [770, 366], feet: { n: [968, 566], f: [742, 560] }, heel: { f: 40 } }, R = U.fit(C, 'duelist', P0, o, A0), RH = U.fit(C, 'duelist', P0, Object.assign({}, o, { hide: ['rapier', 'dagger'] }), A0), nx = R.J('head')[0]; U.feetShadow(C, [984, 760], 592); K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: lit });
  // his head turned: he looks back over his shoulder at what has just missed him
  C.raw(`<g transform="translate(${f(2 * nx + 4)},0) scale(-1,1)">`); K.lit(C, () => RH.top(['hair_queue', 'head']), { dx: 5, dy: 5, rim: lit }); C.raw('</g>');
  C.raw('<g transform="translate(-62,0)">'); decoy2(C, [540, 584], 500);
  // the cut over the shoulder: straw and the wooden post in it, the axe sunk behind its lower lip
  const lip = [[436, 262], [480, 270], [530, 276], [580, 290], [612, 330]], cut = [[430, 258], [458, 232], [520, 226], [580, 244], [616, 284], [618, 334], [580, 296], [530, 282], [480, 276]]; C.raw(`<path d="${smooth(cut, true, 0.5)}" fill="#0a0506" stroke="${INK}" stroke-width="6"/>`);
  N.clip(C, smooth(cut, true, 0.5), () => { PV.fbar(C, [[552, 200], [552, 360]], 26, { pal: Y.WOOD, t: 6, grain: 5 }); const r = PV.rng11(4); for (let i = 0; i < 90; i++) { const x = 436 + r() * 184, y = 226 + r() * 100, a = r() * 3.1; X.line(C, [[x, y], [x + Math.cos(a) * 24, y + Math.sin(a) * 24]], 3.4, i % 3 ? '#e0b864' : '#8a6428', 0.95); } }); X.line(C, cut.slice(1, 6), 3, lit, 0.8);
  N.clip(C, `M0,0H1120V340L612,336L${lip.slice().reverse().map(e => e.join(',')).join('L')}L0,262Z`, () => W.battleAxe(C, [250, 372], [492, 192], { sd: 1, W: 104 })); X.line(C, lip, 8, INK); X.line(C, lip.map(e => [e[0], e[1] + 6]), 3, lit, 0.7);
  W.chips(C, [500, 250], 160, 13, { spread: 150, R: 120, seed: 8, big: 1.0, cols: ['#f0d080', '#b88a3c', '#5a3a20'] });
  // the foe: both fists closed on the haft, its end showing below the lower one
  N.clip(C, 'M0,0H434V640H0Z', () => W.battleAxe(C, [250 - 0.802 * 44, 372 + 0.597 * 44], [492, 192], { sd: 1, W: 104 }));
  const u = [0.802, -0.597], h = t => [250 + u[0] * t, 372 + u[1] * t], g1 = h(178), g2 = h(56);
  Q.T.backArm(C, { col: '#0c0807' }, [232, 390], [330, 452], g1, 1.1, null, lit);
  const M = Y.foe(C, [[160, 740], [156, 600], [150, 470], [160, 352], [180, 286]], 1.1, 1, { L, lit, eyes: 'wide', seed: 5, head: 8, rimW: 4, glow: 0.14 });
  M.arm([116, 404], [196, 500], g2, null); PV.fbar(C, [h(60), h(10), h(-34)], [8, 8.4, 9.4], { pal: Y.WOOD, t: 3, grain: 4, seed: 3 }); for (const g of [g1, g2]) PV.gripFist(C, g, u, 1.16, { col: M.col, rim: lit, op: 0.95 });
  C.raw('</g>'); return C.svg();
};
