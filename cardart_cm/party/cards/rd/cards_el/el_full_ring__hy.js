'use strict';
// Every Colour (EB, repaired by ED 2026-12-23). A dye merchant's yard on a windy morning. With both fists he claps a tambour hoop set with six coloured panes before a foe -> out of each pane springs its own course ->
// each takes the foe in a different place. The version's course has the largest pane and lands hardest. Anchor: the hoop. Layers: yard -> foe -> takes -> him -> hoop -> fists -> six throws -> hits.
const P = require('../parts_el16'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp, clip } = P;
const N = require('../parts_el28'); // VC, 23 Dec: fire lands as a ragged burst, frost a dense run of shards, thin bolts
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_full_ring', { land: [420, 330], course }), cl = M.CC[course][3], c = P.dyeYard(C, {});
  const F = P.foe10(C, c, [-1.2, 2.3], { lit: '#ffe0b0', L: [600, 300], glow: 0.3, bend: [0, -4, -14, -26, -30], dy: [0, 0, 3, 8, 12], face: 1, head: -12, eyes: 'wide', seed: 6, back: { arm: [[-66, -236], [-148, -262], [-158, -356]], axe: [-114, 92, 64, 1, 60] } });
  const R = P.ringOfPanes(C, [578, 326], 82, 128, 8, [32, 4], course), L1 = R.lug(-30), L2 = R.lug(38);
  const m = P.him8(C, c, [1.08, 2.12], { torso: 4, head: -2 }, { course, mirror: true, hipY: 288, legs: { n: -70, f: 84 } }, { n: { to: L2.p, grip: L2.a, bend: 1, len: 1.12 }, f: { to: L1.p, grip: L1.a, bend: 1, len: 1.12 } });
  m.draw({ near: false }); R.draw(); R.lugs([-30, 38]); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n', course, 0.7);
  // six places over the whole of it, none on the face: shoulder, forearm, knee, hem, hip, and the version's own course on the breast
  const cs = R.order, sl = [[16, -232], [78, -168], [150, -150]], T = [[F.q(30, -306), 20], [F.q(112, -205), 22], [F.at(6.0, 0.4), 26], [F.at(1.4, -0.2), 26], [F.at(9.6, -0.42), 26], [F.at(17.4, 0.0), 40]];
  const L = cs.map((co, i) => { const [h, r] = T[i]; return { co, i, h, r }; }).sort((a, b) => (a.co === course) - (b.co === course));
  F.solid(() => { const throwIt = ({ co, i, h }) => { const a = R.pane(i), w = co === course ? 27 : 14, d = P.len(a, h), md = lerp(a, h, 0.5), up = i < 2 ? -26 : 14, pts = [a, [md[0] + 30, md[1] + up * 0.8], [lerp(a, h, 0.8)[0], lerp(a, h, 0.8)[1] + up * 0.5], h];
      if (co === 'fire') P.flame9(C, pts, w * 0.95, { seed: 4 + i, w0: 0.35, licks: 7 }); else if (co === 'frost') N.shards28(C, pts, co === course ? 9 : 5, co === course ? 21 : 11, { seed: 4 + i, z: co === course ? 34 : 22 }); else if (co === 'lightning') N.bolt24(C, pts, co === course ? 8 : 4.6, { seed: 21 + i, w0: 0.8, step: 14, forks: [[0.22, 1, 0.16], [0.48, -1, 0.2], [0.7, 1, 0.12]] }); else if (co === 'toxin' && co === course) N25.slime25(C, 'toxin', [a, [md[0] + 34, md[1] - 20], [lerp(a, h, 0.78)[0], lerp(a, h, 0.78)[1] - 10], [h[0] + 12, h[1] - 4]], 34, { seed: 5 + i, sag: 0.5, hang: 1.1 }); else if (co === 'toxin') P.ropes16(C, pts, w * 0.8, { seed: 5 + i }); else P.flux(C, co, pts, co === 'void' ? w * 1.15 : co === 'toxin' ? w * 1.1 : w, { seed: 5 + i, w0: 0.35, end: 0.72, drops: 12, down: 1 }); };
    L.slice(0, 5).forEach(throwIt); F.front(...sl, 'open', true); throwIt(L[5]); for (const { co, i, h, r } of L) co === 'fire' ? N.tuft28(C, [h[0] - r * 0.1, h[1] + r * 0.42], r * (co === course ? 2.7 : 2.7), { seed: 4 + i, w: 1.05, more: 2, lean: -0.08, sparks: co === course ? 0 : 5 }) : co === 'frost' ? N.rimeHit28(C, h, r * 1.05, { seed: 5 + i, g: -34 }) : co === 'lightning' ? N.zap28(C, h, r * 1.15, { seed: 5 + i }) : co === 'toxin' && co === course ? N25.slimeHit25(C, 'toxin', h, r * 1.05, { seed: 5 + i, F, a: -6, up: 0.42 }) : co === 'toxin' ? N25.slimeHit25(C, 'toxin', h, r * 1.05, { seed: 5 + i, F: i === 1 ? null : F, a: i % 2 ? 8 : -8, up: 0.4, runs: i % 2 ? [[-0.5, 1.15, 0.1], [0.1, 0.25, 0.07], [0.52, 0.6, 0.08]] : [[-0.56, 0.3, 0.07], [-0.1, 0.55, 0.08], [0.42, 1.2, 0.1]] }) : P.hit16(C, co, h, r, { dir: [-1, 0], seed: 5 + i, avoid: F.keep(48) }); });
  F.eyes();
  return C.svg();
});
module.exports.courses = true;
