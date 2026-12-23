'use strict';
// Penitent's Lash (WE, 2026-12-23). The nave of the burning cathedral, burnt saints at its piers. The Bulwark has torn a chain flail from a penitent; its first blow went into his own shoulder plate (dented, blood under it) -> he swings it on -> the iron ball breaks the foe's shield in two in a burst of ash.
// Anchor: the ball in the shield. Layers: nave -> black fire -> foe, sword up -> shield halves -> ash -> Bulwark -> flail -> his fist.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), A5 = require('../parts_al5'), H = require('../parts_wo2'), B3 = require('../parts_bm3'), G = require('../parts_wo1'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_pyre_penitent_lash', { land: [450, 270], course: 'void' }), lit = '#d8bcff', hit = [452, 268];
  const c = J.pyreNave(C, { v: [556, 236], H: 1.35, F: 640, L: [-0.6, 2, 4.2], saints: [[-1, 6.4], [1, 6.4], [-1, 8.8], [1, 8.8], [-1, 4.2], [1, 4.2]] });
  J.sootUp(C, [[70, 470, 330, 60], [1060, 470, 330, 60]]); for (const [a, b, h, s] of [[-20, 190, 190, 3], [960, 1140, 210, 6]]) J.blackFire(C, [[a, 486], [(a + b) / 2, 492], [b, 480]], h, { seed: s });
  PV.halo(C, hit, 260, 0.5, '#b890ff');
  H.armed(C, { rim: lit }, [250, 240], [160, 214], [128, 128], 0.8, -66, { kind: 'sword', L: 168 });
  const M = A5.foeTall(C, [280, 602], 486, { k: 0.8, face: 1, bend: [16, 8, -6, -20, -28], head: -10, L: hit, lit, glow: 0.2, eyes: 'wide', seed: 5, armN: [[322, 344], [388, 334], { hand: 'fist' }] });
  // the shield, struck: two halves driven apart round the ball
  const brk = [[0.08, -0.49], [0.02, -0.38], [0.08, -0.28], [-0.04, -0.14], [0.05, 0], [-0.05, 0.12], [0.03, 0.26], [-0.04, 0.38], [0.0, 0.5]], sh = { sq: 0.7, c0: '#6c2a3c', c1: '#a8936c', boss: false, seed: 6 };
  J.halfHeater(C, [434, 326], 176, 236, -15, -1, { ...sh, brk }); J.halfHeater(C, [474, 340], 176, 236, 15, 1, { ...sh, brk });
  J.ashBurst(C, [470, 250], 176, { to: -74, sp: 44, seed: 6 });
  for (const [x, y, a, l, w] of [[416, 130, -58, 92, 13], [500, 74, -80, 70, 10], [604, 112, -34, 76, 11], [372, 196, -150, 50, 9]]) J.splint(C, [x, y], a, l, w);
  // him
  const o = { at: [838, 354], scale: 0.94, mirror: true, feet: { n: [742, 566], f: [950, 566] }, lit: { dx: -6, dy: 4, rim: lit } }, g = [668, 240], ha = 207, u = [Math.cos(ha * G.D2), Math.sin(ha * G.D2)], tip = [g[0] + u[0] * 92, g[1] + u[1] * 92];
  const R = W.him(C, { torso: 9, head: -2 }, o, { n: { to: g, grip: ha, len: 1.35, bend: 1 }, f: { to: [992, 322], grip: 60, len: 1.3, bend: 1 } }); R.shadow(604); R.draw();
  J.gash5(C, [R.sh_n[0] + 6, R.sh_n[1] - 6], 27, -18, { runs: [[-0.34, 92, 9], [0.4, 34, 6]] });
  B3.flail(C, [g[0] - u[0] * 60, g[1] - u[1] * 60], tip, [[540, 166], [488, 188], [454, 258]], 34); R.top('n', ['hand']);
  return C.svg(); void M; void c; };
