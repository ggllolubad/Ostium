'use strict';
// Hew (batch du-H, 2026-12-22). The frame of a house going up. The foe has put an oak post between them -> he has cut into it once; the second blow lands in the first one's cut -> a wedge is out of it, chips as big as hands, the post hangs on a hand's breadth of wood and has begun to lean -> behind it the foe sees how little is left.
// Anchor: the blade in the bottom of the cut. Layers: frame -> foe -> post -> blade -> chips -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_second_stroke', { land: [420, 330] }), L = [860, 200], lit = '#fff0c8'; H.timberFrame(C);
  const M = Y.foe(C, [[150, 640], [152, 540], [154, 440], [168, 350], [186, 296]], 0.9, 1, { L, lit, eyes: 'wide', glow: 0.24, rimW: 4.4, seed: 5, head: 0 }); M.cleaver([124, 360], [56, 346], [52, 240], -92, -1, 1.1); M.arm([206, 376], [270, 474], [400, 480], null);
  const a = 164, k = 1.05, tip = [332, 372], g = [tip[0] - Math.cos(a * U.D2) * 398, tip[1] - Math.sin(a * U.D2) * 398], sl = Math.tan(16 * U.D2);
  H.crossCut(C, 446, 566, 40, 56, tip[1] - 114 * sl, sl, { sword: () => H.heading(C, g, a, 398, { k, w: 21, part: 'blade' }) }); PV.fbar(C, [[-20, 34], [560, 34], [1140, 34]], 22, { pal: { base: '#b88c58', dark: '#3c240e', lite: '#e8c48c', edge: '#fff0c8' }, t: 8, grain: 9, seed: 9 }); for (const x of [430, 462]) H.ell(C, x, 34, 5, 5, '#5c3c1c', 1, 'stroke="#14100c" stroke-width="2.4"');
  const o = { at: [880, 392], scale: 0.98, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [742, 1000], 606);
  const R = U.fit(C, 'duelist', { torso: 24, head: -4, cape: 54, sash: 40 }, o, { f: g, n: H.rearOf(g, a, k), feet: { n: [736, 580], f: [1016, 582] }, heel: { f: 26 } });
  H.twoHand(C, R, { dx: 5, dy: 4, rim: '#fff0c8' }, () => H.heading(C, g, a, 398, { k, part: 'hilt' }));
  H.bigChips(C, [[570, 190, 30, -30], [640, 218, 20, 40], [530, 130, 20, 80], [600, 420, 26, 16], [540, 470, 20, -50], [680, 150, 17, 10], [650, 470, 15, 70]]); return C.svg(); };
