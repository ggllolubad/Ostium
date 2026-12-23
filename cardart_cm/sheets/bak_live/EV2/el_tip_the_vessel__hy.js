'use strict';
// Sluice (repair 2026-12-22; repaired by EI, 2026-12-23). A mill race in a grey morning: up on the dam he hauls round the great hand wheel -> its screw lifts the timber gate below the deck -> the pent water and the course burst out together through the gap
// -> they take the foe standing in the pool below, off its feet.
// Anchor: the gate's lower edge; the flood starts there. Layers: sky, mill -> dam -> flood's root in the dark -> gate -> deck, him, wheel, fists -> flood -> foe -> course on it -> foam round it.
const Z = require('../parts_el15'), { E9, A, PV, M, E4, hy, foe7, him7, solid } = Z;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_tip_the_vessel', { land: [840, 470], course }), cl = M.CC[course][3], w = E4.millRace(C, {}), { x0, x1, y0, y1 } = w.gate, hub = [446, 160], R0 = 74;
  w.gateF(); w.deckF(); E4.sluiceWheel(C, hub, R0, 14, w.deck + 6);
  const sc = 0.52, ft = [292, w.deck + 4], rim = t => [hub[0] + Math.cos(t * Math.PI / 180) * R0, hub[1] + Math.sin(t * Math.PI / 180) * R0];
  const R = him7(C, null, [], { torso: 34, head: -16 }, { p: [226, w.deck + 2], k: sc, course, legs: { n: -104, f: 92 }, hipY: 262 }, { n: { to: rim(170), grip: 78, bend: 1, len: 1.1 }, f: { to: rim(226), grip: 134, bend: 1, len: 1.35 } }); void ft; R.shadow(226, w.deck + 4, 150); R.draw(); R.eye(); R.veins('n'); R.top('f', ['hand']); R.top('n', ['hand']);
  const F = foe7(C, null, [], { p: [842, 690], k: 0.98, bend: [-20, -10, 6, 40, 62], dy: [0, 0, 4, 14, 22], face: -1, head: -18, L: [560, 420], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, hem: false, shadow: false }); F.axe([54, -262], [140, -204], [174, -288], -62, 86, 50, -1, 60);
  const hit = F.at(15.5, 0.7), av = F.keep(44); solid(C, F, () => T18(C, course, F, hit, 60, () => Z.take11(C, course, F, { c: [hit[0] + 20, hit[1] + 70], r: 44 }, {}, hit, 44), { bolt: false, burn: 1 }));
  const p0 = [x0 + 56, y0 + 48], way = [p0, [p0[0] + 160, p0[1] + 26], [p0[0] + 300, p0[1] + 34], [hit[0] - 6, hit[1] + 16]];
  const wide = ['water', 'toxin'].includes(course), wf = course === 'water' ? { body: '#3f97c0', deep: '#103a56', lite: '#e8faff' } : {}, at = E4.flood(C, wide ? [[x0 + 2, y0 + 6], [x1, y0 + 2], [660, 398], [750, 416], [838, 462]] : [[x1 - 2, y0 + 3], [640, 398], [740, 416], [838, 462]], wide ? [[x0 + 2, y1 - 3], [420, 540], [540, 584], [670, 604], [800, 612]] : [[x0 + 3, y1 - 3], [430, 548], [580, 596], [800, 612]], wf); C.raw(`<path d="M${x0},${y0 + 4}H${x1}L${x1 + 30},${y0 + 30}L${x0},${y1}Z" fill="#071214" opacity="0.45" filter="url(#soft)"/>`);
  if (course === 'frost') E4.floes(C, at); else if (course === 'void') E9.flux(C, course, way, 50, { seed: 7, w0: 0.6, end: 0.9, drops: 16, down: 0.4 }); else if (course === 'fire') Z.fire10(C, [[x0 + 30, y0 + 14], [x0 + 190, y0 - 4], [x0 + 330, y0 + 6], [hit[0] - 10, hit[1] - 30]], [[x0 + 30, y0 + 74], [x0 + 190, y0 + 112], [x0 + 330, y0 + 128], [hit[0] + 6, hit[1] + 60]], { seed: 7, lick: 54, n: 11 }); else if (course === 'toxin') Z.clip(C, `M${x0 + 2},0H1130V640H${x0 + 2}Z`, () => E9.flux(C, course, [[x0 - 70, y0 + 50], ...way.slice(1)], 46, { seed: 7, w0: 0.95, end: 0.9, drops: 14, down: 0.5 })); else if (course !== 'water') M.cast(C, course, p0, hit, { path: way, w: 96, seed: 7 }); if (wide) Z.clip(C, `M${x0},${y0}H1130V${y1 + 8}H${x0}Z`, () => C.raw(`<path d="M${x0 - 90},${y0 - 40}H${x0 + 70}L${x0 + 44},${y1 + 40}H${x0 - 90}Z" fill="#04090b" opacity="0.7" filter="url(#soft)"/>`)); F.arm([-10, -270], [-72, -262], [-112, -340], 'open'); Z.hit11(C, course, hit, course === 'frost' ? 76 : 66, { dir: [1, -0.1], avoid: av, seed: 5 }); F.eyes();
  A.foamEdge(C, [[770, 596], [820, 604], [880, 600], [940, 606]], [8, 22, 20, 8], { seed: 9, spread: 40 });
  return C.svg();
};
module.exports.courses = true;
