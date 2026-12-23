// World I, the Lamprey Swarm, redrawn (2026-12-22, art/process/GRADING.md).
// "A knot of mouths. Where one is, the rest follow." What they have hold of is a sailor's leg, and it has to be seen at once:
// a tall sea boot with its top turned down, a bare white knee, the rag of a pair of breeches, and a thigh that ends in meat
// and a broken bone. It still stands, because seven lampreys are holding it up. Two have gone into the wound and rear out of
// it, one clamps to the thigh in front, one behind and winds round the shin, one winds round the boot, one has come up off the
// floor and is looking at you.
// Sides: the knee points right, toward the heroes. Behind to front: the parts of 4, 5 and 6 that pass behind, the leg, 8, 2 and 1
// rooted in the meat (its lip drawn over them), the parts of 5 and 4 that come across the front, 3.
// Each animal is one bone turning where it holds on, as before. An animal that winds round the leg is drawn twice from the same
// numbers, whole behind it and cut by a clip in front.
'use strict';
const D = require('./kit_flesh_dA');
const { K, KI, E, INK, pal, clip, plane, seeded, hatch, flesh, cloth, leather, tube, sweep, roundOff, torn, runlet, threads } = D;
const { foeBase } = K;
const { add, sub, mul, lerp, rot, mix, ell, norm, Fig } = E;
const { fx } = KI;
const V = require('./kit_vessel2');

