'use strict';
// Cracked Seal (SC, 2026-12-23). The vestry in the first sun. The Vessel has slid his sleeve back over the wash basin and holds his arm up: round the outside of it runs an old broad band of blue ink, one of the seals he carries -> it has split from edge to edge, white light in the crack -> what it held runs down to his elbow as light, drops, and glows on in the water.
// Close. Anchor: the band on his forearm. Layers: vestry, stand, basin -> glow in the water -> him -> band, crack -> runs, drops.
const K = require('../r2kit'), M = require('../parts_ve4'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('cracked_seal', { land: [500, 400] }), z = 1.25; C.raw(`<g transform="translate(${-134 * z},${-100 * z}) scale(${z})">`); const v = X.vestryMorning(C, { b: [448, 552, 170] });
  const w = [470, v.water]; X.clip(C, v.wt, () => { C.raw(`<ellipse cx="${w[0]}" cy="${w[1] + 4}" rx="86" ry="19" fill="#58c0ff" opacity="0.75" ${X.blur(C, 9)}/><ellipse cx="${w[0]}" cy="${w[1] + 3}" rx="30" ry="6" fill="#ffffff" opacity="0.9" ${X.blur(C, 3)}/>`); H.rings(C, [w[0], w[1] + 2], 34, 0.22, 3, { w: 3, col: '#e8f8ff', seed: 4 }); });
  const s = 1.95, R = M.monk(C, { torso: 2, head: 16 }, { at: [712, 760], scale: s, mirror: true, legs: null, lit: { dx: 5, dy: 4, rim: '#ffe8c0' } }, { n: { to: [452, 222], bend: 1, open: true, view: 'back', point: -98, curls: [0.16, 0.12, 0.14, 0.2], spread: 0.16, roll: 0.02 }, f: { to: [900, 1000], bend: 1, grip: 90 } });
  X.halo(C, 0.2, () => R.draw());
  const L = G.limbOf([[459, 268], [487, 322], [516, 376], [535, 424]], [22, 31.5, 37.5, 41]), P = L.P;
  X.inkSeal(C, L.d, P, 0.2, 0.68, [[0.16, 0.0], [0.34, 0.12], [0.43, -0.12], [0.54, 0.06], [0.63, -0.1], [0.8, 0.02]], { seed: 6 });
  const ed = q => q; for (const [q, wd, sd] of [[[P(0.76, 0.02), P(0.86, 0.12), P(0.94, 0.3), [492, 432], [482, 446]], 6, 3], [[P(0.7, -0.08), P(0.82, -0.2), P(0.96, -0.1), [520, 440]], 4, 5]]) X.lightRun(C, ed(q), wd, sd);
  for (const [x, y, k] of [[478, 466, 7], [474, 504, 5.5], [470, 536, 4.4]]) X.lightDrop(C, [x, y], k);
  C.raw('</g>'); return C.svg(); };
