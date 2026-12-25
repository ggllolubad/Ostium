// World III, the Kettle Crab, redrawn (2026-12-23, art/process/GRADING.md). "Cooked alive in the pools and somehow still walking."
// A big edible crab, the kind with a pie-crust edge and black-tipped claws, boiled to the red of a served one. The shell has burst from
// inside: a long split with its plates standing up, white meat in it, steam coming out as from a kettle. Its eyes have gone to white
// like a cooked fish's. Somebody got as far as the serving fork.
// Seen from the front and a little above, its mouth turned to our right. Legs come out from under the shell's side, rise to a knee and
// come down on their points; the farther back a leg, the higher on the floor it stands. Bones, names and parents as before.
'use strict';
const D = require('./kit_bathsB');
const { K, E, INK, pal, clip, plane, hatch, flesh, leather, tube, R, BRONZE, jag, KF } = D;
const { add, sub, mul, lerp, rot, mix, lp, ell, norm, Fig } = E;

function kettleCrab() {
  const f = new Fig(K.foeBase(304, { shadowTint: '#3a1420', mud: '#2a221e', grimeY: 9999 }));
  const red = pal('#b24530', { d: '#6b2023', dd: '#36101a', l: '#ee9668' }), redF = pal('#8f3629', { d: '#551a20', dd: '#2c0d16', l: '#c4704e' }), und = pal('#d0956c', { d: '#8a4a3a', dd: '#4a2222', l: '#f6d9b0' }), HORN = pal('#2c1c1c', { d: '#160c0e', dd: '#0a0506', l: '#7a5a50' });
  const sh = (p, o = {}) => leather(f, p, Object.assign({ hatch: false, maxShade: 9, texOp: 0.22, inkW: 1.4, inkHeavy: 2.8 }, o));
  f.joint('body', [292, 668]).joint('eyes', [352, 696], 'body');
  const LG = { n4: [[176, 664], [96, 604], [58, 632], [32, 704], [40, 752]], n3: [[200, 684], [110, 646], [76, 676], [60, 744], [70, 776]], n2: [[228, 702], [150, 690], [120, 716], [112, 766], [124, 790]], n1: [[262, 716], [204, 728], [182, 750], [186, 776], [204, 792]],
    f1: [[404, 704], [462, 676], [488, 704], [492, 752], [482, 784]], f2: [[418, 688], [488, 648], [518, 674], [534, 730], [526, 768]], f3: [[428, 672], [504, 620], [540, 644], [560, 704], [554, 746]], f4: [[432, 654], [504, 592], [544, 608], [574, 668], [572, 714]] };
  for (const [k, q] of Object.entries(LG)) for (let i = 0; i < 4; i++) f.joint(`leg_${k}_${i + 1}`, q[i], i ? `leg_${k}_${i}` : 'body');
  const CN = [[338, 726], [396, 752], [448, 742]], CF = [[400, 690], [440, 660], [468, 606]];
  CN.forEach((q, i) => f.joint(`claw_n_${i + 1}`, q, i ? `claw_n_${i}` : 'body')); CF.forEach((q, i) => f.joint(`claw_f_${i + 1}`, q, i ? `claw_f_${i}` : 'body'));
  f.joint('steam_1', [262, 600], 'body').joint('steam_2', [366, 584], 'body').joint('steam_3', [180, 624], 'body');
  f.bone('root'); f.flat(ell([300, 780], 276, 17, 0, 26), '#2b2a2e', { op: 0.42 }); for (const x of [150, 330, 470]) f.stroke([[x - 40, 786], [x, 789], [x + 46, 785]], 3, '#cdbfb8', { op: 0.35 });

  // one length of a leg: a flattened shell tube, thick at its middle, ridged along its upper edge, pale at the joint
  const seg = (b, a, e, w0, w1, p, o = {}) => { f.bone(b); const d = norm(sub(e, a)), n = [-d[1], d[0]], L = E.len(sub(e, a)), up = n[1] < 0 ? 1 : -1, at = (t, v) => add(add(a, mul(d, t * L)), mul(n, v * up * (w0 + (w1 - w0) * t) / 2));
    const q = o.claw ? [at(-0.08, 0.7), at(0.2, 1.05), at(0.6, 0.7), [...at(1.0, 0.1), 1], at(0.6, -0.75), at(0.2, -1), at(-0.08, -0.7)] : [at(-0.12, 0.3), at(-0.02, 0.92), at(0.3, 1.12), at(0.7, 1.06), at(0.98, 0.95), at(1.08, 0.3), at(1.06, -0.4), at(0.94, -0.95), at(0.5, -1.05), at(0.1, -0.95), at(-0.1, -0.5)];
    f.part(q, sh(p, { castOp: 0.4 })); clip(f, q, () => { plane(f, [at(-0.2, -0.1), at(0.3, -0.25), at(0.8, -0.15), at(1.2, -0.1), at(1.2, -1.6), at(-0.2, -1.6)], p.d, 0.75); plane(f, [at(-0.2, -0.62), at(0.4, -0.7), at(1.2, -0.55), at(1.2, -1.6), at(-0.2, -1.6)], p.dd, 0.5); plane(f, [at(0.06, 0.36), at(0.4, 0.3), at(0.9, 0.4), at(0.88, 0.76), at(0.4, 0.84), at(0.1, 0.76)], p.l, 0.6); f.stroke([at(0.12, 0.62), at(0.4, 0.68), at(0.66, 0.6)], (w0 + w1) * 0.05, '#ffe2bc', { op: 0.85 }); f.stroke([at(0.04, 0.05), at(0.5, 0.0), at(0.98, 0.08)], 1.8, p.dd, { op: 0.6 });
      if (!o.claw) plane(f, [at(-0.2, 1.4), at(0.03, 1.2), at(0.05, 0), at(0.02, -1.2), at(-0.2, -1.4)], und.c, 0.55); else plane(f, [at(0.6, 1.2), at(1.1, 0.6), at(1.1, -0.6), at(0.55, -1.2)], HORN.c, 0.85); for (let i = 0; i < 7; i++) f.flat(ell(at(R(f, 0.1, 0.9), R(f, -0.6, 0.7)), 1.5, 1.2, 0, 5), i % 2 ? p.l : p.dd, { op: 0.65 }); });
    if (o.hair !== false) for (let i = 0; i < Math.round(L / 9); i++) { const t = R(f, 0.12, o.claw ? 0.75 : 0.95), v = f.r() < 0.7 ? -0.95 : 1.02, h = at(t, v * (o.claw ? 1 - t * 0.6 : 1)); f.line([h, add(h, add(mul(d, 3.4), mul(n, v * up * R(f, 3, 6.5))))], 0.9, '#3a1814', { op: 0.9 }); } };
  const leg = (k, p, w) => { const q = LG[k]; seg(`leg_${k}_4`, q[3], q[4], w * 0.56, w * 0.3, p, { claw: true }); seg(`leg_${k}_3`, q[2], q[3], w * 0.8, w * 0.6, p); seg(`leg_${k}_2`, q[1], q[2], w * 0.84, w * 0.8, p); seg(`leg_${k}_1`, q[0], q[1], w * 0.98, w * 0.92, p); };
  leg('f4', redF, 27); leg('n4', redF, 28); leg('f3', redF, 30); leg('n3', red, 32);

  // ================================================================ a claw. F: frame; k size; open: how far the upper finger is lifted
  const claw = (b, W, a, s, p, o = {}) => { f.bone(b); const F = q => q.map(z => { const r = add(W, rot([z[0] * s, z[1] * s * (o.flip || 1)], a)); return z[2] ? [...r, 1] : r; }), op = o.open ?? 0.3, Hn = [0.94, -0.26], T = q => q.map(z => { const v = add(Hn, rot(sub(z, Hn), -op)); return z[2] ? [...v, 1] : v; });
    // the fixed finger grows out of the palm; the thumb is hinged on its upper corner
    const th = T([[0.8, -0.34], [0.98, -0.5], [1.26, -0.53], [1.52, -0.4], [1.7, -0.16], [1.73, 0.0, 1], [1.56, -0.12], [1.46, -0.1], [1.38, -0.17], [1.28, -0.14], [1.2, -0.21], [1.08, -0.17], [0.94, -0.12]]), pm = [[-0.06, -0.12], [0.08, -0.36], [0.4, -0.52], [0.76, -0.5], [0.98, -0.36], [1.0, -0.14], [1.1, -0.02], [1.2, 0.03], [1.28, -0.02], [1.38, 0.05], [1.46, 0.01], [1.56, 0.07], [1.72, -0.04, 1], [1.66, 0.18], [1.44, 0.34], [1.12, 0.4], [0.82, 0.46], [0.42, 0.46], [0.1, 0.32], [-0.06, 0.12]];
    const tips = (q, m) => { plane(f, F(m), HORN.c, 0.92); };
    f.part(F(th), sh(p, { maxShade: s * 0.1 })); clip(f, F(th), () => { plane(f, F(T([[1.0, -0.46], [1.26, -0.49], [1.46, -0.38], [1.4, -0.32], [1.2, -0.38], [1.02, -0.36]])), p.l, 0.7); plane(f, F(T([[1.5, -0.7], [1.42, -0.28], [1.4, -0.04], [1.9, 0.2], [1.9, -0.6]])), HORN.c, 0.92); f.stroke(F(T([[1.52, -0.34], [1.62, -0.22], [1.67, -0.1]])), s * 0.035, '#b09a8c', { op: 0.8 }); });
    f.part(F(pm), sh(p, { maxShade: s * 0.16, inkW: 1.7, inkHeavy: 3.4 })); clip(f, F(pm), () => { plane(f, F([[-0.2, 0.06], [0.3, 0.14], [0.8, 0.14], [1.2, 0.18], [1.6, 0.12], [1.7, 0.7], [-0.2, 0.7]]), p.d, 0.75); plane(f, F([[-0.2, 0.26], [0.4, 0.3], [0.9, 0.29], [1.4, 0.24], [1.6, 0.7], [-0.2, 0.7]]), p.dd, 0.5); plane(f, F([[0.14, -0.28], [0.42, -0.43], [0.74, -0.42], [0.88, -0.3], [0.7, -0.18], [0.36, -0.16]]), p.l, 0.65); plane(f, F([[0.34, -0.36], [0.6, -0.38], [0.7, -0.31], [0.5, -0.26]]), '#ffe2bc', 0.75); hatch(f, F([[0.0, 0.08], [0.4, 0.14], [0.8, 0.14], [1.2, 0.18]]), F([[0.04, 0.34], [0.4, 0.44], [0.8, 0.44], [1.2, 0.38]]), 22, { op: 0.35, bow: 3 }); plane(f, F([[1.42, -0.2], [1.36, 0.1], [1.42, 0.5], [2, 0.4], [2, -0.2]]), HORN.c, 0.92); f.stroke(F([[1.5, 0.14], [1.6, 0.1], [1.67, 0.03]]), s * 0.03, '#b09a8c', { op: 0.75 }); for (let i = 0; i < 34; i++) { const q = F([[R(f, 0.05, 1.1), R(f, -0.44, 0.38)]])[0]; f.flat(ell(q, R(f, 1.2, 2.6), R(f, 1, 2), 0, 6), i % 3 ? p.l : p.dd, { op: 0.6 }); } });
    f.stroke(F([[0.84, -0.42], [0.9, -0.26], [0.86, -0.1]]), 2.6, INK, { op: 0.8 }); f.flat(F(ell([0.93, -0.25], 0.06, 0.05, 0, 8)), und.c, { stroke: INK, sw: 1.1 }); return F; };
  // far claw, up and open
  claw('claw_f_3', [470, 604], -1.12, 80, redF, { open: 0.55 }); seg('claw_f_2', CF[1], CF[2], 40, 36, redF, { hair: false }); seg('claw_f_1', CF[0], CF[1], 38, 42, redF, { hair: false });
  leg('f2', red, 33); leg('f1', red, 34);

  // ================================================================ the body: underside and face first, then the shell over it
  f.bone('steam_3'); D.vap(f, [[196, 660], [150, 590], [120, 520], [130, 470], [164, 480], [196, 560], [222, 640]], { op: 0.6, k: 0.26 });
  f.bone('body');
  { const u = [[176, 676], [214, 716], [262, 744], [320, 756], [376, 746], [420, 716], [438, 676], [300, 660]]; f.part(u, sh(und, { maxShade: 14, inkHeavy: 3.4 })); clip(f, u, () => { plane(f, [[160, 660], [450, 660], [440, 706], [384, 724], [310, 730], [240, 716], [190, 692]], '#4a1c1c', 0.7); plane(f, [[160, 690], [240, 712], [270, 770], [160, 770]], und.dd, 0.5);
      // the plates of the breast, seen edge on
      for (const [a, b] of [[[222, 712], [286, 754]], [[250, 722], [304, 756]], [[414, 712], [372, 748]]]) { f.line([a, lerp(a, b, 0.5), b], 2, INK, { op: 0.7 }); f.line([add(a, [3, 4]), add(lerp(a, b, 0.5), [3, 4])], 1.4, und.l, { op: 0.6 }); } });
    // the mouth: two hinged plates like cellar doors, the palps folded between them
    for (const [x, m] of [[336, -1], [364, 1]]) { const q = [[x - 13 * m * 0.2, 706], [x + 14 * m, 706], [x + 15 * m, 724], [x + 9 * m, 744], [x - 1 * m, 746], [x - 3 * m, 724]]; f.part(q, sh(und, { fill: '#c07a54', maxShade: 5, cast: false })); f.stroke([[x + 4 * m, 710], [x + 5 * m, 726], [x + 2 * m, 742]], 2, und.dd, { op: 0.7 }); f.stroke([[x + 9 * m, 710], [x + 9.6 * m, 724]], 2, und.l, { op: 0.7 }); for (let i = 0; i < 5; i++) f.line([[x - 2 * m, 712 + i * 6.6], [x - 6 * m, 714 + i * 6.6]], 0.9, '#3a1814'); } f.stroke([[350, 704], [350.6, 724], [350, 748]], 3.4, '#1c0a0c'); runlet(f); }
  // near legs and the great claw, laid along the floor
  leg('n2', red, 35); leg('n1', red, 34);
  claw('claw_n_3', [448, 746], 0.02, 86, red, { open: 0.16 }); seg('claw_n_2', CN[1], CN[2], 54, 52, red, { hair: false }); seg('claw_n_1', CN[0], CN[1], 40, 50, red, { hair: false });
  f.bone('body');
  // the shell. Its edge is pie crust: nine lobes a side, pinched
  const top = [[150, 664], [146, 640], [160, 612], [194, 586], [240, 568], [296, 561], [352, 567], [400, 584], [436, 611], [450, 640], [447, 662]], C0 = [447, 662], ed = [[447, 662], [432, 684], [404, 700], [376, 708], [350, 712], [322, 712], [286, 709], [244, 700], [202, 686], [170, 674], [150, 664]], crust = [], cut = [];
  for (let i = 0; i < ed.length - 1; i++) { const a = ed[i], b = ed[i + 1], L = E.len(sub(b, a)), m = Math.max(1, Math.round(L / 22)), d = norm(sub(b, a)), n = [-d[1], d[0]]; if (i === 3 || i === 4) { crust.push(a); continue; } for (let k = 0; k < m; k++) { const p0 = lerp(a, b, k / m), p1 = lerp(a, b, (k + 1) / m); crust.push([...p0, 1]); cut.push([p0, n]); crust.push(add(lerp(p0, p1, 0.22), mul(n, -5.5))); crust.push(add(lerp(p0, p1, 0.75), mul(n, -6))); } }
  const shell = [...top.slice(0, -1), ...crust, [150, 664]].map(z => z);
  f.part(shell, sh(red, { shade: 0, maxShade: 0, inkW: 2, inkHeavy: 4 }));
  clip(f, shell, () => {
    plane(f, [[140, 680], [150, 620], [196, 598], [214, 640], [260, 672], [330, 690], [400, 688], [452, 664], [452, 740], [140, 740]], red.d, 0.72); plane(f, [[140, 690], [152, 646], [182, 640], [220, 676], [300, 698], [360, 702], [340, 740], [140, 740]], red.dd, 0.42); hatch(f, [[160, 616], [196, 640], [240, 668], [300, 684], [370, 690]], [[148, 660], [176, 678], [228, 698], [292, 710], [370, 712]], 40, { op: 0.32, bow: -4 });
    plane(f, [[262, 576], [330, 572], [390, 590], [426, 620], [410, 644], [352, 634], [296, 612], [262, 594]], red.l, 0.6); plane(f, [[318, 580], [362, 584], [398, 604], [404, 622], [366, 616], [330, 598]], '#ffd0a0', 0.55);
    // the shell's own relief: stomach, heart and gill lobes marked off by grooves
    for (const [q, w] of [[[[244, 578], [262, 612], [250, 646], [218, 668]], 5], [[[360, 576], [352, 612], [374, 644], [414, 660]], 5], [[[262, 612], [304, 628], [352, 612]], 4], [[[286, 668], [306, 648], [330, 668]], 4], [[[276, 566], [286, 590], [300, 596], [318, 590], [326, 566]], 3.4]]) { f.stroke(q, w, red.dd, { op: 0.6 }); f.stroke(q.map(z => add(z, [1, w * 0.8])), w * 0.7, red.l, { op: 0.55 }); }
    for (let i = 0; i < 210; i++) { const a = f.r() * 6.28, r = Math.sqrt(f.r()), q = [298 + Math.cos(a) * r * 142, 634 + Math.sin(a) * r * 66], s = R(f, 1, 2.6); f.flat(ell(q, s, s * 0.8, 0, 6), i % 3 === 0 ? red.dd : red.l, { op: i % 3 === 0 ? 0.5 : 0.62 }); }
    // each lobe of the crust: a groove running in from the pinch, a light on its back
    for (const [p0, n] of cut) { f.stroke([p0, add(p0, mul(n, 7)), add(p0, add(mul(n, 13), [1, -1]))], 3, red.dd, { op: 0.8 }); f.stroke([add(p0, [-7, -2]), add(p0, add(mul(n, 6), [-8, -2]))], 3, red.l, { op: 0.55 }); }
    f.stroke([[430, 676], [390, 694], [340, 704]], 3, red.l, { op: 0.5 }); });
  // lime from the water, in the hollow of the back
  { const q = jag(f, [[196, 604], [214, 592], [236, 588], [238, 600], [222, 610], [202, 616]], 3); f.part(q, leather(f, pal('#cfc4b4', { d: '#8d8274', dd: '#5a504c', l: '#f8f0e0' }), { inkW: 1, inkHeavy: 1.8, cast: false, maxShade: 4, hatch: false })); }

  // ---------------------------------------------------------------- the split: two plates sprung apart, the white meat between
  { const L = [[262, 562], [250, 584], [266, 604], [252, 630], [268, 652], [262, 676], [276, 706]], Q = [[280, 561], [276, 582], [296, 602], [286, 630], [300, 652], [288, 678], [286, 708]], g = [...L.map((q, i) => [...q, i % 2]), ...Q.slice().reverse().map((q, i) => [...q, i % 2])];
    f.part(g, { fill: '#2c0c12', shade: 0, inkW: 0, inkHeavy: 0, cast: false, hatch: false }); clip(f, E.smooth(g), () => { const at = (t, u) => { const k = Math.max(0, Math.min(0.999, t)) * 6, j = Math.floor(k); return lerp(lerp(L[j], L[j + 1], k - j), lerp(Q[j], Q[j + 1], k - j), u); };
      // meat in flakes: long bundles lying aslant, split along their grain, each over the one below
      for (let i = 13; i >= 0; i--) { const t = (i + R(f, -0.2, 0.3)) / 13, u0 = R(f, 0.02, 0.22), u1 = R(f, 0.76, 0.98), h = R(f, 0.05, 0.085), sl = R(f, -0.03, 0.05), q = [at(t + sl, u0), at(t - h * 0.6, u0 + 0.2), at(t - h - sl, 0.6), at(t - h * 0.5 - sl, u1), at(t + h * 0.6 - sl, u1 - 0.04), at(t + h, 0.5), at(t + h * 0.9 + sl, u0 + 0.12)]; f.part(q, { fill: i % 3 ? '#e4d3bd' : '#d9bfa6', shadow: '#9c6458', light: '#fff8ea', shade: 0.4, inkW: 0, inkHeavy: 0, cast: false, hatch: false, maxShade: 5 }); f.stroke([q[4], q[5], q[6]], 2.2, '#5c2a28', { op: 0.75 }); for (const k of [0.35, 0.65]) f.line([lerp(q[0], q[6], k), lerp(q[2], q[5], k), lerp(q[3], q[4], k)], 0.9, '#a0685a', { op: 0.8 }); } f.stroke(L, 5, '#2c0c12', { op: 0.75 }); f.stroke(Q, 3, '#2c0c12', { op: 0.6 }); });
    // broken edges have thickness: the pale section of shell, lifted
    for (const [l, s] of [[L, -1], [Q, 1]]) { const o = l.map((q, i) => add(q, [s * (i % 2 ? 5 : 2.5), -2.5])), b = [...l.map(q => [...q, 1]), ...o.slice().reverse().map(q => [...q, 1])]; f.part(b, sh(und, { fill: '#e2a884', inkW: 1.1, inkHeavy: 1.8, castOp: 0.5, maxShade: 2 })); }
    for (const q of [[[250, 584], [226, 590], [206, 582]], [[300, 652], [326, 646], [344, 654], [362, 648]], [[252, 630], [236, 640], [224, 634]]]) { f.stroke(q, 3.4, INK, { op: 0.9 }); f.line(q.map(z => add(z, [0, 2.6])), 1.4, red.l, { op: 0.8 }); }
    // where the steam found its second way out: a ragged breach along the shell, its plates broken small and slipped, strings of meat across it
    { const z = a => a.map(q => [...q, 1]), g = z([[332, 580], [346, 590], [354, 582], [370, 594], [384, 586], [398, 600], [420, 604], [432, 616], [412, 614], [400, 622], [384, 610], [368, 616], [352, 602], [342, 604]]);
      f.part(z([[352, 586], [360, 566], [370, 574], [376, 558], [390, 572], [386, 590], [370, 594]]), sh(red, { castOp: 0.6, maxShade: 6 })); f.line([[360, 565], [370, 573], [376, 557], [390, 571]], 2.6, '#e2a884'); f.part(z([[392, 594], [402, 578], [410, 588], [424, 590], [420, 604], [402, 602]]), sh(red, { fill: red.d, castOp: 0.6, maxShade: 5 })); f.line([[402, 577], [410, 587], [424, 589]], 2.2, '#d89a78');
      f.flat(g, '#240a10', { stroke: INK, sw: 1.6 }); clip(f, E.smooth(g), () => { for (const [a, b, w] of [[[340, 584], [350, 604], 6], [[352, 590], [372, 612], 7], [[368, 592], [380, 616], 6], [[386, 592], [396, 616], 7], [[402, 600], [410, 616], 5]]) { f.stroke([a, add(lerp(a, b, 0.5), [4, 0]), b], w, '#8d5a50'); f.stroke([add(a, [-1, 0]), add(lerp(a, b, 0.5), [2.6, -1]), add(b, [-1, 0])], w * 0.55, '#d9c0aa'); } });
      f.line([[346, 604], [354, 604], [368, 618], [384, 612], [400, 624], [412, 616]], 2.2, '#e2a884', { op: 0.9 }); for (const q of [[[332, 580], [318, 574], [304, 578]], [[368, 616], [374, 630], [368, 642]], [[432, 616], [438, 630], [434, 642]], [[400, 622], [408, 636]]]) { f.stroke(q, 3, INK, { op: 0.9 }); f.line(q.map(k => add(k, [1.6, 2])), 1.2, red.l, { op: 0.7 }); } } }
  // the serving fork, driven in and left, one tine bent
  { const a = [322, 634], d = norm([0.42, -0.9]), n = [-d[1], d[0]], at = (t, v = 0) => add(add(a, mul(d, t)), mul(n, v)); for (const s of [-1, 1]) f.part(tube([at(-2, s * 8), at(18, s * 8), at(28, s * 4), at(34, 0)], [4, 5.4, 6, 6]), leather(f, BRONZE, { inkW: 1.3, inkHeavy: 2.2, castOp: 0.5, hatch: false })); f.part(tube([at(30), at(62), at(84), at(110)], [7, 5.4, 6.6, 12]), leather(f, BRONZE, { inkW: 1.4, inkHeavy: 2.6, castOp: 0.5, hatch: false })); f.stroke([at(38, 1.4), at(70, 1), at(100, 2)], 2, '#f8e2ae', { op: 0.9 }); f.line([at(58, -4), at(58, 4)], 1.6, INK, { op: 0.8 }); f.line([at(80, -4.6), at(80, 4.6)], 1.6, INK, { op: 0.8 }); for (const s of [-1, 1]) { const q = at(-3, s * 8); f.stroke([add(q, [-7, 1]), q, add(q, [7, 2])], 4, INK, { op: 0.85 }); } }

  // ================================================================ eyes: on short stalks, cooked white; the feelers between them
  f.bone('eyes'); for (const [a, b] of [[[340, 704], [334, 684]], [[360, 704], [370, 686]]]) { f.line([a, lerp(a, b, 0.6), add(b, [b[0] > 350 ? 8 : -6, -8])], 2.8, INK); f.line([a, lerp(a, b, 0.6), add(b, [b[0] > 350 ? 8 : -6, -8])], 1.3, red.l); }
  for (const [x, y, s] of [[318, 706, -1], [384, 700, 1]]) { f.flat([[x - 13, y - 1], [x - 5, y - 9], [x + 8, y - 8], [x + 14, y + 2], [x + 4, y + 7], [x - 8, y + 7]], '#240a10'); f.part(tube([[x, y + 3], [x + s * 2, y - 8], [x + s * 3, y - 17]], [11, 9.5, 10]), sh(red, { inkW: 1.2, inkHeavy: 2, maxShade: 3 })); const c = [x + s * 3.4, y - 21]; f.part([add(c, [-7, 2]), add(c, [-5, -6]), add(c, [2, -8]), add(c, [7.4, -3]), add(c, [6, 4]), add(c, [-1, 6])], { fill: '#d9d0c0', shadow: '#8f8078', light: '#fffaf0', shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false, maxShade: 4 }); f.stroke([add(c, [-4, 1]), add(c, [0, 3]), add(c, [4, 1])], 1.6, '#a89a90', { op: 0.8 }); }
  // steam
  f.bone('steam_1'); D.vap(f, [[250, 640], [226, 560], [214, 470], [232, 390], [280, 370], [300, 440], [296, 540], [288, 640]], { op: 0.8, k: 0.36 });
  f.bone('steam_2'); D.vap(f, [[360, 606], [356, 540], [372, 460], [404, 420], [424, 470], [410, 550], [396, 610]], { op: 0.7, k: 0.28 });
  return f;
  function runlet() { for (const [x, y] of [[300, 752], [322, 756]]) D.runlet(f, [[x, y], [x + 1, y + 9], [x, y + 15]], 2, 0.6); }
}
module.exports = { kettleCrab, heroes: [{ key: 'kettle_crab', name: 'Kettle Crab', tier: 'small', w: 600, h: 820, flip: true, build: kettleCrab }] };
