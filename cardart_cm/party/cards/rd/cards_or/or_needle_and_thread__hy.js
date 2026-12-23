'use strict';
// Needlework (or_needle_and_thread; OT, 2026-12-23). An inn's kitchen by firelight. The Duelist sits at the board and lays his sword arm along it, still -> the Fatebinder, across the table, sews a line of red stitches down his torn sleeve -> she draws the needle up between finger and thumb, the thread taut from its eye to the last stitch.
// Anchor: the last stitch. Layers: kitchen -> her -> him -> table -> his arm on it -> stitches -> her far hand flat on the board -> thread -> needle -> finger and thumb.
const { K, PV, Q, Q6, U, hy, f, INK, SOFT, PL, line, innKitchen, shade, overArm, box } = require('../parts_ort'), G = require('../parts_or');
module.exports = () => {
  const C = hy.card('or_needle_and_thread', { land: [560, 200] }), lit = '#ffcf90'; innKitchen(C);
  const oD = { at: [786, 566], scale: 1.36, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, lt = { dx: 5, dy: 4, rim: lit }, st = [628, 456], g = [560, 330];
  const R = Q.seer(C, { cls: 'oracle_fatebinder', at: [300, 520], scale: 1.32, torso: 14, head: 12, hide: ['quill'], lit: lt }, { n: { to: g, hand: 'pinch', abs: -28, dir: [-0.1, 1] }, f: { to: [512, 478], hand: 'flat', abs: 12, dir: [0, 1] } });
  R.draw(); const D = U.fit(C, 'duelist', { torso: 4, head: 14, cape: 0 }, oD, { n: [592, 486], f: [740, 540] }); K.lit(C, () => D.draw(), { dx: -5, dy: 4, rim: lit, solid: 1 });
  G.boardTable(C, 60, 1080, 452, 540, { thick: 34 }); shade(C, 660, 512, 130, 9, 0.5);
  K.lit(C, () => D.top(['forearm_n', 'hand_n']), { dx: -2, dy: 2, rim: lit, solid: 1 });
  // the stitches: down the middle of the forearm from the elbow to the last one near the wrist
  const E = D.J('forearm_n'), W = D.J('hand_n'), P = t => [W[0] + (E[0] - W[0]) * t, W[1] + (E[1] - W[1]) * t - 6], l = Math.hypot(E[0] - W[0], E[1] - W[1]), u = [(E[0] - W[0]) / l, (E[1] - W[1]) / l], n = [-u[1], u[0]]; let s = ''; for (let i = 0; i < 8; i++) { const p = P(0.16 + i * 0.105), a = [p[0] - n[0] * 9 - 3, p[1] - n[1] * 9], b = [p[0] + n[0] * 9 + 3, p[1] + n[1] * 9]; s += `M${a.map(f)}L${b.map(f)}`; }
  line(C, [P(0.1), P(0.5), P(0.95)], 4, '#140806', 0.8); C.raw(`<path d="${s}" stroke="#2c0505" stroke-width="8" stroke-linecap="round"/><path d="${s}" stroke="#d03024" stroke-width="4.6" stroke-linecap="round"/>`);
  void st; const last = P(0.16), eye = [g[0] - 4, g[1] + 6];
  overArm(C, R, 'f', box(200, 450, 640, 580), lt); const z = 1.32;
  // the needle, lying up and away from the thread through her fingertips; the thread runs from its eye straight down to the last stitch
  const v = [0.56, -0.83], q = (a, o) => [g[0] + v[0] * a - v[1] * o, g[1] + v[1] * a + v[0] * o]; C.raw(`<path d="${PL([q(-14, -3.4), q(10, -3.6), q(48, -2.2), q(72, 0), q(48, 2.2), q(10, 3.6), q(-14, 3.4)])}" fill="#eef2fa" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  overArm(C, R, 'n', 'M250,360L420,250H640V560H250Z', lt); const e = [g[0] + 3, g[1] + 8]; Q6.hair(C, [e, [(e[0] + last[0]) / 2 + 1, (e[1] + last[1]) / 2], last], 2.6, { glow: 0.2 });
  void eye; void z; return C.svg();
};
