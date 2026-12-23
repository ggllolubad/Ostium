'use strict';
// Siege Quarrel (redrawn 2026-12-22, new place). A stone quarry at the end of the day. At the left he has just let go a bolt as thick as his wrist -> it has split the foe's tall plank shield from top to foot, the halves still swinging apart, iron band sprung, slivers in the air -> and has gone on through the gap into the breast behind it; the foe is thrown back, one hand still on the edge of its half.
// 3D: he stands eight paces off on the quarry floor, the foe a little nearer us. Layers: quarry -> him -> flight -> foe, far half -> bolt, wound -> near half, hand -> slivers.
const K = require('../r2kit'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_siege_quarrel', { land: [760, 330] }), lit = '#ffd8a0', L = [560, 180], r = A.rng11(9), s = 0.76; PR.stoneQuarry().quarry(C);
  const o = { at: [192, 380], scale: s, lit: { dx: -5, dy: 4, rim: lit } }, R = G.bowman(C, { torso: -6, head: 2, thigh_f: -16, shin_f: 6, thigh_n: 14, shin_n: 6 }, o, { deg: 9, cant: 42, span: 1.32 }), m0 = R.X.muzzle, u = R.X.u, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  for (const q of ['foot_f', 'foot_n']) { const a = R.J(q); G.soft(C, a[0] + 8, a[1] + 16, 46, 7, 0.65); }
  const F = { spine: [[950, 700], [936, 580], [908, 470], [900, 356], [932, 284]], k: 0.98, face: -1, head: 14, L, lit, eyes: 'wide', seed: 6, glow: 0.14, col0: '#080605', wind: 0.12 }, M0 = A.cloakAt(C, F), t = A.crossings(M0.outline, m0, u)[0], en = P1(t + 34);
  A.streak(C, P1(6), P1(t - 300), 34, { lines: 6, seed: 4 });
  G.soft(C, 850, 602, 250, 12, 0.6);
  // half(foot, turn, sd): one half of the shield, 2 planks, standing on its outer foot corner and leaning away from the split. local frame: x from the split outward, y up from the foot
  const H = 304, W = 100, half = (foot, turn, sd, seed) => { const a = turn / 57.3, g = A.rng11(seed), Q = (x, y) => { const X = (x - W) * sd, Yy = -y; return [foot[0] + X * Math.cos(a) - Yy * Math.sin(a), foot[1] + X * Math.sin(a) + Yy * Math.cos(a)]; }, jag = PR.splitEdge(H, g); const edge = jag.map(p => Q(...p)), out = [...edge, Q(W * 0.6, H + 16), Q(W, H - 6), Q(W, 0)], d = G.PLc(out);
    C.raw(`<path d="${G.PLc(out.map(p => [p[0] + 15, p[1] + 5]))}" fill="#2c1c10" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`); X1.body(C, d, { col: '#96693f', dark: '#22130a', lite: lit, w: 5, r: 14, sh: [-9 * sd, 6], inside: () => { for (let i = 0; i < 26; i++) { const x = 8 + g() * (W - 14), y = g() * H * 0.8, l = 40 + g() * 90; X1.line(C, [Q(x, y), Q(x + (g() - 0.5) * 5, y + l / 2), Q(x + (g() - 0.5) * 4, y + l)], 1.8, g() < 0.75 ? '#2e1a0c' : '#ffdca0', 0.5); } X1.line(C, [Q(W * 0.52, 0), Q(W * 0.52, H + 10)], 5, '#1c0f06'); C.raw(`<path d="${G.PLc([Q(-10, H * 0.46), Q(W + 4, H * 0.6), Q(W + 4, H * 0.74), Q(-10, H * 0.6)])}" fill="#8a2a1c" opacity="0.8"/>`); } });
    // fresh pale wood all down the split
    PR.freshWood(C, jag, Q, g);
    // a flat strip of iron nailed round its edge, two cross straps, all ripped across at the split
    PR.ironStrip(C, [Q(-20, H + 24), Q(2, H + 11), Q(W * 0.6, H + 8), Q(W - 7, H - 10), Q(W - 7, 4)], 13, { seed }); for (const y of [H * 0.2, H * 0.84]) PR.ironStrip(C, [Q(6, y - 1), Q(W * 0.5, y + 1), Q(W - 14, y)], 14, { seed: seed + y, nails: 28, skip: 12 }); return Q; };
  C.raw('<g transform="translate(-52,-8)">');
  // the far half, thrown outward to the left; then the foe, its blow stopped in mid-air
  V.armed(C, [938, 344], [1052, 356], [1092, 262], 0.9, -84, { rim: '#e0b888', L: 100, side: 1, back: 44 });
  A.cloak(C, F);
  C.raw('<ellipse cx="690" cy="612" rx="84" ry="9" fill="#000" opacity="0.7" filter="url(#soft)"/>'); half([664, 606], -33, -1, 5);
  Q6.stuck(C, en, u, { L: 330, out: 226, w: 27, k: 1.5, runs: [[4, 120, 5.4], [-10, 64, 4]], vane: ['#fff0cc', '#d8b888'], seed: 4 });
  A.sleeve(C, [962, 392], [1060, 470], [1068, 440], 0.94, { col: '#080605', rim: lit, op: 0.9, drop: 0, lw: 3.2, hand: null });
  const Qn = half([1024, 612], 13, 1, 8);
  // its other hand, one solid fist shut round the outer edge of the near half
  { const h = Qn(W + 1, H * 0.56), e = Qn(W, H * 0.7), l = Math.hypot(e[0] - h[0], e[1] - h[1]), c = { col: '#080605', rim: lit, op: 0.9, drop: 0, lw: 3.2 }; A.gripFist(C, h, [(e[0] - h[0]) / l, (e[1] - h[1]) / l], 1.02, c); }
  // slivers thrown out of the split
  for (let i = 0; i < 34; i++) { const a = -2.9 + r() * 2.7, d = 50 + r() * 170, p = [780 + Math.cos(a) * d * 0.9, 310 + Math.sin(a) * d], l = 16 + r() * 40, w = 2 + r() * 3, th = a + (r() - 0.5) * 0.7, c = [Math.cos(th), Math.sin(th)]; if (p[1] < 12 || Math.hypot(p[0] - 900, p[1] - 220) < 110) continue; C.raw(`<path d="${G.PLc([[-0.5, 0.2], [-0.1, 1], [0.5, 0.1], [0.05, -0.8], [-0.46, -0.4]].map(([x, y]) => [p[0] + c[0] * l * x - c[1] * w * y, p[1] + c[1] * l * x + c[0] * w * y]))}" fill="${r() < 0.5 ? '#ecc890' : '#a87848'}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`); }
  C.raw('</g>'); R.put(); return C.svg();
};
