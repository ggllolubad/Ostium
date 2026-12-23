'use strict';
// Silence. In a churchyard deep in snow he lays a finger to his lips; round the shouting foe's hood stands a ball of still dark water, and its whole shout goes up in it as one bubble.
// Anchor: his finger on his lips and the ball. Layers: churchyard -> foe (sword arm behind) -> ball, bubble -> him, near arm, finger.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_keep_her_quiet', { land: [820, 200] }), lit = '#e4ecff'; D.snowYard(C, {});
  const F = B.foe(C, [850, 830], 720, -1, { bend: [10, 6, 0, -14, -30], dy: [0, 0, 0, 0, 0], head: 4, L: [610, 90], lit, eyes: 'wide', seed: 4 });
  F.arm(F.sh(1), [742, 470], [716, 560], 'fist'); V.dagger(C, F, F.sh(-1), [1010, 430], [1030, 300], -78, 250, 1.1);
  const R = M.monk(C, { torso: 3, head: 4 }, { at: [262, 500], scale: 1.18, lit: { rim: lit } }, { n: { to: [345, 280], open: true, view: 'back', point: -76, fold: [1, 2, 3], curls: [0.02, 1, 1, 1], thumb: [0.3, 0.3], hand: 114, bend: 1, drop: 46 }, f: { to: [482, 440], flat: true, point: -14, flip: false, cup: 0.5, bend: 1, drop: 26 } });
  PV.halo(C, [280, 300], 300, 0.3, '#dfe8fa'); V.bright(C, 1.16, () => R.draw(), [0.98, 1, 1.05]);
  // the finger itself, one clean piece from its knuckle past the lips to beside the nose's tip
  { const q = [[324.5, 257], [326, 240], [327.5, 222], [330.5, 205], [334, 198], [339.5, 197], [343, 202], [343, 211], [341, 227], [339, 243], [339, 257]], id = 'hf' + C.id_(), d = D.S(q, false, 0.7); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="325" y1="0" x2="343" y2="3"><stop offset="0" stop-color="#7e604c"/><stop offset="0.45" stop-color="#a98872"/><stop offset="1" stop-color="#c4a48c"/></linearGradient>`); D.P(C, d, `url(#${id})`); D.L(C, q.slice(0, 6), 2.6, '#120c0a'); D.L(C, q.slice(5), 2.2, '#120c0a'); for (const [x, y] of [[335.5, 220], [333, 240]]) D.L(C, [[x - 5, y], [x, y + 1.4], [x + 5, y]], 1.2, '#4a3028', 0.7); D.L(C, [[340, 201], [341.4, 205], [340.6, 210]], 1.2, '#4a3028', 0.7); }
  require('../parts_el9').flux(C, 'water', [[490, 424], [524, 416], [568, 400], [612, 366], [640, 318], [668, 270], [694, 238]], 19, { prof: t => 0.24 + 0.5 * t + 0.2 * Math.sin(t * 15 + 1) * (0.4 + t * 0.6),  end: 0.97, drops: 16, seed: 6 });
  D.waterBall(C, [808, 180], 148, { beads: [[692, 338, 8], [708, 376, 5]] }); D.shout(C, [[742, 236, 4], [732, 224, 6], [738, 206, 8], [724, 186, 11], [732, 156, 15], [742, 108, 25]]);
  D.flakes(C, 70); return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
