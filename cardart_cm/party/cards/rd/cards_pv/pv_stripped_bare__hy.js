'use strict';
// Stripped Bare (repair 2026-12-21). A grey shore, a foe that thought itself armoured: he has caught its mail shirt by the shoulders and
// hauled it off over its head, leaning right back on his heels -> the shirt swings out empty between them, sleeves flying, links bursting ->
// the foe staggers away in its bare cloak, arms out for balance, and the light it had about it comes off in plates.
// 3D: side on; him at the right, facing left; open sand between the foe and the shirt.
// Layers: sea, sand -> foe, its broken light -> him -> shirt -> his fists on its collar.
const K = require('../r2kit'), P9 = require('../parts_pvz'), VZ = require('../parts_vez'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_stripped_bare', { land: [560, 260] }), r = A.rng11(6), lit = '#e4ecd8', s = 0.84, o = { at: [822, 404], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: -14, head: 8, thigh_f: -30, shin_f: 6, thigh_n: 12, shin_n: 10 };
  A.shore(C, { seed: 6 });
  const F = { spine: [[256, 598], [246, 506], [228, 410], [196, 334], [164, 292]], k: 0.82, face: 1, head: 4, L: [560, 100], lit, eyes: 'wide', seed: 11, glow: 0.24, near: { el: [292, 404], wr: [348, 326], hand: 'open', sh: [240, 368] }, far: { el: [112, 372], wr: [66, 304], hand: 'open', sh: [176, 356] } };
  A.cloak(C, F); A.wardPlates(C, [[330, 236, 20], [382, 268, 14], [372, 398, 17], [340, 470, 13], [396, 452, 9], [300, 190, 12], [410, 340, 11]], { seed: 5 });
  const c = [680, 296], tl = 24, H0 = new (require('../kit').Card)('x', { back: false }), Q0 = A.hauberk(H0, c, tl, 0.98, { sway: -34 }).Q, gF = Q0(-46, 2), gN = Q0(54, 4), op = Object.assign({ bend: [-150, 0] }, o);
  const Qf = A.reach(C, base, 'f', gF, op), Qn = A.reach(C, Qf.pose, 'n', gN, op), R = A.hero(C, Qn.pose, o); A.log('pv_stripped_bare', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)} gF ${gF.map(Math.round)} gN ${gN.map(Math.round)} feet ${R.J('foot_f').map(Math.round)} ${R.J('foot_n').map(Math.round)}`);
  for (const q of ['foot_f', 'foot_n']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] - 8)}" cy="${f(e[1] + 14)}" rx="48" ry="8" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  R.put(); VZ.ironShirt(C, gF, gN, {});
  P9.bare(C, () => A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f', 'hand_n'], filter: null }));
  for (let i = 0; i < 12; i++) { const p = [410 + r() * 90, 300 + r() * 230], q = 6 + r() * 4; C.raw(`<g transform="translate(${p.map(f)}) rotate(${f(r() * 180)})"><path d="M${f(-q)},0a${f(q)},${f(q * 0.7)} 0 1 1 ${f(q * 0.5)},${f(q * 0.6)}" stroke="#08090a" stroke-width="6" fill="none"/><path d="M${f(-q)},0a${f(q)},${f(q * 0.7)} 0 1 1 ${f(q * 0.5)},${f(q * 0.6)}" stroke="#dfe8ec" stroke-width="3" fill="none"/></g>`); }
  return C.svg();
};
