'use strict';
// Ring the Helm (helper C, 2026-12-22). A bell founder's shed, close. His mace has just struck a foe's round, bell-ribbed sallet on the brow -> the iron rings: the dust stands round it in shivering rings, and round the new bell behind it -> the foe claps a hand to the helm, its other hand lets the axe go, it sinks.
// Anchor: the mace head on the helm. Layers: shed, bell, its rings -> foe -> helm, rings -> him, mace.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_bw7'), F3 = require('../parts_fix3'), F7 = require('../parts_fix7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_ring_the_helm', { land: [500, 210] }), L = [940, 500], lit = '#ffc684', T = Z.bellShed(C);
   X.greatBell(C, [936, 76], 300, 150, -7, { e: 0.2, seed: 5 }); F3.yoke(C, 934, 20, 48, 58, { over: true }); Z.ringing(C, [950, 246], 180, 190, { n: 3, step: 0.12, from: -70, to: 62, seed: 9, op: 0.5, w: 4 }); void T;
  const c = [656, 288];
  { const k = 1.3, M = Y.foe(C, [[740, 860], [736, 720], [718, 590], [686, 470], [672, 430]], k, -1, { L, lit, seed: 8, eyes: 'none', shadow: false });
M.axe([606, 520], [520, 588], [440, 520], 158, 96, 62, -1, 70);
    const H = () => Z.bend(C, () => F7.bellSallet(C, [643, 284], 0.94, 3, -1, { lit }), (x, y) => { const d = Math.hypot(x - 548, y - 206), e = Math.exp(-d * d / 3400); return [x + 20 * e, y + 8 * e]; });
    for (const [dx, o] of [[-15, 0.22], [15, 0.22], [-8, 0.32], [8, 0.32]]) { C.raw(`<g transform="translate(${dx},0)" opacity="${o}">`); H(); C.raw('</g>'); } H();
    for (const q of [[[572, 212], [592, 219], [612, 212]], [[570, 226], [584, 242], [602, 250]], [[580, 196], [594, 182], [610, 177]]]) { Z.line(C, q, 6, '#08090a', 0.95); Z.line(C, q.map(e => [e[0] - 2, e[1] - 2]), 2.4, '#fff0d0', 0.85); }
    M.arm([820, 540], [900, 436], [822, 330], 'open', true); Z.spaulder(C, [826, 456], 1.62, -1, 20, { lit }); }
  Z.ringing(C, c, 168, 176, { n: 5, step: 0.13, from: -178, to: 8, seed: 3, w: 6 });
  const R = W.him(C, { torso: 14, head: -4 }, { at: [-44, 640], scale: 1.36, feet: { n: [-80, 940], f: [80, 940] } }, { n: { to: [238, 404], len: 1.25, bend: 1, mace: true, grip: -36, maxBend: 104 } }); PV.halo(C, [500, 206], 120, 0.75, '#ffc070'); R.draw();
  R.top('n', ['mace']); F3.haftEnd(C, R, 92, 22); R.top('n', ['hand']); Z.maceOn(C, R, 1.55); Z.spit(C, [566, 200], -120, 70, { n: 8 });
  return C.svg();
};
