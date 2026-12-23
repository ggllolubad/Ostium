'use strict';
// Hew (batch du-H, 2026-12-22). The frame of a house going up. The foe has put an oak post between them -> he has cut into it once; the second blow lands in the first one's cut -> a wedge is out of it, chips as big as hands, the post hangs on a hand's breadth of wood and has begun to lean -> behind it the foe sees how little is left.
// Anchor: the blade in the bottom of the cut. Layers: frame -> foe -> post -> blade -> chips -> him.
const K = require('../r2kit'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_second_stroke', { land: [420, 330] }), L = [860, 200], lit = '#fff0c8'; H.timberFrame(C);
  const M = Y.foe(C, [[196, 640], [198, 540], [200, 440], [214, 350], [232, 296]], 0.9, 1, { L, lit, eyes: 'wide', glow: 0.24, rimW: 4.4, seed: 5, head: 0 }); M.cleaver([170, 360], [84, 340], [74, 232], -96, -1, 1.1); M.arm([250, 372], [300, 470], [352, 470], null);
  const P = H.hewnPost(C, 392, 600, 44, 58, 352, { dp: 0.82, g: 104, lean: -3 });
  const tip = [P.hx + 10, 352], a = 164, k = 1.05, g = [tip[0] - Math.cos(a * U.D2) * 372, tip[1] - Math.sin(a * U.D2) * 372]; H.heading(C, g, a, 372, { k, w: 21, part: 'blade' });
  const o = { at: [880, 392], scale: 0.98, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [742, 1000], 606);
  const R = U.fit(C, 'duelist', { torso: 24, head: -4, cape: 54, sash: 40 }, o, { n: g, f: H.rearOf(g, a, k), feet: { n: [736, 580], f: [1016, 582] }, heel: { f: 26 } });
  H.heading(C, g, a, 372, { k, part: 'hilt' }); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: '#fff0c8' }); H.heading(C, g, a, 372, { k, part: 'hilt' }); H.foreLight(C, R, 'f', ['hand_f']); H.foreLight(C, R, 'n');
  H.bigChips(C, [[520, 214, 30, -30], [604, 236, 22, 40], [470, 158, 20, 80], [560, 420, 26, 16], [500, 470, 20, -50], [630, 180, 17, 10], [610, 470, 15, 70]]); return C.svg(); };
