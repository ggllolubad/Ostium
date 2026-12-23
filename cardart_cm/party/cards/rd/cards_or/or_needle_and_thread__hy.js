'use strict';
// Needlework (or_needle_and_thread; OT, 2026-12-23). An inn's kitchen by firelight. The Duelist sits at the board and lays his sword arm along it, still -> the Fatebinder, across the table, sews up the long tear in his sleeve, red thread going to and fro across it -> she draws the needle up between finger and thumb, the thread taut from its eye to the last stitch.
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
  const E = D.J('forearm_n'), W = D.J('hand_n'), P = t => [W[0] + (E[0] - W[0]) * t, W[1] + (E[1] - W[1]) * t - 6], l = Math.hypot(E[0] - W[0], E[1] - W[1]), u = [(E[0] - W[0]) / l, (E[1] - W[1]) / l], n = [-u[1], u[0]]; 
  // the tear in his sleeve: a long open rent with the pale lining in it, both edges lifted and turned back; the thread goes to and fro across it and has drawn its lower half together
  { const N9 = 9, wd = t => 3 + 15 * Math.pow(Math.max(0, (t - 0.12) / 0.86), 0.8) * (t > 0.86 ? (1 - t) / 0.14 : 1), Z = (t, o) => { const p = P(t); return [p[0] + n[0] * o, p[1] + n[1] * o]; }, ts = Array.from({ length: 12 }, (_, i) => 0.12 + i * 0.86 / 11), A1 = ts.map((t, i) => Z(t, -wd(t) * (0.9 + 0.2 * (i % 2)))), B1 = ts.map((t, i) => Z(t, wd(t) * (0.9 + 0.2 * ((i + 1) % 2)))); C.raw(`<path d="${PL([...A1, ...B1.slice().reverse()])}" fill="#c8b494" stroke="#140806" stroke-width="4" stroke-linejoin="round"/>`); line(C, ts.slice(3, 10).map(t => Z(t, 2)), 3, '#8c7858', 0.8);
    for (const [q, s] of [[A1, -1], [B1, 1]]) { const o = q.map((p, i) => [p[0] + n[0] * s * (7 + 5 * Math.sin(i * 1.4 + 1)), p[1] + n[1] * s * (7 + 5 * Math.sin(i * 1.4 + 1))]); C.raw(`<path d="${PL([...q, ...o.reverse()])}" fill="#5c4a40" stroke="#140806" stroke-width="3.4" stroke-linejoin="round"/>`); line(C, q.slice(1, 11), 2, '#f0d0a8', 0.75); }
    const zz = []; for (let i = 0; i < N9; i++) { const t = 0.14 + i * 0.088; zz.push(Z(t, (i % 2 ? 1 : -1) * (wd(t) + 7))); } C.raw(`<path d="${PL(zz).replace(/Z$/, '')}" stroke="#2c0505" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${PL(zz).replace(/Z$/, '')}" stroke="#e03828" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`); for (const p of zz) C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.6" fill="#140806"/>`); }
  void st; const last = P(0.16), eye = [g[0] - 4, g[1] + 6];
  overArm(C, R, 'f', box(200, 450, 640, 580), lt); const z = 1.32;
  // the needle, lying up and away from the thread through her fingertips; the thread runs from its eye straight down to the last stitch
  const v = [0.56, -0.83], q = (a, o) => [g[0] + v[0] * a - v[1] * o, g[1] + v[1] * a + v[0] * o]; C.raw(`<path d="${PL([q(-14, -3.4), q(10, -3.6), q(48, -2.2), q(72, 0), q(48, 2.2), q(10, 3.6), q(-14, 3.4)])}" fill="#eef2fa" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  overArm(C, R, 'n', 'M250,360L420,250H640V560H250Z', lt); const e = [g[0] + 3, g[1] + 8]; Q6.hair(C, [e, [(e[0] + last[0]) / 2 + 1, (e[1] + last[1]) / 2], last], 2.6, { glow: 0.2 });
  void eye; void z; return C.svg();
};