// one lamprey, mouth first. w: its thickness. mouth: 'open' (the disc turned toward us), 'bite' (clamped on), 'none' (in the meat)
function lam(f, ctrl, w, o = {}) {
  const S = 0.5 * w, B = sweep(ctrl, ctrl.map((_, i) => { const t = i / (ctrl.length - 1); return S * (t < 0.12 ? 1.0 : t < 0.2 ? 0.92 : t < 0.5 ? 1 : o.cut ? 1 - (t - 0.5) * 0.3 : 0.1 + 0.9 * Math.pow(1 - (t - 0.5) / 0.5, 0.85)); }), 4), n = B.n, L = norm(f.o.light);
  const p = o.p || pal('#7d705c', { d: '#40382f', dd: '#1e1a18', l: '#c6b897' }), pale = '#b5a684', ds = o.back ?? (B.N[Math.floor(n * 0.35)][1] < 0 ? 1 : -1), at = (i, v) => B.at(i, v * ds);   // v: +1 the back
  seeded(f, o.seed || 5, () => {
    // fins: the low one, the tall one running into the tail and round under it
    if (!o.cut) { const fin = (a, b, h, v, tip) => { const e = [], c = []; for (let i = a; i <= b; i += 2) { const t = (i - a) / (b - a), y = h * Math.sin(Math.PI * Math.min(1, 0.1 + t * (tip ? 0.7 : 0.9))); e.push(add(at(i, v), mul(B.N[i], v * ds * y))); c.push(at(i, v * 0.4)); } if (tip) e.push(add(B.C[n - 1], mul(norm(sub(B.C[n - 1], B.C[n - 4])), w * 0.35))); f.part([...e, ...c.reverse()], { fill: '#4b4438', shadow: '#1e1a18', light: '#988c72', shade: 0.25, inkW: 1.1, inkHeavy: 1.8, cast: false, hatch: false }); e.forEach((q, k) => { if (k % 2) f.line([at(Math.min(n - 1, a + k * 2), v * 0.9), lerp(at(Math.min(n - 1, a + k * 2), v), q, 0.9)], 0.9, '#988c72', { op: 0.5 }); }); };
      fin(Math.floor(n * 0.48), Math.floor(n * 0.64), w * 0.2, 1); fin(Math.floor(n * 0.68), n - 1, w * 0.34, 1, true); fin(Math.floor(n * 0.84), n - 1, w * 0.2, -1, true); }
    const hd = norm(sub(B.C[0], B.C[3])), cap = o.mouth === 'none' ? [] : [add(at(0, -0.6), mul(hd, w * 0.16)), add(B.C[0], mul(hd, w * 0.22)), add(at(0, 0.6), mul(hd, w * 0.16))], half = B.poly.length / 2, poly = [...(ds > 0 ? B.poly : B.poly), ...(ds > 0 ? cap : cap.slice().reverse())];
    f.part(poly, { fill: p.c, shadow: p.d, shade: 0, hi: 0, inkW: 0, inkHeavy: 0, hatch: false, castOp: 0.45, gritOp: 0.35 });
    clip(f, poly, () => {
      const e = i => -0.42 + 0.09 * Math.sin(i * 0.33) + 0.05 * Math.sin(i * 0.9); f.flat(B.band(0, n - 1, i => ds * e(i), ds * -1.3), pale, { op: 0.75 });
      // its marbling, dark along the back, breaking up down the side
      for (let k = 0; k < n * 0.62; k++) { const i = Math.floor(f.r() * n), v = 0.95 - Math.pow(f.r(), 1.4) * 1.2, a = Math.atan2(B.N[i][1], B.N[i][0]) + 1.57 + (f.r() - 0.5) * 0.9, s = w * (0.07 + f.r() * 0.12) * Math.max(0.5, B.W[i] / S); f.flat(ell(at(i, v), s * 1.7, s * 0.8, a, 7).map(q => add(q, [(f.r() - 0.5) * s, (f.r() - 0.5) * s])), f.r() < 0.78 ? '#2c251f' : '#a4967a', { op: 0.6 }); }
      roundOff(f, B, p, 0, n - 1, { lit: 0.36, glint: 0.7 });
      for (let i = 3; i < n - 6; i += 3) { const sg = (B.N[i][0] * L[0] + B.N[i][1] * L[1]) >= 0 ? -1 : 1; f.line([B.at(i, sg * 0.5), B.at(i + 1, sg * 0.8), B.at(i, sg * 1.1)], 1.1, INK, { op: 0.4 }); }
      if (o.mouth !== 'none') { // seven gill pores behind a small flat eye
        const s0 = Math.round(w * 0.3), st = Math.max(2, Math.round(w * 0.06)); for (let k = 0; k < 7; k++) { const c = at(s0 + 3 + k * st, 0.12), d = B.N[Math.min(n - 1, s0 + 3 + k * st)]; f.stroke([add(c, mul(d, -w * 0.09)), c, add(c, mul(d, w * 0.09))], w * 0.12, '#120d0c'); f.line([add(c, add(mul(d, -w * 0.08), mul(hd, -w * 0.05))), add(c, mul(hd, -w * 0.06))], 1, p.l, { op: 0.7 }); }
        const y = at(Math.max(2, s0 - 2), 0.34); f.flat(ell(y, w * 0.095, w * 0.085, 0, 9), '#0b0a0a'); f.flat(ell(add(y, mul(L, w * 0.035)), w * 0.03, w * 0.026, 0, 6), '#e8ece0'); }
    });
    const sd = v => { const lit = B.C.map((_, i) => B.at(i, v)); let k = 0; while (k < n - 1) { const dk = (B.N[k][0] * L[0] + B.N[k][1] * L[1]) * v < 0; let j = k; while (j < n && ((B.N[j][0] * L[0] + B.N[j][1] * L[1]) * v < 0) === dk) j++; const q = lit.slice(k, Math.min(n, j + 1)); if (q.length > 1) f.line(q, dk ? 2.9 : 1.6, INK); k = j; } }; sd(1); sd(-1);
    // the mouth: no jaws, a funnel of flesh set with horn
    const A = o.face ?? Math.atan2(hd[1], hd[0]);
    if (o.mouth === 'open') {
      const c = add(B.C[0], mul(hd, w * 0.2)), rx = w * (o.turn ?? 0.44), ry = w * 0.72, M = (k, g = 0) => ell([0, 0], rx * k, ry * k, 0, 26).map((q, i) => add(add(c, rot([q[0] + g, q[1]], A)), rot([Math.cos(i * 1.57 + g) * w * 0.018 * k, 0], A + i / 26 * 6.283)));
      const lump = Array.from({ length: 26 }, (_, i) => 0.05 * Math.sin(i * 0.72 + (o.seed || 1)) + 0.045 * Math.sin(i * 1.55 + (o.seed || 1) * 2) + (f.r() - 0.5) * 0.05), rim = M(1).map((q, i) => lerp(c, q, 1 + lump[i])); f.part(rim, { fill: '#a88374', shadow: '#5a3c3c', light: '#dbbfa6', shade: 0.3, inkW: 1.5, inkHeavy: 2.6, cast: false, hatch: false, maxShade: w * 0.14 });
      for (let i = 0; i < 26; i++) if (f.r() < 0.75) { const q = rim[i], g = lerp(c, q, 0.74 + f.r() * 0.08); f.stroke([lerp(c, q, 0.99), lerp(q, g, 0.5), g], 1.6 + f.r() * 2, '#5a3638', { op: 0.7 }); }   // the lip puckers in to the funnel
      f.part(M(0.8, w * 0.03).map((q, i) => lerp(c, q, 1 + lump[i] * 1.4)), { fill: '#7c4a48', shadow: '#3a1e24', light: '#b07a70', shade: 0.35, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false, maxShade: w * 0.16 });
      f.flat(M(0.66, w * 0.05).map((q, i) => lerp(c, q, 1 + lump[(i + 5) % 26] * 2)), '#4a2228', { op: 0.9 }); f.flat(M(0.5, w * 0.07).map((q, i) => lerp(c, q, 1 + lump[(i + 9) % 26] * 2.4)), '#1c090e'); f.flat(M(0.34, w * 0.1), '#060204');
      for (const [k, m, s, off] of [[0.8, 11, 0.17, 0], [0.56, 7, 0.14, 0.4]]) for (let i = 0; i < m; i++) { if (f.r() < 0.16) continue; const a = (i + off) / m * 6.283 + (f.r() - 0.5) * 0.4, q = add(c, rot([Math.cos(a) * rx * k + w * 0.04, Math.sin(a) * ry * k], A)), d = norm(sub(add(c, rot([w * 0.06, 0], A)), q)), e = [-d[1], d[0]], h = w * s * (0.55 + f.r() * 0.85), b = w * 0.055; const tp = add(q, mul(d, h)); f.flat([add(q, mul(e, b)), [...tp, 1], add(q, mul(e, -b)), add(q, mul(d, -b * 0.6))], '#b98a48'); f.line([add(q, mul(e, b)), tp, add(q, mul(e, -b))], 1, INK, { op: 0.9 }); f.line([q, lerp(q, tp, 0.7)], 1, '#f0d490', { op: 0.8 }); }
      for (const [i0, l, r0] of [[2, 4, 0.93], [9, 3, 0.9], [15, 4, 0.92], [20, 2, 0.72]]) f.stroke(rim.slice(i0, i0 + l + 1).map(q => lerp(c, q, r0)), 3, '#fff4ea', { op: 0.75 }); f.line([lerp(c, rim[5], 0.8), lerp(c, rim[5], 0.3), lerp(c, rim[12], 0.5), lerp(c, rim[14], 0.8)], 1, '#dfeaf0', { op: 0.6 });   // wet, and a string of spit across it
      runlet(f, [add(c, rot([0, ry], A)), add(add(c, rot([0, ry], A)), [1, w * 0.4])].sort((a, b) => a[1] - b[1]).concat([[add(c, rot([0, ry], A))[0], Math.max(c[1], add(c, rot([0, ry], A))[1]) + w * 0.7]]), 2, 0.55);
    } else if (o.mouth === 'bite') {
      const c = add(B.C[0], mul(hd, w * 0.14)), G = q => q.map(z => add(c, rot([z[0] * w, z[1] * w], A)));
      f.flat(G([[0.02, -0.86], [0.2, -0.5], [0.22, 0.5], [0.02, 0.86], [-0.06, 0.5], [-0.06, -0.5]]), '#4a2438', { op: 0.65 });   // bruise under it
      f.part(G([[-0.3, -0.46], [-0.1, -0.62], [0.06, -0.72], [0.15, -0.5], [0.17, 0], [0.15, 0.5], [0.06, 0.72], [-0.1, 0.62], [-0.3, 0.46]]), { fill: '#9a7a68', shadow: '#54403a', light: '#d0b498', shade: 0.35, maxShade: w * 0.16, inkW: 1.4, inkHeavy: 2.6, cast: false, hatch: false });
      for (let k = 0; k < 6; k++) { const y = -0.5 + k * 0.2; f.stroke(G([[-0.24, y * 0.85], [-0.06, y], [0.12, y * 1.08]]), 2, '#3a2826', { op: 0.75 }); } f.line(G([[0.1, -0.68], [0.17, -0.3], [0.17, 0.3], [0.1, 0.68]]), 2.6, INK);
      for (const y of [0.42, 0.62]) runlet(f, [G([[0.16, y]])[0], add(G([[0.16, y]])[0], [1, w * 0.35]), add(G([[0.16, y]])[0], [-1, w * (0.5 + y)])], 2.2, 0.0), f.stroke([G([[0.14, y]])[0], add(G([[0.14, y]])[0], [1, w * 0.4]), add(G([[0.14, y]])[0], [-1, w * (0.4 + y)])], 3.2, '#4a1018', { op: 0.9 });
    }
  });
  return B;
}

