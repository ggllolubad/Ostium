'use strict';
// Unwind (WD, 2026-12-23). The clock maker's shop, every clock in it stopped. A great brass key stands in the Bulwark's back plate -> the Alchemist has both hands on its wings and turns it -> the Bulwark comes free: he closes his fists, and the rime falls off his arms in sheets.
// Anchor: the key. Layers: shop, clocks, bench -> Bulwark, rime left on him -> falling sheets -> key plate, key -> Alchemist, both hands on it.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), M4 = require('../parts_al4'), V4 = require('../parts_ve4a'), I = require('../parts_wo3'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_spire_unwind', { land: [560, 240], course: 'frost' });
  const S = D.clockShop(C, { gy: 474 }); D.wallClock(C, [232, 96], 62, { k: 0.95, seed: 3 }); D.wallClock(C, [388, 66], 44, { k: 0.8, case_: '#3c4a54', seed: 5 }); D.wallClock(C, [96, 60], 40, { k: 0.9, case_: '#7a5c34', seed: 7 }); D.wallClock(C, [560, 88], 54, { k: 0.75, seed: 9 }); D.wallClock(C, [1050, 110], 50, { k: 0.8, case_: '#54402c', seed: 11 }); S.floor();
  D.cogs(C, [1040, 430], 104, 26, { k: 0.8, t0: 6, spokes: 6, seed: 4 }); D.cogs(C, [930, 486], 56, 16, { k: 0.75, t0: 3, seed: 6 });
  PV.halo(C, [120, 200], 420, 0.55, '#ffb860');
  const s = 0.88, B = W.him(C, { torso: -4, head: -6 }, { at: [742, 350], scale: s, feet: { n: [690, 562], f: [818, 562] }, lit: { dx: -5, dy: 4, rim: '#ffe0b0' } }, { n: { to: [866, 210], grip: -100, len: 1.4, bend: 1 }, f: { to: [916, 268], grip: -90, len: 1.45, bend: 1 } });
  G.shade(C, 752, 590, 170, 13, 0.7, '#04050a'); V4.bright(C, 1.14, () => B.draw()); console.log('TORSO', B.R && B.R.bbox ? B.R.bbox('torso') : '', B.sh_n, B.el_n, B.wr_n, B.sh_f, B.el_f, B.wr_f);
  const k0 = [640, 226], key = D.windKey(C, k0, 178, 66, 84, 56); key.plate();
  const gU = key.g(1), gL = key.g(-1), up = gU[1] < gL[1] ? gU : gL, lo = gU[1] < gL[1] ? gL : gU;
  G.shade(C, 380, 596, 150, 13, 0.7, '#04050a');
  M4.man(C, { torso: 12, head: 2, thigh_f: -18, shin_f: 8, thigh_n: 16, shin_n: 6 }, { at: [398, 352], scale: s, fore: [1, 1.3], hide: ['flask'], lit: { dx: -5, dy: 4, rim: '#ffe0b0' } }, { n: { to: up, hand: 'fist', grip: -96 }, f: { to: lo, hand: 'fist', grip: -84, front: true }, both: () => key.put() }).put();
  return C.svg(); };
