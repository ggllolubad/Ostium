'use strict';
// Point Blank (repair 2026-12-21). Close: the foe has got inside his reach and has one hand at his face -> he has shoved the
// bow's nose into its belly, the stirrup sunk in the cloth, and loosed -> the bolt has gone all the way through and stands out
// of its back, cloth and blood with it; it buckles over the bow.
// 3D: a low passage, a lit doorway behind and between them; both seen side on, cut at the thigh.
// Layers: wall -> doorway -> bolt's far end -> foe (far arm, body) -> cloth pulled round the stirrup -> him, bow3 -> foe's near arm on the bow -> fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_point_blank', { land: [620, 300] }), s = 1.12, base = { torso: -7, head: -4 }, o = { at: [196, 470], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] };
  A.stoneRoom(C, { floorY: null, L: [560, 300], R: 560, warm: '#8a5a30', cold: '#120e0c', seed: 61, bw: 112, bh: 54 });
  A.doorLit(C, { x0: 440, x1: 664, y0: 40, y1: 150, fy: 660, floor: false, jw: 40 });
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_n'), Q = A.aim(C, base, o, { butt: [sh[0] - 4 * s, sh[1] + 104 * s], deg: -5, ua: [-180, 180, 6], fa: [-160, 40, 6], wrist: [-120, 120] }), b3 = { s, state: 'loosed', cant: 40, span: 1.12 }, X0 = A.bow3(C, Q.B, b3), nz = X0.nose, m0 = X0.muzzle, u = Q.B.dir, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  const F = { spine: [[864, 680], [842, 540], [806, 410], [800, 296], [742, 222]], k: 1.02, face: -1, head: 10, L: [560, 240], lit: '#ffc070', col0: '#090605', seed: 27, eyes: 'wide', glow: 0.5, shadow: false, far: { el: [640, 316], wr: [560, 236], hand: 'open', flip: true } };
  // slide the foe so the stirrup is sunk a hand deep in its front
  { const M = A.cloakAt(C, F), t = A.crossings(M.outline, nz, u)[0], dx = -(t + 20) * u[0], dy = 0; F.spine = F.spine.map(p => [p[0] + dx, p[1] + dy]); for (const k of ['far']) for (const j of ['el', 'wr']) F[k][j] = [F[k][j][0] + dx * 0.6, F[k][j][1]]; }
  const M = A.cloakAt(C, F), ts = A.crossings(M.outline, m0, u), ex = P1(ts[ts.length - 1]), L = 270, tip = [ex[0] + u[0] * 128, ex[1] + u[1] * 128];
  const G = A.cloak(C, F);
  // out of the back: torn cloth thrown out, the head and shaft, blood along it and off it
  A.tear(C, [ex[0] - 6, ex[1]], u, 56, { n: 7, col: '#120b08', lit: '#d89858', seed: 5 }); A.bolt(C, tip, u, L, { w: 19, head: 'heavy', keep: [0, 132], vane: '#e8dcb8' }); C.raw(`<path d="M${f(ex[0])},${f(ex[1] + 4)}l${f(u[0] * 44)},${f(u[1] * 44 + 1)}" stroke="#96180f" stroke-width="9" stroke-linecap="round" opacity="0.9"/>`);
  A.bleed(C, [ex[0] + 10, ex[1] + 9], 74, 6, 3); A.bleed(C, [ex[0] + 40, ex[1] + 7], 40, 5, 5); A.bleed(C, [ex[0] - 14, ex[1] + 12], 130, 6.4, 8); for (const [a, b, k] of [[70, 40, 6], [98, 18, 5], [128, 46, 4.4], [150, -22, 4], [58, -34, 5], [110, -46, 3.6], [172, 12, 3.4], [44, 96, 4.4]]) P.bloodDrop(C, [ex[0] + a, ex[1] + b], k);
  const X = A.bowman(C, Q, o, b3);
  // the cloak's cloth closing over the stirrup: its lip lies across the bow's nose
  { const q = [[26, -118], [10, -76], [-3, -40], [-11, -14], [-11, 10], [-3, 36], [9, 72], [22, 112]].map(e => [nz[0] + e[0], nz[1] + e[1]]); C.raw(`<path d="${K.smooth([...q, [nz[0] + 58, nz[1] + 112], [nz[0] + 62, nz[1]], [nz[0] + 58, nz[1] - 118]], true, 0.6)}" fill="${G.col}"/><path d="${K.smooth(q.slice(1, 7), false, 0.8)}" stroke="#f0b468" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.8"/>`); const r = A.rng11(9); for (const [a, b, l] of [[2, -30, -70], [6, -12, -30], [8, 8, 26], [4, 30, 74]]) C.raw(`<path d="M${f(nz[0] + a)},${f(nz[1] + b)}q${f(34)},${f(l * 0.25)} ${f(78 + r() * 26)},${f(l)}" stroke="#000" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M${f(nz[0] + a)},${f(nz[1] + b - 5)}q${f(34)},${f(l * 0.25)} ${f(74 + r() * 26)},${f(l)}" stroke="#d8964e" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.5"/>`); A.bleed(C, [nz[0] - 2, nz[1] + 30], 96, 7, 4); A.bleed(C, [nz[0] + 14, nz[1] + 24], 58, 5.4, 7); }
  A.log('pv_point_blank', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} nose ${nz.map(Math.round)} ex ${ex.map(Math.round)}`);
  return C.svg();
};
