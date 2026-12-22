'use strict';
// The Arbalest (pv-b2, 2026-12-22). The top room of a tower, cold light from two arrow loops. On its stand, almost as long as the room, a great steel arbalest with its windlass at the butt -> he has taken hold of the canvas with both fists and whipped it off, and it is still in the air over his shoulder -> dust, and the steel bow whole in the light.
// Anchor: the steel bow. Layers: room -> stand -> him -> cloth, fists -> arbalest.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_the_arbalest', { land: [330, 330] }), lit = '#e4f0ff'; Z.towerArmoury(C);
  const s = 1.7, B = { butt: [728, 408], dir: [-1, 0.0] }, bw = PV.bow3(C, B, { s, cant: 52, state: 'empty', span: 1.28, stock: '#7a5236', steel: '#b4c0cc' }), P = bw.P;
  const R = Z.him(C, { torso: -8, head: 10 }, { at: [972, 372], scale: 0.86, mirror: true }, { f: [838, 176], n: [880, 246], feet: { n: [1050, 590], f: [910, 596] } }, { lit, dx: -5 });
  PV.halo(C, [970, 300], 260, 0.55, '#c0ccdc'); C.raw('<ellipse cx="980" cy="608" rx="120" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  Z.bowStand(C, P(1.9, -14, 0), 596, 180); R.put(); PV.log('ar', JSON.stringify([P(3.42), P(1.9, -14, 0)]));
  bw.back(); PV.windlassOn(C, bw, { s, turn: 150 }); bw.front();
  // the canvas, off and still flying: from his fists up and back over him, its hem just clear of the butt
  Z.flungCloth(C, [[826, 170], [770, 150], [716, 96], [690, 34], [742, -10], [860, -30], [1010, -20], [1100, 20], [1140, 86], [1090, 50], [1030, 44], [976, 24], [920, 56], [890, 150], [900, 236], [880, 262], [848, 226], [842, 196]], [[[836, 178], [800, 110], [772, 20]], [[850, 190], [858, 96], [880, -10]], [[866, 220], [920, 90], [1000, 10]], [[876, 240], [910, 130], [960, 70]]]);
  R.over(['hand_f']); R.over(['hand_n']);
  const r = PV.rng11(5); for (let i = 0; i < 26; i++) { const x = 560 + r() * 330, y = 150 + r() * 200, q = 8 + r() * 26; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}" fill="#d8dce0" opacity="${f(0.05 + r() * 0.1)}" filter="url(#soft)"/>`); }
  return C.svg();
};
