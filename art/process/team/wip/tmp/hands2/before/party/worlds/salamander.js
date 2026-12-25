// World V, the Salamander, redrawn (2026-12-23). "The smiths swore it lived in the fire. Now it does." A real fire salamander: broad
// flat head on a thick neck, long glands behind the eyes, ribs marked by grooves down the flank, soft splayed toes, a round tail.
// Its yellow blotches have become live coals set in the skin; the black between has dried and split. It has reared up on its forelegs
// to look at the company, its tail curled back round under its own foot with the bead of bronze fused to the end of it.
// Built facing right. The trunk is one swept body from rump to lip, shared out to the bones; the tail is a second one that runs in
// under the rump. Layers: hearthstone, far legs, tail, trunk, near hind leg, tail end, head, near foreleg. Bones as before.
'use strict';
const G = require('./kit_forge2');
const { E, INK, F3, P, HOT, pal, clip, split, side } = G;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const GY = 790, TOP = 764;

function salamander() {
  const f = new Fig(G.foeBase(524, { shadowTint: '#141012', mud: '#1a1412', grimeY: 99999 }));
  const sk = pal('#37302f', { d: '#1c1818', dd: '#0c090a', l: '#756a66' }), fr = pal('#282322', { d: '#151212', dd: '#090707', l: '#544a46' }), bel = pal('#5b4c42', { d: '#2f2624', dd: '#171110', l: '#8b7664' });
  const YEL = { c: '#cf982c', d: '#b9781f', dd: '#93561a', l: '#dbac40', h: '#f3d67c' };
  const S1 = [250, 700], S2 = [334, 684], HD = [414, 634], JW = [436, 640];
  f.joint('spine_1', S1).joint('spine_2', S2, 'spine_1').joint('head', HD, 'spine_2').joint('jaw', JW, 'head');
  f.joint('tail_1', [214, 706], 'spine_1').joint('tail_2', [104, 706], 'tail_1').joint('tail_3', [92, 754], 'tail_2');
  const FN = [376, 690], FE = [352, 732], FH = [396, 762], GN = [402, 682], GE = [444, 716], GH = [470, 756], HN = [238, 712], HE = [286, 728], HF = [270, 764], KN = [222, 706], KE = [190, 730], KH = [158, 754];
  f.joint('leg_fn_1', FN, 'spine_2').joint('leg_fn_2', FE, 'leg_fn_1').joint('leg_ff_1', GN, 'spine_2').joint('leg_ff_2', GE, 'leg_ff_1');
  f.joint('leg_hn_1', HN, 'spine_1').joint('leg_hn_2', HE, 'leg_hn_1').joint('leg_hf_1', KN, 'spine_1').joint('leg_hf_2', KE, 'leg_hf_1');

  // ---- the hearthstone it lies on: one worn firebrick slab, a corner gone, soot baked into it
  f.bone('root');
  { G.floor(f, [290, GY], 262, 9, { bits: 7 });
    const tp = [[70, 748], [300, 744], [508, 746], [548, 766], [30, 770]].map(q => [...q, 1]), fr2 = [[30, 770], [548, 766], [546, 788], [500, 791], [470, 786], [438, 792], [34, 792]].map(q => [...q, 1]);
    const st = { c: '#6d5c50', d: '#3c3230', dd: '#1f1918', l: '#9a8674', h: '#c9b59c' }; f.part(fr2, { fill: '#564840', shadow: '#2a2221', light: '#7d6b5e', shade: 0.3, maxShade: 8, inkW: 1.8, inkHeavy: 3.4, hatch: false }); f.part(tp, { fill: st.c, shadow: st.d, light: st.l, shade: 0.1, maxShade: 3, inkW: 1.8, inkHeavy: 2, hatch: false, cast: false });
    clip(f, tp, () => { f.flat([[70, 754], [240, 746], [420, 752], [520, 764], [300, 772], [60, 772]], '#241c1a', { op: 0.5 }); for (const l of [[[180, 744], [172, 756], [178, 770]], [[356, 744], [368, 768]]]) f.line(l, 1.8, INK, { op: 0.8 }); G.heatOn(f, [[250, 756], [330, 752], [400, 758], [360, 766], [270, 766]], 0.45); });
    for (const l of [[[176, 770], [180, 782], [172, 791]], [[368, 768], [364, 780], [370, 790]]]) f.line(l, 1.8, INK, { op: 0.8 }); for (const x of [60, 110, 230, 290, 420, 520]) f.line([[x, 776 + f.r() * 6], [x + 14 + f.r() * 20, 777 + f.r() * 6]], 1.3, st.l, { op: 0.5 }); f.line([[36, 772], [546, 768]], 1.4, st.h, { op: 0.5 });
    // the guild nail it lies round
    G.bar(f, [[486, 762], [508, 757], [522, 748]], 4, P.iron); f.line([[480, 757], [487, 767]], 6.4, INK); f.line([[480, 758], [487, 766]], 3.4, P.iron.l); }

  // ---- a foot: a soft palm and stubby toes splayed on the stone, each toe charred at the tip and lifting in flakes
  const foot = (C, dirs, L, w, p) => { for (const [a, k] of dirs) { const q = [C, add(C, [Math.cos(a) * L * k * 0.5, Math.sin(a) * L * k * 0.3 - 3]), add(C, [Math.cos(a) * L * k, Math.sin(a) * L * k * 0.42 + 1])]; f.part(F3.tube(q, [w * 1.1, w * 0.8, w * 0.72], { steps: 5 }), F3.flesh(f, p, { shade: 0.42, maxShade: 4, inkW: 1.2, inkHeavy: 2.2, cast: false, hatch: false }));
      const t = q[2]; f.flat([[-w * 0.5, -w * 0.4], [w * 0.1, -w * 0.5], [w * 0.5, -w * 0.1], [w * 0.3, w * 0.4], [-w * 0.4, w * 0.36]].map(z => [...add(t, z), 1]), '#0d0a0a'); f.line([add(t, [-w * 0.5, -w * 0.3]), add(t, [w * 0.1, -w * 0.42])], 1.2, '#8c817a', { op: 0.8 }); f.stroke([add(q[0], [0, -w * 0.3]), add(q[1], [0, -w * 0.26])], w * 0.26, p.l, { op: 0.6 }); } };
  const limb = (a, j, b, ws, p, bones, o) => F3.limb2(f, a, j, b, ws, p, bones, Object.assign({ texOp: 0.1 }, o));
  const dirsF = [[-0.5, 0.8], [0.15, 1.1], [0.75, 1.05], [1.7, 0.75]];

  // ---- far legs
  limb(KN, KE, KH, [34, 26, 17, 18, 13], fr, ['leg_hf_1', 'leg_hf_2'], { out: [0, -1] }); f.bone('leg_hf_2'); foot(KH, [[3.6, 0.8], [3.0, 1], [2.4, 1], [1.7, 0.8]], 23, 8, fr);
  limb(GN, GE, GH, [32, 25, 17, 18, 12], fr, ['leg_ff_1', 'leg_ff_2'], { out: [0.6, -1] }); f.bone('leg_ff_2'); foot(GH, dirsF, 25, 8, fr);

  // ---- one body, from the end of the tail to the lip of the neck, shared out to the bones. Where the tail runs back under him the two
  // halves are told apart by height (ABOVE, BELOW), as well as by the cut at each joint
  const Bd = F3.sweep([[254, 757], [214, 764], [160, 765], [108, 761], [78, 745], [80, 716], [110, 699], [160, 706], [210, 712], [252, 702], [296, 690], [334, 682], [368, 664], [396, 644], [424, 628]], [5, 8.5, 11.5, 13.5, 15.5, 17.5, 20, 25, 32, 38, 43, 43, 38, 30, 29], 5), bn = Bd.n;
  const iT3 = Bd.near([82, 748]), iT2 = Bd.near([108, 700]), iR = Bd.near([222, 710]), i2 = Bd.near([318, 686]), iH = Bd.near([408, 637]), ABOVE = 'M0,0H600V741H0Z', BELOW = 'M0,741H600V820H0Z';
  const cut = i => { const d = norm(sub(Bd.C[Math.min(bn - 1, i + 3)], Bd.C[i - 3])); return [side(Bd.C[i], mul(d, -1), Bd.W[i]), side(Bd.C[i], d, Bd.W[i])]; }, c3 = cut(iT3), c2 = cut(iT2), cR = cut(iR), k2 = cut(i2), kH = cut(iH);
  const BN = [['tail_3', 'M60,738H600V820H60Z'], ['tail_2', [c2[0], 'M0,0H300V750H0Z']], ['tail_1', [c2[1], cR[0], ABOVE]], ['spine_1', [cR[1], k2[0], ABOVE]], ['spine_2', [k2[1], kH[0], ABOVE]], ['head', [kH[1], ABOVE]]];
  // a blotch: yellow skin that has caught. Big plates, few cracks, the fire showing only at its heart; its edge runs out in tongues
  const coal = (pts, s = 11) => { const c = pts.reduce((a, b) => add(a, b), [0, 0]).map(v => v / pts.length); f.flat(pts.map(q => add(c, mul(sub(q, c), 1.13))), '#0d090a', { op: 0.9 }); G.crust(f, pts, { size: s, col: YEL, heat: p => Math.max(0, 0.95 - E.len(sub(p, c)) / 13), gap: 0.7, gapHot: 3, ink: 0.5, edgeW: 1, thin: 0.3 }); };
  const blot = (i, v, l, w, tilt = 0) => { const n = 11, q = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, z = k % 4 === 0 ? 1.14 : 0.76 + f.r() * 0.26, x = Math.cos(a) * l * z, y = Math.sin(a) * w * z; q.push(Bd.at(i + x + y * tilt, Math.max(-0.96, Math.min(1.0, v + y)))); } coal(q); };
  split(f, () => {
    f.part(Bd.poly, F3.flesh(f, sk, { shade: 0, inkW: 0, inkHeavy: 0, hatch: false }));
    clip(f, Bd.poly, () => {
      const b0 = iR - 6; f.flat(Bd.band(b0, bn - 1, i => -1.2 + 0.72 * Math.min(1, (i - b0) / 9) + 0.06 * Math.sin(i * 0.9), -1.3, 1), bel.c); f.flat(Bd.band(b0, bn - 1, i => -1.2 + 0.5 * Math.min(1, (i - b0) / 9) + 0.05 * Math.sin(i * 1.3), -1.3, 1), bel.d, { op: 0.9 });
      F3.roundOff(f, Bd, sk, 0, bn - 1, { lit: 0.3 });
      for (let i = 3; i < bn - 2; i += 3) { const v = 0.7 - f.r() * 0.6; f.line([Bd.at(i, v), Bd.at(i + 1, v - 0.2), Bd.at(i, v - 0.42)], 1.1, INK, { op: 0.6 }); if (f.r() < 0.35) f.line([Bd.at(i + 0.6, v - 0.02), Bd.at(i + 1.4, v - 0.2)], 1.1, sk.l, { op: 0.6 }); }
      for (let i = 8; i < iR - 4; i += 5) f.stroke([Bd.at(i, 0.95), Bd.at(i + 1.2, 0.2), Bd.at(i + 0.8, -0.9)], 2.2, sk.dd, { op: 0.7 });
      for (let i = iR + 8; i < bn - 13; i += 3.6) { f.stroke([Bd.at(i, 0.36), Bd.at(i + 1.4, 0), Bd.at(i + 1.2, -0.42), Bd.at(i + 0.2, -0.78)], 4.4, sk.dd, { op: 0.85 }); f.stroke([Bd.at(i + 1.2, 0.28), Bd.at(i + 2.5, 0), Bd.at(i + 2.3, -0.4)], 2.2, sk.l, { op: 0.6 }); }
      for (const k of [6, 9, 12]) f.stroke([Bd.at(bn - k, -0.2), Bd.at(bn - k - 1, -0.6), Bd.at(bn - k, -1)], 2.6, INK, { op: 0.6 }); G.burn(f, [Bd.at(bn - 7, -0.3), Bd.at(bn - 8, -0.56), Bd.at(bn - 7.4, -0.84)], 3.4);
      const T = iR, z = [[T + 4, 0.62, 3.4, 0.34, 2], [T + 11, 0.5, 4.4, 0.3, -3], [T + 19, 0.7, 3.4, 0.26, 2], [T + 25.5, 0.46, 3.8, 0.34, -2], [T + 33, 0.62, 3, 0.3, 2], [T + 39, 0.4, 2.6, 0.3, 0], [T + 15, -0.1, 2, 0.2, 2], [T + 28, -0.16, 2.2, 0.18, -2]]; for (const q of z) if (q[0] < bn - 5) blot(...q);
      for (let i = T - 4, n = 0; i > 6; i -= 5.6 + f.r() * 2.4, n++) blot(i, n % 2 ? 0.36 : -0.06, 1.7 + f.r() * 1.5, 0.42, n % 2 ? 2 : -2); });
    f.line(Bd.C.map((_, i) => Bd.at(i, 1)).filter((_, i) => i % 2 === 0), 2, INK); f.line(Bd.C.map((_, i) => Bd.at(i, -1)).filter((_, i) => i % 2 === 0), 3, INK);
    { const i = Bd.near([150, 704]); clip(f, Bd.poly, () => f.flat([Bd.at(i - 2.4, 1.2), Bd.at(i - 0.9, 0.62), Bd.at(i + 0.5, 0.7), Bd.at(i + 1.2, 0.5), Bd.at(i + 2.4, 1.2)].map(q => [...q, 1]), '#0a0808')); f.line([Bd.at(i - 0.9, 0.6), Bd.at(i + 0.5, 0.68), Bd.at(i + 1.2, 0.48)], 1.4, HOT.mid); }
  }, BN);
  // iron filings from the anvil floor, standing along the back like the nap of a brush; ash curling off the spine
  for (const [b, a, z] of [['spine_1', iR + 2, i2 - 1], ['spine_2', i2 + 1, bn - 9]]) { f.bone(b); for (let i = a; i < z; i += 0.42) { const g = 0.5 + 0.5 * Math.sin(i * 0.62 + 1); if (g < 0.16) continue; const p = Bd.at(i, 0.9), n = Bd.N[Math.round(i)], l = 4 + 10 * g * (0.6 + f.r() * 0.6), t = rot(n, (f.r() - 0.5) * 0.7); f.line([p, add(p, mul(t, l))], 2.5, INK); f.line([p, add(p, mul(t, l - 0.8))], 1, f.r() < 0.5 ? '#a8a6a2' : '#6c6a6a'); }
}
  // the scar of the bolt: up from the forefoot over the flank
  f.bone('spine_2'); { const p = Bd.at(bn - 17, -0.35); G.fern(f, p, 3.0, 28, 2, { col: '#e9d8c4', under: '#0c0808', depth: 3 }); G.fern(f, p, 2.2, 24, 2, { col: '#e9d8c4', under: '#0c0808', depth: 3 }); }

  // ---- near hind leg, its old skin half shed and curling
  limb(HN, HE, HF, [46, 36, 23, 25, 17], sk, ['leg_hn_1', 'leg_hn_2'], { out: [0.7, -1], root: false, after: ({ pu, pv, h }) => { f.stroke([pu(0.2, h[0] * 0.2), pu(0.6, h[1] * 0.3)], 4, sk.l, { op: 0.4 }); } });
  f.bone('leg_hn_1'); coal([[246, 700], [262, 698], [272, 707], [266, 718], [250, 716]].map(q => q), 9);
  f.bone('leg_hn_2');
  foot(HF, [[-0.4, 0.85], [0.1, 1.05], [0.6, 1.1], [1.1, 0.95], [1.9, 0.75]], 26, 9.4, sk);
  // the end of the tail and its bead of bronze
  f.bone('tail_3'); { const c = [262, 757]; f.part([[246, 750], [258, 744], [272, 747], [280, 756], [275, 768], [260, 771], [248, 764]], { fill: P.bronze.c, shadow: P.bronze.dd, light: P.bronze.l, shade: 0.42, maxShade: 9, inkW: 1.7, inkHeavy: 3, hatch: false }); f.flat([[262, 749], [271, 751], [273, 757], [264, 757]], P.bronze.h, { op: 0.8 }); f.flat([[250, 764], [262, 768], [272, 764], [262, 766]], P.bronze.l, { op: 0.6 }); G.drips(f, [[272, 766, 9, 3]], { col: P.bronze }); }

  // ---- the head: broad and flat, seen a little from above; the wide shut mouth, the wet black eye under its lid
  f.bone('jaw');
  const hF = frame([444, 612], 0.08, 62);
  { const j = hF([[-0.62, 0.2], [-0.2, 0.34], [0.2, 0.37], [0.6, 0.32], [0.86, 0.2], [0.8, 0.34], [0.56, 0.48], [0.16, 0.57], [-0.3, 0.6], [-0.6, 0.52]]), d = f.part(j, F3.flesh(f, bel, { shade: 0.36, maxShade: 9, inkW: 1.7, inkHeavy: 3, hatch: false })); clip(f, d, () => { f.flat(hF([[-0.7, 0.44], [0.0, 0.5], [0.6, 0.42], [0.9, 0.3], [0.8, 0.7], [-0.7, 0.7]]), bel.dd, { op: 0.6 }); for (const x of [-0.3, 0.0, 0.3]) f.stroke(hF([[x, 0.4], [x + 0.02, 0.48], [x - 0.04, 0.58]]), 2.4, INK, { op: 0.5 }); }); f.line(hF([[-0.52, 0.29], [-0.1, 0.375], [0.24, 0.395], [0.6, 0.345], [0.84, 0.22]]), 3.4, HOT.deep); f.line(hF([[-0.2, 0.355], [0.24, 0.385], [0.58, 0.34]]), 1.5, HOT.hot); }
  f.bone('head');
  { const o = hF([[-0.66, 0.16], [-0.72, -0.12], [-0.52, -0.34], [-0.22, -0.42], [0.04, -0.46], [0.24, -0.5], [0.42, -0.42], [0.62, -0.26], [0.84, -0.13], [0.99, 0.0], [1.0, 0.13], [0.88, 0.22], [0.6, 0.31], [0.2, 0.36], [-0.2, 0.33], [-0.5, 0.26]]), d = f.part(o, F3.flesh(f, sk, { shade: 0.2, maxShade: 7, inkW: 1.8, inkHeavy: 2.8, hatch: false }));
    clip(f, d, () => { f.flat(hF([[-0.8, -0.1], [-0.3, 0.02], [0.1, 0.1], [0.5, 0.12], [1.05, 0.12], [1.0, 0.4], [-0.8, 0.5]]), sk.d, { op: 0.75 }); f.flat(hF([[-0.8, 0.12], [0.0, 0.24], [0.6, 0.23], [1.0, 0.16], [0.9, 0.4], [-0.8, 0.5]]), sk.dd, { op: 0.55 }); f.flat(hF([[0.5, -0.27], [0.7, -0.16], [0.9, -0.05], [0.84, 0.0], [0.62, -0.08], [0.46, -0.16]]), sk.l, { op: 0.75 }); f.flat(hF([[-0.2, -0.38], [0.04, -0.42], [0.08, -0.36], [-0.14, -0.31]]), sk.l, { op: 0.55 });
      f.line(hF([[-0.5, 0.2], [-0.1, 0.27], [0.3, 0.27], [0.64, 0.21], [0.9, 0.11]]), 1.3, sk.l, { op: 0.6 }); for (const [x, y] of [[0.66, 0.06], [0.52, 0.09], [0.38, 0.11], [0.78, 0.03]]) f.line(hF([[x, y], [x + 0.05, y - 0.02]]), 1.7, INK, { op: 0.8 }); });
    f.line(hF([[-0.52, 0.27], [-0.2, 0.335], [0.2, 0.365], [0.6, 0.315], [0.88, 0.225], [0.985, 0.14]]), 2.8, INK); f.stroke(hF([[-0.42, 0.29], [-0.52, 0.25], [-0.56, 0.18]]), 3, INK); // the long mouth, its corner turned up under the gland
    f.flat(hF([[0.86, -0.02], [0.93, -0.01], [0.92, 0.04], [0.87, 0.03]]), '#060405'); f.line(hF([[0.85, -0.04], [0.93, -0.03]]), 1.1, sk.l, { op: 0.8 }); // nostril
    // the gland behind the eye: a long swollen pad, its pores burst and burning
    { const g = hF([[-0.66, -0.04], [-0.54, -0.24], [-0.3, -0.35], [-0.08, -0.3], [0.05, -0.2], [0.0, -0.1], [-0.16, -0.08], [-0.26, 0.02], [-0.46, 0.02], [-0.56, 0.08]]); coal(g, 11); f.stroke(hF([[-0.5, 0.05], [-0.26, 0.035], [0.0, 0.0]]), 3, INK, { op: 0.8 }); }
    // the eye: a wet black dome standing out of the skull, a heavy lid over it, a coal of yellow on the brow
    { coal(hF([[0.1, -0.44], [0.28, -0.5], [0.46, -0.41], [0.48, -0.32], [0.34, -0.38], [0.16, -0.37]]), 8);
      f.flat(hF([[0.13, -0.2], [0.22, -0.36], [0.4, -0.36], [0.5, -0.22], [0.42, -0.1], [0.24, -0.09]]), INK); f.flat(hF([[0.17, -0.2], [0.24, -0.325], [0.38, -0.325], [0.455, -0.22], [0.39, -0.135], [0.25, -0.13]]), '#171013'); f.flat(hF([[0.2, -0.17], [0.3, -0.145], [0.42, -0.18], [0.38, -0.14], [0.26, -0.135]]), '#8a4a1c', { op: 0.9 }); f.flat(hF([[0.33, -0.3], [0.39, -0.29], [0.4, -0.25], [0.35, -0.255]]), '#f7f2e4'); f.flat(hF([[0.24, -0.21], [0.27, -0.215], [0.27, -0.19]]), '#b8a898', { op: 0.8 });
      f.part(hF([[0.1, -0.2], [0.2, -0.37], [0.4, -0.385], [0.52, -0.25], [0.5, -0.2], [0.42, -0.285], [0.25, -0.28], [0.15, -0.18]]), F3.flesh(f, sk, { fill: mix(sk.c, sk.l, 0.3), inkW: 1.3, inkHeavy: 2, cast: false, hatch: false, shade: 0.3 })); f.line(hF([[0.17, -0.08], [0.3, -0.06], [0.44, -0.1]]), 1.6, sk.l, { op: 0.7 }); }
    G.burn(f, hF([[0.56, -0.2], [0.64, -0.1], [0.62, 0.0], [0.68, 0.08]]), 2.6, 0.4); }

  // ---- near foreleg, planted: the elbow out behind, the forearm driving down
  limb(FN, FE, FH, [42, 32, 22, 23, 15], sk, ['leg_fn_1', 'leg_fn_2'], { out: [-1, 0.2] });
  f.bone('leg_fn_1'); G.fern(f, [366, 726], -1.1, 18, 1.8, { col: '#e9d8c4', under: '#0c0808', depth: 2 }); f.bone('leg_fn_2'); G.fern(f, [388, 754], 3.7, 15, 1.7, { col: '#e9d8c4', under: '#0c0808', depth: 2 });
  foot(FH, [[-0.35, 0.95], [0.2, 1.12], [1.5, 0.85]], 28, 9.6, sk);   // a toe is gone: its stump between the second and the last
  G.blobs(f, [[397, 757, 5]], { col: { c: '#8f9294', d: '#4a4c50', dd: '#24262a', l: '#d0d2d0', h: '#ffffff' } });
  return f;
}
module.exports = { salamander, heroes: [{ key: 'salamander', name: 'Salamander', tier: 'small', w: 600, h: 820, flip: true, build: salamander }] };
