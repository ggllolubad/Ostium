'use strict';
// Tinder (repair 2026-12-21). Blue dusk in a wood, close to the ground: his tinderbox stands open on a flat stone -> above it his right fist, the
// fire-steel worn over its knuckles, has just struck down across the flint in his left -> the sparks shower off the edge into the box -> and
// where they have landed the char cloth is glowing, and has caught.
// 3D: we kneel opposite him; the box is square on to us, seen a little from above; the fists come in from either side, straight over it.
// Layers: wood -> stone -> box, cloth -> glow, first flame -> flint, left fist -> steel, right fist -> sparks.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_tinder', { land: [560, 260] }), r = A.rng11(12);
  A.woods(C, { gy: 420, L: [560, 200], seed: 31, lit: '#7c98b8', mist: '#2e4056', dark: '#0a0d14' }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0a1220" opacity="0.35"/>');
  { const t = [[120, 566], [210, 520], [430, 506], [720, 504], [930, 522], [1020, 560]], d = K.smooth([...t, [1040, 640], [90, 640]], true, 0.4); C.cel(d, '#4a5260', { w: 5, tone: 0.3, hatch: 0.14, rough: true }); C.raw(`<path d="${K.smooth(t, false, 0.7)}" stroke="#a8bcd4" stroke-width="4" fill="none" opacity="0.7"/>`); }
  A.halo(C, [560, 400], 420, 0.55, '#ff9a40'); const T = A.tinderbox(C, [560, 480], 400, { h: 112, d: 88 }), bed = T.bed;
  A.halo(C, [bed[0], bed[1]], 150, 1, '#ff8a28'); for (const [dx, dy, a, b] of [[-14, 4, 46, 15], [66, 12, 26, 9], [-86, 10, 22, 8]]) { const q = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.283, k = 0.7 + r() * 0.5; return [bed[0] + dx + Math.cos(t) * a * k, bed[1] + dy + Math.sin(t) * b * k]; }); C.raw(`<path d="${K.smooth(q, true, 0.4)}" fill="#ff7a1e" opacity="0.9" stroke="#7a2208" stroke-width="3"/><path d="${K.smooth(q.map(p => [bed[0] + dx + (p[0] - bed[0] - dx) * 0.6, bed[1] + dy + (p[1] - bed[1] - dy) * 0.6]), true, 0.4)}" fill="#ffe08a"/>`); }
  A.flames(C, [{ b: [bed[0] - 26, bed[1] + 8], a: -98, L: 70, w: 30, s: 5, ph: 1 }, { b: [bed[0] + 4, bed[1] + 8], a: -84, L: 112, w: 42, s: 7, ph: 3 }, { b: [bed[0] + 28, bed[1] + 10], a: -70, L: 56, w: 25, s: 4, ph: 5 }], { glow: 0.9 });
  const S3 = 2.05, hit = [556, 196];
  // left fist and flint
  const straight = (sd, want, mir) => { let best = null; for (let q = -170; q <= 170; q += 5) { const L = A.limb(C, 'pursuivant', sd, [500, 300], 0, 1, { mirror: mir, pose: { ['forearm_' + sd]: q } }), d = Math.abs(A.wrapD(A.ang(L.J('upperarm_' + sd), L.J('forearm_' + sd)) - want)); if (!best || d < best.d) best = { d, q }; } return { ['forearm_' + sd]: best.q }; };
  const pn = straight('n', 12, false), pf = straight('n', -12, true), nL = A.limb(C, 'pursuivant', 'n', [420, 226], -14, S3, { pose: pn, up: true }), nR = A.limb(C, 'pursuivant', 'n', [656, 200], 192, S3, { pose: pf, up: true, mirror: true });
  const SL = [[70, 40], [262, 40], [250, 196], [214, 236], [70, 236]], SR = [[836, 40], [1030, 40], [1030, 194], [912, 194], [866, 186]];   // the sleeves' stray points (THE SPIKE)
  const arm = (L, ps, q) => A.figDraw(C, L.R, ps, { only: ['upperarm_n', 'forearm_n', 'hand_n'], bow: 'loosed', cut: { 21: q, 22: q } }), fist = (L, ps) => A.figDraw(C, L.R, ps, { only: ['hand_n'], bow: 'loosed', filter: null });
  A.log('pv_tinder', `L el ${nL.J('forearm_n').map(Math.round)} sh ${nL.J('upperarm_n').map(Math.round)} R el ${nR.J('forearm_n').map(Math.round)} sh ${nR.J('upperarm_n').map(Math.round)}`);
  arm(nL, pn, SL); C.raw('<g filter="url(#fig)">'); A.flintStone(C, [480, 212], [1, -0.12], 0.98); C.raw('</g>'); fist(nL, pn);
  arm(nR, pf, SR); C.raw('<g filter="url(#fig)">'); A.fireSteel(C, [604, 106], [578, 290], -1, 34); C.raw('</g>'); fist(nR, pf);
  // the strike: a white heart where steel met edge, the shower falling into the box in arcs, thickest straight down
  A.halo(C, hit, 130, 0.9, '#ffb050'); for (let i = 0; i < 74; i++) { const a = Math.PI / 2 + (r() + r() - 1) * 1.15, v = 0.35 + r() * 0.65, x1 = hit[0] + Math.cos(a) * 130 * v, y1 = hit[1] + Math.sin(a) * 285 * v, m = [hit[0] + (x1 - hit[0]) * 0.62, hit[1] + (y1 - hit[1]) * 0.4], t0 = 0.45 + r() * 0.3, b = t => [0, 1].map(j => (1 - t) * (1 - t) * hit[j] + 2 * t * (1 - t) * m[j] + t * t * [x1, y1][j]), p = b(t0), e = b(Math.min(1, t0 + 0.08 + r() * 0.14)); C.raw(`<path d="M${p.map(f)}L${e.map(f)}" stroke="#ff9a30" stroke-width="${f(2.4 + r() * 2.4)}" stroke-linecap="round" opacity="0.9"/><path d="M${p.map(f)}L${e.map(f)}" stroke="#fff4c4" stroke-width="${f(1.1 + r() * 1.1)}" stroke-linecap="round"/>`); if (r() < 0.3) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(2.4 + r() * 2.4)}" fill="#fff0b0"/>`); }
  { let d = ''; for (let i = 0; i < 9; i++) { const a = 0.3 + i / 8 * 2.5, l = 26 + r() * 40; d += `M${f(hit[0] + Math.cos(a) * 8)},${f(hit[1] + Math.sin(a) * 8)}L${f(hit[0] + Math.cos(a) * l)},${f(hit[1] + Math.sin(a) * l)}`; } C.raw(`<path d="${d}" stroke="#fff6d8" stroke-width="4" stroke-linecap="round"/><circle cx="${hit[0]}" cy="${hit[1]}" r="13" fill="#fffbe8"/>`); }
  return C.svg();
};
