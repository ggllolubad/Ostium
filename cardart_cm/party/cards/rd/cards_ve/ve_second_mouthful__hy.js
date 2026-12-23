'use strict';
// Honey. Over the wall of a bee garden he upends a honey crock on a foe below: it runs thick over hood and shoulder and has glued its axe arm to it; the bees come up out of their straw hives.
// Anchor: the honey from crock to hood. Layers: sky, trees -> him, crock -> wall -> foe, axe -> honey -> hives, bed, bees.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K;
module.exports = () => { const C = hy.card('ve_second_mouthful', { land: [740, 300] }), lit = '#fff0b8'; H.beeGarden(C, 'back');
  const ck = [624, 178], lt = { dx: 5, rim: lit }, R = M.monk(C, { torso: 14, head: 10 }, { at: [356, 356], scale: 0.94, lit: lt }, { n: { to: [572, 226], open: true, view: 'back', point: 14, bend: 1, drop: 40, len: 1.05, curls: [0.4, 0.44, 0.5, 0.56], thumb: [-0.9, 0.4] }, f: { to: [556, 150], flat: true, flip: false, point: -66, cup: 0.1, bend: 1, drop: 34 } });
  C6.inked(C, () => R.draw(), { k: 1.12, w: 4 });
  // the crock, mouth down to the right
  C.g(`translate(${ck[0]},${ck[1]}) rotate(112)`, C2 => { const L0 = A.lathe(C2, [0, 62], [[0, 34], [10, 42], [50, 52], [84, 46], [102, 34], [110, 33], [118, 38], [126, 38]], { e: 0.2, col: '#a8663c', dark: '#3a1c0e', lite: '#f4c08c', w: 5, lx: -1, top: 'open', inside: '#c8841c' }); A.seam(C2, L0, 70, { nr: 0 }); });
  lt.dx = 2; lt.dy = 2; lt.rim = '#d8b480'; V.bright(C, 1.12, () => { R.top('n', ['hand']); });
  H.beeGarden(C, 'wall');
  H.beeGarden(C, 'front');
  const F = B.foe(C, [742, 716], 396, -1, { bend: [-6, 0, 6, 8, 2], head: 4, L: [600, 160], lit, eyes: 'wide', seed: 5, far: null }); V.axe(C, F, F.sh(-1), [892, 566], [882, 454], -58, 84, 74, -1, 60, 15); V.foeArm(C, F, F.sh(1), [646, 520], [604, 446], { open: true }, 0.7);
  const Q = F.H, m = [ck[0] + 58, ck[1] + 26], t = Q(-34, -172), s = F.sh(-1);
  H.honeyFall(C, [m, [m[0] + 12, m[1] + 9], [m[0] + 30, m[1] + 36], [(m[0] + 40 + t[0]) / 2, (m[1] + 70 + t[1] - 30) / 2], [t[0] - 1, t[1] - 26], [t[0], t[1] + 4], [t[0] + 1, t[1] + 16]], [23, 17, 10, 8, 6.4, 9, 13]);
  H.honeyStrings(C, [[[s[0] + 18, s[1] + 4], [874, 500], 9, 20], [[s[0] + 8, s[1] + 26], [884, 534], 11, 26], [Q(-84, -70), [866, 446], 6, 14], [Q(-80, -20), [872, 474], 8, 18]]);
  H.honeyCoat(C, [[Q(-70, -150), Q(-36, -184), Q(-6, -166), Q(8, -140), Q(-10, -104), Q(-16, -50), Q(-30, 0), Q(-60, 14), Q(-84, -20), Q(-86, -90)], [[s[0] - 38, s[1] - 16], [s[0] - 6, s[1] - 24], [s[0] + 26, s[1] - 6], [s[0] + 34, s[1] + 26], [s[0] + 6, s[1] + 40], [s[0] - 30, s[1] + 24]], [[858, 440], [870, 420], [896, 422], [908, 440], [900, 466], [896, 500], [898, 540], [886, 556], [874, 538], [870, 500], [864, 468]]], [[...Q(-6, -96), 60, 7], [...Q(-24, -20), 96, 9], [s[0] - 22, s[1] + 10, 130, 11], [s[0] + 14, s[1] + 20, 84, 9], [882, 530, 62, 8], [900, 448, 44, 6]], {});
  [[86, 470, 58, 120], [232, 486, 54, 112]].forEach(([x, y, w, h], i) => { H.skep(C, [x, y], w, h, { seed: i + 3 }); }); C6.timber(C, [-20, 488], [320, 498], 24, { seed: 4 }); for (const x of [40, 280]) C6.timber(C, [x, 500], [x, 600], 22, { seed: x });
  const r = PV.rng11(5); for (let i = 0; i < 26; i++) { const t = r(), x = 90 + t * 480 + r() * 80, y = 430 - Math.sin(t * 2.2) * 250 * (0.4 + r() * 0.7); if ((x > 260 && x < 720 && y < 340 && x > 270)) continue; H.bee(C, [x, y], 7 + r() * 6, -40 + r() * 60, i); } for (let i = 0; i < 9; i++) H.bee(C, [830 + r() * 220, 110 + r() * 200], 7 + r() * 6, 180 + r() * 60, i);
  return C.svg(); };
