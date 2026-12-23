'use strict';
// Scales. He lets a grain sack fall on the one pan of the warehouse's beam scale; that arm slams down, and the other end of the beam flies up under a foe's jaw.
// Anchor: the beam's iron-shod end under the foe's chin. Layers: store -> foe -> post, beam, pans -> sack -> him at the right, hands just open.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K, D2 = Math.PI / 180;
module.exports = () => { const C = hy.card('ve_balanced_hands', { land: [270, 190] }); V.riverStore(C, {}); const lit = '#ffdca0';
  V.sackPile(C, [[60, 470, 130, 74], [175, 476, 124, 70, 2], [40, 404, 120, 70, -3]], '#8a7250'); V.sackPile(C, [[1000, 462, 120, 68], [1090, 468, 130, 74], [1056, 398, 124, 68, 3]], '#8a7250');
  const pv = [510, 236], t = 15 * D2, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], B = (x, y) => [pv[0] + u[0] * x + n[0] * y, pv[1] + u[1] * x + n[1] * y], Lx = -286, Rx = 286, le = B(Lx, 0), re = B(Rx, 0);
  // the foe: head thrown back off the beam's end, sword arm flung wide
  const F = V.foe(C, [186, 580], 508, 1, { bend: [-6, 4, 14, 18, 8], dy: [0, 0, 0, 0, 2], head: -20, L: [700, 200], lit, eyes: 'wide', seed: 4, far: null });
  F.sword(F.sh(-1), [76, 268], [52, 184], -78, 150, 11); F.arm(F.sh(1), [262, 318], [178, 372], 'open');
  // post, on its cross foot
  V.shade(C, 510, 586, 150, 14); PV.fbar(C, [[390, 580], [510, 572], [634, 580]], 26, { pal: { base: '#5e4430', dark: '#190f09', lite: '#96704c', edge: '#ffd8a4' }, t: 8, grain: 6 }); PV.fbar(C, [[510, 578], [510, 400], [510, 214]], 40, { pal: { base: '#6a4c34', dark: '#190f09', lite: '#a07c54', edge: '#ffd8a4' }, t: 10, grain: 9 }); for (const s of [-1, 1]) PV.fbar(C, [[510 + s * 96, 574], [510 + s * 52, 524], [510 + s * 14, 470]], 20, { pal: { base: '#5e4430', dark: '#190f09', lite: '#96704c', edge: '#ffd8a4' }, t: 7, grain: 5 });
  // the post's head carries on up behind the pivot; the brass quadrant is let into it and stayed on both sides
  PV.fbar(C, [[510, 240], [510, 190], [510, 146]], 34, { pal: { base: '#6a4c34', dark: '#190f09', lite: '#a07c54', edge: '#ffd8a4' }, t: 9, grain: 4 }); for (const s of [-1, 1]) { const d = `M${510 + s * 14},214Q${510 + s * 50},206 ${510 + s * 64},176`; C.raw(`<path d="${d}" stroke="${INK}" stroke-width="15" fill="none"/><path d="${d}" stroke="#7a7e84" stroke-width="7" fill="none"/>`); }
  C.raw(`<path d="M${pv[0] - 74},${pv[1] - 66}A98,98 0 0 1 ${pv[0] + 74},${pv[1] - 66}L${pv[0] + 60},${pv[1] - 53}A80,80 0 0 0 ${pv[0] - 60},${pv[1] - 53}Z" fill="#d8a448" stroke="${INK}" stroke-width="5"/>`); for (let i = -4; i < 5; i++) { const a = (-90 + i * 11) * D2; C.raw(`<path d="M${f(pv[0] + Math.cos(a) * 84)},${f(pv[1] + Math.sin(a) * 84)}L${f(pv[0] + Math.cos(a) * 95)},${f(pv[1] + Math.sin(a) * 95)}" stroke="#3a2208" stroke-width="3"/>`); }
  C.raw(`<path d="${V.pl([B(-9, 0), B(-3, -92), B(3, -92), B(9, 0)])}" fill="#e8e0c8" stroke="${INK}" stroke-width="4"/>`);
  // pans: the right one down on the boards under the sack, the left one swinging in
  const chain = (a, b) => E4.chain(C, [a, M.lerp(a, b, 0.5), b], 9), py = 556, px = re[0]; const board = (q, th) => { C.raw(`<path d="${V.pl([...q.slice(0, 2), q[2], q[3]])}" fill="#a88058" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`); const [a, b] = [q[3], q[2]]; C.raw(`<path d="${V.pl([a, b, [b[0], b[1] + th], [a[0], a[1] + th]])}" fill="#5a4028" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${a[0] + 4},${a[1] + 3}L${b[0] - 4},${b[1] + 3}" stroke="#ffd8a4" stroke-width="3" opacity="0.8"/>`); };
  A.softGas(C, [[px - 130, py + 8], [px - 60, py - 14], [px + 60, py - 16], [px + 140, py + 6]], 16, 30, { seed: 5, body: '#c8b48c', shade: '#6a5638', lite: '#fff0cc', op: 0.55 });
  V.shade(C, px, py + 28, 130, 14, 0.6); chain(re, [px - 84, py - 26]); chain(re, [px + 84, py - 26]); board([[px - 84, py - 28], [px + 84, py - 28], [px + 106, py], [px - 106, py]], 18);
  // the sack, burst a little at the seam, dust jumping
  A.sack(C, [px + 4, py - 150], 5, 0.72, { split: false, col: '#b08c58' }); chain(re, [px - 98, py - 4]); chain(re, [px + 98, py - 4]);
  for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.1 + 0.8 * ((i * 37) % 100) / 100), d = 70 + (i * 53) % 90; C.raw(`<circle cx="${f(px + Math.cos(a) * d * 1.2)}" cy="${f(py - 20 + Math.sin(a) * d * 0.6)}" r="${2 + i % 3}" fill="#f0d490" stroke="#4a3414" stroke-width="1"/>`); }
  // the beam over all
  PV.fbar(C, [B(Lx + 18, 0), B(0, -4), B(Rx - 18, 0)], [24, 36, 24], { pal: { base: '#7a5636', dark: '#1c1009', lite: '#b88a5a', edge: '#ffe0b0' }, t: 9, grain: 12 }); for (const s of [-1, 1]) { const q = [B(s * 286, -16), B(s * 232, -18), B(s * 232, 18), B(s * 286, 16)]; C.raw(`<path d="${V.pl(q)}" fill="#5c6066" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`); C.line(`M${B(s * 280, -11).map(f)}L${B(s * 236, -13).map(f)}`, { w: 3, col: '#d8dee4' }); } for (const x of [-60, 60]) C.raw(`<path d="${V.pl([B(x - 8, -20), B(x + 8, -20), B(x + 8, 20), B(x - 8, 20)])}" fill="#5c6066" stroke="${INK}" stroke-width="4"/>`); C.raw(`<circle cx="${pv[0]}" cy="${pv[1]}" r="17" fill="#d8a448" stroke="${INK}" stroke-width="5"/><circle cx="${pv[0] - 3}" cy="${pv[1] - 4}" r="5" fill="#fff0b8"/>`);
  // the iron poise hanging from the long arm on its ring, swung out by the jerk
  V.hungWeight(C, B(-150, -1), u, 17);
  // the blow
  PV.halo(C, B(Lx, -14), 60, 0.7, '#fff0c8'); { const p = B(Lx + 2, -22); C.raw([[-128, 34], [-100, 46], [-74, 40], [-48, 26]].map(([a, l]) => { const q = [Math.cos(a * D2), Math.sin(a * D2)]; return `<path d="M${f(p[0] + q[0] * 16)},${f(p[1] + q[1] * 16)}l${f(q[0] * l)},${f(q[1] * l)}" stroke="#ffeccc" stroke-width="5" stroke-linecap="round" opacity="0.95"/>`; }).join('')); }
  PV.halo(C, [1010, 300], 260, 0.4, '#ffe0b0');
  const R = M.monk(C, { torso: 16, head: 4 }, { at: [1022, 326], scale: 0.84, mirror: true, lit: { dx: 7, rim: '#ffe0ac' }, legs: { n: { a: [1078, 552] }, f: { a: [974, 552] } } }, { n: { to: [904, 388], open: true, view: 'palm', point: -168, bend: 1, spread: 0.24, flip: false }, f: { to: [878, 306], open: true, view: 'palm', point: -142, bend: 1, spread: 0.24 } });
  R.shadow(1010, 578, 120); V.bright(C, 1.2, () => R.draw());
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
