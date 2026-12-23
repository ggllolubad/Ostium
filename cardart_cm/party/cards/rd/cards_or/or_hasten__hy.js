'use strict';
// Hasten (or_hasten; OT, 2026-12-23). A round tower room under a painted vault of stars, lit by the lamp-sun of a great brass orrery. She throws her weight on the long crank of its toothed wheel, both fists round the bar -> the train turns -> the planets tear round their rings far faster than they should, each dragging a bright blur.
// Anchor: the orrery. Layers: room -> rings' far half -> stand, sun -> near half -> wheel -> far arm -> her -> crank -> near fist.
const { K, A, PV, Q, O, N, U, hy, f, INK, SOFT, body, PL, L2, line } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_hasten', { land: [716, 210] }), c = [716, 214]; N.orreryRoom(C, { L: c });
  const OR = N.orrery(C, c, [[124, 300, 17, ['#a83c24', '#ff9a68']], [214, 150, 24, ['#3a7a94', '#a8e4ec']], [304, 28, 31, ['#b8883c', '#ffe0a0', 1]], [386, 246, 20, ['#6a5a8c', '#c8b8f0']]], [716, 566]), br = { col: '#a8803c', dark: '#241606', lite: '#ffe6a8', w: 4.5, lx: 1 };
  OR.back(); A.tube(C, [[660, 516], [512, 488]], 30, 26, br); OR.stand(); OR.sun(); OR.front();
  const w = [512, 488], top = [436, 262], g1 = L2(w, top, 0.8), g2 = L2(w, top, 0.6), at = Math.atan2(top[1] - w[1], top[0] - w[0]) * 57.3;
  // the wheel's stand: two oak feet, so that it does not hang in the air
  for (const s of [-1, 1]) body(C, PL([[w[0] + s * 12, w[1] - 4], [w[0] + s * 74, 606], [w[0] + s * 46, 606], [w[0] - s * 4, w[1] + 16]]), { col: '#6a4630', dark: '#1a0e08', lite: '#e8b880', w: 4.5, r: 6 });
  O.gear(C, w, 104, 24, { col: '#b08a40', a0: 0.1 });
  for (const [k, a0, a1, o] of [[120, 268, 372, 0.7], [134, 274, 362, 0.5], [148, 282, 350, 0.35]]) { const q = Array.from({ length: 20 }, (_, i) => { const t = (a0 + (a1 - a0) * i / 19) * Math.PI / 180; return [w[0] + Math.cos(t) * k, w[1] + Math.sin(t) * k]; }); C.raw(`<path d="${A.ribD(q, [0.5, 5, 3, 0.5], 24, 0, 3)}" fill="#fff0c0" opacity="${o}"/>`); }
  // the crank: a flat brass bar from the hub out past the teeth, a turned wooden grip as long as two fists, a brass cap
  const crank = () => { A.tube(C, [w, L2(w, top, 0.25), L2(w, top, 0.5)], 24, 19, br); A.tube(C, [L2(w, top, 0.44), L2(w, top, 0.72), top], 22, 25, { col: '#7a4a2c', dark: '#1e0e07', lite: '#e8b080', w: 4.5, lx: 1 }); C.raw(`<circle cx="${f(top[0])}" cy="${f(top[1])}" r="17" fill="#c89c48" stroke="${INK}" stroke-width="5"/><circle cx="${f(top[0] + 4)}" cy="${f(top[1] - 5)}" r="5" fill="#fff4c8"/><circle cx="${w[0]}" cy="${w[1]}" r="22" fill="#c89c48" stroke="${INK}" stroke-width="5"/><circle cx="${w[0] + 5}" cy="${w[1] - 6}" r="6" fill="#fff4c8"/>`); };
  C.raw(`<ellipse cx="190" cy="612" rx="190" ry="14" fill="#000" opacity="0.5" ${SOFT}/>`);
  const R = Q.seer(C, { at: [160, 508], scale: 1.32, torso: 20, head: 0, lit: { dx: 5, dy: 5, rim: '#ffe0a0' } }, { n: { to: g2, hand: 'fist', abs: at + 90, dir: [-0.2, 1] }, f: { to: g1, hand: 'fist', abs: at + 90, dir: [-0.2, 1] } });
  R.draw({ back: crank }); return C.svg();
};
