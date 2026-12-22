'use strict';
// Spiked Buckler (batch bw-b1, 2026-12-22). A turret stair, close. A foe has come down on him from the turn above and struck -> he has met the blow with his buckler, punched up from below, and its long boss spike has gone in at one side of the thing's forearm and out at the other ->
// the hand has sprung open, the cleaver is falling. Anchor: the spike. Layers: stair -> foe's body -> spike -> foe's arm over it, wounds, tip -> cleaver -> him -> dish over his fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), HX = require('../parts_hx'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_barbed_plate', { land: [740, 250] }), L = [420, 180], lit = '#ffd8a4'; B.turretStair(C, { L: [380, 210] });
  const c = [540, 392], a = -42, F = Y.foe(C, [[1060, 720], [1060, 600], [1050, 460], [1024, 340], [996, 262]], 1.12, -1, { L, lit, eyes: 'wide', seed: 6, head: -4, rimW: 4 });
  const S = B.buckler(C, c, 138, a, { part: 'spike', spike: 250, sw: 17 }), sh = [990, 356], el = [872, 300], wr = [690, 240];
  F.arm(sh, el, wr, 'open');
  // where the spike goes in and comes out
  const e0 = S.S(124, 0), e1 = S.S(176, 0), hole = (p, x) => C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${x}" ry="19" fill="#7a1210" stroke="#1c0304" stroke-width="3.4" transform="rotate(${a} ${f(p[0])} ${f(p[1])})"/>`);
  hole(e0, 8); const sp = (x0, x1, w) => C.raw(`<path d="M${S.S(x0, -w).map(f)}L${S.S(x1, -w * 0.5).map(f)}L${S.S(x1 + 14, 0).map(f)}L${S.S(x1, w * 0.4).map(f)}L${S.S(x0, w).map(f)}Z" fill="#a01c12" stroke="#3a0605" stroke-width="2.4" stroke-linejoin="round"/><path d="M${S.S(x0 + 4, -w * 0.4).map(f)}L${S.S(x1, -w * 0.2).map(f)}" stroke="#ff9a80" stroke-width="2.4" opacity="0.8"/>`);
  sp(182, 226, 5); PV.bleed(C, [e0[0] - 2, e0[1] + 12], 84, 7, 3); PV.bleed(C, [e0[0] + 14, e0[1] + 8], 52, 5, 8); PV.bleed(C, [e1[0] + 10, e1[1] + 18], 60, 6, 5); U.drops(C, [690, 330], [676, 420], 5, { r0: 5, spread: 16, sag: 8 });
  F.arm([1040, 440], [1000, 540], [880, 520], 'open', true);
  HX.steelCleaver(C, [588, 118], [Math.cos(-2.5), Math.sin(-2.5)], -1, 1.05, {});
  const R = W.him(C, { torso: 10, head: -10 }, { at: [220, 664], scale: 1.36, hide: ['thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'] }, { n: { to: [490, 430], len: 1.25, bend: 1, grip: 48 }, f: { to: [92, 330], mace: true, grip: -84, len: 1.5, bend: -1 } });
  R.draw(); B.buckler(C, c, 138, a, { part: 'dish' });
  return C.svg();
};
