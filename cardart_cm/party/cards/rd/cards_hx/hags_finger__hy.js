'use strict';
// Hag's Finger (2026-12-22, restaged). A gap in a high hedge at low sun. She stands off with a plain staff that ends in one long gnarled finger, holds it up before the foe and beckons: the finger is crooked back toward her -> nothing touches the foe, yet it
// comes, upright, leaning into it, one foot ploughing a furrow, one hand reaching out to it, the other fist clenched at its side. Anchor: the crooked finger. Layers: field, hedge -> furrow -> foe -> her -> staff, finger -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), HR = require('../parts_hxr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hags_finger', { land: [560, 260] }), L = [600, 200], lit = '#ffd894', fN = [918, 296], fF = [816, 258]; X.hedgeGap(C); C.def('<linearGradient id="hzf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c4f2c" stop-opacity="0"/><stop offset="0.5" stop-color="#5c4f2c" stop-opacity="0.75"/><stop offset="1" stop-color="#5c4f2c" stop-opacity="0"/></linearGradient>'); C.raw('<rect x="-10" y="450" width="1140" height="170" fill="url(#hzf)"/>'); PV.halo(C, [560, 300], 420, 0.8, '#ffe8b8');
  X.furrow(C, [[-40, 574], [30, 564], [100, 570], [150, 572]], 15); const M = PV.cloak(C, { spine: [[166, 590], [178, 490], [200, 396], [230, 316], [260, 262]], k: 0.94, face: 1, head: -4, L, lit, eyes: 'wide', seed: 5, glow: 0.12, wind: 0.35 }), S = (a, b, c, h) => PV.sleeve(C, a, b, c, 0.94, { col: M.col, rim: M.rim, op: 0.9, hand: h, drop: 0, lw: 3 }); S([204, 338], [146, 414], [150, 482], 'fist'); S([262, 340], [330, 414], [424, 372], 'open');
  const o = { at: [952, 388], scale: 1.14, mirror: true, hide: ['pin', 'poppet'] }; U.feetShadow(C, [860, 1046], 598); const R = U.fit(C, 'hexweaver', { torso: -8, head: 8, skirt: 14 }, o, { n: fN, f: fF, feet: { n: [872, 574], f: [1040, 572] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffe0a0', solid: 1 });
  PV.halo(C, [650, 150], 170, 0.5, '#fff0c8'); PV.fbar(C, [[1016, 334], fN, fF, [762, 240]], 19, { pal: { base: '#6a4c34', dark: '#1c120b', lite: '#a88058', edge: '#ffdca8' }, t: 5, grain: 8 }); HR.crookFinger(C, p => [p[0] - 14, p[1] + 14]);
  // lashed to the staff's end with cord
  for (let i = 0; i < 5; i++) { const x = 754 + i * 9, y = 238 + i * 3.4; for (const [w, c] of [[10, INK], [6.4, '#a88c5c'], [1.8, '#ffe8b4']]) X.line(C, [[x + 7, y - 15], [x + 4, y], [x - 3, y + 19]], w, c); }
  R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
