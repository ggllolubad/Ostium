// Cloth over a body, for the Oracle and the Alchemist (2026-12-22, art/process/GRADING.md). The first drawings hung the
// Oracle's robe as one upright slab; here the outline has a bust, a waist, a seat and a train, the folds hang from what
// really holds the cloth (belt, seat, knee, the hand that lifts the panel), and the shade follows the body, not the box.
'use strict';
const K = require('../kit');
const { E, INK, chain } = K;
const { add, sub, mul, lerp, mix, ell, lp, rot } = E;
const { split, side } = require('../dirAC');
// light on cloth is a plane with an edge, not a glow: a facet leaning with the fall of the folds, a smaller brighter one in it
function glow(f, c, rx, ry, col, op) {
  const wide = rx > ry, L = (wide ? rx : ry) * 0.86, w = (wide ? ry : rx) * 0.62, F = E.frame(c, wide ? -0.12 : Math.PI / 2 + 0.08, 1);
  const leaf = (k, h, o) => f.flat(F([[-L * k, 0, 1], [-L * k * 0.5, -w * h * 0.7], [L * k * 0.1, -w * h], [L * k * 0.62, -w * h * 0.6], [L * k, w * 0.1, 1], [L * k * 0.5, w * h * 0.55], [-L * k * 0.2, w * h * 0.8]]), col, { op: o });
  leaf(1, 1, op * 0.42); leaf(0.62, 0.5, op * 0.42);
}

// everything draw() puts out, clipped to a region (path string)
function clip(f, d, draw) {
  const i0 = f.out.length, r = draw(), body = f.out.splice(i0).join('\n'), id = f.id('rb');
  f.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  f.raw(`<g clip-path="url(#${id})">${body}</g>`);
  return r;
}
// a hand-shaped shadow plane: a flat dark with the figure's own hatching laid in it
function shadeOn(f, pts, col, op = 0.6, hatch = 0.5) {
  f.flat(pts, col, { op });
  if (hatch) f.flat(pts, `url(#hatch${f.o.seed})`, { op: hatch });
}
// points on the smooth curve through pts
function curve(pts, k = 5) {
  const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))], r = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); }
  r.push(pts[pts.length - 1].slice(0, 2)); return r;
}
// a fold: a tapering trough in shadow, its crease inked, the lit ridge beside it toward the light. ws: width along it
function fold(f, pts, w, o = {}) {
  pts = curve(pts, 4);
  const n = pts.length, L = [], R = [], at = i => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n; i++) {
    const d = E.norm(sub(at(i + 1), at(i - 1))), nn = [-d[1], d[0]], t = i / (n - 1);
    const ww = w * (o.open ? 0.12 + 0.88 * t : Math.sin(Math.PI * (0.06 + 0.88 * t))) / 2;
    L.push(add(pts[i], mul(nn, ww))); R.push(add(pts[i], mul(nn, -ww)));
  }
  const sh = o.shadow || '#0e0a12';
  f.flat([...L, ...R.slice().reverse()], sh, { op: o.op ?? 0.5 });
  if (o.hatch !== false && w > 7) f.flat([...L, ...R.slice().reverse()], `url(#hatch${f.o.seed})`, { op: o.hatchOp ?? 0.5 });
  f.stroke(pts.map((p, i) => lerp(p, R[i], 0.35)), o.core ?? 2.4, sh);
  if (o.lit) { // the lit plane beside the trough: broad and soft, with one firmer edge where the cloth turns
    const wl = i => w * (o.open ? 0.3 + 0.7 * i / (L.length - 1) : Math.sin(Math.PI * (0.08 + 0.84 * i / (L.length - 1))));
    f.flat([...L, ...L.map((p, i) => add(p, [-wl(i) * 0.95, 0])).reverse()], o.lit, { op: (o.litOp ?? 0.55) * 0.42 });
    f.stroke(L.map((p, i) => add(p, [-w * 0.1 - 1, 0])), o.ridge ?? 2, o.lit, { op: (o.litOp ?? 0.55) * 0.6 });
  }
}

