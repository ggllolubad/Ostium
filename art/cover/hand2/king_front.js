// The Drowned King seen from the front for the itch cover ("The Hand"), drawn new on 2026-12-23 after the game's redrawn King
// (art/party/worlds/drowned_king.js): the same dead grey-green flesh, wet rope hair and beard, slipped lids over boiled eyes, the tear in
// his cheek, the gilt circlet the brow has swallowed, antlers of old gold gone green, the Tooth in its front socket.
//   In 3D: he leans over the table toward us with his head hung forward by the crown, so the band sags in the middle, the forehead is
//   short, the nose hangs over the moustache, and he looks up at us from under his brows. The tear is in his LEFT cheek (screen right).
//   Light: one key, the cards' fire, from below and in front; everything that faces down is lit warm, everything above it falls dark.
//   Cold moonlight through the water from above and behind: it only catches edges.
//   Drawn in cover space (1260 x 1000), eyes at y = K.y. Groups: back (antlers), body (cloth, hair, head, band), eyes (lids and brows: they move).
'use strict';
const path = require('path');
const D = require(path.join(__dirname, '../../party/worlds/kit_drowned2'));
const { K: KIT, E, INK, clip, curve, band, cel, blush, crease, drop, weep, weed, lock, vein, livid } = D;
const { add, sub, mul, lerp, rot, mix, ell, frame, norm, Fig } = E;
const O = [634, 452];                                                  // between the eyes
const C = { flesh: '#79837b', dk: '#1d222e', dd: '#0f121b', warm: '#d9a066', hot: '#ffc37a', cool: '#7f9cb4', ice: '#b9d6ea', liv: '#4b4664', gold: '#8a6c30', goldL: '#e8c478', goldD: '#2a1d0b', pat: '#4a7a68', hair: '#5b6058', velvet: '#1d2a50' };
const setup = seed => new Fig(KIT.base(seed, { light: [0.05, 0.98], shadowTint: '#121624', keyTint: '#ffd9a0', grimeY: null, mud: '#0c1018', groundY: 2000, inkW: 2.4, inkHeavy: 6.4, wobble: 2.2, rim: '#8fb2cc', rimDir: [0, -1] }));
const P = pts => pts.map(p => p.length > 2 ? [O[0] + p[0], O[1] + p[1], p[2]] : [O[0] + p[0], O[1] + p[1]]), M = (pts, s) => P(pts.map(p => p.length > 2 ? [p[0] * s, p[1], p[2]] : [p[0] * s, p[1]]));
const warm = (f, pts, op = 0.5, col = C.warm) => cel(f, pts, col, op, 0), cool = (f, pts, op = 0.3, col = C.cool) => cel(f, pts, col, op, 0), dark = (f, pts, op = 0.6, h = 0.5) => cel(f, pts, C.dk, op, h);
const line = (f, pts, w = 4, op = 0.8, col = '#10131c') => f.stroke(curve(pts, 5), w, col, { op });

