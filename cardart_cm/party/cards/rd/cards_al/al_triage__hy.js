'use strict';
// Triage (new picture, 2026-12-22, owner). Night, a big tent full of straw pallets. Three came in hurt -> the worst, the duelist, has been put up on the chest in the middle and holds his arm out -> the alchemist stands before him and winds linen round it with both hands -> the bulwark stands by, a cloth pressed to his own shoulder, and waits.
// Anchor: the white bandage with the red in it, between two chests. Light: the lantern over it. Layers: tent -> trestle -> bulwark -> chest, duelist -> alchemist -> the held-out arm, turns, stain -> strip, roll -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), B5 = require('../parts_bm5'), BM = require('../parts_bm'), U = require('../parts_du2'), W = require('../parts_bw'), M4 = require('../parts_al4'), AR = require('../parts_alr'), G = require('../parts_sh1'), Y = require('../parts_fxf'), { hy } = K;
module.exports = () => { const C = hy.card('al_triage', { land: [520, 240] }), lit = '#ffd898'; B5.infirmaryTent(C, { L: [588, 66] });
  { const y = B5.surgeonTable(C, -30, 206, 412, 552); B5.crock(C, 14, y, 50, 68, '#7c5a44'); B5.crock(C, 64, y, 38, 46, '#5c6c60'); B5.basin(C, [126, y - 31], 40); B5.linenRoll(C, [188, y - 11], 0, 11, 22); for (const [x, l, w] of [[34, 74, 20], [58, 50, 17], [164, 88, 19]]) A.strip(C, [[x, y + 1], [x + 1, y + 22], [x - 4, y + l * 0.6], [x + 3, y + l]], w, { tw: [] }); }
  for (const [x, w] of [[414, 130], [706, 170], [960, 120]]) BM.shade(C, x, 588, w, 0.5);
  // the bulwark waits: a plain bandage round his own upper arm, his other hand pressed on it
  const B = W.him(C, { torso: 0, head: 0 }, { at: [966, 338], scale: 0.82, mirror: true, lit: { dx: 0, dy: 0 } }, { n: { to: [984, 392] }, f: { to: [962, 276], open: true, spread: 0.06, curl: 0.3, len: 1.1, bend: -1, flip: true } }); BM.litUp(C, () => B.draw(), { dx: 5, dy: 4, rim: lit, k: 1.15 });
  { const a = B.sh_n, b = B.el_n, at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; AR.bandOn(C, at(0.5), at(0.92), 16.5, 4, { seed: 8, stain: [0.3, 9] }); B.top('f', ['upper', 'fore', 'hand']); B.only(['head']); }
  B5.oakChest(C, 634, 842, 410, 588);
  const D = U.fit(C, 'duelist', { torso: -4, head: 4 }, { at: [708, 386], scale: 0.86, mirror: true, hide: ['rapier', 'dagger', 'cape', 'upperarm_n', 'forearm_n', 'hand_n'] }, { f: [778, 392], feet: { n: [606, 556], f: [638, 562] } });
  // his hurt arm: down from the shoulder, elbow by his ribs, the bare forearm out level, wrapped, the open hand laid in the Alchemist's palm
  const el = [704, 306], wr = [626, 257], SK = { col: '#c09472', dark: '#4a2818', lite: '#ffe6c4' }, fo = { P: null }, hf = [626, 176], hn = [584, 276];
  const arm = X => { const L = Y.limb2([[676, 291], [652, 274], wr, [614, 250]], [20, 18, 15, 13]); G.limbSkin(X, L, { ...SK, hair: 0 }); G.slackHand(X, [620, 254], 193, 0.33, { ...SK, flip: -1, curl: 0.5, w0: 42, shadow: false }); fo.e = AR.bandOn(X, [678, 291], [632, 261], 20.5, 3, { seed: 5, stain: [0.45, 13] }); };
  const R = M4.man(C, { torso: 14, head: 4 }, { at: [408, 350], scale: 0.86, hide: ['flask'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: hn, hand: 'under', turn: 6, held: arm }, f: { to: hf, grip: -60, front: true } }); R.put();   // his glow lies behind the duelist
  BM.litUp(C, () => D.draw(), { dx: 5, dy: 4, rim: lit, k: 1.2 });
  R.put({ arms: 'n' }); const e = fo.e;
  A.strip(C, [[e[0] - 2, e[1] + 6], [e[0] + 2, e[1] - 12], [hf[0] + 26, hf[1] + 26], [hf[0] + 24, hf[1] + 4]], 17, { tw: [] }); B5.tornRoll(C, [hf[0] + 8, hf[1] - 3], -14, 0.92);
  R.put({ arms: true });
  Y.duArm(C, [[760, 206], [742, 228], [726, 268], [el[0], el[1] - 4], [672, 288]], [20, 27, 24, 23, 21], { k: 0.86, fade: [0.04, 0.26], seam: 0.15, cuts: [0.3, 0.54], cuff: 0.07, lit, col: '#4a3d33' });
  return C.svg(); };