// ------------------------------------------------------------------ the Oracle's robe
// c: { RB, robe, robeD, under, lining, BC, WF, front (skip the closed front's band) }. Draws into skirt, torso and
// robe_front, back to front: the kirtle over the far knee, the near panel, the far panel lifted open by the far hand.
function oracleRobe(f, c) {
  const { RB, robe, robeD, under, lining, BC } = c, S = f.o.seed, T = n => n + S, sh = '#0e0a12', lit = mix(robe, '#c8b4e0', 0.42);
  // ---- the kirtle: her far knee pushes it forward, and it hangs plumb from there
  f.bone('skirt');
  const kir = [[326, 468], [376, 474], [390, 504], [404, 560], [410, 612], [406, 660], [410, 716], [416, 760, 1], [398, 768], [382, 762, 1], [362, 771], [340, 764, 1], [322, 768], [316, 640]];
  const kd = f.part(kir, { fill: under, tex: T('weave'), texOp: 0.5, maxShade: 16, light: '#7a7270' });
  clip(f, kd, () => {
    glow(f, [386, 590], 14, 60, '#a89c96', 0.22);           // the knee and the thigh above it
    fold(f, [[372, 474], [378, 520], [392, 566]], 7, { lit: '#8a807c', op: 0.45 });
    fold(f, [[362, 480], [364, 560], [374, 620], [366, 700], [360, 772]], 12, { lit: '#8a807c', open: true });
    fold(f, [[396, 628], [388, 690], [390, 772]], 13, { lit: '#8a807c', open: true });
    f.stroke([[402, 606], [392, 626], [376, 634]], 2.6, sh, { op: 0.8 }); f.stroke([[406, 622], [396, 642], [388, 650]], 2, sh, { op: 0.7 });   // cloth breaking under the kneecap
    shadeOn(f, [[326, 462], [388, 462], [386, 492], [362, 500], [360, 772], [310, 772]], sh, 0.45, 0.4); // the near panel's shade on it
    f.flat([[310, 744], [340, 738], [372, 746], [420, 736], [420, 780], [310, 780]], '#1e160d', { op: 0.45 });
  });


  // ---- the near panel: stooped back, blousing over the belt, the seat, then the long fall to a short train
  f.bone('skirt');   // the inside of the hem at the back of each lobe, seen under its front edge
  f.part([[196, 744], [240, 752], [300, 750], [346, 742], [344, 764], [306, 766], [258, 767], [204, 768]], RB({ fill: '#15101a', cast: false, hatch: false }));
  const near = [[296, 316], [254, 332], [228, 360], [216, 398], [214, 428], [217, 454], [221, 472], [211, 494], [199, 522], [194, 552], [197, 588], [196, 640], [186, 696], [168, 744], [148, 768, 1], [168, 776], [190, 771], [203, 762, 1], [218, 772], [240, 775], [258, 764, 1], [272, 772], [292, 774], [306, 762, 1], [320, 770], [336, 768], [346, 758, 1], [348, 690], [354, 610], [360, 548], [358, 504], [350, 474], [358, 448], [369, 420], [366, 396], [352, 366], [338, 330]];
  const cuts = [['skirt', side([296, 440], [0, 1])], ['torso', side(BC, [0, -1])]];
  split(f, () => {
    const d = f.part(near, RB({ maxShade: 13, light: lit }));
    clip(f, d, () => {
      const F = (pts, w, o = {}) => fold(f, pts, w, Object.assign({ lit }, o));
      // form: the seat and the near thigh round toward the light, the front turns away from it
      glow(f, [216, 534], 30, 54, '#a698b4', 0.3); glow(f, [252, 580], 20, 90, '#a698b4', 0.2);
      shadeOn(f, [[322, 474], [366, 474], [366, 780], [300, 780], [312, 700], [316, 640], [326, 560], [326, 510]], sh, 0.6, 0.55);
      shadeOn(f, [[222, 590], [204, 612], [200, 660], [190, 704], [172, 748], [196, 760], [208, 700], [220, 640]], sh, 0.34, 0.4);   // under the seat
      // the long folds: hung from the belt and the seat, opening into the lobes of the hem
      F([[234, 482], [230, 506], [236, 556], [234, 610], [220, 680], [203, 768]], 26, { open: true, op: 0.62 });
      F([[272, 482], [276, 540], [284, 610], [278, 700], [262, 770]], 24, { open: true, op: 0.62 });
      F([[306, 484], [306, 540], [312, 620], [310, 700], [306, 768]], 15, { open: true });
      F([[212, 598], [206, 660], [188, 716], [172, 760]], 9, { op: 0.45 });
      F([[254, 536], [258, 600], [250, 668]], 5, { op: 0.35 }); F([[252, 690], [244, 730], [238, 772]], 8, { op: 0.45, open: true }); F([[296, 560], [298, 640], [294, 690]], 5, { op: 0.35 }); F([[332, 500], [336, 570], [328, 660]], 7, { op: 0.45 });
      F([[200, 556], [218, 580], [246, 588]], 6, { op: 0.4, ridge: 1.6 });                      // the pull from the seat across to the thigh
      F([[186, 716], [206, 736], [230, 740]], 5, { op: 0.4, ridge: 1.4 }); f.stroke([[272, 700], [286, 712], [302, 706]], 2, sh);
      for (const [x, l] of [[222, 20], [242, 26], [254, 18], [274, 24], [286, 18], [296, 28], [316, 20], [334, 26]]) f.stroke([[x, 478], [x - 1.5, 478 + l * 0.6], [x - 1, 478 + l]], 2.4, sh); // gathers under the rope
      { const q = [[246, 634, 1], [272, 630, 1], [275, 662, 1], [249, 667, 1]];   // a patch let into the thigh, whipped down by lamplight
        f.part(q, RB({ fill: mix(robe, '#6a5a4a', 0.34), light: '#8a7a80', maxShade: 6, inkW: 1, inkHeavy: 1.6, cast: false }));
        for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) { const a = q[k], b = q[(k + 1) % 4], m = lerp(a, b, (i + 0.5) / 4), n = E.norm([a[1] - b[1], b[0] - a[0]]); f.line([add(m, mul(n, -3)), add(m, mul(n, 2.4))], 1.1, '#a898b8', { op: 0.8 }); }
        fold(f, [[266, 628], [264, 648], [262, 670]], 6, { op: 0.45 }); }
      // mud: a tide line climbed up the hem, highest where it drags
      const md = []; for (let x = 140; x <= 380; x += 12) md.push([x, 736 + (x - 160) * 0.05 + (f.r() - 0.5) * 12, 1]); f.flat([...md, [390, 790, 1], [130, 790, 1]], '#1c140c', { op: 0.55 });
      for (let i = 0; i < 16; i++) f.flat(ell([176 + f.r() * 160, 706 + f.r() * 34], 1 + f.r() * 1.6, 1 + f.r(), f.r() * 3, 6), '#3a2c1c', { op: 0.6 });
      // above the belt: the chest under the cloth, the blouse gathered down into the rope
      glow(f, [240, 432], 22, 36, '#a698b4', 0.24); glow(f, [324, 420], 26, 18, '#a698b4', 0.26);
      shadeOn(f, [[370, 418], [366, 440], [356, 474], [330, 474], [342, 446], [330, 436], [350, 430]], sh, 0.5, 0.5);   // under the breast
      shadeOn(f, [[210, 392], [262, 396], [312, 404], [368, 392], [370, 408], [320, 418], [286, 422], [246, 410], [212, 408]], sh, 0.5, 0.45); // the cape's shade
      F([[236, 408], [240, 436], [252, 474]], 7); F([[272, 420], [276, 446], [282, 474]], 8); F([[340, 432], [322, 448], [312, 474]], 7); F([[222, 424], [226, 450], [236, 474]], 5, { op: 0.4 });
      f.stroke([[218, 466], [236, 472], [256, 468]], 2, sh); f.stroke([[290, 468], [312, 473], [336, 467]], 2, sh);     // it bags over the rope
      // the front edge's facing, a sewn band
      if (c.front !== false) { f.line([[346, 482], [351, 520], [352, 560], [345, 640], [339, 700], [338, 762]], 1, mix(robe, '#d8c8e8', 0.45), { dash: '4 3', op: 0.75 }); }
    });
  }, cuts);

  const px = c.WF[0] - 428;   // her fist may be nearer than the first drawing's: the panel leans in from it, its hem staying put
  // ---- the far panel: gripped at the edge and drawn aside, so it hangs in cones from her fist, lining to us
  f.bone('robe_front'); const pi = f.out.length;
  const LN = (o = {}) => Object.assign({ fill: lining, tex: T('weave'), texOp: 0.3, shadow: '#6a5a6a', light: '#efe4c8', maxShade: 12 }, o), ls = '#6a5a62', H0 = [430, 486];
  const pd = f.part([[372, 468], [388, 480], [408, 488], [430, 480], [444, 520], [456, 590], [470, 670], [482, 746, 1], [462, 760], [442, 752, 1], [424, 764], [404, 756, 1], [400, 660], [390, 560]], LN());
  clip(f, pd, () => {
    shadeOn(f, [[368, 464], [388, 480], [394, 540], [402, 640], [414, 770], [392, 770], [380, 560]], '#3a2c3c', 0.5, 0.35);   // shut in against the kirtle
    glow(f, [424, 640], 12, 110, '#fff6dc', 0.4); glow(f, [452, 660], 9, 90, '#fff6dc', 0.32);
    for (const [q, w] of [[[H0, [412, 520], [402, 600], [404, 760]], 13], [[H0, [432, 560], [438, 650], [442, 756]], 16], [[H0, [446, 560], [458, 650], [468, 752]], 9]]) fold(f, q, w, { shadow: ls, lit: '#f4ead0', open: true, op: 0.6, hatchOp: 0.16 });
    f.stroke([H0, [410, 502], [388, 492], [374, 476]], 3, ls); f.stroke([H0, [408, 516], [392, 512], [380, 498]], 2.4, ls);   // slack slung from belt to fist
    // the charts, inked on the lining and broken by its folds: a constellation down each cone, a ruled quadrant, a moon
    const vi = '#3a2a4a', star = (p, r = 3.6) => { f.line([add(p, [-r, 0]), add(p, [r, 0])], 1.2, '#2a1a3a', { straight: true }); f.line([add(p, [0, -r]), add(p, [0, r])], 1.2, '#2a1a3a', { straight: true }); };
    for (const run of [[[416, 548], [424, 572], [414, 596], [422, 622]], [[420, 676], [428, 700], [416, 722], [426, 742]], [[446, 596], [450, 624], [444, 646], [454, 676], [452, 706]]]) { f.line(run, 1, vi, { straight: true, op: 0.7 }); run.forEach((p, i) => star(p, i % 2 ? 2.8 : 3.8)); }
    const qd = [416, 668]; for (const r of [22, 17]) f.line([0, 1, 2, 3, 4].map(i => add(qd, [Math.sin(i * 0.39) * r * 0.6, -Math.cos(i * 0.39) * r])), 0.9, vi, { op: 0.65 });
    f.line([add(qd, [0, -24]), qd, add(qd, [15, 0])], 0.9, vi, { straight: true, op: 0.65 }); for (let i = 1; i < 6; i++) f.line([add(qd, [Math.sin(i * 0.26) * 10.2, -Math.cos(i * 0.26) * 17]), add(qd, [Math.sin(i * 0.26) * 13.2, -Math.cos(i * 0.26) * 22])], 0.8, vi, { op: 0.6 });
    f.flat([[396, 736], [430, 744], [488, 728], [488, 780], [396, 780]], '#3a2a18', { op: 0.35 });
  });
  // the violet face rolls over along the edge, narrow at her fist, turning twice before the hem
  const rd = f.part([[428, 476], [442, 478], [456, 524], [464, 580], [478, 640], [484, 700], [498, 752], [488, 764], [474, 758, 1], [468, 706], [456, 640], [450, 580], [440, 524]], RB({ maxShade: 9, light: lit }));
  clip(f, rd, () => { fold(f, [[438, 486], [450, 548], [460, 610], [472, 690], [484, 764]], 9, { lit, open: true }); f.stroke([[448, 572], [460, 588], [472, 588]], 2, sh); f.flat([[466, 736], [504, 728], [504, 774], [466, 774]], '#1c140c', { op: 0.5 }); });
  if (px) { const k = -0.55 * px / 274, b = f.out.splice(pi).join('\n'); f.raw(`<g transform="matrix(1,0,${k.toFixed(4)},1,${(px - k * 486).toFixed(2)},0)">${b}</g>`); }
}
// the shoulder cape: thrown over a round-backed shoulder, falling in lobes, its hem worn into tears (not cut in points)
function oracleCape(f, c) {
  const { RB, robe } = c, sh = '#0e0a12', lit = mix(robe, '#c8b4e0', 0.42);
  const d = f.part([[298, 310], [264, 320], [236, 338], [216, 366], [206, 400, 1], [215, 405], [222, 398, 1], [230, 408], [242, 411], [250, 402, 1], [255, 414, 1], [268, 416], [280, 412], [286, 420, 1], [292, 407, 1], [308, 410], [322, 406], [328, 398, 1], [336, 404], [352, 400], [364, 390, 1], [372, 374], [368, 352], [350, 328], [324, 313]], RB({ fill: mix(robe, '#000', 0.05), maxShade: 11, light: lit }));
  clip(f, d, () => {
    glow(f, [246, 356], 38, 30, '#a698b4', 0.24);     // the round of the near shoulder
    shadeOn(f, [[330, 312], [380, 330], [380, 410], [316, 412], [320, 380], [332, 350]], sh, 0.5, 0.5);
    shadeOn(f, [[204, 392], [228, 384], [262, 394], [300, 392], [330, 384], [330, 424], [200, 420]], sh, 0.3, 0.4);
    for (const [q, w] of [[[[268, 326], [244, 352], [228, 384], [222, 408]], 9], [[[290, 322], [276, 356], [270, 388], [272, 416]], 12], [[[316, 324], [318, 358], [312, 388], [310, 412]], 12], [[[340, 332], [348, 360], [346, 402]], 9]]) fold(f, q, w, { lit, open: true });
    f.stroke([[262, 322], [288, 334], [318, 330], [338, 322]], 3, sh, { op: 0.8 });  // the hood's weight gathered at the neck
    f.line([[214, 398], [238, 402], [262, 408], [298, 402], [334, 396], [362, 384]], 0.9, mix(robe, '#d8c8e8', 0.4), { dash: '3 3', op: 0.6 }); // a run of darning
  });
  for (const [a, b] of [[[250, 406], [252, 420]], [[287, 416], [285, 428]], [[329, 402], [331, 412]]]) f.line([a, b], 1, sh); // threads
}
// folds on a cloth sleeve: rings of slack crushed into the elbow's crook, a long lit ridge down each half
function sleeveFolds(f, S0, E0, W0, bU, bF, w, robe, inner = 1) {
  const sh = '#0e0a12', lit = mix(robe, '#c8b4e0', 0.42);
  f.bone(bU);
  f.stroke([lp(S0, E0, 0.62, inner * w * 0.46), lp(S0, E0, 0.7, inner * w * 0.12), lp(S0, E0, 0.68, -inner * w * 0.24)], 2.6, sh);
  f.stroke([lp(S0, E0, 0.84, inner * w * 0.48), lp(S0, E0, 0.88, 0), lp(S0, E0, 0.84, -inner * w * 0.3)], 2.8, sh);
  f.bone(bF);
  f.stroke([lp(E0, W0, 0.1, inner * w * 0.46), lp(E0, W0, 0.16, inner * w * 0.05), lp(E0, W0, 0.12, -inner * w * 0.3)], 2.6, sh);
  f.stroke([lp(E0, W0, 0.28, inner * w * 0.44), lp(E0, W0, 0.36, inner * w * 0.08), lp(E0, W0, 0.4, -inner * w * 0.16)], 2.2, sh);
  f.line([lp(E0, W0, 0.2, inner * w * 0.2), lp(E0, W0, 0.3, 0)], 1.2, lit, { op: 0.6 });
}
// a carrion crow with its wings half up, cp: where its feet grip. One body from bill to rump; the wing is an arm with
// its long primaries fanned from the wrist and two rows of coverts laid over their roots, as a real wing is built.
function crow(f, cp) {
  const P = (x, y) => add(cp, [x, y]), A = q => q.map(v => v[2] ? [...P(v[0], v[1]), 1] : P(v[0], v[1])), blk = '#1f1d26', lt = '#66667e', S = f.o.seed;
  const quill = (x, y, a, l, w, fill, o = {}) => { const F = E.frame(P(x, y), a, 1); f.part(F([[0, -w * 0.4], [l * 0.35, -w * 0.62], [l * 0.8, -w * 0.5], [l, -w * 0.05, 1], [l * 0.93, w * 0.34], [l * 0.55, w * 0.62], [0, w * 0.45]]), { fill, light: lt, shadow: '#0a090e', shade: 0.32, inkW: 0.9, inkHeavy: 1.4, cast: false, hatch: false, k: 0.8 }); f.line(F([[2, -w * 0.08], [l * 0.94, -w * 0.04]]), 0.8, '#7c7c94', { op: o.op ?? 0.6 }); if (o.nick) f.line(F([[l * 0.6, w * 0.6], [l * 0.52, w * 0.1]]), 1, '#0a090e'); };
  const wing = (sx, sy, a0, da, L, fill, near) => {
    for (let i = 0; i < 9; i++) quill(sx - 16 + i * 2.2, sy - 24 + i * 3.6, a0 - i * da, L * (1 - 0.05 * Math.abs(i - 1.5) - i * 0.028), 9.5, fill, { nick: i === 2 || i === 5 });
    if (!near) return;
    for (let i = 0; i < 8; i++) quill(sx - 10 + i * 2, sy - 23 + i * 3.7, a0 - 0.08 - i * da, L * 0.44, 9, '#282631');
    for (let i = 0; i < 7; i++) quill(sx - 3 + i * 1.6, sy - 21 + i * 3.9, a0 - 0.14 - i * da, L * 0.24, 8, '#302e3b');
    f.part(A([[sx + 9, sy + 6], [sx + 8, sy - 10], [sx - 2, sy - 26], [sx - 15, sy - 32], [sx - 20, sy - 26], [sx - 8, sy - 17], [sx - 1, sy - 2], [sx - 3, sy + 8]]), { fill: '#2a2833', light: lt, shade: 0.35, inkW: 1.1, inkHeavy: 1.6, cast: false, tex: 'mottle' + S, texOp: 0.4 }); // the arm of the wing: shoulder to wrist
  };
  wing(8, -46, -2.05, 0.105, 64, '#17161d', false);
  for (let i = 0; i < 5; i++) quill(-34, -20 + i * 2.6, 2.72 + i * 0.09, 40 - Math.abs(i - 2) * 3, 9, blk);     // the tail, a short fan
  const body = A([[41, -67], [33, -75], [21, -74], [11, -65], [0, -53], [-20, -39], [-42, -24], [-46, -15], [-36, -8], [-18, 0], [-2, 2], [12, -5], [24, -19], [30, -34, 1], [31, -40], [36, -44, 1], [38, -50], [44, -55]]);
  const d = f.part(body, { fill: '#24222c', light: lt, shadow: '#0c0b11', maxShade: 12, inkW: 1.3, inkHeavy: 2.2, cast: false, tex: 'mottle' + S, texOp: 0.4 });
  clip(f, d, () => { // feathers lying down the breast and neck
    for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) { const q = P(26 - r * 10 - i * 2 + (i % 2) * 3, -42 + r * 6 + i * 6 - 6); f.line([add(q, [3, -3]), q, add(q, [-5, 3])], 1.2, i % 2 ? '#0c0b11' : '#565468', { op: 0.6 }); }
    glow(f, P(24, -67), 12, 7, '#9a9ab4', 0.4);
  });
  for (const [x, y] of [[31, -40], [27, -35], [34, -46]]) f.stroke([P(x - 3, y - 5), P(x + 2, y + 1), P(x + 3, y + 5)], 2, '#0c0b11'); // the shaggy throat
  f.part(A([[42, -56], [54, -54], [63, -50, 1], [52, -49], [42, -50]]), { fill: '#24221f', inkW: 1, cast: false, hatch: false });   // bill, parted
  f.part(A([[38, -68], [50, -69], [62, -64], [70, -56], [71, -51, 1], [63, -57], [54, -57], [40, -56]]), { fill: '#3c3934', light: '#9a958a', shade: 0.4, inkW: 1.1, inkHeavy: 1.7, cast: false, hatch: false });
  f.line(A([[39, -65], [46, -65], [51, -62]]), 1.4, '#14121a'); f.line(A([[53, -66], [62, -61]]), 1, '#b8b2a4', { op: 0.7 });
  f.flat(ell(P(33, -64), 2.6, 2.2, 0, 9), '#050407'); f.line(A([[29, -67], [33, -68], [37, -65]]), 1.3, '#0a090e'); f.flat(ell(P(33.8, -64.8), 0.8, 0.7, 0, 6), '#e4e4ee');
  wing(2, -42, -2.62, 0.115, 80, blk, true);
  for (const dx of [-9, 4]) { // feathered thigh, bare shank, three toes closed over the wood
    f.part(A([[dx - 6, -8], [dx + 6, -8], [dx + 3, 0], [dx - 1, 1]]), { fill: '#24222c', inkW: 1, cast: false, hatch: false });
    f.line(A([[dx + 1, -1], [dx + 2, 5]]), 4, INK); f.line(A([[dx + 1, -1], [dx + 2, 5]]), 2.2, '#4a463e');
    for (const t of [-5, 1, 7]) { f.line(A([[dx + 2, 4], [dx + t, 6], [dx + t + 1, 11]]), 3.4, INK); f.line(A([[dx + 2, 4], [dx + t, 6], [dx + t + 1, 10]]), 1.8, '#4a463e'); }
  }
}
// the near forearm's sleeve on the paths: slack hangs in a bag under the arm down from the mouth at t
function bagSleeve(f, E0, W0, t, drop, RB, robe, S0) {
  const q = (u, o) => lp(E0, W0, u, o), sh = '#0e0a12', lit = mix(robe, '#c8b4e0', 0.42), dn = (p, y) => add(p, [0, y]);
  f.part([q(t - 0.02, -14), dn(q(t - 0.02, 16), 2), dn(q(t - 0.06, 18), drop * 0.8), q(t - 0.2, 6)], { fill: '#120d16', inkW: 1.2, cast: false, hatch: false });
  const u = (k, o) => lp(S0, E0, k, o);
  const d = f.part([...(S0 ? [u(0.5, -20), u(0.8, -21)] : [q(-0.17, -12), q(0.08, -21)]), q(t * 0.6, -21), [...q(t, -19), 1], q(t - 0.03, 2), q(t - 0.06, 18), [...dn(q(t - 0.08, 20), drop), 1], dn(q(t - 0.26, 20), drop * 0.9), dn(q(0.1, 20), drop * 0.4), ...(S0 ? [q(-0.06, 25), u(0.86, 25), u(0.5, 23)] : [q(-0.1, 16)])], RB({ maxShade: 12, light: lit }));
  clip(f, d, () => {
    glow(f, q(0.2, -4), 26, 14, '#a698b4', 0.28);
    shadeOn(f, [q(-0.3, 12), q(0.2, 13), q(t, 10), dn(q(t, 20), drop + 8), dn(q(0, 20), drop + 8)], sh, 0.5, 0.5);
    fold(f, [q(t - 0.06, -12), q(t - 0.16, 6), dn(q(t - 0.24, 20), drop * 0.7)], 8, { lit }); fold(f, [q(t * 0.55, -16), q(t * 0.42, 4), dn(q(t * 0.36, 18), drop * 0.4)], 8, { lit }); fold(f, [q(0.06, -16), q(0.0, 2), q(0.02, 18)], 6, { lit });
  });
  f.line([q(t - 0.008, -17), q(t - 0.04, 2), q(t - 0.07, 18), dn(q(t - 0.09, 19), drop - 3)], 2.4, mix(robe, '#c8b4e0', 0.22));
}
// an upper sleeve set into the shoulder: round over the deltoid (so the arm can turn on its pivot), full over the muscle,
// drawn in above the elbow; gathers run down from the seam, drags are crushed in at the elbow end. sg: which side of the
// line S0 -> E0 faces the light (+1 or -1 along its normal). look: part options, sh/lit: fold colours.
// o.w: [shoulder, belly, end] full widths, o.to: how far down the arm, o.roll: turned back into a roll above the elbow
function sleeve(f, S0, E0, sg, look, sh, lit, o = {}) {
  const [a, b, c] = o.w || [60, 66, 56], to = o.to ?? 0.9, q = (t, u) => lp(S0, E0, t, sg * u), S = f.o.seed;   // u > 0: the lit side
  const pts = [q(-0.2, 2), q(-0.17, a * 0.26), q(-0.05, a * 0.45), q(0.12, a * 0.52), q(to * 0.45, b * 0.52), q(to * 0.75, b * 0.49), q(to, c * 0.5), q(to + 0.04, c * 0.2), q(to + 0.04, -c * 0.22), q(to, -c * 0.5), q(to * 0.75, -b * 0.46), q(to * 0.45, -b * 0.49), q(0.12, -a * 0.5), q(-0.05, -a * 0.43), q(-0.16, -a * 0.24)];
  const d = f.part(pts, Object.assign({}, look, { maxShade: o.maxShade ?? 9 }));
  clip(f, d, () => {
    glow(f, q(0.2, a * 0.2), a * 0.36, a * 0.5, lit, 0.34);
    shadeOn(f, [q(-0.05, -a * 0.26), q(0.2, -a * 0.16), q(to * 0.6, -b * 0.12), q(to + 0.06, -c * 0.2), q(to + 0.1, -c * 0.8), q(0.3, -a * 0.9), q(-0.2, -a * 0.6)], sh, o.shadeOp ?? 0.5, 0.6);
    const F = (p, w, x) => fold(f, p, w, Object.assign({ shadow: sh, lit, op: 0.42, litOp: 0.5 }, x));
    if (o.folds !== false) {
      F([q(-0.1, a * 0.12), q(0.12, a * 0.2), q(0.36, a * 0.1)], 6); F([q(-0.08, -a * 0.1), q(0.18, -a * 0.04), q(0.42, -a * 0.16)], 6); F([q(0.0, a * 0.38), q(0.2, a * 0.36), q(0.34, a * 0.3)], 5);   // gathers from the seam
      F([q(to * 0.98, -c * 0.34), q(to * 0.78, -c * 0.02), q(to * 0.6, b * 0.3)], 8); F([q(to * 1.0, -c * 0.06), q(to * 0.88, c * 0.16), q(to * 0.8, c * 0.42)], 6); F([q(to * 0.74, -b * 0.4), q(to * 0.6, -b * 0.18), q(to * 0.48, 0)], 6);  // drags to the crook
    }
    if (o.over) o.over(q);
  });
  if (o.roll) { // the cloth turned back twice on itself above the elbow, each turn bowed round the arm; the dark mouth under it
    const L = Object.assign({}, look, { maxShade: 6, cast: false, inkW: 1.3, inkHeavy: 2.2 });
    f.flat([q(to + 0.08, c * 0.44), q(to + 0.17, c * 0.24), q(to + 0.17, -c * 0.24), q(to + 0.07, -c * 0.44)], sh, { op: 0.9 });
    for (const [t, w, h] of [[to - 0.07, 1.1, 0.11], [to + 0.015, 1.14, 0.12]]) {
      const r = f.part([q(t, c * 0.5 * w), q(t + h * 0.5, c * 0.535 * w), q(t + h, c * 0.47 * w), q(t + h + 0.035, c * 0.2), q(t + h + 0.035, -c * 0.2), q(t + h, -c * 0.47 * w), q(t + h * 0.5, -c * 0.53 * w), q(t, -c * 0.49 * w), q(t + 0.035, -c * 0.2), q(t + 0.035, c * 0.2)], L);
      clip(f, r, () => { shadeOn(f, [q(t - 0.05, -c * 0.16), q(t + 0.3, -c * 0.22), q(t + 0.3, -c), q(t - 0.05, -c)], sh, 0.45, 0.6); for (const u of [0.34, 0.14, -0.1, -0.3]) f.stroke([q(t + 0.01, c * u), q(t + h * 0.6, c * (u + 0.05)), q(t + h + 0.03, c * (u - 0.02))], 1.8, sh, { op: 0.7 }); });
    }
  }
  return q;
}
// something spilt that ate into the cloth: a ragged splash, darker where it pooled, thin runs under it, a bleached rim
function spill(f, c, r, col, runs = 3) {
  const n = 11, p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, m = r * (0.62 + f.r() * 0.6); p.push(add(c, [Math.cos(a) * m * 1.1, Math.sin(a) * m * 0.72])); }
  const dk = mix(col, '#0a0c06', 0.62), lt = mix(col, '#e4e0a8', 0.45), D = [];
  for (let i = 0; i < runs; i++) { const x = c[0] - r * 0.7 + (i + 0.5) * r * 1.4 / runs, y = c[1] + r * 0.2, l = r * (0.7 + [0.4, 1.7, 0.9][i % 3] * (0.7 + f.r() * 0.5)), w = 1.5 + f.r() * 0.7; D.push([[x - w - 1.4, y], [x - w * 0.7, y + l * 0.6], [x - w - 0.7, y + l * 0.92], [x, y + l + w + 1.6], [x + w + 0.7, y + l * 0.92], [x + w * 0.7, y + l * 0.6], [x + w + 1.4, y]]); }
  for (let i = 0; i < 4; i++) { const a = 2.4 + f.r() * 1.5, m = r * (1.3 + f.r() * 0.9), q = add(c, [Math.cos(a) * m, Math.sin(a) * m]); f.flat(ell(q, 1.2 + f.r() * 1.2, 1 + f.r() * 0.6, a, 7), dk, { op: 0.8 }); }   // thrown to one side
  for (const s of [...D, p]) f.flat(s, dk, { stroke: dk, sw: 2.2 });      // the dark dried edge, drawn round splash and runs together
  for (const s of [...D, p]) f.flat(s, col, { op: 0.9 });
  shadeOn(f, p.map(v => add(lerp(v, c, 0.3), [1.5, 1.2])), dk, 0.45, 0.5);
  f.stroke([p[7], p[8], p[9]].map(v => lerp(v, c, 0.22)), 1.8, lt, { op: 0.8 }); for (const s of D) f.line([lerp(s[1], s[5], 0.3), lerp(s[2], s[4], 0.3)], 1, lt, { op: 0.8 });
}
// the far arm: one wide sleeve from shoulder to mid-forearm, then the bare forearm out of its mouth, down to a fist that has
// the robe's edge bunched in it: cloth stands up out of the thumb's side and creases run from the fingers into the panel
function farArm(f, c) {
  const { RB, robe, robeD, lining, SKN, skin, skinS, SF, EF, WF, B } = c, sh = '#0e0a12', lit = mix(robe, '#c8b4e0', 0.42), S = f.o.seed;
  const u = (t, o) => lp(SF, EF, t, o), q = (t, o) => lp(EF, WF, t, o), el = E.norm(add(E.norm(sub(EF, SF)), E.norm(sub(WF, EF))));
  const pts = [u(-0.12, -14), u(0.2, -23), u(0.6, -24), add(EF, mul([-el[1], el[0]], -23)), q(0.2, -24), [...q(0.4, -26), 1], q(0.46, -8), q(0.44, 12), [...add(q(0.36, 26), [0, 10]), 1], add(q(0.2, 28), [0, 6]), q(-0.02, 27), u(0.72, 24), u(0.3, 23), u(-0.12, 18)];
  split(f, () => {
    const d = f.part(pts, RB({ maxShade: 11, light: lit }));
    clip(f, d, () => {
      shadeOn(f, [u(-0.2, 6), u(0.5, 9), add(EF, mul([-el[1], el[0]], 8)), q(0.5, 8), add(q(0.5, 40), [0, 14]), q(-0.1, 44), u(0.2, 44)], sh, 0.48, 0.5);
      glow(f, u(0.45, -12), 7, 30, '#a698b4', 0.5);
      const F = (p, w, o = {}) => fold(f, p, w, Object.assign({ lit, op: 0.55 }, o));
      F([u(0.02, 6), u(0.3, 2), u(0.6, 8)], 7); F([u(0.74, 22), u(0.86, 4), u(0.9, -16)], 8); F([q(0.02, 24), q(0.06, 4), q(0.02, -16)], 7);
      F([q(0.08, 14), q(0.24, 10), add(q(0.38, 18), [0, 6])], 8, { open: true }); F([q(0.1, -8), q(0.26, -10), q(0.44, -12)], 6, { open: true });
    });
  }, [['upperarm_f', side(EF, mul(el, -1), 22)], ['forearm_f', side(EF, el, 22)]]);
  f.bone('forearm_f');
  f.part([q(0.4, -25), q(0.47, -8), q(0.45, 12), add(q(0.36, 25), [0, 9]), q(0.33, 10), q(0.33, -10)], { fill: '#0c080f', inkW: 1.1, cast: false, hatch: false });      // into the mouth
  f.part(chain([q(0.36, 1), q(0.62, 0), q(0.92, 0)], [25, 24, 19]), SKN({ cast: false, maxShade: 8 }));
  f.stroke([q(0.44, 7), q(0.62, 6), q(0.84, 5)], 1.8, skinS, { op: 0.7 }); f.stroke([q(0.56, -1), q(0.76, -1), q(0.9, -2)], 1.4, skinS, { op: 0.6 });
  f.stroke([q(0.4, -26), q(0.36, -10), q(0.34, 10), add(q(0.34, 25), [0, 9])], 4.4, mix(robe, '#c8b4e0', 0.2)); f.line([q(0.385, -25), q(0.335, -10), q(0.31, 10), add(q(0.31, 24), [0, 8])], 1.2, INK, { op: 0.8 });  // the near lip of the sleeve, turned and hemmed
  f.bone('robe_front');
  { // the edge she holds: gathered up out of the fist, lining and violet face both showing
    const P = (x, y) => add(WF, [x, y]);
    f.part([P(-6, -8), P(-9, -18), P(-3, -27), P(6, -25), P(14, -29), P(25, -22), P(32, -8), P(33, 8), P(29, 20, 1), P(24, 12), P(19, 16, 1), P(17, 0), P(12, -8)], RB({ maxShade: 6, light: lit, cast: false, inkW: 1.3 }));   // it doubles over her knuckles and falls outside the hand
    f.part([P(-5, -10), P(-6, -18), P(-1, -23), P(5, -19), P(9, -10)], { fill: lining, tex: 'weave' + S, texOp: 0.3, shadow: '#6a5a6a', maxShade: 4, inkW: 1, inkHeavy: 1.4, cast: false });
    for (const a of [[[7, -11], [11, -19], [18, -23]], [[12, -10], [20, -14], [26, -4]], [[16, -6], [22, -2], [25, 8]]]) f.stroke(a.map(v => P(v[0], v[1])), 2.4, sh);
  }
  f.bone('hand_f');
  B.grip(f, WF, EF, -Math.PI / 2, 19, skin, { shadow: skinS, tex: 'mottle' + S, quiet: true });
  f.bone('robe_front');
  for (const [a, b, c2] of [[[-13, 16], [-22, 30], [-34, 38]], [[-5, 20], [-11, 40], [-18, 62]], [[2, 21], [0, 46], [0, 72]], [[8, 20], [10, 44], [15, 74]]]) f.stroke([a, b, c2].map(v => add(WF, v)), 3, '#4a3c48', { op: 0.85, taper: 'start' });  // the pull of the cloth out of her fingers
}
// writing done with a cut quill: heavy slanted downstrokes, hairline joins, a swelling on every bowl; it starts where the
// nib is. path: the baseline, h: the height of a small letter
function penScript(f, path, h, col) {
  const P = curve(path, 10), len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + E.len(sub(P[i], P[i - 1])));
  const at = s => { let i = 1; while (i < P.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / Math.max(0.01, len[i] - len[i - 1]), d = E.norm(sub(P[i], P[i - 1])); return { p: lerp(P[i - 1], P[i], t), d, n: [d[1], -d[0]] }; };
  const Q = (s, x, y) => { const a = at(s); return add(add(a.p, mul(a.d, x + y * 0.28)), mul(a.n, y)); }, end = len[len.length - 1];
  let s = h * 0.5, last = null, k = 0;
  while (s < end - h * 0.6) {
    const r = f.r(), start = Q(s, 0, h * 0.95); let out, w;
    if (last) f.line([last, add(lerp(last, start, 0.5), [0, 1]), start], 0.9, col);                                    // the hairline up
    if (r < 0.46) { f.stroke([start, Q(s, 0, h * 0.4), Q(s, 1.4, 0)], h * 0.36, col); out = Q(s, h * 0.24, h * 0.1); w = h * 0.52; }
    else if (r < 0.66) { f.stroke([Q(s, h * 0.35, h), Q(s, -h * 0.05, h * 0.5), Q(s, h * 0.3, 0)], h * 0.36, col); f.stroke([Q(s, h * 0.35, h), Q(s, h * 0.62, h * 0.5), Q(s, h * 0.3, 0)], h * 0.2, col); out = Q(s, h * 0.62, h * 0.6); w = h * 0.86; }
    else if (r < 0.84) { f.stroke([Q(s, h * 0.1, h * 2.1), Q(s, 0, h), Q(s, 1.6, 0)], h * 0.42, col); f.line([start, Q(s, h * 0.5, h * 1.5), Q(s, h * 0.42, h * 2.15), Q(s, h * 0.1, h * 2.0)], 1, col); out = Q(s, h * 0.26, h * 0.1); w = h * 0.62; }
    else { f.stroke([start, Q(s, 0, 0), Q(s, -h * 0.15, -h * 0.95)], h * 0.38, col); f.line([Q(s, -h * 0.15, -h * 0.95), Q(s, -h * 0.55, -h * 0.8), Q(s, h * 0.1, -h * 0.1), Q(s, h * 0.4, h * 0.2)], 1, col); out = Q(s, h * 0.4, h * 0.2); w = h * 0.66; }
    last = out; s += w; if (++k % 4 === 3 && f.r() < 0.7) { last = null; s += h * 0.35; }
  }
  return at(end).p;
}
// the near sleeve on the paths: the upper arm comes down from under the cape, turns at a real elbow, and the forearm rises
// out of it to the mouth at t, where the slack hangs. hem: the cape's lower edge there (what is above it stays covered)
function elbowSleeve(f, S0, E0, W0, t, drop, RB, robe, hem) {
  const u = (k, o) => lp(S0, E0, k, o), q = (k, o) => lp(E0, W0, k, o), sh = '#0e0a12', lit = mix(robe, '#c8b4e0', 0.42), dn = (p, y) => add(p, [0, y]);
  const a = E.norm(sub(S0, E0)), b = E.norm(sub(W0, E0)), out = E.norm(mul(add(a, b), -1)), tip = add(E0, mul(out, 27)), el = E.norm(sub(b, a));
  split(f, () => clip(f, hem, () => {
    f.part([q(t - 0.02, -14), dn(q(t - 0.02, 16), 2), dn(q(t - 0.05, 18), drop * 0.8), q(t - 0.16, 6)], { fill: '#120d16', inkW: 1.2, cast: false, hatch: false });
    const pts = [u(0.3, -20), u(0.74, -21), q(0.13, -20), q(t * 0.6, -21), [...q(t, -19), 1], q(t - 0.02, 2), q(t - 0.045, 18), [...dn(q(t - 0.06, 19), drop), 1], dn(q(t * 0.68, 21), drop * 0.62), dn(q(t * 0.34, 23), drop * 0.18), add(tip, mul(el, 11)), tip, add(tip, mul(el, -10)), u(0.78, 25), u(0.3, 23)];
    const d = f.part(pts, RB({ maxShade: 10, light: lit }));
    clip(f, d, () => {
      shadeOn(f, [q(-0.1, 14), q(0.3, 10), q(t, 8), dn(q(t, 24), drop + 10), dn(q(0.2, 40), drop), add(tip, [0, 14])], sh, 0.5, 0.5);
      shadeOn(f, [u(0.2, 6), u(0.7, 6), u(1.0, 10), tip, u(0.8, 40), u(0.2, 40)], sh, 0.4, 0.5);
      f.flat([q(0.14, -16), q(t * 0.55, -17), q(t - 0.05, -15), q(t - 0.06, -7), q(t * 0.5, -8), q(0.2, -9)].map(p => [...p, 1]), lit, { op: 0.42 });
      const F = (p, w, o = {}) => fold(f, p, w, Object.assign({ lit, op: 0.6 }, o)), crook = q(0.1, -17);
      F([crook, q(0.02, 0), lerp(E0, tip, 0.62)], 8); F([crook, q(0.17, 2), dn(q(0.2, 18), 2)], 8); F([crook, u(0.8, -4), u(0.72, 14)], 7);     // everything creases out of the bend
      F([q(t - 0.05, -12), q(t - 0.13, 6), dn(q(t - 0.19, 19), drop * 0.6)], 8, { open: true });
    });
    f.stroke([add(tip, mul(el, -13)), add(tip, mul(out, 0.5)), add(tip, mul(el, 14))], 3.4, INK);
    const dc = add(E0, mul(out, 15)); for (let i = -2; i <= 2; i++) { const p = add(dc, mul(el, i * 3.6)); f.line([add(p, mul(out, -5)), add(p, mul(out, 5))], 1.1, '#a898b8', { op: 0.85 }); } for (let i = -1; i <= 1; i++) { const p = add(dc, mul(out, i * 3.4)); f.line([add(p, mul(el, -8)), add(p, mul(el, 8))], 1.1, '#8878a0', { op: 0.85 }); }   // darned at the point of the elbow
    f.stroke([q(t - 0.006, -17), q(t - 0.03, 2), q(t - 0.055, 18), dn(q(t - 0.07, 19), drop - 3)], 3, mix(robe, '#c8b4e0', 0.22));
  }), [['upperarm_n', side(E0, mul(el, -1), 26)], ['forearm_n', side(E0, el, 26)]]);
}
// the rope round her waist: it dips across the front of her and climbs out of sight round both sides, inside the robe's own
// outline; the lay of the strands turns with it
function ropeBelt(f) {
  const ln = curve([[220, 463], [228, 470], [246, 477], [276, 482], [308, 482], [338, 478], [360, 471], [371, 463]], 5), n = ln.length - 1, wd = i => 7 + 5.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (i / n - 0.02) / 0.96)));
  f.stroke(ln.map(p => add(p, [1, 7])), 9, '#0e0a12', { op: 0.55 });       // its shadow pressed into the cloth
  const d = f.part(chain(ln, ln.map((_, i) => wd(i)), { steps: 1 }), { fill: '#7a6440', shadow: '#2e2212', light: '#b89e6a', maxShade: 4, inkW: 1.4, inkHeavy: 2.4, hatch: false });
  clip(f, d, () => { for (let i = 1; i < n; i += 1.35) { const k = i | 0, p = lerp(ln[k], ln[Math.min(n, k + 1)], i - k), h = wd(i) * 0.62, s = 5 * Math.sin(Math.PI * i / n) + 1.5; f.stroke([add(p, [-s, h]), p, add(p, [s, -h])], 2.2, '#2e2212'); f.line([add(p, [-s + 2.4, h * 0.3]), add(p, [s + 0.6, -h * 0.7])], 1.1, '#cdb482', { op: 0.6 }); } });
}
// a hand writing with a quill, seen from the back: hand block and curled fingers, middle finger under the shaft; then (over)
// index laid along it and thumb closing from the other side. c: the fist's old centre, el: elbow
function penHand(f, c, look, sk, over) {
  const P = (x, y) => add(c, [x, y]), L = o => Object.assign({}, look, { cast: false, inkW: 1.2, inkHeavy: 2, maxShade: 4 }, o);
  const finger = (pts, w, o = {}) => { const q = curve(pts.map(v => P(v[0], v[1])), 5), n = q.length - 1, e = q[n], d = E.norm(sub(e, q[n - 1])), nn = [-d[1], d[0]], r = w * 0.36, body = chain(q, q.map((_, i) => w * (1 - 0.28 * i / n)), { steps: 1 }), h = body.length / 2;
    f.part([...body.slice(0, h), add(e, add(mul(nn, r * 0.7), mul(d, r * 0.9))), add(e, mul(d, r * 1.3)), add(e, add(mul(nn, -r * 0.7), mul(d, r * 0.9))), ...body.slice(h)], L(o)); return { e, d, nn, r }; };
  if (!over) {
    f.part([P(-22, 1), P(-14, -9), P(-2, -14), P(9, -13), P(14, -5), P(13, 7), P(5, 16), P(-8, 16), P(-20, 14)], L({ maxShade: 7 }));                 // back of the hand
    for (const y of [-6, 1, 8]) f.stroke([P(-12, 3 + y * 0.3), P(-2, y * 0.7), P(8, y)], 1.5, sk, { op: 0.6 });                                    // tendons
    finger([[5, 12], [14, 17], [10, 23], [1, 20]], 9); finger([[8, 7], [18, 12], [15, 20], [6, 18]], 9.5);                                        // little and ring finger, curled into the palm
    finger([[10, 0], [22, 4], [22, 13], [16, 18]], 9.5);                                                                                           // middle finger: the shaft rests on its side
    return;
  }
  const t = finger([[-6, 4], [2, 4], [9, 5], [15, 9]], 10.5); f.flat(ell(add(t.e, [0.5, -1.4]), 3.4, 2.2, 0.4, 8), '#e8dccb', { op: 0.85 });       // thumb
  const i = finger([[8, -10], [19, -13], [25, -4], [20, 10]], 9.8); f.flat(ell(add(i.e, [1.4, -1]), 2, 3.4, 0.2, 8), '#e8dccb', { op: 0.85 });     // index, bent over the top and down the shaft
  f.stroke([P(18, -15), P(21, -11), P(20, -7)], 1.6, sk); f.stroke([P(27, -5), P(24, -2), P(21, -3)], 1.4, sk, { op: 0.8 });
}
module.exports = { ropeBelt, penHand, elbowSleeve, farArm, penScript, sleeve, spill, crow, bagSleeve, curve, oracleCape, sleeveFolds, clip, shadeOn, fold, oracleRobe, glow, split, side };
