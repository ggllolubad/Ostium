'use strict';
// foe2: hy.foe's poses drawn as the full hooded foe of the redone cards (parts_pv.cloak: peaked hood, face hollow, mantle,
// folds) WITH arms and hands, in place of the armless draped column (Cole, 2026-12-22). hy.foe uses it when the card sets
// C.foe2 = true (or env FOE2=1, for the old template cards). Same calls, same measured points; new options:
//   eyes, arms: false, near / far: [elbow, wrist] in the foe's frame (faces -x, feet y 0, hood top -600), nearHand / farHand.
const ARMS = {   // [near [el, wr], far [el, wr]] for poses that had none
  recoil2: [[[-122, -350], [-196, -376]], [[118, -404], [150, -500]]],
  recoil3: [[[-118, -356], [-84, -262]], [[122, -384], [196, -400]]],
  stand2: [[[-108, -320], [-172, -346]], [[92, -330], [104, -232]]],
  stand: [[[-104, -338], [-150, -424]], [[98, -350], [124, -258]]],
  recoil: [[[-128, -388], [-192, -462]], [[116, -392], [190, -444]]],
  doubled: [[[-104, -330], [-34, -300]], [[-60, -300], [-70, -270]]],
  pulled: [[[-124, -400], [-196, -424]], null],
  kneel: [[[-126, -350], [-172, -430]], [[96, -330], [126, -240]]],
};
function draw(C, g, { eyes, arms = true, near, far, nearHand, farHand, over } = {}) {
  const PV = require('./parts_pv'), HX = require('./parts_hx'), W = require('./parts_bw'), { Q, T, at, s, flip, back, handO, gripDir } = g, face = flip ? 1 : -1, k = s * 0.93, pose = ARMS[g.pose] || Q.F || Q.B ? g.pose : Q.kneel ? 'kneel' : Q.lean < -8 ? 'recoil' : Q.lean > 15 ? 'doubled' : 'stand';   // a card's own pose takes the arms of the stock pose it is nearest to
  const P = p => { const q = T(p); return [at[0] + q[0] * s * (flip ? -1 : 1), at[1] + q[1] * s]; }, mix = require('../dyn_kit').mix;
  const spine = [[0, 0], [2, -130], [4, -270], [2, -390], [-2, -452]].map(P), v = 1 + (([...String(C.cardId || C.id || '')].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 3) + Math.round(at[0] / 97)) % (pose === 'recoil' ? 3 : 2), D = ARMS[pose + v] || ARMS[pose] || [null, null];   // v: the arms differ from card to card and foe to foe
  const n = near === null ? null : near || Q.F || (arms && D[0]), b = far === null ? null : far || Q.B || (arms && !Q.F && D[1]) || (arms && Q.F && !Q.cleaver ? null : null);
  const lit = (over && over.rim) || (back ? mix(C.pal[3], '#1a1410', 0.55) : C.pal[3]), fist = pose === 'doubled' || pose === 'cower';
  const mk = (q, h) => ({ el: P(q[0]), wr: P(q[1]), hand: h, drop: 0 });
  const M = PV.cloak(C, { spine, k, face, head: Q.rigid ? 0 : Q.head * 0.55, L: C.land || [560, 300], lit, col0: (over && over.col && !/url/.test(over.col) ? over.col : '#0c0807'), eyes: eyes || (pose === 'recoil' || pose === 'cower' || pose === 'pulled' ? 'wide' : 'open'), glow: back ? 0.08 : 0.16, seed: 3 + Math.round(at[0]) % 11, rimW: Math.max(2.2, 3.4 * Math.min(1, s * 1.1)), shadow: !Q.rigid,
    far: b ? mk(b, farHand || (fist ? 'fist' : 'open')) : undefined, near: undefined });
  const ex = { col: M.col, rim: M.rim, op: 0.9, drop: 0, lw: 3 }, q2 = a => [Math.cos(a), Math.sin(a)];
  if (n) { const sh = M.at(24, 0.5), el = P(n[0]), wr = P(n[1]), a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), u = q2(a), wpn = Q.cleaver ? (Q.weapon || 'cleaver') : null, sd = flip ? -1 : 1, deg = a * 180 / Math.PI;
    const wd = wpn ? q2(a) : null, grip = (p, d) => PV.gripFist(C, p, d, k, { col: M.col, rim: M.rim, op: 0.9 });
    if (handO === 'grip') { PV.sleeve(C, sh, el, wr, k, Object.assign({}, ex, { hand: null })); const gd = gripDir || u, l = Math.hypot(gd[0], gd[1]) || 1; grip(wr, [gd[0] / l, gd[1] / l]); }
    else if (wpn) { PV.sleeve(C, sh, el, wr, k, Object.assign({}, ex, { hand: null }));
      if (wpn === 'cleaver') { HX.steelCleaver(C, wr, wd, sd, k, {}); grip([wr[0] - wd[0] * 13 * k, wr[1] - wd[1] * 13 * k], wd); }
      else if (wpn === 'sword') { W.sword(C, wr, [wr[0] + wd[0] * 190 * s, wr[1] + wd[1] * 190 * s], { w: 10 * k }); grip(wr, wd); }
      else { W.battleAxe(C, [wr[0] - wd[0] * 56 * k, wr[1] - wd[1] * 56 * k], [wr[0] + wd[0] * 100 * s, wr[1] + wd[1] * 100 * s], { sd, W: 60 * k }); grip(wr, wd); } }
    else PV.sleeve(C, sh, el, wr, k, Object.assign({}, ex, { hand: nearHand || (fist ? 'fist' : 'open') })); }
  return M;
}
module.exports = { draw };
