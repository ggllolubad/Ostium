'use strict';
// Curfew (toll_the_hour; hx-b3 2026-12-22). A town street at nightfall, looking up under the great curfew bell slung over it. She hangs her whole weight on its rope, both hands over her head -> the clapper swings and strikes the lip -> and down the street the lights go out one after another, nearest first, each with a thread of smoke -> the foe has just been reached: it sinks, its lantern dead, its eyes going out like the windows.
// Anchor: the bell's mouth. Layers: sky, street -> smoke -> foe -> her -> rope -> beam -> bell, clapper -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), PR = require('../parts_pvr'), H = PR.bellUp3(), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('toll_the_hour', { land: [600, 300] }), lit = '#ffc890'; const c = H.curfewStreet(C, (s, i, k) => i < 4 ? true : i === 4 ? (k === 0 || k === 3 ? 'dying' : k !== 1) : false);
  c.wins.filter(w => !w.on && (w.k === 1 || w.k === 3)).forEach((w, j) => H.snuffed(C, [w.m[0], w.m[1] - w.z * 0.2], w.z * 0.8, { seed: j + 2, w: 2 + w.z / 40 }));
  H.shade(C, 850, 600, 130); const M = Y.foe(C, [[880, 660], [876, 580], [868, 510], [848, 452], [820, 416]], 0.84, -1, { L: [600, 400], lit, eyes: 'none', seed: 5, head: 10, rimW: 3.6 }); M.arm([826, 470], [752, 540], [662, 476], null); C.raw('<ellipse cx="776" cy="394" rx="9" ry="8" fill="#c86a30"/><ellipse cx="776" cy="396" rx="5" ry="4" fill="#ffb870"/><ellipse cx="744" cy="400" rx="7" ry="6" fill="#5a2c1c"/>'); H.snuffed(C, [744, 396], 110, { seed: 4, w: 8, op: 0.8 }); H.snuffed(C, [776, 388], 90, { seed: 7, w: 6, op: 0.6 });
  H.shade(C, 640, 584, 40, 8); H.hangLamp(C, [640, 552], 1.12, undefined, false); C.raw(`<path d="M622,524Q618,470 640,468Q662,470 658,524" fill="none" stroke="${INK}" stroke-width="8"/><path d="M622,524Q618,470 640,468Q662,470 658,524" fill="none" stroke="#8a7c70" stroke-width="3.6"/>`); M.grip([640, 472], 6, 1.0); H.snuffed(C, [604, 540], 120, { seed: 9, w: 7, op: 0.6 });
  const o = { at: [196, 420], scale: 0.98, hide: ['pin', 'poppet'] }, gn = [356, 262], gf = [380, 122]; H.shade(C, 200, 602, 150); const R = U.fit(C, 'hexweaver', { torso: -6, head: -12 }, o, { n: gn, f: gf, feet: { n: [150, 594], f: [262, 594] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  X.oakBeam(C, [-20, 6], [1140, 6], 34, { t: 12 }); H.bellWheel(C, [566, 36], 128, 5); U.ropeLine(C, [[444, 66], [420, 86], gf, gn, [358, 296], [372, 330], [364, 372]], 11, { col: '#b8986a' }); X.frayedEnd(C, [364, 368], 30, 2, 10);
  H.bellBelow(C, [646, 200], 196, 240, 6, [520, 282], { e: 0.38, R: 34 }); PR.clapIn(C, { m: [646, 200], W: 196, e: 0.38, a: 6, k: 0.86 }, [664, 44], [520, 282], 34); H.clang(C, [646, 214], 168, 17, [222, 252], { w: 7 }); H.clang(C, [646, 214], 14, 17, [222, 252], { w: 7 });
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
