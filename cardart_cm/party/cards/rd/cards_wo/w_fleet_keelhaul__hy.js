'use strict';
// Keelhaul (WC, 2026-12-23). The sea among the ice, cut open. The Oracle leans over the rail of a moving ship and draws her hand down and back over the water -> the current she calls takes a foe under -> it is ground along the barnacled keel on its back, head first, in a trail of its own air; its axe goes down into the dark.
// Nobody is tied: water alone does it. Anchor: the foe's back against the keel. Layers: sky, sea, hull -> her behind the rail -> keel -> current, bubbles -> foe -> scrapings.
const K = require('../r2kit'), PV = require('../parts_pv'), Q = require('../parts_or4'), A5 = require('../parts_al5'), V = require('../parts_pv5'), H = require('../parts_wo2'), A = require('../parts_al'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_fleet_keelhaul', { land: [560, 470], course: 'water' }), y = 252, lit = '#a8e4fa';
  I.underSea(C, y, { ice: [[1016, 1160, 46]], ship: false });
  const R = Q.seer(C, { at: [556, 196], scale: 0.8, torso: 48, head: -4, lit: { dx: 5, dy: 4, rim: '#e8faff' } }, { n: { to: [758, 214], hand: 'flat', a: 18 }, f: { to: [812, 202], hand: 'flat', a: 14, front: 1 } }); R.draw();
  I.hullBelow(C, { y, yr: 152, yk: 396, noPort: [640, 846] });
  // over the rail: only what hangs outside it, both her arms, the body above it stays as drawn
  { C.def('<filter id="wck" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="m"/><feFlood flood-color="#0c0709"/><feComposite in2="m" operator="in" result="k"/><feMerge><feMergeNode in="k"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'); const raw = C.raw, buf = []; C.raw = t => { buf.push(t); return C; }; R.wrap(() => { R.arm('f'); R.hand('f'); R.arm('n'); R.hand('n'); }); C.raw = raw; G.clip(C, 'M560,126H900V300H560Z', () => C.raw(buf.join('').replace(/url\(#fig[^)]*\)/g, 'url(#wck)'))); }
  // the water she has set moving: down the ship's side and back under the keel
  const run = (q, w, op, sd) => { C.raw(I.P0(A.ribD(q, [0.5, w, w * 0.7, w, 0.4], 50, 0.35, sd), '#b4e8fc', `stroke="#1c6484" stroke-width="1.6" opacity="${op}"`)); };
  run([[764, 252], [838, 300], [852, 372], [800, 436], [690, 452]], 30, 0.3, 3);
  for (const [i, w, op] of [[-20, 3, 0.8], [-9, 5, 0.9], [4, 3, 0.7], [15, 5.5, 0.9], [26, 3, 0.8]]) run([[764 + i * 1.6, 254], [832 + i, 300 - i * 0.6], [848 + i * 1.1, 372], [796 + i * 0.8, 432 + i * 0.9], [690 + Math.abs(i) * 3, 448 + i * 0.7]], w, op, 3 + i);
  A.foamEdge(C, [[860, 254], [940, 250], [1000, 240], [1034, 256]], [2, 8, 16, 5], { seed: 8, sd: -1, spread: 34, n: 80 }); G.line(C, [[-10, 253], [300, 254], [640, 252]], 4, '#d8f4ff', 0.75);
  A.foamEdge(C, [[700, 256], [760, 250], [820, 258], [880, 252]], [3, 9, 10, 3], { seed: 5, sd: -1, spread: 22, n: 50 });
  I.bubbles(C, [[380, 470], [250, 450], [100, 470], [-30, 440]], 56, 120, { seed: 6, z: 13 });
  // the foe, on its back under the keel, head first
  C.raw('<g transform="rotate(94 560 478)">'); const o = { col: '#0a0908', rim: lit }; void o;
  const F = { k: 0.66, face: 1, bend: [10, -16, -20, -4, 14], head: 14, L: [380, 480], lit, glow: 0.2, eyes: 'wide', shadow: false, seed: 5 };
  A5.foeTall(C, [560, 688], 384, { ...F, armF: [[500, 380], [486, 296], { hand: 'open' }], armN: [[646, 452], [650, 538], { hand: 'open' }] });
  C.raw('</g>');
  I.bubbles(C, [[770, 500], [800, 470], [770, 440], [700, 424]], 22, 40, { seed: 9, z: 11 }); I.bubbles(C, [[560, 440], [470, 430], [380, 436]], 18, 44, { seed: 12, z: 10 });
  V.axe(C, [980, 560], [902, 500], 13, 46, 1); I.bubbles(C, [[912, 480], [920, 430], [908, 380]], 10, 14, { seed: 3, z: 7 });
  return C.svg(); };
