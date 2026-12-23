// World I, the Drowned Thrall, redrawn (2026-12-22, to art/process/GRADING.md). The commonest foe of the first fights.
// "Sailors who went down with the fleet. They still haul at anything that floats." A deckhand months under: the water has
// filled him. He stands as he stood on deck, hauling: weight on the near leg behind, the far foot eased forward, the boat
// hook across him in both fists, the near one down by the hip with its back to us, the far one under the pole with its
// fingers coming up over it. What the hook last caught is a scrap of net and its cork float.
//   Sides: he faces screen-right with his chest turned toward us, so we see his right side: right (near) shoulder at the
//   back, left arm beyond the belly. Head hung forward and low, the neck swollen into the jaw.
//   What he was: the striped shirt, slops rolled for a wet deck (one roll has come down and torn), a sheath knife on the
//   rope belt, a wedding ring the finger has swallowed. What the sea added: barnacles where the shoulders face the drift,
//   weed for hair, mussels in the turn-up, a shore crab in the torn leg.
//   The void took a slot out of the near forearm, between the two bones (worlds/unmade.js).
// Same bones and nearly the same pivots as before (dirAC2.js), so the pole-arm motions play unchanged.
'use strict';
const D = require('./kit_drowned2');
const { K, E, INK, split, side, clip, curve, barrel, band, cel, blush, fold, crease, drop, weep, barnacles, mussel, weed, lock, FLESH, flesh, livid, vein, peel, gripBack, gripOver, bareFoot, wetGround, chain } = D;
const { add, sub, mul, lerp, rot, mix, ell, frame, norm, lp, Fig } = E;

