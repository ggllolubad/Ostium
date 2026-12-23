'use strict';
// Sulphur Match (repair 2026-12-22). The back stairs at night: the foe has come down them in a green stink of rot, the gas hanging about it -> flat against the wall at the stair's foot he has waited, and drags a long sulphur match up the
// front of its own hood -> the match spits alight -> and the gas round the hood goes up with it, fire running along the green.
// Anchor: the match's head at the end of its scratch on the hood. Layers: stair -> gas behind -> foe -> toxin on it, scratch -> burning gas -> him -> match, fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_sulphur_match', { land: [500, 240], course }), r = PV.rng11(5); E4.backStair(C, {});
  const F0 = { spine: [[706, 604], [710, 500], [702, 400], [680, 316], [656, 262]], k: 1.18, face: -1, head: -4, L: [520, 80], lit: '#ffc878', eyes: 'wide', seed: 6, glow: 0.3, near: { sh: [664, 360], el: [584, 452], wr: [626, 520], hand: 'open' }, far: { sh: [760, 370], el: [850, 430], wr: [900, 352], hand: 'fist' } };
  const Q = PV.cloakAt ? PV.cloakAt(C, F0) : null; PV.halo(C, [680, 220], 330, 0.4, '#a8c850'); for (const [q, a, b, s] of [[[[760, 540], [840, 420], [800, 300], [850, 170], [790, 60]], 30, 78, 3], [[[590, 560], [540, 470], [560, 380], [520, 300]], 20, 44, 7]]) M.fume(C, q, a, b, { op: 0.5, seed: s });
  const F = PV.cloak(C, F0), av = F.eyesAt.map(e => [...e, 46]); M.take(C, 'toxin', F, { c: [694, 440], r: 54 }, {}); A.clipTo(C, F.outline, () => { M.hit(C, 'toxin', [742, 392], 34, { seed: 9, dir: [0, 1] }); });
  const s0 = F.H(64, -96), s1 = F.H(40, -146), t = F.H(16, -182), wrd = [452, 196], g = Math.atan2(t[1] - wrd[1], t[0] - wrd[0]) * 57.3;
  // the scratch it leaves up the front of the hood
  C.raw(`<path d="${M.taper(PV.curve([s0, s1, t], 20), 2, 11)}" fill="#ffd060"/><path d="${M.taper(PV.curve([s0, s1, t], 20), 1, 5)}" fill="#fffbe0"/>`); for (let i = 0; i < 26; i++) { const u = r(), p = [s0[0] + (t[0] - s0[0]) * u, s0[1] + (t[1] - s0[1]) * u]; PV.fleck(C, [p[0] - r() * 60, p[1] + (r() - 0.6) * 60], 1.6 + r() * 3, [-1, -0.3]); }
  // the gas goes up: fire running over the hood and down behind it
  for (const [q, w, sd] of [[[[792, 560], [846, 470], [852, 360], [812, 240]], 74, 9], [[[548, 540], [530, 470], [556, 400], [536, 330]], 44, 12]]) M.cast(C, 'fire', q[0], q[3], { path: q, w, seed: sd });
  { const q = [t, [t[0] + 60, t[1] - 16], [t[0] + 128, t[1] + 22], [t[0] + 164, t[1] + 92]]; M.cast(C, 'fire', t, q[3], { path: q, w: 78, seed: 6 }); }
  M.hit(C, 'fire', [t[0] + 4, t[1] + 14], 46, { dir: [1, 0], avoid: av, seed: 5 }); E.eyes(C, F, 1.18);
  const sc = 0.94, ft = [262, 592], R = M.mage(C, { torso: -2, head: -6 }, { at: [ft[0], ft[1] - 290 * sc], scale: sc, course, legs: { n: { a: [ft[0] - 66, ft[1] - 28 * sc] }, f: { a: [ft[0] + 72, ft[1] - 28 * sc] } } }, { n: { to: [ft[0] + 60, ft[1] - 296 * sc], grip: 40, bend: 1, roll: 0.5 }, f: { to: wrd, grip: g, bend: 1, len: 1.12 } }); R.shadow(ft[0], ft[1], 150); R.farArm(); const l = Math.hypot(t[0] - wrd[0], t[1] - wrd[1]); E4.sulphurMatch(C, R.wr_f, Math.atan2(t[1] - R.wr_f[1], t[0] - R.wr_f[0]) * 57.3, Math.hypot(t[0] - R.wr_f[0], t[1] - R.wr_f[1])); M.lick(C, 'fire', t, 44, { seed: 3 }); R.top('f', ['hand']); R.draw({ far: false }); R.eye(); R.veins('n');
  PV.flipCard(C);
  return C.svg();
};
