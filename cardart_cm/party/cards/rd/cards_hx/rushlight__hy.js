'use strict';
// Rushlight (hx-b2 2026-12-22). A poor cottage by night, thick with smoke, one flame in it. She leans in from the left, a burning rush in iron nips held out slanting at arm's length -> its flame has caught the lip of the foe's hood: the cloth chars and curls, fire runs up its edge, and the face inside is lit from below, eyes wide. It rears back, a hand up, cleaver forgotten.
// Anchor: the flame on the hood. Layers: cottage -> foe -> burn -> her -> nips, rush -> flame -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('rushlight', { land: [640, 220] }), L = [640, 240], lit = '#ffb868'; H.smokeCot(C, { L });
  const M = Y.foe(C, [[900, 760], [888, 600], [868, 470], [828, 360], [790, 296]], 1.36, -1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4.6, alw: 4, glow: 0.2 });
  M.cleaver([900, 372], [1010, 470], [1046, 360], -70, 1, 1.0);
  const g = [430, 372], o = { at: [166, 600], scale: 1.5, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 8, head: 4 }, o, { n: g, f: [230, 720] }); K.lit(C, () => R.draw(), { dx: 9, dy: 2, rim: '#ffcc88' });
  const N = H.rushLamp(C, g, -18, 96, -44, 170, 60, 1.2); R.top(['hand_n']); const t = N.tip;
  PV.halo(C, t, 260, 0.6, '#ffb050'); H.clip(C, smooth([[676, 164], [736, 196], [776, 262], [770, 318], [742, 334], [700, 308], [664, 240]], true, 0.8), () => { C.raw('<ellipse cx="712" cy="318" rx="58" ry="44" fill="#c86424" opacity="0.6" filter="url(#soft2)"/><ellipse cx="672" cy="256" rx="16" ry="50" fill="#ffb060" opacity="0.6" filter="url(#soft2)"/><path d="M694,284Q704,300 720,300Q712,312 698,306Z" fill="#ffb878" opacity="0.4" filter="url(#soft)"/>'); });
  H.scorch(C, [[660, 246], [656, 206], [668, 158], [688, 112], [714, 72]], 30, 20, [112, 62], { n: 10 });
  PV.flames(C, [{ b: [t[0] - 6, t[1] + 12], a: -84, L: 140, w: 46, s: 8, ph: 1 }, { b: [t[0] + 8, t[1] + 8], a: -64, L: 80, w: 28, s: 5, ph: 2 }], { glow: 0 });
  return C.svg();
};
