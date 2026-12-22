'use strict';
// Draw the Venom, "Bezoar" (repair 2026-12-21). An infirmary, cots under a tall window. He has the foe back against the light and lets a great
// bezoar down on its chain against its chest -> rough, hairy, banded stone in a claw mount -> the venom in it is dragged out through the cloth in
// green threads and soaks into the stone, which is stained from that side. It hurts: the foe arches, hands wrenched open.
// Layers: wall, window, cots -> foe -> venom under the cloth -> him -> threads -> stone, chain -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_draw_the_venom', { land: [600, 300] }), L = [640, 90], lit = '#dfe6c0', r = PV.rng11(7);
  A.workshop(C, { L: [560, 120], R: 900, wall: '#77745e', hot: '#d8d8b0', dark: '#15150f', shelves: [[850, 1110, 170, 0.8]], bench: false, seed: 9 }); PV.flagFloor(C, { floorY: 470, L: [520, 300], R: 800, floorWarm: '#6c6852', floorCold: '#191812', joint: '#0f0e0a' });
  A.tallWindow(C, 600, 92, 74, 300, {}); A.tallWindow(C, 122, 84, 80, 290, { spill: null }); A.cot(C, 560, 800, 520, { k: 0.92 }); A.cot(C, 20, 250, 512, { k: 0.86, seed: 7 });
  const F = { spine: [[352, 650], [368, 530], [384, 420], [360, 320], [318, 272]], k: 1.16, face: 1, head: -16, L, lit, eyes: 'wide', seed: 6, glow: 0.26, near: { el: [300, 520], wr: [226, 566], hand: 'open', sh: [340, 400] }, far: { el: [470, 250], wr: [470, 140], hand: 'open', sh: [400, 350] } }, M = PV.cloakAt(C, F); PV.cloak(C, F);
  const st = [566, 372], R0 = 74, hit = [478, 380];
  // the venom under the cloth, all of it drawn to one place
  A.clipTo(C, M.outline, () => { [[336, 560, 9], [416, 606, 8], [304, 452, 7], [452, 548, 7], [352, 396, 8], [400, 336, 6], [390, 500, 9]].forEach(([x, y, w], i) => { A.oozeThread(C, [x, y], [hit[0] - 6, hit[1] + (i - 3) * 9], w, { seed: 3 + i * 5, amp: 22, glow: 0.22, body: '#466e1e' }); }); });
  const o = { at: [884, 482], scale: 1.22, mirror: true, hide: ['flask', 'apron'] }, tp = [st[0] + 34, 116], R = A.fig(C, { torso: 14, head: 4, thigh_f: -30, shin_f: 18, thigh_n: 16 }, o, { n: tp, f: [712, 440] }); K.lit(C, () => R.draw());
  // drawn through the weave, across the gap, into the stone
  PV.halo(C, [500, 380], 90, 0.7, '#a0e050'); [[-62, -52], [-40, -30], [-18, -20], [2, 4], [24, 18], [46, 36], [66, 52]].forEach(([y0, y1], i) => A.oozeThread(C, [hit[0] - 30 - r() * 20, hit[1] + y0], [st[0] - 50, st[1] + y1], 9 + r() * 7, { seed: 9 + i * 3, amp: 9, glow: 0.12 }));
  A.bezoar(C, st, R0, { stain: -1, a: -4, seed: 5 });
  A.gobs(C, [[-66, -40, 9], [-72, -14, 12], [-70, 14, 10], [-62, 38, 12], [-46, 58, 8]].map(([x, y, z]) => [st[0] + x, st[1] + y, z, 0.2, 1.7]), { body: '#5a8a26', lite: '#d8f890', deep: '#1c360a' });
  A.meltRopes(C, [{ p: [st[0] - 30, st[1] + 66], L: 58, w: 16 }, { p: [st[0] - 8, st[1] + 78], L: 34, w: 14 }], { col: '#4a7a22', rim: '#142408', lite: '#d8f890', lw: 1.6, seed: 3 });
  const top = [st[0] - 7, st[1] - R0 * 1.46], fc = R.fist('n'); PV.chainLinks(C, [[top[0], top[1] - 4], [(top[0] + fc[0]) / 2 - 4, (top[1] + fc[1]) / 2 + 4], [fc[0] - 6, fc[1] + 6]], { lk: 14, w: 5, col: '#a8a290' }); PV.chainLinks(C, [[fc[0] + 10, fc[1] + 16], [fc[0] + 15, fc[1] + 54], [fc[0] + 11, fc[1] + 92]], { lk: 14, w: 5, col: '#8a8474' }); R.top(['hand_n']);
  return C.svg();
};
