'use strict';
// Round the Brazier (SB, 2026-12-23). A courtyard under snow at dusk. One iron basket of coals -> the whole company holds its hands out to it: four stand behind it and stretch their own arms over the coals, five more hands reach in from the sides and from below: duelling glove, waxed apron glove, the hunter's bracer, bare fingers with five colours in the veins, one wrapped in linen.
// Close, from above the rim. Anchor: the bed of coals. Layers: court -> four figures, their arms over the fire -> basket -> hands from the sides and from below -> flakes.
const K = require('../r2kit'), W = require('../parts_bw'), BM = require('../parts_bm'), Q = require('../parts_or4'), M = require('../parts_ve4'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('round_the_brazier', { land: [560, 400] }), c = H.snowCourt(C), m = [560, 428], R = 262, rim = '#ffb060', soft = fn => H.group(C, H.blur(C, 0.7), () => H.dimmed(C, 0.96, () => H.halo(C, 0.2, fn)));
  require('../parts_pv').halo(C, [560, 402], 458, 0.9, '#ff8c38');
  soft(() => Q.seer(C, { at: [436, 384], scale: 1.06, torso: 8, head: 10, lit: { dx: -4, dy: -5, rim } }, { n: { to: [520, 300], hand: 'open' }, f: { to: [538, 262], hand: 'open' } }).draw());
  soft(() => M.monk(C, { torso: 8, head: 24 }, { at: [700, 388], scale: 1.06, mirror: true, legs: null, lit: { dx: 4, dy: -5, rim } }, { n: { to: [612, 306], open: true, view: 'back', point: 172, bend: 1, spread: 0.3 }, f: { to: [596, 262], open: true, view: 'back', point: 186, bend: 1, spread: 0.3 } }).draw());
  soft(() => W.him(C, { torso: 10, head: 14 }, { at: [190, 424], scale: 1.12, lit: { dx: -4, dy: -5, rim } }, { n: { to: [392, 306], open: true, spread: 0.5, curl: 0.12, len: 1.45, bend: 1 }, f: { to: [408, 256], open: true, spread: 0.5, curl: 0.12, len: 1.45, bend: 1 } }).draw());
  soft(() => BM.man(C, { at: [944, 408], scale: 1.1, mirror: true, noBill: true, pose: { torso: 10, head: 12 }, n: [748, 312], f: [736, 262], open: { n: 176, f: 186 }, lit: rim, dx: 5, dy: -5 }).put());
  // the glow lies behind them all, so that their hands stay solid over the fire
  H.mute(() => H.coalFire(C, m, R, { h: 150, flames: [] }));
  { const A2 = require('../parts_al2'), T = [[-128, -52, -70, 46, 20], [-88, -60, -98, 58, 24], [-40, -66, -78, 50, 26], [6, -66, -100, 72, 28], [52, -64, -80, 48, 25], [98, -58, -104, 56, 22], [136, -50, -84, 36, 17]]; A2.tornFire(C, [require('../parts_al').ribD([[m[0] - 150, m[1] - 38], [m[0] - 60, m[1] - 52], [m[0] + 40, m[1] - 52], [m[0] + 152, m[1] - 38]], [4, 15, 17, 4], 40, 0.3, 4), ...T.map(([x, y, d, l, w], i) => A2.tongue([m[0] + x, m[1] + y + 14], d, l, w, i % 2 ? 24 : -24, i + 2))], [], { seed: 6, warp: 34, r: [5, 12, 20], eat: 0.7, glow: 0.6 }); }
  const S = (from, w0, w1, col, kind) => ({ from, w0, w1, col, kind });
  // from the two sides
  H.warmHand(C, [226, 446], -3, 0.84, { kind: 'glove', col: '#2e2828', dark: '#0c0808', lite: '#d8a078', flip: 1, cuff: { w: 90 }, sleeve: S([-60, 480], 90, 68, '#3c3230') });
  H.warmHand(C, [896, 446], 183, 0.84, { kind: 'wrap', col: '#a8785a', flip: -1, sleeve: S([1190, 480], 100, 78, '#3c4a38') });
  // ours, from below
  H.warmHand(C, [336, 598], -43, 0.92, { kind: 'glove', col: '#6e5434', dark: '#1c1008', lite: '#ffd090', flip: 1, cuff: { w: 104 }, sleeve: S([150, 770], 104, 86, '#8c8064') });
  H.warmHand(C, [788, 598], 223, 0.92, { kind: 'glove', col: '#473428', dark: '#120a06', lite: '#e8a868', flip: -1, cuff: { w: 84, col: '#6a4a30' }, sleeve: S([980, 770], 96, 80, '#4c4038') });
  H.warmHand(C, [562, 640], -90, 0.94, { kind: 'vein', col: '#c4a184', flip: 1, cols: ['#e8772a', '#8a5cc4', '#e4c42c', '#6fae36', '#4a96c8'], sleeve: S([566, 760], 110, 96, '#6c6455') });
  c.flakes(80);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
