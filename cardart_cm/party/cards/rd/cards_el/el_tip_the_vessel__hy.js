'use strict';
// Sluice (repair 2026-12-22). A mill race in a grey morning: up on the dam he hauls round the great hand wheel -> its screw lifts the timber gate below the deck -> the pent water and the course burst out together through the gap
// -> they take the foe standing in the pool below, off its feet.
// Anchor: the gate's lower edge; the flood starts there. Layers: sky, mill -> dam -> flood's root in the dark -> gate -> deck, him, wheel, fists -> flood -> foe -> course on it -> foam round it.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_tip_the_vessel', { land: [840, 470], course }), cl = M.CC[course][3], w = E4.millRace(C, {}), { x0, x1, y0, y1 } = w.gate, hub = [446, 160], R0 = 74;
  w.gateF(); w.deckF(); E4.sluiceWheel(C, hub, R0, 14, w.deck + 6);
  const sc = 0.52, ft = [292, w.deck + 4], rim = t => [hub[0] + Math.cos(t * Math.PI / 180) * R0, hub[1] + Math.sin(t * Math.PI / 180) * R0];
  const R = M.mage(C, { torso: -36, head: 26 }, { at: [ft[0] - 16, ft[1] - 226 * sc], scale: sc, course, legs: { n: { a: [ft[0] - 8, ft[1] - 28 * sc] }, f: { a: [ft[0] + 74, ft[1] - 28 * sc] } } }, { n: { to: rim(166), grip: 76, bend: 1, len: 1.3 }, f: { to: rim(200), grip: 118, bend: 1, len: 1.35 } }); R.shadow(ft[0], ft[1], 130); R.draw(); R.eye(); R.veins('n'); R.top('f', ['hand']); R.top('n', ['hand']);
  const foe = { spine: [[800, 640], [806, 560], [838, 480], [884, 420], [908, 380]], k: 0.94, face: -1, head: -20, L: [560, 420], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, hem: false, shadow: false, near: { el: [810, 400], wr: [770, 326], hand: 'open' }, far: { el: [972, 516], wr: [1016, 560], hand: 'open' } };
  const F = PV.cloak(C, foe), hit = [826, 470], av = F.eyesAt.map(e => [...e, 44]); M.take(C, course, F, { c: [850, 540], r: 44 }, {});
  const p0 = [x0 + 56, y0 + 48], way = [p0, [p0[0] + 160, p0[1] + 26], [p0[0] + 300, p0[1] + 34], [hit[0] - 6, hit[1] + 16]];
  const at = E4.flood(C, [[x1 - 2, y0 + 3], [640, 398], [740, 416], [838, 462]], [[x0 + 3, y1 - 3], [430, 548], [580, 596], [800, 612]]); C.raw(`<path d="M${x0},${y0 + 4}H${x1}L${x1 + 30},${y0 + 30}L${x0},${y1}Z" fill="#071214" opacity="0.45" filter="url(#soft)"/>`);
  if (course === 'frost') E4.floes(C, at); else if (course === 'void') E4.floodTorn(C, at); else M.cast(C, course, p0, hit, { path: way, w: 96, seed: 7 }); M.hit(C, course, hit, course === 'frost' ? 76 : 66, { dir: [1, -0.1], avoid: av });
  A.foamEdge(C, [[770, 596], [820, 604], [880, 600], [940, 606]], [8, 22, 20, 8], { seed: 9, spread: 40 });
  return C.svg();
};
module.exports.courses = true;
