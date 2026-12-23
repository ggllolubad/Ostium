'use strict';
// Abacus (el-p1, 2026-12-22; foe redrawn by EG 2026-12-23; EK, 23 Dec: near arm whole from under the collar, the frost a spray). A customs hall. A counting frame as high as a man, a rod of beads for each course. With the flat of his hand he slams a whole row across
// -> every bead that cracks against the end post sends its course on into the foe standing beyond it, which throws its hands up.
// Layers: hall -> foe, what has hit it -> rods -> beads -> frame -> leaps from the post -> him -> near hand.
const X = require('../parts_el19'), { K, A, PV, M, E4, E5, hy, f, foe10, him7 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_count_the_colours', { land: [900, 330], course }), cl = M.CC[course][3], c = E5.customsHouse(C), r = PV.rng11(6), x0 = 384, x1 = 742, B = E5.abacus(C, x0, x1, 62, 560), CO = M.COURSES.filter(x => x !== course); CO.splice(3, 0, course); const me = 3;
  const p = [958, 604], k = 0.98, y = i => B.rod(i); X.contact(C, p, k); const F = foe10(C, null, [], { p, k, hd: 0.66, face: -1, head: 14, L: [x1, y(me)], lit: cl, glow: 0.36, eyes: 'wide', seed: 7, bend: [-8, -2, 8, 26, 38], dy: [0, 0, 2, 8, 12], back: { arm: [[58, -232], [122, -256], [128, -350]], axe: [-106, 86, 62, -1, 58] } });
  F.solid(() => T18(C, course, F, F.at(14, 0.4), 62, () => X.take10(C, course, F, F.at(8, 0.2), 60, { seed: 6 }), { bolt: false, drift: -0.2 }));
  // three rows have gone home already; each of them has its own mark on the foe
  const HT = [[0, F.at(21, -0.1)], [me, F.at(14, 0.4)], [4, F.at(6, 0.55)]]; F.solid(() => { for (const [i, q] of HT) { const cs = CO[i]; X.hit10(C, cs, q, i === me ? 62 : 40, { dir: [1, 0.2], avoid: F.keep(42), seed: i + 4 }); } }); F.eyes();
  B.back(); const gone = [3, 0, 1, 7, 4, 0], N = 7; for (let i = 0; i < 6; i++) { const cs = CO[i], g = gone[i]; if (i === me) continue; for (let j = 0; j < N - g; j++) B.bead(i, x0 + 40 + j * 35, cs, { lit: 0.3 }); for (let j = 0; j < g; j++) B.bead(i, x1 - 38 - j * 35, cs, { lit: j === 0 ? 0.7 : 0.3 }); }
  // the row he sends: strung out, the first already at the post, light dragged behind them
  { const xs = [x1 - 38, x1 - 73, x1 - 110, x1 - 148, x1 - 186, x1 - 222, x1 - 256]; C.raw(`<path d="M${xs[6] - 50},${y(me) - 17}L${xs[0]},${y(me) - 24}V${y(me) + 24}L${xs[6] - 50},${y(me) + 17}Z" fill="${cl}" opacity="0.5" filter="url(#soft)"/>`); for (const o of [-19, -7, 9, 20]) C.raw(`<path d="M${xs[6] - 60 + r() * 30},${y(me) + o}H${xs[2]}" stroke="${M.CC[course][1]}" stroke-width="2.6" opacity="0.7"/>`); xs.slice().reverse().forEach((x, i) => B.bead(me, x, course, { lit: i > 3 ? 0.8 : 0.5, R: 29 })); }
  B.front(); for (const [i, q] of HT) { const cs = CO[i], a = [x1 + 18, y(i)], e = i === me ? [q[0] - 6, q[1]] : [q[0] - 14, q[1]], w = i === me ? 26 : 11; M.light(C, cs, a, i === me ? 80 : 40, 0.8); const md = [[a[0] - 6, a[1]], [a[0] + (e[0] - a[0]) * 0.4, a[1] + (e[1] - a[1]) * 0.24 - 6], [a[0] + (e[0] - a[0]) * 0.75, a[1] + (e[1] - a[1]) * 0.66 - 4], e];
    F.solid(() => { if (cs === 'fire') X.dimmed(0.6, () => X.fire10(C, md.map((v, j) => [v[0], v[1] - w * [0.5, 0.9, 1, 0.6][j]]), md.map((v, j) => [v[0], v[1] + w * [0.5, 0.9, 1, 0.6][j]]), { seed: 7, lick: i === me ? 50 : 0, n: 3 })); else if (cs === 'frost') X.iceRush(C, a, e, i === me ? w * 0.6 : 5, i === me ? w : 21, i === me ? 30 : 26, { z: i === me ? 1 : 0.8, seed: 7, haze: 0.4 }); else X.stream10(C, cs, md, w * (cs === 'void' ? 1.2 : 1), { seed: 7 + i, w0: 0.6, end: 0.86, drops: 8 }); }); }
  F.front([26, -240], [-74, -206], [-112, -124], 'open'); F.eyes();
  for (const [a, l] of [[-60, 34], [-24, 26], [40, 30], [74, 24]]) { const t = a / 57.3, q = [x1 + 24 + Math.cos(t) * 20, y(me) + Math.sin(t) * 34]; C.raw(`<path d="M${q.map(f)}l${f(Math.cos(t) * l)},${f(Math.sin(t) * l)}" stroke="#fff6e0" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`); }
  const h = [x1 - 300, y(me) + 4], m = him7(C, null, [], { torso: 22, head: 0 }, { p: [204, 768], k: 1.1, course, hipY: 296, lit: { rim: cl } }, { n: { to: h, open: true, spread: 0.5, curl: 0.1, wrist: -62, bend: 1, len: 1.24, hand: 34 }, f: { to: [x0 + 6, 470], grip: 80, bend: 1, len: 1.2 } });
  const dr = () => m.draw({ near: false }); dr(); X.glowOn(C, dr, [560, y(me)], 480, cl, [-18, -4], 0.85); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
