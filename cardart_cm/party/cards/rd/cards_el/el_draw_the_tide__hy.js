'use strict';
// Riptide (repair 2026-12-22). A beach at night under the moon: he stands in the surf and hauls the water in over his shoulder like a net, both fists full of it, his whole weight against it -> the undertow has the foe by the legs ->
// they go out from under it and it is dragged down the sand toward him, one hand still clawed into the beach.
// Anchor: his two fists; the foe's hem. Layers: sky, sea, sand -> foe -> the water round its legs -> the drawn water -> him -> fists -> foam at his feet.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'water') => {
  const C = hy.card('el_draw_the_tide', { land: [560, 440], course }), cl = '#9cd0e8'; E4.nightSurf(C, {});
  PV.halo(C, [330, 400], 330, 0.4, '#a8c4d4');
  const F = PV.cloak(C, { spine: [[560, 520], [466, 508], [372, 470], [292, 392], [252, 328]], w: [84, 92, 92, 86, 44], k: 1.12, face: 1, head: -8, L: [760, 200], lit: '#c8dcec', eyes: 'wide', seed: 6, glow: 0.26, hem: false, shadow: false, far: { sh: [330, 400], el: [410, 372], wr: [462, 316], hand: 'open' }, near: { sh: [262, 420], el: [172, 486], wr: [112, 566], hand: 'open' } }); (C._foes = C._foes || []).push(F.outline);
  // furrows its hand leaves in the sand
  for (const d of [-14, 0, 13]) C.raw(`<path d="M${40 + d},${584 + d * 0.5}Q${70 + d},${582 + d * 0.5} ${104 + d},${572 + d * 0.5}" stroke="#1a1814" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  // the shallows he stands in, running back off the sand
  const sw = [[486, 622], [520, 566], [570, 520], [640, 498], [760, 486], [900, 478], [1140, 470], [1140, 640], [480, 640]], id = 'sw' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c7088"/><stop offset="1" stop-color="#0e3040"/></linearGradient>`); C.raw(`<path d="${smooth(sw, true, 0.6)}" fill="url(#${id})" opacity="0.94"/>`); const r = PV.rng11(5); for (let i = 0; i < 40; i++) { const x = 590 + r() * 540, y = 500 + r() * 100, w = 24 + r() * 70; C.raw(`<path d="M${f(x)},${f(y)}q${f(w / 2)},${r() < 0.5 ? 5 : -5} ${f(w)},-2" stroke="${r() < 0.55 ? '#a8dcec' : '#0a2430'}" stroke-width="2.2" fill="none" opacity="0.6"/>`); } A.foamEdge(C, sw.slice(0, 6), [5, 9, 12, 10, 8, 5], { seed: 6, spread: 34, n: 140 });
  const sc = 1.0, hp = [948, 380], f1 = [770, 262], f2 = [812, 226], R = M.mage(C, { torso: -34, head: 24 }, { at: hp, scale: sc, mirror: true, course, legs: { n: { a: [826, 566] }, f: { a: [1010, 560] } } }, { n: { to: f1, grip: 128, bend: 1, len: 1.12 }, f: { to: f2, grip: 128, bend: 1, len: 1.15 } });
  // the drawn water: ropes of it gathered in his fists, spreading out to lap the foe's legs, its slack falling behind his hands
  const net = (h, end, w, sd, list) => { const pts = [h, [h[0] - 70, h[1] + 92], [(h[0] + end[0]) / 2 - 10, (h[1] + end[1]) / 2 + 74], end], cv = PV.curve(pts, 60), at = (t, y = 0) => { const i = Math.max(0, Math.min(60, Math.round(t * 60))), a = cv[Math.max(0, i - 1)], b = cv[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = 0.1 + 0.9 * Math.pow(t, 0.8); return [cv[i][0] - (b[1] - a[1]) / l * y * k, cv[i][1] + (b[0] - a[0]) / l * y * k]; }; M.warp(C, () => { M.strands(C, at, w, list, { seed: sd }); }, { freq: '0.02', scale: 14, seed: sd }); return at; };
  R.shadow(925, 590, 170); R.farArm(); net(f2, [604, 520], 96, 8, [[-0.6, -0.9, 0, 1, 0.2], [0, 0.1, 0, 1, 0.24], [0.6, 0.8, 0, 0.96, 0.18]]); R.top('f', ['hand']); R.draw({ far: false }); const at = net(f1, [520, 556], 118, 4, [[-0.8, -0.95, 0, 0.98, 0.18], [-0.3, -0.35, 0, 1, 0.24], [0.3, 0.3, 0, 1, 0.22], [0.8, 0.9, 0, 0.95, 0.16], [0, 0.55, 0.3, 0.9, 0.1], [-0.55, 0, 0.35, 0.92, 0.09]]);
  for (let i = 0; i < 34; i++) { const t = 0.15 + r() * 0.85, p = at(t, (r() - 0.5) * 190); PV.bead(C, p, 2 + r() * r() * 7, [-0.5, 1], { long: 1.6 }); }
  R.top('n', ['hand']); R.eye(); R.veins('n');
  // it has the foe by the legs
  net([610, 470], [452, 566], 70, 12, [[-0.7, -0.5, 0, 1, 0.2], [0.1, 0.3, 0, 0.96, 0.26], [0.7, 1, 0, 0.9, 0.18]]); A.foamEdge(C, [[438, 520], [470, 556], [476, 592]], [4, 13, 7], { seed: 21, spread: 26, n: 60 });
  A.foamEdge(C, [[492, 606], [560, 592], [640, 600], [716, 588]], [8, 20, 18, 6], { seed: 9, spread: 40 }); A.foamEdge(C, [[772, 592], [826, 598], [880, 592]], [4, 11, 4], { seed: 12, spread: 22, n: 50 }); A.foamEdge(C, [[956, 586], [1004, 592], [1052, 584]], [4, 10, 4], { seed: 14, spread: 22, n: 50 });
  return C.svg();
};
