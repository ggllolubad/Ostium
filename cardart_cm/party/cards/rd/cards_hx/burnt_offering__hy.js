'use strict';
// Burnt Offering (repair 2026-12-21). A ring of standing stones on the moor at dusk. The hedge-witch holds a straw doll by one foot over the altar, its breast and one arm
// alight -> the same fire breaks out of the foe across from her, at its breast and along the same arm. Anchor: the doll's burning places, copied onto the foe.
// Layers: sky, stones, moor -> foe, its fire -> altar -> her -> doll, its fire -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('burnt_offering', { land: [560, 300] }), L = [560, 300], lit = '#ffb070'; X.stoneRing(C);
  const F = { spine: [[850, 640], [860, 530], [848, 430], [858, 350], [896, 280]], k: 1.16, face: -1, head: -20, L, lit, eyes: 'wide', seed: 4, glow: 0.35 }; PV.halo(C, [830, 330], 300, 0.4, '#ff9a48'); const M = PV.cloak(C, F), arm = [[806, 392], [702, 366], [622, 268]]; 
  PV.sleeve(C, ...arm, 1.12, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2 }); PV.sleeve(C, [926, 390], [1010, 440], [1062, 350], 1.0, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2, flip: true });
  // the fire out of it: along that arm, and one blaze out of the breast, over scorched cloth
  A.blazeAlong(C, [[640, 296], [676, 336], [712, 366], [790, 386]], 96, 40, { n: 26, seed: 6, lean: 8, stops: X.FIRE }); PV.blaze(C, [838, 440], 168, 50, 14, { seed: 8, lean: 6 }); for (const [x, y] of [[700, 250], [770, 236], [650, 190], [880, 250], [740, 180]]) PV.fleck(C, [x, y], 3, [0.3, -1], 5);
  X.altar(C, 366, 646, 470, 590, { lit: '#ffbc7c' });
  const o = { at: [258, 440], scale: 1.16, hide: ['pin', 'poppet'] }, g0 = [492, 158]; U.feetShadow(C, [170, 330], 600); const R = U.fit(C, 'hexweaver', { torso: 6, head: -8 }, o, { n: g0, f: [436, 372], feet: { n: [170, 560], f: [318, 562] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffc488' });
  const fo = [492, 176], h = 236, a = 86, t = (a + 90) * U.D2, cr = [fo[0] - (0.12 * Math.cos(t) - 0.92 * Math.sin(t)) * h, fo[1] - (0.12 * Math.sin(t) + 0.92 * Math.cos(t)) * h]; PV.halo(C, [510, 320], 190, 0.6, '#ff9a48'); const DL = X.strawDoll(C, cr, a, h, { seed: 5 }), Q = DL.Q;
  const b = Q(0, 0.4), ar = [Q(-0.12, 0.35), Q(-0.24, 0.38), Q(-0.4, 0.34)]; C.raw(`<path d="${smooth([Q(-0.1, 0.28), Q(0.08, 0.3), Q(0.1, 0.48), Q(-0.02, 0.54), Q(-0.12, 0.46)], true)}" fill="#140a06" opacity="0.85"/><path d="${smooth(ar, false)}" stroke="#140a06" stroke-width="22" fill="none" opacity="0.8" stroke-linecap="round"/>`); A.blazeAlong(C, ar, 62, 24, { n: 14, seed: 4, lean: 4, stops: X.FIRE }); PV.blaze(C, [b[0], b[1] + 14], 104, 26, 10, { seed: 3, lean: 2, char: false }); for (const [x, y] of [[470, 240], [548, 232], [440, 300]]) PV.fleck(C, [x, y], 2.6, [0.1, -1], 5); R.top(['forearm_n', 'hand_n']);
  C.raw(`<ellipse cx="505" cy="452" rx="80" ry="12" fill="#ffb060" opacity="0.5" filter="url(#soft)"/>`);
  return C.svg();
};
