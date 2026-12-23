'use strict';
// Bleed the Line, "Lacerate" (repair 2026-12-21). A narrow alley in the rain, one lantern. The duelist, on the right, draws one long cut along three foes
// standing close in a line: the near one is already laid open and running, the next just opening, the blade ends its stroke in the third. One line, in perspective.
// Anchor: the cut's line (world height, camera at his eyes). Layers: sky gap, walls, cobbles, lantern -> third foe -> second -> first -> cuts -> him -> blade -> his fist -> rain.
const K = require('../r2kit'), F7 = require('../parts_fix7'), F8 = require('../parts_fix8'), Y = require('../parts_x2'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_bleed_the_line', { land: [700, 150] }), L = [742, 128], lit = '#ffc27a', vp = [866, 180];
  PV.nightSky(C, { moon: null, stars: 0, hor: 420, top: '#1c2634', low: '#56677a', glow: '#9ab0c4', clouds: 5, roofs: [[[770, 420], [770, 210], [800, 170], [838, 214], [838, 250], [880, 196], [930, 250], [930, 420]]], tone: ['#141a24'] });
  U.cobbles(C, { gy: 206, grow: 1.13, h0: 6, L: [742, 206], lit: '#ffc888', shine: [[752, 40, 0.3], [700, 120, 0.12]] });
  U.persWall(C, { x0: 1150, x1: 934, vp, yt: -760, yb: 700, col: [92, 86, 82], L, R: 620, seed: 5, course: 26, d: 0.16 });
  const W = U.persWall(C, { x0: -20, x1: 790, vp, yt: -520, yb: 780, col: [150, 112, 78], L, R: 760, seed: 8, course: 22, d: 0.2 });
  // timbers of the jetty over the alley, and the lantern on its bracket
  const wd = { pal: { base: '#4a3424', dark: '#120b07', lite: '#7a583c', edge: '#e8b070' }, t: 8, grain: 7 }; PV.fbar(C, [[-20, 26], [790, 132]], [54, 15], Object.assign({ seed: 3 }, wd)); for (const [x, w] of [[96, 40], [360, 29], [545, 21], [668, 15]]) PV.fbar(C, [[x, -20], [x + 2, W.y(x, 0.36)]], w, Object.assign({ seed: x }, wd));
  PV.fbar(C, [[640, 60], [745, 74]], 11, { pal: PV.PAL.iron, t: 3 }); PV.cageLantern(C, [742, 78], 0.62, 4, { glow: 360 });
  const foe = o => { const c0 = PV.cloak; let M; PV.cloak = (...a) => Object.assign(c0(...a), { col: '#120d09' }); try { M = Y.foe(C, o.spine, o.k, o.face, o); } finally { PV.cloak = c0; } return M; };   // sleeves as black as the cloaks
  const F3 = { spine: [[618, 562], [628, 470], [640, 380], [638, 326], [630, 280]], k: 0.8, face: 1, head: 2, L, lit, eyes: 'wide', seed: 5, glow: 0.4 };
  const F2 = { spine: [[424, 660], [440, 540], [448, 430], [438, 366], [428, 306]], k: 1, face: 1, head: 12, L, lit, eyes: 'open', seed: 8, glow: 0.4 };
  const F1 = { spine: [[236, 800], [226, 640], [206, 500], [182, 414], [160, 330]], k: 1.28, face: 1, head: -8, L, lit, eyes: 'wide', seed: 3, glow: 0.4, shadow: false };
  PV.halo(C, [560, 300], 330, 0.35, '#ffb060'); const M3 = foe(F3); PV.halo(C, [330, 330], 200, 0.2, '#ffb060'); const M2 = foe(F2), M1 = foe(F1);
  // the cut, one line at one height above the ground
  const y = x => 436 - (x - 220) * 0.232;
  F7.clip(C, smooth(M1.outline, true, 0.7), () => U.rent(C, [[74, y(74) + 8], [140, y(140) + 14], [220, y(220) + 8], [322, y(322) - 6]], 17, [], { seed: 6, lit }));
  U.runs(C, [[118, y(118) + 28, 70, 5], [150, y(150) + 33, 150, 7], [178, y(178) + 33, 88, 5], [214, y(214) + 30, 190, 8], [252, y(252) + 22, 104, 5.5]]);
  U.rent(C, [[352, y(352) + 2], [420, y(420) + 11], [510, y(510) + 2]], 10, [], { seed: 9, lit }); U.runs(C, [[398, y(398) + 18, 40, 4], [430, y(430) + 20, 74, 5], [470, y(470) + 16, 30, 3.6]]);
  // all three still fight: the near one has its sword up, the next its axe, the third clutches the cut
  M1.sword([224, 374], [304, 368], [290, 280], -97, 190, 13); F8.hoodAgain(C, M1, () => PV.cloak(C, F1)); M2.axe([480, 352], [538, 312], [530, 238], -88, 100, 42, 1, 54); F8.hoodAgain(C, M2, () => PV.cloak(C, F2)); M3.arm([650, 356], [692, 446], [634, 392], 'fist');
  // him: the stroke carried through, his weight going back off the front foot
  const g0 = [752, y(752) - 2], a = 180 - 12.2, o = { at: [894, 392], scale: 0.86, mirror: true, hide: ['rapier', 'dagger'] };
  U.feetShadow(C, [790, 1010], 590); const R = U.fit(C, 'duelist', { torso: 16, head: -8, cape: -34, sash: -10 }, o, { n: g0, f: [992, 318], feet: { n: [812, 556], f: [1008, 560] }, aimN: a });
  K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: '#ffd8a0' });
  { const h = R.bbox('hand_n'), g1 = [(h[0] + h[2]) / 2, (h[1] + h[3]) / 2 - 1], t = [g0[0] + Math.cos(a * U.D2) * 262, g0[1] + Math.sin(a * U.D2) * 262]; U.rapier(C, g1, U.ang(g1, t), Math.hypot(t[0] - g1[0], t[1] - g1[1]), { k: 1, wet: [0.12, 0.98], lit: '#ffe8c0' }); } R.top(['hand_n']);
  U.rent(C, [[588, y(588) + 7], [636, y(636) + 9], [690, y(690) + 6]], 5, [], { seed: 4, lit, flap: 0 });
  U.runs(C, [[612, y(612) + 12, 26, 3.4], [650, y(650) + 13, 44, 4]]);
  U.drops(C, [560, y(560) + 6], [470, y(470) + 60], 8, { r0: 5, seed: 5 });
  A.rainfall(C, [-20, -30, 1140, 600], 150, { seed: 6, col: '#c8d4dc', slant: -16, op: 0.34 });
  return C.svg();
};
