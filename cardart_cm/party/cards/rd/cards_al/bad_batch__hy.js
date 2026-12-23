'use strict';
// Bad Batch (repair 2026-12-21). A cellar lined with demijohns. The Alchemist's own big stoneware jar bursts between his hands: shoulder and side blown out, the green muck
// inside leaping up over his arms and beard -> he jerks his face away too late. Anchor: the jar between his fists.
// Layers: cellar -> him -> muck behind the jar -> jar, broken -> pieces flying -> muck in front, on his arms and beard -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), OF = require('../parts_orf'), M4 = require('../parts_al4'), AZ = require('../parts_alz'), Y = require('../parts_aly'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bad_batch', { land: [620, 300] }), b = { body: '#5e6c26', lite: '#ccd48a', deep: '#1c2008' }, J = [650, 584], c = [640, 366]; O.demijohns(C, { L: [650, 250] });
  const R = M4.man(C, { torso: -6, head: -26 }, { at: [352, 566], scale: 1.6, hide: ['flask', 'apron', 'hose'], fore: [1, 1.25], lit: { dx: -5, dy: 4, rim: '#e8e4a0' } }, { n: { to: [520, 492], hand: 'clasp', span: 1.4, turn: -8 }, f: { to: [522, 318], hand: 'clasp', span: 1.3, front: true } }); R.put();
  PV.halo(C, [650, 250], 260, 0.5, '#d8e470');
  OF.swapRaw(C, () => O.stoneJar(C, J, 1.2, () => O.muckBurst(C, [672, 262], b, [[[-120, 20], [-196, -70], 12, 5]])), z => /stroke="#1c1006" stroke-width="7"|stroke="#b8cc3c"|stroke="#ffeec4" stroke-width="2"/.test(z), () => {}); { const Q = (x, y) => [J[0] + x * 1.2, J[1] + y * 1.2]; AZ.crackLine(C, Q(-30, -192), Q(-78, -34), 6.4, { seed: 6, forks: 3 }); AZ.crackLine(C, Q(10, -126), Q(2, -14), 5.4, { seed: 9 }); AZ.crackLine(C, Q(64, -94), Q(66, -24), 4.8, { seed: 15, forks: 1 }); } Y.sherds(C, [[850, 176, 24, 58, 0], [958, 312, 64, 46, 1], [660, 66, -24, 44, 2], [984, 142, -30, 32, 4], [874, 468, 20, 40, 3]]);
  A.gobs(C, [[446, 176, 15, 3.5, 1.5], [580, 150, 13, 4.2, 1.6], [566, 92, 7, 4.3, 1.5], [752, 118, 15, 5.4, 1.5], [738, 60, 7, 5.2, 1.4], [806, 268, 13, 0, 1.7], [900, 236, 9, 6, 1.7], [868, 362, 8, 0.5, 1.5], [520, 214, 8, 3.6, 1.6], [930, 86, 6, 5.6, 1.5], [474, 110, 6, 3.7, 1.6]], { body: b.body, lite: b.lite, deep: b.deep, seed: 5 });
  { const Q = (x, y) => [J[0] + x * 1.2, J[1] + y * 1.2]; AZ.muckRuns(C, [[-50, -212], [-30, -194], [-34, -156], [8, -128], [28, -140], [62, -96], [104, -112], [126, -86]].map(q => Q(...q)), [[...Q(-34, -168), 128, 13], [...Q(18, -132), 176, 17], [...Q(88, -104), 98, 12]], { col: b.body, dark: b.deep, lite: b.lite }); C.raw(`<ellipse cx="617" cy="350" rx="15" ry="24" fill="${b.body}"/>`); }
  const h = R.J('head'), mo = [h[0] + 52, h[1] - 58]; void h; 
  R.put({ arms: true }); const e = R.n.E, w = R.n.W, ef = R.f.E, wf = R.f.W, l2 = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; O.muckOn(C, [[l2(e, w, 0.5)[0], l2(e, w, 0.5)[1] - 10, 34, 18], [l2(e, w, 0.86)[0], l2(e, w, 0.86)[1] - 8, 26, 15]], b, 7); O.muckOn(C, [[l2(ef, wf, 0.62)[0], l2(ef, wf, 0.62)[1] - 6, 30, 18]], b, 5); O.muckOn(C, [[286, 52, 30, 14]], b, 3); O.muckOn(C, [[304, 116, 11, 9]], b, 8); O.muckOn(C, [[404, 212, 34, 17], [366, 238, 15, 10]], b, 11);
  return C.svg();
};
