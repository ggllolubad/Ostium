'use strict';
// Reed Pen (repair 2026-12-22; foe and his other hand redrawn by EG 2026-12-23; EK, 23 Dec: near arm bent, its hand seen; plain ringed roundels). A hall of old mosaics: with a reed pen as long as his forearm he has drawn one stroke right across the foe's breast, one course at one end, the next at the other ->
// each course runs in along the line from its own end -> in the middle they meet and break out. The foe reels back, axe up behind it, its other arm hanging. In his other hand he holds the ink pot.
// Anchor: the stroke on the breast; the pen's nib is at its end, the fist on the pen. Layers: hall -> foe -> stroke -> outbreak -> him, pot in his far hand -> pen -> fist.
const X = require('../parts_el23'), { K, A, PV, M, E4, E9, hy, f, smooth, foe10 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_conjoin', { land: [430, 400], course }), nx = M.NEXT[course], cl = M.CC[course][3]; X.hall19(C, {});
  PV.halo(C, [380, 300], 330, 0.4, '#d8c8a0'); const F = foe10(C, null, [], { p: [412, 856], k: 1.5, hd: 0.62, L: [560, 420], lit: cl, glow: 0.36, face: 1, head: -14, seed: 6, bend: [10, 4, 0, -22, -36], dy: [0, 0, 2, 8, 14], eyes: 'wide', back: { arm: [[-66, -230], [-144, -250], [-168, -346]], axe: [-100, 84, 60, 1, 56] } });
  const b = [500, 414], q = PV.curve([[262, 446], [290, 461], [318, 470], [350, 471], [384, 465], [432, 455], [474, 438], b], 60), m = q[31], av = F.keep(50); X.foldArm23(C, F, [44, -216], [98, -140], [34, -142]); // EP: his other arm, bent, the hand pressed on the burning breast
  F.solid(() => { T18(C, course, F, [m[0] - 16, m[1] + 6], 48, () => X.take10(C, course, F, [m[0] - 30, m[1] + 116], 40, { seed: 5 }), { bolt: false, drift: -0.3, burn: 1 }); T18(C, nx, F, [m[0] + 18, m[1] - 2], 46, () => X.take10(C, nx, F, [m[0] + 20, m[1] + 146], 32, { seed: 8 }), { bolt: false, burn: 1 }); });
  // one long line of the pen: a blot at its start, dry and wet, and another course from its middle on
  if (nx === 'void') C.raw(`<path d="${smooth(q.slice(29).filter((_, i) => i % 5 === 0), false)}" stroke="#b070ff" stroke-width="26" fill="none" opacity="0.85" filter="url(#soft)"/>`); E4.inkStroke(C, q.slice(29), nx === 'void' ? 15 : 11, nx, { rim: 6, seed: 6, ks: [1.0, 0.78, 0.8, 0.46, 0.34, 0.13] }); E4.inkStroke(C, q.slice(0, 32), 12, course, { ks: [0.2, 0.72, 0.42, 0.6, 0.5, 0.66] });
  for (const [cs, L] of [[course, [6, 15, 23]], [nx, [39, 47, 55]]]) for (const [j, i] of L.entries()) { if (cs === 'frost') M.chunk(C, q[i], -90 + (i * 47 % 60) - 30, 16 + (i * 5 % 9), 9, { seed: i }); else if (cs === 'fire' || cs === 'lightning' || cs === 'void') M.lick(C, cs, [q[i][0], q[i][1] + 3], 44 + j * 3, { seed: i }); }
  F.solid(() => { X.hit10(C, course, [m[0] - 16, m[1] + 6], 40, { dir: [0.4, 1], avoid: av, seed: 5 }); X.hit10(C, nx, [m[0] + 18, m[1] - 2], 38, { dir: [-0.4, 1], avoid: av, seed: 8 }); });
  F.eyes();
  const g = -62, l = 236, dq = d => [b[0] + 4 + Math.cos(g * Math.PI / 180) * d, b[1] - 2 + Math.sin(g * Math.PI / 180) * d], fist = dq(112);
  const R = M.mage(C, { torso: 12, head: 2 }, { at: [906, 668], scale: 1.46, mirror: true, course, legs: null, bag: false, lit: { solid: 1, rim: cl } }, { n: { to: fist, grip: g, bend: 1, len: 1.07 }, f: { to: [716, 588], open: true, spread: 0.3, curl: 0.5, wrist: 6, bend: 1, len: 1.0, hand: 27 } });
  R.farArm(); { const w = R.wr_f, p = [w[0] - 38, w[1] - 12]; A.lathe(C, [p[0], p[1] + 8], [[0, 20], [10, 34], [28, 40], [44, 32], [52, 20], [60, 18], [66, 25]], { e: 0.26, top: 'open', inside: '#0a0806', col: '#a4782c', dark: '#2c1c06', lite: '#f4dc98', w: 4 }); R.top('f', ['hand']); A.lathe(C, [p[0], p[1] + 8], [[14, 36], [28, 40], [44, 32], [52, 20], [60, 18], [66, 25]], { e: 0.26, top: 'open', inside: '#0a0806', col: '#a4782c', dark: '#2c1c06', lite: '#f4dc98', w: 4 }); }
  R.draw({ near: false, far: false }); R.eye(); X.reed22(C, dq(0), g, l, 25, { ink: M.CC[nx][2] }); R.top('n'); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