// barnacles, many shells deep
const barn = (f, l) => D.barnacles(f, l.flatMap(([x, y, r], i) => [[O[0] + x, O[1] + y, r], ...[0, 1, 2].filter(k => (i * 7 + k * 3) % 4).map(k => { const a = i * 2.4 + k * 2.1, q = r * 1.3; return [O[0] + x + Math.cos(a) * q, O[1] + y + Math.sin(a) * q * 0.8, r * (0.45 + 0.13 * ((i + k) % 3))]; })]));
// branches of old gold fused into one form (after drowned_king.js): ink first, then metal, then each one's planes; lit from below, a cold edge above
function gold(f, brs) {
  const G = brs.map(([p, w0, w1]) => { const c = curve(P(p), 8), n = c.length - 1; return { c, n, ws: c.map((_, i) => w1 + (w0 - w1) * Math.pow(1 - i / n, 0.85) + Math.sin(i * 1.9) * w0 * 0.035) }; });
  for (const g of G) f.flat(band(g.c, g.ws), INK, { stroke: INK, sw: 9 });
  for (const g of G) f.flat(band(g.c, g.ws), C.gold);
  for (const g of G) clip(f, band(g.c, g.ws), () => {
    const N = i => { const d = norm(sub(g.c[Math.min(g.n, i + 1)], g.c[Math.max(0, i - 1)])), n = [-d[1], d[0]]; return n[1] + n[0] * 0.2 > 0 ? n : mul(n, -1); }, off = (k, w) => band(g.c.map((p, i) => add(p, mul(N(i), g.ws[i] * k))), g.ws.map(v => v * w));
    f.flat(off(-0.34, 0.5), C.goldD, { op: 0.85 }); f.flat(off(-0.34, 0.5), `url(#hatch${f.o.seed})`, { op: 0.5 });
    f.flat(off(0.26, 0.26), '#c99c4c', { op: 0.75 }); f.stroke(g.c.map((p, i) => add(p, mul(N(i), g.ws[i] * 0.34))), 4.4, '#ffe0a0', { op: 0.7 });
    for (let i = 1; i < g.n; i++) if (f.r() > 0.35) { const a = add(g.c[i], mul(N(i), g.ws[i] * (f.r() - 0.5) * 0.9)), b = add(g.c[Math.min(g.n, i + 2)], mul(N(i), g.ws[i] * (f.r() - 0.5) * 0.9)); f.line([a, b], 2.2, f.r() > 0.4 ? '#22180a' : '#d8b468', { op: 0.55 }); }
    for (let i = 0; i < 5; i++) { const j = Math.floor(f.r() * g.n * 0.8), q = add(g.c[j], mul(N(j), g.ws[j] * (f.r() - 0.6))); f.flat([[-9, -4], [2, -8], [10, -1], [5, 8], [-7, 6]].map(z => add(q, mul(z, 0.7 + f.r()))), C.pat, { op: 0.62 }); }
    f.stroke(g.c.map((p, i) => add(p, mul(N(i), -g.ws[i] * 0.43))), 5, C.ice, { op: 0.6 }); });
}
// a rope of wet hair or beard with the cards' fire on its lower turns
// o.root: it grows out of the skin here: fine hairs run up out of its head, so it never starts as a cut stump
const rope = (f, pts, w, col = C.hair, o = {}) => { const e = lock(f, P(pts), w, col, o); if (o.root) { const q = P(pts), d = norm(sub(q[1], q[0])), n = [-d[1], d[0]], m = Math.round(w / 3.2); for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5), a = add(add(q[0], mul(n, u * w * 1.15)), mul(d, w * (0.5 + 0.35 * f.r()))), b = add(add(q[0], mul(n, u * w * 1.5 + (f.r() - 0.5) * 5)), mul(d, -w * (0.12 + 0.42 * f.r()) * (1 - Math.abs(u)))); f.stroke([a, lerp(a, b, 0.5), b], 4.6 + f.r() * 2.4, i % 3 === 0 ? '#14161a' : i % 3 === 1 ? mix(col, '#0c0d0a', 0.35) : mix(col, '#d6b48c', 0.25), { op: 0.95 }); } } return e; };

// ---------------------------------------------------------------- behind his head
function back() {
  const f = setup(211);
  const beam = (s, j) => { const m = p => p.map(([x, y]) => [x * s, y * j]);
    gold(f, [[m([[176, -150], [262, -212], [352, -238], [450, -262], [540, -320], [610, -410]]), 62, 9], [m([[330, -234], [372, -300], [380, -372], [430, -446]]), 34, 7], [m([[470, -272], [540, -262], [612, -286], [664, -330]]), 28, 6], [m([[236, -198], [286, -178], [330, -170]]), 26, 7]]);
    gold(f, [[m([[104, -170], [140, -250], [136, -340], [186, -430], [200, -520]]), 58, 9], [m([[136, -330], [78, -392], [70, -468]]), 30, 6], [m([[170, -400], [236, -434], [262, -500]]), 26, 6]]); };
  beam(1, 1); beam(-1, 0.94);
  gold(f, [[[[4, -170], [-14, -260], [12, -352], [-4, -470]], 46, 8], [[[-6, -290], [-46, -344], [-52, -400]], 22, 5]]);
  barn(f, [[232, -196, 14], [250, -208, 12], [214, -184, 11], [-262, -200, 13], [-280, -208, 11], [138, -262, 12], [-140, -240, 12], [-134, -258, 10], [404, -250, 11], [-452, -246, 11]]);
  weed(f, P([[430, -250]])[0], 250, 30, 12, { float: 1, twist: 0.45 }); weed(f, P([[-392, -232]])[0], 300, 32, -16, { float: 1, twist: 0.5 }); weed(f, P([[566, -330]])[0], 190, 24, 8, { twist: 0.5 }); weed(f, P([[-560, -300]])[0], 210, 24, -8, { twist: 0.5 });
  return f;
}

