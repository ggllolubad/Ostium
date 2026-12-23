'use strict';
// Penitent's Lash (WE, 2026-12-23). The nave of the burning cathedral, burnt saints at its piers. The Bulwark has torn a chain flail from a penitent; its first blow went into his own shoulder plate (dented, blood under it) -> he swings it on -> the iron ball breaks the foe's shield in two in a burst of ash.
// Anchor: the ball in the shield. Layers: nave -> black fire -> foe, sword up -> shield halves -> ash -> Bulwark -> flail -> his fist.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), A5 = require('../parts_al5'), H = require('../parts_wo2'), B3 = require('../parts_bm3'), G = require('../parts_wo1'), J = require('../parts_wo5'), FX = require('../parts_fxd'), { hy } = K;
const BALL = (C, e, R) => { const X = require('../parts_x1'), PL = q => 'M' + q.map(p => p.map(K.f).join(',')).join('L') + 'Z'; for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283 + 0.3, Q = (x, y) => [e[0] + Math.cos(t) * x - Math.sin(t) * y, e[1] + Math.sin(t) * x + Math.cos(t) * y]; X.body(C, PL([Q(R * 0.8, -R * 0.24), Q(R * 1.56, 0), Q(R * 0.8, R * 0.24)]), { col: '#a4acb4', dark: '#22282c', lite: '#fff', w: 3.6, r: 3 }); } X.body(C, K.smooth(Array.from({ length: 14 }, (_, i) => [e[0] + Math.cos(i * 0.4488) * R, e[1] + Math.sin(i * 0.4488) * R]), true), { col: '#5c646c', dark: '#0e1012', lite: '#ffffff', w: 5, r: R * 0.36, sh: [-R * 0.16, R * 0.24] }); };
module.exports = () => { const C = hy.card('w_pyre_penitent_lash', { land: [450, 270], course: 'void' }), lit = '#d8bcff', hit = [452, 268];
  const c = J.pyreNave(C, { v: [556, 236], H: 1.35, F: 640, L: [-0.6, 2, 4.2], saints: [[1, 6.4], [-1, 8.8], [1, 8.8], [-1, 4.2], [1, 4.2]] });
  J.sootUp(C, [[70, 470, 330, 60], [1060, 470, 330, 60]]); for (const [a, b, h, s] of [[-20, 190, 190, 3], [960, 1140, 210, 6]]) J.blackFire(C, [[a, 486], [(a + b) / 2, 492], [b, 480]], h, { seed: s });
  PV.halo(C, hit, 260, 0.5, '#b890ff');
  H.armed(C, { rim: lit }, [250, 240], [156, 226], [122, 144], 0.8, -70, { kind: 'sword', L: 116 });
  const M = A5.foeTall(C, [280, 602], 486, { k: 0.8, face: 1, bend: [16, 8, -6, -20, -28], head: -10, L: hit, lit, glow: 0.2, eyes: 'wide', seed: 5, armN: [[318, 344], [366, 330], { hand: 'fist' }] });
  // the shield has been struck in two: one half still on the arm, the other going down; soft ash where the ball went through
  const brk = [[0.08, -0.49], [0.02, -0.38], [0.08, -0.28], [-0.04, -0.14], [0.05, 0], [-0.05, 0.12], [0.03, 0.26], [-0.04, 0.38], [0.0, 0.5]], sh = { sq: 0.7, c0: '#6c2a3c', c1: '#a8936c', boss: false, seed: 6 };
  FX.softDust(C, [476, 280], 190, { to: -74, sp: 44, seed: 6 });
  J.halfHeater(C, [410, 326], 176, 236, -19, -1, { ...sh, brk }); J.halfHeater(C, [500, 440], 176, 236, 47, 1, { ...sh, brk });
  FX.softDust(C, [470, 300], 70, { to: -80, sp: 90, seed: 9, n: 18, op: 0.32, grains: 60 });
  for (const [x, y, a, l, w] of [[416, 130, -58, 92, 13], [500, 100, -80, 70, 10], [556, 150, -34, 60, 11], [372, 196, -150, 50, 9]]) J.splint(C, [x, y], a, l, w);
  // him: the flail at the end of its swing, chain stretched, the ball right where the shield was
  const o = { at: [838, 354], scale: 0.94, mirror: true, feet: { n: [742, 566], f: [950, 566] }, lit: { dx: -6, dy: 4, rim: lit } }, g = [684, 330], ha = 207, u = [Math.cos(ha * G.D2), Math.sin(ha * G.D2)], tip = [g[0] + u[0] * 134, g[1] + u[1] * 134], ball = [452, 296];
  const R = W.him(C, { torso: 9, head: -2 }, o, { n: { to: g, grip: ha, len: 1.35, bend: 1 }, f: { to: [992, 322], grip: 60, len: 1.3, bend: 1 } }); R.shadow(604); R.draw();
  { const s = R.sh_n; FX.plateWound(C, [[s[0] - 22, s[1] + 2], [s[0] - 6, s[1] - 7], [s[0] + 14, s[1] - 6], [s[0] + 32, s[1] + 5]], 6, [[0.34, [[-3, 22], [2, 44], [-2, 66], [1, 88]], 4], [0.66, [[3, 12], [1, 26], [4, 38]], 3]], [[4, 124, 3.4], [-6, 160, 2.8], [18, 72, 2.2]], { seed: 5 }); }
  require('../parts_hxz').swingArc(C, [[660, 92], [574, 128], [504, 186], [466, 262]], 24);
  B3.flail(C, [g[0] - u[0] * 48, g[1] - u[1] * 48], tip, [[(tip[0] + ball[0]) / 2 + 2, (tip[1] + ball[1]) / 2 + 5], [ball[0] + 26, ball[1] - 4]], 0.1); BALL(C, ball, 31); FX.noRim(C, () => R.top('n', ['hand']));
  return C.svg(); void M; void c; };