function lampreySwarm() {
  const f = new Fig(foeBase(122, { shadowTint: '#1e2434', mud: '#1a221e', grimeY: 730 }));
  const X = fx(f), GY = 790;
  const skin = pal('#a9b6b2', { d: '#5f6d8a', dd: '#303756', l: '#e2e9dd' }), boot = pal('#4a3828', { d: '#251a14', dd: '#110c0a', l: '#947452' }), turn = pal('#7a6040', { d: '#40301f', dd: '#1e160f', l: '#b8966a' }), br = pal('#3c4c62', { d: '#1e2838', dd: '#0e141e', l: '#7b8ea6' });
  const PV = { l1: [300, 464], l2: [284, 466], l8: [264, 470], l3: [360, 522], l4: [262, 522], l5: [254, 660], l6: [330, 784] };
  f.joint('leg', [304, 780]); for (const [k, b] of [['l1', 1], ['l2', 2], ['l8', 8], ['l3', 3], ['l4', 4], ['l5', 5], ['l6', 6]]) f.joint('lamprey_' + b, PV[k], 'leg');
  const A = {
    l1: [[[498, 402], [462, 374], [420, 372], [380, 404], [350, 434], [318, 446], [300, 506]], 47, { mouth: 'open', seed: 21, face: 0.35, turn: 0.42 }],
    l2: [[[408, 270], [372, 238], [318, 240], [282, 278], [280, 332], [290, 390], [280, 504]], 45, { mouth: 'open', seed: 34, face: 0.62, turn: 0.46 }],
    l8: [[[118, 452], [112, 402], [138, 350], [186, 334], [228, 362], [250, 412], [256, 506]], 40, { mouth: 'open', seed: 47, face: 1.75, turn: 0.36 }],
    l3: [[[365, 523], [422, 502], [470, 520], [480, 566], [450, 606], [434, 650], [466, 690], [520, 694]], 43, { mouth: 'bite', seed: 58, face: Math.PI + 0.1, back: 1 }],
    l4: [[[252, 522], [204, 508], [158, 540], [164, 594], [212, 626], [282, 634], [346, 652], [372, 690], [334, 716], [272, 712], [214, 728], [168, 764]], 40, { mouth: 'bite', seed: 65, face: 0.1, back: 1 }],
    l5: [[[246, 660], [206, 672], [184, 706], [226, 742], [300, 748], [366, 744], [404, 716], [446, 726], [488, 764]], 35, { mouth: 'bite', seed: 76, face: -0.1, back: -1 }],
    l6: [[[536, 640], [500, 612], [470, 636], [474, 690], [492, 742], [456, 778], [390, 784], [322, 784]], 41, { mouth: 'open', seed: 83, face: 0.5, turn: 0.44 }],
  };
  const eel = (k, o = {}) => lam(f, A[k][0], A[k][1], Object.assign({}, A[k][2], o));

  f.bone('root'); X.puddle([306, 787], 225, 0.4);
  // ---- what passes behind
  f.bone('lamprey_4'); eel('l4'); f.bone('lamprey_5'); eel('l5'); f.bone('lamprey_6'); eel('l6');

  // ================================================================ the leg
  f.bone('leg');
  // a leg, not a post: drawn, then narrowed about its own middle
  const slim = draw => { const i0 = f.out.length; draw(); const b = f.out.splice(i0).join('\n'); f.raw(`<g transform="translate(300 0) scale(0.84 1) translate(-300 0)">${b}</g>`); };
  const drawLeg = () => slim(() => seeded(f, 9, () => {
    // ---- the wound's far lip and the inside of the thigh
    f.part([[226, 474], [240, 452], [270, 440], [306, 436], [338, 446], [354, 466], [340, 482], [296, 492], [250, 488]], { fill: '#5a1f24', shadow: '#240a12', light: '#a0564c', shade: 0.4, maxShade: 12, inkW: 1.6, inkHeavy: 2.8, hatch: false });
    for (const [x, y, a, b] of [[250, 466, 13, 8], [332, 464, 12, 7], [314, 452, 11, 5]]) f.part(ell([x, y], a, b, 0.2, 10), { fill: '#7c3034', shadow: '#36101a', light: '#c07868', shade: 0.4, inkW: 1, inkHeavy: 1.6, cast: false, hatch: false });
    // thigh and knee: one skin
    const th = [[226, 472], [222, 508], [228, 548], [240, 584], [250, 612], [252, 650], [330, 652], [350, 636], [362, 614], [360, 590], [356, 560], [366, 520], [364, 486], [354, 464], [346, 478], [334, 486], [322, 482], [306, 494], [290, 488], [274, 496], [258, 486], [244, 490], [234, 480]];
    f.part(th, flesh(f, skin, { shade: 0, hi: 0, hatch: false, inkW: 0, inkHeavy: 0 }));
    clip(f, th, () => { const e = [[290, 480], [296, 520], [290, 560], [300, 592], [308, 620], [302, 660]]; plane(f, [...e, [200, 670], [190, 470]], skin.d, 0.85); plane(f, [[256, 480], [260, 530], [262, 580], [278, 620], [276, 660], [200, 660], [200, 470]], skin.dd, 0.4); hatch(f, e, [[228, 480], [226, 520], [234, 560], [246, 600], [252, 640]], 22, { op: 0.42, bow: -4 });
      plane(f, [[326, 494], [350, 498], [354, 526], [344, 556], [328, 540]], skin.l, 0.5);
      // the kneecap standing out, the hollow beside it, the cords under it
      plane(f, [[320, 588], [330, 576], [350, 574], [362, 590], [358, 606], [342, 612], [326, 606]], skin.l, 0.6); plane(f, [[334, 580], [350, 580], [353, 588], [340, 590]], '#ffffff', 0.22); f.stroke([[318, 590], [318, 604], [328, 618], [346, 624]], 4, skin.dd, { op: 0.7 }); f.stroke([[318, 570], [338, 562], [356, 570]], 3, skin.dd, { op: 0.6 }); f.stroke([[328, 626], [326, 640], [328, 654]], 3, skin.dd, { op: 0.6 }); f.stroke([[336, 630], [335, 642], [337, 654]], 2.4, skin.l, { op: 0.6 });
      plane(f, [[222, 466], [360, 462], [366, 480], [346, 498], [320, 500], [290, 508], [250, 506], [224, 494]], '#6a3244', 0.55);   // bruise spreading from the edge
      D.marbling(f, [272, 512], 1.3, 26, '#41477c', 2); D.marbling(f, [330, 512], 1.5, 22, '#41477c', 1.8);
      for (const [x, y, r0] of [[318, 536, 7], [278, 596, 6]]) for (let k = 0; k < 9; k++) { const a = k * 0.7; f.stroke([add([x, y], [Math.cos(a) * r0 * 0.5, Math.sin(a) * r0 * 0.5]), add([x, y], [Math.cos(a) * r0, Math.sin(a) * r0])], 2.2, '#5a2838', { op: 0.75 }); } });   // where one has fed and moved on
    f.line([[226, 472], [222, 508], [228, 548], [240, 584], [250, 612], [252, 640]], 3.1, INK); f.line([[352, 636], [362, 614], [360, 590], [356, 560], [366, 520], [364, 486], [354, 464]], 1.9, INK); f.line([[354, 464], [346, 478], [334, 486], [322, 482], [306, 494], [290, 488], [274, 496], [258, 486], [244, 490], [234, 480], [226, 472]], 2, INK);
    // the breeches, a hand's breadth of them, button band gone
    const bb = [[219, 492], [252, 508], [296, 512], [340, 506], [369, 490], [370, 520], [363, 546], ...torn(f, [[362, 552], [330, 562], [290, 566], [250, 562], [226, 548]], 22, [0, 1], { step: 17 }), [221, 520]];
    f.part(bb, cloth(f, br, { maxShade: 16, inkW: 1.6, inkHeavy: 3 })); clip(f, bb, () => { V.fold(f, [[352, 500], [336, 530], [340, 572]], 8, br); V.fold(f, [[300, 512], [292, 540], [300, 584]], 9, br); V.fold(f, [[250, 510], [246, 536], [254, 574]], 9, br); plane(f, [[318, 512], [344, 508], [348, 530], [334, 552], [318, 540]], br.l, 0.4); f.line([[222, 500], [252, 516], [296, 520], [340, 514], [368, 498]], 1.2, br.l, { op: 0.7, dash: '4 3' }); });
    // the bone: a clean white shaft snapped long
    const bn = [[252, 478], [250, 440], [248, 404], [243, 372, 1], [252, 380], [257, 356, 1], [264, 374], [273, 366, 1], [274, 396], [277, 440], [282, 480]];
    f.part(bn, { fill: '#cdc4a4', shadow: '#756a58', light: '#f4eed8', shade: 0.4, maxShade: 9, inkW: 1.6, inkHeavy: 3, hatch: false }); f.flat([[249, 380], [257, 366], [266, 376], [270, 384], [259, 392], [250, 388]], '#5a2a28', { op: 0.85 }); f.line([[264, 398], [262, 424], [266, 470]], 1.3, '#756a58'); f.line([[256, 402], [257, 420]], 1.1, '#756a58'); f.stroke([[271, 400], [269, 430], [276, 470]], 3, '#7a2a28', { op: 0.6 });
    // ---- the boot: turned top, slumped shaft, foot
    const bt = [[240, 640], [236, 676], [238, 716], [240, 744], [234, 766], [232, 784], [238, 791, 1], [300, 789], [340, 791], [404, 791, 1], [416, 782], [412, 766], [392, 752], [362, 744], [338, 734], [330, 716], [336, 684], [346, 648]];
    f.part(bt, leather(f, boot, { maxShade: 20 }));
    clip(f, bt, () => { plane(f, [[306, 668], [330, 672], [326, 700], [320, 728], [306, 716]], boot.l, 0.5); plane(f, [[330, 740], [366, 750], [398, 764], [380, 768], [346, 760], [326, 750]], boot.l, 0.55); for (const [q, w] of [[[[236, 692], [272, 704], [336, 696]], 9], [[[336, 712], [298, 724], [240, 716]], 9], [[[238, 738], [276, 744], [326, 732]], 9], [[[332, 736], [318, 756], [326, 780]], 7], [[[368, 748], [358, 762], [364, 776]], 6]]) V.fold(f, q, w, boot); f.line([[232, 776], [290, 774], [350, 777], [416, 776]], 2.2, INK, { op: 0.9 }); f.stitches([[236, 770], [290, 768], [350, 771], [410, 770]], boot.l, 1.1); f.stroke([[256, 660], [254, 700], [252, 760]], 2, boot.dd, { op: 0.8 }); f.stitches([[261, 660], [259, 700], [257, 760]], boot.l, 1); plane(f, [[380, 756], [418, 764], [420, 780], [396, 776]], boot.dd, 0.5); });
    const tp = [[228, 634], [256, 646], [298, 650], [338, 644], [360, 630], [366, 652], [362, 674], [350, 684], [328, 680], [306, 692], [284, 684], [262, 690], [242, 680], [230, 662]];
    f.part(tp, leather(f, turn, { maxShade: 13, inkW: 1.7, inkHeavy: 3 })); clip(f, tp, () => { plane(f, [[318, 652], [348, 646], [356, 664], [340, 674], [318, 670]], turn.l, 0.45); V.fold(f, [[250, 648], [246, 666], [252, 688]], 7, turn); V.fold(f, [[300, 654], [296, 672], [302, 692]], 7, turn); f.stitches([[234, 660], [262, 682], [284, 677], [306, 684], [328, 673], [350, 677], [361, 666]], turn.l, 1); }); f.line([[230, 637], [256, 649], [298, 653], [338, 647], [359, 633]], 1.3, turn.l, { op: 0.8 });
  }));
  drawLeg();
  X.barnacles([[262, 726, 5], [272, 732, 4], [256, 736, 4]]); X.mussel([366, 756], 0.4, 0.9);

  // ---- the three in the wound, and the near lip of it over their roots
  f.bone('lamprey_8'); eel('l8', { cut: 1 }); f.bone('lamprey_2'); eel('l2', { cut: 1 }); f.bone('lamprey_1'); eel('l1', { cut: 1 });
  f.bone('leg'); clip(f, [[214, 470], [234, 478], [246, 484], [262, 480], [276, 488], [290, 481], [306, 487], [322, 476], [334, 480], [346, 472], [356, 462], [376, 470], [376, 512], [214, 512]].map(q => [...q, 1]), drawLeg);
  for (const [x, y, l] of [[262, 486, 34], [306, 494, 26], [336, 486, 38]]) { f.stroke([[x, y], [x + 1, y + l * 0.5], [x - 1, y + l]], 5, INK, { op: 0.9 }); f.stroke([[x, y], [x + 1, y + l * 0.5], [x - 1, y + l]], 3.4, '#5c1a20'); }

  // ---- the turns that come across the front
  const inF = (k, reg) => clip(f, reg.map(q => [...q, 1]), () => eel(k));
  f.bone('lamprey_5'); inF('l5', [[170, 640], [252, 640], [252, 700], [250, 772], [396, 776], [410, 700], [440, 690], [530, 700], [530, 800], [150, 800], [150, 640]]);
  f.bone('lamprey_4'); inF('l4', [[130, 480], [262, 480], [262, 590], [352, 610], [358, 640], [352, 674], [280, 670], [236, 664], [130, 650]]);
  f.bone('lamprey_3'); eel('l3');
  return f;
}
module.exports = { lampreySwarm, heroes: [{ key: 'lamprey_swarm', name: 'Lamprey Swarm', tier: 'small', w: 600, h: 820, flip: true, build: lampreySwarm }] };
