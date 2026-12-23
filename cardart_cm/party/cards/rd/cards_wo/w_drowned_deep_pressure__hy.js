'use strict';
// Deep Pressure (WB, 2026-12-22). The canons' choir in the crypt under the sunken cathedral. The Vessel presses both palms down in the air -> the vault breaks and black water comes through it in one column on the foe -> it goes down on its knee, its plates dent in under the weight.
// Layers: crypt -> hole -> column behind -> foe, plates -> the fall on hood and shoulders -> him. Anchor: the column on the dented plates.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M4 = require('../parts_ve4'), A5 = require('../parts_al5'), A = require('../parts_al'), PR = require('../parts_pvr'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_drowned_deep_pressure', { land: [420, 360] }), rim = '#b8f0d4';
  const c = H.choirCrypt(C, {}); c.ribs([[-5.4, -1.75, 4.2, 4.2, 22], [-1.75, 1.95, 4.2, 4.2, 22], [1.95, 5.6, 4.2, 4.2, 22]]); c.pillar(-1.75, 4.2); c.pillar(1.95, 4.2); c.flood({});
  H.vaultHole(C, 268, 560, 74); PV.halo(C, [420, 330], 330, 0.35, '#8ce0c0');
  const wt = ['#ecfff6', '#5ca896', '#1c5248', '#04120f']; H.torrent(C, 296, 566, -20, [[284, 592], [350, 600], [430, 602], [520, 598], [590, 588]], { cols: wt, seed: 7, white: 60 });
  G.shade(C, 450, 590, 200, 16, 0.8); H.rings(C, [450, 586], 200, 0.14, 2, { w: 4 });
  const lit = '#a8ecd0', k = 0.98;
  H.armed(C, { col: '#0a0d0c', rim: lit }, [470, 424], [596, 424], [640, 372], k * 0.9, -90, { kind: 'axe', L: 80, back: 240, side: 1, W: 62 });
  const M0 = { col: '#0a0d0c', rim: lit }; BM.foeLeg(C, M0, [440, 548], [572, 508], [560, 572], 4, 1.0, { boot: '#232c2c' });
  const M = PV.cloak(C, { spine: [[404, 606], [402, 552], [406, 492], [420, 434], [432, 390]], k, w: [150, 134, 112, 98, 44], face: 1, head: 16, L: [760, 240], lit, glow: 0.16, eyes: 'wide', shadow: false, seed: 5 });
  const at = M.at;
  // one backplate, neck to waist, beaten in at its middle by the weight; a strap over the shoulder holds it
  H.dentPlate(C, [at(25.2, -0.72), at(25.6, -0.1), at(24.2, 0.36), at(20, 0.5), at(15.5, 0.42), at(12.6, 0.5), at(11.6, -0.2), at(12, -0.94), at(16, -1.04), at(21, -1.06), at(24, -1.0)], [[...at(18.4, -0.3), 40, -20, 0.8]], { rv: [at(24, -0.66), at(13.2, 0.24), at(13, -0.7)], seed: 4, col: '#7c9092' });
  H.line(C, [at(13.9, -0.98), at(13.4, -0.3), at(13.9, 0.42)], 4, '#0a1012'); H.line(C, [at(13.5, -0.96), at(13, -0.3), at(13.5, 0.42)], 2, '#d8f4e8', 0.7);
  H.barnacles(C, [at(4, 0.5), at(2, 0.8)], 22, { seed: 9, n: 6 }); H.barnacles(C, [at(9.4, -0.9), at(6, -0.8), at(3, -0.94)], 22, { seed: 6, n: 8 });
  A5.foeArm(C, M, at(23.4, 0.6), [556, 494], [640, 446], k * 0.92, { hand: null }); PV.gripFist(C, [640, 446], [0, -1], k * 0.92, { col: M.col, rim: M.rim, op: 0.95 });
  PR.strapOver(C, [[424, 424], [446, 410], [472, 418], [488, 446], [484, 482], [464, 506]], 10, { t: 0.5, col: '#3a2a1c', lit: '#8c7050' });
  // the fall comes down on hood and shoulders in front, white where it strikes, and splits to both sides
  { const ft = [at(22, -1.12), at(24.2, -0.96), at(25.2, -0.6), M.H(-74, -106), M.H(-66, -146), M.H(-46, -172), M.H(-20, -164), M.H(12, -146), M.H(42, -124), M.H(62, -96), M.H(90, -92)]; ft.sort((a, b) => a[0] - b[0]); H.torrent(C, 306, 556, 20, [[ft[0][0] - 14, ft[0][1] + 20], ...ft, [ft[10][0] + 16, ft[10][1] + 30]], { cols: wt, seed: 11, white: 80, n: 210, side: 5, top: 120 });
    H.lace(C, [[...ft.map(p => [p[0], p[1] - 26]), ...ft.slice().reverse().map(p => [p[0], p[1] + 8])]], { cols: ['#eefcf6', '#6cb0a0', '#ffffff'], seed: 9, thin: 0.42, tear: 24 });
    const L0 = ft[0], fall = (q, w) => C.raw(H.P0(A.ribD(q, w.map(v => v + 3), 40, 0.3, 4), wt[3]) + H.P0(A.ribD(q, w, 40, 0.3, 4), '#7cc4b0') + H.P0(A.ribD(q.map(p => [p[0] - 5, p[1]]), w.map(v => v * 0.4), 40, 0.5, 5), '#f4fff8') + H.P0(A.ribD(q.map(p => [p[0] + 8, p[1]]), w.map(v => v * 0.18), 40, 0.5, 6), wt[2])); fall([[L0[0] + 4, L0[1] - 10], [L0[0] - 22, L0[1] + 40], [L0[0] - 30, L0[1] + 110], [L0[0] - 28, 592]], [24, 24, 20, 26]);
    const sL = ft[1], sR = M.H(60, -104), tp = M.H(-40, -176), fc = { cols: ['#e8fbf2', '#7cbcac', '#ffffff'] }, eye = [[...M.H(34, -66), 56]];
    H.lace(C, [[[sL[0] + 30, sL[1] - 34], [sL[0] - 20, sL[1] - 50], [sL[0] - 84, sL[1] - 58], [sL[0] - 120, sL[1] - 34], [sL[0] - 80, sL[1] - 20], [sL[0] - 40, sL[1] + 8], [sL[0] + 20, sL[1] + 8]], [[sR[0] - 20, sR[1] - 34], [sR[0] + 40, sR[1] - 44], [sR[0] + 96, sR[1] - 30], [sR[0] + 116, sR[1]], [sR[0] + 60, sR[1] - 2], [sR[0] + 20, sR[1] + 16]], [[tp[0] - 60, tp[1] + 30], [tp[0] - 40, tp[1] - 30], [tp[0] + 20, tp[1] - 46], [tp[0] + 80, tp[1] - 20], [tp[0] + 70, tp[1] + 30], [tp[0], tp[1] + 10]]], { ...fc, seed: 14, thin: 0.52, tear: 38 });
    H.droplets(C, sL, 110, 170, 176, 236, { seed: 5 }); H.droplets(C, sR, 90, 170, -64, 2, { seed: 8, clear: eye }); H.droplets(C, tp, 50, 90, -160, -20, { seed: 12, spread: 90 }); }
  H.lace(C, [[[232, 604], [262, 566], [330, 560], [360, 580], [340, 616], [260, 620]], [[540, 604], [560, 580], [610, 576], [640, 604], [590, 618]]], { cols: ['#dcf4ea', '#4c9080', '#ffffff'], seed: 5, thin: 0.48, tear: 24 });
  for (const [x, y, z, t] of [[262, 150, 24, 20], [600, 118, 20, -30], [618, 226, 13, 50]]) { const u = t * Math.PI / 180, Q = (a, b) => [x + (a * Math.cos(u) - b * Math.sin(u)) * z, y + (a * Math.sin(u) + b * Math.cos(u)) * z]; H.body(C, H.PL([Q(-1.2, -0.7), Q(0.9, -0.8), Q(1.3, 0.1), Q(0.8, 0.8), Q(-0.9, 0.7), Q(-1.3, 0)]), { col: '#74907e', dark: '#0c1614', lite: '#d8ffe8', w: 4.4, r: 6 }); }
  const R = M4.monk(C, { torso: 7, head: 8 }, { at: [930, 332], scale: 0.8, mirror: true, lit: { dx: 5, dy: 4, rim } }, { n: { to: [782, 350], open: true, view: 'back', point: 172, bend: 1, len: 1.1, spread: 0.1, hand: 84 }, f: { to: [766, 266], open: true, view: 'back', point: 176, bend: 1, len: 1.15, spread: 0.1, hand: 80 } });
  G.shade(C, 930, 584, 120, 13); R.draw(); return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
