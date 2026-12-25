// The Vessel's garments, redrawn (2026-12-22, to art/process/GRADING.md). Shared by the base (hero_vessel.js) and the three
// paths (hero_vessel_X.js). The old ones were flat upright strips with nobody in them; these hang from a body.
//   Sides: facing screen-right, breast turned toward us, so the near (his right) shoulder is at screen-left. The weight is
//   on the far leg; the near knee is eased forward and carries the cloth, so the skirt breaks over it and falls away
//   behind. The girdle cinches the waist and the wool blouses over it. The arms leave the trunk at round shoulders, the
//   cowl lies over them; each wide sleeve is cloth laid over a forearm: its mouth hangs open under the wrist, its lining
//   shows, and its folds swing from the forearm down to the lowest point.
// Cloth is drawn with fold(): a soft trough with a dark core and a broad lit plane beside it, never a thin pale line.
'use strict';
const V = require('./kit_vessel');
const { K, E, INK, clipDraw, SKIN, GOLD } = V;
const { add, sub, mul, lerp, mix, ell, norm, lp } = E;
const { split, side, glow } = V.KK;
const T = (f, n) => n + f.o.seed;

// a garment's colours from one fleece
const dye = (c, o = {}) => ({ c, d: o.d || mix(c, '#2c2126', 0.56), l: o.l || mix(c, '#fff6de', 0.42), dd: o.dd || mix(c, '#1a1216', 0.8) });

function band(pts, ws) { // a tapered ribbon along pts with its own width at each point
  const L = [], R = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = norm(sub(b, a)), n = [-d[1], d[0]]; L.push(add(p, mul(n, ws[i] / 2))); R.push(add(p, mul(n, -ws[i] / 2))); });
  return [...L, ...R.reverse()];
}
// one fold of heavy wool running along pts. w: widest. grow: 0 even, 1 opens toward the end (falling cloth), -1 toward the
// start. The lit plane lies on the light's side of the trough.
function fold(f, pts, w, col, o = {}) {
  const n = pts.length, g = o.grow ?? 0.6, prof = t => Math.max(0.05, Math.sin(Math.PI * (0.04 + 0.92 * (g >= 0 ? Math.pow(t, 1 / (1 + g)) : 1 - Math.pow(1 - t, 1 / (1 - g))))));
  const end = o.open ? t => Math.max(prof(t), t > 0.5 ? 0.85 : 0) : prof, wd = pts.map((_, i) => w * end(i / (n - 1)));
  const d0 = norm(sub(pts[n - 1], pts[0])), nn = [-d0[1], d0[0]], Lt = f.L, s = (nn[0] * Lt[0] + nn[1] * Lt[1]) > 0 ? 1 : -1, k = o.op ?? 1;
  if (o.lit !== 0) f.flat(band(pts.map((p, i) => add(p, mul(nn, s * wd[i] * 0.95))), wd.map(v => v * 1.05)), col.l, { op: 0.34 * k * (o.lit ?? 1) });
  f.flat(band(pts, wd), col.d, { op: 0.55 * k });
  f.flat(band(pts.map((p, i) => add(p, mul(nn, s * wd[i] * 0.16))), wd.map(v => v * 0.5)), col.dd, { op: 0.42 * k });
  f.stroke(pts.map((p, i) => add(p, mul(nn, s * wd[i] * 0.34))), o.core ?? Math.min(3.2, 1 + w * 0.12), INK, { op: 0.82 * k });
}
// a small crease: a pen stroke that swells and dies, with no light of its own
const crease = (f, pts, w = 2, op = 0.7) => f.stroke(pts, w, INK, { op });
// a lit plane on cloth: a shape with an edge, in two steps; never a soft round glow (it reads as an airbrush spot)
function plane(f, pts, col, op = 0.3) { const c = E.bbox(pts), m = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2]; f.flat(pts, col.l, { op }); f.flat(pts.map(p => lerp(m, p, 0.62)), col.l, { op: op * 0.75 }); }
// a fill with no outline, for cloth that runs on into the piece under it; then only its free edges are inked
function open(f, pts, look, edges) {
  const d = f.part(pts, Object.assign({}, look, { inkW: 0, inkHeavy: 0 }));
  for (const [e, w] of edges) f.stroke(e, w, INK);
  return d;
}
const wool = (f, col, o = {}) => Object.assign({ fill: col.c, shadow: col.d, light: col.l, shade: 0.3, maxShade: 20, tex: T(f, 'weave'), texOp: 0.3, grime: false, hi: 0.04 }, o);