function thrall() {
  const f = new Fig(K.base(54, { light: [0.6, -0.8], shadowTint: '#23263a', mud: '#1b2622', grimeY: 690, wobble: 1.5 }));
  const SK = (o = {}) => flesh(f, o), LIN = '#a7a698', BLU = '#45617f', CAN = '#776f58';
  const LN = (o = {}) => Object.assign({ fill: LIN, shadow: '#4d5262', light: '#d3d2c2', shade: 0.24, maxShade: 14, tex: 'weave54', texOp: 0.4, inkHeavy: 3.4 }, o);
  const CV = (o = {}) => Object.assign({ fill: CAN, shadow: '#34321f', light: '#a59c7c', shade: 0.3, maxShade: 15, tex: 'weave54', texOp: 0.5, inkHeavy: 3.2 }, o);

  const pole0 = [94, 578], pole1 = [500, 350], pA = Math.atan2(pole1[1] - pole0[1], pole1[0] - pole0[0]);
  const gN = lerp(pole0, pole1, 0.305), gF = lerp(pole0, pole1, 0.8);
  const SN = [234, 342], EN = [186, 436], SF = [322, 342], EF = [350, 418];
  const HN = [238, 540], KN = [222, 642], AN = [208, 744], HF = [312, 546], KF = [356, 640], AF = [360, 744];
  f.joint('pelvis', [280, 540]).joint('torso', [285, 520], 'pelvis').joint('head', [296, 316], 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', gF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', gN, 'forearm_n').joint('boat_hook', gN, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  const HO = pts => frame(pole1, pA, 1)(pts), PT = c => frame(c, pA, 1);   // the hook's own frame; a fist's frame on the pole

  f.bone('root'); wetGround(f, [292, 789], 172, 12, 0.5);

  // ---- far arm: the sleeve's torn end past the chest, the forearm coming out from behind the belly to the pole
  const bis = (A, B, C) => norm(add(norm(sub(B, A)), norm(sub(C, B)))), eF = bis(SF, EF, gF), wF = add(gF, [-15, 9]);
  split(f, () => { const p = chain([SF, EF, wF], [54, 42, 29], { bp: [[1, 0.35, 0.12, 0.25]], bq: [[1, 0.3, 0.2, 0.25]] }); const d = f.part(p, SK({ fill: mix(FLESH.c, FLESH.d, 0.32) })); clip(f, d, () => { cel(f, [lp(EF, wF, -0.1, 4), lp(EF, wF, 0.5, 5), lp(EF, wF, 1.1, 3), lp(EF, wF, 1.1, 30), lp(EF, wF, -0.1, 34)], FLESH.dd, 0.4, 0.5); vein(f, lp(EF, wF, 0.3, -6), 0.1, 34); }); }, [['upperarm_f', side(EF, mul(eF, -1), 22)], ['forearm_f', side(EF, eF, 22)]]);
  f.bone('upperarm_f'); f.part([[300, 330], [326, 322], [350, 336], [366, 372], [378, 404], [383, 424, 1], [374, 420], [372, 438, 1], [362, 424], [350, 444, 1], [340, 420], [318, 400]], LN({ fill: mix(LIN, '#3a4054', 0.3) }));
  clip(f, [[300, 330], [326, 322], [350, 336], [366, 372], [378, 404], [383, 424], [350, 444], [318, 400]], () => { for (let i = 0; i < 5; i++) f.stroke([[310, 352 + i * 19], [345, 352 + i * 20], [388, 340 + i * 21]], 9, mix(BLU, '#1e2434', 0.3), { op: 0.85 }); });

  // ---- legs. The far one first: eased, knee forward, its turn-up fallen and torn to strips
  const eL = (H, Kn, A) => bis(H, Kn, A);
  { const cu = [359, 706], P = chain([HF, KF, cu], [80, 57, 56], { bp: [[0, 0.3, 0.1, 0.3], [1, 0.42, 0.14, 0.25]], bq: [[0, 0.86, 0.1, 0.16], [1, 0.05, 0.08, 0.12]] }), n = P.length / 2;
    bareFoot(f, [360, 684], AF, 44, ['shin_f', 'foot_f'], SK({ fill: mix(FLESH.c, FLESH.d, 0.26) }), { s: 1.02, extra: ({ X, H }) => { livid(f, [X(-20, 772), X(10, 776), X(40, 780), X(20, 792), X(-22, 792)], '#5a4d78', 0.4); } });
    const hem = [[386, 706], [388, 726, 1], [379, 714], [374, 738, 1], [366, 716], [358, 730, 1], [352, 713], [344, 744, 1], [337, 716], [331, 722, 1], [331, 704]];
    split(f, () => { const d = f.part([...P.slice(0, n), ...hem.slice().reverse().map(q => q), ...P.slice(n)], CV({ fill: mix(CAN, '#2b2a26', 0.22) }));
      clip(f, d, () => { cel(f, [[276, 560], [312, 590], [330, 640], [336, 690], [340, 750], [300, 750], [290, 640]], '#26251c', 0.6, 0.5); cel(f, [[330, 560], [354, 588], [378, 628], [380, 650], [364, 640], [344, 604]], '#b4aa86', 0.26, 0);
        fold(f, [[290, 560], [322, 588], [354, 604]], 11, CAN); fold(f, [[338, 566], [352, 600], [350, 632]], 9, CAN); fold(f, [[332, 636], [350, 650], [378, 650]], 9, CAN); fold(f, [[336, 658], [356, 672], [382, 668]], 8, CAN); fold(f, [[366, 652], [370, 682], [366, 724]], 9, CAN, { open: 1 }); fold(f, [[346, 672], [350, 696], [344, 734]], 8, CAN, { open: 1 }); }); },
    [['thigh_f', side(KF, mul(eL(HF, KF, AF), -1), 30)], ['shin_f', side(KF, eL(HF, KF, AF), 30)]]);
    f.bone('thigh_f'); const pc = [[322, 574], [346, 580], [342, 606], [319, 601]]; f.part(pc, CV({ fill: '#4c5247', light: '#7e8573', shadow: '#22261f', inkW: 1.2, inkHeavy: 1.8, cast: false, k: 0.4 })); for (let i = 0; i < 4; i++) for (const q of [0.2, 0.5, 0.8]) { const a = pc[i], b = pc[(i + 1) % 4], m = lerp(a, b, q), n1 = norm([-(b[1] - a[1]), b[0] - a[0]]); f.line([add(m, mul(n1, -3.2)), add(m, mul(n1, 3))], 1.3, '#bdb491', { op: 0.85 }); }
  }
  // the near one bears him: straight, the wet canvas dragged round it, the turn-up holding a bed of mussels
  { const cu = [213, 690], P = chain([HN, KN, cu], [82, 60, 58], { bp: [[0, 0.2, 0.1, 0.3], [1, 0.5, 0.1, 0.3]], bq: [[0, 0.4, 0.12, 0.3], [1, 0.0, 0.08, 0.15]] });
    bareFoot(f, [214, 684], AN, 47, ['shin_n', 'foot_n'], SK(), { s: 1.06, outer: true, extra: ({ at, X, h }) => { livid(f, [X(-22, 768), X(6, 774), X(44, 780), X(20, 792), X(-24, 792)], '#5a4d78', 0.42); vein(f, at(0.2, h * 0.1), 1.4, 44); vein(f, at(0.35, -h * 0.5), 1.8, 30); } });
    split(f, () => { const d = f.part(P, CV());
      clip(f, d, () => { cel(f, [[190, 540], [214, 566], [206, 610], [204, 650], [198, 700], [170, 700], [180, 600]], '#2c2a1e', 0.62, 0.5); cel(f, [[256, 556], [272, 572], [262, 612], [248, 640], [240, 618], [246, 584]], '#c0b691', 0.3, 0);
        fold(f, [[276, 560], [246, 584], [208, 590]], 12, CAN); fold(f, [[270, 590], [248, 612], [218, 618]], 10, CAN); fold(f, [[250, 632], [226, 642], [194, 634]], 10, CAN); fold(f, [[248, 652], [222, 664], [194, 656]], 9, CAN); fold(f, [[222, 560], [212, 600], [208, 632]], 9, CAN, { op: 0.8 }); });
      f.line(curve([[272, 556], [258, 610], [250, 646], [240, 686]], 4), 1.1, '#2a271b', { op: 0.7, dash: '5 3' }); }, [['thigh_n', side(KN, mul(eL(HN, KN, AN), -1), 32)], ['shin_n', side(KN, eL(HN, KN, AN), 32)]]);
    f.bone('shin_n'); const c = barrel([[180, 676], [178, 690], [180, 704]], [[247, 676], [249, 690], [245, 705]], () => 7), cf = [...[-1, -0.5, 0, 0.5, 1].map(u => c(u, 0)), ...[1, 0.6, 0.2, -0.2, -0.6, -1].map((u, i) => add(c(u, 1), [0, i % 2 ? 2.5 : -1]))];
    const d = f.part(cf, CV({ fill: '#8d8467', maxShade: 7 })); clip(f, d, () => { fold(f, [c(-0.5, 0), c(-0.42, 0.5), c(-0.55, 1)], 6, CAN); fold(f, [c(0.2, 0.05), c(0.3, 0.5), c(0.24, 1.05)], 6, CAN); f.line([-1, -0.5, 0, 0.5, 1].map(u => c(u, 0.84)), 1, '#2a271b', { op: 0.8, dash: '4 3' }); });
    mussel(f, [204, 688], -1.2, 0.95); mussel(f, [212, 690], -1.5, 1.05); mussel(f, [221, 690], -1.8, 0.9); mussel(f, [195, 687], -0.9, 0.75);
  }

  // ---- the seat of the slops, slung under the belly
  f.bone('pelvis');
  { const d = f.part([[198, 496], [262, 512], [330, 520], [372, 516], [368, 546], [350, 572], [322, 588], [298, 580], [288, 594], [262, 588], [224, 586], [200, 566], [193, 530]], CV({ inkHeavy: 3 }));
    clip(f, d, () => { cel(f, [[190, 500], [216, 510], [214, 560], [228, 592], [190, 592]], '#2c2a1e', 0.6, 0.5); cel(f, [[262, 524], [330, 532], [366, 526], [366, 542], [320, 548], [260, 540]], '#211f16', 0.55, 0.4); fold(f, [[330, 534], [306, 556], [292, 586]], 12, CAN); fold(f, [[262, 530], [280, 556], [290, 580]], 10, CAN); fold(f, [[352, 536], [336, 560], [318, 578]], 9, CAN); fold(f, [[232, 520], [240, 548], [236, 580]], 9, CAN); }); }

  // ---- the trunk: hump, swollen back, the belly slung forward and low over the belt
  f.bone('torso');
  const back = [[262, 288], [228, 302], [203, 334], [190, 376], [185, 420], [188, 464], [198, 506]], front = [[330, 304], [350, 330], [361, 362], [380, 396], [404, 432], [415, 468], [406, 506]];
  const B = barrel(back, front, v => -3 + 19 * v), torso = [...back, [226, 524], [276, 536], [330, 543], [376, 536], [402, 514], ...front.slice(0, 6).reverse(), [300, 290]];
  const dT = f.part(torso, SK({ maxShade: 20, shade: 0.3 }));
  clip(f, dT, () => { // the belly: tight, lit on top, hung in its own shade; blood sunk to its lowest part
    cel(f, [B(-1.2, 0.86), B(-0.4, 0.93), B(0.2, 0.96), B(0.7, 0.93), B(1.1, 0.88), B(1.1, 1.3), B(-1.1, 1.3)], FLESH.d, 0.55, 0.6); livid(f, [B(0, 0.92), B(0.4, 0.88), B(0.8, 0.86), B(1, 0.92), B(0.8, 1.04), B(0.3, 1.08)], '#6a5a86', 0.42);
    blush(f, [B(0.42, 0.62), B(0.8, 0.62), B(0.93, 0.74), B(0.74, 0.82), B(0.4, 0.76)], '#eef0e2', 0.6, 5);
    for (let i = 0; i < 5; i++) f.stroke(curve([B(0.1 + i * 0.16, 0.8 + (i % 2) * 0.02), B(0.14 + i * 0.165, 0.87), B(0.12 + i * 0.17, 0.95)], 3), 1.7, i % 2 ? '#8a6f92' : '#dfe2d6', { op: 0.6 }); // the skin split under itself
    vein(f, B(0.62, 0.7), 2.0, 46); vein(f, B(0.3, 0.74), 1.2, 40); vein(f, B(0.86, 0.84), 2.6, 34);
    f.stroke([add(B(0.72, 0.885), [-5, -2]), B(0.72, 0.9), add(B(0.72, 0.885), [5, -1])], 3.4, '#22202e'); f.stroke([add(B(0.72, 0.87), [-5, -2]), B(0.72, 0.872), add(B(0.72, 0.87), [5, 0])], 1.6, '#e2e4d6', { op: 0.7 });
  });
  // the shirt: soaked tight to him, burst at the neck, ridden up off the belly, its hem in rags
  { const hemPts = [[1.0, 0.72], [0.86, 0.79, 1], [0.8, 0.735], [0.7, 0.8], [0.6, 0.86, 1], [0.54, 0.79], [0.42, 0.83], [0.32, 0.92, 1], [0.27, 0.84], [0.12, 0.85], [0.0, 0.9], [-0.1, 0.97, 1], [-0.16, 0.89], [-0.36, 0.9], [-0.5, 0.98, 1], [-0.58, 0.92], [-0.8, 0.95], [-1.02, 0.97]].map(([u, v, s]) => { const p = B(u, v); return s ? [...add(p, [0, 2]), 1] : p; });
    const neck = [[262, 287], [288, 300], [304, 322], [313, 352], [317, 378, 1], [324, 350], [330, 326], [332, 306]];
    const S = [...neck, ...front.slice(1, 5).map(p => add(p, [2, 0])), ...hemPts, ...back.slice(1, 6).reverse().map(p => add(p, [-2, 0]))], d = f.part(S, LN({ maxShade: 18 }));
    clip(f, d, () => {
      const wob = (u, v) => 0.006 * Math.sin(u * 5 + v * 17) + 0.004 * Math.sin(u * 13 + v * 6), us = [-1.04, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1.04];
      for (let i = 0; i < 14; i++) { const v = 0.025 + i * 0.074, h = 0.034; const pts = [...us.map(u => B(u, v + wob(u, v))), ...us.slice().reverse().map(u => B(u, v + h + wob(u + 0.2, v)))]; f.flat(pts, i > 9 ? mix(BLU, '#5a6a5e', 0.3) : BLU, { op: 0.88 }); f.line(us.map(u => B(u, v + 0.004 + wob(u, v))), 0.8, '#24344a', { op: 0.5 }); }
      f.flat([B(-1.1, 0), B(-0.5, 0), B(-0.62, 0.3), B(-0.5, 0.6), B(-0.6, 1.1), B(-1.1, 1.1)], '#1f2436', { op: 0.42 }); cel(f, [B(-1.1, 0.12), B(-0.72, 0.2), B(-0.78, 0.5), B(-0.66, 0.8), B(-0.7, 1.1), B(-1.1, 1.1)], '#1c2032', 0.4, 0.8);
      cel(f, [B(0.34, 0.1), B(0.8, 0.16), B(0.94, 0.42), B(0.84, 0.62), B(0.56, 0.6), B(0.5, 0.34)], '#eceede', 0.2, 0); cel(f, [B(0.2, 0.44), B(0.66, 0.46), B(0.8, 0.6), B(0.5, 0.66), B(0.22, 0.6)], '#eceede', 0.16, 0);
      // pulled from the armpit across to the belly; caught under the breast; runs down off the hump
      const F = (p, w, o) => fold(f, p.map(q => B(q[0], q[1])), w, LIN, o);
      F([[-0.42, 0.34], [0.0, 0.42], [0.5, 0.42]], 12); F([[-0.42, 0.44], [0.05, 0.56], [0.62, 0.6]], 13); F([[-0.46, 0.56], [-0.1, 0.68], [0.36, 0.74]], 12); F([[0.98, 0.3], [0.76, 0.38], [0.5, 0.36]], 9); F([[0.99, 0.5], [0.84, 0.56], [0.66, 0.54]], 8);
      F([[-0.86, 0.3], [-0.8, 0.56], [-0.86, 0.86]], 11, { op: 0.8 }); F([[-0.6, 0.66], [-0.5, 0.8], [-0.56, 0.98]], 10, { open: 1 }); F([[0.0, 0.7], [0.06, 0.8], [-0.02, 0.96]], 8, { open: 1 }); F([[0.4, 0.68], [0.46, 0.76], [0.36, 0.9]], 8, { open: 1 }); F([[0.72, 0.64], [0.72, 0.72], [0.66, 0.84]], 7, { open: 1 });
      f.stroke(curve([B(-0.5, 0.1), B(-0.2, 0.2), B(0.1, 0.22)], 4), 3, '#1c2032', { op: 0.55 });
      livid(f, [B(-0.2, 0.74), B(0.2, 0.72), B(0.3, 0.84), B(-0.1, 0.92), B(-0.4, 0.86)], '#54603c', 0.4); livid(f, [B(-0.95, 0.5), B(-0.6, 0.56), B(-0.6, 0.72), B(-0.9, 0.7)], '#4a5636', 0.42);
    });
    // skin in the burst neck, and a rent across the back where a spar caught him
    clip(f, [[262, 287], [288, 300], [304, 322], [313, 352], [317, 378], [324, 350], [330, 326], [332, 306], [300, 286]], () => { cel(f, [[262, 284], [290, 296], [306, 322], [314, 354], [318, 380], [304, 372], [286, 330]], FLESH.dd, 0.55, 0.5); });
    f.stroke(curve([[290, 302], [305, 324], [314, 354], [317, 376]], 4), 2.4, '#d6d5c6', { op: 0.55 }); for (const [a, b] of [[[306, 334], [324, 340]], [[311, 352], [321, 356]]]) { f.line([a, lerp(a, b, 0.5), b].map((p, i) => add(p, [0, i === 1 ? 5 : 0])), 3, INK); f.line([a, lerp(a, b, 0.5), b].map((p, i) => add(p, [0, i === 1 ? 5 : 0])), 1.5, '#a2946c'); }
    const rent = [B(-0.8, 0.64), B(-0.6, 0.62), B(-0.46, 0.665), B(-0.56, 0.72), B(-0.5, 0.77), B(-0.72, 0.75), B(-0.86, 0.7)]; const r = f.part(rent.map(q => [...q, 1]), SK({ fill: '#8f9396', inkW: 1.4, inkHeavy: 2.4, cast: false })); clip(f, r, () => { cel(f, [B(-0.9, 0.6), B(-0.4, 0.6), B(-0.5, 0.66), B(-0.8, 0.68)], '#1d1f30', 0.7, 0); vein(f, B(-0.64, 0.68), 0.4, 26); }); for (const u of [-0.72, -0.6, -0.52]) f.line([B(u, 0.635), B(u + 0.02, 0.7)], 0.9, '#cfcdbd', { op: 0.8 });
  }
  // the rope that holds his slops: it dips under the belly and goes round; knife sheath, knot and tail
  f.bone('pelvis');
  { const rp = curve([[184, 494], [226, 518], [276, 532], [328, 538], [376, 532], [416, 506]], 7), rg = [[190, 400], [416, 400], [414, 480], [408, 506], [396, 524], [372, 546], [200, 560], [193, 520]]; clip(f, rg.map(p => [...p, 1]), () => { f.line(rp, 15, INK); f.line(rp, 11.5, '#83734f'); for (let i = 0; i < rp.length - 1; i++) { const m = rp[i], d = norm(sub(rp[i + 1], rp[i])), n = [-d[1], d[0]]; f.line([add(add(m, mul(n, -5.4)), mul(d, -4)), add(add(m, mul(n, 5.4)), mul(d, 3))], 1.6, '#352b1b', { op: 0.9 }); f.line([add(add(m, mul(n, -4.6)), mul(d, -0.5)), add(add(m, mul(n, 0.6)), mul(d, 2.4))], 1.6, '#c4b27e', { op: 0.75 }); f.line([add(m, mul(n, 3.8)), add(add(m, mul(n, 4)), mul(d, 5))], 2.2, '#2a2216', { op: 0.35 }); } });
    // the knife: a horn handle standing out of a wet leather sheath, hung from the rope by its loop
    const s = frame([252, 526], 0.2, 1); f.part(s([[-9, 6], [9, 6], [8, 40], [2, 62], [-5, 58], [-9, 36]]), { fill: '#4c3524', shadow: '#1c120c', light: '#8a6a4a', shade: 0.4, maxShade: 6, inkW: 1.4, inkHeavy: 2.6, tex: 'mottle54', texOp: 0.4 }); f.line(s([[6, 9], [5, 38], [0, 56]]), 1, '#b49a6c', { op: 0.7, dash: '3 2.4' }); f.part(s([[-7, -18], [-3, -23], [5, -22], [7, -14], [5, 7], [-5, 7]]), { fill: '#8c8468', shadow: '#3a3426', light: '#cfc6a4', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, tex: 'wood54', texOp: 0.4 }); f.flat(s([[-7, 3], [7, 3], [7.6, 9], [-7.6, 9]]), '#5c5a50', { stroke: INK, sw: 1.2 }); f.line(s([[-10, -2], [-11, 8], [-9, 14]]), 3, '#3a281a');
    const kt = [222, 516]; f.part([add(kt, [-10, -4]), add(kt, [-2, -11]), add(kt, [9, -7]), add(kt, [11, 3]), add(kt, [4, 11]), add(kt, [-8, 8])], { fill: '#83734f', shadow: '#2d2416', light: '#c4b27e', shade: 0.42, inkW: 1.5, inkHeavy: 2.6, hatch: false }); crease(f, [add(kt, [-8, 5]), add(kt, [0, -2]), add(kt, [9, -4])], 2.4); crease(f, [add(kt, [-5, -7]), add(kt, [2, 2]), add(kt, [5, 9])], 2);
    for (const [dx, l] of [[-3, 52], [6, 38]]) { const t = curve([add(kt, [dx, 8]), add(kt, [dx - 2, 8 + l * 0.5]), add(kt, [dx + 1, 8 + l])], 6); f.line(t, 7.6, INK); f.line(t, 4.8, '#83734f'); for (let i = 0; i < t.length; i++) f.line([add(t[i], [-2.6, -2]), add(t[i], [2.6, 2])], 1.2, '#352b1b', { op: 0.9 }); const e = t[t.length - 1]; for (const g of [-4, -1.4, 1.2, 3.8]) f.stroke([add(e, [g * 0.4, -1]), add(e, [g * 0.8, 6]), add(e, [g * 1.3, 11 + (g > 0 ? 3 : 0)])], 2, '#8f7f58'); drop(f, add(e, [0, 20]), 0.9); }
    mussel(f, [342, 545], 0.3, 0.8); mussel(f, [350, 549], 0.9, 0.65); }
  f.bone('torso');
  barnacles(f, [[232, 304, 8.5], [246, 297, 6.5], [219, 314, 8], [209, 328, 7], [238, 314, 6], [224, 326, 7], [212, 341, 5.6], [201, 344, 5.4], [229, 338, 4.8], [251, 306, 4.8], [198, 360, 4.4], [208, 354, 4]]);

  // ---- the head, hung forward: water-swollen, one bag of flesh from ear to breastbone
  f.bone('head');
  const HC = [356, 282], hA = 0.4, H = 101, hF = frame(HC, hA, H), h = p => hF([p])[0];
  { const d = f.part([[276, 306], [280, 288], [293, 270], [312, 254], [330, 250], [352, 300], [350, 332], [330, 346], [300, 338]], SK({ fill: mix(FLESH.c, FLESH.d, 0.3) })); // the neck
    clip(f, d, () => { cel(f, hF([[-0.42, -0.2], [-0.62, -0.02], [-0.6, 0.2], [-0.44, 0.44], [-0.2, 0.6], [0, 0.4]]), '#3d4058', 0.42, 0.5); cel(f, [[284, 336], [306, 308], [330, 298], [360, 330], [330, 352]], FLESH.dd, 0.6, 0.6); crease(f, [[284, 276], [296, 290], [314, 298]], 2.6, 0.6); crease(f, [[278, 290], [292, 304], [310, 312]], 2.4, 0.5); f.stroke([[290, 270], [302, 280], [316, 286]], 4, FLESH.l, { op: 0.4 }); }); }
  const face = [[-0.12, -0.53], [0.1, -0.53], [0.26, -0.44], [0.345, -0.29], [0.37, -0.17], [0.345, -0.08], [0.365, 0.0], [0.43, 0.085], [0.455, 0.14], [0.435, 0.18], [0.375, 0.195], [0.38, 0.225], [0.425, 0.255], [0.44, 0.285], [0.405, 0.312], [0.36, 0.325], [0.352, 0.37], [0.392, 0.4], [0.43, 0.415], [0.432, 0.45], [0.385, 0.475], [0.385, 0.52], [0.35, 0.575], [0.25, 0.615], [0.1, 0.65], [-0.08, 0.63], [-0.24, 0.5], [-0.35, 0.3], [-0.43, 0.04], [-0.43, -0.2], [-0.34, -0.42]];
  const dF = f.part(hF(face), SK({ maxShade: 14, shade: 0.24, inkHeavy: 3.2 }));
  clip(f, dF, () => {
    cel(f, hF([[-0.5, -0.3], [-0.24, -0.2], [-0.2, 0.05], [-0.12, 0.26], [0.02, 0.42], [0.2, 0.5], [0.4, 0.53], [0.4, 0.7], [-0.5, 0.7]]), FLESH.d, 0.5, 0.6);      // the side of the skull and the hanging jaw, turned from the light
    cel(f, hF([[0.1, -0.2], [0.24, -0.22], [0.36, -0.16], [0.36, -0.06], [0.33, 0.02], [0.24, 0.05], [0.1, 0.02], [0.03, -0.08]]), '#5a5878', 0.62, 0.4);                // the socket, bruised
    cel(f, hF([[-0.02, 0.1], [0.12, 0.09], [0.24, 0.16], [0.26, 0.26], [0.18, 0.36], [0.04, 0.34], [-0.06, 0.22]]), '#e3e6d6', 0.42, 0); cel(f, hF([[0.02, 0.13], [0.13, 0.125], [0.2, 0.2], [0.12, 0.24], [0.04, 0.2]]), '#f3f4e6', 0.4, 0); // the cheek, blown up like a bladder
    cel(f, hF([[0.02, -0.48], [0.2, -0.42], [0.31, -0.28], [0.28, -0.22], [0.12, -0.27], [-0.02, -0.34]]), '#e3e6d6', 0.4, 0);
    f.stroke(hF([[0.3, 0.17], [0.235, 0.22], [0.19, 0.3], [0.185, 0.37]]), 4, '#3b3b52', { op: 0.75 }); f.stroke(hF([[0.17, 0.4], [0.2, 0.47], [0.3, 0.5]]), 3.2, '#3b3b52', { op: 0.6 }); crease(f, hF([[-0.02, 0.5], [0.12, 0.555], [0.3, 0.54]]), 2.8, 0.6); crease(f, hF([[-0.16, 0.42], [-0.02, 0.56], [0.12, 0.6]]), 2.2, 0.45);
    livid(f, hF([[-0.2, 0.2], [-0.02, 0.36], [0.1, 0.46], [-0.06, 0.52], [-0.24, 0.38]]), '#6a5a86', 0.4);
    vein(f, h([-0.1, -0.12]), 0.9, 30); vein(f, h([-0.12, 0.08]), 0.2, 26); vein(f, h([0.02, -0.36]), 0.6, 24);
  });
  // nose: broad, softened, a run of water under it
  f.stroke(hF([[0.345, -0.08], [0.35, 0.02], [0.33, 0.1], [0.325, 0.14]]), 2.4, '#3b3b52', { op: 0.6 }); f.stroke(hF([[0.32, 0.12], [0.3, 0.155], [0.325, 0.185], [0.375, 0.19]]), 2.6, INK, { op: 0.85 }); f.flat(hF([[0.355, 0.168], [0.385, 0.158], [0.41, 0.17], [0.39, 0.186]]), '#17151f'); f.stroke(hF([[0.4, 0.07], [0.43, 0.12], [0.425, 0.15]]), 3.4, '#f1f2e4', { op: 0.75 });
  // the eye: the lids puffed nearly shut over a white like a cooked fish's; the flesh under it full of water
  f.flat(hF([[0.08, -0.06], [0.15, -0.095], [0.24, -0.09], [0.3, -0.05], [0.22, -0.03], [0.14, -0.034]]), '#c3cbc6'); f.flat(hF(ell([0.215, -0.056], 0.026, 0.026, 0, 10)), '#8f9d9f');
  f.part(hF([[0.04, -0.07], [0.09, -0.16], [0.2, -0.19], [0.315, -0.14], [0.315, -0.05], [0.25, -0.068], [0.16, -0.072], [0.08, -0.052]]), SK({ fill: '#a2a4a4', inkW: 0, inkHeavy: 0, cast: false, shade: 0.4, maxShade: 5 }));
  f.stroke(hF([[0.05, -0.05], [0.14, -0.072], [0.24, -0.068], [0.315, -0.04]]), 3.2, INK); f.stroke(hF([[0.07, -0.13], [0.17, -0.155], [0.29, -0.115]]), 1.8, '#3b3b52', { op: 0.7 });
  f.stroke(hF([[0.1, -0.026], [0.18, -0.014], [0.28, -0.03]]), 1.6, INK, { op: 0.7 }); cel(f, hF([[0.1, -0.01], [0.2, 0.0], [0.29, -0.02], [0.26, 0.04], [0.16, 0.05]]), '#d5d8cd', 0.45, 0); f.stroke(hF([[0.07, 0.02], [0.15, 0.065], [0.27, 0.05]]), 2, '#3b3b52', { op: 0.6 });
  f.stroke(hF([[-0.01, -0.19], [0.12, -0.235], [0.24, -0.215], [0.36, -0.15]]), 7, '#24261d'); f.stroke(hF([[0.05, -0.225], [0.16, -0.24], [0.27, -0.215]]), 1.6, '#8d927c', { op: 0.5 });
  // the mouth hangs open in his beard: a grey lip, the stumps of the lower teeth, the dark
  f.flat(hF([[0.19, 0.335], [0.27, 0.3], [0.36, 0.3], [0.41, 0.312], [0.366, 0.33], [0.356, 0.37], [0.4, 0.405], [0.33, 0.42], [0.24, 0.4]]), '#121018', { stroke: INK, sw: 1.4 });
  for (const [x, w] of [[0.272, 0.024], [0.305, 0.028], [0.341, 0.024]]) f.flat(hF([[x - w / 2, 0.405 - (x - 0.27) * 0.06], [x - w * 0.42, 0.376], [x + w * 0.42, 0.374], [x + w / 2, 0.405 - (x - 0.27) * 0.06]]), '#a39d7c', { stroke: INK, sw: 0.7 });
  f.part(hF([[0.22, 0.395], [0.31, 0.402], [0.395, 0.396], [0.428, 0.418], [0.42, 0.447], [0.34, 0.45], [0.25, 0.43]]), SK({ fill: '#8a90a0', inkW: 1, inkHeavy: 1.6, cast: false, shade: 0.4, maxShade: 4, hatch: false }));
  // the beard: soaked to points, longest under the chin; the moustache draws down over the lip
  { const bd = hF([[-0.2, 0.2], [-0.13, 0.25], [-0.03, 0.36], [0.1, 0.4], [0.2, 0.415], [0.26, 0.45], [0.35, 0.462], [0.425, 0.452], [0.425, 0.53], [0.45, 0.62, 1], [0.375, 0.6], [0.37, 0.72, 1], [0.29, 0.64], [0.25, 0.77, 1], [0.18, 0.66], [0.12, 0.76, 1], [0.06, 0.65], [-0.02, 0.7, 1], [-0.08, 0.59], [-0.18, 0.6, 1], [-0.2, 0.47], [-0.27, 0.34]]), d = f.part(bd, { fill: '#30332a', shadow: '#0f110d', light: '#767b68', shade: 0.42, maxShade: 9, inkW: 1.2, inkHeavy: 2.4, k: 0.8 });
    clip(f, d, () => { for (const l of [[[-0.12, 0.28], [-0.1, 0.44], [-0.06, 0.6]], [[-0.02, 0.38], [0.0, 0.5], [0.02, 0.64]], [[0.1, 0.42], [0.12, 0.54], [0.12, 0.7]], [[0.2, 0.44], [0.22, 0.56], [0.24, 0.7]], [[0.3, 0.47], [0.32, 0.56], [0.36, 0.68]], [[0.38, 0.47], [0.4, 0.54], [0.43, 0.6]]]) { f.stroke(curve(hF(l), 4), 4, '#0b0d0a', { op: 0.7 }); f.stroke(curve(hF(l.map(p => [p[0] + 0.035, p[1] - 0.01])), 4), 1.8, '#959a84', { op: 0.55 }); } }); }
  f.part(hF([[0.3, 0.2], [0.39, 0.205], [0.435, 0.24], [0.44, 0.31, 1], [0.39, 0.29], [0.33, 0.29], [0.26, 0.32], [0.21, 0.42, 1], [0.19, 0.32], [0.23, 0.245]]), { fill: '#30332a', shadow: '#0f110d', light: '#767b68', shade: 0.42, maxShade: 5, inkW: 1.1, inkHeavy: 1.9, cast: false, k: 0.8 });
  f.stroke(hF([[0.36, 0.22], [0.28, 0.255], [0.22, 0.34]]), 1.7, '#959a84', { op: 0.55 }); f.stroke(hF([[0.38, 0.225], [0.41, 0.25], [0.425, 0.285]]), 1.5, '#959a84', { op: 0.5 });
  // the ear, with an iron ring through it
  { const e = f.part(hF([[-0.15, -0.09], [-0.2, -0.12], [-0.26, -0.08], [-0.275, 0.02], [-0.24, 0.12], [-0.19, 0.17], [-0.145, 0.13], [-0.14, 0.03]]), SK({ fill: '#a09fa4', inkW: 1.3, inkHeavy: 2.2, cast: false, shade: 0.42 })); clip(f, e, () => { f.stroke(hF([[-0.17, -0.05], [-0.225, -0.05], [-0.23, 0.04], [-0.18, 0.09]]), 3.4, '#2f2e44', { op: 0.75 }); }); const r = h([-0.2, 0.175]); f.line(ell(add(r, [0, 5]), 4.4, 6, 0, 12).concat([add(r, [4.4, 5])]), 3.4, INK); f.line(ell(add(r, [0, 5]), 4.4, 6, 0, 12).concat([add(r, [4.4, 5])]), 1.6, '#8c8a7c'); }
  // his own hair in lank locks, the knitted cap he drowned in dragged back by its water, and kelp that has rooted in both
  weed(f, h([-0.34, -0.06]), 118, 21, -7, { float: 1, twist: 0.55 });
  lock(f, hF([[-0.3, -0.04], [-0.34, 0.16], [-0.27, 0.34], [-0.13, 0.5]]), 11, '#2b2d25'); lock(f, hF([[-0.24, -0.1], [-0.31, 0.06], [-0.29, 0.22], [-0.19, 0.38]]), 8, '#2b2d25'); lock(f, hF([[-0.1, -0.2], [-0.075, -0.06], [-0.09, 0.08], [-0.05, 0.22]]), 8, '#2b2d25');
  { const KN = (o = {}) => Object.assign({ fill: '#5f5040', shadow: '#231b18', light: '#9b876a', shade: 0.36, maxShade: 13, inkW: 1.4, inkHeavy: 3.2 }, o);
    const cap = hF([[-0.4, -0.02], [-0.49, -0.06], [-0.6, -0.2], [-0.61, -0.36], [-0.5, -0.49], [-0.35, -0.55], [-0.2, -0.65], [0.0, -0.69], [0.18, -0.63], [0.31, -0.5], [0.38, -0.34], [0.2, -0.32], [0.0, -0.3], [-0.2, -0.18]]), d = f.part(cap, KN());
    clip(f, d, () => { // knitted rows that go round the head, and the sag where the wet crown has slipped back
      for (let i = 0; i < 11; i++) { const t = i / 10, a = [0.36 - t * 0.78, -0.36 + t * 0.34], b = [0.14 - t * 0.5, -0.7 + t * 0.22]; f.line(curve(hF([a, lerp(a, b, 0.5).map((v, k) => v + (k ? -0.03 : 0.05)), b]), 4), 1.3, '#1d1714', { op: 0.5 }); f.line(curve(hF([a, lerp(a, b, 0.5).map((v, k) => v + (k ? -0.03 : 0.05)), b]), 4).map(q => add(q, [1.8, -0.6])), 1, '#b39d7c', { op: 0.32 }); }
      fold(f, hF([[-0.16, -0.62], [-0.3, -0.42], [-0.36, -0.14]]), 11, '#5f5040', { op: 1 }); fold(f, hF([[-0.34, -0.54], [-0.46, -0.36], [-0.44, -0.12]]), 10, '#5f5040'); fold(f, hF([[0.16, -0.62], [0.02, -0.48], [-0.06, -0.34]]), 8, '#5f5040', { op: 0.7 });
      livid(f, hF([[-0.6, -0.2], [-0.4, -0.3], [-0.3, -0.1], [-0.42, 0.02]]), '#33402a', 0.5); });
    const br = [[0.395, -0.25], [0.24, -0.265], [0.04, -0.245], [-0.14, -0.145], [-0.3, 0.02], [-0.37, 0.1]], bt = [[-0.45, 0.04], [-0.4, -0.08], [-0.24, -0.24], [-0.04, -0.36], [0.18, -0.385], [0.37, -0.355], [0.415, -0.3]];
    const b = f.part(hF([...br, ...bt]), KN({ fill: '#6b5b48', maxShade: 7 })); clip(f, b, () => { const c = k => [[0.41, -0.35], [0.2, -0.38], [-0.02, -0.35], [-0.22, -0.23], [-0.43, 0.0]].map((p, i) => lerp(p, [[0.4, -0.25], [0.24, -0.265], [0.04, -0.245], [-0.14, -0.145], [-0.36, 0.08]][i], k)); // knitted rows running round the turned edge, dropped stitches, the lower edge felted and frayed
      for (const k of [0.22, 0.46, 0.7]) { f.line(curve(hF(c(k)), 5), 1.7, '#1d1714', { op: 0.65, dash: '4.5 1.6' }); f.line(curve(hF(c(k + 0.09)), 5), 1.2, '#b8a382', { op: 0.42, dash: '3.6 2.5' }); }
      f.stroke(curve(hF(c(0.1)), 5), 3, '#14100e', { op: 0.6 }); f.flat(hF([[0.02, -0.33], [0.09, -0.345], [0.11, -0.3], [0.05, -0.28]]), '#120e0c', { op: 0.85 }); f.flat(hF([[-0.24, -0.16], [-0.18, -0.19], [-0.15, -0.14], [-0.21, -0.12]]), '#120e0c', { op: 0.8 }); }); }
  barnacles(f, [[...h([-0.5, -0.38]), 6], [...h([-0.42, -0.45]), 5], [...h([-0.55, -0.27]), 4.4], [...h([-0.43, -0.34]), 3.8]]);
  for (const [x, y] of [[0.3, -0.255], [0.12, -0.25], [-0.06, -0.19], [-0.24, -0.04]]) { const p = h([x, y]); f.line([p, add(p, [1.5, 5]), add(p, [-0.5, 10])], 1.3, '#8a765a'); }   // thrums hanging from it
  { const a = h([0.33, -0.27]); lock(f, [a, add(a, [6, 10]), add(a, [9, 26]), add(a, [7, 46])], 6, '#2b2d25'); const e = weed(f, h([0.37, -0.36]), 104, 17, 8, { float: 1, twist: 0.42 }); drop(f, add(e, [0, 9]), 1.2); }
  { const l = h([0.43, 0.45]); weep(f, [add(l, [-4, -4]), add(l, [-3, 14]), add(l, [-5, 34])], 3.4, { end: 1.1 }); }

  // the shirt's neckband, over the root of the neck
  f.bone('torso');
  { const a = [[262, 292], [270, 312], [290, 332], [314, 344]], ws = [9, 13, 14, 9], d = f.part(band(curve(a, 5), curve(a, 5).map((_, i, q) => { const t = i / (q.length - 1) * 3, k = Math.min(2, Math.floor(t)); return ws[k] + (ws[k + 1] - ws[k]) * (t - k); })), LN({ fill: '#b4b2a1', maxShade: 5, inkHeavy: 2.6 }));
    clip(f, d, () => { for (const [x, y] of [[266, 306], [276, 320], [292, 332], [304, 339]]) crease(f, [[x + 5, y - 8], [x, y], [x - 3, y + 8]], 2.4, 0.6); }); f.line(curve([[264, 300], [273, 318], [291, 335], [312, 346]], 4), 1, '#40465a', { op: 0.8, dash: '3 2.6' });
    barnacles(f, [[262, 296, 5.6], [271, 305, 4.4]]); }

  // ---- the boat hook: a waterlogged ash pole, a rusted socket nailed on by two straps, a spike to push off, a hook to haul
  f.bone('boat_hook');
  { const n = 18, a = [], b = []; for (let i = 0; i <= n; i++) { const t = i / n, w = 7.6 - 0.8 * t + 0.6 * Math.sin(i * 1.7); a.push(lp(pole0, pole1, t, w)); b.push(lp(pole0, pole1, t, -w + 0.5 * Math.sin(i * 2.3))); } const d = f.part([...a, ...b.reverse()], { fill: '#5d4c36', shadow: '#1e1711', light: '#9c8763', shade: 0.42, maxShade: 6, inkHeavy: 3, grime: false });
    clip(f, d, () => { for (let i = 0; i < 26; i++) { const t = f.r(), u = (f.r() - 0.5) * 12, l = 0.03 + f.r() * 0.09; f.line([lp(pole0, pole1, t, u), lp(pole0, pole1, t + l * 0.5, u + 0.8), lp(pole0, pole1, t + l, u)], 1, i % 3 ? '#2a2018' : '#a89270', { op: 0.6 }); } for (const t of [0.17, 0.47, 0.66]) { f.flat(ell(lp(pole0, pole1, t, -1), 5, 2.2, pA, 9), '#2a1f15', { op: 0.7 }); } cel(f, [lp(pole0, pole1, -0.02, 9), lp(pole0, pole1, 0.1, 9), lp(pole0, pole1, 0.12, -9), lp(pole0, pole1, -0.02, -9)], '#3c4a34', 0.6, 0); });
    f.flat(ell(pole0, 3.6, 7, pA, 10), '#8b7650', { stroke: INK, sw: 1.4 }); f.line([add(pole0, [-1, -4]), add(pole0, [0, 4])], 1, '#3a2c1c', { op: 0.7 });
    for (const [t0, k] of [[0.5, 6], [0.555, 3]]) for (let i = 0; i < k; i++) { const t = t0 + i * 0.0078; f.line([lp(pole0, pole1, t - 0.004, 8.4), lp(pole0, pole1, t + 0.004, -8.4)], 3.6, INK, { straight: true }); f.line([lp(pole0, pole1, t - 0.004, 7.6), lp(pole0, pole1, t + 0.004, -7.6)], 2, '#9c8a5e', { straight: true }); }   // whipping, half gone
    barnacles(f, [[...lp(pole0, pole1, 0.06, -4), 5], [...lp(pole0, pole1, 0.085, -6), 4], [...lp(pole0, pole1, 0.045, -7), 3.4]]);
    const IR = (o = {}) => Object.assign({ fill: '#66503f', shadow: '#241812', light: '#a98a6c', shade: 0.4, maxShade: 7, tex: 'mottle54', texOp: 0.5, inkW: 1.4, inkHeavy: 2.8 }, o);
    f.part(HO([[-74, -3.4], [-34, -4], [-34, 4], [-74, 3.4], [-79, 0]]), IR({ inkHeavy: 2 })); for (const x of [-68, -52]) f.rivet(HO([[x, 0]])[0], 2.2, '#8a735c');
    // the hook: forged out of the socket, thick at the root, round and back to a point
    f.part(HO([[-26, 6], [-6, 7], [14, 13], [30, 26], [35, 44], [27, 62], [10, 71], [-8, 68], [-20, 59, 1], [-7, 60], [8, 60], [19, 52], [22, 41], [15, 28], [0, 20], [-24, 18]]), IR()); f.stroke(HO([[-4, 11], [18, 20], [30, 38], [25, 56]]), 3, '#c9ac8c', { op: 0.6 }); for (const [x, y, r] of [[8, 20, 5], [26, 34, 4], [20, 58, 5], [2, 65, 3]]) f.flat(ell(HO([[x, y]])[0], r * 1.3, r, 0.5, 8), '#a4562a', { op: 0.55 });
    // the spike, square in section: a lit face and a dark one, its point bent from use
    f.part(HO([[-2, -8], [22, -7], [56, -3.4], [74, 1, 1], [55, 4.6], [22, 7], [-2, 8]]), IR({ fill: '#6f5a48', maxShade: 0.4, k: 0.6 })); f.flat(HO([[0, 0.6], [30, 1], [72, 1.2], [55, 4], [22, 6.2], [0, 7]]), '#2c1d15', { op: 0.6 }); f.line(HO([[2, 0], [72, 0.8]]), 1.2, '#d0b392', { op: 0.6 });
    const dS = f.part(HO([[-42, -10.5], [2, -10], [7, 0], [2, 10], [-42, 10.5], [-45, 0]]), IR({ fill: '#5e4a3b' })); clip(f, dS, () => { f.stroke(HO([[-42, -5], [-18, -5.4], [2, -5]]), 3.2, '#c7a988', { op: 0.55 }); f.flat(HO([[-34, -9], [-16, -11], [-10, -2], [-20, 5], [-34, 2]]), '#a4562a', { op: 0.5 }); f.flat(HO([[-10, 2], [2, 0], [4, 10], [-12, 11]]), '#3f6a5a', { op: 0.55 }); }); f.line(HO([[-39, -10], [-37, 0], [-39, 10]]), 2.2, INK, { op: 0.8 }); f.rivet(HO([[-26, 1]])[0], 2.8, '#8a735c');
    // what it caught: a corner of herring net and its cork, hanging plumb
    const c0 = HO([[14, 64]])[0], N = (i, j) => { const w = 3 + Math.min(1, j / 2.5) * 7.2; return [c0[0] + (i - 1.5 + (j % 2) * 0.5) * w + 2.4 * Math.sin(j * 0.9 + i * 0.7) - 1, c0[1] + 2 + j * 9.4 + Math.abs(i - 1.6) * -1.6 + 1.6 * Math.sin(i * 2 + j)]; }, gone = new Set(['0,5,0', '3,4,1', '3,5,0', '3,5,1', '0,6,1', '3,6,0', '2,6,1', '0,6,0', '3,6,1']);
    for (let i = 0; i < 4; i++) f.line([add(c0, [(i - 1.5) * 1.6, -7]), add(c0, [(i - 1.5) * 2, -1]), N(i, 0)], 2.2, '#2c281a');
    for (const [w, c, o] of [[2.6, '#211d14', 0.95], [1.1, '#8f8660', 0.9]]) for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const k = j % 2 ? [i, i + 1] : [i - 1, i]; k.forEach((q, z) => { if (q < 0 || q > 3 || gone.has(`${i},${j},${z}`)) return; const a = N(i, j), b = N(q, j + 1); f.line([a, add(lerp(a, b, 0.5), [z ? -0.8 : 0.8, 1]), b], w, c, { op: o }); }); }
    const cl = add(N(1, 6), [2, 3]); f.line([N(1, 6), cl], 2.4, '#2c281a'); const ck = f.part([add(cl, [-11, 0]), add(cl, [-6, -4]), add(cl, [7, -4]), add(cl, [11, 1]), add(cl, [10, 16]), add(cl, [4, 20]), add(cl, [-7, 20]), add(cl, [-11, 14])], { fill: '#8f7450', shadow: '#33261a', light: '#cbb086', shade: 0.4, maxShade: 6, inkW: 1.4, inkHeavy: 2.4 }); clip(f, ck, () => { for (const [x, y] of [[-5, 4], [2, 9], [6, 3], [-3, 14], [7, 14]]) f.stroke([add(cl, [x - 2, y]), add(cl, [x + 3, y + 1.4])], 2, '#3a2a1a', { op: 0.75 }); }); f.line([add(cl, [-11, 7]), add(cl, [0, 9]), add(cl, [11, 7])], 2.4, '#4b452f');
    weed(f, add(c0, [-7, -3]), 40, 11, -5); drop(f, add(cl, [1, 30]), 1.1); }

  // ---- the far fist: its palm is under the pole, the fingers lie over it
  f.bone('hand_f'); { const T = PT(gF), look = SK({ fill: mix(FLESH.c, FLESH.d, 0.12) }); gripOver(f, T, 23, wF, look); const r = T([[23 * 0.2, 23 * 0.1]])[0]; f.line([add(r, [-4.6, -1.6]), add(r, [0.4, 1]), add(r, [4.6, 1.4])], 3.4, INK); f.line([add(r, [-4.4, -1.6]), add(r, [0.4, 1]), add(r, [4.4, 1.4])], 1.7, '#a88a4c'); }

  // ---- the near arm: the shoulder's round under the torn sleeve, a slack upper arm, the forearm with the slot through it
  const wN = add(gN, [-13, -27]), eN = bis(SN, EN, gN);
  { const p = chain([SN, EN, wN], [62, 50, 29], { bp: [[0, 0.5, 0.12, 0.25], [1, 0.3, 0.1, 0.2]], bq: [[0, 0.55, 0.06, 0.25], [1, 0.28, 0.24, 0.24]] });
    split(f, () => { const d = f.part(p, SK({ maxShade: 11 })); clip(f, d, () => {
      cel(f, [lp(SN, EN, 0.3, 40), lp(SN, EN, 0.4, 10), lp(SN, EN, 0.9, 8), lp(EN, wN, 0.12, 2), lp(EN, wN, 0.6, 5), lp(EN, wN, 1.1, 4), lp(EN, wN, 1.1, 40), add(EN, [-40, 10])], FLESH.d, 0.5, 0.55);
      blush(f, [lp(EN, wN, 0.1, -10), lp(EN, wN, 0.4, -17), lp(EN, wN, 0.8, -11), lp(EN, wN, 0.7, -3), lp(EN, wN, 0.3, -5)], '#eff1e3', 0.6, 3.4);
      crease(f, [add(EN, [24, -12]), add(EN, [10, -4]), add(EN, [2, 2])], 3, 0.75); f.stroke([add(EN, [-16, -12]), add(EN, [-15, 2]), add(EN, [-6, 12])], 2.6, '#33324a', { op: 0.6 }); blush(f, ell(add(EN, [-13, 0]), 7, 9, 0.4, 9), FLESH.l, 0.5, 2.4);
      vein(f, lp(EN, wN, 0.15, -8), 1.0, 40); livid(f, [lp(EN, wN, 0.3, 6), lp(EN, wN, 0.6, 12), lp(EN, wN, 0.9, 8), lp(EN, wN, 0.8, 20), lp(EN, wN, 0.3, 20)], '#6a5a86', 0.34); peel(f, lp(EN, wN, 0.86, -4), 0.9, 0.9); }); }, [['upperarm_n', side(EN, mul(eN, -1), 27)], ['forearm_n', side(EN, eN, 27)]]);
    f.bone('forearm_n'); D.unmade(f, lp(EN, wN, 0.44, 1), 5, 14, Math.atan2(wN[1] - EN[1], wN[0] - EN[0]) - Math.PI / 2);
    // the sleeve over it, torn off above the elbow, its stripes going round the arm
    f.bone('upperarm_n'); const A = barrel([[212, 312], [196, 344], [176, 384], [160, 420]], [[262, 330], [262, 362], [246, 394], [222, 440]], () => 9), hem = [[1, 0.8], [0.8, 0.93, 1], [0.66, 0.82], [0.4, 0.84], [0.24, 1.0, 1], [0.1, 0.84], [-0.14, 0.85], [-0.32, 0.97, 1], [-0.5, 0.85], [-0.74, 1.0, 1], [-0.86, 0.84], [-1, 0.8]].map(([u, v, s]) => s ? [...A(u, v), 1] : A(u, v));
    const S = [[236, 306], [254, 312], [264, 334], [264, 362], [248, 394], ...hem, [174, 384], [194, 344], [208, 318], [220, 308]], d = f.part(S, LN({ maxShade: 13 }));
    clip(f, d, () => { const us = [-1.1, -0.7, -0.35, 0, 0.35, 0.7, 1.1]; for (let i = 0; i < 9; i++) { const v = -0.06 + i * 0.137; f.flat([...us.map(u => A(u, v + 0.012 * Math.sin(u * 5 + i))), ...us.slice().reverse().map(u => A(u, v + 0.066 + 0.012 * Math.sin(u * 4 + i)))], BLU, { op: 0.88 }); }
      cel(f, [A(-1.2, -0.1), A(-0.5, 0.0), A(-0.42, 0.5), A(-0.3, 1.2), A(-1.2, 1.2)], '#1c2032', 0.5, 0.8); cel(f, [A(0.1, 0.02), A(0.7, 0.08), A(0.74, 0.4), A(0.3, 0.44), A(0.06, 0.2)], '#eceede', 0.24, 0);
      const F = (q, w, o) => fold(f, q.map(z => A(z[0], z[1])), w, LIN, o); F([[0.95, 0.4], [0.4, 0.5], [-0.3, 0.42]], 9); F([[0.98, 0.56], [0.5, 0.7], [-0.1, 0.7]], 9); F([[-0.9, 0.5], [-0.3, 0.64], [0.1, 0.84]], 8); F([[0.3, 0.66], [0.34, 0.8], [0.24, 0.98]], 7, { open: 1 }); F([[0.8, -0.02], [0.92, 0.18], [0.94, 0.36]], 6); });
    crease(f, [[258, 318], [267, 340], [265, 366]], 2.6, 0.55); // the armhole
    barnacles(f, [[221, 317, 8.6], [234, 314, 7.4], [210, 329, 8.2], [225, 329, 7.4], [203, 344, 7], [214, 342, 6.4], [241, 325, 5.6], [198, 358, 5.4], [230, 341, 5], [207, 355, 5], [221, 351, 4.4], [195, 371, 4.2], [243, 314, 4.6]]); }
  f.bone('hand_n'); gripBack(f, PT(gN), 27, wN, SK()); peel(f, add(gN, [6, 2]), 0.4, 0.9); peel(f, add(gN, [-12, -14]), 1.0, 0.7);
  { const q = PT(gN)([[-8, 20]])[0]; drop(f, add(q, [2, 14]), 1.2); drop(f, add(q, [16, 6]), 0.9); }
  return f;
}
module.exports = { thrall, heroes: [{ key: 'thrall', w: 600, h: 820, flip: true, build: thrall }] };
