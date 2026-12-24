// World I, the Brine Siren, redrawn (2026-12-22, art/process/GRADING.md).
// "Its song is the last thing the drowned remember." One of the harbour girls, a daughter of the Mother now: from the waist up
// starved to the ribs in what is left of her shift and laced bodice, from the waist down a conger as thick as a barrel, one
// body from the water to the neck. She rears out of the pool in one long bow, head thrown back, and sings; the face is a sweet
// one as far as the upper lip, and below it the jaw has come down to the collarbone.
// Sides (she faces right, breast turned to us): the far, left arm is held out to you, palm up, fingers calling; the near, right
// arm is flung back behind her for balance, webbed and clawed. Hair lifts off her as if the sea were still round it.
// Behind to front: pool, tail's end, far arm, hair, the eel body, trunk, head, jaw, near arm, the lip of the water.
'use strict';
const H5 = require('./kit_hand5');
const D = require('./kit_flesh_dA');
const { K, KI, E, INK, pal, clip, plane, seeded, hatch, open, flesh, cloth, leather, tube, hand, limb2, sweep, scales, lock, torn, face, marbling, runlet, threads, split, side } = D;
const { foeBase } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, norm, Fig } = E;
const { fx } = KI;
const V = require('./kit_vessel2');

// water lying on a floor: an uneven black sheet with a wet margin, its light broken in short level strokes
function pool(f, c, rx, ry, seed = 3) {
  const R = E.rng(seed), edge = k => Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.2832, w = 1 + 0.05 * Math.sin(a * 3 + seed) + 0.035 * Math.sin(a * 7 + seed * 2); return add(c, [Math.cos(a) * rx * w * k, Math.sin(a) * ry * w * k]); });
  f.flat(edge(1.05), '#1b2730', { op: 0.55 }); f.part(edge(1), { fill: '#0d151e', shade: 0, hi: 0, cast: false, hatch: false, inkW: 1.5, inkHeavy: 0, grime: false, gritOp: 0.2 });
  clip(f, edge(0.985), () => { f.flat(edge(0.8), '#060a10', { op: 0.8 }); for (let i = 0; i < 26; i++) { const x = c[0] + (R() - 0.5) * rx * 1.8, y = c[1] + (R() - 0.5) * ry * 1.6, l = 12 + R() * 34; f.stroke([[x, y], [x + l * 0.5, y + 0.6], [x + l, y]], 1.4 + R() * 1.2, R() < 0.6 ? '#39536a' : '#7fa2b4', { op: 0.35 + R() * 0.25 }); } f.line(edge(0.97).slice(16, 29), 1.6, '#6f93a6', { op: 0.55 }); });
}
// rings where a body goes in: the near half in front of it, uneven
function rings(f, c, rx, ry, n = 3) { for (let i = 0; i < n; i++) { const k = 1 + i * 0.34, a = ell(c, rx * k, ry * k, 0, 26); f.stroke(a.slice(1, 7), 2.6 - i * 0.5, '#8db0c0', { op: 0.65 - i * 0.16 }); f.stroke(a.slice(7, 12), 3 - i * 0.5, '#8db0c0', { op: 0.6 - i * 0.16 }); f.stroke(a.slice(2, 12).map(q => add(q, [0, 2.6])), 2.6, '#04070c', { op: 0.6 - i * 0.12 }); } }