// ---- the gown, shoulders to floor, one outline shared between trunk and skirt at the girdle
const GOWN = [[264, 286], [246, 294], [234, 312], [230, 350], [233, 400], [229, 434], [231, 450], [240, 458], [229, 484], [219, 530], [214, 590], [209, 660], [203, 726], [195, 780], [198, 789, 1],
  [212, 793], [226, 788], [236, 791], [250, 783], [262, 773], [276, 765], [288, 768], [300, 776], [312, 768], [328, 757], [344, 756], [356, 763], [368, 773], [382, 778], [394, 788, 1],
  [396, 770], [391, 716], [389, 664], [390, 620], [384, 566], [376, 516], [367, 478], [357, 458], [367, 449], [370, 432], [369, 398], [375, 352], [370, 316], [356, 296], [334, 286]];
function gown(f, col, o = {}) {
  const WB = [298, 456];
  split(f, () => {
    const d = f.part(GOWN, wool(f, col, { maxShade: 24, inkHeavy: 3.8 }));
    clipDraw(f, d, () => {
      const F = (p, w, q) => fold(f, p, w, col, q);
      // the masses first: the breast, the bloused wool, the hip, the eased thigh and its knee; the far side in shade
      glow(f, [270, 352], 40, 56, '#fff4dc', 0.34); glow(f, [262, 432], 34, 18, '#fff4dc', 0.3); glow(f, [252, 510], 34, 44, '#fff4dc', 0.3);
      plane(f, [[276, 540], [300, 548], [322, 584], [330, 622], [318, 640], [296, 632], [280, 606], [270, 570]], col, 0.26); glow(f, [388, 600], 34, 190, '#120c10', 0.5); glow(f, [370, 380], 26, 76, '#120c10', 0.42);
      glow(f, [298, 474], 74, 15, '#120c10', 0.62); // under the bloused overhang
      if (o.trunk !== false) {
        F([[250, 318], [262, 360], [286, 392]], 12, { op: 0.55, grow: 0 }); F([[352, 322], [344, 362], [322, 396]], 13, { op: 0.7, grow: 0 }); // the cloth hung across the breast between the shoulders
        F([[238, 344], [246, 392], [244, 436]], 11, { op: 0.8 }); F([[364, 344], [356, 396], [354, 438]], 13, { op: 0.9 });
        // gathers, drawn down into the girdle; the wool rolls over it
        for (const [x, h, w] of [[250, 28, 6], [262, 40, 8], [276, 32, 6], [322, 36, 7], [336, 46, 9], [349, 30, 7]]) F([[x + (298 - x) * -0.1, 448 - h], [x, 448 - h * 0.4], [x + 2, 451]], w, { op: 0.8, grow: 0.8 });
        crease(f, [[232, 444], [244, 452], [262, 455]], 2.4); crease(f, [[334, 456], [350, 453], [366, 444]], 2.6);
      }
      // the skirt. From the girdle: short gathers that die on the hip. From the near hip and knee: long falls going back and
      // down to the trailing hem. From the far hip: straight heavy pipes in the shade, because that leg bears the weight.
      for (const [x, x1, h, w] of [[250, 246, 34, 6], [264, 261, 46, 7], [280, 279, 36, 6], [318, 322, 42, 7], [334, 340, 54, 8], [348, 357, 40, 8]]) F([[x, 460], [(x + x1) / 2, 460 + h * 0.5], [x1, 460 + h]], w, { op: 0.75, grow: -0.6 });
      F([[240, 490], [232, 560], [226, 660], [214, 784]], 17, { open: 1 });
      F([[264, 520], [256, 600], [250, 690], [238, 788]], 19, { open: 1 });
      F([[292, 640], [276, 678], [266, 724], [262, 772]], 17, { open: 1, op: 0.95 });           // hung from the near knee
      F([[262, 604], [282, 632], [310, 640], [330, 630]], 10, { op: 0.55, grow: 0 }); F([[266, 632], [286, 656], [308, 662]], 8, { op: 0.45, grow: 0 }); // the cloth caught under it
      F([[318, 650], [314, 700], [306, 738], [302, 772]], 14, { open: 1, op: 0.85 });
      F([[346, 520], [350, 600], [344, 690], [338, 756]], 17, { open: 1 });
      F([[364, 500], [372, 590], [370, 690], [374, 774]], 17, { open: 1 }); F([[380, 560], [384, 660], [388, 780]], 11, { open: 1, op: 0.8 });
      // breaks where the wool meets the feet and the ground, and the road's dust in the hem
      for (const e of [[[204, 772], [220, 780], [238, 776]], [[244, 772], [258, 764], [270, 752]], [[276, 754], [290, 760], [304, 758]], [[330, 744], [344, 746], [358, 752]], [[364, 760], [376, 766], [390, 768]]]) crease(f, e, 2.6, 0.75);
      f.flat(band([[190, 790], [250, 782], [300, 772], [344, 760], [400, 786]], [26, 26, 18, 18, 28]), '#4a3a28', { op: 0.2 });
      if (o.over) o.over();
    });
    // the hem: turned up once and stitched
    f.line([[199, 782], [214, 786], [228, 781], [238, 784], [252, 775], [264, 765], [276, 757], [288, 760], [300, 768], [312, 760], [328, 749], [344, 748], [357, 755], [369, 765], [382, 770], [392, 779]], 1, col.dd, { op: 0.6, dash: '4 3' });
  }, [['skirt', side([298, 424], [0, 1])], ['torso', side(WB, [0, -1])]]);
}
// the scapular: a long panel of darker fleece from the shoulders to the shins, over the girdle. It lies on the breast, hangs
// clear of the waist, and breaks over the eased knee; its edges turn, so it has a front and a thickness.
const SCAP = [[284, 300], [332, 300], [338, 360], [340, 420], [343, 470], [347, 540], [350, 610], [345, 680], [343, 736, 1], [330, 742], [316, 740], [300, 746], [282, 742, 1], [280, 690], [284, 620], [281, 540], [279, 470], [281, 420], [280, 360]];
function scapular(f, col, o = {}) {
  split(f, () => {
    f.flat(SCAP.map(q => [q[0] + 7, q[1] + 6]), '#1a1210', { op: 0.32 });
    const d = f.part(SCAP, wool(f, col, { maxShade: 13, inkHeavy: 3.4 }));
    clipDraw(f, d, () => {
      const F = (p, w, q) => fold(f, p, w, col, q);
      plane(f, [[292, 566], [312, 562], [332, 584], [340, 616], [328, 638], [306, 634], [294, 606]], col, 0.24); glow(f, [300, 380], 24, 50, '#fff4dc', 0.24); glow(f, [340, 560], 16, 200, '#120c10', 0.4); glow(f, [310, 472], 40, 13, '#120c10', 0.35);
      F([[296, 384], [299, 430], [297, 480], [301, 560]], 9, { op: 0.8 }); F([[322, 370], [325, 430], [322, 490], [330, 574]], 10, { op: 0.85 });
      F([[290, 560], [306, 588], [330, 592], [348, 578]], 8, { op: 0.4, grow: 0 }); F([[286, 632], [304, 648], [324, 650]], 9, { op: 0.6, grow: 0 }); // over and under the knee
      F([[300, 652], [297, 700], [299, 746]], 12, { open: 1, op: 0.9 }); F([[326, 646], [329, 696], [326, 744]], 12, { open: 1, op: 0.9 });
      if (o.border !== false) { // a braid of two undyed wools down both edges and across the foot, a gilt thread couched beside it
        const L = SCAP.slice(12).concat([SCAP[0]]).map(q => [q[0] + 6, q[1]]), R = SCAP.slice(1, 9).map(q => [q[0] - 6, q[1]]), B = [[343, 727], [330, 733], [316, 731], [300, 737], [283, 733]];
        for (const e of [L, R, B]) { f.line(e, 8, mix(col.c, '#2a2018', 0.55), { op: 0.9 }); f.line(e, 5, '#c9bc9c', { dash: '4 4', op: 0.85 }); f.line(e.map(q => [q[0], q[1] + 1.4]), 1, INK, { op: 0.45 }); }
        for (const [e, dx, dy] of [[L, 6.4, 0], [R, -6.4, 0], [B, 0, -6.4]]) { f.line(e.map(q => add(q, [dx + 0.6, dy + 0.8])), 1.6, INK, { op: 0.5 }); f.line(e.map(q => add(q, [dx, dy])), 1.3, GOLD, { op: 0.95 }); }
        // the abbey's door, worked in gilt thread above the foot
        const c = [313, 694], A = k => [[c[0] - 11 * k, c[1] + 14 * k], [c[0] - 11 * k, c[1] - 4 * k], [c[0] - 7 * k, c[1] - 12 * k], [c[0], c[1] - 15 * k], [c[0] + 7 * k, c[1] - 12 * k], [c[0] + 11 * k, c[1] - 4 * k], [c[0] + 11 * k, c[1] + 14 * k]];
        f.flat(A(1.1), col.dd, { op: 0.4 }); f.line(A(1), 3, INK, { op: 0.7 }); f.line(A(1), 1.8, GOLD, { op: 0.95 }); f.line([[c[0] - 13, c[1] + 15], [c[0] + 13, c[1] + 15]], 1.8, GOLD); for (const x of [-4, 3]) f.line([[c[0] + x, c[1] - 11], [c[0] + x, c[1] + 13]], 1, GOLD, { op: 0.6, dash: '3 2' }); f.line([[c[0] + 6, c[1] + 1], [c[0] + 6, c[1] + 4]], 1.8, GOLD);
      }
      if (o.over) o.over();
    });
    if (o.border !== false) return;
    const e1 = SCAP.slice(12).map(q => [q[0] + 4, q[1]]), e2 = SCAP.slice(1, 9).map(q => [q[0] - 4, q[1]]);
    f.line(e1, 1, col.dd, { op: 0.7, dash: '4 3' }); f.line(e2, 1, col.dd, { op: 0.7, dash: '4 3' });
  }, [['skirt', side([298, 424], [0, 1])], ['torso', side([298, 456], [0, -1])]]);
}
// the bare feet under it, a stride's breadth apart, and the hem's shadow over them
function feet(f, KN, AN, KF, AF) {
  const look = (o = {}) => Object.assign({ fill: SKIN, shadow: '#6e4e40', light: '#e6cdb0', shade: 0.3, maxShade: 8, tex: T(f, 'mottle'), texOp: 0.3, grime: false, hatch: false }, o);
  for (const [sfx, Kn, A, fill] of [['_f', KF, AF, mix(SKIN, '#5a463e', 0.28)], ['_n', KN, AN, SKIN]]) {
    split(f, () => { K.bareLeg(f, lerp(Kn, A, 0.72), A, 1, 46, 25, look({ fill })); glow(f, [A[0] + 12, A[1] - 2], 46, 17, '#120a08', 0.75); }, [['shin' + sfx, side(A, [-0.45, -0.89], 16)], ['foot' + sfx, side(A, [0.45, 0.89], 16)]]);
  }
}
// the girdle: a laid cord wound twice, knotted off-centre, two long tails with whipped ends, hanging over the near thigh
function girdle(f, col, o = {}) {
  f.bone('torso');
  const rope = (pts, w) => { f.stroke(pts, w + 3.4, INK); f.line(pts, w, col.c); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = E.len(sub(b, a)), d = norm(sub(b, a)), nn = [-d[1], d[0]]; for (let s = 1; s < L; s += 4.6) { const p = add(a, mul(d, s)); f.line([add(add(p, mul(nn, -w * 0.46)), mul(d, -1.6)), add(add(p, mul(nn, w * 0.46)), mul(d, 1.8))], 1.1, col.dd, { op: 0.8 }); f.line([add(add(p, mul(nn, -w * 0.4)), mul(d, 0.6)), add(add(p, mul(nn, w * 0.05)), mul(d, 1.8))], 0.9, col.l, { op: 0.7 }); } } };
  const dense = (pts) => { const r = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) r.push(lerp(pts[i], pts[i + 1], k / 3)); r.push(pts[pts.length - 1]); return r; };
  rope([[238, 453], [266, 460], [298, 463], [332, 461], [359, 453]], 5.4); rope([[240, 459], [268, 466], [298, 469], [330, 467], [357, 459]], 5.4);
  const k = o.knot || [268, 464];
  if (o.tails !== false) { f.bone('cord_tails');
    for (const [dx, sw, l] of [[7, 6, 150], [-1, -3, 176]]) { const p = add(k, [dx, 5]), pts = dense([p, add(p, [sw * 0.6, l * 0.3]), add(p, [sw * 1.1, l * 0.68]), add(p, [sw, l])]); f.line(pts.map(q => add(q, [5, 4])), 5, '#1a1210', { op: 0.28 }); rope(pts, 4.6); const t = pts[pts.length - 1];
      f.part([add(t, [-4, -5]), add(t, [4, -5]), add(t, [4.4, 5]), add(t, [-4.4, 5])], { fill: mix(col.c, '#6e4a26', 0.35), shadow: col.dd, shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false, grime: false }); for (const y of [-2, 1, 3.6]) f.line([add(t, [-4, y]), add(t, [4, y + 0.6])], 0.8, INK, { op: 0.7 });
      for (let j = -2; j <= 2; j++) f.line([add(t, [j * 1.6, 5]), add(t, [j * 2.6, 13 + (j % 2) * 2])], 1.3, col.d); } }
  f.bone('torso');
  f.part([add(k, [-9, -5]), add(k, [-1, -9]), add(k, [8, -5]), add(k, [10, 3]), add(k, [2, 8]), add(k, [-8, 6])], { fill: col.c, shadow: col.dd, light: col.l, shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: true, hatch: false, grime: false });
  crease(f, [add(k, [-8, 1]), add(k, [0, -4]), add(k, [8, -1])], 1.8); crease(f, [add(k, [-3, 7]), add(k, [2, 1]), add(k, [3, -7])], 1.5); f.line([add(k, [-5, -4]), add(k, [-1, -6]), add(k, [4, -4.5])], 1.2, col.l, { op: 0.8 });
}
// the upper arm in its sleeve: the round of the shoulder, the wool pulled across it, slack above the elbow.
const mirror = pts => pts.map(q => q.length > 2 ? [596 - q[0], q[1], q[2]] : [596 - q[0], q[1]]);
function upperSleeve(f, sfx, col, o = {}) {
  const M = sfx === '_n' ? p => p : mirror, far = sfx === '_f';
  f.bone('upperarm' + sfx);
  const A = [[262, 292], [240, 290], [220, 300], [207, 322], [201, 352], [200, 390], [198, 420], [202, 446], [218, 458], [238, 456], [252, 440], [256, 404], [258, 360], [262, 322]], look = wool(f, col, { shade: far ? 0.36 : 0.26, inkHeavy: 3.4 });
  // o.bare: no cowl lies over this shoulder, so the wool of the arm runs on into the trunk; only its free edges are inked
  const d = o.bare ? open(f, M(A), look, [[M([[256, 288], [238, 289], [220, 299], [207, 322], [201, 352], [200, 390], [198, 420], [202, 446]]), 3], [M([[250, 446], [255, 420], [257, 380], [256, 350], [250, 328]]), 4], [M([[250, 300], [246, 316], [250, 334]]), 1.6]]) : f.part(M(A), look);
  clipDraw(f, d, () => {
    glow(f, M([[226, 326]])[0], 26, 34, '#fff4dc', far ? 0.1 : 0.4); glow(f, M([[254, 390]])[0], 20, 76, '#120c10', far ? 0.3 : 0.45);
    const F = (p, w, q) => fold(f, M(p), w, col, q);
    F([[250, 318], [232, 356], [216, 398], [206, 428]], 13, { op: 0.8 }); F([[256, 366], [240, 400], [222, 432]], 12, { op: 0.8 }); F([[222, 318], [212, 350], [208, 384]], 8, { op: 0.45 });
    F([[202, 398], [220, 404], [242, 396]], 9, { op: 0.6, grow: 0 }); // slack bunched above the elbow
  });
}
// the wide sleeve below the elbow. The forearm runs E0 -> W0 and rises toward the hand; the wool lies over it and hangs.
// On its own bone (sleeve_n / sleeve_f), pivot at the mouth on the forearm. drop: how far the point hangs below the arm.
function wideSleeve(f, sfx, col, lin, o = {}) {
  const M = sfx === '_n' ? p => p : mirror, far = sfx === '_f', dr = o.drop ?? 0;
  f.bone('sleeve' + sfx);
  const F = (p, w, q) => fold(f, M(p), w, col, q), y = v => v + dr * Math.max(0, (v - 470) / 130);
  const P = pts => M(pts.map(q => q.length > 2 ? [q[0], y(q[1]), q[2]] : [q[0], y(q[1])]));
  // the lining: the far side of the mouth, seen past the wrist and below it
  const din = f.part(P([[199, 402], [188, 410], [181, 436], [183, 480], [188, 530], [193, 578], [202, 604, 1], [214, 560], [216, 480], [212, 420]]), wool(f, lin, { shade: 0.5, maxShade: 26, inkW: 1.3, inkHeavy: 2 }));
  clipDraw(f, din, () => { glow(f, P([[204, 450]])[0], 26, 66, '#0e0808', 0.85); glow(f, P([[206, 540]])[0], 18, 60, '#0e0808', 0.5); });
  if (o.arm) { f.bone('forearm' + sfx); o.arm(); f.bone('sleeve' + sfx); }
  // the near side of the sleeve: over the elbow, along the forearm's top to the mouth, down the mouth's edge to the point,
  // back up under the arm. Open at the elbow, where it is one cloth with the upper sleeve.
  const S = [[230, 412], [220, 401], [207, 396], [199, 398], [201, 410], [208, 432], [208, 470], [205, 520], [201, 566], [202, 606, 1], [216, 611], [232, 606], [246, 610], [260, 600, 1], [264, 560], [266, 510], [266, 478], [262, 458], [246, 434]];
  const d = open(f, P(S), wool(f, col, { shade: far ? 0.36 : 0.26 }), [
    [P([[222, 401], [208, 395], [199, 397]]), 2.6], [P([[199, 396], [202, 412], [208, 434], [208, 470], [205, 520], [201, 566], [202, 607]]), 2.8],
    [P([[202, 606], [216, 611], [232, 606], [246, 610], [260, 600]]), 4.4], [P([[260, 602], [264, 560], [266, 510], [266, 480], [261, 458]]), far ? 3 : 4.6], [P([[264, 462], [250, 440], [234, 418], [222, 404]]), 2.2]]);
  clipDraw(f, d, () => {
    glow(f, P([[222, 440]])[0], 24, 40, '#fff4dc', far ? 0.08 : 0.34); glow(f, P([[258, 540]])[0], 22, 90, '#120c10', 0.42);
    // falls from the forearm and the crook of the elbow down to the lowest edge
    F([[214, 420], [218, 470], [216, 540], [214, 612]].map(q => [q[0], y(q[1])]), 13, { open: 1, op: 0.85 });
    F([[232, 424], [238, 480], [237, 545], [234, 612]].map(q => [q[0], y(q[1])]), 16, { open: 1 });
    F([[250, 436], [256, 490], [255, 550], [252, 612]].map(q => [q[0], y(q[1])]), 12, { open: 1, op: 0.85 });
    f.flat(M([[222, 426], [238, 430], [248, 446], [244, 462], [230, 464], [220, 450]]), col.l, { op: far ? 0.14 : 0.32 }); F([[206, 404], [222, 414], [238, 426]], 8, { op: 0.8, grow: 0 }); crease(f, M([[206, 416], [216, 432], [222, 452]]), 2.6, 0.6); crease(f, M([[250, 446], [246, 460], [234, 470]]), 2.6, 0.6); // the cloth drawn tight over the point of the elbow; // tucks fanning from the crook of the elbow
    f.line(P([[206, 402], [213, 432], [213, 470], [210, 520], [206, 566], [206, 600], [218, 605], [232, 600], [246, 604], [258, 596]]), 1, col.dd, { op: 0.6, dash: '4 3' }); // the turned edge, stitched
    if (o.over) o.over(P);
  });
}
// the cowl: a deep hood thrown back, its bag hanging behind the near shoulder, its cape over both shoulders and the breast
// in heavy scallops, a thick roll of cloth round the neck.
function hoodBag(f, col) {
  f.bone('hood');
  const d = f.part([[284, 268], [262, 256], [240, 256], [220, 268], [208, 290], [208, 318], [220, 340], [244, 346], [268, 330], [286, 300]], wool(f, col, { shade: 0.36, inkHeavy: 3.4 }));
  clipDraw(f, d, () => { glow(f, [234, 276], 26, 20, '#fff4dc', 0.3); fold(f, [[270, 266], [240, 276], [222, 300], [220, 330]], 13, col, { grow: 0 }); fold(f, [[280, 280], [256, 290], [240, 312], [240, 340]], 11, col, { grow: 0 }); });
}
function cowl(f, col, o = {}) {
  f.bone('torso');
  const d = f.part([[268, 270], [244, 280], [222, 294], [205, 318], [194, 352], [192, 372], [204, 376], [216, 368], [234, 374], [250, 362], [264, 366], [280, 376], [294, 392], [308, 396], [320, 380], [336, 368], [350, 360], [368, 354], [382, 356], [394, 350], [397, 334], [388, 312], [374, 292], [352, 280], [328, 270]], wool(f, col, { shade: 0.26, maxShade: 17, inkHeavy: 3.8 }));
  clipDraw(f, d, () => {
    const F = (p, w, q) => fold(f, p, w, col, q);
    glow(f, [234, 312], 34, 30, '#fff4dc', 0.4); glow(f, [382, 336], 28, 44, '#120c10', 0.5); glow(f, [300, 296], 50, 12, '#120c10', 0.6);
    F([[254, 290], [232, 314], [216, 342], [206, 374]], 12, { open: 1, op: 0.85 }); F([[262, 296], [250, 326], [242, 366]], 12, { open: 1, op: 0.9 });
    F([[266, 300], [270, 326], [286, 352], [303, 362]], 13, { op: 0.8, grow: 0 }); F([[334, 300], [332, 326], [320, 350], [304, 364]], 13, { op: 0.9, grow: 0 }); // hung in a U on the breast
    F([[272, 322], [278, 354], [292, 376], [306, 384]], 10, { op: 0.65, grow: 0 }); F([[330, 330], [324, 352], [312, 376]], 9, { op: 0.7, grow: 0 });
    F([[342, 292], [350, 322], [350, 356]], 11, { open: 1 }); F([[358, 290], [374, 318], [380, 356]], 12, { open: 1 });
  });
  f.line([[197, 366], [205, 368], [216, 360], [233, 366], [249, 354], [264, 358], [281, 368], [295, 384], [306, 387], [318, 373], [335, 360], [350, 352], [367, 346], [381, 348], [391, 343]], 1, col.dd, { op: 0.6, dash: '4 3' });
}
// the roll round the neck, the hood's gathered edge: it stands in front of the throat, so it is drawn after the head
function neckRoll(f, col) {
  f.bone('torso');
  { const U = [[262, 268], [266, 284], [282, 296], [304, 299], [324, 292], [336, 274]], ws = [12, 18, 21, 22, 19, 12];
    f.flat(band(U.map(q => add(q, [3, 7])), ws), '#1a1210', { op: 0.4 });
    const dr = f.part(band(U, ws), wool(f, dye(mix(col.c, '#fff6de', 0.12)), { shade: 0.34, maxShade: 9, inkHeavy: 2.8 }));
    clipDraw(f, dr, () => { for (let i = 0; i < 5; i++) { const m = lerp(U[i], U[i + 1], 0.45), dd = norm(sub(U[i + 1], U[i])), nn = [-dd[1], dd[0]], w = (ws[i] + ws[i + 1]) / 4; crease(f, [add(m, mul(nn, w)), add(m, mul(dd, 4)), add(add(m, mul(nn, -w)), mul(dd, 2))], 2.2, 0.75); } }); }
}
// the back of the skull: the head is drawn as a face and a dome; this lays one skin over their seam and inks one outline
function skullBack(f, hd, look) {
  const crop = look.fill;
  f.part(hd([[-0.02, -0.53], [-0.2, -0.5], [-0.34, -0.4], [-0.44, -0.22], [-0.465, -0.02], [-0.42, 0.14], [-0.33, 0.24], [-0.275, 0.18], [-0.3, 0.06], [-0.315, -0.08], [-0.27, -0.2], [-0.16, -0.32], [-0.06, -0.42]]), Object.assign({}, look, { inkW: 0, inkHeavy: 0, cast: false, maxShade: 0.4, hatch: false }));
  glow(f, hd([[-0.36, 0.06]])[0], 14, 22, '#2a1814', 0.5); glow(f, hd([[-0.22, -0.36]])[0], 20, 12, '#fff3d8', 0.3);
  f.stroke(hd([[0.1, -0.545], [-0.1, -0.54], [-0.26, -0.47], [-0.39, -0.33], [-0.46, -0.12], [-0.45, 0.06], [-0.38, 0.2], [-0.29, 0.29]]), 4, INK);
  f.line(hd([[-0.3, 0.2], [-0.36, 0.14], [-0.39, 0.04]]), 1, mix(crop, INK, 0.5), { op: 0.5 }); // the fold at the nape
  for (let i = 0; i < 60; i++) { const a = 2.9 + f.r() * 1.5, r = 0.2 + f.r() * 0.24, p = hd([[Math.cos(a) * r * 1.0 - 0.04, Math.sin(a) * r * 1.1 - 0.06]])[0]; f.flat(ell(p, 0.7, 0.7, 0, 5), i % 3 ? '#5e554c' : '#c9c0b0', { op: 0.5 }); }
}
// a calm shut mouth in place of the head kit's grim one: the skin laid clean between nose and chin, then one soft fold beside
// the nose, a parting line that lifts at its corner, an upper lip in shade and a lower one that catches the light
function calmMouth(f, hf, skin) {
  const sh = mix(skin, '#2a1f2a', 0.5), dk = '#2a1512', H = E.len(sub(hf([[1, 0]])[0], hf([[0, 0]])[0])), k = H / 96;
  f.flat(hf([[0.2, 0.17], [0.255, 0.165], [0.318, 0.175], [0.322, 0.24], [0.3, 0.29], [0.315, 0.35], [0.24, 0.365], [0.19, 0.33], [0.165, 0.26]]), sh, { op: 0.96 });
  glow(f, hf([[0.17, 0.25]])[0], 9 * k, 11 * k, mix(skin, '#2a1f2a', 0.28), 0.85);
  f.stroke(hf([[0.25, 0.14], [0.215, 0.185], [0.185, 0.235], [0.17, 0.275]]), 1.7 * k, dk, { op: 0.5 });
  f.flat(hf([[0.2, 0.283], [0.245, 0.262], [0.28, 0.266], [0.318, 0.258], [0.326, 0.28], [0.26, 0.288]]), mix(sh, '#5a2620', 0.4), { op: 0.85 });
  f.flat(hf([[0.21, 0.291], [0.26, 0.292], [0.318, 0.284], [0.312, 0.312], [0.275, 0.324], [0.235, 0.316]]), mix(skin, '#a4584a', 0.4), { op: 0.8 });
  f.stroke(hf([[0.178, 0.277], [0.215, 0.287], [0.265, 0.287], [0.325, 0.28]]), 2.3 * k, dk, { op: 0.95 });
  f.stroke(hf([[0.245, 0.306], [0.275, 0.309], [0.302, 0.302]]), 1.8 * k, '#f0cbb4', { op: 0.6 });
  f.stroke(hf([[0.225, 0.345], [0.265, 0.352], [0.3, 0.342]]), 1.8 * k, dk, { op: 0.4 });
  f.stroke(hf([[0.3, 0.18], [0.302, 0.21], [0.305, 0.24]]), 1.4 * k, dk, { op: 0.35 });
}
module.exports = { plane, dye, band, fold, crease, open, wool, GOWN, gown, scapular, feet, girdle, mirror, upperSleeve, wideSleeve, hoodBag, cowl, neckRoll, calmMouth, skullBack };
