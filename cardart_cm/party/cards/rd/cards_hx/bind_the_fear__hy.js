'use strict';
// Bind the Fear, "Horseshoe" (repair 2026-12-21). A stable at dusk; the plain board wall behind is full of lantern light. The hedge-witch holds up a huge worn horseshoe,
// points up, one hand round its branch, one round its bend -> the company's fear, a ragged shade with a hood like the foe's own, is dragged backward through the shoe -> and into the foe's
// breast beyond. Anchor: the shoe's opening. Layers: stable -> shade up to the shoe -> shoe -> her -> shade beyond the shoe -> foe's breast -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bind_the_fear', { land: [600, 220] }), L = [720, 60], lit = '#ffc888'; X.stable(C, { L }); PV.halo(C, [700, 270], 330, 0.7, '#ffcf8c');
  const F = { spine: [[1010, 640], [1008, 530], [990, 430], [1002, 350], [1040, 280]], k: 1.12, face: -1, head: -16, L, lit, eyes: 'wide', seed: 6, glow: 0.24, far: { el: [1090, 440], wr: [1100, 330], hand: 'open' } }; const M = PV.cloak(C, F);
  const S = { spine: [[964, 430], [824, 366], [706, 296], [540, 184], [356, 112]], w: [14, 22, 32, 58, 42], k: 0.86, face: -1, head: 12, L: [300, -300], lit: '#b4a4e4', col0: '#140d20', eyes: 'wide', seed: 9, glow: 0.4, hem: true, shadow: false, wind: 0.2, folds: 6, near: { sh: [390, 146], el: [300, 214], wr: [200, 222], hand: 'open' }, far: { sh: [372, 96], el: [284, 40], wr: [190, 48], hand: 'open', flip: true } };
  const c = [700, 312], part = (id, x0, x1) => { C.def(`<clipPath id="${id}"><rect x="${x0}" y="-50" width="${x1 - x0}" height="720"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); PV.cloak(C, S); C.raw('</g>'); };
  PV.halo(C, [330, 130], 220, 0.3, '#8a78c0'); part('sha', -50, c[0] + 10);
  // she stands outside the shoe's left branch: the far hand grips that branch high up, the near hand the bend from below; palms behind the iron, fingers over its face
  const HR = require('../parts_hxr'), J = require('../parts_hx4'), Z = require('../parts_hxz'), pf = [560, 252], pn = [600, 410], df = 4, dn = -36;
  const wf = [pf[0] - 27, pf[1] + 16], wn = [pn[0] - 34, pn[1] + 27], s = 1.08, o = { at: [326, 510], scale: s, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }; const R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 16, head: -10 }, o, { n: wn, f: wf, feet: { n: [250, 590], f: [420, 590] } }, {}); J.litClean(C, R, { dx: -5, dy: 4, rim: '#ffd9a0' }); if (process.env.HXDBG) console.log('n', R.J('hand_n'), 'f', R.J('hand_f'), 'ef', R.J('forearm_f'), 'sf', R.J('upperarm_f'));
  J.plain(C, () => { HR.gripBack(C, R.J('hand_f'), pf, df, 0.62); HR.gripBack(C, R.J('hand_n'), pn, dn, 0.68); });
  const Hs = X.horseshoe(C, c, 156, { lit: '#fff4d8', sq: 0.9, a: -88, bright: 1, seed: 5 }); void Hs;
  part('shb', c[0] + 9, 1200);
  // its tail goes in under a torn lip of the foe's robe
  { const lip = [[946, 346], [932, 360], [929, 378], [919, 386], [926, 406], [920, 430], [931, 440], [930, 456], [946, 472]], d = smooth(lip, false, 0.95); C.raw(`<path d="${d}L1000,470L1000,350Z" fill="${M.col || '#0c0807'}"/><path d="${d}" fill="none" stroke="#000" stroke-width="7" opacity="0.8" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${lit}" stroke-width="2.8" opacity="0.8" stroke-linejoin="round" stroke-linecap="round"/>`); }
  PV.sleeve(C, [1030, 396], [1066, 510], [976, 512], 1.04, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2, flip: true });
  HR.fingersOver(C, pf, df, 0.62, { len: [38, 46, 45, 36], back: 16 }); HR.fingersOver(C, pn, dn, 0.68, { len: [38, 46, 45, 36], back: 16 });
  HR.wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 13.5 * s, { n: 3 }); HR.wraps(C, R.J('hand_n'), U.ang(R.J('forearm_n'), R.J('hand_n')), 13.5 * s, { n: 3 });
  return C.svg();
};
