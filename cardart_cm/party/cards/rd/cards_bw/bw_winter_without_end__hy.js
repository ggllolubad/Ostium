'use strict';
// Midwinter (repair 2026-12-22). A still picture: a forest clearing deep in snow, blue dusk, a big moon: the Bulwark stands sentry like a statue among drifts, white from
// helm to knee, one eye-slit lit -> round him, half buried, the foes who came at him, frozen with their arms up. Nothing moves.
// Anchor: him, a little left of the moon, square to us in the light. Layers: forest, moon -> far foes -> him, rimed -> snow on him -> near foes -> drifts over all their feet.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_winter_without_end', { land: [780, 170] }), L = [780, 150], lit = '#d4e6f6', r = PV.rng11(5);
  W.clearing(C, { moon: [760, 176], mr: 104 });
  const bank = (x0, x1, y, h) => { const m = (x0 + x1) / 2; return [[x0, y + h], [x0 + (m - x0) * 0.5, y + h * 0.3], [m, y], [m + (x1 - m) * 0.5, y + h * 0.26], [x1, y + h]]; };
  const drift = (pts) => { const id = 'dd' + C.id_(), y0 = Math.min(...pts.map(q => q[1])), y1 = Math.max(...pts.map(q => q[1])); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1 + 26}"><stop offset="0" stop-color="#e4f0fa"/><stop offset="0.45" stop-color="#9cbcdc" stop-opacity="1"/><stop offset="1" stop-color="#6c90bc" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="${smooth(pts, false, 0.8)}L${pts[pts.length - 1][0] - 20},${y1 + 26}L${pts[0][0] + 20},${y1 + 26}Z" fill="url(#${id})"/><path d="${smooth(pts, false, 0.8)}" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.7"/>`); };
  const foe = (o, pts, sd) => { const F = Object.assign({ L, lit, eyes: 'none', glow: 0.5, shadow: false, col0: '#16202e', rimW: 3.2 }, o), dr = () => PV.cloak(C, F); W.rimeShell(C, dr, { r: 3, seed: sd, col: '#7ea4c6' }); W.whiten(C, dr, { k: 0.55 }); W.settle(C, dr, 15 * F.k, { seed: sd }); const H = PV.cloakAt(C, F).H; W.crust(C, [H(-72, -110), H(-54, -166), H(-10, -160), H(34, -132)], 13 * F.k, { seed: sd }); for (const w of [o.near, o.far]) if (w) W.crust(C, [[w.wr[0] - 20 * F.k, w.wr[1] - 40 * F.k], [w.wr[0], w.wr[1] - 60 * F.k], [w.wr[0] + 22 * F.k, w.wr[1] - 40 * F.k]], 7 * F.k, { seed: sd + 2 }); drift(pts); };
  // two further off, one each side
  foe({ spine: [[374, 482], [374, 456], [378, 430], [394, 390], [402, 368]], k: 0.6, face: 1, head: 10, seed: 4, near: { el: [430, 390], wr: [446, 326], hand: 'open' }, far: { el: [334, 396], wr: [326, 330], hand: 'open' } }, bank(250, 520, 462, 44), 4);
  foe({ spine: [[862, 484], [861, 456], [854, 430], [834, 392], [826, 372]], k: 0.6, face: -1, head: 14, seed: 6, near: { el: [800, 410], wr: [778, 350], hand: 'open' }, far: { el: [906, 390], wr: [912, 322], hand: 'open' } }, bank(720, 990, 470, 42), 8);
  // him: upright, mace grounded, door at his side
  const o = { at: [560, 352], scale: 0.97, feet: { n: [512, 612], f: [598, 612] }, lit: { rim: '#e8f4ff' } }, R = W.him(C, { torso: -2, head: 2 }, o, { n: { to: [610, 356], mace: true, grip: 84, len: 1.3, bend: 1 } }), all = () => { W.doorAt(C, [694, 366], 3, 0.92); R.draw(); };
  W.rimeShell(C, all, { r: 5, seed: 5, col: '#86acce' }); W.whiten(C, all, { k: 0.9 }); for (const b of [['pelvis'], ['torso'], ['bedroll']]) W.settle(C, () => R.only(b), 13, { seed: 7 }); W.settle(C, () => W.doorAt(C, [694, 366], 3, 0.92), 16, { seed: 4 }); W.rimeShell(C, () => R.top('n'), { r: 3, seed: 6, col: '#86acce' }); W.whiten(C, () => R.top('n'), { k: 0.9 }); for (const b of ['upper', 'fore', 'hand']) W.settle(C, () => R.top('n', [b]), 11, { seed: 9 }); 
  const J0 = R.h.J.pelvis.pivot, HD = (x, y) => R.P('head', [J0[0] + x, J0[1] + y]), s = R.sh_n; W.whiten(C, () => R.only(['head']), { k: 0.55 });
  W.settle(C, () => R.only(['head']), 20, { seed: 5 }); W.settle(C, () => R.top('n', ['upper']), 20, { seed: 12 });
  // the lit slit
  const eye = HD(84, -286); PV.halo(C, eye, 74, 0.95, '#ffb040'); C.raw(`<path d="M${HD(66, -288).map(f)}L${HD(104, -289).map(f)}L${HD(105, -279).map(f)}L${HD(67, -279).map(f)}Z" fill="#ffc860"/><ellipse cx="${f(eye[0])}" cy="${f(eye[1] + 1)}" rx="9" ry="4.6" fill="#fff6d8"/>`);
  for (const [x, y, l, w] of [[s[0] - 28, s[1] + 52, 40, 6], [s[0] + 2, s[1] + 60, 56, 7], [s[0] + 22, s[1] + 54, 30, 5], [HD(92, -196)[0], HD(92, -196)[1], 34, 5]]) W.icicle(C, [x, y], l, w, { seed: x });
  W.driftOver(C, [[-20, 566], [200, 556], [380, 560], [470, 532], [540, 518], [620, 524], [700, 512], [790, 536], [900, 558], [1140, 548]], { lit: '#e4f0fa', shade: '#54789f' });
  // two near ones, big, in the corners
  foe({ spine: [[110, 700], [120, 620], [146, 540], [182, 480], [200, 446]], k: 0.98, face: 1, head: 14, seed: 9, near: { el: [252, 470], wr: [290, 382], hand: 'open' }, far: { el: [80, 440], wr: [56, 350], hand: 'open' } }, [[-20, 560], [80, 548], [190, 536], [300, 552], [400, 590], [440, 620]], 13);
  foe({ spine: [[1060, 700], [1050, 620], [1030, 550], [1000, 500], [986, 470]], k: 0.92, face: -1, head: 26, seed: 12, near: { el: [940, 500], wr: [910, 420], hand: 'open' }, far: { el: [1096, 480], wr: [1110, 392], hand: 'open' } }, [[760, 620], [850, 584], [950, 556], [1050, 552], [1140, 540]], 17);
  C.raw(`<path d="M-20,598Q280,580 560,596T1140,590V640H-20Z" fill="#5c80ac" opacity="0.8"/>`); PV.snowFall(C, 34, 3);
  return C.svg();
};