function body() {
  const f = setup(223);
  // ---- the mantle, the ermine and the collar of ships, down in the dark
  { const mt = P([[-190, 250], [-330, 300], [-470, 380], [-590, 500], [-660, 700], [660, 700], [590, 500], [470, 380], [330, 300], [190, 250], [0, 330]]); const d = f.part(mt, { fill: C.velvet, shadow: '#070b1a', light: '#4a64a0', shade: 0.2, maxShade: 40, inkHeavy: 7 });
    clip(f, d, () => { for (const s of [-1, 1]) for (const [q, w] of [[[[250, 300], [330, 430], [350, 620]], 60], [[[370, 340], [470, 470], [510, 640]], 56], [[[150, 420], [190, 520], [180, 660]], 50]]) D.fold(f, M(q, s), w, C.velvet, { l: '#5b76b4', d: '#070b1a', open: 1 }); });
    for (const s of [-1, 1]) for (let r = 3; r >= 0; r--) for (let i = 0; i < 12; i++) { const t = (i + (r % 2) * 0.5) / 12, x = (60 + 300 * t) * s, y = 330 - 44 * t * t * 2 + 60 * (1 - t) + r * 20 - 40, a = Math.PI / 2 - s * 0.5 * t + (f.r() - 0.5) * 0.4, l = 50 + f.r() * 22, w = 22 + f.r() * 8, F = frame(P([[x, y]])[0], a, 1), lk = F([[-6, -w / 2], [l * 0.4, -w * 0.55], [l, 0, 1], [l * 0.45, w * 0.5], [-6, w / 2]]);
      f.flat(lk, mix('#8d8a86', '#34343e', r / 4 + f.r() * 0.2), { stroke: '#14141b', sw: 2.4 }); f.stroke(F([[0, w * 0.1], [l * 0.5, w * 0.1], [l * 0.85, 0]]), w * 0.24, s > 0 ? '#e6cfa8' : '#e6cfa8', { op: 0.4 }); if (f.r() < 0.14) f.stroke(F([[l * 0.3, 0], [l * 0.7, 2], [l * 1.05, 0]]), 11, '#0f0e13'); } }
  // ---- hair behind the jaw, out from under the band
  for (const s of [-1, 1]) for (const [q, w, c] of [[[[196, -120], [262, -30], [276, 110], [300, 260], [282, 400]], 58, '#3d423e'], [[[182, -130], [240, -20], [246, 120], [262, 260], [236, 360]], 50, '#4b514b'], [[[206, -118], [286, -10], [312, 130], [330, 250]], 40, '#343936']]) rope(f, q.map(([x, y]) => [x * s, y + (s < 0 ? 8 : 0)]), w, c);
  // ---- the head
  const H = [[0, -176], [108, -172], [180, -146], [206, -96], [203, -44], [213, 4], [224, 40], [213, 86], [190, 128], [178, 176], [152, 226], [104, 270], [46, 292], [0, 296], [-48, 294], [-106, 272], [-156, 228], [-180, 178], [-194, 128], [-214, 88], [-222, 42], [-212, 2], [-202, -46], [-206, -98], [-180, -146], [-108, -172]];
  const hd = f.part(P(H), { fill: C.flesh, shadow: C.dk, light: '#e2ae74', shade: 0.16, maxShade: 30, tex: 'mottle223', texOp: 0.28, inkHeavy: 7, hatch: true });
  clip(f, hd, () => {
    // top planes: forehead, temples, tops of the cheekbones: out of the fire's reach
    dark(f, P([[-230, -190], [230, -190], [214, -60], [150, -62], [90, -46], [40, -38], [0, -50], [-40, -38], [-90, -46], [-150, -62], [-214, -60]]), 0.62, 0.45);
    for (const s of [-1, 1]) {
      dark(f, M([[232, -120], [196, -60], [186, 0], [200, 44], [196, 90], [172, 140], [166, 190], [140, 240], [190, 240], [240, 100]], s), 0.66, 0.5);                       // the sides going away
      dark(f, M([[24, -30], [70, -44], [130, -48], [176, -26], [184, 16], [160, 44], [104, 54], [52, 44], [26, 20]], s), 0.72, 0.4);                                        // the sockets
      cool(f, M([[150, 34], [196, 16], [214, 34], [196, 56], [156, 58]], s), 0.34);                                                                                        // cheekbone top, moonlit
      warm(f, M([[66, 82], [120, 74], [170, 78], [182, 98], [150, 122], [112, 140], [84, 128]], s), 0.62);                                                               // the sagging cheek, lit from under
      warm(f, M([[92, 98], [136, 92], [160, 98], [132, 114], [104, 118]], s), 0.6, C.hot);
      dark(f, M([[112, 146], [150, 126], [176, 118], [170, 176], [138, 220], [116, 190]], s), 0.55, 0.5);                                                               // the hollow under the cheekbone
      warm(f, M([[58, -40], [110, -52], [150, -40], [126, -30], [80, -30]], s), 0.5);                                                                                      // the roof of the socket catches it
    }
    livid(f, P([[-190, 60], [-150, 40], [-130, 90], [-168, 130]]), C.liv, 0.5); livid(f, P([[60, -110], [130, -118], [150, -84], [90, -76]]), C.liv, 0.45); livid(f, P([[-40, 200], [30, 190], [60, 240], [-10, 260]]), C.liv, 0.4);
    // folds: nose to mouth, the bags, crow's feet, the brow rucked up under the band's weight
    for (const s of [-1, 1]) { line(f, M([[50, 92], [84, 118], [100, 158], [98, 206]], s), 10, 0.8); line(f, M([[66, 96], [98, 124], [116, 162]], s), 4, 0.4, C.hot); line(f, M([[44, 48], [88, 68], [140, 60], [170, 40]], s), 7, 0.7); line(f, M([[52, 62], [96, 84], [148, 74]], s), 5, 0.55); line(f, M([[176, 4], [196, -4], [210, -18]], s), 4, 0.6); line(f, M([[178, 14], [200, 16], [214, 10]], s), 4, 0.55); line(f, M([[60, 56], [98, 74], [140, 66]], s), 3.4, 0.6, C.hot); }
    line(f, P([[-120, -92], [-60, -80], [0, -88], [60, -78], [118, -92]]), 6, 0.6); line(f, P([[-96, -74], [-50, -64], [-14, -72]]), 5, 0.5); line(f, P([[20, -70], [56, -62], [100, -74]]), 5, 0.5); line(f, P([[-110, -98], [-50, -87], [0, -95], [56, -86], [110, -99]]), 3, 0.3, C.cool);
    vein(f, P([[-166, -70]])[0], 1.0, 80, '#3b3d62', 3.4); vein(f, P([[178, -80]])[0], 1.9, 80, '#3b3d62', 3.4); vein(f, P([[140, 96]])[0], 2.4, 60, '#3b3d62', 2.6);
  });
  // the tear in his left cheek: no wound, a hole; the back teeth stand in it
  { const c = P([[150, 128]])[0], a = -0.42, F = frame(c, a, 1), hole = F([[-48, -4], [-26, -21], [6, -25], [36, -17], [54, 0], [32, 19], [0, 25], [-30, 16]]); f.flat(F([[-58, -6], [-28, -31], [8, -34], [44, -25], [66, 0], [38, 28], [0, 34], [-36, 24]]), '#3a2634', { op: 0.85 }); f.flat(hole, '#050509', { stroke: INK, sw: 5 });
    clip(f, hole, () => { for (const [x, w, l] of [[-28, 17, 24], [-8, 19, 28], [13, 18, 26], [33, 15, 20]]) f.part(F([[x - w / 2, 28], [x - w * 0.46, 28 - l], [x, 25 - l], [x + w * 0.46, 28 - l], [x + w / 2, 28]]), { fill: '#a48f5e', shadow: '#3a2f1c', light: '#ffe0a0', shade: 0.35, maxShade: 5, inkW: 2, inkHeavy: 3, cast: false, hatch: false }); });
    f.stroke(F([[-44, 14], [0, 31], [46, 14]]), 6, '#d99a72', { op: 0.75 }); for (const [p, q] of [[[-52, -6], [-74, -14]], [[56, -2], [80, -10]], [[20, -26], [28, -44]]]) f.stroke(F([p, lerp(p, q, 0.5), q]), 5, INK, { op: 0.8 }); }
  // ---- the nose: long, heavy with water, hung over the lip; its bridge dark, its underside in the fire
  { const n = P([[-18, -34], [-20, 10], [-26, 44], [-40, 66], [-52, 80], [-54, 97], [-42, 106], [-27, 104], [-20, 122], [-8, 137], [3, 140], [14, 135], [24, 120], [30, 103], [44, 104], [55, 95], [53, 78], [42, 64], [29, 42], [22, 8], [20, -34]]), d = f.part(n, { fill: '#7f877e', shadow: C.dk, light: '#f0bb80', shade: 0.2, maxShade: 12, inkW: 0, inkHeavy: 0, cast: false, rim: false });
    clip(f, d, () => { dark(f, P([[-30, -50], [-5, -50], [-9, 20], [-17, 66], [-24, 96], [-50, 84], [-70, 60]]), 0.62, 0.5); dark(f, P([[30, -50], [12, -50], [14, 20], [22, 62], [30, 92], [52, 80], [70, 60]]), 0.52, 0.5); cool(f, P([[-5, -40], [6, -40], [8, 20], [12, 66], [4, 92], [-8, 68], [-5, 20]]), 0.5, '#a9c0cc'); warm(f, P([[-20, 112], [-4, 122], [10, 121], [26, 108], [22, 128], [3, 144], [-14, 134]]), 0.85, C.hot); warm(f, P([[-54, 92], [-40, 98], [-28, 98], [-30, 110], [-56, 106]]), 0.7, C.hot); warm(f, P([[54, 90], [42, 96], [32, 96], [32, 110], [56, 104]]), 0.7, C.hot); });
    line(f, P([[-20, 6], [-26, 44], [-42, 66], [-55, 80], [-55, 99], [-41, 107], [-29, 105]]), 7, 0.95, INK); line(f, P([[22, 6], [29, 42], [43, 64], [56, 78], [56, 97], [43, 105], [31, 104]]), 7, 0.95, INK); line(f, P([[-29, 98], [-21, 122], [-8, 138], [3, 141], [15, 136], [25, 120], [32, 96]]), 7, 0.95, INK);
    line(f, P([[-46, 106], [-34, 108], [-24, 116]]), 9, 1, '#07070c'); line(f, P([[48, 104], [36, 107], [27, 115]]), 9, 1, '#07070c'); for (const q of [[[-30, 70], [-26, 84]], [[34, 68], [30, 82]], [[-2, 108], [4, 104], [10, 107]]]) line(f, P(q.length > 2 ? q : [q[0], lerp(q[0], q[1], 0.5), q[1]]), 3.4, 0.6); }
  // ---- the mouth: open a finger's width, the corners dragged down, long brown teeth in it
  { const mo = P([[-84, 206], [-50, 184], [-18, 177], [2, 180], [26, 176], [56, 184], [88, 208], [52, 203], [22, 196], [0, 197], [-24, 196], [-52, 201]]); f.flat(mo, '#060509', { stroke: INK, sw: 4 });
    f.part(P([[-80, 208], [-46, 202], [-10, 198], [24, 198], [54, 204], [84, 210], [56, 224], [6, 230], [-46, 223]]), { fill: '#666b7c', shadow: '#1d2032', light: '#e9a870', shade: 0.35, maxShade: 9, inkW: 2, inkHeavy: 4.6, cast: false }); for (const x of [-40, -16, 10, 38]) line(f, P([[x, 203], [x + 2, 212], [x, 221]]), 3, 0.5);
    for (const [x, w, l] of [[-36, 17, 12], [47, 17, 31]]) f.part(P([[x - w / 2, 178], [x + w / 2, 178], [x + w * 0.3, 180 + l * 0.7], [x + 1, 180 + l], [x - w * 0.34, 180 + l * 0.7]]), { fill: '#a8955f', shadow: '#3a2f1c', light: '#ffe0a0', shade: 0.35, maxShade: 6, inkW: 2, inkHeavy: 3.4, cast: false, hatch: false });
    line(f, P([[-84, 206], [-100, 218], [-106, 236]]), 7, 0.8); line(f, P([[88, 208], [104, 220], [110, 238]]), 7, 0.8); }
  // ---- the beard: ropes from the jaw, the longest gone into the dark behind the cards
  { const B = [[-176, 150, -196, 330], [-150, 206, -170, 430], [-112, 250, -122, 480], [-66, 270, -78, 540], [-20, 278, -16, 580], [26, 280, 36, 560], [72, 268, 86, 520], [114, 248, 128, 470], [152, 204, 172, 420], [178, 150, 200, 320]], cs = ['#4a4f49', '#676c61', '#3d423d', '#757a6d', '#565b53'];
    const one = (b, i, w) => rope(f, [[b[0], b[1]], [b[0] * 1.02 + 9 * Math.sin(i * 2), b[1] + (b[3] - b[1]) * 0.3], [b[2] - 10 * Math.sin(i * 1.7), b[1] + (b[3] - b[1]) * 0.66], [b[2], b[3]]], w, cs[i % 5]);
    B.forEach((b, i) => { if (i % 2 === 0) one(b, i, 58); }); B.forEach((b, i) => { if (i % 2) one(b, i + 1, 54); });
    for (const [q, w, i] of [[[[-190, 100], [-184, 160], [-168, 226]], 34, 1], [[[-160, 170], [-140, 226], [-112, 280]], 36, 3], [[[-104, 226], [-84, 268], [-68, 316]], 36, 0], [[[-44, 236], [-36, 276], [-32, 326]], 34, 4], [[[4, 238], [2, 280], [6, 330]], 34, 1], [[[50, 234], [46, 276], [44, 322]], 34, 3], [[[104, 226], [92, 266], [80, 312]], 36, 0], [[[160, 172], [144, 226], [118, 278]], 36, 1], [[[192, 100], [188, 160], [172, 224]], 34, 4]]) rope(f, q, w, cs[i], { root: 1 });
 }
  // the moustache: two wet ropes from under the nose, round the mouth and down past the chin
  for (const s of [-1, 1]) { rope(f, [[10 * s, 149], [48 * s, 148], [92 * s, 176], [108 * s, 240], [98 * s, 330]], 36, '#70756a', { root: 1 }); rope(f, [[20 * s, 146], [58 * s, 158], [86 * s, 204], [84 * s, 262]], 24, '#555a52'); f.stroke(curve(M([[14, 150], [48, 154], [84, 184], [100, 236]], s), 5), 5, C.hot, { op: 0.55 }); }
  weep(f, P([[-30, 230], [-32, 262], [-27, 300]]), 6, { end: 2 }); weep(f, P([[40, 226], [43, 250], [40, 280]]), 5, { end: 1.8 });
  // ---- hair in front of the temples, over the ears
  for (const s of [-1, 1]) for (const [q, w, c] of [[[[186, -132], [222, -50], [226, 40], [214, 130], [226, 230]], 38, '#5e645b'], [[[170, -140], [204, -80], [204, -20], [198, 40]], 24, '#6f756a']]) rope(f, q.map(([x, y]) => [x * s + (s < 0 ? -2 : 3), y]), w, c);
  barn(f, [[-186, 66, 13], [-172, 78, 11], [-198, 82, 10], [-182, 92, 9], [172, -84, 12], [186, -72, 10], [160, -76, 9]]);
  // ---- the band: a gilt circlet sagging in the middle as he bows, stones in it, the flesh crept up over its edge
  { const T = [[-214, -196], [-150, -178], [-76, -164], [0, -159], [76, -164], [150, -178], [214, -196]], Bt = [[208, -148], [150, -128], [76, -112], [0, -106], [-76, -112], [-150, -128], [-208, -148]];
    for (let i = 0; i < 22; i++) { const t = (i + 0.5) / 22, x = -206 + 412 * t, y = -194 + 34 * Math.sin(Math.PI * t), F = frame(P([[x, y]])[0], -Math.PI / 2 + (t - 0.5) * 0.7 + (f.r() - 0.5) * 0.3, 1), l = 26 + f.r() * 12; f.flat(F([[-10, -12], [l * 0.5, -11], [l, 0, 1], [l * 0.5, 11], [-10, 12]]), mix('#a5a29a', '#3c3d48', f.r() * 0.6), { stroke: INK, sw: 2.6 }); }     // the ermine of the cap standing up behind it
    const bd = f.part(P([...T, ...Bt]), { fill: C.gold, shadow: C.goldD, light: C.goldL, shade: 0.42, maxShade: 16, inkW: 2.6, inkHeavy: 7 });
    clip(f, bd, () => { f.line(curve(P(T.map(([x, y]) => [x, y + 10])), 6), 4, '#b9d2e0', { op: 0.6, dash: '10 4' }); f.line(curve(P(Bt.map(([x, y]) => [x, y - 9])), 6), 5, '#ffe2a4', { op: 0.85, dash: '10 3' }); for (const [x, y] of [[-178, -156], [-70, -132], [40, -140], [118, -142], [186, -168]]) f.flat(ell(P([[x, y]])[0], 18 + f.r() * 10, 8, 0.1, 9), C.pat, { op: 0.6 }); });
    for (const [x, y, k, e] of [[-164, -156, 0.9, 1], [-86, -139, 1.05, 0], [86, -139, 1.05, 1], [164, -156, 0.9, 1]]) { const F = frame(P([[x, y]])[0], x * -0.0011, k * 1.35), sq = (a, b) => F([[-a, -b + 3, 1], [-a + 3, -b, 1], [a - 3, -b, 1], [a, -b + 3, 1], [a, b - 3, 1], [a - 3, b, 1], [-a + 3, b, 1], [-a, b - 3, 1]]);
      f.part(sq(17, 14), { fill: C.gold, shadow: C.goldD, light: C.goldL, shade: 0.4, inkW: 2, inkHeavy: 4, cast: false }); if (e) { f.part(sq(11, 8.5), { fill: '#24505a', shadow: '#0a1419', light: '#5fa3aa', shade: 0.4, maxShade: 4, inkW: 2, inkHeavy: 3, cast: false, hatch: false }); f.line(F([[-9, 7], [-5, 1], [6, 1], [9, 7]]), 1.8, '#8fd0d4', { op: 0.6, straight: true }); } else { f.flat(sq(11, 8.5), '#0c0b09', { stroke: INK, sw: 2 }); f.line(F([[-9, 7], [9, 7]]), 2.4, '#8a6c30', { op: 0.9 }); } }
    const fl = f.part(P([[-210, -150], [-150, -136], [-104, -122], [-60, -122], [-20, -108], [30, -112], [70, -120], [110, -121], [152, -136], [208, -152], [206, -126], [150, -112], [76, -96], [0, -90], [-76, -96], [-150, -112], [-206, -126]]), { fill: '#69726e', shadow: C.dk, light: '#c99a6c', shade: 0.3, maxShade: 10, inkW: 2, inkHeavy: 4 }); clip(f, fl, () => { for (const x of [-150, -96, -40, 14, 60, 104, 156]) line(f, P([[x, -140 + 26 * Math.cos(x / 130)], [x + 5, -118 + 22 * Math.cos(x / 130)], [x + 2, -98 + 18 * Math.cos(x / 130)]]), 5, 0.55); });
    // the Tooth, in the great jewel's empty socket: a splinter of pale stone, too clean for down here
    const t = f.part(P([[-19, -118], [-24, -160], [-14, -214], [0, -268, 1], [13, -210], [23, -158], [18, -118], [0, -110]]), { fill: '#d6d4cc', shadow: '#6d7686', light: '#fff0d2', shade: 0.3, maxShade: 14, inkW: 2.6, inkHeavy: 6, hatch: false }); clip(f, t, () => { f.flat(P([[-26, -160], [-14, -214], [0, -268], [-3, -190], [-5, -108], [-22, -110]]), '#8f98a8', { op: 0.65 }); f.line(P([[0, -262], [-3, -190], [-4, -114]]), 3, '#5d6472', { op: 0.8 }); });
    for (const q of [[[-36, -150], [-24, -136], [-10, -126]], [[36, -150], [24, -135], [10, -125]], [[-26, -104], [-14, -118], [-8, -132]], [[26, -104], [14, -118], [8, -132]]]) { const c = curve(P(q), 4); f.part(band(c, c.map((_, i) => 17 - 9 * i / c.length)), { fill: C.gold, shadow: C.goldD, light: C.goldL, shade: 0.4, maxShade: 5, inkW: 2, inkHeavy: 4 }); } }
  return f;
}

