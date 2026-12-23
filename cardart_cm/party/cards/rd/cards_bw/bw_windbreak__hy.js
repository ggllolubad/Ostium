'use strict';
// Windbreak (repair 2026-12-22). An open moor in a blizzard, standing stones: the snow comes flat from the right, breaks white on his planted door and streams over it
// -> in the calm wedge behind him the hexweaver sits hunched with her back against his leg, looking away from him, cloak still, not a flake near her. Side view. Anchor: the door, its outer face to the wind.
// Layers: moor, stones -> far wind -> calm wedge -> hexweaver -> him -> door -> the snow breaking on it, over it, banked at its foot.
const K = require('../r2kit'), V = require('../parts_lvb'), F2 = require('../parts_fix2'), OE = require('../parts_grip'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_windbreak', { land: [360, 380] }), r = PV.rng11(8);
  W.moorStones(C); W.flatSnow(C, [[[[1180, 90], [900, 84], [600, 96], [300, 80], [-60, 96]], 70, 110, 0.6], [[[1180, 260], [1020, 262], [860, 256], [760, 230]], 70, 60, 0.6]], { seed: 4 });
  // the calm behind him: still air, a little warmer
  PV.halo(C, [300, 440], 250, 0.35, '#ffe0b0');
  const e = U.fit(C, 'hexweaver', { torso: 18, head: 12 }, { at: [372, 528], scale: 0.86, mirror: true, hide: ['pin', 'thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'] }, { n: [264, 510], f: [250, 478] }); C.raw(`<ellipse cx="360" cy="586" rx="150" ry="14" fill="#1c3450" opacity="0.6" filter="url(#soft)"/>`); K.lit(C, () => e.draw());
  const o = { at: [566, 352], scale: 0.95, feet: { n: [438, 560], f: [628, 562] } }, R = W.him(C, { torso: 20, head: 0 }, o, { n: { to: [752, 404], len: 1.62, bend: 1 }, f: { to: [738, 286], len: 1.4, bend: 1 } });
  R.shadow(604); V.whole(C, {}, () => F2.noFists(C, R, () => R.draw()));
  // the door, edge on to us and turned a little: its planted foot, its strapped face to the wind
  const q = [[748, 76], [806, 92], [842, 604], [780, 612]]; W.battleDoor(C, [q[0], q[1], q[2], q[3]], { seed: 4, planks: 3, th: 16 }); OE.overEdge(C, [760, 286], 4, 0.98); OE.overEdge(C, [768, 404], 4, 1.08);
  // snow plastered on its windward edge, and the blast breaking there
  const wx = t => 822 + 36 * t, wy = t => 92 + 512 * t; W.crust(C, [[748, 74], [776, 80], [822, 94]], 14, { seed: 3 });
  C.raw(`<path d="${smooth([[812, 96], [836, 110], [850, 190], [866, 300], [872, 420], [898, 520], [960, 606], [846, 612], [838, 480], [830, 300], [818, 150]], true, 0.8)}" fill="#dcebf4" stroke="#33567a" stroke-width="3.4"/><path d="${smooth([[818, 104], [838, 130], [852, 240], [862, 380], [884, 500], [936, 600], [890, 604], [858, 480], [846, 300]], true, 0.8)}" fill="#ffffff" opacity="0.8"/>`);
  for (const t of [0.12, 0.34, 0.56, 0.78]) { const p = [wx(t) + 8, wy(t)]; PV.halo(C, p, 88, 0.5, '#f0f8ff'); for (let i = 0; i < 24; i++) { const a = -Math.PI * (0.15 + r() * 0.7), k = 14 + r() * 96, z = 1 + r() * 2.6; C.raw(`<circle cx="${f(p[0] + Math.cos(a) * k * 0.8 + 14)}" cy="${f(p[1] + Math.sin(a) * k)}" r="${f(z)}" fill="#fff" opacity="${f(0.4 + r() * 0.5)}"/>`); } }
  // the flat blast; then thrown up over the door and streaming away high above them
  W.flatSnow(C, [[[[1180, 180], [1060, 184], [950, 176], [860, 120], [800, 40]], 60, 90, 0.95], [[[1180, 330], [1080, 332], [980, 330], [890, 312]], 80, 110, 0.95], [[[1180, 470], [1080, 472], [980, 470], [900, 460]], 60, 80, 0.95], [[[880, 130], [800, 46], [690, 18], [500, 26], [260, 60], [-60, 150]], 34, 170, 0.95], [[[830, 70], [700, 34], [480, 50], [220, 110], [-60, 230]], 22, 70, 0.8]], { seed: 9 });
  W.driftOver(C, [[-20, 584], [150, 574], [280, 566], [400, 584], [500, 602], [700, 604], [820, 590], [900, 560], [1000, 556], [1140, 540]]);
  return C.svg();
};
