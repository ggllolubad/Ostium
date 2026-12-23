'use strict';
// Talisman (el-p2, 2026-12-22). A stone bridge at dusk, its little chapel lit. He has just thrown a cord with a great flat stone on it over the duelist's head: it lands on the duelist's breast, the ward sign cut in it wakes with the course
// -> a clear shell of that light stands round the duelist, burning on the side the blow comes from -> the foe's sword glances off it.
// Drawn with him at the left, turned over at the end. Anchor: the stone on the breast. Layers: bridge -> foe -> him -> duelist -> cord, stone -> shell -> sword, sparks -> foe's fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), U = require('../parts_du2'), W = require('../parts_bw'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_warding_sigil', { land: [600, 300], course }), cl = M.CC[course][3], c = E6.chapelBridge(C);
  const sd = 0.94, du = U.fit(C, 'duelist', { torso: -6, head: 2, cape: 14 }, { at: [556, 316], scale: sd, hide: ['dagger'] }, { n: [488, 318], f: [634, 262], feet: { n: [486, 568], f: [632, 562] }, aimN: 128 }), br = [586, 212];
  U.feetShadow(C, [520, 650], 592);
  const fp = [984, 592], k = 1.06, hit = [682, 104], g = [838, 176], F = E.stand(C, fp, k, { bend: [10, 6, 4, 8, 14], face: -1, head: 4, L: [700, 260], lit: cl, eyes: 'open', seed: 6, glow: 0.34, near: { el: [-112, -318], wr: [(g[0] - fp[0]) / k, (g[1] - fp[1]) / k], hand: null, sh: [-40, -262] }, far: { el: [90, -190], wr: [66, -110], hand: 'fist', sh: [36, -250] } });
  const m = M.mage(C, { torso: 16, head: 0 }, { at: [170, 318], scale: 0.94, course, legs: { n: { a: [88, 562] }, f: { a: [256, 556] } } }, { n: { to: [372, 234], open: true, spread: 0.7, curl: 0.2, wrist: -6, bend: 1, len: 1.16 }, f: { to: [362, 186], open: true, spread: 0.7, curl: 0.2, wrist: -14, bend: 1, len: 1.16 } });
  m.shadow(172, 588, 160); const dr = () => m.draw(); dr(); E4.onFig(C, dr, () => PV.halo(C, br, 440, 1, cl), { op: 0.7, edge: [-14, -4] }); m.eye(); m.veins('n');
  const bub = [560, 312]; E6.wardBubble(C, course, bub, 178, 290, 0, 0, { part: 'back' }); K.lit(C, () => du.draw(), { dx: 6, dy: 3, rim: '#ffd8a0' }); E4.onFig(C, () => du.draw(), () => PV.halo(C, [br[0] + 30, br[1]], 200, 1, cl), { op: 0.7 });
  // a light chain (no rope at any neck: FAULTS 12): down both sides of the neck to the stone, a slack bight of it still in the air behind
  const R = 52, st = [br[0] - 18, br[1] + 34], top = [st[0], st[1] - R * 0.9], nk = du.J('head'); for (const q of [[[nk[0] - 26, nk[1] - 14], [nk[0] - 30, nk[1] + 14], [nk[0] - 4, nk[1] + 46], [st[0] - 10, st[1] - R * 1.3], top], [[nk[0] + 22, nk[1] + 4], [nk[0] + 28, nk[1] + 26], [st[0] + 14, st[1] - R * 1.4], top]]) PV.chainLinks(C, q, { lk: 9, w: 2.4, col: '#b9b4a6' }); for (const [y, w, o2] of [[0, 7, 0.55], [26, 5, 0.4], [-20, 4, 0.35]]) C.raw(`<path d="${A.ribD([[420, 206 + y], [470, 176 + y], [524, 190 + y]], [0.6, w * 0.5, 0.6], 24, 0, 3)}" fill="#fff4dc" opacity="${o2}"/>`);
  E6.talismanStone(C, st, R, course); E6.wardBubble(C, course, bub, 178, 290, -84, 40, { seed: 5 });
  // the sword, turned aside; sparks where it struck
  W.sword(C, g, [hit[0] - 6, hit[1] - 34], { w: 11 }); { const h = [hit[0] + 26, hit[1] + 2]; PV.halo(C, h, 60, 0.9, '#ffffff'); for (let i = 0; i < 9; i++) { const t = (-170 + i * 27) / 57.3, l0 = 26, l1 = 40 + (i * 37 % 40); C.raw(`<path d="${M.taper([[h[0] + Math.cos(t) * l0, h[1] + Math.sin(t) * l0], [h[0] + Math.cos(t) * l1, h[1] + Math.sin(t) * l1]], 5, 0.6)}" fill="#fff8e4"/>`); } } PV.gripFist(C, g, [-0.86, -0.5], 0.95 * k, { col: '#0c0807', rim: cl, op: 0.8 }); PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
