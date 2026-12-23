'use strict';
// Rushlight (hx-b2 2026-12-22). A poor cottage by night, thick with smoke, one flame in it. She leans in from the left, a burning rush in iron nips held out slanting at arm's length -> its flame has caught the lip of the foe's hood: the cloth chars and curls, fire runs up its edge, and the face inside is lit from below, eyes wide. It rears back, a hand up, cleaver forgotten.
// Anchor: the flame on the hood. Layers: cottage -> foe -> burn -> her -> nips, rush -> flame -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), PR = require('../parts_pvr'), H = PR.realRush(), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('rushlight', { land: [640, 220] }), L = [640, 240], lit = '#ffb868'; H.smokeCot(C, { L }); C.raw('<path d="M996,456H1104V560H996Z" fill="#3c2719"/>'); PV.fbar(C, [[1096, 640], [1092, 400], [1060, 220], [990, 70]], 46, { pal: { base: '#6a452c', dark: '#160c07', lite: '#a87448', edge: '#ffcc90' }, t: 9, grain: 12, seed: 4 });
  const M = Y.foe(C, [[900, 760], [888, 600], [868, 470], [828, 360], [790, 296]], 1.36, -1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4.6, alw: 4, glow: 0.0 });
  M.cleaver([900, 372], [1010, 470], [1046, 360], -70, 1, 1.0);
  const g = [430, 372], o = { at: [166, 600], scale: 1.5, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 8, head: 4 }, o, { n: g, f: [230, 720] }); K.lit(C, () => R.draw(), { dx: 9, dy: 2, rim: '#ffcc88' });
  const N = H.rushLamp(C, g, -18, 96, -44, 142, 60, 1.2); R.top(['hand_n']); const t = N.tip;
  PV.halo(C, t, 260, 0.6, '#ffb050');
  H.scorch(C, [[656, 236], [656, 206], [668, 158], [688, 112], [714, 72]], 30, 20, [112, 62], { n: 10 });
  PV.flames(C, [{ b: [t[0] - 6, t[1] + 12], a: -84, L: 140, w: 46, s: 8, ph: 1 }, { b: [t[0] + 8, t[1] + 8], a: -64, L: 80, w: 28, s: 5, ph: 2 }], { glow: 0 });
  return C.svg();
};
