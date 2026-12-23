'use strict';
// Collapse (OS, 2026-12-23). Under an observatory's dome, the shutter open on the stars. She crushes a bead of void between her two palms, one from above, one from below -> in the same moment a black hole opens at the foe's own breast -> its hood is dragged down, one hand clutches the hole's edge, and the whole front of its robe streams up off the floor and in at one point; its cleaver lies on the floor where it fell.
// Anchor: the hole. Layers: dome -> telescope -> her -> bead -> near palm -> hole's back -> foe -> robe's front -> hole -> hand on its edge.
const { K, PV, X, Y, Q, N, HX, hy, f, smooth, INK, S, SOFT, rng, line, clip, LOG, P2 } = require('../parts_ors');
module.exports = () => {
  const C = hy.card('or_collapse', { land: [800, 390] }), h = [780, 392], lit = '#e0d0ff'; N.observatory(C); N.telescope(C, [414, 356], [506, 60], 58, [484, 520]);
  const bd = [352, 396], R = Q.seer(C, { at: [160, 524], scale: 1.32, torso: 8, head: 6, lit: { dx: 7, dy: 4, rim: '#d8c8ff' } }, { n: { to: [340, 440], hand: 'cup', abs: -14, dir: [-0.2, 1] }, f: { to: [344, 352], hand: 'cup', abs: 14, side: -1, up: 0, dir: [0, 1] } });
  LOG(`col nS ${P2(R.n.S)} nE ${P2(R.n.E)} fS ${P2(R.f.S)} fE ${P2(R.f.E)}`); PV.halo(C, bd, 110, 0.6, '#a080f0'); R.draw({ mid: () => 0 }); N.blackHole(C, bd, 20, 'back', { seed: 6 }); N.blackHole(C, bd, 20, 'front', { seed: 6 });
  // its cleaver, let fall, flat on the flags
  C.raw(`<ellipse cx="604" cy="585" rx="74" ry="9" fill="#000" opacity="0.6" ${SOFT}/>`); C.raw('<g transform="translate(566,584) scale(1,0.36) rotate(-14)">'); Q.T.noHalo(C, () => HX.steelCleaver(C, [0, 0], [1, 0], 1, 1.0, {})); C.raw('</g>');
  N.blackHole(C, h, 60, 'back');
  const M = Y.foe(C, [[950, 640], [974, 530], [960, 430], [912, 336], [846, 262]], 1.14, -1, { L: h, lit, eyes: 'wide', seed: 5, head: 12, rimW: 4.4, glow: 0.2, shadow: true, far: { el: [1050, 330], wr: [1066, 206], hand: 'open' } });
  // the front of its robe: one sheet from breast to hem, lifted off the floor and running to the point; inside its own body only folds are drawn, no edge
  const q = [[838, 408], [884, 440], [936, 500], [980, 600], [940, 636], [880, 622], [806, 628], [740, 606], [690, 560], [700, 510], [722, 462], [744, 418]], d = S(q, 0.75); C.raw(`<path d="${d}" fill="${M.col}"/>`);
  line(C, [[744, 418], [722, 462], [700, 510], [688, 556], [704, 584], [740, 606], [772, 612], [806, 628], [846, 620], [880, 622], [912, 634], [944, 636]], 4.4, lit); for (const [e, w] of [[[716, 590], 2.6], [[764, 612], 3], [[822, 624], 3], [[880, 622], 3], [[930, 612], 2.6], [[952, 540], 2.4]]) { const m = [h[0] + (e[0] - h[0]) * 0.52 - 14, h[1] + (e[1] - h[1]) * 0.44], z = [h[0] + (e[0] - h[0]) * 0.2, h[1] + (e[1] - h[1]) * 0.16]; line(C, [e, m, z], 11, '#000', 0.7); line(C, [[e[0] - 5, e[1]], [m[0] - 6, m[1]], [z[0] - 3, z[1]]], w, lit, 0.62); }
  // mantle and breast dragged round to it
  for (const z of [[[960, 350], [900, 340], [836, 366]], [[976, 430], [910, 410], [842, 400]], [[880, 300], [840, 322], [812, 346]]]) { line(C, z, 7, '#000', 0.8); line(C, z.map(e => [e[0], e[1] - 5]), 2.6, lit, 0.55); }
  N.blackHole(C, h, 60, 'front');
  // its other arm: down across the breast, the fingers over the hole's edge
  M.arm([906, 366], [944, 462], [858, 430], 'open');
  void smooth; void INK; void SOFT; void rng; void clip; void X;
  return C.svg();
};