// the eyes and what moves with them. g: { x, y } where the irises look (0, 0: down at the cards), look 0..1 how far the lids have risen, knot 0..1
function eyes(g = {}) {
  const f = setup(239), look = g.look || 0, k = g.knot || 0;
  for (const s of [-1, 1]) {
    const lift = look * 9 - k * 3, X = (x, y) => [(98 + x) * s, 6 + y], Q = l => P(l.map(p => { const q = X(p[0], p[1]); return p[2] ? [q[0], q[1], 1] : q; }));
    const up = [[-62, 18], [-38, 9 - lift * 0.4], [-10, 2 - lift], [22, -7 - lift], [48, -14 - lift * 0.4], [68, -20]], lo = [[68, -20], [44, -1], [16, 11 - k * 3], [-16, 19 - k * 3], [-42, 21], [-62, 18]];
    const eye = Q([...up, ...lo.slice(1, -1)]), ic = [O[0] + (98 - 8) * s + (g.x || 0), O[1] + 6 + 15 - look * 11 + (g.y || 0)];
    f.flat(eye, '#cfd4c6', { stroke: INK, sw: 3 });
    clip(f, eye, () => { f.flat(Q([[-70, -40], [80, -40], [70, -12 - lift], [20, 1 - lift], [-20, 9 - lift], [-60, 20]]), '#2a3040', { op: 0.62 }); f.flat(ell(ic, 19, 19, 0, 18), '#5f7f8a'); f.flat(ell(ic, 15, 15, 0, 18), '#a8c8cc'); f.flat(ell(add(ic, [0, 5]), 12, 9, 0, 14), '#d6ecec', { op: 0.8 }); f.flat(ell(ic, 4, 4.6, 0, 10), '#1a2228'); f.flat(ell(add(ic, [-6, 9]), 4.4, 2.8, 0, 8), '#fff0c8');
      for (const q of [[[-52, 15], [-38, 13], [-28, 16]], [[-46, 19], [-34, 19]], [[54, -8], [42, -2], [34, 0]]]) f.line(Q(q), 2.4, '#9a4b4b', { op: 0.75 }); f.stroke(Q([[-52, 19], [-14, 20 - k * 2], [22, 9 - k * 3], [50, -5]]), 6, C.hot, { op: 0.85 }); });
    // the slipped lid, its folds, and its hard dark edge
    const lid = f.part(Q([[-68, 14], [-52, -10], [-16, -26 - lift * 0.4], [26, -34 - lift * 0.4], [62, -30], [84, -26], [68, -18], [48, -13 - lift * 0.4], [22, -6 - lift], [-10, 3 - lift], [-38, 10 - lift * 0.4], [-62, 19]]), { fill: '#717a78', shadow: '#1a1e2a', light: '#e6b27a', shade: 0.34, maxShade: 9, inkW: 0, inkHeavy: 0, cast: false, rim: false }); clip(f, lid, () => { line(f, Q([[-56, 2], [-16, -14 - lift * 0.6], [26, -21 - lift * 0.6], [70, -22]]), 5, 0.75); line(f, Q([[-46, -8], [-10, -22 - lift * 0.4], [30, -28 - lift * 0.4]]), 3.4, 0.5); });
    f.stroke(curve(Q([[-70, 18], ...up.slice(1, -1), [74, -22], [90, -22]]), 4), 11, INK); f.stroke(curve(Q([[-48, 23], [-14, 24 - k * 2], [20, 13 - k * 3], [54, -3]]), 4), 5, INK, { op: 0.9 }); f.stroke(curve(Q([[-44, 30], [-12, 31 - k * 2], [22, 21 - k * 3], [56, 5]]), 4), 5, '#e8ae72', { op: 0.7 });
    // the brow: a wet grey ledge, low over the inner corner; hairs lie outward along it
    const dn = k * 7, br = f.part(P([[14, -30 + dn], [34, -50 + dn], [82, -58 + dn * 0.5], [136, -72], [180, -76], [204, -62], [182, -56], [138, -48], [92, -36 + dn * 0.6], [46, -24 + dn], [22, -16 + dn]].map(p => [p[0] * s, p[1]])), { fill: '#4d524c', shadow: '#0f1118', light: '#b08a5c', shade: 0.4, maxShade: 9, inkW: 2.4, inkHeavy: 5.4, cast: true }); clip(f, br, () => { for (let i = 0; i < 26; i++) { const x = 14 + i * 7.4, y = -26 - i * 1.6 + dn * (1 - i / 26); f.line(P([[x * s, y + 6], [(x + 14) * s, y - 12], [(x + 30) * s, y - 20]]), 2.6, i % 3 ? '#0e1015' : i % 2 ? '#cfa878' : '#8fa6b4', { op: 0.7 }); } });
  }
  line(f, P([[-13, -62], [-8 + k, -40 + k * 5], [-15, -18]]), 7, 0.9, INK); line(f, P([[13, -62], [8 - k, -40 + k * 5], [15, -18]]), 7, 0.9, INK); if (k) line(f, P([[-2, -56], [0, -38], [-2, -22]]), 4, k * 0.8, INK);
  return f;
}
module.exports = { back, body, eyes, O };
