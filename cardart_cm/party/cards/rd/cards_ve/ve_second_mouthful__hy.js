'use strict';
// Honey. Over the wall of a bee garden he upends a honey crock on a foe below: it runs thick over hood and shoulder and has glued its axe arm to it; the bees come up out of their straw hives.
// Anchor: the honey from crock to hood. Layers: sky, trees -> him, crock -> wall -> foe, axe -> honey -> hives, bed, bees.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_second_mouthful', { land: [740, 300] }), lit = '#fff0b8'; H.beeGarden(C, 'back');
  const ck = [634, 181], lt = { dx: 5, rim: lit }, R = M.monk(C, { torso: 14, head: 10 }, { at: [352, 356], scale: 0.94, lit: lt }, { n: { to: [594, 231], flat: true, flip: false, point: 18, cup: 0.3, bend: 1, drop: 40, len: 1.06, hand: 88 }, f: { to: [577, 116], grip: 22, bend: 1, drop: 20, len: 1.06, hand: 84, roll: 0.2 } });
  // the far hand: forearm, then its back rising behind the crock; its fingers come over the shoulder (hooked)
  R.parts.f.all = R.parts.f.mouth + R.parts.f.fore + R.parts.f.sleeve;
  FX1.crisp(C, () => { R.farArm(); K.lit(C, () => V.P(C, V.pl([[562, 146], [563, 124], [573, 111], [588, 107], [604, 111], [619, 121], [624, 136], [604, 152], [588, 152]]), '#b69378', C6.ST(3)), lt); R.draw({ far: false }); });
  // the crock, mouth down to the right: his far hand over its shoulder from behind, his near palm under its belly
  C.g(`translate(${ck[0]},${ck[1]}) rotate(112)`, C2 => { const L0 = A.lathe(C2, [0, 62], [[0, 34], [10, 42], [50, 52], [84, 46], [102, 34], [110, 33], [118, 38], [126, 38]], { e: 0.2, col: '#a8663c', dark: '#3a1c0e', lite: '#f4c08c', w: 5, lx: -1, top: 'open', inside: '#c8841c' }); A.seam(C2, L0, 70, { nr: 0 }); });
  H.hooked(C, [599, 128], 22, 0.96, { col: '#b69378' });
  lt.dx = 2; lt.dy = 2; lt.rim = '#d8b480'; FX1.crisp(C, () => R.top('n', ['front']), { k: 1.12, glow: 0 });
  H.beeGarden(C, 'wall');
  H.beeGarden(C, 'front');
  const F = B.foe(C, [742, 716], 396, -1, { bend: [-6, 0, 6, 8, 2], head: 4, L: [600, 160], lit, eyes: 'wide', seed: 5, far: null }); V.axe(C, F, F.sh(-1), [892, 566], [882, 454], -58, 84, 74, -1, 60, 15); FX1.openArm(C, F, F.sh(1), [650, 524], [612, 454], 0.7, { turn: 8, flip: true });
  const Q = F.H, m = [ck[0] + 58, ck[1] + 26], t = Q(-34, -172), s = F.sh(-1);
  H.honeyFall(C, [m, [m[0] + 12, m[1] + 9], [m[0] + 30, m[1] + 36], [(m[0] + 40 + t[0]) / 2, (m[1] + 70 + t[1] - 30) / 2], [t[0] - 1, t[1] - 26], [t[0], t[1] + 4], [t[0] + 1, t[1] + 16]], [23, 17, 10, 8, 6.4, 9, 13]);
  H.honeyStrings(C, [[[s[0] + 22, s[1] + 8], [876, 506], 4, 34], [Q(-84, -60), [870, 480], 3.4, 30]]); // two thin threads, no more: the arm stays to be seen
  for (const [x, y, l, w] of [[828, 455, 24, 3], [838, 517, 22, 3.4]]) { const d = V.runD(x, y, l, w, PV.rng11(x)).d; C.raw(`<path d="${d}" fill="#eca424" stroke="#5a2c04" stroke-width="2.4"/>`); }
  H.honeyCoat(C, [[Q(-70, -150), Q(-36, -184), Q(-6, -166), Q(8, -140), Q(-10, -104), Q(-16, -50), Q(-30, 0), Q(-60, 14), Q(-84, -20), Q(-86, -90)], [[s[0] - 38, s[1] - 16], [s[0] - 6, s[1] - 24], [s[0] + 26, s[1] - 6], [s[0] + 34, s[1] + 26], [s[0] + 6, s[1] + 40], [s[0] - 30, s[1] + 24]]], [[...Q(-6, -96), 60, 7], [...Q(-24, -20), 96, 9], [s[0] - 22, s[1] + 10, 130, 11], [s[0] + 14, s[1] + 20, 84, 9]], {}); X.foeFist(C, [882, 456], -58, 0.62, '#b89a68'); H.honeyCoat(C, [[[861, 476], [872, 470], [888, 472], [899, 482], [896, 494], [882, 499], [868, 494]]], [[882, 492, 36, 5]], {});
  [[86, 470, 58, 120], [232, 486, 54, 112]].forEach(([x, y, w, h], i) => { H.skep(C, [x, y], w, h, { seed: i + 3 }); }); C6.timber(C, [-20, 488], [320, 498], 24, { seed: 4 }); for (const x of [40, 280]) C6.timber(C, [x, 500], [x, 600], 22, { seed: x });
  const r = PV.rng11(5); for (let i = 0; i < 26; i++) { const t = r(), x = 90 + t * 480 + r() * 80, y = 430 - Math.sin(t * 2.2) * 250 * (0.4 + r() * 0.7); if ((x > 260 && x < 720 && y < 340 && x > 270)) continue; H.bee(C, [x, y], 7 + r() * 6, -40 + r() * 60, i); } for (let i = 0; i < 9; i++) H.bee(C, [830 + r() * 220, 110 + r() * 200], 7 + r() * 6, 180 + r() * 60, i);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
