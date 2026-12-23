'use strict';
// Cauterize (B+ pass 2026-12-22). A guardroom at night, a brazier heaped with live coals. He has bared his own forearm and lays the flat of a
// glowing iron across the wound, teeth set -> it hisses, smoke goes up, a black seared line is left where it has already been.
// Layers: room -> brazier -> him -> forearm, wound, seam -> iron -> smoke -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), BM = require('../parts_bm'), AZ = require('../parts_alz'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_cauterize', { land: [600, 420] }); A2.guardRoom(C); const r = PV.rng11(4); A2.brazier(C, [1016, 300], 104, 540, { irons: [[-30, -16, 130], [36, 20, 146]], seed: 6 });
  const lit = '#ffb060', gN = [560, 470], KN = [664, 606]; PV.halo(C, [620, 330], 360, 0.35, '#ff9a48');
  // the billman, sitting sideways on a bench, his near fist clamped on his knee
  { const w = [[640, 640], [640, 606], [1090, 598], [1090, 640]]; C.raw(`<path d="${A2.PL(w)}" fill="#5a3e28" stroke="${INK}" stroke-width="6"/><path d="M646,612L1084,604" stroke="#c89058" stroke-width="3" opacity="0.7"/>`); }
  const B = BM.man(C, { at: [842, 640], scale: 1.45, mirror: true, pose: { torso: 2, head: 14 }, noBill: true, n: KN, f: [600, 600], feet: { n: [650, 800], f: [600, 800] }, dx: -5, lit }); PV.log('al_cauterize', `bill S ${JSON.stringify(B.S)} El ${JSON.stringify(B.El)} head ${JSON.stringify(B.headBox)} keys ${Object.keys(B)}`); B.put();
  const S0 = B.S.n || B.S, E0 = B.El.n || B.El, L = Math.hypot(E0[0] - S0[0], E0[1] - S0[1]), uu = [(E0[0] - S0[0]) / L, (E0[1] - S0[1]) / L], at = (t, o) => [S0[0] + uu[0] * L * t - uu[1] * o * -40, S0[1] + uu[1] * L * t + uu[0] * o * -40];
  // him: the iron in his near fist, the far hand on the other's shoulder to hold him
  const R = M4.man(C, { torso: 14, head: 12 }, { at: [292, 716], scale: 1.5, hide: ['flask'], fore: [1, 1.3], lit: { dx: 6, dy: 3, rim: lit } }, { n: { to: gN, grip: -6 }, f: { to: [S0[0] - 62, S0[1] - 14], hand: 'open', turn: 6 } }); R.put();
  const T = at(0.62, 0);
  // the iron: wooden grip in his fist, a square shank, its flat blade glowing across the wound
  const gp = gN, u = (() => { const l = Math.hypot(T[0] - gp[0], T[1] - gp[1]); return [(T[0] - gp[0]) / l, (T[1] - gp[1]) / l]; })(), P = (t, o = 0) => [gp[0] + u[0] * t - u[1] * o, gp[1] + u[1] * t + u[0] * o], Lb = Math.hypot(T[0] - gp[0], T[1] - gp[1]);
  void 0; (() => C.raw(`<path d="M${P(Lb - 60, 4).map(f)}L${P(Lb + 60, 4).map(f)}" stroke="#ff7a28" stroke-width="54" opacity="0.6" filter="url(#soft)"/>`)); A.tube(C, [P(-46), P(56)], 24, 22, { col: '#7a5230', dark: '#20120a', lite: '#e0a870', w: 4, lx: 1 }); A.tube(C, [P(54), P(Lb - 58)], 12, 12, { col: '#5a504a', dark: '#17110e', lite: '#c8a088', w: 3.4 });
  { const bl = A2.PL([P(Lb - 66, -7), P(Lb - 50, -17), P(Lb + 46, -19), P(Lb + 58, -8), P(Lb + 58, 10), P(Lb + 46, 18), P(Lb - 50, 16), P(Lb - 66, 7)]), id = 'ir' + C.id_(); PV.halo(C, T, 110, 0.8, '#ff8a30'); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${P(Lb - 70)[0]}" y1="${P(Lb - 70)[1]}" x2="${P(Lb + 40)[0]}" y2="${P(Lb + 40)[1]}"><stop offset="0" stop-color="#7a2c14"/><stop offset="0.3" stop-color="#e0641c"/><stop offset="0.65" stop-color="#ffc050"/><stop offset="1" stop-color="#fff2c0"/></linearGradient>`); C.raw(`<path d="${bl}" fill="url(#${id})" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><path d="${A2.PL([P(Lb - 46, -11), P(Lb + 44, -13)], false)}" stroke="#fffbe0" stroke-width="4" opacity="0.8"/>`); }
  A.softGas(C, [[T[0] + 6, T[1] - 14], [T[0] + 50, T[1] - 80], [T[0] + 44, T[1] - 170], [T[0] + 84, T[1] - 260]], 12, 46, { seed: 6, n: 15, body: '#b8aca0', shade: '#5a4e48', lite: '#fff0dc', op: 0.6, curls: 5 }); A.softGas(C, [[T[0] - 40, T[1] + 4], [T[0] - 58, T[1] - 40], [T[0] - 44, T[1] - 90]], 7, 20, { seed: 9, n: 7, body: '#b8aca0', shade: '#5a4e48', lite: '#fff0dc', op: 0.55, curls: 2 });
  for (let i = 0; i < 12; i++) PV.fleck(C, [T[0] + (r() - 0.5) * 60, T[1] - 14 - r() * 40], 1.6 + r() * 2, [(r() - 0.5) * 2, -1], 4);
  R.put({ arms: 'n' });
  return C.svg();
};
