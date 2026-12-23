'use strict';
// Cauterize (OZ, 2026-12-23; the wound is another hero's now, the director's decision by Cole's rule on self-harm). A guardroom at night, a brazier heaped with live coals. The billman sits on a bench, his sleeve torn open in the fight at the upper arm;
// the Alchemist holds him by the shoulder and presses the glowing iron's end into the gash -> it hisses, smoke goes up, the flesh is black where it has been. The billman bares his teeth and bears it.
// Layers: room -> brazier -> bench, billman -> rent, gash -> him -> iron -> smoke -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), BM = require('../parts_bm'), AZ = require('../parts_alz'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_cauterize', { land: [600, 420] }); A2.guardRoom(C); const r = PV.rng11(4); A2.brazier(C, [1016, 300], 104, 540, { irons: [[-30, -16, 130], [36, 20, 146]], seed: 6 });
  const lit = '#ffb060', gN = [512, 482], KN = [636, 606]; PV.halo(C, [620, 330], 360, 0.35, '#ff9a48');
  // the billman, sitting sideways on a bench, his near fist clamped on his knee
  { const w = [[640, 640], [640, 606], [1090, 598], [1090, 640]]; C.raw(`<path d="${A2.PL(w)}" fill="#5a3e28" stroke="${INK}" stroke-width="6"/><path d="M646,612L1084,604" stroke="#c89058" stroke-width="3" opacity="0.7"/>`); }
  const B = BM.man(C, { at: [788, 640], scale: 1.45, mirror: true, pose: { torso: -13, head: 13 }, noBill: true, n: KN, f: [590, 604], feet: { n: [650, 800], f: [600, 800] }, dx: -5, lit }); PV.log('al_cauterize', `bill S ${JSON.stringify(B.S)} El ${JSON.stringify(B.El)} head ${JSON.stringify(B.headBox)} keys ${Object.keys(B)}`); B.put();
  const S0 = B.S.n || B.S, E0 = B.El.n || B.El, L = Math.hypot(E0[0] - S0[0], E0[1] - S0[1]), uu = [(E0[0] - S0[0]) / L, (E0[1] - S0[1]) / L], at = (t, o) => [S0[0] + uu[0] * L * t - uu[1] * o * -40, S0[1] + uu[1] * L * t + uu[0] * o * -40];
  // him: the iron in his near fist, the far hand on the other's shoulder to hold him
  const R = M4.man(C, { torso: 14, head: 12 }, { at: [292, 716], scale: 1.5, hide: ['flask'], fore: [1, 1.3], lit: { dx: 6, dy: 3, rim: lit } }, { n: { to: gN, grip: -4 }, f: { to: [S0[0] - 58, S0[1] - 2], hand: 'clasp', span: 1.7, turn: 4 } }); R.put();
  AZ.battleRent(C, (t, o) => at(t, -o), [0.3, 0.74], { cloth: '#a87c44', lining: '#7c5a34', lit, run: 44, on: P => { C.raw(`<path d="${smooth([P(-0.34, -0.5), P(0.1, -0.58), P(0.34, -0.3), P(0.3, 0.02), P(-0.1, 0.06), P(-0.36, -0.14)], true, 0.8)}" fill="#1c0c08" stroke="#8a3018" stroke-width="4"/>`); for (const [x, y, z] of [[-0.1, -0.44, 3], [0.2, -0.3, 2.6], [0.26, -0.06, 2.2], [-0.24, -0.16, 2.4]]) C.raw(`<circle cx="${f(P(x, y)[0])}" cy="${f(P(x, y)[1])}" r="${z}" fill="#ff9a40"/>`); } });
  const W0 = at(0.5, 0), T = [W0[0] - 64, W0[1] + 1];
  // the iron: wooden grip in his fist, a square shank, its flat blade glowing across the wound
  const gp = gN, u = (() => { const l = Math.hypot(T[0] - gp[0], T[1] - gp[1]); return [(T[0] - gp[0]) / l, (T[1] - gp[1]) / l]; })(), P = (t, o = 0) => [gp[0] + u[0] * t - u[1] * o, gp[1] + u[1] * t + u[0] * o], Lb = Math.hypot(T[0] - gp[0], T[1] - gp[1]);
  void 0; (() => C.raw(`<path d="M${P(Lb - 60, 4).map(f)}L${P(Lb + 60, 4).map(f)}" stroke="#ff7a28" stroke-width="54" opacity="0.6" filter="url(#soft)"/>`)); A.tube(C, [P(-46), P(56)], 24, 22, { col: '#7a5230', dark: '#20120a', lite: '#e0a870', w: 4, lx: 1 }); A.tube(C, [P(54), P(Lb - 58)], 12, 12, { col: '#5a504a', dark: '#17110e', lite: '#c8a088', w: 3.4 });
  { const bl = A2.PL([P(Lb - 66, -7), P(Lb - 50, -17), P(Lb + 46, -19), P(Lb + 58, -8), P(Lb + 58, 10), P(Lb + 46, 18), P(Lb - 50, 16), P(Lb - 66, 7)]), id = 'ir' + C.id_(); PV.halo(C, T, 64, 0.5, '#ff8a30'); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${P(Lb - 70)[0]}" y1="${P(Lb - 70)[1]}" x2="${P(Lb + 40)[0]}" y2="${P(Lb + 40)[1]}"><stop offset="0" stop-color="#7a2c14"/><stop offset="0.3" stop-color="#e0641c"/><stop offset="0.65" stop-color="#ffc050"/><stop offset="1" stop-color="#fff2c0"/></linearGradient>`); C.raw(`<path d="${bl}" fill="url(#${id})" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><path d="${A2.PL([P(Lb - 46, -11), P(Lb + 44, -13)], false)}" stroke="#fffbe0" stroke-width="4" opacity="0.8"/>`); }
  { const w = [T[0] + 62, T[1] - 14]; for (const [q, a, b, o, sd] of [[[w, [w[0] + 18, w[1] - 60], [w[0] - 2, w[1] - 130], [w[0] + 34, w[1] - 230], [w[0] + 20, w[1] - 330]], 6, 26, 0.5, 6], [[[w[0] - 16, w[1]], [w[0] - 26, w[1] - 40], [w[0] - 10, w[1] - 90]], 4, 13, 0.4, 9]]) PV.steamJet(C, q, a, b, { op: o, seed: sd, col: '#e8dccc', cool: '#a89c90', hot: '#fff4e0' }); }
  for (let i = 0; i < 12; i++) PV.fleck(C, [T[0] + 50 + (r() - 0.5) * 44, T[1] - 14 - r() * 40], 1.6 + r() * 2, [(r() - 0.5) * 2, -1], 4);
  R.put({ arms: 'n' });
  // his teeth, set
  { const m = [737, 293]; C.g(`translate(${m[0]},${m[1]}) rotate(2) scale(0.96)`, C2 => C2.raw(`<path d="M-11,-5Q0,-7.5 13,-5.5Q15,0 12,5Q0,7.5 -10,5Q-13,0 -11,-5Z" fill="#e8dcc0" stroke="${INK}" stroke-width="3"/><path d="M-11,0.3Q0,-0.6 13,0M-5,-5.6V5.6M1,-6.4V6.2M7,-6V5.8" stroke="#3a2418" stroke-width="1.5" fill="none"/><path d="M15,-9Q20,0 15,9" stroke="#3a2014" stroke-width="2.2" fill="none"/>`)); }
  return C.svg();
};
