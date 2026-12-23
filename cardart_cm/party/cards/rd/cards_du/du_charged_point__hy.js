'use strict';
// Charged Point (helper G, 2026-12-22). Night over a copper roof, a storm hanging. The point of his blade stops a hand short of the foe -> a blue-white bead burns on it -> fine threads have already found the rivets of the breastplate.
// Anchor: the bead on the point. Layers: sky, roof -> foe, plate -> him -> blade -> threads, bead -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), A = require('../parts_al'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_charged_point', { land: [610, 340] }), L = [610, 330], lit = '#b8ccff'; T.copperRoofs(C);
  const M = Y.foe(C, [[980, 1080], [974, 860], [960, 640], [930, 430], [896, 270]], 1.72, -1, { L, lit, eyes: 'wide', seed: 5, head: 10, rimW: 5.5, glow: 0.16 });
  const B = T.breastplate7(C, M);
  const tip = [628, 372], g = [352, 520], a = U.ang(g, tip), len = Math.hypot(tip[0] - g[0], tip[1] - g[1]);
  const o = { at: [150, 772], scale: 1.9, rot: 2, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 8, head: 6, cape: 6, sash: 0 }, o, { n: g, f: [-60, 760] }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#c4d4ff' }); T.nearRim(C, R);
  U.rapier(C, g, a, len, { k: 2.3 }); R.top(['hand_n']);
  // the charge: fine threads from the point to each rivet, each its own way; the bead over them
  PV.halo(C, tip, 190, 0.85, '#7c90ff'); B.rivets.forEach((p, i) => { const m = [(tip[0] + p[0]) / 2, (tip[1] + p[1]) / 2 + [-24, -12, 6, 14, 22][i]]; H.strike(C, [tip, m, p], [5, 7, 6, 5, 4.5][i], { seed: 3 + i * 5, amp: 0.2, end: 0.4, seg: 15, side: i % 2 ? [[0.5, i < 2 ? -40 : 60, 30]] : [] }); PV.halo(C, p, 34, 0.8, '#dce4ff'); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="6" fill="#fff"/>`); });
  H.crackle(C, B.rivets[2], [[4, 4, 30, 74], [2, -6, -24, 60]], 4.5, 6);
  PV.halo(C, tip, 74, 1, '#c4d0ff'); C.raw(`<circle cx="${tip[0]}" cy="${tip[1]}" r="21" fill="#a8b8ff" opacity="0.7"/><circle cx="${tip[0]}" cy="${tip[1]}" r="15" fill="#fff"/>`); H.crackle(C, tip, [[-6, -8, -118, 46], [-4, 8, 126, 40], [-16, 2, a + 180, 80]], 4, 11);
  return C.svg();
};
