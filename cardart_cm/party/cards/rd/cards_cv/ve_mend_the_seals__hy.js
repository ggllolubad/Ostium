'use strict';
// Mend the Seals (Vessel, clears Cracked Seal). Chain: her near forearm held level before her, the olive band on it
// split along its length -> she has stitched it: waxed thread crosses the split in neat stitches from the elbow side,
// and where the stitches are the two edges of ink lie closed -> the last stitch's thread runs up taut to the needle in
// her far fist, raised above the arm, drawing it through -> ahead of the needle the split still gapes.
// Anchor: the band (its measured centre and axes on the drawn far forearm); the near fist set above it.
// Layers: her -> the band, its split, the stitches -> the thread up to the needle -> her near hand over the needle.
const K = require('../r2kit'), V = require('../parts_vs'), Y = require('../parts_ey'), O = require('../parts_or'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_mend_the_seals', { land: [640, 260] }); V.defs(C); Y.defs(C);
  const hands = { n: V.FIST, f: { view: 'back', sq: 0.8, curls: [0.35, 0.4, 0.45, 0.5], spread: 0.02, thumb: [0.2, 0.5], cdir: 1 } };
  const o = { at: [330, 610], scale: 2.1, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands };
  const base = { torso: 4, head: 34, upperarm_f: -20, forearm_f: 30, hand_f: 4 };
  const R1 = V.probe(base, o), Ej = R1.J('forearm_f'), Wn = R1.J('hand_f'), L = Math.hypot(Wn[0] - Ej[0], Wn[1] - Ej[1]);
  const u = CV.norm([Wn[0] - Ej[0], Wn[1] - Ej[1]]);
  const bc = CV.lerp(Ej, Wn, 0.42);
  const pose = Object.assign({}, base, { upperarm_n: -60, forearm_n: 150, hand_n: -20 }), R = V.draw(C, pose, o);
  Y.band(C, R, 'f', 'water', { op: 0.5, glow: 0.3 }); Y.band(C, R, 'f', 'lightning', { op: 0.5, glow: 0.3 });
  const Bd = Y.band(C, R, 'f', 'toxin', { op: 0, glow: 0.6 }), Hb = L * 0.38;
  const Bz = CV.blaze(C, Bd, Hb, { col: '#7a9a2e', hot: '#d8f08a', dark: '#26340a', bow: 0.16 });
  // the split: along the band's middle line (across the arm), from its near edge to its far edge
  const M = Bz.M, nst = 4, done = 2.6;   // stitches 0..done are made; the needle is between done and the rest
  const gapAt = i => (i / (M.length - 1) * nst > done ? 6 : 1.6);
  const lipA = M.map((q, i) => [q[0] - u[0] * gapAt(i), q[1] - u[1] * gapAt(i)]), lipB = M.map((q, i) => [q[0] + u[0] * gapAt(i), q[1] + u[1] * gapAt(i)]);
  C.raw(`<path d="${CV.D(lipA.concat(lipB.slice().reverse()), true)}" fill="#120c04" stroke="#120c04" stroke-width="1.6"/><path d="${CV.D(lipB)}" fill="none" stroke="#d8f08a" stroke-width="1.6" opacity="0.8"/>`);
  // the stitches: short crossings of the split, waxed thread
  const TH = { col: '#e6d6a0', dark: '#8a7444', lite: '#fff8e0' };
  let last;
  for (let k = 0; k < Math.floor(done) + 1; k++) { const t = (k + 0.5) / (nst + 0.5), i = t * (M.length - 1), i0 = Math.floor(i), q = CV.lerp(M[i0], M[Math.min(M.length - 1, i0 + 1)], i - i0);
    const P2 = (du, dn) => [q[0] + u[0] * du + Bd.n[0] * dn, q[1] + u[1] * du + Bd.n[1] * dn], h = Hb * 0.24;
    const a = P2(-h, -7), b = P2(h, 7), a2 = P2(-h, 7), b2 = P2(h, -7);
    for (const e of [a, b, a2, b2]) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="2" fill="#120c04"/>`);
    O.thread(C, [a2, b2], 2.8, TH); O.thread(C, [a, b], 2.8, TH); last = b; }
  // the needle in her far fist, point up; the thread from the last stitch up to its eye
  const R2 = V.probe(pose, o), g = R2.Hd('n', [0.45, 0.02]), up = CV.norm([0.35, -1]);
  const tip = [g[0] + up[0] * 112, g[1] + up[1] * 112], eye = CV.needle(C, tip, [-up[0], -up[1]], 150, { w: 5 });
  O.thread(C, [last, CV.lerp(last, eye, 0.5).map((v, i) => v + (i ? 0 : -6)), eye], 3, TH);
  V.draw(C, pose, o, { only: ['hand_n'] });
  CV.dbg(C, [bc, g, eye]);
  return C.svg();
};
