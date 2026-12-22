'use strict';
// Astrolabe (el-p1, 2026-12-22). The flat roof of an observatory under a sky full of stars. A great engraved astrolabe hangs from its shackle; feet braced, he
// hauls the inner rings round with both hands -> the course wakes in the metal and runs along every band.
// Drawn with him at the left and turned over at the end. Layers: sky, dome, parapet -> beam, chain -> far halves of the rings -> far hand -> near halves -> the course -> him -> near hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_brass_bands', { land: [720, 300], course }), cl = M.CC[course][3], c = [742, 318], R = 226; E5.starRoof(C); M.light(C, course, c, 440, 0.55);
  PV.fbar(C, [[380, 14], [1140, 8]], 30, { pal: { base: '#5a4430', dark: '#140d08', lite: '#a08468', edge: '#d8c8b0' }, t: 8, grain: 7, seed: 4 });
  const T = E5.astrolabe(C, c, R, course, { turn: 22 }); T.shackle(18); T.back(); T.run(1, 3.5, 5.9, 8); T.whole(0); T.run(0, 3.6, 6.9, 10); T.run(0, 0.9, 2.5, 9);
  const s = 0.98, o = { at: [336, 316], scale: s, course, legs: { n: { a: [250, 566] }, f: { a: [436, 558] } } }, gN = T.P(1, 2.72), gF = T.P(1, 3.75), m = M.mage(C, { torso: 24, head: -6 }, o, { n: { to: [gN[0] - 6, gN[1]], grip: 70, bend: 1, len: 1.3 }, f: { to: gF, grip: -50, bend: -1, len: 1.36 } });
  T.whole(3); T.run(3, 0.4, 3.6, 7); T.front(); T.run(2, 0.3, 2.8, 8); T.run(1, 0.35, 2.3, 9);
  // the rule across the innermost ring, with its two sights
  { const a = 34 * Math.PI / 180, l = R * 0.45, e = z => [c[0] + Math.cos(a) * l * z, c[1] + Math.sin(a) * l * z], BR = { col: '#b0842f', dark: '#2c1c06', lite: '#fff0b8', w: 3.4, lx: -1 }; A.tube(C, [e(-1.04), e(-0.3), e(0), e(0.3), e(1.04)], 13, 13, BR); for (const z of [-0.6, 0.6]) A.tube(C, [[e(z)[0] + 8, e(z)[1] - 14], [e(z)[0] - 7, e(z)[1] + 12]], 9, 9, BR); C.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="17" fill="#c8982f" stroke="#120a04" stroke-width="4"/><circle cx="${c[0] - 4}" cy="${c[1] - 5}" r="6" fill="#fff0b8"/>`); }
  E5.shadow(C, 350, 586, 170, 13); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, c, 560, 1, cl), { op: 0.9, edge: [-18, -6] }); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n'); m.veins('f');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
