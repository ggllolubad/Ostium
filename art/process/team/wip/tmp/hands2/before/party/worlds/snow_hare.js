// World VIII, the Snow Hare, redrawn (2026-12-22, night). "It came down off the glacier for the moss the vents had thawed.
// It was there when the ice broke." A mountain hare in winter white, bolt upright on its haunches, ears up, the forepaws
// hanging against its chest: listening. Heat and cold struck it at once. The glaze has split where it bends (stifle,
// shoulder, withers, the roots and rims of the ears): plates of char with fire between; hairline crazing runs from those
// places out into the fur. The face is left whole, so the eye, the split lip and the moss can be read.
// The bones, facing right, near side = its right: hip high under the loin, stifle forward at the belly's edge, hock right
// down on the ground at the heel, the long foot flat before it; elbow tucked against the ribs, wrist forward, paw limp.
// Same bones as before (body > head > ears, snare; forelegs; feet). Drawn large, set down at 0.72.
'use strict';
const Q = require('./kit_rime2');
const { E, INK, P, SFig, shag, coat, furMass, lock, glaze, split2, dense, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;
const GY = 790;

function snowHare() {
  const f = new SFig(Q.base(828, 820, { grimeY: 752, inkW: 2, inkHeavy: 4.2, wobble: 1.6, mud: '#4a4e58' }), [262, GY], 0.72); Q.texturesB(f);
  const W = ['#f1f5f5', '#d3dce0', '#a3b0bc', '#66738a', '#3a4458'], FARP = ['#c3ced5', '#a5b2bd', '#7d8b9b', '#535f74', '#323b4e'];
  f.joint('body', [246, 744]).joint('head', [276, 522], 'body').joint('ear_n', [282, 462], 'head').joint('ear_f', [298, 460], 'head').joint('snare', [282, 534], 'head');
  f.joint('fore_n', [290, 612], 'body').joint('fore_f', [308, 612], 'body').joint('foot_n', [206, 770], 'body').joint('foot_f', [232, 768], 'body');
  const craze = (pts, w = 1.2) => { f.line(pts, w, '#39404e', { op: 0.75 }); f.line(pts.map(p => add(p, [1.2, -1.2])), 0.9, '#ffffff', { op: 0.7 }); };

  // a hind foot, flat on the ice: heel, the long instep, four toes under thick fur, snow balled between them
  const foot = (x0, s, pal, claws) => {
    const X = (u, v) => [x0 + u * s, GY - v * s];
    const o = [X(-5, 5), X(-10, 17), X(-3, 30), X(16, 34), X(36, 26), X(62, 19), X(88, 18), X(108, 21), X(126, 17), X(137, 8), [...X(136, 0), 1], X(104, 0), X(84, 3.5), X(44, 3), X(20, 0), [...X(2, 0), 1]];
    furMass(f, o, { pal, flow: p => norm([1, 0.35]), lie: [1, 0.1], edge: p => p[1] > GY - 6 ? 0 : 5, edgeGap: 9, len: 15, w: 6, gap: 9, cap: 20, quiet: 0.55, look: { shade: 0.4, maxShade: 9 } });
    for (const [u, v] of [[101, 19], [113, 19], [125, 14]]) { f.stroke([X(u, v), X(u + 5, v * 0.55), X(u + 2, 1)], 2.4, INK, { op: 0.8 }); }
    for (const [u, v, L] of claws) { f.part([X(u - 4, v + 2.5), X(u + L * 0.5, v + 1.5), [...X(u + L, v - 4), 1], X(u + L * 0.4, v - 2), X(u - 4, v - 1.5)], { fill: '#4a4240', light: '#a49a90', shade: 0.4, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false }); }
    for (const [u, r] of [[70, 5.5], [92, 7], [109, 5]]) f.part([X(u - r, 1), X(u - r * 0.7, r * 1.1), X(u + r * 0.2, r * 1.4), X(u + r, r * 0.6), [...X(u + r * 1.1, 0), 1]], { fill: '#dbe6ea', shadow: '#7389a0', light: '#ffffff', shade: 0.45, inkW: 1.3, inkHeavy: 1.8, cast: false, hatch: false });
  };
  // a foreleg: the elbow against the ribs, the forearm held forward, the paw hanging from a bent wrist
  const fore = (S, El, Wr, T, pal, far) => {
    const o = [add(S, [-13, 0]), add(S, [12, -4]), add(lerp(S, El, 0.6), [14, 2]), add(El, [16, -12]), add(lerp(El, Wr, 0.6), [0, -11]), add(Wr, [4, -10]), add(Wr, [13, -1]), add(lerp(Wr, T, 0.5), [12, -1]), add(T, [8, -4]), add(T, [3, 7]), add(T, [-6, 5]), add(lerp(Wr, T, 0.5), [-7, 4]), add(Wr, [-7, 9]), add(lerp(El, Wr, 0.5), [0, 11]), add(El, [2, 12]), add(El, [-13, 4]), add(lerp(S, El, 0.5), [-15, 0])];
    furMass(f, o, { pal, flow: p => p[0] < El[0] + 14 ? [0.1, 1] : p[0] < Wr[0] - 4 ? norm([1, 0.25]) : [0.1, 1], lie: [0.5, 1], edge: p => p[1] < Wr[1] + 4 && p[0] < Wr[0] ? 5 : p[0] < Wr[0] - 6 ? 7 : 2.5, edgeGap: 10, len: 14, w: 5.5, gap: 8, cap: 18, quiet: 0.6, open: p => p[1] < S[1] + 12, look: { shade: 0.42, maxShade: 9 } });
    for (const k of [-3, 1.5, 5.5]) f.stroke([add(T, [k - 1, -9]), add(T, [k, -2]), add(T, [k - 0.5, 5])], 2, INK, { op: 0.75 });
    for (const k of [-4.5, 0, 4.5]) f.part([add(T, [k - 1.6, 3]), add(T, [k + 1.6, 3]), [...add(T, [k + 1.5, 12]), 1]], { fill: '#4a4240', shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false });
  };

  f.bone('foot_f'); foot(226, 0.96, FARP, [[133, 9, 11], [128, 5, 10]]);
  f.bone('fore_f'); fore([312, 600], [306, 640], [344, 624], [358, 652], FARP, true);

  // ---- the trunk: a steep long back, deep breast, the belly lost behind the thigh
  f.bone('body');
  // the scut, white, pressed against the ice
  furMass(f, [[196, 734], [178, 728], [160, 738], [152, 756], [160, 774], [180, 778], [200, 768]], { pal: W, flow: () => norm([-1, 0.5]), lie: [-1, 0.4], edge: 9, len: 18, w: 7, gap: 9, cap: 34 });
  const trunk = [[262, 508], [236, 526], [206, 560], [182, 608], [168, 664], [168, 722], [186, 770], [230, 784], [290, 778], [308, 740], [310, 696], [324, 656], [336, 612], [334, 572], [316, 536], [294, 514]];
  const flowT = p => { const t = Math.max(0, Math.min(1, (p[0] - 190) / 140)); return norm([-0.42 + t * 0.62, 1]); };
  furMass(f, trunk, { pal: W, flow: flowT, lie: [-0.2, 1], edge: p => p[0] > 300 && p[1] < 660 ? 12 : p[1] > 750 ? 0 : p[0] < 215 && Math.sin(p[1] * 0.11) > 0.2 ? 22 : 9, edgeGap: 12, len: p => p[0] > 290 ? 26 : 22, w: 8.5, gap: 12, cap: 118, quiet: 0.5, th: [0.24, 0.54, 0.8], look: { maxShade: 24 }, after: D => {
    f.flat([[300, 640], [330, 636], [322, 700], [314, 760], [280, 770], [296, 700]], W[3], { op: 0.55 });   // the belly in the shade of the breast
    for (let i = 0; i < 12; i++) f.stroke([[322 - i * 1.5, 652 + i * 9], [306 - i, 660 + i * 9], [296 - i, 672 + i * 9]], 1.8, INK, { op: 0.7 });
    // the shoulder blade and the upper arm under the coat: an edge of shade, not an outline
    for (let i = 0; i < 9; i++) { const t = i / 8, p = [262 - 14 * Math.sin(t * 3) + t * 22, 566 + t * 84]; lock(f, p, norm([-0.5 + t * 0.3, 1]), 24, 9, 3, W[2], 1.8); }
    glaze(f, [[262, 640], [272, 646, 1], [266, 656], [256, 650, 1]], { cell: 9, heat: () => 0.6, flow: flowT }); glaze(f, [[286, 566], [304, 578, 1], [302, 600], [312, 618, 1], [290, 636], [280, 624, 1], [264, 612], [272, 588, 1]], { cell: 13, flow: flowT, heat: p => 0.95 - E.len(sub(p, [288, 600])) / 48 });
    craze([[266, 606], [250, 612, 1], [240, 602, 1], [224, 610]]); craze([[250, 612], [246, 632, 1], [234, 644]]); craze([[302, 580], [314, 570, 1], [324, 574]]); craze([[288, 636], [284, 654, 1], [294, 668]]);
    glaze(f, [[214, 586], [232, 594, 1], [226, 612], [230, 634, 1], [212, 652], [198, 640, 1], [184, 650], [184, 620, 1], [202, 604]], { cell: 12, flow: flowT, heat: p => 0.8 - E.len(sub(p, [212, 622])) / 50, ice: 0.12 });
    split2(f, [[224, 632], [236, 640], [246, 644], [254, 636]], 2.2, { glowOp: 0.12, lipCol: '#fff', root: true }); craze([[200, 646], [198, 668, 1], [208, 684]]);
  } });

  // ---- the near thigh: hip to stifle to hock, folded hard; the shank lies along the foot
  const thigh = [[196, 666], [234, 644], [276, 654], [310, 684], [330, 716], [324, 744], [294, 760], [254, 770], [222, 782], [192, 780], [174, 752], [176, 702]];
  const flowH = p => norm([-0.55 - (p[1] - 700) * 0.004, 0.75]);
  furMass(f, thigh, { pal: W, flow: flowH, lie: [-0.7, 0.8], edge: p => p[0] > 290 ? 5 : p[1] > 770 ? 0 : 9, edgeGap: 12, len: 21, w: 8, gap: 11.5, cap: 96, quiet: 0.5, th: [0.26, 0.55, 0.8], open: p => p[0] > 214 && p[0] < 262 && p[1] < 668, look: { maxShade: 18 }, after: () => {
    // the shank's muscle: a break of shade from behind the stifle down to the hock
    for (let i = 0; i < 13; i++) { const t = i / 12; lock(f, [296 - t * 92, 738 + t * 20 - Math.sin(t * 3.1) * 16], norm([-0.8, 0.6]), 20, 8, -3, W[2 + (i % 3 === 0 ? 1 : 0)], 1.9); }
    glaze(f, [[286, 668], [306, 686, 1], [324, 712], [322, 738, 1], [298, 756], [276, 758, 1], [240, 768], [262, 750, 1], [282, 740], [286, 724, 1], [270, 716], [280, 700, 1], [254, 684], [240, 664, 1], [268, 680, 1]], { cell: 13, flow: flowH, heat: p => 1.05 - E.len(sub(p, [300, 714])) / 42 });
    split2(f, [[250, 680], [236, 690], [226, 706], [208, 712]], 2.6, { glowOp: 0.15, lipCol: '#fff', root: true }); craze([[226, 706], [228, 722, 1], [218, 736]]); craze([[238, 700], [234, 718, 1], [218, 726]]); craze([[290, 744], [270, 750, 1], [262, 744]]);
  } });
  // winter coat coming away in clumps, stiff with rime
  Q.icicles(f, [[178, 704], [184, 716]], 2, 9, 14); 

  f.bone('foot_n'); foot(198, 1.06, W, [[133, 10, 13], [130, 5, 7]]);   // the second claw broken short
  f.line([[336, 779], [340, 783], [338, 786]], 1.2, '#e8ecec', { op: 0.8 });
  f.bone('fore_n'); fore([288, 610], [276, 654], [322, 644], [338, 676], W, false);

  // ---- the head, held level and turned to the company
  f.bone('head');
  const head = [[362, 500], [352, 486], [334, 470], [312, 456], [290, 450], [268, 458], [252, 480], [248, 508], [262, 532], [286, 542], [312, 540], [336, 536], [352, 528], [362, 516]];
  const flowF = p => norm([-1, (p[1] - 492) * 0.012 + 0.12]);
  furMass(f, head, { pal: W, flow: flowF, lie: [-1, 0.1], edge: p => p[0] > 322 ? 1.5 : p[1] > 520 ? 11 : p[0] < 262 ? 10 : 5, edgeGap: 9, len: p => 7 + (360 - p[0]) * 0.13, w: 5, gap: 8, cap: 82, quiet: 0.6, stray: 0.25, th: [0.3, 0.62, 0.86], look: { maxShade: 14 }, after: () => {
    // cheek: the long fur behind the jaw standing off it
    for (let i = 0; i < 9; i++) { const t = i / 8; lock(f, [292 - t * 6 - 12 * Math.sin(t * 3.1), 500 + t * 36], norm([-1, 0.5]), 18, 7, 3, W[2], 1.7); }
    f.flat([[318, 474], [342, 484], [354, 498], [340, 502], [322, 494]], W[2], { op: 0.45 });   // the side of the muzzle below the bridge
    f.stroke([[338, 480], [350, 490], [357, 499]], 2.4, '#ffffff', { op: 0.8 });
    for (let i = 0; i < 7; i++) f.stroke([[318 + i * 4, 536 - i], [322 + i * 4, 529 - i], [328 + i * 4, 526 - i]], 1.5, INK, { op: 0.6 });
    // singed along the far lip: stubs where the whiskers were
    glaze(f, [[340, 520], [352, 518, 1], [358, 524], [346, 534], [330, 536, 1], [328, 528]], { cell: 8, flow: flowF, heat: () => 0.55 });
    craze([[330, 530], [318, 524, 1], [308, 530]], 1); craze([[262, 520], [272, 512, 1], [270, 500]], 1);
  } });
  // the eye: large, set high and to the side; lids drawn down against the glare, amber, long pupil
  { const c = [312, 487], F = pts => pts.map(p => add(c, rot([p[0] * 0.86, p[1] * 0.92], 0.2)));
    f.flat(F([[-19, 1], [-11, -11], [4, -14], [16, -7], [20, 4], [8, 12], [-8, 11]]), W[3], { op: 0.6 });
    f.flat(F([[-14, 1], [-7, -6.5], [4, -7.5], [12, -3], [15, 3.5], [6, 8.5], [-6, 8]]), '#15100e');
    f.flat(F([[-9, 1], [-4, -5], [5, -6], [10.5, -1], [10, 4], [3, 7], [-5, 6]]), '#5c3a1a'); f.flat(F([[-6, 3], [2, 5.8], [9, 3.4], [6, 1.5], [-3, 1]]), '#9a6a30', { op: 0.75 });
    f.flat(F([[-3, 0], [1, -5.6], [5, -3], [4.4, 3], [0, 5]]), '#0a0706'); f.flat(ell(F([[5.6, -3]])[0], 2.2, 1.7, 0, 8), '#ffffff');
    f.part(F([[-19, 0], [-12, -9], [2, -13], [14, -7.5], [19, 3.5], [13, -2.4], [4, -5.4], [-6, -4.4], [-13, 1]]), { fill: '#b7c2ca', shadow: W[3], light: '#fff', shade: 0.4, inkW: 1.5, inkHeavy: 2.2, cast: false, hatch: false });
    f.line(F([[-17, 3], [-22, 7]]), 1.6, INK, { op: 0.8 }); f.line(F([[16, 5], [22, 8.5]]), 1.6, INK, { op: 0.8 }); f.line(F([[-11, 10.5], [2, 12.4], [13, 9]]), 1.2, INK, { op: 0.5 });
    for (const k of [-9, -3, 3, 9]) f.line(F([[k, -11 + Math.abs(k) * 0.2], [k + 3, -16 + Math.abs(k) * 0.2]]), 1.2, '#ffffff', { op: 0.9 }); }   // rime on the lashes
  // nose: a slit nostril, the lip cleft below it, the mouth shut on a tuft of moss
  f.part([[351, 496], [359, 498], [364, 505], [362, 511], [354, 511], [350, 505]], { fill: '#6a4a4a', shadow: '#2c1c20', light: '#a98482', shade: 0.4, inkW: 1.4, inkHeavy: 1.8, cast: false, hatch: false });
  f.line([[353, 502], [358, 505], [361, 503]], 1.8, '#120a0c'); f.line([[358, 511], [357, 518], [352, 523]], 1.8, INK); f.line([[357, 518], [361, 516]], 1.2, INK);
  f.line([[354, 524], [342, 529], [330, 528]], 1.8, INK, { op: 0.9 });
  for (const [x, y, dx, dy, c] of [[350, 526, 10, 20, '#46592c'], [346, 527, 3, 24, '#5f7436'], [354, 524, 16, 12, '#6d8242'], [342, 528, -4, 17, '#46592c'], [352, 526, 13, 4, '#7d9150'], [348, 527, 7, 14, '#87995a']]) { f.stroke([[x, y], [x + dx * 0.5, y + dy * 0.35], [x + dx, y + dy]], 4.4, INK, { op: 0.9 }); f.stroke([[x, y], [x + dx * 0.5, y + dy * 0.35], [x + dx * 0.95, y + dy * 0.95]], 3, c); for (const t of [0.4, 0.7]) f.line([[x + dx * t, y + dy * t * 0.9], [x + dx * t + 4, y + dy * t * 0.9 + 1.5]], 1.2, c); }
  for (const [a, b] of [[[346, 511], [386, 500]], [[344, 514], [388, 513]], [[346, 517], [382, 527]]]) { const m = add(lerp(a, b, 0.5), [2, -3]); f.line([a, m, b], 1.3, '#2a2c34', { op: 0.8 }); f.line([add(a, [2, -1]), add(m, [0, -1.2]), add(b, [0, -1])], 1.4, '#f4f8f8', { op: 0.95 }); for (const t of [0.55, 0.75, 0.95]) f.line([lerp(a, b, t), add(lerp(a, b, t), [3, -4])], 1, '#fff', { op: 0.9 }); }   // whiskers furred with hoar
  for (const p of [[342, 510], [340, 515], [345, 507]]) f.flat(ell(p, 1.3, 1.3, 0, 6), INK, { op: 0.8 });

  // ---- the snare: a brass-wire noose bitten into the neck fur, its broken end and the peg that held it
  f.bone('snare');
  { const n = [[250, 518], [262, 534], [282, 545], [304, 548], [320, 543]]; f.line(n.map(p => add(p, [0, 2])), 4.4, INK, { op: 0.85 }); f.line(n, 2.2, '#b09a68'); f.line(n.map(p => add(p, [0.6, -0.7])), 0.9, '#efe2b4', { op: 0.9 });
    f.stroke([[288, 548], [294, 560], [292, 578]], 3.4, '#6a1812'); f.stroke([[274, 543], [277, 556], [275, 566]], 2.8, '#7a1a14'); f.stroke([[306, 549], [309, 558], [307, 564]], 2.4, '#6a1812');   // where it has cut in, frozen
    const kt = [262, 535]; f.line(ell(kt, 5.5, 4, 0.4, 10).concat([ell(kt, 5.5, 4, 0.4, 10)[0]]), 3.6, INK); f.line(ell(kt, 5.5, 4, 0.4, 10).concat([ell(kt, 5.5, 4, 0.4, 10)[0]]), 1.8, '#b09a68');
    const t = [[260, 539], [246, 566], [250, 604], [238, 648], [226, 690], [230, 714]]; f.line(t, 3.4, INK); f.line(t, 1.7, '#b09a68');
    const c = [230, 716]; f.part([[c[0] - 6, c[1]], [c[0] + 5, c[1] - 2], [c[0] + 7, c[1] + 24], [c[0] + 3, c[1] + 40, 1], [c[0] - 3, c[1] + 26]], { fill: '#6b5236', shadow: '#2c2016', light: '#a98a5e', shade: 0.42, inkW: 1.6, inkHeavy: 2.4 }); f.line([[c[0] - 1, c[1] + 4], [c[0] + 1, c[1] + 26]], 1.1, INK, { op: 0.6 }); f.line([[c[0] - 7, c[1] + 6], [c[0] + 7, c[1] + 4]], 3.4, INK); f.line([[c[0] - 6, c[1] + 6], [c[0] + 6, c[1] + 4]], 1.7, '#b09a68');
    for (const [p, d] of [[[270, 536], [-0.3, 1]], [[290, 542], [0, 1]], [[308, 544], [0.2, 1]], [[256, 524], [-0.5, 1]]]) for (const [k, c] of [[-4, 2], [4, 1], [0, 0]]) lock(f, add(p, [k, -6]), norm(d), 13, 6, 2, W[c], 1.7); }   // fur closing over it

  // ---- the ears: a rolled stem opening into a long spoon; the back furred, the hollow in shade, black tips
  const ear = (B, T, w, pal, near) => {
    const d = norm(sub(T, B)), n = [-d[1], d[0]], L = E.len(sub(T, B)), q = (t, u) => add(lerp(B, T, t), mul(n, u * w));   // n: toward the front (right)
    const prof = [[0, 0.3], [0.14, 0.27], [0.3, 0.42], [0.5, 0.54], [0.7, 0.5], [0.86, 0.34]];
    const back = prof.map(([t, u]) => q(t, -u)), front = prof.map(([t, u]) => q(t, u * 0.86));
    const notch = near ? [q(0.7, 0.42), [...q(0.645, 0.18), 1], [...q(0.6, 0.47), 1]] : [];
    const o = [...back, [...q(1, 0.02), 1], ...front.slice(4).reverse().filter((_, i) => !near || i < 1), ...notch, ...front.slice(0, near ? 4 : 4).reverse()];
    furMass(f, o, { pal, flow: () => add(d, mul(n, -0.12)), lie: d, edge: p => (E.len(sub(p, B)) < L * 0.2 ? 6 : 2.5), edgeGap: 10, len: 13, w: 4.6, gap: 8, cap: w * 0.8, quiet: 0.6, stray: 0.2, look: { shade: 0.4, maxShade: 8 }, after: () => {
      const hol = [q(0.1, 0.06), q(0.3, 0.0), q(0.55, -0.02), q(0.8, 0.06), q(0.88, 0.14), q(0.72, 0.36), q(0.5, 0.4), q(0.3, 0.3), q(0.12, 0.17)]; f.flat(hol, near ? '#7b5f60' : '#5e4a52'); f.flat([q(0.12, 0.08), q(0.35, 0.03), q(0.6, 0.02), q(0.8, 0.09), q(0.6, 0.14), q(0.35, 0.14)], '#3c2b33', { op: 0.8 });
      f.stroke([q(0.2, 0.2), q(0.5, 0.3), q(0.76, 0.26)], 2, '#b08c88', { op: 0.7 }); f.line([...hol, hol[0]], 1.4, INK, { op: 0.75 });
      for (let i = 0; i < 7; i++) f.stroke([q(0.12 + i * 0.05, -0.02), q(0.19 + i * 0.055, 0.12), q(0.24 + i * 0.06, 0.17)], 2, pal[0], { op: 0.95 });   // the long hairs that guard the ear
      f.flat([q(0.8, -0.8), q(0.84, 0), q(0.79, 0.8), q(1.1, 0.8), q(1.1, -0.8)], '#17141a'); for (let i = 0; i < 9; i++) f.stroke([q(0.73 + (i % 3) * 0.03, -0.42 + i * 0.1), q(0.8, -0.4 + i * 0.1), q(0.88, -0.32 + i * 0.08)], 3, '#17141a'); f.stroke([q(0.84, -0.18), q(0.92, -0.12), q(0.98, -0.02)], 1.8, '#5d6172');
      glaze(f, near ? [q(0.02, -0.5), [...q(0.06, 0.1), 1], q(0.2, -0.06), [...q(0.3, -0.14), 1], q(0.44, -0.2), [...q(0.6, -0.26), 1], q(0.66, -0.7), [...q(0.3, -0.7), 1]] : [q(0.02, -0.5), [...q(0.1, 0.02), 1], q(0.26, -0.12), [...q(0.4, -0.3), 1], q(0.42, -0.7)], { cell: 9, flow: () => d, heat: p => 0.95 - E.len(sub(p, B)) / L * 1.1, ice: 0.1 });
      craze([q(0.62, -0.32), [...q(0.68, -0.18), 1], q(0.76, -0.26)], 1); } });
  };
  f.bone('ear_f'); ear([300, 462], [316, 336], 36, FARP, false);
  f.bone('ear_n'); ear([280, 464], [262, 334], 40, W, true);
  for (const [p, d] of [[[268, 462], [-0.8, -0.6]], [[276, 466], [-0.3, -1]], [[286, 464], [0.2, -1]], [[294, 462], [0.4, -1]]]) for (const [k, c] of [[-4, 2], [3, 1], [0, 0]]) lock(f, add(p, [k, 7]), norm(add(d, [k * 0.04, 0])), 16, 6, 2, W[c], 1.7);   // crown fur over the roots
  f.bone('root');
  f.flat(ell([262, 792], 118, 6, 0, 16), '#1c2230', { op: 0.4 });
  return f;
}

module.exports = { heroes: [{ key: 'snow_hare', name: 'Snow Hare', tier: 'small', w: 600, h: 820, flip: true, build: snowHare }] };
