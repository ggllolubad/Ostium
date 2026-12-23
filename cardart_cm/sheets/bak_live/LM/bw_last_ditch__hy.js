'use strict';
// Last Ditch (repair 2026-12-22). A rainy field at dusk, seen from the bottom of a deep muddy ditch: he stands planted in the water, mace up, knees bent;
// along the lip lean the last of the sharpened stakes, some snapped -> three foes come over the edge at him: one scrambles down with a cleaver, one
// lunges with both hands, one has run itself onto a stake. Anchor: the lip. Layers: sky -> foes' far parts, stakes -> foes -> bank's lip clods -> him -> rain.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_last_ditch', { land: [560, 160] }), r = PV.rng11(7), L = [560, 60], lit = '#d8b48c';
  W.ditch(C, { lip: [[-20, 262], [160, 250], [380, 276], [560, 282], [760, 268], [940, 246], [1140, 256]], fy: 532 });
  const st = (a, b, w, o) => W.stake(C, a, b, w, Object.assign({ L }, o));
  // stakes behind, leaning out over the field
  st([420, 296], [388, 150], 14, { seed: 2 }); st([506, 300], [524, 196], 15, { broken: true, seed: 5 }); st([1090, 280], [1120, 120], 15, { seed: 8 }); st([28, 284], [-6, 150], 15, { seed: 9 }); st([300, 290], [270, 214], 13, { broken: true, seed: 12 });
  // the one on the stake: bent double over it, the point out of its back
  const S1 = [[724, 306], [708, 60]]; st(S1[0], S1[1], 15, { seed: 3 });
  const F1 = { spine: [[742, 300], [738, 226], [706, 164], [648, 142], [602, 172]], k: 0.72, face: -1, head: 34, L, lit, eyes: 'wide', seed: 5, glow: 0.2, shadow: false, near: { el: [596, 250], wr: [622, 320], hand: 'open', sh: [648, 176] }, far: { el: [560, 226], wr: [540, 290], hand: 'open', sh: [630, 170] } }; PV.cloak(C, F1);
   C.raw(`<path d="${smooth([[686, 122], [694, 108], [708, 104], [724, 110], [734, 126], [718, 133], [700, 133]], true, 0.8)}" fill="#120606" stroke="${lit}" stroke-width="2"/>`); st([711, 122], [702, 26], 15, { seed: 3, bloody: 0.8 }); PV.bleed(C, [698, 126], 40, 5, 3); PV.bleed(C, [722, 126], 66, 6, 7);
  // from the left, over the edge, a cleaver up
  const F2 = { spine: [[120, 380], [122, 300], [140, 222], [178, 160], [200, 128]], k: 0.9, face: 1, head: 24, L, lit, eyes: 'open', seed: 8, glow: 0.2, shadow: false, far: { el: [266, 250], wr: [330, 310], hand: 'open', sh: [196, 200] }, near: { el: [84, 130], wr: [122, 40], hand: 'fist', sh: [150, 204] } };
  C.raw(`<path d="M104,66L150,-6" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M104,66L150,-6" stroke="#6a4a2e" stroke-width="9" stroke-linecap="round"/><path d="M134,14L158,-40L250,2L232,50Q180,40 134,14Z" fill="#7a8086" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M226,44Q184,34 140,12" stroke="#f0ece0" stroke-width="5" fill="none"/>`); PV.cloak(C, F2);
  // from the right, throwing itself down at him with both hands
  const F3 = { spine: [[1060, 330], [1030, 262], [980, 206], [914, 178], [872, 180]], k: 1.0, face: -1, head: 40, L, lit, eyes: 'open', seed: 11, glow: 0.2, shadow: false, far: { el: [820, 260], wr: [760, 324], hand: 'open', sh: [900, 196] }, near: { el: [900, 340], wr: [826, 402], hand: 'open', sh: [944, 236] } }; PV.cloak(C, F3);
  const mound = (t, x, y, w) => { const g = 'mo' + C.id_(); C.def(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${y - 40}" x2="0" y2="${y + 66}"><stop offset="0" stop-color="#6e5640"/><stop offset="0.5" stop-color="#5a4530"/><stop offset="1" stop-color="#4c3a28" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="${smooth([...t, [x + w * 1.05, y + 30], [x + w * 0.5, y + 62], [x - w * 0.5, y + 64], [x - w * 1.05, y + 30]], true, 0.7)}" fill="url(#${g})"/><path d="${smooth(t, false, 0.7)}" stroke="${INK}" stroke-width="4" fill="none"/><path d="${smooth(t.map(p => [p[0], p[1] + 5]), false, 0.7)}" stroke="${lit}" stroke-width="3" fill="none" opacity="0.5"/>`); };
  const clump = (x, y, w, sd) => { const q = PV.rng11(sd * 5); mound(Array.from({ length: 7 }, (_, i) => [x - w + i / 6 * 2 * w, y - 13 * Math.sin(i / 6 * Math.PI) - q() * 9]), x, y, w); };
  // the broken edge they come over: mud heaped at their feet, clods falling, nearer stakes
  for (const [x, y, w, sd] of [[120, 360, 120, 1], [1050, 318, 120, 2], [736, 304, 66, 3]]) { const q = PV.rng11(sd * 9), t = Array.from({ length: 9 }, (_, i) => [x - w + i / 8 * 2 * w, y - 26 * Math.sin(i / 8 * Math.PI) - q() * 14]); mound(t, x, y, w); }
  for (let i = 0; i < 22; i++) { const x = [110, 1010, 740][i % 3] + (r() - 0.5) * 190, y = 380 + r() * 130, z = 3 + r() * 9; C.raw(`<path d="${smooth(Array.from({ length: 6 }, (_, j) => { const a = j / 6 * 6.283, m = z * (0.7 + r() * 0.6); return [x + Math.cos(a) * m, y + Math.sin(a) * m]; }), true, 0.6)}" fill="#3a2a1c" stroke="${INK}" stroke-width="2.4"/>`); }
  st([250, 330], [214, 214], 17, { seed: 21 }); st([566, 318], [598, 236], 15, { broken: true, seed: 23 }); clump(250, 330, 40, 4); clump(566, 322, 38, 6); clump(28, 290, 40, 7);
  // him
  const R = W.him(C, { torso: -4, head: -12 }, { at: [470, 412], scale: 0.86, feet: { n: [370, 580], f: [566, 574] } }, { n: { to: [396, 232], mace: true, grip: -76, len: 1.5, bend: -1 }, f: { to: [664, 356], open: true, spread: 0.6, len: 1.5, bend: 1 } });
  R.draw();
  for (const s of ['n', 'f']) { const q = R.J('foot_' + s); C.raw(`<ellipse cx="${f(q[0] + 16)}" cy="${f(q[1] + 24)}" rx="66" ry="15" fill="#2c3036"/><ellipse cx="${f(q[0] + 16)}" cy="${f(q[1] + 23)}" rx="60" ry="12" fill="none" stroke="#c8c0b4" stroke-width="2.4" opacity="0.7"/><ellipse cx="${f(q[0] + 16)}" cy="${f(q[1] + 23)}" rx="86" ry="19" fill="none" stroke="#a8a49c" stroke-width="1.8" opacity="0.45"/><rect x="${f(q[0] - 60)}" y="${f(q[1] + 26)}" width="160" height="50" fill="#262a30" opacity="0.8" filter="url(#soft)"/>`); }
  A.rainfall(C, [0, 0, 1120, 612], 150, { slant: -16, op: 0.45, seed: 6 });
  return C.svg();
};
