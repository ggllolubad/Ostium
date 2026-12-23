'use strict';
// The Arbalest (pv-b2, 2026-12-22; bow whole in the frame, hands and windlass redrawn the same night). The top room of a tower, cold light from two arrow loops. On its stand, almost as long as the room, a great steel arbalest with its windlass at the butt -> he has taken hold of the canvas with both fists and whipped it off, and it is still in the air over his shoulder -> dust, and the steel bow whole in the light.
// Anchor: the steel bow. Layers: room -> stand -> arbalest -> him -> cloth, fists.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), G = require('../parts_pv4'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_the_arbalest', { land: [330, 330] }), lit = '#e4f0ff'; Z.towerArmoury(C);
  const bw = G.bow(C, { butt: [716, 372], dir: [-1, 0.0] }, { s: 1.56, cant: 50, draw: 0.9, span: 1.2, stock: '#7a5236', steel: '#b4c0cc' }), P = bw.P, W = G.windlass(C, bw, { turn: 285, k: 1.05, arm: 0.6 });
  const s = 0.86, o = { at: [980, 372], scale: s, mirror: true, lit: { dx: -5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: -8, head: 10 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [1054, 584], f: [918, 590] } });
  PV.halo(C, [980, 300], 260, 0.45, '#c0ccdc'); C.raw('<ellipse cx="984" cy="604" rx="120" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  Z.bowStand(C, P(1.9, -14, 0), 596, 180);
  C.raw('<g filter="url(#fig)">'); W.far(); bw.back(); W.cords(); W.body(); bw.front(); W.near(); C.raw('</g>');
  // the canvas, off and still flying: from his fists up and back over him, its hem just clear of the butt
  const cloth = () => Z.flungCloth(C, [[828, 176], [778, 150], [724, 96], [698, 34], [750, -10], [860, -30], [1010, -20], [1100, 20], [1140, 86], [1090, 50], [1030, 44], [976, 24], [920, 56], [890, 150], [902, 240], [884, 268], [854, 236], [844, 200]], [[[838, 184], [806, 110], [780, 20]], [[852, 194], [862, 96], [886, -10]], [[868, 224], [922, 90], [1004, 10]], [[880, 244], [914, 130], [964, 70]]]);
  G.man(C, F.pose, o, { f: { to: [838, 182], hand: 'fist', grip: -60 }, n: { to: [884, 254], hand: 'fist', grip: -70 }, top: H => { H.card(cloth); H.back('f'); H.hand('f'); H.fore('n'); H.back('n'); H.hand('n'); } }).put();
  const r = PV.rng11(5); for (let i = 0; i < 26; i++) { const x = 560 + r() * 280, y = 130 + r() * 170, q = 8 + r() * 26; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}" fill="#d8dce0" opacity="${f(0.05 + r() * 0.1)}" filter="url(#soft)"/>`); }
  return C.svg();
};
