'use strict';
// Bandage Roll (SA, 2026-12-22). A galleried inn's yard, the rain just over. The Duelist has set his boot up on the mounting block -> the Hexweaver, bent over it, winds linen round his knee, one hand on the turns, the other drawing the strip tight -> the roll has got away from her: it has run off over the wet stones behind her, unwinding through a puddle.
// Whole figures. Anchor: his knee joint. Layers: yard -> strip on the ground, roll -> block -> him -> linen on the knee -> her -> strip from knee to hand to ground -> her fists.
const K = require('../r2kit'), U = require('../parts_du2'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('bandage_roll', { land: [520, 330] }), c = G.innCourt(C, { v: [600, 196], H: 1.3, F: 760, puddles: [[-1.6, 4.2, 0.9], [0.5, 3.7, 0.8], [2.6, 4.6, 1.1], [1.62, 2.62, 0.5], [-1.9, 2.7, 0.5], [3.2, 3.2, 0.7]] }), lit = { dx: -5, dy: 4, rim: '#ffe4b4', solid: 1 };
  const z = 2.75, gy = c.P(0, 0, z)[1], s = 0.785, P = (x, zz) => c.P(x, 0, zz);
  c.box(-0.66, 0.0, 0, 0.27, 2.5, 3.1, '#a49a88', { w: 4 }); c.box(-0.44, 0.0, 0.27, 0.54, 2.58, 3.1, '#b0a692', { w: 4 }); for (const [a, b] of [[[-0.6, 0.2], [-0.4, 0.14]], [[-0.3, 0.45], [-0.12, 0.4]]]) G.line(C, [c.P(a[0], a[1], 2.5), c.P(b[0], b[1], 2.5)], 2.4, '#4c463c', 0.7);
  G.stoneMarks(C, c, -0.66, 0, 0, 0.27, 2.5, 3.1, { seed: 4, joint: -0.27 }); G.stoneMarks(C, c, -0.44, 0, 0.27, 0.54, 2.58, 3.1, { seed: 9 }); { const a = c.P(-0.66, 0, 2.5), b = c.P(0, 0, 2.5); C.raw(`<ellipse cx="${(a[0] + b[0]) / 2 - 8}" cy="${a[1] + 3}" rx="${(b[0] - a[0]) * 0.56}" ry="9" fill="#0a0808" opacity="0.75" ${G.blur(C, 5)}/>`); }
  const top = c.P(-0.22, 0.54, z), hip = [350, gy - 314 * s];
  const d = U.fit(C, 'duelist', { torso: 8, head: 18, cape: -4, sash: 0 }, { at: hip, scale: s, hide: ['rapier', 'dagger'] }, { n: [hip[0] + 26, hip[1] - 70], f: [hip[0] + 40, hip[1] - 150], flip: '', feet: { n: [top[0], top[1] - 47 * s], f: [hip[0] - 24, gy - 47 * s] } });
  G.shade(C, hip[0] - 12, gy, 70, 10, 0.7); K.lit(C, () => d.draw(), lit); const kn = d.J('shin_n'), th = d.J('thigh_n'), an = d.J('foot_n');
  // the linen on his knee
  const m = (a, b, t) => G.lerp(a, b, t), L = G.limbOf([m(th, kn, 0.46), m(th, kn, 0.78), [kn[0] + 2, kn[1] - 1], [kn[0] + 10, kn[1] + 14], m(kn, an, 0.3), m(kn, an, 0.6)], [28, 27, 27, 27, 24, 21]);
  G.jointWrap(C, L, 0.06, 0.94, 9, { seed: 6, grow: 1.04 });
  // the roll and its long tail over the stones
  const nh = [kn[0] + 104, kn[1] + 44], land = P(0.1, 2.52), roll = P(1.6, 2.6), R = 27;
  G.linenStrip(C, [land, P(0.36, 2.46), P(0.7, 2.6), P(1.05, 2.48), P(1.36, 2.6), [roll[0] - 6, roll[1] - 2]], [8, 9, 8, 9, 8, 8], { ground: true, dir: [0.35, 1] }); G.runRoll(C, [roll[0], roll[1] - R], R, [20, -7]);
  const k = s * 1.04, hx = kn[0] + 262; G.shade(C, hx + 20, gy + 2, 110, 12, 0.65);
  const h = U.fit(C, 'hexweaver', { torso: 22, head: 8 }, { at: [hx, gy - 206 * k], scale: k, mirror: true, hide: ['pin', 'poppet'] }, { n: nh, f: [kn[0] + 46, kn[1] + 4], feet: { n: [hx + 72, gy - 24], f: [hx - 28, gy - 22] } }), draw = () => K.lit(C, () => h.draw(), { ...lit, dx: 5 }); draw();
  G.linenStrip(C, [L.P(0.66, -0.9), [kn[0] + 62, kn[1] + 26], [nh[0] - 4, nh[1]]], [12, 11, 8], { turn: 0 });
  G.linenStrip(C, [[nh[0] - 2, nh[1] + 4], [nh[0] - 4, nh[1] + 60], [nh[0] + 14, nh[1] + 130], [land[0] + 4, land[1] - 40], land], [7, 10, 11, 10, 9], { turn: 1.6 });
  K.lit(C, () => h.top(['hand_n']), { ...lit, dx: 5 });
  for (const [x, zz] of [[1.5, 2.7]]) { const p = P(x, zz); for (const q of [26, 44]) C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${q}" ry="${q * 0.2}" fill="none" stroke="#fff4dc" stroke-width="2" opacity="0.5"/>`); }
  return C.svg(); };
