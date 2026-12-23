'use strict';
// Plumb (repair 2026-12-22; repaired by EI, 2026-12-23). A building yard at dusk, seen from low down: on the scaffold he has just let go the line, his hand still open -> over the block it runs out, and a great lead plumb-bob comes
// straight down -> its steel point drives in behind the shoulder of the foe, who already bends under heaps of the course, and beats them up on both sides.
// Anchor: the bob's point on the foe's back. Layers: sky, wall, back poles, brace (whole, foot to pole) -> planks, him, front poles -> beam, block -> foe -> course on its back -> bob, line.
const Z = require('../parts_el15'), { E9, PV, M, E4, hy, G, f, foe7, him7, solid } = Z;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_weigh_the_stacks', { land: [640, 380], course }), cl = M.CC[course][3], c = E4.buildingSite(C, {});
  c.planks(); const z = 3.2, sc = c.s(z) * 1.95 / 606, foot = c.P(-1.95, c.deck, z), pb = [611, 44], q = [pb[0] - 17, pb[1] + 4];
  const Rr = him7(C, null, [], { torso: 12, head: 10 }, { p: foot, k: sc, course, legs: { n: -66, f: 72 }, hipY: 288 }, { n: { to: [foot[0] + 118, foot[1] - 372 * sc], open: true, spread: 0.55, curl: 0, wrist: -20, bend: 1, len: 1.1 }, f: { to: [foot[0] + 64, foot[1] - 262 * sc], open: true, curl: 0.5, bend: 1 } }); Rr.shadow(foot[0], foot[1] + 2, 130); Rr.draw(); Rr.eye(); Rr.veins('n');
  c.front(); c.boom();
  const p = [596, 598], k = 0.98; Z.contact(C, p, 1.05); const F = foe7(C, null, [], { p, k, bend: [-6, -8, 4, 50, 104], dy: [0, 0, 6, 34, 66], face: 1, head: -4, L: [640, 260], lit: cl, eyes: 'wide', seed: 5, glow: 0.3 });
  F.sword([-14, -236], [-84, -186], [-112, -106], 108, 134, 10);
  const tip = F.at(22, -0.72); if (course !== 'lightning') solid(C, F, () => { T18(C, course, F, [tip[0], tip[1] + 20], 56, () => Z.take11(C, course, F, { c: [tip[0] + 8, tip[1] + 110], r: 50 }, { seed: 5 }, [tip[0], tip[1] + 20], 50), { drift: 0.16, w: 8, seed: 9 }); }); F.arm([44, -250], [112, -178], [178, -168], 'open');
  solid(C, F, () => { for (const [t, y, R, s] of course === 'frost' ? [[17.6, -0.6, 48, 9]] : [[17, -0.7, 40, 9], [12, -0.5, 38, 4]]) Z.hit11(C, course, F.at(t, y), R, { dir: [0.1, 1], seed: s, avoid: F.keep(40) }); Z.hit11(C, course, [tip[0], tip[1] + 12], 58, { dir: [0, 1], seed: 6, avoid: F.keep(40) }); }); F.eyes();
  if (course === 'lightning') solid(C, F, () => { const s = [tip[0], tip[1] + 14], e = F.at(4.5, 0.42); N25.bolt25(C, [s, [s[0] + 26, s[1] + 74], [e[0] - 16, (s[1] + e[1]) / 2 + 30], e], 6, { seed: 9, forks: 5, w0: 1, w1: 0.05, fork: 0.26 }); });
  pb[0] = tip[0] - 17; q[0] = pb[0] - 17; const eye = E4.plumbBob(C, tip, 60, Math.min(224, tip[1] - 150)); E4.cord(C, [eye, [pb[0] + 17, eye[1] - 30], [pb[0] + 17, pb[1] + 4]]); { const h = Rr.wr_n, t = Rr.fa_n * Math.PI / 180, e = [h[0] + Math.cos(t) * 34 * sc, h[1] + Math.sin(t) * 34 * sc]; E4.cord(C, [q, [540, 66], [480, 78], [432, 132], [e[0] + 44, e[1] - 26], [e[0] + 12, e[1] + 2], [e[0] + 16, e[1] + 26]], 5); for (const [x, y] of [[10, 36], [17, 38], [23, 34]]) C.raw(`<path d="M${f(e[0] + 16)},${f(e[1] + 24)}L${f(e[0] + x)},${f(e[1] + y)}" stroke="#d0b080" stroke-width="2.4" stroke-linecap="round"/>`); } E4.pulley(C, pb, 1);
  return C.svg();
});
module.exports.courses = true;
