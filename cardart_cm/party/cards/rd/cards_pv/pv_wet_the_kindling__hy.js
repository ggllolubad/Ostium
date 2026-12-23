'use strict';
// Wet the Kindling (pv-b2, 2026-12-22). A town square after sunset. A pyre stands ready, faggots in courses and straw stuffed in, nothing on it -> the foe has come round it with a torch to light it -> from the right he flings a whole bucket, chest high, in one broad sheet: it breaks over the wood, darkens the straw, and takes the torch with it -> the torch goes out in a gout of steam.
// Anchor: the sheet. Layers: square -> foe, torch -> pyre -> him -> pail, sheet -> steam.
const K = require('../r2kit'), T9 = require('../parts_pvt'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), PR = require('../parts_pvr'), GG = S.G, G2 = GG, U = require('../parts_du2'), P9 = require('../parts_pvz'), E = require('../parts_fxe'), VZ = require('../parts_vez'), L2 = U.L2, { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_wet_the_kindling', { land: [470, 330] }), lit = '#d0e4f8', L = [620, 120]; VZ.duskSquare(C); PV.halo(C, [470, 330], 380, 0.45, '#7cb0d8');
  const M = Y.foe(C, [[150, 596], [152, 508], [156, 420], [166, 344], [168, 300]], 0.78, 1, { L, lit, eyes: 'wide', seed: 5, head: -12, rimW: 4 }); M.arm([140, 352], [78, 376], [62, 296], 'open'); 
  require('../parts_fxe').dryPyre().pyreStack(C, [440, 580], 330, 220, { wet: 1 });
  // the torch, just drowned: black head, a last lick of fire, steam
  { const g = [286, 306], t = [318, 196]; M.arm([184, 354], [246, 390], g, null); PV.fbar(C, [[g[0] - 16, g[1] + 54], g, [t[0] - 4, t[1] + 14]], 17, { pal: Z.WD, t: 4, grain: 4 }); X.body(C, smooth([[t[0] - 24, t[1] + 20], [t[0] - 27, t[1] - 12], [t[0] - 8, t[1] - 32], [t[0] + 16, t[1] - 28], [t[0] + 26, t[1] - 4], [t[0] + 18, t[1] + 24]], true, 0.6), { col: '#1c1614', dark: '#000000', lite: '#d0e4f8', w: 5, r: 7 }); for (const [x, y] of [[-8, -8], [6, 4], [8, -14]]) PV.halo(C, [t[0] + x, t[1] + y], 13, 1, '#ff7a2c'); M.grip(g, -74); PV.flames(C, [{ b: [t[0] - 6, t[1] - 22], a: -112, L: 40, w: 13, s: 5, ph: 1 }], { glow: 0.4 }); PV.steamJet(C, [[t[0], t[1] - 20], [t[0] - 16, t[1] - 70], [t[0] + 6, t[1] - 130], [t[0] - 24, t[1] - 210]], 15, 40, { op: 0.9, col: '#dce8f0', cool: '#8ca0b4', hot: '#ffe0b8', seed: 4, licks: [[0.35, 60, 34], [0.6, 60, -40]] }); }
  const s = 0.88, pc = [724, 256], pa = 194, R = 56, H = 100, o = { at: [958, 356], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, FT = U.fit(C, 'pursuivant', { torso: 14, head: 4 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [1038, 584], f: [874, 590] } });
  const Qp = P9.mouthP(pc, pa, R), HD = P9.pailHands(C, Qp, R, H);
  C.raw('<ellipse cx="956" cy="604" rx="140" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const farA = { to: HD.farW, hand: 'none', front: true, fore: [0.62, 0.62] }, nearA = { to: HD.nearW, hand: 'none' };
  GG.man(C, FT.pose, o, { f: farA, n: nearA }).put(); E.foldedArm(C, [893, 206], [853, 236], HD.farW, 0.84, { col: '#40372f', dark: '#14100b', lite: '#a8947c', to: 0.5 }); E.gauntlet(C, L2(HD.farW, [853, 236], 0.62), HD.farW, 0.7); HD.farBack(); HD.nearBack();
  const face = p => Math.hypot(p[0] - M.eyesAt[0][0], p[1] - M.eyesAt[0][1]) < 74, md = [Math.cos(pa / 57.3), Math.sin(pa / 57.3)];
  Z.pailAt(C, pc, pa, R, H, { lit }); T9.brim(C, pc, pa, 50); S.throwWater(C, [pc[0] + 2, pc[1]], md, 47, [[300, 236], [560, 380]], { seed: 7, n: 30, lift: 96, skip: face }); HD.farFront();
  const m2 = GG.man(C, FT.pose, { ...o, glow: 0, only: 'upper', lit: { dx: 5, dy: 4, rim: '#5a4c38' } }, { n: nearA }).put(); E.gauntlet(C, L2(HD.nearW, m2.n.E, 0.5), HD.nearW, 0.7); HD.nearFront();
  // where it lands: drops leaping off the wood, water running down between the faggots
  { const r = PV.rng11(9); for (let i = 0; i < 26; i++) { const x = 330 + r() * 240, y = 366 + r() * 40 - r() * r() * 70; X.holyDrop(C, [x, y], 1.6 + r() * 2.2, [r() - 0.5, -1], 1.4); } T9.runs(C, [[356, 362, 92, 5], [398, 358, 176, 7], [436, 364, 118, 5], [474, 358, 196, 7.4], [512, 366, 74, 4.6], [540, 362, 140, 5.6]], { seed: 5 }); }
  return C.svg();
};
