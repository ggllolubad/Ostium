'use strict';
// Shackle (urgent2 2026-12-22). A dungeon stair, lit from the door at its head. From the steps he has snapped an iron cuff round the foe's great sword, above the guard where the blade's lugs keep it from slipping off -> with both hands he wrenches the chain up the stair -> the sword is dragged forward and the foe,
// who will not let go of it, lurches after its own weapon, off its balance and wide open. The iron is on the blade, never on the foe. Anchor: the cuff on the blade. Layers: wall, door, stair -> him -> cuff's back -> sword -> cuff's front, chain -> foe -> its fists -> his fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_drag_them_up', { land: [560, 260] }), L = [1000, 200], lit = '#ffdca8', S = Y.dungeonStair(C, { x0: 690, n: 7 });
  const n = [786, 262], fr = [826, 246], o = { at: [920, 330], scale: 0.92, mirror: true, hide: ['rapier', 'dagger'] }; for (const x of [800, 990]) C.raw(`<ellipse cx="${x}" cy="${S.top(x) - 2}" rx="52" ry="8" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  const R = U.fit(C, 'duelist', { torso: -20, head: 14, cape: 20, sash: 14 }, o, { n, f: fr, feet: { n: [814, S.top(800) - 44], f: [1000, S.top(990) - 44] } }); K.lit(C, () => R.draw(), { dx: -6, dy: 3, rim: '#ffe0b0' });
  // the foe, dragged after its sword
  const g = [486, 412], a = -36, u = [Math.cos(a / 57.2958), Math.sin(a / 57.2958)], at = d => [g[0] + u[0] * d, g[1] + u[1] * d], cf = at(108);
  PV.halo(C, [290, 330], 340, 0.5, '#b07a44'); C.raw(`<ellipse cx="220" cy="590" rx="140" ry="15" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  const M = Y.foe(C, [[150, 588], [196, 506], [240, 426], [286, 352], [324, 306]], 0.78, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, wind: 0.5, shadow: false }); M.arm([330, 362], [420, 372], at(18), null);
  Y.manacle(C, cf, a, 36, 'back', { sd: 1 }); Y.greatSword(C, g, a, 252); const mc = Y.manacle(C, cf, a, 36, 'front', { sd: 1 }); M.grip(at(22), a); M.arm([282, 378], [370, 456], at(-26), null); M.grip(at(-26), a);
  PV.chainLinks(C, [mc.ring, U.L2(mc.ring, n, 0.35).map((v, i) => v + (i ? 7 : 0)), U.L2(mc.ring, n, 0.7).map((v, i) => v + (i ? 6 : 0)), n, fr, [862, 262], [872, 292]], { lk: 18, w: 6.5, col: '#a4aab0' });
  R.top(['hand_f']); R.top(['hand_n']); for (const [x, y, dx] of [[96, 584, -34], [70, 566, -26], [120, 600, -40]]) X.line(C, [[x, y], [x + dx, y - 4]], 4, '#d8b890', 0.6);
  for (const [r0, r1, q] of [[52, 78, -112], [52, 84, -86], [52, 74, 150]]) X.line(C, [[cf[0] + Math.cos(q / 57.3) * r0, cf[1] + Math.sin(q / 57.3) * r0], [cf[0] + Math.cos(q / 57.3) * r1, cf[1] + Math.sin(q / 57.3) * r1]], 4, '#fff4d8', 0.8);
  return C.svg();
};
