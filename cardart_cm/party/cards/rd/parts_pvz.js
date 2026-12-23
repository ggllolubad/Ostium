'use strict';
// parts_pvz (2026-12-23, builder PZ: last repairs after m117)
const K = require('./r2kit'), PR = require('./parts_pvr'), PV = require('./parts_pv'), S = require('./parts_pvs'), T9 = require('./parts_pvt'), E = require('./parts_fxe'), G4 = require('./parts_pv4'), V = require('./parts_pv5'), X1 = require('./parts_x1'), U = require('./parts_du2'), { hy, f, smooth, INK } = K, { body, line } = X1, L2 = U.L2, PD = Math.PI / 180, D = 180 / Math.PI, SOFT = 'filter="url(#soft)"', rng = PV.rng11;
const GL = { col: '#5c4028', dark: '#150c07', lite: '#d0a478', w: 3.6, r: 6, sh: [2, 4], kl: 0.7 };
// fing(C, pts, w): one gloved finger as a tapering tube with a joint crease at each inner point and a light along its upper side
function fing(C, q, w, o = {}) { const O = { ...GL, ...o }, n = q.length; body(C, V.taper(q, q.map((_, i) => w * (1 - 0.3 * i / (n - 1)))), { ...O, r: w * 0.6 });
  for (let i = 1; i < n - 1; i++) { const a = q[i - 1], b = q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], z = w * 0.72; line(C, [[q[i][0] + m[0] * z, q[i][1] + m[1] * z], [q[i][0] + (b[0] - a[0]) / l * 2, q[i][1] + (b[1] - a[1]) / l * 2], [q[i][0] - m[0] * z, q[i][1] - m[1] * z]], 1.5, O.dark, 0.75); C.raw(`<ellipse cx="${f(q[i][0] - 1)}" cy="${f(q[i][1] - w * 0.35)}" rx="${f(w * 0.5)}" ry="${f(w * 0.34)}" fill="${O.lite}" opacity="0.65" filter="url(#soft1)"/>`); } }
// pailHands(Q, R, H): the two hands of a man who throws a pail (Q of Z.pailAt, mouth at d 0, base at d H; o = +R its upper side when the mouth looks left). far: his far hand flat on the upper side, fingers hooked over the rim; near: his near hand under the base, fingers spread forward under the staves, thumb up the wall.
//   farW, nearW: the wrists. farBack / nearBack go before the pail, farFront / nearFront after it
function pailHands(C, Q, R, H) { const P = q => q.map(p => Q(...p)); return { farW: Q(46, R + 15), nearW: Q(H + 20, -R - 4),
  farBack: () => { for (const [d, o] of [[-5, 5], [-2, 2.5]]) fing(C, P([[22 + d, R + 14 + o], [4 + d, R + 14 + o], [-9 + d, R + 3 + o], [-10 + d, R - 12]]), 8.2); body(C, smooth(P([[58, R + 24], [40, R + 28], [22, R + 25], [12, R + 16], [14, R + 2], [34, R - 4], [56, R + 2]]), true, 0.7), GL); },
  farFront: () => { fing(C, P([[20, R + 12], [3, R + 12], [-9, R + 1], [-9, R - 18]]), 8.6); fing(C, P([[40, R + 6], [30, R - 8], [18, R - 20]]), 8.8); },
  nearBack: () => { fing(C, P([[H - 16, -R - 6], [H - 42, -R - 8], [H - 64, -R - 3], [H - 76, -R + 6]]), 8.4); },
  nearFront: () => { fing(C, P([[H - 16, -R - 1], [H - 42, -R + 0], [H - 64, -R + 6], [H - 78, -R + 16]]), 9);
    body(C, smooth(P([[H + 26, -R + 8], [H + 10, -R + 16], [H - 12, -R + 14], [H - 26, -R + 6], [H - 26, -R - 8], [H - 8, -R - 16], [H + 24, -R - 16]]), true, 0.7), { ...GL, r: 9 });
    fing(C, P([[H - 18, -R + 7], [H - 38, -R + 14], [H - 54, -R + 24], [H - 64, -R + 37]]), 9); fing(C, P([[H + 8, -R + 8], [H - 2, -R + 26], [H - 9, -R + 44]]), 9.6); } }; }
const mouthP = (c, a, R) => { const t = a * PD, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]]; return (d, o) => [c[0] - u[0] * d + n[0] * o, c[1] - u[1] * d + n[1] * o]; };
module.exports = { mouthP, fing, pailHands, GL };
