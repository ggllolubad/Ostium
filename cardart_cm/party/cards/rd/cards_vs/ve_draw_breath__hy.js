'use strict';
// Draw Breath (repair 2026-12-22). An infirmary by lamplight: the duelist lies fevered on a bench; he bends close over the man and breathes in -> the sickness leaves
// the open mouth as a thin torn stream of ember-lit vapour -> into his own; his throat glows with it. Anchor: the duelist's mouth.
// Layers: ward, lamp -> bench, pillow, duelist -> blanket -> him -> stream -> his near hand on the man's breast.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_draw_breath', { land: [560, 300] }), r = PV.rng11(5);
  M.lampWard(C, { lamp: [700, 110] });
  const at = [846, 446], s = 1.2, dm = (x, y) => [at[0] + y * s, at[1] - x * s];
  C.raw(`<ellipse cx="800" cy="604" rx="400" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="M500,500H1140V540H500Z" fill="#6a4a30" stroke="${INK}" stroke-width="6"/><path d="M502,504H1140" stroke="#f0c890" stroke-width="3.4" opacity="0.7"/><path d="M540,540L524,612H556L572,540ZM1030,540L1040,612H1072L1062,540Z" fill="#4a3220" stroke="${INK}" stroke-width="5"/>`);
  C.raw(`<path d="${smooth([[520, 498], [512, 466], [540, 444], [600, 448], [660, 446], [690, 470], [684, 500]], true, 0.8)}" fill="#c8b48c" stroke="${INK}" stroke-width="5"/><path d="M536,470q40,14 60,-6M640,462q14,14 32,12" stroke="#7a6644" stroke-width="3" fill="none"/>`);
  const o = { at: [270, 470], scale: 1.32, legs: {} }, R = M.monk(C, { torso: 34, head: 16 }, o, { n: { to: [452, 492], open: true, curl: 0.35, bend: 1 }, f: { to: [586, 474], open: true, bend: 1, curl: 0.5, len: 1.25 } });
  R.farArm();
  const d = A.fig(C, { torso: 0, head: 15, thigh_n: 29, shin_n: -16, thigh_f: -19, shin_f: -3 }, { cls: 'duelist', at: [560, 300], scale: s, hide: ['rapier', 'dagger', 'cape', 'upperarm_f', 'forearm_f', 'hand_f'] }, { n: [560 + 60, 300 + 4] }); C.raw(`<g transform="translate(${at[0]},${at[1]}) rotate(-90) translate(-560,-300)">`); K.lit(C, () => d.draw()); W.lift(C, () => d.top(['head']), 1.75); C.raw('</g>');
  C.raw(`<path d="M573,381Q579,377 584,383L588,397Q584,404 579,398Z" fill="#2a0806" stroke="#1a0806" stroke-width="2.6" stroke-linejoin="round"/><path d="M572,380Q576,376 581,379M588,383Q594,378 599,381" stroke="#c88470" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
  // a wool blanket thrown over him from the hips down: it follows the legs and hangs over the bench's edge in folds
  { const hem = [[1140, 566], [1096, 578], [1060, 562], [1020, 580], [978, 564], [940, 582], [898, 566], [862, 580], [828, 560]], d = smooth([[812, 420], [832, 398], [900, 402], [980, 418], [1060, 412], [1140, 420], ...hem, [812, 510], [804, 460]], true, 0.55), id = 'bl' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="396" x2="0" y2="584"><stop offset="0" stop-color="#9a8a70"/><stop offset="0.4" stop-color="#6e6450"/><stop offset="1" stop-color="#383228"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`); C.raw(`<path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g clip-path="url(#${id}c)">`); for (const [q, w] of [[[[806, 446], [900, 440], [1000, 452], [1140, 446]], 12], [[[806, 476], [920, 482], [1040, 474], [1140, 482]], 10]]) C.raw(`<path d="${smooth(q, false)}" stroke="#1c1712" stroke-width="${w}" fill="none" opacity="0.4" filter="url(#soft)"/><path d="${smooth(q.map(e => [e[0], e[1] - 9]), false)}" stroke="#e8d4a8" stroke-width="2.6" fill="none" opacity="0.5"/>`); for (const x of [846, 884, 924, 962, 1002, 1044, 1084]) C.raw(`<path d="M${x},496Q${x + 8},530 ${x - 3},584" stroke="#14100c" stroke-width="8" fill="none" opacity="0.6"/><path d="M${x - 9},500Q${x - 2},532 ${x - 12},580" stroke="#d8c498" stroke-width="2.4" fill="none" opacity="0.5"/>`); C.raw(`<path d="M804,548H1140M804,560H1140" stroke="#7a2c22" stroke-width="5" opacity="0.7"/></g>`); }
  const a = [581, 379], b = R.H([348, 246]);
  R.draw({ far: false });
  const th = R.throat(); PV.halo(C, th, 110, 0.9, '#ff8a2a'); PV.halo(C, th, 46, 0.9, '#fff0b0'); R.heart('fire', 44, 0.7);
  const st = [a, [a[0] - 16, a[1] - 34], [(a[0] + b[0]) / 2 + 24, (a[1] + b[1]) / 2 + 8], [b[0] + 26, b[1] + 14], b]; PV.halo(C, st[2], 130, 0.6, '#ff9a48'); U.breath(C, st, 6, 13, { col: '#ffd8a0', shade: '#a8562c', op: 0.95 });
  for (let i = 0; i < 7; i++) { const c = PV.curve(st, 40), q = c[Math.floor(r() * 40)]; PV.fleck(C, [q[0] + (r() - 0.5) * 44, q[1] + (r() - 0.5) * 34], 1.6 + r() * 3, [b[0] - a[0], b[1] - a[1]], 3); }
  R.veins('n', 'fire', 0.6);
  return C.svg();
};
