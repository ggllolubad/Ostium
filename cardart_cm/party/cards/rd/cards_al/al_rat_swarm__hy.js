'use strict';
// Rat Swarm (AR, 2026-12-23; the old picture kept). A wet street by night, lamps lit. He stands at its left and pipes -> the rats come out of the gutter past his boots, run the length of the street in a pack -> break over the foes: up a robe's hem, at the breast, on a
// shoulder; the foes flail and beat at them. Four gaits (run, leap, climb, sit), each with its own shadow on the setts. Layers: street -> far foes -> near foe, rats on it -> him, pipe -> pack, far row to near.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), PV = require('../parts_pv'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_rat_swarm', { land: [640, 360] }), r = Z.rng(9), lit = '#ffdca0'; require('../parts_el4').wetStreet(C, { v: [600, 226], seed: 8 }); PV.halo(C, [640, 330], 360, 0.35, '#c8d890');
  const FO = { L: [420, 150], lit, glow: 0.3, eyes: 'wide' }, foe = (p, H, face, o) => A5.foeTall(C, p, H, { ...FO, k: H / 720, face, ...o }), rat = (x, y, a, k, pose, o = {}) => { if (o.sh !== false) C.raw(`<ellipse cx="${f(x - 6 * k)}" cy="${f(y + 25 * k)}" rx="${f(66 * k)}" ry="${f(9 * k)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); A3.ratRun(C, [x, y], a, k, { pose, tone: o.tone ?? Math.floor(r() * 4), seed: o.seed ?? Math.floor(r() * 90), lit, flip: !!o.flip }); };
  // the foes: the farthest turning to run, the middle one beating at its breast, the near one thrown back with its arms up
  foe([1024, 520], 430, 1, { bend: [-14, -6, 4, 18, 28], head: 10, seed: 4, armF: [[1096, 300], [1104, 216], { hand: 'open' }], armN: [[992, 334], [968, 258], { hand: 'open', flip: true }] });
  rat(1034, 250, -58, 0.42, 'climb', { sh: false, tone: 0 });
  const M2 = foe([886, 556], 470, -1, { bend: [0, 0, 6, 8, 6], head: 8, seed: 7 }); rat(878, 336, -76, 0.52, 'climb', { sh: false, tone: 2 }); A5.foeArm(C, M2, M2.at(24.6, 0.1), [958, 356], [908, 392], 470 / 720, { hand: 'open', flip: true });
  rat(906, 452, -64, 0.52, 'climb', { sh: false, tone: 1 });
  const M1 = foe([664, 594], 530, -1, { bend: [0, 4, 16, 36, 52], head: 22, seed: 11, armF: [[584, 262], [556, 160], { hand: 'open' }], armN: [[778, 338], [788, 246], { hand: 'open' }] }); void M1;
  rat(690, 292, -66, 0.6, 'climb', { sh: false, tone: 0 }); rat(646, 404, -80, 0.62, 'climb', { sh: false, tone: 2 }); rat(700, 480, -58, 0.6, 'climb', { sh: false, tone: 3, flip: true });
  // him, piping
  const pose = { head: 6, torso: 2, thigh_n: 6, thigh_f: -10 }, o = { foot: [196, 588], scale: 0.88, lit: { dx: 6, dy: 4, rim: lit } }, R0 = Z.al(C, pose, o, {}), lip = R0.P('head', [358, 256]), pa = 34 / 57.3, at = d => [lip[0] + Math.cos(pa) * d, lip[1] + Math.sin(pa) * d];
  const pipe = X => { A.tube(X, [at(-3), at(80), at(158)], 11, 16, { col: '#8a5a30', dark: '#2a160a', lite: '#e0b078', w: 3 }); for (const d of [26, 100, 116, 132]) X.raw(`<ellipse cx="${f(at(d)[0] + 2)}" cy="${f(at(d)[1] - 4)}" rx="3" ry="2.2" fill="#1a0c04"/>`); const b = at(172), n = [-Math.sin(pa), Math.cos(pa)], u = [Math.cos(pa), Math.sin(pa)], S = (x, y) => [b[0] + u[0] * x + n[0] * y, b[1] + u[1] * x + n[1] * y]; X.raw(`<path d="${smooth([S(-26, -8), S(-8, -12), S(6, -22), S(12, 0), S(6, 22), S(-8, 12), S(-26, 8)], true, 0.5)}" fill="#a06a38" stroke="${INK}" stroke-width="3.6"/><ellipse cx="${f(b[0] + u[0] * 6)}" cy="${f(b[1] + u[1] * 6)}" rx="7" ry="21" transform="rotate(34 ${f(b[0] + u[0] * 6)} ${f(b[1] + u[1] * 6)})" fill="#2a160a" stroke="${INK}" stroke-width="3"/>`); };
  Z.al(C, pose, o, { n: { to: at(52), grip: 34 - 180 }, f: { to: at(92), grip: 34 - 180, front: true }, both: pipe }).put();
  // the pack: three rows, thickest at the near foe's foot, thinning back to his boots
  const P = []; for (const [y0, k, n, x0, x1] of [[520, 0.52, 9, 330, 960], [556, 0.66, 9, 290, 900], [594, 0.84, 8, 250, 840]]) for (let i = 0; i < n; i++) { const t = (i + 0.2 + r() * 0.6) / n, x = x0 + (x1 - x0) * t, q = r(); P.push([x, y0 + (r() - 0.5) * 14 - k * 22, k * (0.9 + r() * 0.2), q < 0.52 ? 'run' : q < 0.8 ? 'leap' : 'sit', q > 0.94]); }
  P.sort((a, b) => a[1] + a[2] * 22 - b[1] - b[2] * 22).forEach(([x, y, k, pose, back]) => rat(x, y - (pose === 'leap' ? 10 * k : 0), pose === 'leap' ? -12 - r() * 10 : (r() - 0.5) * 8, k, pose, { flip: back }));
  return C.svg(); };
