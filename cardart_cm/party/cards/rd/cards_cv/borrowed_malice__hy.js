'use strict';
// Borrowed Malice (Hexweaver, Blood Debt). Chain: a foe has gone down on one knee before her -> she stands over it
// and presses her near fist to its brow, under the hood's peak -> the sign takes: a violet mark glows where her
// knuckles meet the cloth -> her hand is stained a colour that is not hers, a wet violet-black, and the stain creeps
// up her wrist and forearm in runs toward the elbow (the debt she takes on).
// Anchor: the foe's measured head (hy.foe measure); her near fist solved onto its brow; the stain laid between the
// forearm's measured edges (X.forearm).
// Layers: the foe -> her -> the stain on her forearm -> her near hand (stained) -> the mark's glow.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), CV = require('../parts_cv'), Kit = require('../kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('borrowed_malice', { land: [620, 280] }); P.inkDefs(C);
  const floor = 596, sc = 1.42, o = { at: [268, floor - 125 * sc], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const Fm = hy.foe(C, 'kneel', { at: [740, floor + 4], h: 450, measure: true }), hd = Fm.head;
  const brow = [hd[0] - 40, hd[1] - 20];   // the hood's front, above the eyes
  const base = { torso: 22, head: 18, thigh_n: -10, shin_n: 20, thigh_f: 16, shin_f: 6, upperarm_f: 120, forearm_f: -30 };
  const nr = X.reachPick(base, o, 'n', brow, R => R.J('forearm_n')[1], { tol: 6 }), pose = nr.pose;   // of the poses that reach, the one with the elbow highest: she presses down
  P.ground(C, 740, 200, floor + 4, 0.5); P.ground(C, o.at[0], 170, floor + 4, 0.5);
  hy.foe(C, 'kneel', { at: [740, floor + 4], h: 450 });
  X.draw(C, pose, o);
  const R = X.probe(pose, o), A = X.forearm(R, 'n');
  // the stain: over the wrist end of the forearm, its upper edge ragged, runs creeping on toward the elbow
  const rr = Kit.rng(13), t0 = 0.5, top = [], bot = [];
  for (let i = 0; i <= 10; i++) { const s = -1 + 2 * i / 10, tt = t0 + 0.04 * Math.sin(i * 1.3) + (rr() - 0.5) * 0.03; top.push(A.at(tt, s * 1.02)); }
  for (let i = 0; i <= 10; i++) { const s = 1 - 2 * i / 10; bot.push(A.at(1.02, s * 1.02)); }
  const stain = top.concat(bot), SF = { fill: '#3a1450', edge: '#12041a', lite: '#9a6ac0' };
  C.raw(`<path d="${K.smooth(stain, true, 0.3)}" fill="${SF.fill}" stroke="${SF.edge}" stroke-width="2.2" opacity="0.92"/>`);
  for (const [s, L] of [[-0.45, 0.12], [0.15, 0.2], [0.62, 0.09]]) { const a = A.at(t0 + 0.02, s), b = A.at(t0 - L, s * 0.9), m = CV.lerp(a, b, 0.45), w = A.half(t0) * 0.34;
    C.raw(`<path d="M${f(a[0] - A.n[0] * w)},${f(a[1] - A.n[1] * w)} Q${f(m[0] - A.n[0] * w * 0.8)},${f(m[1] - A.n[1] * w * 0.8)} ${f(b[0] - A.n[0] * w * 0.6)},${f(b[1] - A.n[1] * w * 0.6)} A${f(w * 0.6)} ${f(w * 0.6)} 0 1 1 ${f(b[0] + A.n[0] * w * 0.6)},${f(b[1] + A.n[1] * w * 0.6)} Q${f(m[0] + A.n[0] * w * 0.8)},${f(m[1] + A.n[1] * w * 0.8)} ${f(a[0] + A.n[0] * w)},${f(a[1] + A.n[1] * w)}Z" fill="${SF.fill}" stroke="${SF.edge}" stroke-width="1.6"/>`); }
  C.raw(`<path d="${CV.D([A.at(0.62, -0.5), A.at(0.95, -0.4)])}" stroke="${SF.lite}" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`);
  // her near hand, stained: drawn again, then tinted violet-black through a mask of its own shape
  X.draw(C, pose, o, { only: ['hand_n'] });
  const hb = R.pts ? R.pts('hand_n') : null;
  if (hb && hb.length) C.raw(`<path d="${CV.D(hb, true)}" fill="${SF.fill}" opacity="0.72" style="mix-blend-mode:multiply"/>`);
  // the sign taking on its brow: a small violet mark glowing under the knuckles
  const fc = X.fist(R, 'n');
  C.raw(`<circle cx="${f(fc[0] + 14)}" cy="${f(fc[1])}" r="30" fill="#a070e0" opacity="0.45" filter="url(#soft)" style="mix-blend-mode:screen"/>`);
  CV.rays(C, [fc[0] + 14, fc[1] - 6], 24, 7, { L: 22, col: '#d8c0ff', op: 0.6 });
  CV.dbg(C, [brow, hd, fc]);
  return C.svg();
};
