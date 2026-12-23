'use strict';
// Ink Bolt (EB, repaired by ED 2026-12-23). A cloister walk on a bright morning, looking along its row of arches. He has snapped his whole arm out from the shoulder -> a bolt of black ink has flown off his fingers, drops strung along its way ->
// its head, already turned to the course, stands in the breast of the foe down the walk and the course breaks out there. Anchor: the bolt. Layers: walk -> foe -> course on it -> bolt -> hit -> him.
const P = require('../parts_el10'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_ink_bolt', { land: [780, 320], course }), cl = M.CC[course][3], c = P.cloister8(C, {});
  const F = P.foe10(C, c, [1.56, 2.5], { lit: '#ffe8c0', L: [1000, 260], glow: 0.3, bend: [0, 4, 16, 34, 42], dy: [0, 0, 4, 10, 16], face: -1, head: -14, eyes: 'wide', seed: 6, back: { arm: [[72, -234], [142, -258], [168, -346]], sword: [-70, 150, 13] }, far: { sh: [-4, -236], el: [-74, -176], wr: [-112, -96], hand: 'open' } });
  const h = F.at(18.6, 0.62); F.solid(() => T18(C, course, F, [h[0] + 14, h[1] + 4], 52, () => P.take10(C, course, F, [h[0] + 14, h[1] + 102], 46, { seed: 6 }), { bolt: false }));
  const sh = [250, 236];
  const m = P.him8(C, c, [-0.85, 1.8], { torso: 14, head: -4 }, { course, legs: { n: -110, f: 100 }, hipY: 276 }, (at, s) => ({ n: { to: [at[0] + 420 * s, at[1] - 128 * s], open: true, spread: 0.62, curl: 0.3, bend: 1, len: 1.1 }, f: { to: [at[0] - 96 * s, at[1] - 40 * s], bend: -1, open: true, spread: 0.4, len: 1 } }));
  const w = m.wr_n, hd = [w[0] + 46, w[1] + 4]; F.solid(() => { P.hit10(C, course, [h[0] + 14, h[1] + 4], 56, { dir: [1, 0], seed: 5, avoid: F.keep(70) });
    P.ink10(C, hd, [h[0] - 226, h[1] - 18], [h[0] + 12, h[1] + 2], 34, course, { seed: 5 }); if (course !== 'void') P.hit10(C, course, [h[0] + 14, h[1] + 4], course === 'frost' ? 44 : 30, { dir: [1, 0], seed: 8, avoid: F.keep(70) }); }); F.eyes();
  m.draw(); m.eye(); m.veins('n');
  return C.svg();
});
module.exports.courses = true;
