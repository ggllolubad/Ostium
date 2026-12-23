// World VII, the Ice Eel, redrawn (2026-12-23, art/process/GRADING.md). "It hunts through holes in the ice." As thick as a man and pale as
// tallow, come up out of its hole to the height of a door and bent back to strike. It has lived without light: the skin is nearly glass,
// and on the side away from the lamp you see into it, the comb of its bones and, half way down, what it swallowed last, an arm in a
// sleeve. The body is a wall of muscle: narrow at the head, swelling behind the gills, laid in long slanting bands; a ribbon of fin runs
// down the back, torn and frozen. Head of a hunting eel: long flat snout, hinge far behind a small blind eye, needle teeth in two rows.
// The tail has found a second crack. Everything stands in water, and the water skins over round it. Facing right.
'use strict';
const Q = require('./kit_fleet2');
const { E, INK, T, cap, egg, ridge, cut, bump, folds, solid, share, half, repaint, rind, rim, rimeOn, needles, icicle, icicles, floe, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const PALE = ['#fbfefb', '#d3e2e3', '#9db7c0', '#66839a', '#374c69'], BEL = ['#fffdf6', '#ece6df', '#c5bcc0', '#8f8799', '#555169'], FINC = ['#e3f0f3', '#a9c3cf', '#7393a6', '#466078', '#24364c'], FL = ['#d9a6a4', '#ab6f76', '#784652', '#4a2734', '#24131d'];

function iceEel() {
  const f = new Fig(Q.base(5094, 1100, { inkW: 2, inkHeavy: 4.6, wobble: 1.8 }));
  const SP = [[286, 1130], [318, 960], [452, 800], [520, 640], [486, 480], [500, 330], [598, 236], [700, 244]], RR = [92, 98, 106, 110, 102, 90, 78, 72];
  f.joint('hole', [300, 1062]).joint('seg_1', [290, 1110], 'hole').joint('seg_2', [330, 942], 'seg_1').joint('seg_3', [470, 772], 'seg_2').joint('seg_4', [514, 590], 'seg_3').joint('seg_5', [488, 400], 'seg_4').joint('head', [620, 240], 'seg_5').joint('jaw', [726, 296], 'head');
  f.joint('crack', [92, 1064], 'hole').joint('tail_1', [100, 1113], 'crack').joint('tail_2', [84, 990], 'tail_1').joint('tail_3', [70, 880], 'tail_2');
  f.bone('hole'); f.flat([[30, 1062], [260, 1048], [560, 1050], [640, 1064], [520, 1080], [160, 1082]], '#0c121b', { op: 0.4 }); Q.lead(f, 40, 160, 1066, 26, { rip: 3 }); Q.lead(f, 176, 520, 1062, 50, { rip: 8 }); for (const [x, y, w, h] of [[196, 1040, 40, 46], [300, 1032, 34, 40], [466, 1036, 54, 60], [60, 1050, 30, 26], [146, 1052, 26, 24]]) floe(f, [x, y], w, h);

  const TH = [0.94, 0.77, 0.48, 0.17], water = y0 => (x, y) => y0 + 2.6 * Math.sin(x * 0.12) + 2 * Math.sin(x * 0.29) - y;
  const spine = Q.spline(SP, 8), at = (t, v) => { const S = Q.arcLen(spine), q = Q.at(spine, S, S[S.length - 1] * t), k = t * (RR.length - 1), i = Math.min(RR.length - 2, Math.floor(k)), r = RR[i] + (RR[i + 1] - RR[i]) * (k - i); return add(q.p, mul(q.n, v * r)); };   // v > 0: the belly side is found below
  const back = at(0.5, 1)[0] < at(0.5, -1)[0] ? 1 : -1;
  const B = v => v * back; // +1 along the back, -1 the belly

  // ---- the tail, in the other crack
  { const M = [cap([[100, 1130], [84, 1000], [64, 880], [78, 780], [112, 716]], [44, 42, 34, 22, 6], 1)], fin = side => { const pts = [[100, 1090], [84, 990], [64, 880], [76, 782], [112, 712]], S = Q.spline(pts, 6), A = S.map((p, i) => { const d = norm(sub(S[Math.min(S.length - 1, i + 1)], S[Math.max(0, i - 1)])), n = [d[1] * side, -d[0] * side], k = i / (S.length - 1); return add(p, mul(n, (44 - 34 * k) + (24 + 12 * Math.sin(i * 1.3)) * (0.5 + k * 0.7))); }); return [...S, ...A.reverse()]; };
    const dr = () => { for (const s of [1, -1]) { const p = fin(s), d = f.part(p, { fill: FINC[2], shadow: FINC[4], light: FINC[0], shade: 0.3, maxShade: 9, inkW: 1.7, inkHeavy: 3.6, hatch: false, cast: false }); clipDraw(f, d, () => { const n = p.length / 2; for (let i = 1; i < n; i += 1) f.line([p[i], p[p.length - 1 - i]], 1.8, i % 2 ? FINC[4] : FINC[0], { op: 0.55 }); }); }
      const I = solid(f, M, PALE, { step: 3.6, pen: 1.3, th: TH, hatch: 10, within: [water(1062)], after: () => { for (let i = 0; i < 12; i++) f.stroke([[54 + i * 1.4, 1040 - i * 26], [80 + i * 0.6, 1030 - i * 26], [110 - i * 2, 1046 - i * 26]], 2, PALE[4], { op: 0.35 }); } }); return I; };
    const u = norm([-16, -130]), c1 = [84, 992], c2 = [68, 884]; const I = share(f, dr, [['tail_1', half(c1, [0.1, 1], 24)], ['tail_2', [half(c1, [-0.1, -1], 24), half(c2, [0.1, 1], 20)]], ['tail_3', half(c2, [-0.05, -1], 20)]]); f.bone('tail_3'); rimeOn(f, I, [92, 820], [116, 716], 11, { dir: [1, -0.2] }); icicle(f, 132, 742, 40, 9); f.bone('crack'); for (const x of [66, 104, 134]) f.stroke([[x - 20, 1064], [x, 1057], [x + 20, 1065]], 4, '#c8dce7', { op: 0.9 }); }

  // ---- the ribbon of fin down the back, behind the body
  const N = 56, finPts = []; for (let i = 0; i <= N; i++) { const t = 0.02 + 0.84 * i / N, tear = Math.sin(i * 2.7) * Math.sin(i * 0.9 + 1) > 0.72 ? 0.25 : 1, w = (0.52 + 0.14 * Math.sin(i * 0.8) + 0.08 * Math.sin(i * 2.1)) * tear * Math.min(1, (N - i) / 8 + 0.25); finPts.push([at(t, B(0.86)), at(t, B(1 + w))]); }
  const finPoly = [...finPts.map(p => p[0]), ...finPts.map((p, i) => (i % 5 === 2 ? [...p[1], 1] : p[1])).reverse()];
  const cuts = ['seg_1', 'seg_2', 'seg_3', 'seg_4', 'seg_5', 'head'], CP = [[330, 942], [470, 772], [514, 590], [488, 400], [620, 240]], CD = [[0.5, -0.86], [0.55, -0.84], [-0.02, -1], [0.02, -1], [1, 0.02]];
  // the regions: each segment lies between its own cut and the next. The neck doubles over, so the upper ones are fenced in as well
  const reg = i => { const r = []; if (i > 0) r.push(half(CP[i - 1], CD[i - 1], 34)); if (i < 5) r.push(half(CP[i], mul(CD[i], -1), 34)); return r; };
  const finDraw = () => { const d = f.part(finPoly, { fill: FINC[2], shadow: FINC[4], light: FINC[1], shade: 0.3, maxShade: 14, inkW: 1.9, inkHeavy: 4.4, hatch: false, cast: false }); clipDraw(f, d, () => { finPts.forEach(([a, b], i) => { f.line([a, lerp(a, b, 0.5), b], 2.6, FINC[4], { op: 0.65 }); f.line([add(a, [2, 1]), add(b, [2, 1])], 1.4, FINC[0], { op: 0.7 }); }); }); };
  const M = [cap(SP.map((p, i) => p), RR, 1), egg([640, 262], 96, 78, 0.05, 72), egg(at(0.86, B(-0.3)), 62, 44, 0.3, 40), bump(at(0.5, B(0.2)), 60, 150, 0.1, 18), bump(at(0.28, B(0.25)), 70, 140, 0.7, 18), ...[[0.08, 0.2], [0.2, 0.32], [0.33, 0.46], [0.47, 0.6], [0.6, 0.73], [0.74, 0.84]].map(([a, b]) => ridge([at(a, B(0.0)), at((a + b) / 2, B(-0.06)), at(b, B(0.0))], [16, 22, 14], 0.42)), cut([at(0.1, B(-0.34)), at(0.35, B(-0.36)), at(0.6, B(-0.34)), at(0.84, B(-0.4))], [8, 9, 9, 7], 0.6), cut([at(0.1, B(0.46)), at(0.35, B(0.48)), at(0.6, B(0.46)), at(0.8, B(0.44))], [6, 7, 7, 5], 0.5), ...folds([[[at(0.62, B(-1)), at(0.63, B(-0.4)), at(0.66, B(0.1))], 9, 1], [[at(0.67, B(-1)), at(0.675, B(-0.4)), at(0.7, B(0.1))], 9, 1], [[at(0.72, B(-1)), at(0.72, B(-0.4)), at(0.74, B(0.06))], 9, 1], [[at(0.3, B(1)), at(0.31, B(0.5)), at(0.33, B(0.1))], 8, 0.8]], f.L)];
  const bodyDraw = () => solid(f, M, PALE, { step: 4, pen: 1.4, soft: 26, th: TH, hatch: 12, cast: true, within: [water(1058)], open: p => p[0] > 690 && p[1] < 330, ro: { hl: 22 }, after: info => {
    // the belly: a yellower, slacker skin
    const bl = []; for (let i = 0; i <= 20; i++) bl.push(at(0.0 + 0.9 * i / 20, B(-0.5 - 0.06 * Math.sin(i)))); for (let i = 20; i >= 0; i--) bl.push(at(0.0 + 0.9 * i / 20, B(-1.15))); repaint(f, info, bl, BEL, { step: 4, hatch: 15, th: TH, line: false, ro: { hl: 18, hw: 1.5, hop: 0.35 } });
    // seen through it: a darker core, the spine and its combs of bone
    const core = []; for (let i = 0; i <= 24; i++) core.push(at(0.02 + 0.8 * i / 24, B(0.3 + 0.03 * Math.sin(i * 1.7)))); for (let i = 24; i >= 0; i--) core.push(at(0.02 + 0.8 * i / 24, B(-0.3 + 0.04 * Math.sin(i * 1.3)))); f.flat(core, '#4a6480', { op: 0.3 });
    for (let i = 0; i < 74; i++) { const t = 0.02 + i * 0.0112, w = 0.3 + 0.05 * Math.sin(i); for (const s of [1, -1]) { const l = [at(t, B(0.05)), at(t + 0.011 * 1.2, B(0.05 + s * w * 0.6)), at(t + 0.011 * 3, B(0.05 + s * w * 1.25))]; f.stroke(l, 5, '#54708a', { op: 0.45, taper: 'start' }); f.stroke(l.map(p => add(p, [1, -1.6])), 2, '#f6fbfa', { op: 0.6, taper: 'start' }); } const c = at(t, B(0.05)); f.flat(ell(c, 6.4, 5, 0.3, 7), '#eef6f6', { op: 0.75, stroke: '#5d7a92', sw: 1.4 }); }
    // the last meal: a sleeve, a cuff, a hand with the fingers spread, packed head-first, still going down
    { const h = at(0.41, B(-0.12)), e = at(0.3, B(-0.08)), k = at(0.35, B(-0.1)); f.stroke([at(0.27, B(-0.1)), e, k, h], 62, '#2b3b58', { op: 0.42 }); f.stroke([e, k], 44, '#1e2a44', { op: 0.42 }); const a = Math.atan2(h[1] - k[1], h[0] - k[0]); for (const [d, l] of [[-0.55, 34], [-0.2, 48], [0.06, 52], [0.32, 47], [0.95, 32]]) f.stroke([h, add(h, rot([l * 0.55, 0], a + d)), add(h, rot([l, 0], a + d * 1.2))], 14, '#2a2740', { op: 0.55 }); f.flat(ell(h, 22, 18, a, 10), '#2a2740', { op: 0.5 }); f.stroke([add(k, rot([4, -28], a)), add(k, rot([8, 0], a)), add(k, rot([4, 28], a))], 8, '#8fa6bf', { op: 0.6 }); }
    // muscle in slanting bands, slime catching the light in runs along it
    for (let i = 0; i < 34; i++) { const t = 0.03 + i * 0.025; f.stroke([at(t, B(0.96)), at(t - 0.014, B(0.62)), at(t + 0.004, B(0.32))], 2.4, '#33496a', { op: 0.4 }); f.stroke([at(t + 0.004, B(-0.3)), at(t - 0.012, B(-0.48)), at(t + 0.006, B(-0.9))], 2.2, '#5b5470', { op: 0.35 }); }
    for (const [a, b, v, w] of [[0.06, 0.16, -0.66, 6], [0.22, 0.36, -0.7, 7], [0.42, 0.53, 0.68, 8], [0.56, 0.64, -0.68, 6], [0.69, 0.78, 0.66, 7], [0.3, 0.38, 0.74, 5]]) f.stroke([at(a, B(v)), at((a + b) / 2, B(v * 1.02)), at(b, B(v))], w, '#ffffff', { op: 0.9 });
    for (const [t, v, a] of [[0.24, 0.1, 0.6], [0.49, -0.5, 1.2], [0.64, 0.4, 2]]) { const c = at(t, B(v)); for (let k = 0; k < 7; k++) { const q = add(c, rot([18, 0], a + k * 0.32)); f.stroke([q, add(q, rot([8, 0], a + k * 0.32))], 4.4, '#8b6a86', { op: 0.6 }); } }   // the bites of others like it, half rings of small holes
    // gills: three slits behind the head, each with a red thread in it
    for (let i = 0; i < 3; i++) { const x = 566 - i * 26, y = 300 + i * 12; const l = [[x + 20, y - 24], [x + 6, y + 4], [x + 16, y + 34]]; f.stroke(l, 10, '#22304a'); f.stroke(l.map(p => add(p, [2, 1])), 4, '#9a4b58', { op: 0.9 }); f.stroke(l.map(p => add(p, [7, -2])), 3, '#ffffff', { op: 0.8 }); } } });
  share(f, finDraw, cuts.map((b, i) => [b, reg(i)])); const BI = share(f, bodyDraw, cuts.map((b, i) => [b, reg(i)]));
  // rime along the ridge of the fin and on what faces the wind
  const fr = (b, i0, i1, w) => { f.bone(b); needles(f, finPts.slice(i0, i1).map(p => p[1]), w, { gap: 3, dir: [0.2, -1], sw: 3 }); }; fr('seg_1', 1, 9, 12); fr('seg_2', 9, 19, 14); fr('seg_3', 20, 32, 14); fr('seg_4', 33, 43, 14); fr('seg_5', 44, 56, 15);
  f.bone('seg_2'); for (const i of [12, 15]) icicle(f, finPts[i][1][0], finPts[i][1][1] + 2, 26 + f.r() * 40, 9); f.bone('seg_4'); icicle(f, finPts[36][1][0], finPts[36][1][1], 44, 10); f.bone('seg_3'); rimeOn(f, BI, [590, 700], [628, 600], 14, { dir: [1, -0.2] }); f.bone('seg_4'); rimeOn(f, BI, [592, 520], [588, 420], 12, { dir: [1, -0.2] });
  f.bone('seg_1'); for (const x of [232, 280, 330, 376, 420]) f.stroke([[x - 30, 1060], [x, 1051], [x + 28, 1061]], 5, x % 4 ? '#c8dce7' : '#5d7d95', { op: 0.9 });

  // ---- lower jaw: throat slack, two rows of needles
  f.bone('jaw');
  f.bone('head'); f.flat([[664, 262], [760, 290], [890, 290], [872, 304], [812, 318], [770, 332], [700, 330], [664, 316]], '#170c14'); f.bone('jaw'); f.flat([[650, 290], [720, 310], [788, 326], [786, 340], [800, 366], [780, 374], [730, 362], [668, 334]], '#170c14');
  const tooth = (p, a, l, w, dk) => { const F = frame(p, a, 1); f.flat(F([[-4, -w], [l * 0.5, -w * 0.62], [l, l * 0.1, 1], [l * 0.5, w * 0.5], [-4, w]]), dk ? '#93a7ad' : '#eef3ea', { stroke: INK, sw: 1.7 }); if (!dk) f.stroke(F([[0, w * 0.4], [l * 0.5, w * 0.16], [l * 0.9, l * 0.08]]), 1.8, '#8fa3a8', { op: 0.9 }); };
  for (let i = 0; i < 11; i++) tooth([704 + i * 14, 344 + i * 5], -1.35 + i * 0.02, 20 + (i * 7 % 13), 3.8, true);
  { const J = [cap([[640, 312], [732, 372], [820, 410], [880, 424]], [52, 32, 22, 12], 1), ...folds([[[[640, 340], [700, 384], [770, 408]], 7, 1], [[[634, 362], [690, 404], [740, 420]], 7, 1]], f.L)]; solid(f, J, PALE, { step: 3.4, pen: 1.3, th: TH, hatch: 9, soft: 14, open: p => p[0] < 668, within: [(x, y) => y - (350 + (x - 700) * 0.36) + (x < 700 ? (700 - x) * 0.7 : 0)], after: info => { repaint(f, info, [[600, 372], [700, 396], [800, 424], [890, 432], [890, 460], [600, 460]], BEL, { step: 3.4, hatch: 12, line: false }); } }); f.stroke([[692, 350], [780, 384], [880, 416]], 7, '#8f5a68'); f.stroke([[696, 347], [780, 380], [872, 410]], 2.6, '#d9aab0', { op: 0.8 });
    for (let i = 0; i < 12; i++) tooth([704 + i * 14.4, 356 + i * 5.1], -1.45 + (i % 3) * 0.07, 26 + (i * 11 % 24), 4.4); icicle(f, 786, 424, 46, 9); icicle(f, 846, 432, 28, 8); }
  // ---- the head
  f.bone('head');
  { for (let i = 0; i < 11; i++) tooth([722 + i * 14.6, 296 + i * 0.6], 1.5 + i * 0.012, 20 + (i * 5 % 12), 3.8, true);
    const H = [egg([650, 258], 92, 76, 0.1, 70), cap([[660, 254], [760, 256], [850, 262], [914, 274]], [74, 50, 34, 20], 1), egg([700, 300], 60, 40, 0.2, 38), ridge([[700, 222], [790, 232], [890, 254]], [11, 11, 8], 0.6), cut([[720, 262], [748, 252], [776, 260]], [9, 14, 9], 0.7), bump([690, 226], 40, 18, 0.1, 10)];
    const I = Q.fade(f, [566, 262], [664, 250], () => solid(f, H, PALE, { step: 3.4, pen: 1.4, th: TH, hatch: 9, soft: 22, open: p => p[0] < 650, within: [(x, y) => (292 + (x - 720) * 0.03) - y + (x < 730 ? (730 - x) * 0.9 : 0)], after: () => { f.stroke([[700, 312], [736, 288], [800, 290], [922, 290]], 8, '#6d4a5e', { op: 0.95 }); f.stroke([[740, 281], [820, 283], [910, 281]], 3, '#e0c4c8', { op: 0.75 }); for (let i = 0; i < 9; i++) f.flat(ell([742 + i * 18, 262 + Math.sin(i * 1.4) * 4], 3.4, 2.6, 0, 7), '#33496a', { op: 0.75 }); for (let i = 0; i < 6; i++) f.flat(ell([686 + i * 11, 316 - i * 3], 3, 2.4, 0, 7), '#33496a', { op: 0.65 }); f.stroke([[664, 214], [720, 214], [790, 224]], 7, '#fff', { op: 0.9 }); for (const l of [[[620, 300], [660, 330], [700, 336]], [[610, 280], [640, 312], [676, 326]]]) f.stroke(l, 4, PALE[4], { op: 0.5 }); } }));
    for (let i = 0; i < 13; i++) tooth([726 + i * 14.6, 291 + i * 0.3 + (i > 10 ? -2 : 0)], 1.62 - i * 0.018, (i > 9 ? 40 : 24) + (i * 9 % 20), 4.8);
    f.stroke([[890, 256], [902, 254], [912, 260]], 6, '#1a2436'); f.stroke([[906, 270], [924, 262], [934, 252]], 8, INK); f.stroke([[906, 270], [923, 262], [932, 253]], 4, PALE[1]);   // nostril and its little tube
    // the eye: small, silvered over, no use to it
    f.flat([[732, 252], [741, 246], [753, 247], [760, 253], [750, 257], [738, 257]], '#5d7686', { stroke: INK, sw: 2.4 }); f.flat([[737, 254], [750, 255], [757, 253], [750, 257], [739, 257]], '#b6cad2', { op: 0.9 }); f.flat(ell([750, 250], 2.2, 1.6, 0, 6), '#fff'); f.stroke([[716, 254], [741, 243], [768, 251]], 6.6, PALE[4]); f.stroke([[722, 266], [746, 268], [768, 258]], 3, '#33496a', { op: 0.75 });
    rimeOn(f, I, [610, 186], [790, 208], 15); rimeOn(f, I, [812, 218], [908, 250], 11); for (const [x, y, l] of [[918, 296, 52], [884, 292, 30], [700, 322, 34]]) icicle(f, x, y, l, 9); }
  f.bone('hole'); for (const [x, y, w, h] of [[214, 1074, 54, 34], [330, 1082, 70, 28], [452, 1076, 60, 34], [546, 1068, 40, 26], [84, 1082, 44, 22]]) floe(f, [x, y], w, h);
  return f;
}
module.exports = { iceEel, heroes: [{ key: 'ice_eel', name: 'Ice Eel', tier: 'large', w: 1000, h: 1100, flip: true, build: iceEel }] };
