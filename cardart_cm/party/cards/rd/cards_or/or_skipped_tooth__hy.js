'use strict';
// Skipped Tooth (OS, 2026-12-23). The gear floor of a water mill, morning light over the river outside. The great bronze wheel that turns everything stands half in its pit -> the Oracle has thrust an iron bar between its teeth and bears down on it with both fists -> one tooth has snapped off at the root and flies -> the wheel, that much shorter, slips on ahead.
// Anchor: the gap. Layers: mill -> axle -> wheel -> pit kerb -> slip marks -> her -> bar -> fists -> tooth, chips.
const { K, PV, Q, Q5, hy, f, INK, line, body, path, S, PL, rng, D2, SOFT, millFloor, cog, armFrom, under, LOG, P2 } = require('../parts_ors');
module.exports = () => {
  const C = hy.card('or_skipped_tooth', { land: [800, 240] }), lit = '#fff0cc', r = rng(5); millFloor(C);
  const c = [796, 420], RR = 236, n = 22, ga = 203; path(C, PL([[506, 552], [1092, 552], [1130, 640], [470, 640]]), '#0c0a10', `stroke="${INK}" stroke-width="4"`);
  const at = cog(C, c, RR, n, { a0: ga, gap: 0, back: () => { body(C, PL([[c[0], c[1] - 30], [1140, c[1] - 44], [1140, c[1] + 20], [c[0], c[1] + 30]]), { col: '#6c4c34', dark: '#180d08', lite: lit, w: 6, r: 12 }); for (const x of [1040, 1072]) line(C, [[x, c[1] - 42], [x + 8, c[1] - 10], [x, c[1] + 22]], 9, '#2c2a34'); } });
  // the kerb over its foot
  body(C, PL([[446, 570], [1140, 570], [1140, 640], [430, 640]]), { col: '#8c8478', dark: '#25211f', lite: lit, w: 5, r: 9, inside: () => { line(C, [[440, 590], [1140, 590]], 3, '#3c3632', 0.8); for (let x = 520; x < 1120; x += 104) line(C, [[x, 592], [x - 3, 640]], 3, '#3c3632', 0.8); } });
  // it has slipped on: thin bright arcs off the teeth beyond the gap
  for (const [k, a, b, w] of [[1.05, 222, 292, 4], [1.09, 232, 280, 3], [1.13, 240, 270, 2.4]]) line(C, Array.from({ length: 12 }, (_, i) => at(a + (b - a) * i / 11, RR * k)), w, '#fff4d0', 0.85);
  const tip = at(ga + 1, RR * 0.9), e = [336, 452], l = Math.hypot(tip[0] - e[0], tip[1] - e[1]), u = [(tip[0] - e[0]) / l, (tip[1] - e[1]) / l], P = t => [e[0] + u[0] * t, e[1] + u[1] * t], an = Math.atan2(u[1], u[0]) / D2, gN = P(26), gF = P(104);
  const lt = { dx: -5, dy: 5, rim: lit }, R = Q.seer(C, { at: [216, 440], scale: 1.26, torso: 24, head: 6, lit: lt }, { n: { to: gN, hand: 'fist', abs: an + 74, dir: [-1, 0.2] }, f: { to: gF, hand: 'fist', abs: an + 74, dir: [-1, -0.4] } }); LOG(`tooth an ${Math.round(an)} tip ${P2(tip)} gN ${P2(gN)} gF ${P2(gF)} nS ${P2(R.n.S)} nE ${P2(R.n.E)} fS ${P2(R.f.S)} fE ${P2(R.f.E)}`); under(C, 230, 604, 180, 14, 0.6); R.draw();
  const m = [-u[1], u[0]], q = (t, o) => [P(t)[0] + m[0] * o, P(t)[1] + m[1] * o]; body(C, PL([q(-26, -9), q(l - 40, -9), q(l + 4, -4), q(l + 4, 4), q(l - 40, 9), q(-26, 9)]), { col: '#5c5c68', dark: '#121218', lite: '#f0f0f8', w: 5, r: 5, sh: [2, 4] });
  lt.dx = 2; lt.dy = 2; armFrom(C, R, 'f', { at: 'hand' }); armFrom(C, R, 'n');
  // the break: a short hard flash, the tooth going up, chips
  const b = at(ga, RR * 0.93); PV.halo(C, b, 90, 0.7, '#fff0b0'); for (const [a, k] of [[-150, 40], [-120, 58], [-96, 34], [-170, 30], [-66, 26]]) line(C, [[b[0] + Math.cos(a * D2) * 20, b[1] + Math.sin(a * D2) * 20], [b[0] + Math.cos(a * D2) * (20 + k), b[1] + Math.sin(a * D2) * (20 + k)]], 4, '#fff8dc');
  { const t = [518, 176], a = 34 * D2, z = (x, y) => [t[0] + x * Math.cos(a) - y * Math.sin(a), t[1] + x * Math.sin(a) + y * Math.cos(a)]; body(C, PL([z(-20, -25), z(20, -25), z(30, 22), z(16, 16), z(6, 27), z(-8, 17), z(-20, 26), z(-30, 20)]), { col: '#b88c44', dark: '#2c1a08', lite: '#fff0b8', w: 5, r: 7 }); line(C, [z(-26, 22), z(-8, 18), z(6, 27), z(28, 22)], 3, '#fff8dc'); for (const [x, w] of [[-20, 3], [0, 4], [18, 3]]) line(C, [z(x, 44), z(x * 0.9, 78)], w, '#fff4d0', 0.75); }
  Q5.chips(C, [[566, 232, 8], [540, 262, 5], [604, 214, 6], [580, 262, 5], [556, 196, 4]], { col: ['#e8c070', '#b88c44', '#fff0b8'] });
  void K; void S; void SOFT; void r; return C.svg();
};
