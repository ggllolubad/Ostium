'use strict';
// Hasten (or-b1 redraw, 2026-12-22). A round tower room under a painted vault of stars, lit by the lamp-sun of a great brass orrery. She throws her weight on the crank of its big toothed wheel, both fists on the handle -> the train turns -> the planets tear round their rings far faster than they should, each dragging a bright blur.
// Anchor: the orrery. Layers: room -> rings' far half -> stand, sun -> near half -> wheel -> her -> handle -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_hasten', { land: [716, 210] }), c = [716, 214]; N.orreryRoom(C, { L: c });
  const G = N.orrery(C, c, [[124, 300, 17, ['#a83c24', '#ff9a68']], [214, 150, 24, ['#3a7a94', '#a8e4ec']], [304, 28, 31, ['#b8883c', '#ffe0a0', 1]], [386, 246, 20, ['#6a5a8c', '#c8b8f0']]], [716, 566]); G.back(); A.tube(C, [[660, 516], [486, 484]], 30, 26, { col: '#a8803c', dark: '#241606', lite: '#ffe6a8', w: 4.5, lx: 1 }); G.stand(); G.sun(); G.front();
  const w = [486, 484], tip = [366, 370], g1 = [386, 384], g2 = [410, 412], br = { col: '#a8803c', dark: '#241606', lite: '#ffe6a8', w: 4.5, lx: 1 };
  O.gear(C, w, 104, 24, { col: '#b08a40', a0: 0.1 });
  for (const [k, a0, a1, o] of [[120, 234, 352, 0.7], [134, 240, 340, 0.5], [148, 250, 326, 0.35]]) { const q = Array.from({ length: 20 }, (_, i) => { const t = (a0 + (a1 - a0) * i / 19) * Math.PI / 180; return [w[0] + Math.cos(t) * k, w[1] + Math.sin(t) * k]; }); C.raw(`<path d="${A.ribD(q, [0.5, 5, 3, 0.5], 24, 0, 3)}" fill="#fff0c0" opacity="${o}"/>`); }
  // the crank: a flat brass arm from the hub out past the teeth, a turned wooden grip on it
  A.tube(C, [w, U.L2(w, tip, 0.34), U.L2(w, tip, 0.68)], 24, 18, br); A.tube(C, [U.L2(w, tip, 0.6), U.L2(w, tip, 0.8), tip], 20, 24, { col: '#7a4a2c', dark: '#1e0e07', lite: '#e8b080', w: 4.5, lx: 1 }); C.raw(`<circle cx="${tip[0] - 2}" cy="${tip[1] - 4}" r="17" fill="#c89c48" stroke="${INK}" stroke-width="5"/><circle cx="${tip[0] + 3}" cy="${tip[1] - 9}" r="5" fill="#fff4c8"/><circle cx="${w[0]}" cy="${w[1]}" r="22" fill="#c89c48" stroke="${INK}" stroke-width="5"/><circle cx="${w[0] + 5}" cy="${w[1] - 6}" r="6" fill="#fff4c8"/>`);
  const o = { at: [140, 500], scale: 1.36 }, R = O.orac(C, 'oracle', { torso: 18, head: 2 }, o, { n: g2, f: g1 }); C.raw('<ellipse cx="190" cy="612" rx="190" ry="16" fill="#000" opacity="0.5" filter="url(#soft)"/>'); K.lit(C, () => R.draw(), { dx: 7, dy: 5, rim: '#ffe0a0' });
  N.robeFall(C, o.at, o.scale, { dx: 0, dy: 4 });
  return C.svg();
};
