'use strict';
// Unwind (WD, 2026-12-23). The clock maker's shop, every clock in it stopped. A great brass key stands in the Bulwark's back plate -> the Alchemist has both hands on its wings and turns it -> the Bulwark comes free: he closes his fists, and the rime falls off his arms in sheets.
// Anchor: the key. Layers: shop, clocks, bench -> Bulwark, rime left on him -> falling sheets -> key plate, key -> Alchemist, both hands on it.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), M4 = require('../parts_al4'), V4 = require('../parts_ve4a'), I = require('../parts_wo3'), H = require('../parts_wo2'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_spire_unwind', { land: [560, 240], course: 'frost' });
  const S = D.clockShop(C, { gy: 474 }); D.wallClock(C, [232, 96], 62, { k: 0.95, seed: 3 }); D.wallClock(C, [96, 60], 40, { k: 0.9, case_: '#7a5c34', seed: 7 }); D.wallClock(C, [622, 60], 40, { k: 0.75, seed: 9 }); D.wallClock(C, [1050, 110], 50, { k: 0.8, case_: '#54402c', seed: 11 }); S.floor();
  D.workBench(C, -20, 262, 392, 500); H.taper(C, [70, 384], 66, 15, 0); PV.halo(C, [70, 310], 170, 0.8, '#ffc870');
  D.cogs(C, [1040, 430], 104, 26, { k: 0.8, t0: 6, spokes: 6, seed: 4 }); D.cogs(C, [930, 486], 56, 16, { k: 0.75, t0: 3, seed: 6 });
  PV.halo(C, [120, 200], 420, 0.55, '#ffb860');
  const s = 0.88, B = W.him(C, { torso: -4, head: -6 }, { at: [742, 336], scale: s, feet: { n: [690, 562], f: [818, 562] }, lit: { dx: -5, dy: 4, rim: '#ffe0b0' } }, { n: { to: [872, 200], grip: -100, len: 1.4, bend: 1 }, f: { to: [918, 262], grip: -90, len: 1.45, bend: 1 } });
  G.shade(C, 752, 590, 170, 13, 0.7, '#04050a'); V4.bright(C, 1.14, () => B.draw());
  // what is left of the rime on him, and what is coming off
  { const el = B.el_n, wr = B.wr_n, sh = B.sh_n, m = (a, b, t, o) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + o]; void sh; const hb = [[728, 58], [770, 46], [808, 52]]; I.hoarOn(C, hb, 13, { seed: 3 }); I.hoarOn(C, [[672, 104], [696, 86], [722, 80]], 12, { seed: 4 }); I.hoarOn(C, [[690, 158], [716, 142], [746, 146]], 13, { seed: 5 }); I.hoarOn(C, [m(el, wr, 0.05, -18), m(el, wr, 0.4, -24), m(el, wr, 0.62, -26)], 13, { seed: 6 }); I.hoarOn(C, [[wr[0] - 20, wr[1] - 24], [wr[0] + 2, wr[1] - 30], [wr[0] + 20, wr[1] - 20]], 10, { seed: 8 }); I.hoarOn(C, [m(B.el_f, B.wr_f, 0.55, -20), m(B.el_f, B.wr_f, 0.8, -26), m(B.el_f, B.wr_f, 0.98, -24)], 11, { seed: 9 }); }
  // plates still on him, then those that have broken away
  D.iceSheets(C, [[716, 236, 21, 11, -14], [756, 268, 17, 9, 16], [704, 294, 19, 9, 4], [838, 238, 20, 8, -38], [722, 524, 17, 8, 66], [836, 512, 17, 8, 82]], { seed: 9, on: true });
  D.iceSheets(C, [[872, 296, 50, 15, -24], [812, 336, 34, 16, 30], [936, 346, 42, 17, 14], [872, 396, 58, 19, -10], [964, 412, 30, 14, 44], [800, 440, 36, 15, -34], [916, 470, 50, 17, 24], [984, 500, 28, 13, -20], [850, 516, 44, 15, 10], [932, 556, 42, 15, -14], [876, 590, 44, 11, 3], [996, 588, 32, 11, 6]], { seed: 6 });
  const k0 = [684, 226], key = D.windKey(C, k0, 178, 66, 84, 56); key.plate();
  const gU = key.g(1), gL = key.g(-1), up = gU[1] < gL[1] ? gU : gL, lo = gU[1] < gL[1] ? gL : gU;
  G.shade(C, 424, 596, 150, 13, 0.7, '#04050a');
  M4.man(C, { torso: 12, head: 2, thigh_f: -18, shin_f: 8, thigh_n: 16, shin_n: 6 }, { at: [442, 352], scale: s, fore: [1, 1.3], hide: ['flask'], lit: { dx: -5, dy: 4, rim: '#ffe0b0' } }, { n: { to: up, hand: 'fist', grip: -96 }, f: { to: lo, hand: 'fist', grip: -84, front: true }, both: () => key.put() }).put();
  return C.svg(); };
