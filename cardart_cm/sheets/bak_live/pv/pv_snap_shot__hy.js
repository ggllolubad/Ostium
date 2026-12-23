'use strict';
// Snap Shot (repair 2026-12-21). On a wall-walk at night a foe has come off the parapet at him, cleaver up over its head, one
// hand clawing down for him -> he has only had time to drop back on one leg and let go from the hip, straight up into it -> the
// bolt is through its breast at a yard's range, its cloak still flying behind it across the moon.
// 3D: the parapet runs behind them; the foe is in the air, its shadow on the flags under it; him at the left, bow nose-up.
// Layers: sky, moon, roofs -> parapet, floor -> foe (far arm, body, cleaver arm) -> bolt -> him, bow3, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), HX = require('../parts_hx'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_snap_shot', { land: [780, 230] }), s = 0.86, base = { torso: -10, head: -8, thigh_f: -30, shin_f: 14, thigh_n: 18, shin_n: 22 }, o = { at: [262, 366], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] };
  const mo = [838, 176];
  A.nightSky(C, { moon: mo, mr: 118, hor: 430, seed: 9, roofs: [[[-10, 430], [-10, 330], [60, 290], [130, 330], [130, 360], [240, 360], [240, 250], [262, 205], [284, 250], [284, 372], [420, 372], [470, 334], [560, 384], [640, 384], [700, 350], [790, 398], [900, 398], [960, 352], [1040, 396], [1130, 380], [1130, 480], [-10, 480]]] });
  // the parapet behind them: merlons and gaps, then the walk's flags
  { const r = A.rng11(4), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z'; for (const [x, w] of [[-30, 150], [196, 132], [404, 136], [616, 130], [822, 138], [1036, 130]]) { C.cel(D([[x, 374], [x + w, 374], [x + w, 470], [x, 470]]), '#4a4438', { w: 4, tone: 0.28, hatch: 0.12 }); C.cel(D([[x - 6, 362], [x + w + 6, 362], [x + w + 6, 380], [x - 6, 380]]), '#6e6654', { w: 3.4, tone: 0.2, hatch: 0 }); C.raw(`<path d="M${x - 2},364h${w + 4}" stroke="#e8e0c4" stroke-width="2.6" opacity="0.7"/><path d="M${x},424h${w}M${x + w * 0.45},382v42M${x + w * 0.7},424v44M${x + w * 0.2},424v44" stroke="#14110d" stroke-width="2.6" opacity="0.7"/>`); }
    C.cel('M-20,436L1140,436L1140,516L-20,516Z', '#3c372e', { w: 4, tone: 0.2, hatch: 0.12 }); C.raw('<path d="M-20,438L1140,438" stroke="#d8d0b4" stroke-width="2.4" opacity="0.5"/>'); let j = 'M-20,476H1140'; for (let x = 20; x < 1130; x += 70 + r() * 50) j += `M${f(x)},440v36M${f(x + 34)},478v36`; C.raw(`<path d="${j}" stroke="#14110d" stroke-width="2.6" opacity="0.65"/>`); }
  A.flagFloor(C, { floorY: 512, L: [700, 420], R: 700, vx: 520, floorWarm: '#6c6454', floorCold: '#171512' });
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_n'), Q = A.aim(C, base, o, { butt: [sh[0] - 6 * s, sh[1] + 100 * s], deg: -10, ua: [-180, 180, 6], fa: [-160, 40, 6], wrist: [-120, 120] }), b3 = { s, state: 'loosed', cant: 42, span: 1.25 }, m0 = A.bow3(C, Q.B, b3).muzzle, u = Q.B.dir, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  C.raw('<ellipse cx="840" cy="566" rx="170" ry="17" fill="#000" opacity="0.6" filter="url(#soft)"/>'); { const a = R0.J('foot_f'), b = R0.J('foot_n'); for (const q of [a, b]) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(Math.max(a[1], b[1]) + 16)}" rx="50" ry="8" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  // the foe, in the air: the skirts of its cloak thrown back, leaning down at him
  const F = { spine: [[1050, 440], [974, 402], [892, 326], [818, 246], [768, 182]], w: [150, 112, 88, 82, 42], k: 0.8, face: -1, head: -26, L: [820, 60], lit: '#f0e2b8', seed: 12, eyes: 'slit', glow: 0.55, shadow: false, folds: 6, far: { el: [706, 288], wr: [628, 262], hand: 'open', flip: true } };
  A.cloak(C, F); const M = A.cloakAt(C, F), t = A.crossings(M.outline, m0, u)[0], en = P1(t + 26), L = 176;
  { const el = [958, 252], wr = [1000, 172], ux = [-0.55, -0.835]; HX.steelCleaver(C, [wr[0] - 2, wr[1] - 16], ux, -1, 0.9, {}); A.sleeve(C, [848, 244], el, wr, 0.8, { col: M.col.startsWith('url') ? '#120d0a' : M.col, rim: '#f0e2b8', op: 0.8, drop: 26 }); }
  A.streak(C, P1(4), P1(t - 40), 20, { lines: 4 });
  A.pierce(C, en, u, 1, { runs: [[2, 64], [-8, 28]], lit: '#f0dcb0' }); A.bolt(C, P1(t + 26 + 66), u, L, { w: 14, keep: [65, L + 9], vane: '#f0e4c0' });
  A.bowman(C, Q, o, b3);
  A.log('pv_snap_shot', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} en ${en.map(Math.round)} m ${m0.map(Math.round)}`);
  return C.svg();
};
