'use strict';
// Lightning Rod (WD, 2026-12-23). The open plain among stubs the storms have burnt. The Duelist is full of the spires' violet light -> the Billman has driven an iron rod into the ground beside him and holds it -> the light leaves the Duelist by his blade, takes the rod's head and goes on down into the foe.
// Anchor: the rod's head, where both roads of light meet. Layers: sky, spires, stubs -> foe, light in it -> Duelist -> Billman, rod, fists -> light.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), BM = require('../parts_bm'), A5 = require('../parts_al5'), V = require('../parts_pv5'), U = require('../parts_du2'), H = require('../parts_wo2'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_hive_lightning_rod', { land: [560, 80], course: 'lightning' }), hz = 330, lit = '#e4d0ff', vio = ['#8436f0', '#dcc4ff', '#ffffff'];
  D.hiveSky(C, hz, { seed: 14, cols: ['#0e0a1c', '#2c2048', '#7c64b0', '#e4d4fc'] }); for (const [x, h, w, z, sd] of [[700, 210, 34, 0.7, 13], [780, 150, 26, 0.8, 15], [1060, 260, 44, 0.6, 17], [330, 120, 22, 0.85, 19], [40, 180, 30, 0.76, 21]]) D.spire(C, [x, hz + 6], h, w, { haze: z, seed: sd, pits: 6 });
  D.spirePlain(C, hz, { road: 0, L: [560, 540], seed: 9, col: '#9c88b0', dust: 160 }); D.scorch(C, [[180, 400, 90], [690, 380, 60], [470, 420, 70], [960, 440, 120], [350, 520, 130], [1000, 580, 150]], { seed: 4 });
  for (const [x, y, h, w, sd, z] of [[96, 392, 130, 20, 3, 0.35], [420, 366, 80, 12, 4, 0.55], [660, 376, 100, 14, 6, 0.5], [1050, 420, 190, 28, 8, 0.2]]) { G.shade(C, x, y + 1, w * 2.6, w * 0.3, 0.5, '#0c0612'); D.stub(C, [x, y], h, w, { seed: sd, haze: z }); }
  const top = [548, 62], foot = [572, 588], bar = D.ironRod(C, foot, top, 22);
  // the foe, struck
  const hit = [852, 292]; PV.halo(C, hit, 330, 0.8, '#8c58f0'); G.shade(C, 900, 594, 130, 12, 0.7, '#0c0612');
  H.struck(C, () => { V.armed(C, [930, 262], [1016, 250], [1040, 160], 0.78, -70, { kind: 'axe', L: 96, side: -1, rim: lit }); return A5.foeTall(C, [900, 592], 446, { k: 0.78, face: -1, bend: [-20, -8, 8, 30, 42], head: -20, L: top, lit, glow: 0.2, eyes: 'wide', seed: 6, shadow: false, armN: [[812, 376], [742, 356], { hand: 'open', flip: true }] }); }, { k: 0.6, seed: 5, col: '#8040f0', lite: '#e8d8ff', threads: 5 });
  // the Duelist, his blade up toward the rod
  const g = [262, 226], a = -52, s = 0.72, R = U.fit(C, 'duelist', { torso: -13, head: -8, cape: 24, sash: 14 }, { at: [176, 352], scale: s, hide: ['rapier', 'dagger'] }, { n: g, f: [92, 330], aimN: a, feet: { n: [116, 550], f: [258, 552] } });
  G.shade(C, 186, 586, 130, 11, 0.7, '#0c0612'); PV.halo(C, [190, 330], 260, 0.55, '#8c58f0'); const tip = [g[0] + Math.cos(a / 57.3) * 176, g[1] + Math.sin(a / 57.3) * 176];
  require('../parts_ve4a').bright(C, 1.3, () => K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit, solid: 1 }), [1.02, 0.98, 1.04]); U.rapier(C, g, a, 176, {}); R.top(['hand_n']);
  // the Billman and his rod
  const P = BM.man(C, { at: [416, 402], scale: 0.72, pose: { torso: 10, head: -4 }, feet: { n: [330, 566], f: [492, 566] }, bill: bar, n: 0.44, f: 0.62, noBill: true, lit, dx: 5, bright: 1.36 }); G.shade(C, 414, 592, 130, 11, 0.7, '#0c0612');
  bar.burst(); P.putWith(bar);
  // the light: on him, off the blade, to the rod, down into the foe
  const Z = (q, w, o) => H.zig(C, q, w, { cols: vio, ...o });
  Z([[150, 452], [190, 396], [160, 330], [196, 270], [g[0] - 6, g[1] + 6]], 5, { seed: 3, br: 7, len: 40, amp: 0.14 }); Z([[258, 556], [236, 500], [250, 440]], 3.4, { seed: 9, br: 3, len: 30, amp: 0.14 }); Z([[112, 540], [128, 480], [120, 430]], 3, { seed: 11, br: 3, len: 30, amp: 0.14 }); Z([g, tip], 5, { seed: 6, br: 3, len: 34, amp: 0.05 });
  PV.halo(C, top, 100, 0.8, '#b888ff'); D.bolt(C, [tip, [424, 60], [488, 84], [top[0], top[1] + 4]], 7, 12, { seed: 21, br: 5, len: 46, cols: vio }); D.bolt(C, [[top[0], top[1] + 4], [628, 84], [704, 158], [772, 196], hit], 17, 6, { seed: 12, br: 8, len: 78, cols: vio });
  bar.head(); PV.halo(C, hit, 46, 0.9, '#e0c8ff'); C.raw(`<circle cx="${top[0]}" cy="${top[1]}" r="11" fill="#ffffff" ${G.blur(C, 4)}/><circle cx="${hit[0]}" cy="${hit[1]}" r="15" fill="#ffffff" ${G.blur(C, 5)}/>`);
  return C.svg(); };
