'use strict';
// Into the Press (bm-d, 2026-12-22). A cellar cleared for a rite. The caster stood at the back in its ring of lights, sure of itself -> the hook has it by the wide sleeve -> it is dragged out over its own chalk into the crush of shields and raised fists; behind it the lights go out one by one.
// Anchor: the sleeve drawn out to the hook. Light: the ring's lights, right. Layers: cellar, ring, lights -> staff -> bill -> caster, sleeve, horn -> him -> the press in front.
const K = require('../r2kit'), LM = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), A = require('../parts_al'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), V2 = require('../parts_vs2'), { hy, f } = K;
const Z = require('../parts_pv3');
module.exports = () => { const C = hy.card('bm_into_the_press', { land: [560, 260] }), lit = '#a8d8ff', L = [900, 330], c = Z.brickCellar(C, { L: [1.2, 0.5, 2.6] }), G = (x, z) => c.P(x, 0, z), O = [1.24, 2.35], R0 = 0.72; LM.pressRing(C, G, O, R0, [172, 214]);
  const st = [[70, 1], [28, 1], [-8, 1], [-44, 1], [-82, 0], [108, 1], [142, 0], [-122, 0]].map(([a, on]) => [G(O[0] + Math.cos(a * Math.PI / 180) * R0 * 1.02, O[1] + Math.sin(a * Math.PI / 180) * R0 * 1.02), on]).sort((a, b) => a[0][1] - b[0][1]); for (const [p, on] of st) if (p[1] < 480) B2.stub(C, p, 0.6 + (p[1] - 380) / 260, on, { dir: -1 });
  const F = { L, lit, glow: 0.13, rimW: 4, shadow: false }, M0 = B2.F0(C, F); PV.fbar(C, [[940, 420], [1000, 290], [1060, 150]], 17, { pal: { base: '#4a3a34', dark: '#120c0c', lite: '#a08c80', edge: '#d8ecff' }, t: 5, grain: 6 });
  const b = BM.bill(C, [24, 150], [620, 306], { side: 1, k: 0.92, hk: 1.55 }), h = b.heel; b.put(); BM.shade(C, 830, 590, 150);
  BM.foeLeg(C, M0, [842, 440], [896, 500], [962, 548], 70, 0.86); BM.foeLeg(C, M0, [820, 450], [774, 520], [742, 582], 168, 0.86);
  const M = Y.foe(C, [[850, 500], [832, 420], [796, 346], [746, 286], [710, 252]], 0.9, -1, { ...F, eyes: 'wide', seed: 5, head: 8, w: [92, 94, 92, 84, 42] }); B2.tails(C, M, [782, 500], [928, 486], 40, 100, { n: 5, seed: 6, bend: -0.4 }); M.arm([800, 300], [896, 330], [950, 262], 'open');
  B2.wideSleeve(C, M, [770, 312], [676, 410], [566, 420], h); b.over(BM.HORN);
  for (const [p, on] of st) if (p[1] >= 480) B2.stub(C, p, 0.6 + (p[1] - 380) / 260, on, { dir: -1 });
  const P = BM.man(C, { at: [176, 392], scale: 0.9, pose: { torso: -8, head: 6 }, feet: { n: [66, 572], f: [306, 572] }, bill: b, n: 0.18, f: 0.72, lit: '#c8dcf0', dx: -5, noBill: true, el: { n: 1 } }); P.putWith(b); C.raw('<g transform="translate(0,-46)">'); require('../parts_lvd').mirrorAxes(() => B2.press(C, F)); C.raw('</g>'); return C.svg(); };
