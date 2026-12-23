// World XI, the Clock Sentry, redrawn (2026-12-23). "Tick, then tock. Always in that order. Plan for it." The observatory's gate guard,
// made by the man who made its clocks: a soldier's armour with no soldier in it. A barrel of brass with the dial let into the breast,
// one minute short of twelve; a turntable of teeth at the waist; iron knuckle joints; a sallet with a slot and nothing behind it.
// 3D: he stands square, turned a third to the right. The dial lies on the breastbone, so it is a little narrow and its far rim is
// deeper. The near arm hangs; the far one comes round the front of the barrel to the staff, whose foot is on the ground before him.
// The picture is turned over in the game: the dial is written the wrong way round here (DF) so that it reads right there.
// Bones as before: the man; halberd (hand_f), hand_hour, hand_min (torso, at the dial's middle), keys, tasset (pelvis).
'use strict';
const Q = require('./kit_spireB');
const { E, INK, T, Z, make, fist, dense, clipDraw, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;

function clockSentry() {
  const K = make(1104, 1100, [440, 1070], 1, 1.5), { f, solid, cyl, plate, rivets, snow, hoar, ice, burn, rib } = K, GY = 1070;
  const BR = ['#f3e0ae', '#bf9f5f', '#806539', '#4b3822', '#241910'], IR = ['#a9b2bc', '#69717c', '#454b55', '#2b2f37', '#15171c'], ST = ['#dfe6ea', '#9aa5ae', '#69747f', '#434c58', '#22272f'], dk = (t, k) => t.map(c => mix(c, '#0d1018', k)), BF = dk(BR, 0.34), IF = dk(IR, 0.3);
  const O = { step: 2.6, soft: 11, hatch: 9, hl: 16, noise: 0.05 };
  const Pv = [436, 632], SN = [386, 414], EN = [350, 556], WN = [366, 690], SF = [524, 404], EF = [590, 536], WF = [634, 596], HN = [404, 662], KN = [390, 846], AN = [376, 1006], HF_ = [474, 656], KF = [500, 842], AF = [514, 1004], HC = [472, 284], H = 146, HF = frame(HC, 0.02, H), DC = [462, 498];
  Q.humanJoints(f, { P: Pv, T: [438, 612], N: [452, 372], SN, EN, WN, SF, EF, WF, HN, KN, AN, HF: HF_, KF, AF });
  f.joint('halberd', WF, 'hand_f').joint('hand_hour', DC, 'torso').joint('hand_min', DC, 'torso').joint('keys', [338, 640], 'pelvis').joint('tasset', [440, 632], 'pelvis');
  // what time does to brass: dents with a lit lip, scratches, green in the seams, soot
  const wear = (o, n = 1) => { const b = E.bbox(o), A = (b[2] - b[0]) * (b[3] - b[1]) / 2600 * n, D = dense(o, 4), p = () => { for (let i = 0; i < 20; i++) { const q = [b[0] + f.r() * (b[2] - b[0]), b[1] + f.r() * (b[3] - b[1])]; if (Q.inside(D, q)) return q; } return o[0]; };
    for (let i = 0; i < A * 0.5; i++) { const c = p(), r = 4 + f.r() * 7; f.stroke([add(c, [-r, r * 0.2]), add(c, [0, -r * 0.55]), add(c, [r * 0.9, 0])], 2.6, BR[4], { op: 0.55 }); f.stroke([add(c, [-r * 0.7, r * 0.6]), add(c, [0, r * 0.4]), add(c, [r * 0.8, r * 0.3])], 2.2, BR[0], { op: 0.55 }); }
    for (let i = 0; i < A * 1.6; i++) { const c = p(), d = rot([10 + f.r() * 22, 0], -0.6 + f.r() * 0.7); f.line([c, add(c, d)], 1.1, i % 3 ? BR[4] : BR[0], { op: 0.5 }); } for (let i = 0; i < A; i++) { const c = p(); f.stroke([c, add(c, [1, 9]), add(c, [0, 16 + f.r() * 22])], 2 + f.r() * 3, i % 2 ? '#5f8f7e' : BR[4], { op: 0.3 }); } };
  const pin = (p, r, t = IR) => { f.flat(ell(add(p, mul(f.L, -r * 0.18)), r * 1.12, r * 1.12, 0, 14), INK, { op: 0.8 }); solid(ell(p, r, r, 0, 14), [{ c: p, rx: r * 1.15, ry: r * 1.15, h: r * 0.8 }], t, { o: { step: 1.8, soft: 3, hatch: 6, hl: 7 }, iw: 1.2, ih: 2.6 }); const s = Z([[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]].map(q => add(p, mul(rot(q, 0.5), r)))); f.flat(s, '#101217'); f.line([s[0], s[1]], 1.4, t[0], { op: 0.7 }); };
  // a limb of plate: a shaped tube with a rolled edge at each end, a ridge, and rivets. L list of [u] where lames overlap
  const limb = (a, b, w, t, x = {}) => { const q = rib([a, lerp(a, b, 0.5), b], w, t, { tip: false, o: O, m: (q, W) => [{ p: [q(0.06, x.rd ?? -0.2), q(0.5, x.rd ?? -0.2), q(0.94, x.rd ?? -0.2)], r: [6, 8, 6], h: 1, add: true }], after: q => { wear(q.o); for (const u of x.lames || []) { const L = [q(u, 1), q(u + 0.035, 0), q(u, -1)]; f.stroke(L.map(p => add(p, [0, 4])), 5, t[4], { op: 0.55 }); f.line(L, 2, INK); f.line(L.map(p => add(p, [0, -3])), 1.6, t[0], { op: 0.75 }); for (const v of [-0.66, 0.66]) rivets(q(u + 0.06, v), q(u + 0.06, v), 1, 3, t); } if (x.after) x.after(q); } });
    for (const u of [0.02, 0.98]) { const l = [q(u, 1.1), q(u + (u < 0.5 ? 0.03 : 0.03), 0), q(u, -1.1)]; f.line(l, 9, INK); f.line(l, 5.4, t[1]); f.line(l.map(p => add(p, [0, -1.5])), 1.6, t[0], { op: 0.9 }); } return q; };

  // ================= the far leg and the far arm's root
  const leg = (h, k, a, s, t, i) => {
    f.bone('thigh_' + s); cyl(h, lerp(h, k, 0.9), 20, 18, i); limb(lerp(h, k, 0.02), lerp(h, k, 0.84), [82, 84, 74, 62, 58], t, { lames: [0.72] });
    f.bone('shin_' + s); cyl(k, add(a, [0, -8]), 17, 14, i); limb(lerp(k, a, 0.16), lerp(k, a, 0.9), [56, 66, 64, 52, 46], t, { rd: 0.25, lames: s === 'n' ? [] : [0.3] });
    // the knee: a cop with a keel and a side wing, on an iron pin
    { const c = add(k, [3, 0]), o = [[-34, -28], [-10, -38], [22, -34], [40, -10], [41, 12], [24, 34], [-8, 38], [-34, 28], [-44, 0]].map(p => add(c, p)); solid(o, [{ c, rx: 46, ry: 42, h: 32 }, { p: [add(c, [18, -38]), add(c, [26, 0]), add(c, [18, 38])], r: [6, 8, 6], h: 1, add: true }], t, { o: O, after: () => { wear(o); for (const y of [-18, 18]) f.line([add(c, [-42, y]), add(c, [0, y * 1.25]), add(c, [40, y])], 1.8, t[4], { op: 0.8 }); } }); const w = [[-30, -20], [-58, -28, 1], [-52, 0], [-58, 26, 1], [-30, 20]].map(p => [...add(c, p), ...(p[2] ? [1] : [])]); solid(w, [{ p: [add(c, [-26, 0]), add(c, [-60, 0])], r: [22, 24], h: 0.5 }], t, { o: O }); pin(add(c, [-24, 0]), 11, i); }
    // the foot: an iron ball at the ankle, sabaton in five lames
    f.bone('foot_' + s); solid(ell(a, 21, 20, 0, 16), [{ c: a, rx: 24, ry: 23, h: 20 }], i, { o: { step: 2, soft: 4, hatch: 7, hl: 9 } }); const F = q => q.map(p => [a[0] + p[0], GY + p[1], ...p.slice(2)]); solid(F([[-34, 0, 1], [-38, -22], [-30, -50], [-6, -58], [20, -52], [52, -36], [86, -22], [108, -10], [112, 0, 1]]), [{ p: F([[-8, -30], [40, -20], [100, -6]]), r: [36, 26, 12], h: 0.95 }], t, { o: O, after: () => { for (const [x, y, x2] of [[14, -56, 24], [38, -45, 48], [60, -34, 70], [82, -26, 90]]) { f.stroke(F([[x, y], [x2 + 2, y * 0.5], [x2 - 4, 2]]).map(p => add(p, [4, 0])), 5, t[4], { op: 0.5 }); f.line(F([[x, y], [x2 + 2, y * 0.5], [x2 - 4, 2]]), 2, INK); f.line(F([[x - 3, y], [x2 - 1, y * 0.5], [x2 - 7, 2]]), 1.4, t[0], { op: 0.7 }); } } }); rivets(F([[-20, -14]])[0], F([[4, -14]])[0], 2, 3, t); f.stroke(F([[-36, -4], [30, -3], [110, -3]]), 5, t[4], { op: 0.7 });
    if (s === 'n') { hoar(F([[30, -46], [70, -30], [104, -12]]), 12, [0, 1]); } };
  leg(HF_, KF, AF, 'f', BF, IF);

  // ================= the staff, planted; the far arm brought round to it
  f.bone('halberd');
  { const a = [640, 1068], b = [634, 330]; cyl(a, b, 11, 9.5, T.oak, { o: { step: 2.2, hatch: 8, hl: 13 }, after: () => { for (let i = 0; i < 34; i++) { const y = 340 + f.r() * 720; f.stroke([[627 + f.r() * 16, y], [629 + f.r() * 14, y + 24], [627 + f.r() * 15, y + 50]], 1.6, i % 3 ? T.oak[4] : T.oak[0], { op: 0.65 }); } } }); cyl([640, 1068], [640, 1030], 13, 13, IR); f.part([[630, 1056], [650, 1056], [641, 1072, 1]], { fill: IR[1], shadow: IR[4], light: IR[0], shade: 0.4, inkW: 1.6, inkHeavy: 3, hatch: false, cast: false });
    const G = K.halberd([634, 318], -Math.PI / 2, 1.3, 1, { t: ST }); { const p = [G([[-66, 76]])[0], G([[-50, 46]])[0], G([[-32, 10]])[0]].sort((q, r) => q[0] - r[0]); ice(p, 6, 26, 96); } snow([G([[64, 64]])[0], G([[46, 38]])[0], G([[34, 14]])[0]].sort((q, r) => q[0] - r[0]), 8); ice([G([[-38, -60]])[0], G([[-14, -40]])[0]].sort((q, r) => q[0] - r[0]), 2, 16, 44); burn(G([[30, 60]])[0], 1.9, 90, 4.4, 2); hoar([[646, 380], [650, 700], [652, 1000]], 13, [-0.4, 1], { n: 0.6 }); }
  f.bone('upperarm_f'); cyl(SF, EF, 17, 15, IF); limb(lerp(SF, EF, 0.1), lerp(SF, EF, 0.82), [70, 74, 66, 56], BF, { lames: [0.4] });
  f.bone('forearm_f'); cyl(EF, WF, 15, 14, IF); limb(lerp(EF, WF, 0.3), lerp(EF, WF, 1.0), [54, 52, 50, 58], BF); { const o = [[-30, -22], [0, -34], [28, -20], [34, 8], [16, 30], [-16, 32], [-34, 10]].map(p => add(EF, p)); solid(o, [{ c: EF, rx: 38, ry: 38, h: 28 }], BF, { o: O }); pin(add(EF, [-6, 4]), 11, IF); }

  // ================= hips: the turntable, the spindle; then the near leg
  f.bone('pelvis'); solid([[362, 624], [440, 634], [512, 622], [518, 668], [500, 706], [440, 716], [380, 708], [360, 670]], [{ p: [[366, 660], [440, 668], [514, 658]], r: [42, 46, 40], h: 0.9 }], IR, { o: O });
  leg(HN, KN, AN, 'n', BR, IR);

  // ================= the fauld: five hoops of brass, each over the next below
  f.bone('tasset');
  for (let i = 4; i >= 0; i--) { const y = 640 + i * 23, w = 82 + i * 7, xc = 440 + i * 1.5, o = [[xc - w, y - 10], [xc - w * 0.4, y + 2], [xc + w * 0.3, y + 3], [xc + w, y - 12], [xc + w + 2, y + 15], [xc + w * 0.32, y + 34], [xc - w * 0.4, y + 33], [xc - w - 3, y + 18]].map((p, j) => (j === 0 || j === 3 || j === 4 || j === 7 ? [...p, 1] : p)); f.stroke([[xc - w * 0.84, y + 29], [xc, y + 40], [xc + w * 0.84, y + 26]], 9, '#0f0b08', { op: 0.5 });
    solid(o, [{ p: [[xc - 10, y - 60], [xc - 4, y + 80]], r: [w * 1.03, w * 1.03], h: 0.85 }, { p: [[xc - w, y + 14], [xc - w * 0.4, y + 28], [xc + w * 0.32, y + 29], [xc + w, y + 10]], r: [5, 5, 5, 5], h: 0.9, add: true }], BR, { o: O, after: () => { wear(o, 0.8); } }); for (const u of [-0.86, -0.5, 0.04, 0.6, 0.9]) { const p = [xc + u * w, y + 10 + 14 * (1 - u * u) - 4]; rivets(p, p, 1, 3.4, BR); } }
  ice([[352, 756], [440, 768], [530, 750]], 9, 16, 66); hoar([[524, 640], [536, 700], [544, 740]], 14, [-0.5, 0.7]);
  { const x0 = 366, x1 = 512; f.bone('pelvis'); // the ring of teeth his waist turns on
    solid([[x0, 608], [440, 618], [x1, 606], [x1 + 2, 628], [440, 642], [x0 - 2, 630]], [{ p: [[438, 560], [438, 700]], r: [78, 78], h: 0.85 }], BR, { o: O, after: () => { for (let i = 0; i <= 17; i++) { const t = Math.PI * (i + 0.5) / 18, x = 439 - Math.cos(t) * 75, d = Math.sin(t), y = 618 + d * 8; f.flat(Z([[x - 3 * d - 0.6, y - 9], [x + 3 * d + 0.6, y - 9], [x + 2.2 * d + 0.5, y + 13], [x - 2.2 * d - 0.5, y + 13]]), '#120d0a', { op: 0.9 }); f.line([[x + 3 * d + 1.6, y - 8], [x + 2.4 * d + 1.4, y + 12]], 1.3, BR[0], { op: 0.7 }); } } }); }

  // ================= the barrel of the breast
  f.bone('torso');
  { const o = [[372, 400], [404, 378], [452, 370], [500, 378], [532, 402], [552, 450], [556, 510], [544, 566], [520, 604], [440, 618], [366, 606], [346, 566], [336, 500], [346, 444]];
    solid(o, [{ p: [[446, 440], [444, 590]], r: [112, 92], h: 0.9 }, { c: [466, 490], rx: 96, ry: 112, h: 18, add: true }, { p: [[350, 560], [440, 590], [540, 556]], r: [6, 7, 6], h: 0.9, add: true }, { p: [[376, 408], [370, 500], [382, 596]], r: [5, 6, 5], h: 1, add: true, k: -1 }], BR, { o: O, after: () => { wear(o, 1.1); f.line([[378, 402], [370, 500], [383, 606]], 2.2, INK); f.line([[374, 404], [366, 500], [379, 604]], 1.6, BR[0], { op: 0.7 }); f.line([[346, 574], [440, 604], [542, 570]], 2, BR[4], { op: 0.9 });
      // engraved: a border of stars, the maker's name
      for (let i = 0; i < 9; i++) { const u = i / 8, p = [382 + u * 152, 388 - Math.sin(u * 3.14) * 6 + (u > 0.8 ? 8 : 0)]; f.line([add(p, [-4, 0]), add(p, [4, 0])], 1.4, BR[4]); f.line([add(p, [0, -5]), add(p, [0, 5])], 1.4, BR[4]); } } });
    rivets([360, 440], [354, 540], 5, 3.6, BR); rivets([390, 410], [388, 590], 7, 3.2, BR);
    // the dial. DF: designed as it is read in the game, set down reversed
    const TL = 0.0, KX = 0.86, DF = (r, a, dx = 0, dy = 0) => [DC[0] - (Math.sin(a) * r + dx) * KX, DC[1] - Math.cos(a) * r + dy], ring = (r, n = 48, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => DF(r, i * 2 * Math.PI / n, dx, dy));
    f.stroke([...ring(110, 40, 0, 5), DF(110, 0, 0, 5)], 13, '#0f0b08', { op: 0.55 }); f.part(ring(107), { fill: BR[2], shadow: BR[4], light: BR[0], shade: 0.4, maxShade: 9, inkW: 2.2, inkHeavy: 5, hatch: false, cast: false }); { const seg = (r, c, w, a0, a1) => f.stroke(Array.from({ length: 14 }, (_, i) => DF(r, a0 + (a1 - a0) * i / 13)), w, c, { op: 0.95 }); seg(101, BR[1], 8, -2.6, 0.5); seg(102, BR[0], 4.4, -1.9, -0.2); seg(100, BR[3], 8, 0.9, 3.2); seg(103, BR[1], 2.4, 1.3, 2.6); } for (let i = 0; i < 12; i++) rivets(DF(101, i * Math.PI / 6 + 0.26), DF(101, i * Math.PI / 6 + 0.26), 1, 3.2, BR); f.line([...ring(93), DF(93, 0)], 3.4, INK);
    const face = ring(92), fd = f.part(face, { fill: '#d9dcd3', shadow: '#8a949a', light: '#f7f8f2', shade: 0.16, maxShade: 12, inkW: 1.6, inkHeavy: 2.4, hatch: false, cast: false, gritOp: 0.3 });
    clipDraw(f, fd, () => {
      f.flat([...ring(96), DF(96, 0), ...ring(86, 48, 5, 7).reverse(), DF(86, 0, 5, 7)], '#5b636c', { op: 0.55 });   // the shadow of the bezel
      f.line([...ring(84), DF(84, 0)], 1.3, '#23262e'); f.line([...ring(78), DF(78, 0)], 1.1, '#23262e'); f.line([...ring(54), DF(54, 0)], 1.1, '#23262e'); for (let i = 0; i < 60; i++) f.line([DF(78, i * Math.PI / 30), DF(84, i * Math.PI / 30)], i % 5 ? 1 : 2.6, '#23262e');
      // numerals: each a few strokes on its own little ground, feet to the middle
      const N_ = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], wd = { I: 5, V: 11, X: 11 }; N_.forEach((s, i) => { const a = i * Math.PI / 6, W = [...s].reduce((q, c) => q + wd[c], 0); let x = -W / 2; for (const c of s) { const p = (u, v) => { const X = x + u * wd[c], R = 57 + v * 18; return DF(R, a + X / 66); }; if (c === 'I') f.line([p(0.5, 0), p(0.5, 1)], 2.8, '#1c1e26'); if (c === 'V') { f.line([p(0.1, 1), p(0.5, 0)], 3, '#1c1e26'); f.line([p(0.9, 1), p(0.5, 0)], 1.3, '#1c1e26'); } if (c === 'X') { f.line([p(0.1, 1), p(0.9, 0)], 3, '#1c1e26'); f.line([p(0.9, 1), p(0.1, 0)], 1.3, '#1c1e26'); } for (const v of [0.03, 0.97]) f.line([p(0.0, v), p(1, v)], 0.9, '#1c1e26'); x += wd[c]; } });
      // the sun engraved round the arbor
      const s = []; for (let i = 0; i < 32; i++) s.push([...DF(i % 2 ? 27 : i % 4 ? 38 : 48, i * Math.PI / 16), 1]); f.part(s, { fill: BR[1], shadow: BR[3], light: BR[0], shade: 0.25, maxShade: 5, inkW: 1.1, inkHeavy: 2, hatch: false, cast: false }); f.line([...ring(24, 24), DF(24, 0)], 1.4, BR[4]);
      for (let i = 0; i < 14; i++) { const a = f.r() * 6.28, r = 20 + f.r() * 66, p = DF(r, a), j = Q.jag(f, [p, add(p, rot([24 + f.r() * 26, 0], f.r() * 6.28))], 3, 8); f.line(Z(j), 0.8, '#6f787e', { op: 0.7 }); }   // crazing
    });
    hoar([[536, 410], [556, 460], [558, 540], [538, 590]], 18, [-0.6, 0.6]); hoar([[392, 384], [450, 372], [506, 380]], 14, [0.2, 1]); }
  const hd = (r, a) => { const KX = 0.86; return [DC[0] - Math.sin(a) * r * KX, DC[1] - Math.cos(a) * r]; };
  const handOf = (a, q) => q.map(p => { const c = hd(p[1], a), e = [-Math.cos(a) * 0.86, Math.sin(a)]; return [...add(c, mul(e, p[0])), ...(p[2] ? [1] : [])]; });
  const steel = { fill: '#2f3a4e', shadow: '#0f131c', light: '#8fa4bd', shade: 0.4, maxShade: 3, inkW: 1.4, inkHeavy: 2.6, hatch: false, cast: false };
  f.bone('hand_hour'); { const a = -0.0083, q = handOf(a, [[-3.4, -16], [-3, 26], [-9, 34], [-8, 44], [-3.4, 48], [0, 62, 1], [3.4, 48], [8, 44], [9, 34], [3, 26], [3.4, -16]]); f.flat(q.map(p => add(p, [-3, 4])), '#3a4048', { op: 0.5 }); f.part(q, steel); f.flat(handOf(a, [[-4, 36], [0, 31], [4, 36], [0, 43]]), '#d9dcd3'); }
  f.bone('hand_min'); { const a = -0.1047, q = handOf(a, [[-3.6, -24], [-2.6, 40], [-6, 50], [-2.2, 58], [0, 85, 1], [2.2, 58], [6, 50], [2.6, 40], [3.6, -24], [0, -30]]); f.flat(q.map(p => add(p, [-4, 6])), '#3a4048', { op: 0.5 }); f.part(q, steel); solid(ell(DC, 9, 10, 0, 14), [{ c: DC, rx: 11, ry: 12, h: 8 }], BR, { o: { step: 1.6, soft: 3, hatch: 6, hl: 7 }, iw: 1.3, ih: 2.6 }); }
  // the crystal over it: a star of cracks low down, frost from the rim
  f.bone('torso');
  { const KX = 0.86, DF = (r, a) => [DC[0] - Math.sin(a) * r * KX, DC[1] - Math.cos(a) * r]; for (let i = 0; i < 150; i++) { const a = 1.7 + f.r() * 2.9, r = 92 - Math.pow(f.r(), 1.7) * 34, p = DF(r, a); f.stroke([p, DF(r - 7, a + 0.03), DF(r - 13 - f.r() * 9, a + (f.r() - 0.5) * 0.22)], 1.4 + f.r() * 1.8, f.r() < 0.75 ? '#ffffff' : '#bfd0d9', { op: 0.85 }); } const c = DF(50, 2.2); for (const [r, a] of [[90, 1.5], [90, 2.1], [90, 2.75], [12, 1.2], [60, 0.9], [66, 3.2]]) { const j = Q.jag(f, [c, DF(r, a)], 4, 12); f.line(Z(j), 1.9, '#2a333d', { op: 0.85 }); f.line(Z(j.map(p => add(p, [1, -1.4]))), 1, '#ffffff', { op: 0.95 }); }
    f.flat([DF(86, -0.95), DF(88, -0.6), DF(86, -0.28), DF(62, -0.36), DF(58, -0.9)], '#ffffff', { op: 0.32 }); ice([DF(112, 2.7), DF(112, 3.14), DF(112, 3.6)].sort((a, b) => a[0] - b[0]), 6, 14, 48); snow([DF(108, -0.75), DF(110, -0.3), DF(110, 0.2), DF(108, 0.6)].sort((a, b) => a[0] - b[0]), 8);
    burn([396, 440], 1.9, 130, 5, 3); burn([530, 560], -2.2, 90, 4, 2); }

  // ================= the neck and the gorget
  f.bone('head'); cyl([462, 400], [464, 340], 27, 27, IR, { after: () => { for (let y = 344; y < 400; y += 9) f.line([[432, y], [464, y + 5], [494, y]], 3, IR[4], { op: 0.85 }); } });
  f.bone('torso'); for (const [y, w, h] of [[386, 74, 26], [368, 56, 24]]) { const xc = 456, o = [[xc - w, y - 4], [xc - w * 0.5, y - h * 0.7], [xc + w * 0.4, y - h * 0.75], [xc + w, y - 6], [xc + w * 1.02, y + 10], [xc + w * 0.4, y + h * 0.75], [xc - w * 0.4, y + h * 0.8], [xc - w * 1.02, y + 12]]; solid(o, [{ p: [[xc - w * 0.8, y], [xc, y + 8], [xc + w * 0.8, y]], r: [h * 0.8, h, h * 0.8], h: 0.9 }], BR, { o: O, after: () => f.line([[xc - w, y + 8], [xc - w * 0.4, y + h * 0.62], [xc + w * 0.4, y + h * 0.58], [xc + w, y + 6]], 1.7, BR[4]) }); rivets([xc - w * 0.7, y + 5], [xc + w * 0.72, y + 3], 5, 2.8, BR); }

  // ================= the sallet: skull, tail, visor with its slot, bevor. Nobody in it
  f.bone('head');
  { const bv = HF([[0.5, 0.22], [0.55, 0.36], [0.46, 0.56], [0.26, 0.7], [-0.04, 0.7], [-0.28, 0.58], [-0.34, 0.36], [-0.2, 0.24], [0.1, 0.22]]), p1 = q => HF([q])[0];
    solid(bv, [{ c: p1([0.06, 0.38]), rx: 0.52 * H, ry: 0.36 * H, h: 0.3 * H }, { p: HF([[0.44, 0.24], [0.44, 0.42], [0.3, 0.66]]), r: [7, 9, 7], h: 1.1, add: true }], BR, { o: O, after: () => { wear(bv); for (let i = 0; i < 13; i++) { const p = p1([0.02 + (i % 5) * 0.075 + (i > 4 ? 0.035 : 0) + (i > 8 ? 0.035 : 0), 0.38 + Math.floor(i / 5) * 0.075 - (i % 5) * 0.012]); f.flat(ell(p, 3, 3.6, 0, 8), '#0b0908'); f.stroke([add(p, [-3, 3]), add(p, [0, 5]), add(p, [3, 3])], 1.2, BR[0], { op: 0.7 }); } } }); f.line(HF([[-0.32, 0.36], [0.0, 0.32], [0.3, 0.31], [0.53, 0.3]]), 1.8, BR[4]);
    f.flat(HF([[-0.1, 0.0], [0.42, -0.02], [0.45, 0.02], [0.45, 0.12], [-0.08, 0.14]]), '#060507');   // the dark inside
    const vs = HF([[0.5, 0.075], [0.62, 0.13], [0.57, 0.22], [0.5, 0.27], [0.1, 0.29], [-0.16, 0.27], [-0.2, 0.14], [0.0, 0.09]]), sk = HF([[0.46, 0.02], [0.45, -0.2], [0.34, -0.42], [0.12, -0.57], [-0.12, -0.58], [-0.36, -0.44], [-0.5, -0.18], [-0.54, 0.08], [-0.64, 0.28], [-0.8, 0.42, 1], [-0.56, 0.41], [-0.3, 0.32], [-0.16, 0.26], [-0.12, 0.05], [0.1, 0.035]]);
    solid(vs, [{ p: HF([[-0.2, 0.19], [0.2, 0.18], [0.58, 0.17]]), r: [20, 20, 14], h: 1 }, { p: HF([[-0.05, 0.12], [0.3, 0.1], [0.6, 0.125]]), r: [4, 5, 4], h: 1.2, add: true }], BR, { o: O, after: () => wear(vs) }); for (let i = 0; i < 6; i++) f.line(HF([[0.14 + i * 0.06, 0.2], [0.14 + i * 0.06, 0.245]]), 4.4, '#0b0908');
    solid(sk, [{ c: p1([-0.02, -0.14]), rx: 0.52 * H, ry: 0.5 * H, h: 0.42 * H }, { p: HF([[-0.4, 0.1], [-0.56, 0.24], [-0.76, 0.4]]), r: [30, 20, 6], h: 0.9 }, { p: HF([[0.4, -0.26], [0.08, -0.5], [-0.26, -0.44], [-0.44, -0.1]]), r: [6, 8, 7, 5], h: 1.3, add: true }], BR, { o: O, after: () => { wear(sk, 1.4); f.line(HF([[-0.78, 0.4], [-0.52, 0.34], [-0.26, 0.24], [-0.16, 0.2]]), 1.8, BR[4]); f.line(HF([[0.44, -0.02], [0.1, -0.01], [-0.14, 0.01]]), 2, BR[4]); f.line(HF([[0.44, -0.035], [0.1, -0.025], [-0.14, -0.005]]), 1.8, BR[0], { op: 0.8 }); } });
    rivets(p1([-0.5, 0.02]), p1([-0.62, 0.3]), 4, 3, BR); rivets(p1([0.4, -0.08]), p1([0.02, -0.07]), 4, 3, BR);
    // where he is wound: a square on a star plate at the temple
    { const c = p1([-0.2, 0.06]), q = []; for (let i = 0; i < 12; i++) q.push([...add(c, rot([i % 2 ? 14 : 24, 0], i * Math.PI / 6)), 1]); f.part(q, { fill: BR[1], shadow: BR[4], light: BR[0], shade: 0.4, maxShade: 5, inkW: 1.6, inkHeavy: 3.4, hatch: false, cast: false }); pin(c, 10, IR); }
    burn(p1([-0.12, -0.5]), 1.7, 110, 4.6, 3); snow(HF([[-0.42, -0.4], [-0.14, -0.6], [0.12, -0.595], [0.34, -0.44]]), 13); hoar(HF([[0.46, -0.16], [0.48, 0.0], [0.6, 0.14], [0.55, 0.36]]), 13, [-0.6, 0.6]); ice(HF([[0.24, 0.7], [0.48, 0.52]]).sort((a, b) => a[0] - b[0]), 3, 14, 50); ice(HF([[-0.76, 0.43], [-0.5, 0.4]]), 3, 14, 44); }

  // ================= the far hand on the staff
  f.bone('hand_f'); { const G5 = { h: IF[0], l: IF[1], b: IF[2], s: IF[3], d: IF[4] }; fist(f, [612, 580], [636, 604], Math.PI / 2, 54, G5, { over: (d, G) => { for (const v of [-0.3, -0.12]) f.line(G([[-0.6, v], [0.6, v]]), 2.4, IR[4]); } }); for (let i = 0; i < 4; i++) { const p = [646, 583 + i * 14]; rivets(p, p, 1, 2.4, BR); } }

  // ================= his keys
  f.bone('keys');
  { const c = [326, 668], r = ell(c, 17, 20, 0.1, 18); f.line([[340, 640], [334, 654]], 8, INK); f.line([[340, 640], [334, 654]], 4.4, IR[1]); for (const [a, l, t] of [[0.3, 74, IR], [0.08, 88, BR], [-0.14, 66, IR]]) { const G = frame([326, 690], a, 1); f.line(G([[0, 0], [0, l]]), 9, INK); f.line(G([[0, 0], [0, l]]), 5, t[1]); f.line(G([[1.4, 2], [1.4, l]]), 1.4, t[0], { op: 0.8 }); plate(G([[2, l - 20], [18, l - 20], [18, l - 14], [11, l - 14], [11, l - 8], [18, l - 8], [18, l], [2, l]]), t, { max: 3, iw: 1.2, ih: 2.4 }); const e = ell(G([[0, -2]])[0], 9, 10, a, 12); f.line([...e, e[0]], 6.6, INK); f.line([...e, e[0]], 3.2, t[1]); } f.line([...r, r[0]], 8, INK); f.line([...r, r[0]], 4.4, IR[1]); f.line(r.slice(10, 16), 1.6, IR[0]); ice([[304, 760], [330, 778]], 2, 14, 36); }

  // ================= the near arm: pauldron of five plates, an elbow like a hinge, a gauntlet
  f.bone('upperarm_n'); cyl(SN, EN, 18, 16, IR); limb(lerp(SN, EN, 0.3), lerp(SN, EN, 0.86), [70, 74, 66, 58], BR, { lames: [0.55] });
  f.bone('forearm_n'); cyl(EN, WN, 16, 14, IR); limb(lerp(EN, WN, 0.2), lerp(EN, WN, 0.92), [58, 66, 60, 52, 66], BR, { rd: 0.2, lames: [0.8], after: q => { f.line([q(0.1, 0.72), q(0.7, 0.72)], 1.6, BR[4]); f.line([q(0.1, -0.76), q(0.7, -0.76)], 1.6, BR[4]); } });
  { const c = EN, o = [[-36, -18], [-14, -36], [16, -34], [36, -12], [36, 14], [14, 34], [-14, 36], [-38, 16]].map(p => add(c, p)); f.bone('forearm_n'); solid(o, [{ c, rx: 43, ry: 42, h: 32 }], BR, { o: O, after: () => { wear(o); for (const y of [-14, 14]) f.line([add(c, [-38, y]), add(c, [0, y * 1.3]), add(c, [38, y])], 1.8, BR[4], { op: 0.8 }); } }); pin(c, 15, IR); ice([[318, 576], [350, 592], [382, 574]], 4, 18, 64); }
  f.bone('upperarm_n');
  { const L = [[-6, 42, 60, 58], [0, 26, 62, 58], [4, 8, 62, 58], [8, -10, 58, 54]]; L.forEach(([dx, y, w, h], i) => { const c = add(SN, [dx - 8, y]), o = [[-w, 8], [-w * 0.86, -h * 0.5], [-w * 0.4, -h * 0.9], [w * 0.2, -h * 0.94], [w * 0.74, -h * 0.6], [w, 2], [w * 0.96, 18], [w * 0.4, 30], [-w * 0.3, 32], [-w * 0.98, 24]].map(p => add(c, p)); f.stroke([[-w * 0.8, 31], [0, 39], [w * 0.7, 27]].map(p => add(c, p)), 9, '#0f0b08', { op: 0.5 }); solid(o, [{ c: add(c, [0, 6]), rx: w * 1.1, ry: h * 1.12, h: w * 0.72 }, { p: [[-w, 18], [-w * 0.3, 26], [w * 0.4, 24], [w, 12]].map(p => add(c, p)), r: [5, 5, 5, 5], h: 1, add: true }], BR, { o: O, after: () => { wear(o, 0.7); if (i === 3) { const s = []; for (let j = 0; j < 16; j++) s.push([...add(c, add([-6, -12], rot([j % 2 ? 8 : j % 4 ? 16 : 24, 0], j * Math.PI / 8))), 1]); f.flat(s, BR[4], { op: 0.75 }); f.line([...s, s[0]].map(p => add(p, [1, 1.4])), 1.2, BR[0], { op: 0.7, straight: true }); } } }); rivets(add(c, [-w * 0.8, 10]), add(c, [w * 0.82, 6]), 5, 3, BR); });
    burn(add(SN, [-20, -30]), 2.0, 130, 5, 3); snow([[324, 384], [352, 358], [392, 354], [424, 372]], 12); ice([[322, 484], [380, 494]], 4, 18, 60); hoar([[326, 440], [322, 400], [340, 372]], 13, [0.5, 0.8]); }
  // the gauntlet, fingers hanging a little curled, each three brass caps on an iron rod
  f.bone('hand_n');
  { const W = [368, 694]; for (let i = 3; i >= 0; i--) { const b = [W[0] - 20 + i * 14, W[1] + 40 - Math.abs(i - 1.5) * 2], P = [b, add(b, [3, 22]), add(b, [9 + i, 40]), add(b, [18 + i, 52])], q = [13, 12, 10.5]; f.line(P, 11, INK); f.line(P, 7, IR[2]); for (let j = 2; j >= 0; j--) cyl(lerp(P[j], P[j + 1], 0.06), lerp(P[j], P[j + 1], 0.86), q[j] * 0.62, q[j] * 0.56, BR, { bulge: j === 2 ? 0.6 : 0, o: { step: 1.7, soft: 3, hatch: 6, hl: 7 }, iw: 1.1, ih: 2.4 }); }
    { const P = [[W[0] + 22, W[1] + 14], [W[0] + 38, W[1] + 34], [W[0] + 40, W[1] + 54]]; f.line(P, 12, INK); f.line(P, 8, IR[2]); for (const [a, b] of [[0, 1], [1, 2]]) cyl(lerp(P[a], P[b], 0.1), lerp(P[a], P[b], 0.9), 8.5, 7.5, BR, { bulge: b === 2 ? 0.6 : 0, o: { step: 1.7, soft: 3, hatch: 6, hl: 7 }, iw: 1.1, ih: 2.4 }); }
    const o = [[-28, -8], [-10, -14], [14, -13], [30, -4], [32, 22], [24, 42], [-2, 46], [-26, 42], [-32, 18]].map(p => add(W, p)); solid(o, [{ c: add(W, [0, 16]), rx: 38, ry: 36, h: 22 }, ...[0, 1, 2, 3].map(i => ({ c: add(W, [-19 + i * 13, 36]), rx: 8, ry: 9, h: 7, add: true }))], BR, { o: O, after: () => { for (const y of [4, 18]) { f.line([add(W, [-32, y - 2]), add(W, [0, y + 4]), add(W, [32, y - 3])], 2, INK); f.line([add(W, [-32, y - 5]), add(W, [0, y + 1]), add(W, [32, y - 6])], 1.4, BR[0], { op: 0.7 }); } } }); ice([[350, 776], [390, 786]], 3, 12, 40); }
  f.bone('shin_n'); burn([398, 900], 1.4, 110, 5, 3); hoar([[424, 880], [416, 960]], 12, [-0.5, 0.7]); f.bone('thigh_n'); hoar([[446, 700], [436, 800]], 13, [-0.5, 0.7]);
  f.bone('root'); f.flat([[300, 1072], [440, 1062], [640, 1062], [700, 1072], [560, 1084], [360, 1083]], '#141a26', { op: 0.45 });
  return f;
}
module.exports = { heroes: [{ key: 'clock_sentry', name: 'Clock Sentry', tier: 'large', w: 900, h: 1100, flip: true, build: clockSentry }] };
