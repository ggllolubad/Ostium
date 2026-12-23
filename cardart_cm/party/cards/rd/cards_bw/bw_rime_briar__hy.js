'use strict';
// Rime Briar (helper D, 2026-12-22). A portrait. He has stood so long by the winter hedge that its briars have grown over him, up the pauldron, round the helm, and the frost has turned them white -> a foe struck at him and its blade snapped off in them; it backs away with the stump, its sword arm torn -> he has not moved: a robin sits on the highest cane.
// Anchor: the bird over the helm. Layers: hedge, field, low sun -> foe -> canes behind him -> him, snow on him -> canes over him -> the broken blade in them -> bird.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_rime_briar', { land: [470, 250], course: 'frost' }), L = [900, 140], lit = '#ffe4c0'; Z.winterField(C, {});
  const M = Y.foe(C, [[960, 720], [966, 620], [984, 520], [1000, 430], [1000, 380]], 0.98, -1, { L: [860, 200], lit, eyes: 'wide', seed: 8, head: 10, rimW: 4 });
  M.arm([956, 460], [880, 520], [838, 440], null); Z.swordStump(C, [838, 440], -118, 62); M.grip([838, 440], -118); PV.bleed(C, [872, 506], 70, 6, 4); PV.bleed(C, [888, 512], 44, 5, 9); M.arm([1040, 456], [1090, 530], [1060, 600], 'open');
  const cane = (q, w, o) => Z.rimedCane(C, q, w, o);
  cane([[-30, 500], [70, 380], [96, 250], [150, 130], [250, 60], [330, 40]], 13, { seed: 3, dep: 0.5 }); cane([[120, 660], [150, 470], [140, 330], [200, 210]], 12, { seed: 5, dep: 0.5 }); cane([[640, 660], [660, 520], [620, 400], [560, 330]], 12, { seed: 7, dep: 0.45 });
  const R = W.him(C, { torso: -3, head: 4 }, { at: [330, 890], scale: 2.16, hide: ['thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f', 'pelvis'], lit: { dx: 7, dy: 5, rim: '#ffe0b0' } }, { n: { to: [420, 900], len: 1.3, bend: 1, grip: 0 }, f: { to: [560, 860], len: 1.4, bend: 1, grip: 0 } });
  R.draw(); W.settle(C, () => R.top('n', ['upper']), 20, { seed: 6 }); R.only(['head'], true); 
  const J0 = R.h.J.pelvis.pivot, H = (x, y) => R.P('head', [J0[0] + x, J0[1] + y]), T = (x, y) => R.P('torso', [J0[0] + x, J0[1] + y]);
  Z.clip(C, Z.PL([H(-90, -420), H(150, -420), H(140, -350), H(100, -330), H(60, -306), H(10, -296), H(-90, -270)]), () => W.settle(C, () => R.only(['head']), 20, { seed: 8 }));
  cane([[60, 680], [130, 560], [196, 476], [276, 430], [352, 440], [420, 500], [500, 530], [590, 500], [660, 440]], 17, { seed: 11 });
  cane([[40, 330], [120, 300], [190, 330], [250, 400], [330, 470], [420, 580], [450, 680]], 15, { seed: 13 });
  cane([H(-70, -210), H(-40, -262), H(10, -300), H(60, -306), H(100, -330), H(140, -350)], 14, { seed: 17 });
  cane([[150, 470], H(-60, -180), H(-34, -330), H(0, -372), H(46, -362)], 13, { seed: 19 });
  Z.brokenBlade(C, [560, 420], -34, 250);
  cane([[470, 680], [500, 560], [560, 470], [640, 420], [700, 350], [690, 280]], 15, { seed: 23 });
  Z.robin(C, [H(46, -362)[0] + 6, H(46, -362)[1] - 10], 1.0);
  PV.snowFall(C, 26, 5); return C.svg();
};