function brineSiren() {
  const f = new Fig(foeBase(120, { shadowTint: '#26304a', mud: '#142028', grimeY: 740 }));
  const X = fx(f), GY = 790;
  const skin = pal('#b9c6c8', { d: '#66749a', dd: '#323a5e', l: '#eef2e8' }), far = pal('#98a6b2', { d: '#525f84', dd: '#2a3154', l: '#cbd5d2' }), tail = pal('#4d6a62', { d: '#25353c', dd: '#121b24', l: '#a5c4b2' }), pale = pal('#b3bfae', { d: '#66786f', l: '#e2e8d4' });
  const fin = pal('#33504c', { d: '#182a2c', dd: '#0c1618', l: '#7ba394' }), lin = pal('#aaa68f', { d: '#62645f', dd: '#363a42', l: '#ddd8c0' }), bod = pal('#4a3a34', { d: '#261e1e', dd: '#130f11', l: '#7e6858' }), hr = pal('#1d2620', { d: '#121814', dd: '#080b0a', l: '#4c6050' });
  const H = 82, W0 = [262, 566], NB = [340, 402], d = norm(sub(NB, W0)), nn = [-d[1], d[0]], TL = E.len(sub(NB, W0)), B = (t, s) => add(add(W0, mul(d, t * TL)), mul(nn, s));
  const HC = [380, 332], hA = -0.3, hF = E.frame(HC, hA, H);
  const SF = B(0.87, 48), EF = [462, 484], WF = [526, 418], SN = B(0.87, -44), EN = [196, 476], WN = [122, 552];
  const PC = [262, 768];
  f.joint('pool', PC).joint('tail_1', [190, 770], 'pool').joint('tail_2', [212, 630], 'tail_1').joint('torso', B(0.02, 0), 'tail_2');
  f.joint('head', B(0.98, 4), 'torso').joint('jaw', hF([[-0.13, 0.14]])[0], 'head').joint('hair', hF([[-0.24, -0.28]])[0], 'head');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('tail_end', [92, 772], 'pool');

  f.bone('pool'); pool(f, PC, 240, 25, 5);

  // ================================================================ the end of the tail, up again behind her, its fin hanging in rags
  f.bone('tail_end');
  { const T = sweep([[99, 774], [104, 742], [94, 690], [62, 650], [44, 606], [58, 566]], [27, 25, 21, 16, 10, 3]), n = T.n;
    const rag = (v, h, a, b) => { const o = [], c = []; for (let i = a; i < b; i += 2) { const t = (i - a) / (b - a), y = h * Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.18)) * (((i / 2) % 4) === 3 ? 0.62 : 1) * (0.85 + f.r() * 0.3); o.push([...add(T.at(i, v), mul(T.N[i], v * y)), (i / 2) % 2 ? 1 : 0]); c.push(T.at(i, v * 0.5)); } const pl = [...o, ...c.reverse()]; f.part(pl, { fill: fin.c, shadow: fin.d, light: fin.l, shade: 0.25, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false }); o.forEach((q, k) => { if (k % 2 === 0) f.line([T.at(a + k * 2, v * 0.9), lerp(T.at(a + k * 2, v), q, 0.92)], 1.1, fin.l, { op: 0.55 }); }); };
    rag(1, 20, 6, n - 1); rag(-1, 15, Math.floor(n * 0.45), n - 1);
    f.part(T.poly, Object.assign(leather(f, tail), { maxShade: 12, inkW: 1.6, inkHeavy: 3 }));
    clip(f, T.poly, () => { f.flat(T.band(0, n - 1, -0.45, -1.3), pale.c, { op: 0.75 }); scales(f, T, 1, n - 14, 10, tail); f.stroke(T.C.slice(6, n - 10).map((_, i) => T.at(i + 6, 0.6)), 4, '#cfe0d8', { op: 0.35 }); });
    X.barnacles([[...T.at(9, 0.5), 6], [...T.at(12, 0.1), 4.4], [...T.at(6, 0.15), 5], [...T.at(15, 0.55), 3.6]]); }

  // ================================================================ far arm: held out to you
  limb2(f, SF, EF, WF, [50, 37, 24, 31, 15], far, ['upperarm_f', 'forearm_f'], { after: ({ pv, h }) => { f.line([pv(0.3, -h[4] * 0.6), pv(0.96, -h[4] * 0.45)], 1.2, far.dd, { op: 0.6 }); marbling(f, pv(0.24, 4), -0.6, 14, '#46508a', 1.3); } });
  f.bone('hand_f'); H5.re(f, () => hand(f, WF, -0.34, 66, far, { view: 'palm', fl: -1, spread: 0.24, curls: [0.24, 0.3, 0.42, 0.52], cdir: 1, thumb: [-0.8, 0.3], sq: 0.82, web: '#6f929a', webTo: 0.8, nail: 0.13, nailBend: 0.2 }), () => H5.hand(f, WF, -0.34, 66, far, { view: 'palm', fl: 1, spread: 0.24, curls: [0.24, 0.3, 0.42, 0.52], cdir: -1, thumb: [-0.8, 0.3], sq: 0.82, web: '#6f929a', webTo: 0.8, nail: 0.13, nailBend: 0.2 }));

  // ================================================================ hair, lifting off her on a current that is not here
  f.bone('hair');
  { const q = z => hF([z])[0], r0 = [[-0.3, -0.34], [-0.4, -0.2], [-0.46, -0.02], [-0.44, 0.16], [-0.38, 0.3], [-0.12, -0.46], [0.04, -0.5]].map(q);
    const base = [q([0.1, -0.48]), [352, 270], [318, 238], [270, 226], [214, 240], [176, 270], [150, 296], [172, 318], [204, 318], [184, 350], [214, 372], [256, 372], [282, 398], [318, 402], q([-0.3, 0.3])];
    f.part(base, { fill: hr.d, shade: 0, hi: 0, inkW: 0, inkHeavy: 0, cast: true, hatch: false });
    const L = [
      [[r0[4], [330, 400], [286, 410], [240, 396], [196, 412], [168, 400]], 20], [[r0[4], [326, 392], [280, 386], [232, 364], [184, 372], [146, 352], [124, 362]], 30], [[r0[3], [318, 366], [262, 350], [206, 340], [158, 312], [112, 320], [84, 300]], 34],
      [[r0[6], [378, 268], [346, 222], [296, 196], [252, 204], [214, 180]], 22], [[r0[5], [352, 268], [312, 222], [254, 212], [196, 184], [148, 196], [104, 176]], 32], [[r0[1], [320, 312], [264, 286], [204, 286], [146, 252], [92, 262], [48, 236]], 36],
      [[r0[0], [332, 288], [286, 248], [226, 246], [166, 216], [112, 226], [66, 204]], 38], [[r0[2], [316, 340], [262, 322], [204, 316], [152, 284], [104, 292], [64, 272], [40, 280]], 32], [[r0[5], [344, 280], [300, 240], [240, 230], [186, 204], [140, 214]], 16], [[r0[2], [306, 336], [250, 330], [196, 326], [160, 340]], 14], [[r0[0], [330, 296], [272, 268], [214, 266], [160, 238], [126, 244]], 15]];
    L.forEach(([c, w], i) => lock(f, c, w, i % 3 === 1 ? pal('#28322a', { d: '#151c17', dd: '#090d0b', l: '#5d7058' }) : hr, { ph: i * 1.7, lit: 0.42 }));
    // finer strands between and past the locks, each springing from one of them
    for (let i = 0; i < 16; i++) { const [c, w] = L[i % L.length], k = c.length, a = c[Math.max(1, k - 4)], b = c[k - 3], e = c[k - 2], g = c[k - 1], sd = i % 2 ? 1 : -1, o = 5 + f.r() * 9; lock(f, [a, add(b, [0, sd * o * 0.5]), add(e, [-6, sd * o]), add(g, [-4 + f.r() * 22, sd * (o + 6 + f.r() * 8)])], 5 + f.r() * 4, hr, { ph: i, lit: 0.35, inkW: 1 }); }
    // what the sea left in it: a horn comb still in place, a scrap of net with its cork
    X.mussel([236, 224], 0.5); X.barnacles([[262, 300, 4], [270, 304, 3]]); }

  // ================================================================ one body: conger to the waist
  const S = sweep([[187, 768], [184, 742], [188, 684], [216, 618], [244, 580], B(0.05, 0), B(0.3, 0)], [72, 70, 64, 53, 40, 29, 24]);
  const iH = S.near([214, 632]), iW = S.near(B(0.02, 0)), n = S.n, cutT = [side([212, 630], [0, 1], 92), side([212, 630], [0, -1], 92)]   // wide: the fin on her back must overlap too, or a gap opens there when she sways;
  split(f, () => {
    // the fin down her back, its rays, torn
    { const o = [], c = []; for (let i = 3; i < iW - 1; i += 2) { const t = i / iW, y = (24 - 14 * t) * (((i / 2) % 5) === 4 ? 0.45 : 1) * (0.85 + f.r() * 0.3); o.push([...add(S.at(i, 1), add(mul(S.N[i], y), [0, 5])), (i / 2) % 2 ? 1 : 0]); c.push(S.at(i, 0.7)); } f.part([...o, ...c.slice().reverse()], { fill: fin.c, shadow: fin.d, light: fin.l, shade: 0.28, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }); o.forEach((q, k) => { if (k % 2 === 0) f.line([S.at(3 + k * 2, 0.9), lerp(S.at(3 + k * 2, 1), q, 0.92)], 1.1, fin.l, { op: 0.55 }); }); }
    f.part(S.poly, Object.assign(leather(f, tail), { shade: 0, hatch: false, inkW: 0, inkHeavy: 0, texOp: 0.14, hi: 0 }));
    clip(f, S.poly, () => {
      // belly plates, pale, crossed by the creases an eel has when it bends
      const e = i => -0.3 - 0.1 * Math.sin(i * 0.5) - (i > iH ? (i - iH) * 0.006 : 0);
      f.flat(S.band(0, n - 1, e, -1.3), pale.c); f.flat(S.band(0, n - 1, i => e(i) + 0.16, e), pale.c, { op: 0.4 });
      for (let i = 1; i < iW; i += 2) { f.line([S.at(i, e(i) - 0.02), S.at(i + 1, -0.68), S.at(i, -1)], 1.4, INK, { op: 0.5 }); f.line([S.at(i + 0.6, e(i) - 0.1), S.at(i + 1.4, -0.66), S.at(i + 0.8, -0.94)], 1.3, pale.l, { op: 0.55 }); }
      // the round of it: shade down the back third and again where it turns under, a lit band along the flank
      f.flat(S.band(0, n - 1, i => 0.34 + 0.07 * Math.sin(i * 0.4), 1.3), tail.d, { op: 0.85 }); f.flat(S.band(0, n - 1, i => 0.7 + 0.05 * Math.sin(i * 0.6), 1.3), tail.dd, { op: 0.6 }); f.flat(S.band(0, n - 1, -0.86, -1.3), pale.d, { op: 0.7 });
      f.flat(S.band(4, iW, i => 0.14 - 0.06 * Math.sin(i * 0.7), i => -0.14 + 0.05 * Math.sin(i * 0.9)), tail.l, { op: 0.32 });
      scales(f, { C: S.C, W: S.W, N: S.N, at: (i, v) => S.at(i, 0.36 + v * 0.66), near: S.near }, 0, iW + 3, 11.5, tail, { fade: 9 });
      for (const [a, b, v, w] of [[4, 13, -0.02, 5], [17, 26, 0.0, 4.6], [29, 37, -0.02, 4]]) { const s = []; for (let i = a; i <= Math.min(b, iW); i += 1) s.push(S.at(i, v)); f.stroke(s, w, '#eaf4ec', { op: 0.55 }); }
      plane(f, [[100, 742], [190, 752], [280, 742], [290, 810], [100, 810]], '#0d1a22', 0.5);   // it darkens where it goes into the water
    });
    f.line(S.C.slice(0, iW + 1).map((_, i) => S.at(i, 1)), 3.2, INK); f.line(S.C.slice(0, iW + 1).map((_, i) => S.at(i, -1)), 2.4, INK);
  }, [['tail_1', cutT[0]], ['tail_2', cutT[1]]]);
  f.bone('tail_1'); X.barnacles([[136, 706, 7], [146, 716, 5], [132, 722, 5.4], [150, 700, 4], [142, 690, 3.6]]); X.mussel([232, 728], 0.7, 1.2); X.mussel([240, 738], 1.2, 1); X.mussel([226, 742], 0.3, 0.9);
  // small fins at the hip, where her legs grew shut
  f.bone('tail_2'); { const r = [236, 622], F = [[0, -10], [22, -4], [50, 10], [40, 14, 1], [58, 26, 1], [40, 26], [48, 42, 1], [28, 34], [30, 50, 1], [12, 34], [-4, 12]].map(q => add(r, q)); f.part(F, { fill: fin.c, shadow: fin.d, light: fin.l, shade: 0.3, inkW: 1.4, inkHeavy: 2.4, hatch: false }); for (const q of [[44, 13], [48, 25], [38, 36], [24, 42]]) f.line([add(r, [4, 2]), add(r, mul(q, 0.55)), add(r, q)], 1.2, fin.l, { op: 0.6 }); }

  // ================================================================ trunk: thrown back, every rib of it
  f.bone('torso');
  const tk = [B(-0.04, 25), B(0.08, 27), B(0.2, 26), B(0.3, 30), B(0.38, 44), B(0.48, 55), B(0.6, 61), B(0.7, 66), B(0.8, 65), B(0.9, 58), B(0.97, 42), B(1.03, 28), B(1.06, 6), B(1.05, -20), B(0.99, -44), B(0.91, -62), B(0.8, -68), B(0.66, -63), B(0.5, -54), B(0.34, -42), B(0.18, -33), B(0.06, -33), B(-0.04, -36)];
  f.part(tk, flesh(f, skin, { shade: 0, hatch: false, inkW: 0, inkHeavy: 0, hi: 0 }));
  clip(f, tk, () => {
    const e = [B(1.08, -4), B(0.9, -18), B(0.7, -14), B(0.52, -18), B(0.38, -10), B(0.2, -2), B(-0.05, 0)];
    plane(f, [...e, B(-0.05, -80), B(1.1, -90)], skin.d, 0.85); plane(f, [B(0.94, -44), B(0.7, -40), B(0.5, -38), B(0.3, -24), B(0, -16), B(0, -80), B(1, -90)], skin.dd, 0.34);
    hatch(f, e, [B(1.05, -50), B(0.8, -72), B(0.55, -62), B(0.3, -44), B(0, -38)], 26, { op: 0.4, bow: 3 });
    // the belly gone in under the arch of the ribs; the arch itself, edge of the cage, both sides of the breastbone
    plane(f, [B(0.36, 46), B(0.4, 22), B(0.47, 8), B(0.4, -8), B(0.33, -30), B(0.2, -20), B(0.12, 4), B(0.16, 20), B(0.26, 27)], skin.d, 0.62); f.stroke([B(0.34, 46), B(0.4, 24), B(0.485, 8), B(0.41, -10), B(0.32, -38)], 4, skin.dd, { op: 0.85 }); f.stroke([B(0.37, 47), B(0.43, 26), B(0.51, 10)], 2.6, skin.l, { op: 0.8 });
    for (let k = 0; k < 4; k++) { const t = 0.45 + k * 0.066; f.stroke([B(t + 0.0, 62), B(t - 0.02, 40), B(t + 0.012, 18)], 4, skin.dd, { op: 0.62 }); f.stroke([B(t + 0.028, 60), B(t + 0.008, 40), B(t + 0.034, 22)], 3, skin.l, { op: 0.8 }); f.stroke([B(t + 0.03, -4), B(t - 0.03, -28), B(t - 0.0, -58)], 4, skin.dd, { op: 0.6 }); f.stroke([B(t + 0.055, -6), B(t - 0.004, -28)], 2.2, skin.l, { op: 0.4 }); }
    f.line([B(0.13, 12), B(0.16, 10), B(0.19, 11)], 2, INK, { op: 0.7 }); plane(f, [B(0.05, 8), B(0.09, 22), B(0.27, 24), B(0.24, 10)], skin.l, 0.4); f.stroke([B(0.36, 9), B(0.26, 8), B(0.2, 10)], 2.2, skin.dd, { op: 0.55 });
    // collarbones: two bars standing off the hollow behind them, running out to the points of the shoulders, the pit between
    plane(f, [B(1.0, 34), B(0.965, 16), B(0.985, 10), B(1.05, 20)], skin.dd, 0.6); plane(f, [B(0.99, -46), B(0.955, -20), B(0.975, -2), B(1.05, -16)], skin.dd, 0.6);
    f.stroke([B(0.915, 56), B(0.95, 34), B(0.925, 16), B(0.945, 4)], 5.4, skin.l, { op: 0.9 }); f.stroke([B(0.89, 55), B(0.925, 33), B(0.9, 15), B(0.93, 4)], 3, skin.dd, { op: 0.85 });
    f.stroke([B(0.925, -60), B(0.95, -36), B(0.915, -14), B(0.945, -2)], 5, mix(skin.c, skin.l, 0.5), { op: 0.85 }); f.stroke([B(0.895, -58), B(0.92, -35), B(0.89, -13), B(0.925, -2)], 3, skin.dd, { op: 0.85 });
    f.flat([B(0.955, 5), B(0.97, 1), B(0.955, -4), B(0.925, 0)], skin.dd, { op: 0.8 });
    for (let k = 0; k < 3; k++) { const t = 0.86 - k * 0.045; f.stroke([B(t, 10 + k * 2), B(t - 0.008, 24), B(t + 0.012, 38)], 2.6, skin.dd, { op: 0.45 }); f.stroke([B(t, -8), B(t - 0.008, -22), B(t + 0.012, -36)], 2.6, skin.dd, { op: 0.4 }); }   // breastbone and the ribs that meet it
    // scales coming up over the hips into the skin
    for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) if (f.r() > r * 0.14) { const c = B(0.02 + r * 0.045, -28 + k * 9 + (r % 2) * 4.5); f.flat([add(c, [-4, 2]), add(c, [0, -4]), add(c, [4, 2])], tail.c, { op: 0.6 - r * 0.07 }); f.line([add(c, [-4, 2]), add(c, [-2.6, -2.4]), add(c, [0, -4]), add(c, [2.6, -2.4]), add(c, [4, 2])], 1, INK, { op: 0.6 - r * 0.07 }); }
    marbling(f, B(0.24, -26), -1.2, 22, '#4a5490', 1.6);
  });
  f.line(tk.slice(0, 11), 1.9, INK); f.line(tk.slice(14), 3, INK);
  // the shift: wet linen over the breast, one strap left; the bodice over it, burst along its lacing by the breath she takes
  { const sh = [B(0.86, 60), B(0.79, 68), B(0.7, 70), B(0.6, 66), ...torn(f, [B(0.56, 62), B(0.53, 34), B(0.525, 0), B(0.54, -34), B(0.58, -62)], 13, mul(d, -1), { step: 14 }), B(0.68, -67), B(0.8, -71), B(0.86, -58), B(0.8, -30), B(0.765, 0), B(0.785, 32)];
    f.part(sh, cloth(f, lin, { maxShade: 11, inkW: 1.4, inkHeavy: 2.6 }));
    clip(f, sh, () => { V.fold(f, [B(0.82, 50), B(0.7, 46), B(0.58, 54)], 7, lin); V.fold(f, [B(0.78, 10), B(0.68, 14), B(0.55, 22)], 7, lin); V.fold(f, [B(0.8, -36), B(0.68, -34), B(0.56, -24)], 8, lin); plane(f, [B(0.8, 40), B(0.78, 58), B(0.68, 60), B(0.67, 42)], lin.l, 0.5); plane(f, [B(0.6, -80), B(0.59, 0), B(0.6, 80), B(0.4, 80), B(0.4, -80)], '#5a6a56', 0.4); });
    f.stitches([B(0.845, 56), B(0.775, 32), B(0.752, 0), B(0.785, -30), B(0.842, -54)], '#56524a', 1);
    f.part([B(0.84, -50), B(0.86, -62), B(0.97, -48), B(1.02, -34), B(1.0, -27), B(0.94, -40)], cloth(f, lin, { inkW: 1.3, inkHeavy: 2.2, cast: false }));   // the strap
    const b1 = [B(0.77, -74), B(0.735, -46), B(0.71, -18), B(0.62, -7), ...torn(f, [B(0.505, -4), B(0.5, -28), B(0.53, -60)], 11, mul(d, -1), { step: 14 }), B(0.65, -68)], b2 = [B(0.75, 70), B(0.725, 56), B(0.7, 36), B(0.6, 30), ...torn(f, [B(0.52, 32), B(0.51, 50), B(0.54, 61)], 9, mul(d, -1), { step: 12 }), B(0.64, 69)];
    for (const [q, a, b] of [[b1, B(0.7, -30), B(0.53, -34)], [b2, B(0.69, 52), B(0.55, 48)]]) { f.part(q, cloth(f, bod, { maxShade: 9, inkW: 1.5, inkHeavy: 2.8 })); clip(f, q, () => V.fold(f, [a, lerp(a, b, 0.5), b], 7, bod)); }
    f.stitches([B(0.69, -15), B(0.62, -11), B(0.52, -9)], bod.l, 1); f.stitches([B(0.68, 38), B(0.6, 34), B(0.53, 37)], bod.l, 1);
    for (const [t, held] of [[0.67, 1], [0.615, 1], [0.56, 0]]) { const a = B(t, -12), b = B(t - 0.01, 34); for (const z of [a, b]) f.flat(ell(z, 2.4, 2.1, 0, 7), '#0d0a0b'); if (held) { const m = add(lerp(a, B(t - 0.04, 34), 0.5), [0, 2]); f.line([a, m, b], 3.4, INK); f.line([a, m, b], 1.7, '#c4b48c'); } else { f.line([a, add(a, [8, 9]), add(a, [5, 22])], 3.2, INK); f.line([a, add(a, [8, 9]), add(a, [5, 22])], 1.6, '#c4b48c'); } } }
  { f.bone('tail_2'); const e = []; for (let k = 0; k <= 8; k++) { const x = -34 + k * 8.6, t = 0.075 + 0.05 * Math.sin(k * 1.9) + (k > 5 ? -0.03 : 0); e.push([...B(t - 0.035, x - 4.3), 1], B(t + 0.012, x)); }
    const S2 = S, reg = [...e, B(-0.02, 60), B(-0.5, 90), B(-0.5, -90), B(-0.02, -60)], q = [...e, B(0.03, 31), S.at(iW - 2, -1), S.at(iW - 6, -1), S.at(iW - 10, -1), S.at(iW - 10, 1), S.at(iW - 6, 1), S.at(iW - 2, 1)];
    clip(f, reg.map(z => [z[0], z[1], 1]), () => { f.part(q, Object.assign(leather(f, tail), { shade: 0, hatch: false, inkW: 0, inkHeavy: 0, hi: 0, cast: false })); clip(f, q, () => { f.flat([B(0.14, 40), B(0.14, 12), B(-0.1, 14), B(-0.3, 12), B(-0.3, 50)], pale.c); f.flat([B(0.2, -12), B(0, -16), B(-0.3, -20), B(-0.3, -60), B(0.2, -60)], tail.d, { op: 0.85 }); for (let i = 0; i < 4; i++) f.line([B(0.03 - i * 0.055, 10), B(0.015 - i * 0.055, 24), B(0.03 - i * 0.055, 36)], 1.3, INK, { op: 0.5 });
      for (let j = 0; j < 10; j++) for (let k = 0; k < 9; k++) { const x = -48 + k * 7 + (j % 2) * 3.5; if (x > 13) continue; const c = B(0.09 - j * 0.052, x), u = [[-5, -2], [-3.6, 3.4], [0, 5.4], [3.6, 3.4], [5, -2]].map(z => add(c, add(mul(nn, z[0]), mul(d, z[1])))); f.line(u, 1.1, INK, { op: 0.62 }); f.line(u.slice(1, 4).map(z => add(z, mul(d, -2))), 1.1, tail.l, { op: 0.4 }); } }); });
    f.line([S.at(iW - 7, 1), S.at(iW - 3, 1), B(0.07, -33)], 3, INK); f.line([B(0.08, 29), B(0.03, 31), S.at(iW - 3, -1), S.at(iW - 7, -1)], 2, INK); f.bone('torso'); }
  X.barnacles([[...B(0.62, -62), 6], [...B(0.55, -57), 5], [...B(0.58, -50), 4]]);
  
  // a cord with a tin token, a harbour girl's
  { const q = [B(1.02, 26), B(0.92, 27), B(0.83, 14), B(0.89, -6), B(1.0, -18)]; f.line(q, 2.8, INK); f.line(q, 1.4, '#8a7a58'); const c = add(B(0.83, 14), [2, 8]); f.part([add(c, [-5, -6]), add(c, [5, -6]), add(c, [6, 3]), add(c, [0, 9]), add(c, [-6, 3])], { fill: '#7b8a80', shadow: '#36443e', light: '#c2cfc2', shade: 0.4, inkW: 1.1, inkHeavy: 1.8, cast: false, hatch: false }); }

  // ================================================================ head: thrown back, singing
  f.bone('head');
  { const j0 = hF([[-0.22, 0.12]])[0], pit = B(0.945, 1), z = q => hF([q])[0], fr = lerp(B(1.0, 25), z([0.06, 0.42]), 0.5);
    const nk = [B(0.965, -46), B(1.02, -30), lerp(B(1.02, -26), z([-0.42, 0.06]), 0.55), z([-0.42, -0.02]), z([0.04, 0.24]), z([0.04, 0.42]), fr, B(0.985, 27), B(0.95, 8), B(0.94, -10)];
    f.part(nk, flesh(f, skin, { shade: 0, hatch: false, inkW: 0, inkHeavy: 0, hi: 0 }));
    clip(f, nk, () => { plane(f, [B(0.93, -14), lerp(B(0.95, -12), z([-0.24, 0.16]), 0.5), z([-0.2, 0.14]), z([-0.5, -0.1]), B(0.98, -60)], skin.d, 0.88); plane(f, [z([-0.22, 0.18]), z([0.1, 0.28]), z([0.1, 0.56]), z([-0.04, 0.5])], skin.dd, 0.55);
      plane(f, [B(1.0, -34), lerp(B(1.02, -30), z([-0.42, 0.02]), 0.5), z([-0.44, 0.0]), z([-0.5, 0.1]), B(0.97, -60)], skin.dd, 0.45); hatch(f, [B(0.98, -16), lerp(B(0.95, -12), z([-0.24, 0.16]), 0.7)], [B(1.0, -36), z([-0.42, 0.08])], 9, { op: 0.45 });
      // the strap of muscle from behind the ear to the pit of the throat, dragged tight by the scream; the windpipe ahead of it
      const m0 = z([-0.27, 0.1]), m = [m0, lerp(m0, pit, 0.35), lerp(m0, pit, 0.7), pit], off = (q, k) => add(q, [k, k * 0.35]);
      f.flat([...m.map((q, i) => off(q, [-9, -9, -7, -3][i])), ...m.map((q, i) => off(q, [8, 8, 6, 3][i])).reverse()], skin.c); f.stroke(m.map(q => off(q, 3)), 7, skin.l, { op: 0.8 }); f.stroke(m.map((q, i) => off(q, [-10, -10, -8, -4][i])), 3.4, skin.dd, { op: 0.9 }); f.stroke(m.map((q, i) => off(q, [9.5, 9.5, 7.5, 4][i])), 3, skin.dd, { op: 0.8 });
      const w0 = z([0.0, 0.44]), w1 = B(0.965, 12); f.stroke([w0, lerp(w0, w1, 0.5), w1], 6, skin.l, { op: 0.6 }); for (const t of [0.42, 0.56, 0.7, 0.84]) f.line([add(lerp(w0, w1, t), [-5, -1]), add(lerp(w0, w1, t), [1, 2]), add(lerp(w0, w1, t), [6, 0])], 1.5, skin.dd, { op: 0.75 }); });
    f.line([B(0.965, -46), B(1.02, -30), lerp(B(1.02, -26), z([-0.42, 0.06]), 0.55), z([-0.42, -0.02])], 2.8, INK); f.line([z([0.03, 0.5]), fr, B(0.985, 28)], 2, INK); }
  const F = face(f, HC, hA, H), { hf, P: FP, FL, LN, ST, clip: FC, wrap } = F;
  // between the jaws there is only the room; at the hinge the cheek is stretched to a web, split where it has torn
  { const wb = [[-0.1, 0.06], [0.05, 0.19], [0.13, 0.225], [0.085, 0.3], [0.05, 0.38], [0.05, 0.47], [0.085, 0.57], [0.02, 0.56], [-0.06, 0.42], [-0.12, 0.24]]; FP(wb, { fill: '#5c3444', shadow: '#26121e', light: '#96626e', shade: 0.4, maxShade: 6, inkW: 1.4, inkHeavy: 2.4 });
    FC(wb, () => { FL([[-0.12, 0.1], [0.0, 0.2], [0.03, 0.32], [0.0, 0.44], [0.03, 0.56], [-0.14, 0.4]], '#170b14', 0.85); }); for (const q of [[[0.11, 0.235], [0.07, 0.36], [0.075, 0.55]], [[0.08, 0.23], [0.03, 0.37], [0.045, 0.52]]]) { ST(q, 3.4, INK); ST(q, 1.9, '#a87a84'); } }
  // the face
  const fc = [[-0.32, -0.3], [-0.14, -0.47], [0.1, -0.49], [0.24, -0.4], [0.31, -0.25], [0.315, -0.17], [0.292, -0.1], [0.296, -0.03], [0.312, 0.06], [0.31, 0.13], [0.325, 0.18], [0.35, 0.222], [0.345, 0.24], [0.28, 0.246], [0.18, 0.236], [0.08, 0.214], [0.0, 0.17], [-0.05, 0.2], [-0.1, 0.32], [-0.16, 0.34], [-0.23, 0.18], [-0.3, 0.02], [-0.36, -0.14]];
  FP(fc, { fill: skin.c, shade: 0, hi: 0, inkW: 0, inkHeavy: 0, tex: 'mottle120', texOp: 0.08 });
  FC(fc, () => { const ed = [[0.02, -0.52], [0.05, -0.4], [0.0, -0.3], [0.05, -0.19], [0.0, -0.1], [-0.02, 0.0], [0.03, 0.08], [0.02, 0.16], [-0.04, 0.24]];
    FL([...ed, [-0.1, 0.5], [-0.6, 0.4], [-0.5, -0.6]], skin.d, 0.85); FL([[-0.14, -0.5], [-0.16, -0.2], [-0.14, 0.05], [-0.1, 0.3], [-0.2, 0.5], [-0.6, 0.3], [-0.5, -0.6]], skin.dd, 0.3); wrap(ed, [[-0.3, -0.4], [-0.36, -0.12], [-0.24, 0.16], [-0.14, 0.34]], 13, 0.36);
    FL([[0.06, 0.0], [0.16, 0.0], [0.25, 0.03], [0.22, 0.06], [0.12, 0.06]], skin.l, 0.6); FL([[0.08, -0.42], [0.2, -0.38], [0.26, -0.28], [0.18, -0.24], [0.08, -0.28]], skin.l, 0.6);
    FL([[-0.02, 0.06], [0.08, 0.09], [0.15, 0.15], [0.12, 0.2], [0.04, 0.19], [-0.05, 0.14]], skin.dd, 0.55); ST([[-0.08, 0.02], [0.04, 0.045], [0.16, 0.05], [0.24, 0.03]], 3.4, skin.l, 0.9);   // cheekbone, and the hollow under it
    FL([[-0.16, -0.32], [-0.06, -0.34], [-0.04, -0.2], [-0.12, -0.12], [-0.18, -0.2]], skin.dd, 0.35);   // the temple gone in
    // the cheek dragged down into folds by the jaw
    for (const q of [[[0.05, 0.14], [0.0, 0.2], [-0.06, 0.28]], [[-0.02, 0.1], [-0.07, 0.18], [-0.12, 0.26]]]) { ST(q, 3, skin.dd, 0.6); } });
  // near eye: sunk, filmed, the lid come half way down over it and left there; the socket dark as a bruise
  FL([[0.02, -0.09], [0.06, -0.185], [0.15, -0.215], [0.24, -0.185], [0.262, -0.09], [0.2, 0.0], [0.09, -0.005]], '#4a3f66', 0.62); FL([[0.05, -0.04], [0.14, -0.015], [0.22, -0.03], [0.2, 0.012], [0.1, 0.012]], '#3a3154', 0.5);
  const ey = [[0.066, -0.085], [0.1, -0.114], [0.158, -0.122], [0.212, -0.11], [0.236, -0.082], [0.185, -0.053], [0.115, -0.053]]; FL(ey, '#c6cdbd');
  FC(ey, () => { FL(ell([0.176, -0.104], 0.038, 0.042, 0, 14), '#33464c'); FL(ell([0.177, -0.104], 0.03, 0.034, 0, 14), '#8aa29c'); FL(ell([0.179, -0.102], 0.013, 0.016, 0, 10), '#0b1014'); FL([[0.05, -0.16], [0.25, -0.16], [0.235, -0.098], [0.16, -0.107], [0.09, -0.096]], '#1c1a30', 0.55); LN([[0.08, -0.075], [0.11, -0.085], [0.13, -0.08]], 0.9, '#9a4a48', 0.7); });
  FP([[0.045, -0.085], [0.07, -0.152], [0.15, -0.188], [0.225, -0.162], [0.245, -0.09], [0.21, -0.106], [0.155, -0.118], [0.1, -0.11]], { fill: mix(skin.c, '#6a5a86', 0.45), shadow: skin.dd, light: skin.l, shade: 0.3, maxShade: 4, inkW: 1.1, inkHeavy: 1.6 }); FL([[0.1, -0.15], [0.155, -0.166], [0.205, -0.148], [0.155, -0.138]], skin.l, 0.5);
  ST([[0.04, -0.072], [0.07, -0.09], [0.1, -0.114], [0.158, -0.123], [0.212, -0.111], [0.244, -0.082]], 3.2); LN([[0.07, -0.076], [0.12, -0.047], [0.18, -0.046], [0.23, -0.076]], 1.3, INK, 0.8); LN([[0.055, -0.03], [0.12, 0.0], [0.2, -0.006]], 1.4, INK, 0.6); LN([[0.02, -0.08], [-0.03, -0.06]], 1.1, INK, 0.5); LN([[0.024, -0.1], [-0.026, -0.1]], 1.1, INK, 0.45);
  FL([[0.288, -0.11], [0.304, -0.116], [0.31, -0.085], [0.292, -0.076]], '#c6cdbd'); FL([[0.27, -0.16], [0.312, -0.16], [0.318, -0.12], [0.276, -0.106]], '#5a4d76', 0.8); ST([[0.274, -0.104], [0.296, -0.118], [0.318, -0.116]], 2.6);
  // brows drawn up together at the middle: she is so sorry
  ST([[-0.02, -0.17], [0.05, -0.222], [0.14, -0.27], [0.225, -0.33]], 4.2, '#222c24'); ST([[0.262, -0.325], [0.29, -0.275], [0.318, -0.235]], 3.2, '#222c24'); LN([[0.12, -0.36], [0.18, -0.385], [0.23, -0.38]], 1.2, INK, 0.5); LN([[0.236, -0.3], [0.246, -0.25]], 1.2, INK, 0.6);
  runlet(f, hf([[0.12, -0.04], [0.128, 0.03], [0.105, 0.1], [0.115, 0.17]]), 2, 0.6); LN([[0.24, 0.11], [0.2, 0.15], [0.17, 0.196]], 1.4, INK, 0.65);
  // nose, small and straight
  FP([[0.27, -0.1], [0.302, -0.09], [0.33, -0.02], [0.362, 0.05], [0.37, 0.085], [0.345, 0.112], [0.305, 0.118], [0.262, 0.11], [0.25, 0.076], [0.276, 0.03]], { fill: skin.c, shadow: skin.d, light: skin.l, shade: 0.32, maxShade: 4, inkW: 0, inkHeavy: 0 });
  LN([[0.3, -0.1], [0.33, -0.02], [0.362, 0.05], [0.37, 0.085], [0.345, 0.112], [0.31, 0.116]], 2.2); LN([[0.27, 0.05], [0.25, 0.08], [0.262, 0.108], [0.29, 0.112]], 1.4, INK, 0.8); FL([[0.296, 0.11], [0.32, 0.098], [0.346, 0.102], [0.324, 0.115]], '#20141c'); LN([[0.312, -0.03], [0.34, 0.05]], 1.8, skin.l, 0.8);
  // upper lip, still a pretty one, and what hangs behind it
  const needle = (P, x, y, l, lean, w = 0.013) => { P([[x - w, y], [x + w, y + 0.004], [x + lean * 0.5 + w * 0.3, y + l * 0.6], [x + lean, y + l, 1], [x + lean * 0.4 - w * 0.7, y + l * 0.55]], '#e6e2cc'); };
  FL([[0.06, 0.2], [0.2, 0.225], [0.34, 0.225], [0.34, 0.262], [0.24, 0.27], [0.12, 0.252], [0.06, 0.232]], '#5c2f3e');   // gum
  // teeth like a wreck's ribs: some long, some snapped, gaps, two rows out of step
  for (const [x, y, l, k, w] of [[0.09, 0.225, 0.07, 0.02, 0.011], [0.155, 0.24, 0.1, 0.012, 0.011], [0.21, 0.246, 0.06, -0.03, 0.011], [0.268, 0.25, 0.1, 0.0, 0.012]]) needle(FL, x, y, l, k, w);
  for (const [x, y, l, k, w] of [[0.075, 0.222, 0.12, -0.025, 0.012], [0.118, 0.236, 0.055, -0.01, 0.014], [0.142, 0.242, 0.17, -0.045, 0.013], [0.186, 0.25, 0.09, -0.02, 0.013], [0.226, 0.254, 0.21, -0.03, 0.015], [0.252, 0.256, 0.07, 0.02, 0.013], [0.296, 0.254, 0.24, -0.05, 0.016], [0.328, 0.25, 0.12, -0.01, 0.013]]) { needle(FL, x, y, l, k, w); LN([[x + w, y + 0.004], [x + k * 0.5 + w * 0.3, y + l * 0.6], [x + k, y + l], [x + k * 0.4 - w * 0.7, y + l * 0.55]], 0.9, INK, 0.9); }
  FP([[0.02, 0.18], [0.12, 0.196], [0.22, 0.2], [0.29, 0.19], [0.32, 0.196], [0.352, 0.21], [0.356, 0.232], [0.32, 0.242], [0.22, 0.236], [0.1, 0.22], [0.03, 0.2]], { fill: '#6c7298', shadow: '#383c62', light: '#b2b8d2', shade: 0.35, maxShade: 3, inkW: 1.2, inkHeavy: 2 }); LN([[0.14, 0.212], [0.24, 0.216], [0.32, 0.21]], 1.4, '#d2d8e6', 0.8);
  LN([[0.24, -0.4], [0.31, -0.25], [0.315, -0.17], [0.294, -0.1]], 2.2); LN([[0.312, 0.12], [0.322, 0.16], [0.35, 0.214]], 1.8);
  // hair at the brow, drawn back wet, and one lock across the cheek
  { const cap = [[0.24, -0.41], [0.16, -0.54], [-0.04, -0.62], [-0.28, -0.56], [-0.46, -0.38], [-0.52, -0.12], [-0.48, 0.12], [-0.38, 0.28], [-0.28, 0.24], [-0.24, 0.06], [-0.2, -0.1], [-0.12, -0.24], [0.0, -0.35], [0.12, -0.4]];
    FP(cap, { fill: hr.c, shadow: hr.dd, light: hr.l, shade: 0.4, maxShade: 12, inkW: 1.7, inkHeavy: 3 });
    FC(cap, () => { for (const [q, w] of [[[[0.2, -0.45], [0.0, -0.5], [-0.24, -0.42], [-0.44, -0.24]], 5], [[[0.08, -0.4], [-0.1, -0.38], [-0.28, -0.24], [-0.44, 0.0]], 5], [[[-0.06, -0.3], [-0.2, -0.18], [-0.32, 0.0], [-0.4, 0.18]], 5]]) { ST(q, w, hr.l, 0.5); LN(q.map(z => [z[0] - 0.02, z[1] + 0.045]), 1.4, INK, 0.9); LN(q.map(z => [z[0] + 0.01, z[1] - 0.05]), 1, INK, 0.7); } });
    ST([[-0.14, -0.2], [-0.12, -0.02], [-0.16, 0.14], [-0.1, 0.3], [-0.13, 0.44]], 7.5, INK); ST([[-0.14, -0.2], [-0.12, -0.02], [-0.16, 0.14], [-0.1, 0.3], [-0.13, 0.43]], 5, '#26362a'); LN([[-0.13, -0.14], [-0.11, -0.02], [-0.14, 0.12]], 1.2, hr.l, 0.7);
    const cb = hf([[-0.28, -0.5]])[0], G = E.frame(cb, hA - 0.75, 1); f.part(G([[-18, -5], [18, -6], [20, 2], [16, 3], [-16, 4], [-20, 1]]), { fill: '#b7a77c', shadow: '#6a5a3c', light: '#e4d9b4', shade: 0.4, inkW: 1.4, inkHeavy: 2.2, cast: false, hatch: false }); for (let i = 0; i < 7; i++) f.line(G([[-14 + i * 4.8, 2], [-14 + i * 4.8, 9]]), 2.2, i === 3 ? '#0000' : '#a08f64'); }

  // ================================================================ the jaw, come down on its skin to the collarbone
  f.bone('jaw');
  { const jw = [[-0.22, 0.06], [-0.17, 0.26], [-0.1, 0.44], [-0.01, 0.61], [0.1, 0.75], [0.21, 0.83], [0.31, 0.845], [0.375, 0.8], [0.372, 0.735], [0.32, 0.7], [0.23, 0.705], [0.14, 0.64], [0.055, 0.5], [0.0, 0.34], [-0.05, 0.18], [-0.12, 0.06]];
    FP(jw, { fill: skin.c, shade: 0, hi: 0, inkW: 0, inkHeavy: 0, cast: true }); FC(jw, () => { FL([[-0.26, 0.04], [-0.14, 0.18], [-0.07, 0.38], [0.03, 0.57], [0.14, 0.71], [0.27, 0.79], [0.38, 0.8], [0.3, 1.0], [-0.3, 0.8]], skin.d, 0.88); wrap([[-0.12, 0.22], [-0.03, 0.44], [0.1, 0.66], [0.25, 0.77]], [[-0.18, 0.28], [-0.07, 0.52], [0.09, 0.77], [0.24, 0.86]], 13, 0.45); FL([[-0.02, 0.38], [0.04, 0.52], [0.13, 0.66], [0.22, 0.72], [0.17, 0.73], [0.06, 0.6], [-0.04, 0.42]], skin.l, 0.55); FL([[0.28, 0.75], [0.35, 0.735], [0.355, 0.79], [0.3, 0.81]], skin.l, 0.65); ST([[0.0, 0.5], [0.08, 0.64], [0.18, 0.75]], 2.6, skin.dd, 0.6); });
    LN([[-0.22, 0.06], [-0.17, 0.26], [-0.1, 0.44], [-0.01, 0.61], [0.1, 0.75], [0.21, 0.83], [0.31, 0.845], [0.375, 0.8], [0.372, 0.74]], 2); LN([[0.23, 0.703], [0.14, 0.64], [0.055, 0.5], [0.0, 0.34], [-0.05, 0.18]], 2, INK);
    FP([[0.08, 0.53], [0.12, 0.54], [0.2, 0.62], [0.28, 0.655], [0.3, 0.675], [0.24, 0.7], [0.15, 0.65]], { fill: '#7c4454', shadow: '#381a28', light: '#b88088', shade: 0.4, maxShade: 4, inkW: 1.2, inkHeavy: 1.9 });   // the tongue lies along it, grey and thin
    const P2 = (p, c, o) => FL(p, c, o); for (const [x, y, l, k, w] of [[0.075, 0.53, 0.07, 0.01, 0.012], [0.105, 0.585, 0.13, -0.02, 0.013], [0.142, 0.635, 0.06, -0.02, 0.014], [0.176, 0.668, 0.17, -0.035, 0.014], [0.222, 0.698, 0.08, 0.0, 0.014], [0.258, 0.704, 0.2, -0.045, 0.015], [0.3, 0.702, 0.06, 0.01, 0.014], [0.334, 0.704, 0.15, -0.03, 0.014]]) { needle(P2, x, y, -l, k, w); LN([[x + w, y], [x + k * 0.5 + w * 0.3, y - l * 0.6], [x + k, y - l], [x + k * 0.4 - w * 0.7, y - l * 0.55]], 0.9, INK, 0.9); }
    FP([[0.13, 0.64], [0.2, 0.69], [0.28, 0.69], [0.335, 0.69], [0.375, 0.715], [0.37, 0.745], [0.31, 0.745], [0.23, 0.735], [0.16, 0.695]], { fill: '#5f6688', shadow: '#33385a', light: '#a4abc6', shade: 0.35, maxShade: 3, inkW: 1.2, inkHeavy: 2 }); LN([[0.22, 0.708], [0.29, 0.706], [0.345, 0.715]], 1.3, '#c4cadb', 0.75);
    runlet(f, hf([[0.32, 0.845], [0.33, 0.9]]), 2.2, 0.7); f.line(hf([[0.285, 0.44], [0.278, 0.55], [0.285, 0.66]]), 1, '#cfe2ea', { op: 0.6 }); }

  // ================================================================ near arm, flung back
  limb2(f, SN, EN, WN, [57, 41, 26, 34, 17], skin, ['upperarm_n', 'forearm_n'], { after: ({ pu, pv, h }) => { f.line([pv(0.3, -h[4] * 0.7), pv(0.96, -h[4] * 0.5)], 1.2, skin.dd, { op: 0.6 }); marbling(f, pu(0.8, -6), 2.4, 16, '#46508a', 1.4); for (const q of [0.5, 0.58, 0.66]) f.flat(ell(pv(q, h[3] * 0.4), 3.4, 2, 2.4, 7), tail.c, { op: 0.6 }); } });
  f.bone('hand_n'); H5.re(f, () => hand(f, WN, 2.62, 70, skin, { view: 'back', fl: -1, spread: 0.34, curls: [0.16, 0.12, 0.16, 0.24], cdir: -1, thumb: [-0.9, 0.35], web: '#7d9ea2', webTo: 0.85, nail: 0.14, nailBend: 0.25 }), () => H5.hand(f, WN, 2.62, 70, skin, { view: 'back', fl: 1, spread: 0.34, curls: [0.16, 0.12, 0.16, 0.24], cdir: 1, thumb: [-0.9, 0.35], web: '#7d9ea2', webTo: 0.85, nail: 0.14, nailBend: 0.25 }));
  X.drip(add(WN, [-62, 62])); X.drip(add(WN, [-40, 74]), 0.8);

  // ================================================================ the surface closing round her
  f.bone('pool');
  f.flat([[98, 770], [130, 764], [160, 767], [196, 769], [250, 765], [272, 776], [262, 788], [196, 793], [128, 789]], '#0a121a', { op: 0.9 }); f.flat([[60, 778], [96, 775], [130, 779], [122, 788], [90, 790], [64, 786]], '#0a121a', { op: 0.9 });
  rings(f, [192, 776], 78, 8, 3); rings(f, [96, 779], 36, 4.4, 2);
  return f;
}
module.exports = { brineSiren, pool, rings, heroes: [{ key: 'brine_siren', name: 'Brine Siren', tier: 'human', w: 600, h: 820, flip: true, build: brineSiren }] };
