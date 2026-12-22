'use strict';
// Aqua Vitae (al_liquid_courage; urgent batch 2026-12-22). The foot of a stone stair under a lit door. From the floor the alchemist hands a great bottle of bright spirit up, both hands under it -> the duelist, already
// on the stair, turns back and takes hold of it -> in the bright door at the top something stands waiting, its shadow down the treads. Anchor: the bottle at breast height.
// Layers: stair, door, what waits -> duelist -> alchemist -> glow -> bottle -> their hands.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_liquid_courage', { land: [560, 260] }), S = X.stairHall(C);
  C.raw(`<path d="M960,424L1064,424L900,600L640,600Z" fill="#0a0608" opacity="0.55" filter="url(#soft)"/>`); PV.cloak(C, { spine: [[1010, 420], [1012, 350], [1010, 280], [1004, 222], [994, 192]], k: 0.6, face: -1, head: 6, L: [1010, 60], lit: '#ffe8b0', eyes: 'slit', seed: 5, glow: 0.1, near: { el: [950, 320], wr: [936, 390], hand: 'open' }, far: { el: [1066, 316], wr: [1080, 380], hand: 'open' } });
  const m = [548, 312], AM = '#f0a024', o1 = { cls: 'duelist', at: [728, 304], scale: 0.9, mirror: true, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: 16, head: 4, cape: 6 }, o1, { n: [m[0] + 46, m[1] - 60], f: [m[0] + 20, m[1] - 100], feet: { n: [686, 528], f: [800, 500] } }), R = A.fig(C, { torso: 12, head: -14, thigh_n: 8, thigh_f: -12 }, { at: [400, 356], scale: 0.9, hide: ['flask'] }, { n: [m[0] - 28, m[1] + 4], f: [m[0] + 16, m[1] + 12] });
  PV.log('al_liquid_courage', `dn ${R.dn} df ${R.df} ${R.bbox('head').map(Math.round)}`); for (const [x, y] of [[700, 556], [812, 528], [410, 612]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${y > 600 ? 120 : 50}" ry="9" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  K.lit(C, () => D.draw(), { dx: 6, dy: 3, rim: '#ffd890' }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffc870' });
  PV.halo(C, [m[0], m[1] - 80], 250, 0.8, '#ffb030'); R.top(['hand_f']); A2.bigFlask(C, m, 4, 2.0, AM, { shape: 0, level: 1.1 }); PV.halo(C, [m[0], m[1] - 70], 90, 0.35, '#fff0b0'); D.top(['hand_f']); D.top(['hand_n']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
