'use strict';
// Round the Brazier (SB, 2026-12-23). A courtyard under snow at dusk. One iron basket of coals -> nine hands are held out to it from every side, no two alike: plate, duelling glove, quilted sleeve and gauntlet, waxed apron glove, the hunter's bracer, bare fingers with five colours in the veins, the seer's pale hand, script-covered skin, and one wrapped in linen. Four faces bend over it behind, soft in the falling snow.
// Close, from above the rim. Anchor: the bed of coals. Layers: court -> four figures, dimmed -> basket -> their hands (toward us) -> hands from the sides and from below -> flakes.
const K = require('../r2kit'), W = require('../parts_bw'), BM = require('../parts_bm'), Q = require('../parts_or4'), M = require('../parts_ve4'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('round_the_brazier', { land: [560, 400] }), c = H.snowCourt(C), rim = '#ffb060', soft = fn => H.group(C, H.blur(C, 1.3), () => H.dimmed(C, 0.96, () => H.halo(C, 0.2, fn)));
  soft(() => Q.seer(C, { at: [436, 384], scale: 1.06, torso: 8, head: 10, lit: { dx: -4, dy: -5, rim } }, { n: { to: [470, 296], hand: 'none', draw: () => {} }, f: { to: [500, 300], hand: 'none', draw: () => {} } }).draw());
  soft(() => M.monk(C, { torso: 8, head: 24 }, { at: [700, 388], scale: 1.06, mirror: true, legs: null, lit: { dx: 4, dy: -5, rim } }, { n: { to: [662, 292], grip: 30, bend: 1 }, f: null }).draw());
  soft(() => W.him(C, { torso: 10, head: 14 }, { at: [190, 424], scale: 1.12, lit: { dx: -4, dy: -5, rim } }, { n: { to: [316, 306], grip: 120, len: 1.2 } }).draw());
  soft(() => BM.man(C, { at: [944, 408], scale: 1.1, mirror: true, noBill: true, pose: { torso: 10, head: 12 }, n: [806, 310], lit: rim, dx: 5, dy: -5 }).put());
  const m = [560, 428], R = 262; H.coalFire(C, m, R, { h: 150, flames: [[0, -0.22, 150, 112]] });
  const S = (from, w0, w1, col, kind) => ({ from, w0, w1, col, kind });
  // from behind, toward us: each arm grows out of its own shoulder
  const B = (from, w0, w1, col, kind, fade = 0.5) => ({ from, w0, w1, col, kind, fade });
  H.warmHand(C, [466, 290], 58, 0.64, { kind: 'bare', col: '#d8c0b0', short: 0.9, flip: -1, sleeve: B([404, 216], 92, 76, '#4a3642', 'cloth', 0.6) });
  H.warmHand(C, [658, 290], 122, 0.64, { kind: 'ink', col: '#84624c', dark: '#2a160e', short: 0.9, flip: 1, sleeve: B([716, 210], 92, 76, '#a08a68', 'cloth', 0.6) });
  H.warmHand(C, [326, 316], 32, 0.7, { kind: 'plate', col: '#8a8e92', dark: '#16181c', flip: -1, cuff: { w: 104 } });
  H.warmHand(C, [798, 316], 148, 0.68, { kind: 'glove', col: '#5a4030', dark: '#160c06', lite: '#f0b878', flip: 1, cuff: { w: 98 } });
  // from the two sides
  H.warmHand(C, [226, 446], -3, 0.84, { kind: 'glove', col: '#2e2828', dark: '#0c0808', lite: '#d8a078', flip: 1, cuff: { w: 90 }, sleeve: S([-60, 480], 90, 68, '#3c3230') });
  H.warmHand(C, [896, 446], 183, 0.84, { kind: 'wrap', col: '#a8785a', flip: -1, sleeve: S([1190, 480], 100, 78, '#3c4a38') });
  // ours, from below
  H.warmHand(C, [336, 598], -43, 0.92, { kind: 'glove', col: '#6e5434', dark: '#1c1008', lite: '#ffd090', flip: 1, cuff: { w: 104 }, sleeve: S([150, 770], 104, 86, '#8c8064') });
  H.warmHand(C, [788, 598], 223, 0.92, { kind: 'glove', col: '#473428', dark: '#120a06', lite: '#e8a868', flip: -1, cuff: { w: 84, col: '#6a4a30' }, sleeve: S([980, 770], 96, 80, '#4c4038') });
  H.warmHand(C, [562, 640], -90, 0.94, { kind: 'vein', col: '#c4a184', flip: 1, cols: ['#e8772a', '#8a5cc4', '#e4c42c', '#6fae36', '#4a96c8'], sleeve: S([566, 760], 110, 96, '#6c6455') });
  c.flakes(80);
  return C.svg(); };
