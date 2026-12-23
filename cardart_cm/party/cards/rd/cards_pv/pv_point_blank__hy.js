'use strict';
// Point Blank (repair 2026-12-21). Close: the foe has got inside his reach and has one hand at his face -> he has shoved the
// bow's nose into its belly, the stirrup sunk in the cloth, and loosed -> the bolt has gone all the way through and stands out
// of its back, cloth and blood with it; it buckles over the bow.
// 3D: a low passage, a lit doorway behind and between them; both seen side on, cut at the thigh.
// Layers: wall -> doorway -> bolt's far end -> foe (far arm, body) -> cloth pulled round the stirrup -> him, bow3 -> foe's near arm on the bow -> fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../parts_pvs'), G4 = S.G, V = require('../parts_pv5'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_point_blank', { land: [620, 300] }), s = 1.12, base = { torso: -7, head: -4 }, o = { at: [186, 478], scale: s, lit: { dx: -5, dy: 4, rim: '#ffc888' } };
  A.stoneRoom(C, { floorY: null, L: [560, 300], R: 560, warm: '#8a5a30', cold: '#120e0c', seed: 61, bw: 112, bh: 54 });
  A.doorLit(C, { x0: 440, x1: 664, y0: 40, y1: 150, fy: 660, floor: false, jw: 40 });
  const him = G4.bowman(C, base, o, { deg: 15, cant: 40, span: 1.12 }), nz = him.X.nose, m0 = him.X.muzzle, u = him.X.u, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  const F = { spine: [[864, 680], [842, 540], [806, 410], [812, 296], [800, 208]], k: 1.02, face: -1, head: -4, L: [560, 240], lit: '#ffc070', col0: '#090605', seed: 27, eyes: 'wide', glow: 0.2, shadow: false };
  // slide the foe so the stirrup is sunk a hand deep in its front
  { const M = A.cloakAt(C, F), t = A.crossings(M.outline, nz, u)[0], dx = -(t + 20) * u[0], dy = 0; F.spine = F.spine.map(p => [p[0] + dx, p[1] + dy]); F.dx = dx; }
  const M = A.cloakAt(C, F), ts = A.crossings(M.outline, m0, u), ex = P1(ts[ts.length - 1]), B = G4.BOLT(s * 1.1), L = B.L, tip = [ex[0] + u[0] * 88, ex[1] + u[1] * 88];
  { const n = F.spine[3]; G4.armedBehind(C, [n[0] + 44, n[1] + 22], [n[0] + 164, n[1] - 10], [n[0] + 176, n[1] - 128], 1.02, -128, { rim: '#d89858', side: 1 }); }
  const G = A.cloak(C, F);
  // out of the back: torn cloth thrown out, the head and shaft, blood along it and off it
  A.tear(C, [ex[0] - 6, ex[1]], u, 36, { n: 5, col: '#120b08', lit: '#d89858', seed: 5 }); A.bolt(C, tip, u, L, { w: B.w, head: 'iron', keep: [0, 92], vane: '#e8dcb8' }); C.raw(`<path d="M${f(ex[0])},${f(ex[1] + 4)}l${f(u[0] * 44)},${f(u[1] * 44 + 1)}" stroke="#96180f" stroke-width="9" stroke-linecap="round" opacity="0.9"/>`);
  S.gore(C, [ex[0] - 5, ex[1] + 1], 1.25, { runs: [[-2, 104, 3.8], [8, 44, 2.8]], seed: 8, R: 14 }); A.bolt(C, tip, u, L, { w: B.w, head: 'iron', keep: [0, 84], vane: '#e8dcb8' }); S.trickle(C, [ex[0] + 40, ex[1] + 14], 26, 2.6, 5, { sway: 2 }); for (const [a, b, k] of [[70, 40, 6], [98, 18, 5], [128, 46, 4.4], [150, -22, 4], [58, -34, 5], [110, -46, 3.6], [172, 12, 3.4], [44, 96, 4.4]]) S.drop(C, [ex[0] + a, ex[1] + b], k);
  // its breast and belly give round the iron: the cloth stands out above and below the stirrup, creases run from where it presses
  { const e = [nz[0] - 26, nz[1] - 8], q = [[30, -150], [6, -96], [-15, -56], [-13, -34], [16, -20], [30, 2], [15, 24], [-15, 40], [-19, 66], [-4, 108], [24, 168]].map(v => [e[0] + v[0], e[1] + v[1]]); C.raw(`<path d="${K.smooth([...q, [e[0] + 90, e[1] + 168], [e[0] + 90, e[1] - 150]], true, 0.6)}" fill="${G.col}"/><path d="${K.smooth(q, false, 0.8)}" stroke="#f0b468" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    for (const w of [[[36, -14], [66, -44], [84, -92]], [[42, 0], [84, -8], [128, -6]], [[38, 18], [70, 44], [92, 92]], [[20, 34], [34, 66], [38, 104]]]) { const v = w.map(z => [e[0] + z[0], e[1] + z[1]]); C.raw(`<path d="${K.smooth(v, false, 0.8)}" stroke="#000" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${K.smooth(v.map(z => [z[0] + 1, z[1] - 5]), false, 0.8)}" stroke="#d8964e" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.6"/>`); } }
  him.put();
  // blood wells round the iron; its other hand has shut on the bow's near limb and tries to thrust it off
  S.trickle(C, [nz[0] - 2, nz[1] + 20], 104, 3.6, 4); S.trickle(C, [nz[0] + 12, nz[1] + 16], 50, 2.8, 7);
  { const n = F.spine[3]; V.grabLimb(C, him.X, 1, 0.62, { span: 1.12 }, [n[0] + 4, n[1] + 66], [n[0] + 46, n[1] + 214], 1.0, { col: G.col, rim: '#d89858' }); }
  // the cloak's cloth closing over the stirrup: its lip lies across the bow's nose
  if (0) { const q = [[26, -118], [10, -76], [-3, -40], [-11, -14], [-11, 10], [-3, 36], [9, 72], [22, 112]].map(e => [nz[0] + e[0], nz[1] + e[1]]); C.raw(`<path d="${K.smooth([...q, [nz[0] + 58, nz[1] + 112], [nz[0] + 62, nz[1]], [nz[0] + 58, nz[1] - 118]], true, 0.6)}" fill="${G.col}"/><path d="${K.smooth(q.slice(1, 7), false, 0.8)}" stroke="#f0b468" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.8"/>`); const r = A.rng11(9); for (const [a, b, l] of [[4, 26, 60]]) C.raw(`<path d="M${f(nz[0] + a)},${f(nz[1] + b)}q${f(34)},${f(l * 0.25)} ${f(78 + r() * 26)},${f(l)}" stroke="#000" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M${f(nz[0] + a)},${f(nz[1] + b - 5)}q${f(34)},${f(l * 0.25)} ${f(74 + r() * 26)},${f(l)}" stroke="#d8964e" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.5"/>`); A.bleed(C, [nz[0] - 2, nz[1] + 30], 96, 7, 4); A.bleed(C, [nz[0] + 14, nz[1] + 24], 58, 5.4, 7); }
  return C.svg();
};
