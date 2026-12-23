'use strict';
// Abacus (el-p1, 2026-12-22). A customs hall. A counting frame as high as a man, a rod of beads for each course. With the flat of his hand he slams a whole row across
// -> every bead that cracks against the end post sends its course on into the foe standing beyond it.
// Layers: hall -> foe, what has hit it -> rods -> beads -> frame -> leaps from the post -> him -> near hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_count_the_colours', { land: [900, 330], course }), cl = M.CC[course][3], c = E5.customsHouse(C), r = PV.rng11(6), x0 = 392, x1 = 770, B = E5.abacus(C, x0, x1, 62, 560), CO = M.COURSES.filter(x => x !== course); CO.splice(3, 0, course); const me = 3;
  const p = [962, 636], k = 1.1, F = E.stand(C, p, k, { bend: [10, 0, -4, 20, 46], face: -1, head: 22, L: [x1, B.rod(me)], lit: cl, eyes: 'wide', seed: 7, glow: 0.32, near: { el: [-60, -170], wr: [-104, -112], hand: 'open', sh: [4, -254] }, far: { el: [110, -230], wr: [136, -318], hand: 'open', sh: [60, -254] } }), y = i => B.rod(i);
  M.take(C, course, F, { c: F.at(14, 0.2), r: 74 }, { seed: 6 });
  // three rows have gone home already; each of them has its own mark on the foe
  const HT = [[0, F.at(21, -0.25)], [me, F.at(18, 0.7)], [4, F.at(8, 0.6)]]; for (const [i, q] of HT) { const cs = CO[i]; if (i !== me) M.hit(C, cs, q, 30, { dir: [1, 0], avoid: F.eyesAt.map(e => [...e, 34]), seed: i + 4 }); } M.hit(C, course, HT[1][1], 62, { dir: [1, 0], avoid: F.eyesAt.map(e => [...e, 38]), seed: 9 }); E.eyes(C, F, k);
  B.back(); const gone = [3, 0, 1, 7, 4, 0], N = 7; for (let i = 0; i < 6; i++) { const cs = CO[i], g = gone[i]; if (i === me) continue; for (let j = 0; j < N - g; j++) B.bead(i, x0 + 40 + j * 35, cs, { lit: 0.3 }); for (let j = 0; j < g; j++) B.bead(i, x1 - 38 - j * 35, cs, { lit: j === 0 ? 0.7 : 0.3 }); }
  // the row he sends: strung out, the first already at the post, light dragged behind them
  { const xs = [x1 - 38, x1 - 73, x1 - 110, x1 - 150, x1 - 192, x1 - 230, x1 - 266]; C.raw(`<path d="M${xs[6] - 60},${y(me) - 17}L${xs[0]},${y(me) - 24}V${y(me) + 24}L${xs[6] - 60},${y(me) + 17}Z" fill="${cl}" opacity="0.5" filter="url(#soft)"/>`); for (const o of [-19, -7, 9, 20]) C.raw(`<path d="M${xs[6] - 70 + r() * 30},${y(me) + o}H${xs[2]}" stroke="${M.CC[course][1]}" stroke-width="2.6" opacity="0.7"/>`); xs.slice().reverse().forEach((x, i) => B.bead(me, x, course, { lit: i > 3 ? 0.8 : 0.5, R: 29 })); }
  B.front(); for (const [i, q] of HT) { const cs = CO[i], a = [x1 + 18, y(i)]; M.light(C, cs, a, i === me ? 90 : 46, 0.9); if (i === me) M.cast(C, cs, a, [q[0] - 14, q[1]], { w: 50, sag: -8, seed: course === 'void' ? 12 : 7 }); else M.grain(C, cs, [a[0] + 34, (a[1] * 2 + q[1]) / 3], 9, { dir: [q[0] - a[0], q[1] - a[1]] }); }
  for (const [a, l] of [[-60, 34], [-24, 26], [40, 30], [74, 24]]) { const t = a / 57.3, q = [x1 + 24 + Math.cos(t) * 20, y(me) + Math.sin(t) * 34]; C.raw(`<path d="M${q.map(f)}l${f(Math.cos(t) * l)},${f(Math.sin(t) * l)}" stroke="#fff6e0" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`); }
  const h = [x1 - 310, y(me) + 4], m = M.mage(C, { torso: 22, head: 2 }, { at: [208, 452], scale: 1.12, course }, { n: { to: h, open: true, spread: 0.5, curl: 0.1, wrist: -62, bend: 1, len: 1.24, hand: 34 }, f: { to: [330, 408], grip: 70, bend: 1, len: 1 } });
  const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [560, y(me)], 480, 1, cl), { op: 0.85, edge: [-18, -4] }); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
