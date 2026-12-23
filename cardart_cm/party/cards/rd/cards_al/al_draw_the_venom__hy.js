'use strict';
// Draw the Venom, "Bezoar" (repair 2026-12-21). An infirmary, cots under a tall window. He has the foe back against the light and lets the
// bezoar down on its cord against its chest -> a smooth layered brown stone, fist-sized, in a small gold cage -> the venom in it is dragged out through the cloth in
// green threads and soaks into the stone, which is stained from that side. It hurts: the foe arches, hands wrenched open.
// Layers: wall, window, cots -> foe -> venom under the cloth -> him -> threads -> stone, cord -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), AR = require('../parts_alr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_draw_the_venom', { land: [600, 300] }), L = [640, 90], lit = '#dfe6c0', r = PV.rng11(7);
  A.workshop(C, { L: [560, 120], R: 900, wall: '#77745e', hot: '#d8d8b0', dark: '#15150f', shelves: [[850, 1110, 170, 0.8]], bench: false, seed: 9 }); PV.flagFloor(C, { floorY: 470, L: [520, 300], R: 800, floorWarm: '#6c6852', floorCold: '#191812', joint: '#0f0e0a' });
  A.tallWindow(C, 104, 96, 66, 300, { spill: [150, 230] }); A.cot(C, 10, 250, 516, { k: 0.95, seed: 7 }); PV.halo(C, [600, 380], 240, 0.5, '#cfcdaa');
  const F = { spine: [[352, 650], [368, 530], [384, 420], [360, 320], [318, 272]], k: 1.16, face: 1, head: -16, L, lit, eyes: 'wide', seed: 6, glow: 0.26 }, M = PV.cloakAt(C, F), M1 = PV.cloak(C, F); A5.foeArm(C, M1, [408, 352], [486, 266], [470, 158], 1.12, { hand: 'open' }); PV.cloak(C, F); A5.foeArm(C, M1, [340, 398], [292, 500], [212, 552], 1.12, { hand: 'open', flip: true });
  const st = [566, 384], R0 = 50, hit = [474, 380];
  // the venom under the cloth, all of it drawn to one place
  A.clipTo(C, M.outline, () => { [[336, 560, 9], [416, 606, 8], [304, 452, 7], [452, 548, 7], [352, 396, 8], [400, 336, 6], [390, 500, 9]].forEach(([x, y, w], i) => { A.oozeThread(C, [x, y], [hit[0] - 6, hit[1] + (i - 3) * 9], w, { seed: 3 + i * 5, amp: 22, glow: 0.22, body: '#466e1e' }); }); });
  const fc = [606, 258], R = M4.man(C, { torso: 14, head: 4, thigh_f: -30, shin_f: 18, thigh_n: 16 }, { at: [870, 482], scale: 1.22, mirror: true, fore: [1, 1.3], hide: ['flask', 'apron'], lit: { dx: -6, dy: 4, rim: '#fff0c8' } }, { n: {}, f: { to: fc, grip: 100, front: true, held: X => { AR.cord(X, [[st[0], st[1] - R0 * 1.62], [(st[0] + fc[0]) / 2 - 3, (st[1] - R0 * 1.62 + fc[1]) / 2], [fc[0] - 2, fc[1] + 4], [fc[0] + 4, fc[1] - 16]], 9); AR.cord(X, [[fc[0] + 6, fc[1] + 4], [fc[0] + 12, fc[1] + 40], [fc[0] + 6, fc[1] + 72]], 8); } } });
  // drawn through the weave, across the gap, into the stone
  PV.halo(C, [500, 380], 90, 0.7, '#a0e050'); [[-62, -52], [-40, -30], [-18, -20], [2, 4], [24, 18], [46, 36], [66, 52]].forEach(([y0, y1], i) => A.oozeThread(C, [hit[0] - 30 - r() * 20, hit[1] + y0], [st[0] - 40, st[1] + y1 * 0.7], 7 + r() * 5, { seed: 9 + i * 3, amp: 9, glow: 0.12 }));
  AR.bezoarCage(C, st, R0, { stain: -1 }); R.put();
  A.gobs(C, [[-44, -24, 7], [-52, -4, 9], [-50, 14, 7], [-40, 32, 8]].map(([x, y, z]) => [st[0] + x, st[1] + y, z, 0.2, 1.7]), { body: '#5a8a26', lite: '#d8f890', deep: '#1c360a' });
  A.meltRopes(C, [{ p: [st[0] - 24, st[1] + 46], L: 56, w: 11 }, { p: [st[0] - 4, st[1] + 62], L: 30, w: 10 }], { col: '#4a7a22', rim: '#142408', lite: '#d8f890', lw: 1.6, seed: 3 });
  return C.svg();
};
