'use strict';
// Aqua Vitae (al_liquid_courage; urgent batch 2026-12-22). The foot of a stone stair under a lit door. From the floor the alchemist hands a great bottle of bright spirit up, both hands under it -> the duelist, already
// on the stair, turns back and takes hold of it -> in the bright door at the top something stands waiting, its shadow down the treads. Anchor: the bottle at breast height.
// Layers: stair, door, what waits -> duelist -> alchemist -> glow -> bottle -> their hands.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), X = require('../parts_x1'), M4 = require('../parts_al4'), AZ = require('../parts_alz'), YY = require('../parts_aly'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_liquid_courage', { land: [560, 260] }), S = X.stairHall(C);
  C.raw(`<path d="M960,424L1064,424L900,600L640,600Z" fill="#0a0608" opacity="0.55" filter="url(#soft)"/>`); { const FL = { k: 0.6, face: -1, head: 6, L: [1010, 60], lit: '#ffe8b0', eyes: 'slit', seed: 5, glow: 0.1 }; PV.cloak(C, { ...FL, spine: [[996, 436], [998, 356], [996, 280], [990, 222], [980, 192]], near: { el: [930, 300], wr: [916, 226], hand: 'open' } }); // his far arm the same way: out from the shoulder, bent at the elbow, hand up
    PV.sleeve(C, [1022, 272], [1066, 322], [1074, 238], 0.6, { col: '#0e0a08', rim: '#c8a87c', op: 0.85, hand: 'open', flip: true, drop: 18 }); }
  const m = [548, 312], AM = '#f0a024', o1 = { cls: 'duelist', at: [728, 304], scale: 0.9, mirror: true, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: 16, head: 4, cape: 6 }, o1, { n: [m[0] + 52, m[1] - 54], f: [m[0] + 42, m[1] - 138], feet: { n: [686, 528], f: [800, 500] } }), R = M4.man(C, { torso: 12, head: -14, thigh_n: 8, thigh_f: -12 }, { at: [400, 356], scale: 0.9, hide: ['flask'], fore: [1, 1.3], lit: { dx: 5, dy: 3, rim: '#ffc870' } }, { n: { to: [m[0] - 40, m[1] - 34], hand: 'under', turn: 8 }, f: { to: [m[0] - 6, m[1] + 8], hand: 'under', turn: 0 } });
  PV.log('al_liquid_courage', `ok`); for (const [x, y] of [[700, 556], [812, 528], [410, 612]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${y > 600 ? 120 : 50}" ry="9" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  PV.halo(C, [m[0], m[1] - 80], 250, 0.8, '#ffb030'); K.lit(C, () => D.draw(), { dx: 6, dy: 3, rim: '#ffd890' }); R.put();
  PV.halo(C, [m[0], m[1] - 80], 150, 0.3, '#ffb030'); A2.bigFlask(C, m, 4, 2.0, AM, { shape: 0, level: 1.1 }); PV.halo(C, [m[0], m[1] - 70], 90, 0.35, '#fff0b0'); { // his far hand round the neck from behind: fingertips over its left side, the thumb over its right; the near one laid right across the belly
    const nk = [m[0] + 8, m[1] - 152], th = (q, a, b) => AZ.thumb(C, q, a, b, { dx: 1, dy: 1 }); for (let i = 0; i < 4; i++) th([[nk[0] - 27, nk[1] + i * 11.5 - 6], [nk[0] - 21, nk[1] + i * 11.5 - 4], [nk[0] - 9, nk[1] + i * 11.5 - 1]], 12, 10); th([[nk[0] + 30, nk[1] + 22], [nk[0] + 20, nk[1] + 8], [nk[0] + 6, nk[1] + 2]], 14, 11); YY.gloveClasp(C, [m[0] + 44, m[1] - 52], 176, 0.86, { span: 2.1, flip: true }); } R.put({ arms: true });
  return C.svg();
};
