'use strict';
// Cupping Glass (repair 2026-12-21). A barber-surgeon's shop by day. The foe is held face-down along the bench, three round glass cups stuck to its back, cloth and
// flesh drawn up in them and filling dark red -> behind the bench the duelist warms the fourth over a taper, about to set it. Anchor: the foe's back line.
// Layers: wall, window, shelf, basins -> him -> bench -> foe -> cups -> its arm over the bench's edge -> taper and fourth cup -> his fists.
const K = require('../r2kit'), F7 = require('../parts_fix7'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_cupping_glass', { land: [640, 250] }), L = [150, 150], lit = '#f0e2b8';
  U.plaster(C, { L, col: [150, 156, 132], seed: 6 }); U.lattice(C, 56, 40, 236, 262, { gr: 380 });
  const wd = { pal: { base: '#4a3828', dark: '#130c08', lite: '#7a6044', edge: '#e0d0a0' }, t: 8, grain: 8 }; PV.fbar(C, [[-20, 8], [1140, 4]], 30, Object.assign({ seed: 4 }, wd)); PV.fbar(C, [[316, -10], [318, 460]], 34, Object.assign({ seed: 9 }, wd));
  A.shelf(C, 900, 1130, 150, { seed: 6, k: 0.95 }); A.shelf(C, 910, 1130, 292, { seed: 11, k: 0.9 }); for (const [x, y, R] of [[412, 96, 44], [512, 82, 34]]) U.basin(C, [x, y], R, 0);
  // him, behind the bench, bent over his work
  const cup = [716, 318], tp = [812, 372], o = { at: [992, 446], scale: 1.22, mirror: true, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 20, head: 12, cape: -8 }, o, { n: [cup[0] + 1, cup[1] - 108], f: [tp[0], tp[1] + 6], feet: {} }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffd9a0' });
  W.plankBench(C, 470, 548, { L: [400, 440], lit: '#f0dcae', seed: 5, th: 46 });
  const F = { spine: [[1240, 500], [1000, 470], [800, 462], [500, 462], [334, 480]], k: 1, face: -1, head: -30, L: [430, 60], lit, eyes: 'wide', seed: 6, glow: 0.35, hem: false, shadow: false }, M = PV.cloakAt(C, F);
  C.raw('<ellipse cx="640" cy="545" rx="560" ry="22" fill="#000" opacity="0.6" filter="url(#soft)"/>'); PV.cloak(C, F);
  // the cups: set on the back's own edge, square to it
  const back = x => { let b = null; for (const p of M.outline) if (p[1] < 460 && (!b || Math.abs(p[0] - x) < Math.abs(b[0] - x))) b = p; return b; };
  for (const [x, R0, dr, lv, s] of [[398, 46, 0.46, 0.74, 3], [510, 48, 0.64, 0.46, 5], [622, 46, 0.62, 0.26, 8]]) { const p = [x, back(x)[1] + 5]; C.raw(`<path d="M${f(x - R0 * 1.9)},${f(p[1] + 14)}Q${f(x - R0)},${f(p[1] + 8)} ${f(x - R0)},${f(p[1] - 6)}H${f(x + R0)}Q${f(x + R0)},${f(p[1] + 8)} ${f(x + R0 * 1.9)},${f(p[1] + 14)}Z" fill="#15100d"/>`); U.cupGlass(C, p, -90 + (x - 660) * 0.03, R0, { draw: dr, lv, seed: s }); U.runs(C, [[x - R0 * 0.5, p[1] + 10, 38 + s * 5, 4.6], [x + R0 * 0.55, p[1] + 10, 26 + s * 3, 3.6]]); }
  { const m = { rim: '#c8b890' }; PV.foeHand(C, [236, 551], [-1, -0.06], 1.02, { type: 'open', col: '#0c0807', rim: '#c8b890', op: 0.95, lw: 2.6 }); require('../parts_fix3').clothArm(C, m, [388, 494], [324, 556], [236, 551], [33, 29, 15], { lw: 3, cap: false }); }
  // the taper in his far hand, its flame in the mouth of the fourth cup
  const fl = [cup[0] - 2, cup[1] + 46], hf = R.bbox('hand_f'), te = [(hf[0] + hf[2]) / 2 - 12, (hf[1] + hf[3]) / 2 - 8]; PV.halo(C, fl, 150, 0.7, '#ffb050'); for (const [w, c] of [[16, INK], [10, '#e8dcb4']]) C.raw(`<path d="M${te[0] + 26},${te[1] + 10}L${fl[0] + 8},${fl[1] + 4}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`); PV.flames(C, [{ b: [fl[0] + 4, fl[1] + 4], a: -94, L: 66, w: 24, s: 4, ph: 1 }], { glow: 0.6 });
  U.cupGlass(C, [cup[0], cup[1] - 14], -88, 44, { draw: 0, lv: 0, glow: '#ffb050' }); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
