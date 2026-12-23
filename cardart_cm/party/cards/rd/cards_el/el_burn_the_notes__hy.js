'use strict';
// Burn the Notes (repair 2026-12-21; EK, 23 Dec: the climber stands in a gap of the battlement). The top of a tower, a windy night: standing on the leads he holds his sheaf of notes up, burning with the course, and opens his hand -> the wind strips it page by page and carries
// the lit pages round -> one is plastered on the breast of the foe near us, one on the shoulder of the foe at the right, one comes down on the third, just climbing in over the battlement.
// Anchor: the sheaf, highest and brightest thing. Layers: sky, tower -> third foe behind the wall -> him -> sheaf -> pages -> right foe -> near foe.
const X = require('../parts_el19'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_burn_the_notes', { land: [520, 200], course }), cl = M.CC[course][3], c = X.tower19(C, {}), r = PV.rng11(4), kk = z => c.s(z) * 1.8 / 490;
  // him, mid picture
  const p = c.P(-0.12, 0, 2.75), s = c.s(2.75) * 1.8 / 606 * 1.06, hp = [p[0], p[1] - 296 * s], sf = [hp[0] + 116, hp[1] - 236]; PV.halo(C, [hp[0], hp[1] - 60], 380, 0.95, '#b0c2dc'); PV.halo(C, sf, 420, 0.5, cl);
  const pc = c.P(1.74, 0.12, 4.75), wt = c.P(0, 0.78, 4.9)[1], id = 'tw' + C.id_(); C.def(`<clipPath id="${id}"><path d="M-10,-10H1130V${f(wt)}H-10Z"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); const FC = E.stand(C, pc, kk(4.7) * 1.08, { bend: [0, 0, -6, -20, -30], dy: [0, 0, 4, 12, 18], face: -1, head: 10, L: sf, lit: cl, eyes: 'wide', seed: 3, glow: 0.34, shadow: false }); C.raw('</g>');
  for (const x of [-52, 40]) PV.gripFist(C, [pc[0] + x, wt - 3], [1, 0], 0.5, { col: '#0c0807', rim: cl, op: 0.8 });
  const R = M.mage(C, { torso: -6, head: -16 }, { at: hp, scale: s, course, legs: { n: { a: [hp[0] - 56, p[1] - 26 * s - 4] }, f: { a: [hp[0] + 56, p[1] - 26 * s - 4] } } }, { n: { to: [hp[0] - 78, hp[1] - 40], open: true, bend: -1, spread: 0.5, len: 1 }, f: { to: sf, open: true, bend: 1, spread: 0.7, curl: 0.1, len: 1.35 } }); R.shadow(hp[0], p[1] + 2, 130); R.farArm();
  for (const [a, dx, dy, sd] of [[-34, -26, -26, 3], [18, 22, -30, 5], [-8, -4, -46, 7]]) E.note(C, [sf[0] + dx, sf[1] + dy], 58, 78, a + 180, course, { burn: 0.4, seed: sd, curl: 0.2, live: false }); if (!['water', 'toxin'].includes(course)) M.lick(C, course, [sf[0] - 4, sf[1] - 62], 74, { seed: 5 }); R.top('f', ['hand']);
  R.draw({ far: false }); R.eye(); R.veins('n'); R.veins('f');
  // the pages on the wind
  const pB = c.P(1.98, 0, 2.6), pA = c.P(-1.12, -0.12, 1.75), kB = kk(2.6), kA = kk(1.75);
  const FB = E.stand(C, pB, kB, { bend: [0, 6, 18, 34, 34], dy: [0, 2, 6, 14, 22], face: -1, head: 6, L: sf, lit: cl, eyes: 'open', seed: 6, glow: 0.32, near: { el: [-30, -160], wr: [28, -214], hand: 'open', sh: [24, -240] }, far: { el: [120, -200], wr: [150, -116], hand: 'open', sh: [60, -240] } });
  const FA = E.stand(C, pA, kA, { bend: [0, -4, -16, -34, -52], dy: [0, 2, 6, 16, 26], face: 1, head: 0, L: sf, lit: cl, eyes: 'wide', seed: 8, glow: 0.32, near: { el: [-120, -160], wr: [-96, -60], hand: 'fist', sh: [-60, -240] } });
  const qB = FB.at(17.5, 0.6), qA = FA.at(18, 0.55), qC = FC.at(21, 0.1);
  for (const [F, q, w, k, a, sd] of [[FC, qC, 48, 0.34, 24, 3], [FB, qB, 74, 0.62, -22, 6], [FA, qA, 100, 0.9, 14, 9]]) { if (F !== FC) X.take18(C, course, F, [q[0], q[1] + w * 0.5], w * 0.6, () => M.take(C, course, F, { c: [q[0], q[1] + w * 0.9], r: w * 0.62 }, { seed: sd }), { seed: sd, drift: 0.16, burn: 1 }); E.note(C, q, w, w * 1.3, a, course, { burn: 0.42, seed: sd, curl: -0.16 }); }
  for (const [x, y, w, a, cu, sd] of [[430, 96, 46, 200, 0.4, 11], [322, 60, 40, 30, -0.5, 12], [236, 142, 50, 120, 0.4, 13], [712, 70, 44, 160, -0.4, 14], [800, 156, 52, 60, 0.5, 15], [930, 96, 38, 20, 0.4, 16], [626, 192, 38, 100, -0.4, 17], [1040, 190, 40, 220, 0.3, 18]]) E.note(C, [x, y], w, w * 1.3, a, course, { burn: 0.45, seed: sd, curl: cu });
  E.eyes(C, FA, kA); E.eyes(C, FB, kB); for (const [x, y] of [[380, 120], [280, 104], [660, 60], [760, 116], [870, 128], [980, 144]]) C.raw(`<path d="M${x - 60},${y}q40,-12 110,-4" stroke="#c8d4e8" stroke-width="2" fill="none" opacity="0.35"/>`);
  return C.svg();
};
module.exports.courses = true;
