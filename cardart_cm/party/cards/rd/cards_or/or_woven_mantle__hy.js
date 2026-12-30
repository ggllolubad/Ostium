'use strict';
// Woven Mantle (or_woven_mantle; OT, 2026-12-23). Heavy rain before a town's gate at dusk. Three companions stand close together in it, soaked -> she comes up at their side and flings one great woven mantle round them all, its edge bunched in both her fists -> it lies over all three pairs of shoulders, their faces clear, and falls down over the last one's back.
// Anchor: the mantle. Layers: gate -> mantle's back -> companions -> mantle's front -> her, fists over its edge -> rain.
const { overArm, box, K, Q, N, U, hy, f, line, SOFT, W, PL, S, body } = require('../parts_ort'), W3 = require('../parts_bw3');
module.exports = () => {
  const C = hy.card('or_woven_mantle', { land: [680, 330] }), lit = '#e8eef0'; N.rainGate(C); W3.rain(C, 130, -26, { seed: 3, op: 0.35 });
  const CM = N.castMantle(C, [[290, 306], [364, 262], [430, 232], [500, 208], [580, 232], [640, 218], [720, 200], [800, 226], [880, 212], [940, 214], [996, 246], [1034, 310], [1056, 400], [1080, 520], [1074, 640], [360, 640], [350, 520], [330, 420]]); CM.back();
  const fig = (cls, pose, o, a) => { const R = U.fit(C, cls, pose, o, a); K.lit(C, () => R.draw(), { dx: 5, dy: 6, rim: lit, solid: 1 }); };
  fig('elementalist', { torso: 0, head: 0 }, { at: [888, 590], scale: 1.14, hide: ['book', 'sign'] }, { n: [930, 520], f: [960, 540] }); C._figS = 0;
  fig('bulwark', { torso: 0, head: 0 }, { at: [478, 606], scale: 1.1, hide: ['door', 'mace', 'bedroll'] }, { n: [540, 560] });
  fig('duelist', { torso: 0, head: 0 }, { at: [696, 596], scale: 1.18, hide: ['rapier', 'dagger', 'cape'] }, { n: [760, 540], f: [660, 560] });
  C.raw(`<ellipse cx="150" cy="610" rx="170" ry="12" fill="#000" opacity="0.5" ${SOFT}/>`);
  const gf = [330, 322], gn = [322, 432], lt = { dx: 5, dy: 6, rim: lit }, R = Q.seer(C, { at: [140, 510], scale: 1.3, torso: 10, head: 0, lit: lt }, { n: { to: gn, hand: 'fist', abs: 4, dir: [-0.2, 1] }, f: { to: gf, hand: 'fist', abs: -6, dir: [0, 1] } }); R.draw();
  CM.front([[326, 318], [356, 326], [386, 338], [424, 350], [470, 366], [524, 420], [584, 410], [634, 382], [676, 372], [732, 412], [790, 412], [840, 378], [890, 356], [944, 372], [1000, 380], [1050, 400]], t => 112 + 14 * Math.sin(t * 17) + 130 * Math.exp(-Math.pow((t - 0.05) / 0.1, 2)) + 170 * Math.exp(-Math.pow((t - 0.99) / 0.1, 2)));
  // the front edge, gathered to a thick fold: it runs down through both her fists, pinched in each, swelling between them, and hangs on below
  { const cl = { col: '#b0322c', dark: '#2a0808', lite: '#ffc8a8', w: 6, r: 8, sh: [5, 5] }, edge = [[308, 268], [332, 256], [352, 268], [350, 296], [345, 322], [356, 352], [366, 378], [352, 408], [338, 432], [356, 462], [374, 506], [384, 560], [352, 572], [318, 562], [312, 506], [308, 462], [306, 432], [300, 404], [300, 376], [306, 350], [315, 322], [310, 296]]; body(C, S(edge, 0.7), Object.assign({}, cl, { inside: () => { for (const q of [[[326, 264], [328, 322], [326, 376], [320, 432], [336, 500], [344, 566]], [[340, 268], [335, 322], [346, 378], [328, 432], [356, 506], [366, 562]], [[314, 272], [322, 322], [310, 378], [314, 432], [322, 506], [326, 562]]]) { line(C, q, 5, '#3c0a0a', 0.8); line(C, q.map(p => [p[0] + 4, p[1]]), 2, '#ffb898', 0.5); } } }));
    // creases pulled out of each fist across the cloth
    for (const g of [gf, gn]) for (const [t0, l] of g === gf ? [[14, 80], [30, 92], [48, 74]] : [[-22, 80], [-4, 86], [14, 64]]) { const t = t0 / 57.3, p = k => [g[0] + 20 + Math.cos(t) * l * k, g[1] + Math.sin(t) * l * k + 6 * Math.sin(k * 3)]; line(C, [p(0), p(0.5), p(1)], 6, '#3c0a0a', 0.6); line(C, [p(0), p(0.5), p(0.96)].map(e => [e[0], e[1] - 4]), 2, '#ffb898', 0.45); } }
  overArm(C, R, 'f', box(258, 250, 460, 440), lt); overArm(C, R, 'n', box(190, 372, 460, 540), lt);
  W3.rain(C, 70, -26, { seed: 8, op: 0.4 });
  return C.svg();
};
