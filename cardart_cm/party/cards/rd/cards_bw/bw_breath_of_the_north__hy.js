'use strict';
// North Wind. Chain: the bulwark holds the horn in his fist, its mouthpiece to the breaths of his helm, and blows ->
// out of its bell comes the north wind, a blast of frost -> it strikes the foes coming at him and crusts them (Frost to
// each foe that means to strike).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_breath_of_the_north', { land: [700, 260], course: 'frost' }); P.inkDefs(C);
  const Fs = [hy.foe(C, 'recoil', { at: [880, 610], h: 470 }), hy.foe(C, 'stand', { at: [1010, 610], h: 420, back: true })];
  const at = [320, 500], sc = 0.84, base = { torso: -4, head: -4, upperarm_f: -10, forearm_f: -4 };
  const R0 = hy.heroProbe(C, 'bulwark', base, { at, scale: sc, hide: ['mace'] }), mouth = [R0.J('head')[0] + 34, R0.J('head')[1] - 46];
  const ang = -8, Lh = 380, u = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)], gp = [mouth[0] + u[0] * Lh * 0.42, mouth[1] + u[1] * Lh * 0.42 + 18];
  let best; for (const ua of [-110, -90, -70, -50]) for (const fa of [20, 40, 60, 80, 100]) { const R = hy.heroProbe(C, 'bulwark', Object.assign({}, base, { upperarm_n: ua, forearm_n: fa }), { at, scale: sc, hide: ['mace'] }); const w = R.J('hand_n'), e = R.J('forearm_n'), a = Math.atan2(w[1] - e[1], w[0] - e[0]), g = [w[0] + Math.cos(a) * 14, w[1] + Math.sin(a) * 14], d = Math.hypot(g[0] - gp[0], g[1] - gp[1]); if (!best || d < best.d) best = { d, ua, fa, g }; }
  // the horn first, its mouthpiece behind the helm's face and its body through his fist; then him over it
  const A = P.pinAlong(C, 'bw_breath_of_the_north', [195, 60], [1755, 522], mouth, Math.atan2(best.g[1] - mouth[1], best.g[0] - mouth[0]) * 180 / Math.PI - 4, Lh);
  const R = P.bulwark(C, Object.assign({}, base, { upperarm_n: best.ua, forearm_n: best.fa }), at, sc, { hide: ['mace'] });
  R.put();
  const bell = A.at([1700, 480]);
  // the blast out of the horn's bell: a widening fan of dry-brushed wind with snow carried in it, reaching the foes
  for (let i = 0; i < 9; i++) { const k = i / 8 - 0.5, e = [Fs[0].chest[0] - 30 + Math.abs(k) * 30, Fs[0].chest[1] + k * 260]; P.dry(C, [[bell[0] + 6, bell[1] + k * 30], [(bell[0] + e[0]) / 2, (bell[1] + e[1]) / 2 + k * 30], e], 7 + (1 - Math.abs(k) * 2) * 6, '#e8eef2', { dry: 1, body: false, op: 0.6, bristles: 5 }); }
  P.snow(C, 26, -0.2, [bell[0] + 20, bell[1] - 150, Fs[0].chest[0] + 40, bell[1] + 170]);
  for (const F of Fs) P.frostFoe(C, F, 14);
  return C.svg();
};
