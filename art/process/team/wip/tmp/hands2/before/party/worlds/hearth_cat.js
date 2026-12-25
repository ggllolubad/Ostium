// World V, the Hearth Cat, redrawn (2026-12-23). "It slept on the warm anvil every night. Every night is warm now." A foundry mouser,
// soot-tabby, all bone and temper: back humped to a hoop, up on its toes, sidling at the company with its ears pinned and its lips off
// its teeth. Under the coat it is a cat: shoulder blade standing at the withers, elbow close under the ribs, stifle forward, hock high.
// The storm has stood every hair on end, so the coat is a halo of stiff tufts that stands straight out of the form: long at the outline
// where it is seen side on, short in the middle where it points at us. The fire has taken it off the flank, down to split black skin.
// Built facing right, the head turned a little to us. Bones as before.
'use strict';
const G = require('./kit_forge2');
const { E, INK, F2, F3, P, HOT, pal, clip, split, side } = G;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const GY = 788;

function hearthCat() {
  const f = new Fig(G.foeBase(530, { shadowTint: '#16131a', mud: '#1a1412', grimeY: 99999 }));
  const S1 = [248, 640], S2 = [334, 590], NK = [414, 616], HD = [444, 634], JW = [470, 650], T1 = [214, 604], T2 = [170, 506];
  const FN = [404, 640], FE = [390, 696], FW = [404, 748], GN = [430, 634], GE = [424, 692], GW = [440, 744], HN = [242, 630], HK = [276, 688], HH = [234, 736], KN = [224, 624], KK = [250, 680], KH = [204, 728];
  f.joint('spine_1', S1).joint('spine_2', S2, 'spine_1').joint('neck', NK, 'spine_2').joint('head', HD, 'neck').joint('jaw', JW, 'head').joint('tail_1', T1, 'spine_1').joint('tail_2', T2, 'tail_1');
  f.joint('leg_fn_1', FN, 'spine_2').joint('leg_fn_2', FE, 'leg_fn_1').joint('leg_fn_3', FW, 'leg_fn_2').joint('leg_ff_1', GN, 'spine_2').joint('leg_ff_2', GE, 'leg_ff_1').joint('leg_ff_3', GW, 'leg_ff_2');
  f.joint('leg_hn_1', HN, 'spine_1').joint('leg_hn_2', HK, 'leg_hn_1').joint('leg_hn_3', HH, 'leg_hn_2').joint('leg_hf_1', KN, 'spine_1').joint('leg_hf_2', KK, 'leg_hf_1').joint('leg_hf_3', KH, 'leg_hf_2');
  const mk = (c, d, dd, l) => ({ c, d, dd, l }), GREY = mk('#6d6762', '#3b3739', '#1b191c', '#b2a99c'), MID = mk('#57514f', '#302c2f', '#171518', '#8f877d'), DARK = mk('#393436', '#211e21', '#0f0e11', '#6a6461'), PALE = mk('#8f877a', '#544e4c', '#2a2628', '#d6ccb8'), FAR = mk('#3d3839', '#242124', '#121013', '#5e5856'), FARD = mk('#2b2729', '#1a181a', '#0c0b0d', '#46413f');
  const skin = pal('#3a302e', { d: '#1f1918', dd: '#0f0b0b', l: '#6f5f58' });

  f.bone('root'); G.floor(f, [320, GY - 4], 152, 9, { bits: 6 });
  // a paw: up on its toes, three seen, claws out
  const paw = (x, s, c, far) => { const y = GY - (far ? 7 : 2), F = q => q.map(([u, v, k]) => [x + u * s, y + v * s, k]);
    for (const [u, v] of [[0.16, -0.04], [0.44, 0], [0.7, -0.02]]) f.flat(F([[u + 0.34, v - 0.1, 0], [u + 0.52, v - 0.04, 0], [u + 0.6, v + 0.06, 1], [u + 0.44, v + 0.02, 0], [u + 0.3, v + 0.02, 0]]), '#d8cdb4', { stroke: INK, sw: 1.2 });
    f.part(F([[-0.42, -0.5], [-0.02, -0.62], [0.36, -0.58], [0.76, -0.44], [1.06, -0.26], [1.12, -0.08], [0.96, 0.0], [0.4, 0.02], [-0.2, 0.0], [-0.44, -0.16]]), { fill: c.c, shadow: c.d, light: c.l, shade: 0.36, maxShade: 7, inkW: 1.6, inkHeavy: 3, hatch: false, cast: !far });
    for (const [a, b] of [[[0.28, -0.42], [0.36, -0.04]], [[0.62, -0.38], [0.72, -0.02]]]) f.stroke(F([a, add(lerp(a, b, 0.5), [0, 0.05]), b]), 2.8, INK, { op: 0.85 }); for (const u of [0.12, 0.46, 0.84]) f.stroke(F([[u - 0.1, -0.44], [u + 0.04, -0.45], [u + 0.14, -0.36]]), 3, c.l, { op: 0.7 }); };
  // a leg: its own form first, then the coat; pts root, joint, joint, toes; o.len the hair's length at the root
  const legs = (pts, ws, bones, look, o = {}) => { const T = F2.tube(pts, ws, { curve: false, steps: 8, bp: o.bp, bq: o.bq }), n = pts.length - 1, cut = [];
    for (let i = 1; i < n; i++) cut.push([side(pts[i], sub(pts[i - 1], pts[i]), ws[i] * 0.8), side(pts[i], sub(pts[i + 1], pts[i]), ws[i] * 0.8)]);
    const reg = bones.map((b, i) => [b, i === 0 ? cut[0][0] : i === n - 1 ? cut[i - 1][1] : [cut[i - 1][1], cut[i][0]]]), front = T.normal(0.5)[0] > 0 ? 1 : -1;
    split(f, () => { f.part(T.poly, { fill: look.c, shadow: look.d, light: look.l, shade: 0.08, inkW: 0, inkHeavy: 0, hatch: false, cast: !o.far }); clip(f, T.poly, () => F2.shadeForm(f, T, front, look, { edge: 0.12, lOp: 0.5 }));
      const L = [], t0 = o.far ? 0 : -0.16; for (let t = t0; t < n - 0.05; t += 0.034) for (let k = 0; k < 3; k++) { const v = k === 0 ? (f.r() < 0.5 ? -1 : 1) * (0.86 + f.r() * 0.2) : f.r() * 1.7 - 0.85, z = Math.max(0, t), q = T.at(z, v); L.push([...(t < 0 ? add(q, mul(sub(T.at(0, 0), T.at(0.1, 0)), -t * 8)) : q), z, v]); }
      L.sort((a, b) => (b[2] - Math.abs(b[3]) * 0.12) - (a[2] - Math.abs(a[3]) * 0.12)); const ax = t => sub(T.at(Math.min(n, t + 0.05), 0), T.at(Math.max(0, t - 0.05), 0));
      G.coat(f, L, p => { const q = add(mul(norm(ax(p[2])), 1 - Math.abs(p[3]) * 0.42), mul(T.normal(Math.min(n - 0.01, p[2])), p[3] * 0.62)); return Math.atan2(q[1], q[0]); }, p => (o.len || 17) * (p[2] < 0.75 ? 1.16 - 0.4 * p[2] : p[2] < 1.15 ? 0.86 - (p[2] - 0.75) * 1.0 : 0.42) * (0.75 + 0.4 * Math.abs(p[3])), p => { const s = Math.sin(p[2] * 9.5 + p[3] * 0.9) > 0.45; return o.far ? (s ? FARD : FAR) : p[2] > 1.7 ? (p[3] * front > 0.5 ? MID : DARK) : s ? DARK : p[3] * front > 0.4 && p[2] < 1.3 ? PALE : p[3] * front < -0.35 ? DARK : p[2] < 0.6 && p[3] * front > -0.1 ? GREY : MID; }, { w: 0.34, sw: 0.7, mess: 0.4, ink: '#1c181b' }); }, reg); };

  // far legs
  f.bone('leg_hf_3'); paw(KH[0] + 8, 33, FAR, true); legs([KN, KK, KH, [208, 776]], [30, 34, 17, 15], ['leg_hf_1', 'leg_hf_2', 'leg_hf_3'], FAR, { far: true, len: 15, bp: [[0, 0.4, 0.3, 0.3]], bq: [[0, 0.4, 0.5, 0.3]] });
  f.bone('leg_ff_3'); paw(GW[0] + 6, 33, FAR, true); legs([GN, GE, GW, [446, 776]], [42, 24, 16, 15], ['leg_ff_1', 'leg_ff_2', 'leg_ff_3'], FAR, { far: true, len: 14 });

  // ---- the tail: straight up and hooked, a bottle-brush; its tip burnt to a coal
  const TC = F3.sweep([[238, 632], [212, 600], [186, 556], [170, 506], [166, 456], [178, 418], [196, 394]], [15, 13, 11, 10, 9, 7.5, 5], 5), t2 = TC.near(T2), td = norm(sub(TC.C[t2 + 3], TC.C[t2 - 3])), tr = [['tail_1', side(T2, mul(td, -1), 12)], ['tail_2', side(T2, td, 12)]];
  split(f, () => { f.part(TC.poly, { fill: DARK.c, shade: 0.2, inkW: 1.4, hatch: false }); const L = []; for (let i = 2; i < TC.n - 5; i += 0.75) for (const v0 of [-1, -0.5, 0.05, 0.6, 1]) if (f.r() < 0.9) { const v = Math.max(-1, Math.min(1, v0 + (f.r() - 0.5) * 0.5)); L.push([...TC.at(i, v * 0.92), i, v]); } L.sort((a, b) => Math.abs(b[3]) - Math.abs(a[3]) + (a[2] - b[2]) * 0.02);
    G.coat(f, L, p => { const i = Math.round(p[2]), d = norm(sub(TC.C[Math.min(TC.n - 1, i + 2)], TC.C[Math.max(0, i - 2)])), q = add(mul(d, 0.8 - 0.5 * Math.abs(p[3])), mul(TC.N[i], p[3] * 1.05)); return Math.atan2(q[1], q[0]); }, p => 15 + 19 * Math.abs(p[3]) * Math.sin(Math.PI * (0.2 + 0.7 * p[2] / TC.n)), p => (Math.floor(p[2] / 5) % 2 ? DARK : p[3] < -0.2 ? PALE : GREY), { w: 0.24, mess: 0.4, sw: 0.8 }); }, tr);
  f.bone('tail_2'); { const e = TC.n - 1, q = [TC.at(e - 8, 1.1), TC.at(e - 5, 1.5), TC.at(e - 1, 1.6), add(TC.at(e, 0), [6, -12]), TC.at(e - 1, -1.7), TC.at(e - 5, -1.6), TC.at(e - 8, -1.1)]; G.crust(f, q, { size: 7.5, heat: p => Math.max(0, 1.05 - E.len(sub(p, TC.C[e - 1])) / 26), gapHot: 3, edgeW: 1.8 }); G.sparks(f, TC.C[e], -1.2, 1.8, 6, 12, 40, 0.8); }

  // ---- the trunk: haunch, hooped back, deep narrow chest, one outline; the hair stands away from the spine's own line
  const back = [[204, 640], [212, 602], [236, 564], [276, 536], [324, 528], [370, 544], [402, 574], [424, 606]], bel = [[436, 650], [424, 682], [396, 694], [366, 680], [330, 660], [294, 650], [262, 658], [232, 676], [212, 668]], tr0 = [...back, ...bel], cen = [[228, 636], [262, 600], [322, 590], [372, 610], [412, 646]];
  const m2 = [318, 596], sB = [['spine_1', side(m2, [-1, 0.12], 60)], ['spine_2', side(m2, [1, -0.12], 60)]];
  const patch = [[288, 598], [302, 580], [328, 574], [350, 568], [366, 584], [360, 604], [364, 622], [340, 630], [324, 624], [306, 627], [294, 613]];
  const mid = p => { let b = 1e9, c = cen[0]; for (let i = 0; i < cen.length - 1; i++) for (let k = 0; k < 6; k++) { const q = lerp(cen[i], cen[i + 1], k / 6), d = E.len(sub(p, q)); if (d < b) { b = d; c = q; } } return [c, b]; };
  split(f, () => {
    f.part(tr0, { fill: MID.c, shadow: MID.d, light: MID.l, shade: 0.12, inkW: 1.4, inkHeavy: 2.6, hatch: false });
    clip(f, tr0, () => { f.flat([[200, 640], [250, 632], [300, 640], [350, 652], [400, 664], [440, 660], [430, 720], [200, 720]], MID.dd, { op: 0.6 }); });
    const rim = [], R = [...back, ...bel, back[0]], col = p => { const w = p[0] + (p[1] - 600) * 0.34 + 6 * Math.sin(p[1] * 0.09), s = ((w % 34) + 34) % 34 < 12, up = p[1] < 596; return p[1] > 652 ? (s ? DARK : MID) : s ? DARK : up && p[3] > 0.55 ? PALE : up ? GREY : MID; };
    for (let i = 0; i < R.length - 1; i++) { const n = Math.round(E.len(sub(R[i + 1], R[i])) / 5); for (let k = 0; k < n; k++) { const p = lerp(R[i], R[i + 1], k / n); if (p[0] > 428 || (p[0] < 214 && p[1] > 640)) continue; rim.push([p[0], p[1], norm(add(sub(p, [p[0] * 0.5 + 160, 624]), [0, p[1] < 620 ? -14 : 14])), 1.15]); } }
    // the coat is not one brush: a ruff at the withers that leans forward over the neck, long; behind it the saddle the fire has singed, short and
    // curled; the rump's hair laid back toward the tail; and it stands in locks, with gaps where the hide shows
    const part = x => (x > 366 ? 0 : x > 286 ? 1 : 2), lock = p => { const s = p[0] * [0.31, 0.5, 0.26][part(p[0])]; return Math.sin(s) + 0.6 * Math.sin(s * 0.43 + 1.7); }, rim2 = rim.filter(p => p[1] > 632 || lock(p) > -0.62);
    G.coat(f, rim2, p => { if (p[1] > 632) return Math.atan2(p[2][1], p[2][0]); const k = part(p[0]), l = [0.62, 0.05, -0.85][k], s = p[0] * [0.31, 0.5, 0.26][k], q = add(p[2], [l - Math.cos(s) * 0.5, 0]); return Math.atan2(q[1], q[0]); }, p => (p[1] > 640 ? 22 : [46, 17, 34][part(p[0])] * (0.72 + 0.3 * lock(p))), col, { w: 0.24, mess: 0.22, sw: 0.8 });
    // inside the outline: it still stands, but what points at us is seen end on; it lies back toward the tail and covers the hide
    const L = G.strew(f, tr0, 7).map(p => { const [c, b] = mid(p), k = Math.min(1, b / 56), o = norm(sub(p, c)), d = norm(add(mul(o, 0.25 + 1.1 * k), mul([-0.9, p[1] < 610 ? -0.1 : 0.62], 1 - k * 0.7))); return [p[0], p[1], d, k]; }).sort((a, b) => Math.round((b[3] - a[3]) * 5) || a[0] - b[0]);
    const CL = G.strew(f, tr0, 27).filter(c => f.r() < 0.86).map(c => { const m = mid(c)[0], o = norm(sub(c, m)), up = c[1] < 606, d = norm(add(mul(o, up ? 0.9 : 0.5), up ? [-0.5, -0.5] : [-0.75, 0.55])), l = up ? (c[0] > 366 ? 38 : c[0] > 286 ? 15 : 32) : c[1] > 646 ? 26 : 18; return { c, d, tip: add(c, mul(d, l)), n: [-d[1], d[0]], w: (c[0] > 286 && c[0] < 366 && up ? 7 : 11) + f.r() * 7 }; });
    const own = p => { let b = 1e9, c = CL[0]; for (const k of CL) { const v = sub(p, k.c), e = Math.abs(v[0] * k.n[0] + v[1] * k.n[1]) + 0.55 * Math.abs(v[0] * k.d[0] + v[1] * k.d[1]); if (e < b) { b = e; c = k; } } const v = sub(p, c.c); return [c, (v[0] * c.n[0] + v[1] * c.n[1]) / c.w]; };
    const Lc = L.map(p => { const [k, u] = own(p), t = norm(sub(k.tip, p)); return [p[0], p[1], norm(add(mul(p[2], 0.4), mul(t, 0.9))), p[3], u, k]; });
    G.coat(f, Lc, p => Math.atan2(p[2][1], p[2][0]), p => (p[1] < 596 ? (p[0] > 366 ? 30 : p[0] > 286 ? 13 : 25) : p[1] > 650 ? 20 : 12) * (0.8 + 0.4 * p[3]) * (Math.abs(p[4]) > 0.8 ? 0.7 : 1), p => { const lit = p[4] * (p[5].n[0] * 0.5 - p[5].n[1] * 0.86); return Math.abs(p[4]) > 0.85 ? DARK : lit > 0.12 ? (p[1] < 620 ? PALE : GREY) : lit < -0.4 ? DARK : col(p); }, { w: 0.26, mess: 0.22, sw: 0.65, ink: '#1c181b' });
    for (const k of CL) if (k.c[1] < 664) f.stroke([add(k.c, mul(k.n, k.w * 0.9)), add(add(k.c, mul(k.d, 12)), mul(k.n, k.w * 0.8)), add(k.tip, mul(k.n, 3))], 2.4, DARK.dd, { op: 0.6 });
  }, sB);
  // the shoulder blade felt through the coat; the burnt flank, bare
  f.bone('spine_2'); f.stroke([[392, 572], [408, 604], [410, 640]], 6, DARK.dd, { op: 0.5 });
  { const rag = patch.flatMap((q, i) => { const z = patch[(i + 1) % patch.length]; return [[...add(q, [(f.r() - 0.5) * 5, (f.r() - 0.5) * 5]), 1], [...add(lerp(q, z, 0.5), mul(norm(sub(q, [325, 598])), f.r() * 8 - 2)), 1]]; });
    G.crust(f, rag, { size: 10, col: { c: skin.c, d: skin.d, dd: skin.dd, l: skin.l, h: '#a08c80' }, heat: p => Math.max(0, 1 - G.dline(p, [[300, 616], [318, 600], [332, 608], [350, 588]]) / 6.5, 0.8 - G.dline(p, [[318, 600], [314, 580]]) / 6), gapHot: 3.6, edgeW: 2 }); G.fern(f, [348, 584], 2.7, 21, 1.8, { depth: 3, under: '#0e0908' }); G.fern(f, [348, 588], 2.0, 18, 1.7, { depth: 2, under: '#0e0908' });
    G.coat(f, rag, p => Math.atan2(p[1] - 598, p[0] - 325) + 0.3, () => 9, p => (p[1] < 596 ? GREY : MID), { w: 0.4, sw: 0.8 }); }

  // ---- near hind leg: thigh broad, stifle forward, the long hock straight up off the toes
  f.bone('leg_hn_3'); paw(HH[0] + 8, 36, MID, false);
  legs([HN, HK, HH, [238, 778]], [52, 40, 19, 17], ['leg_hn_1', 'leg_hn_2', 'leg_hn_3'], MID, { len: 18, bq: [[0, 0.4, 0.42, 0.3]], bp: [[0, 0.36, 0.3, 0.3]] });
  // an apron string snarled round it, its end trailing
  f.bone('leg_hn_3'); for (const l of [[[222, 744], [234, 750], [248, 745]], [[223, 752], [236, 758], [248, 751]], [[246, 748], [258, 756], [262, 770], [272, 783], [288, 786]], [[246, 751], [252, 764], [248, 778]]]) { f.line(l, 5, INK); f.line(l, 2.8, '#b8a988'); }
  // ---- near foreleg, stiff
  f.bone('leg_fn_3'); paw(FW[0] + 6, 36, MID, false);
  legs([FN, FE, FW, [410, 778]], [52, 29, 19, 18], ['leg_fn_1', 'leg_fn_2', 'leg_fn_3'], MID, { len: 15, bp: [[0, 0.3, 0.1, 0.3]] });
  f.bone('leg_fn_3'); G.sparks(f, [444, 786], -0.5, 1.5, 7, 3, 26, 0.7);

  // ---- the neck: short, thick with fur, a collar sunk in it and a bell that has not rung since
  f.bone('neck');
  { const n = [[392, 578], [420, 584], [448, 598], [462, 624], [452, 660], [428, 678], [404, 664], [394, 624]]; f.part(n, { fill: MID.c, shade: 0.1, inkW: 0, inkHeavy: 0, hatch: false, cast: false }); const L = []; for (let k = 0; k < 13; k++) { const t = k / 12; L.push([392 + 46 * t, 576 + 16 * t, -2.0 + 0.5 * t, 25]); L.push([398 + 34 * t, 662 + 16 * t, 1.75 - 0.4 * t, 19]); } for (let x = 390; x < 456; x += 6) for (let y = 582; y < 676; y += 7) L.push([x + f.r() * 5, y + f.r() * 5, y < 612 ? -2.5 : y < 636 ? 3.0 : 2.3, 19]); G.coat(f, L, p => p[2], p => p[3], p => (p[1] > 640 ? PALE : Math.floor((p[0] + p[1]) / 13) % 3 === 0 ? DARK : GREY), { w: 0.3, sw: 0.7, ink: '#1c181b' });
    const cl = [[436, 592], [426, 616], [424, 644], [432, 670]]; f.line(cl, 13, INK); f.line(cl, 9, '#6b4026'); f.line(cl.map(q => add(q, [2.6, 0])), 1.6, '#b07a4c', { op: 0.8 }); f.stitches(cl.map(q => add(q, [-2.4, 0])), '#c9a878', 0.8); G.coat(f, [[430, 602], [421, 628], [424, 652]], () => 2.9, () => 10, () => MID, { sw: 0.8 });
    const b = [432, 684]; f.line([[432, 670], b], 3, INK); f.part([[-9, -7], [0, -11], [9, -7], [11, 2], [8, 9], [-8, 9], [-11, 2]].map(q => add(b, q)), { fill: P.brass.c, shadow: P.brass.d, light: P.brass.l, shade: 0.4, maxShade: 6, inkW: 1.6, inkHeavy: 2.8, hatch: false }); f.line([[-10, 2], [0, 4], [10, 1]].map(q => add(b, q)), 1.6, INK); f.line([[0, 4], [0, 9]].map(q => add(b, q)), 2.6, INK); f.line([[3, -7], [6, -3]].map(q => add(b, q)), 1.8, P.brass.h); f.flat([[-5, 6], [4, 5], [6, 12], [-2, 15]].map(q => [...add(b, q), 1]), P.bronze.c, { stroke: INK, sw: 1.3 }); }

  // ---- the head: low, thrust out, turned a little to us; ears flat back, lips drawn up off the teeth
  const hF = frame([478, 634], 0.08, 88);
  f.bone('jaw');
  f.flat(hF([[-0.04, 0.1], [0.2, 0.08], [0.46, 0.1], [0.6, 0.16], [0.585, 0.34], [0.5, 0.5], [0.34, 0.5], [0.1, 0.38]]), '#2a0f10', { stroke: INK, sw: 1.6 });
  f.flat(hF([[0.1, 0.12], [0.44, 0.13], [0.56, 0.2], [0.5, 0.26], [0.2, 0.22]]), '#8a4648'); for (const x of [0.2, 0.3, 0.4]) f.line(hF([[x, 0.14], [x + 0.03, 0.18], [x + 0.02, 0.23]]), 1.2, '#4a2024', { op: 0.8 });   // the ribbed roof of the mouth
  f.part(hF([[0.06, 0.3], [0.2, 0.28], [0.36, 0.33], [0.47, 0.41], [0.45, 0.47], [0.3, 0.46], [0.14, 0.4]]), { fill: '#a85e5a', shadow: '#5c2a2c', light: '#d89a8c', shade: 0.4, maxShade: 4, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false }); f.line(hF([[0.14, 0.33], [0.3, 0.37], [0.42, 0.43]]), 1.1, '#5c2a2c', { op: 0.8 });   // the tongue, curled at its edges
  const tooth = (p, w, h, b = 0) => { f.flat(hF([[p[0] - w, p[1]], [p[0] + w, p[1]], [p[0] + w * 0.4 + b * 0.5, p[1] + h * 0.6], [p[0] + b, p[1] + h, 1], [p[0] - w * 0.7 + b * 0.4, p[1] + h * 0.55]]), '#ece3cb', { stroke: INK, sw: 1.2 }); f.line(hF([[p[0] - w * 0.6, p[1] + h * 0.1], [p[0] - w * 0.4 + b * 0.4, p[1] + h * 0.6]]), 1, '#a8977a', { op: 0.8 }); };
  { tooth([0.47, 0.5], 0.022, -0.15, 0.01); tooth([0.38, 0.5], 0.014, -0.05); tooth([0.28, 0.485], 0.02, -0.07); tooth([0.2, 0.45], 0.022, -0.07);
    f.part(hF([[-0.2, 0.22], [-0.02, 0.26], [0.16, 0.42], [0.34, 0.5], [0.48, 0.475], [0.555, 0.5], [0.54, 0.585], [0.42, 0.655], [0.22, 0.64], [0.0, 0.54], [-0.18, 0.4]]), { fill: MID.c, shadow: MID.d, light: PALE.l, shade: 0.34, maxShade: 6, inkW: 1.5, inkHeavy: 2.8, hatch: false }); f.line(hF([[0.0, 0.3], [0.18, 0.445], [0.34, 0.515], [0.5, 0.5]]), 2.6, '#1a1214'); f.line(hF([[0.04, 0.35], [0.2, 0.475], [0.36, 0.545], [0.5, 0.53]]), 1.2, PALE.l, { op: 0.7 }); G.coat(f, hF([[0.5, 0.58], [0.4, 0.62], [0.28, 0.63], [0.16, 0.6], [0.04, 0.54], [-0.06, 0.48]]), () => 2.1, () => 15, () => MID, { w: 0.3, sw: 0.7 }); }
  f.bone('head');
  // the far ear, then the skull
  f.part(hF([[-0.1, -0.44], [-0.24, -0.62], [-0.44, -0.7, 1], [-0.36, -0.52], [-0.3, -0.36]]), { fill: DARK.c, shadow: DARK.dd, light: DARK.l, shade: 0.4, inkW: 1.5, inkHeavy: 2.4, hatch: false });
  { const o = hF([[-0.5, 0.18], [-0.56, -0.08], [-0.46, -0.3], [-0.24, -0.46], [0.02, -0.5], [0.22, -0.43], [0.36, -0.3], [0.47, -0.15], [0.62, -0.06], [0.655, 0.02], [0.63, 0.1], [0.6, 0.16], [0.5, 0.135], [0.4, 0.09], [0.24, 0.075], [0.08, 0.1], [0.0, 0.2], [-0.06, 0.34], [-0.26, 0.38]]);
    f.part(o, { fill: GREY.c, shadow: GREY.d, light: GREY.l, shade: 0.12, maxShade: 6, inkW: 1.6, inkHeavy: 2.8, hatch: false });
    clip(f, o, () => { f.flat(hF([[-0.6, -0.1], [-0.2, 0.0], [0.1, 0.02], [0.24, 0.1], [0.1, 0.4], [-0.6, 0.5]]), GREY.d, { op: 0.75 }); f.flat(hF([[0.26, -0.02], [0.42, -0.08], [0.6, -0.02], [0.63, 0.1], [0.5, 0.14], [0.3, 0.09]]), PALE.c, { op: 0.9 }); f.flat(hF([[0.32, 0.03], [0.46, -0.02], [0.56, 0.04], [0.44, 0.09]]), PALE.l, { op: 0.6 }); f.flat(hF([[-0.02, -0.46], [0.18, -0.4], [0.34, -0.27], [0.3, -0.2], [0.1, -0.3]]), PALE.c, { op: 0.8 });
      // tabby marks: bars up the brow, a line from the eye's corner; the lip wrinkled up over the teeth
      for (const l of [[[0.24, -0.38], [0.16, -0.29], [0.13, -0.22]], [[0.12, -0.44], [0.05, -0.34], [0.03, -0.26]], [[0.0, -0.47], [-0.07, -0.36], [-0.08, -0.26]], [[0.0, -0.12], [-0.16, -0.06], [-0.32, 0.02]], [[0.06, -0.02], [-0.1, 0.08], [-0.24, 0.18]]]) f.stroke(hF(l), 6, DARK.d, { op: 0.9 });
      for (const l of [[[0.47, -0.12], [0.4, -0.04], [0.3, 0.0]], [[0.54, -0.06], [0.46, 0.01], [0.34, 0.04]], [[0.42, -0.17], [0.34, -0.1], [0.27, -0.06]]]) f.stroke(hF(l), 2.6, INK, { op: 0.75 }); });
    // the short coat of the face, lying back from the nose, over the marks
    { const nose = hF([[0.62, 0.0]])[0], bar = p => { const q = rot(sub(p, [478, 634]), -0.08).map(v => v / 88); return [q[0], q[1]]; }, L = G.strew(f, o, 6.2).filter(p => { const [x, y] = bar(p); return !(x > 0.0 && x < 0.52 && y > -0.27 && y < -0.05) && x < 0.5 && !(x > 0.02 && y > 0.05); }).sort((a, b) => a[0] - b[0]);
      G.coat(f, L, p => { const d = sub(p, nose); return Math.atan2(d[1], d[0]) + 0.1; }, p => 7 + 7 * Math.max(0, 0.4 - bar(p)[0]), p => { const [x, y] = bar(p), s = Math.sin((x * 1.0 + y * 1.5) * 22) > 0.35 && x < 0.3; return s ? DARK : y > 0.05 ? MID : y < -0.3 || x > 0.2 ? PALE : GREY; }, { w: 0.36, sw: 0.5, mess: 0.4, ink: '#262123' }); }
    f.line(hF([[-0.0, 0.2], [0.08, 0.105], [0.24, 0.08], [0.4, 0.095], [0.52, 0.14], [0.6, 0.165]]), 3.4, '#1a1113'); tooth([0.5, 0.125], 0.026, 0.2, -0.02); tooth([0.575, 0.15], 0.018, 0.13, -0.01); for (const x of [0.535, 0.55]) tooth([x, 0.14], 0.008, 0.035); tooth([0.36, 0.09], 0.024, 0.07); tooth([0.27, 0.08], 0.028, 0.08); tooth([0.18, 0.085], 0.022, 0.06);
    f.part(hF([[0.56, -0.08], [0.64, -0.05], [0.665, 0.01], [0.62, 0.055], [0.57, 0.02]]), { fill: '#6d3f3a', shadow: '#2f1a1a', light: '#b07a6c', shade: 0.4, maxShade: 3, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false }); f.flat(hF([[0.6, 0.01], [0.635, 0.015], [0.62, 0.04]]), '#0c0708');
    // eyes: slitted with fury, amber, the far one just past the bridge
    const eye = (q, sl, w) => { const p = hF(q), c = sl[1]; f.flat(p, '#d79a2c', { stroke: INK, sw: w }); f.flat(hF(q.map(z => [lerp(c, z, 0.7)[0] + 0.012, lerp(c, z, 0.62)[1] + 0.008])), '#f6d66a'); f.stroke(hF(sl), 4.2, '#120c0a'); };
    f.flat(hF([[0.04, -0.16], [0.14, -0.27], [0.28, -0.22], [0.33, -0.12], [0.22, -0.07], [0.08, -0.09]]), DARK.dd, { op: 0.7 }); eye([[0.08, -0.17], [0.17, -0.215], [0.26, -0.17], [0.31, -0.105], [0.2, -0.095], [0.12, -0.115]], [[0.215, -0.2], [0.205, -0.15], [0.205, -0.1]], 3.4); f.line(hF([[0.05, -0.185], [0.17, -0.235], [0.27, -0.185], [0.33, -0.105]]), 4, INK); f.flat(hF(ell([0.18, -0.175], 0.013, 0.011, 0, 7)), '#fff8e0'); f.stroke(hF([[0.05, -0.24], [0.18, -0.29], [0.3, -0.22]]), 4, PALE.l, { op: 0.65 });
    eye([[0.4, -0.215], [0.445, -0.205], [0.465, -0.15], [0.43, -0.145]], [[0.437, -0.2], [0.437, -0.175], [0.435, -0.148]], 2.6); f.line(hF([[0.39, -0.23], [0.45, -0.21], [0.475, -0.15]]), 2.8, INK);
    // cheek ruff and crown, on end
    const L = [[-0.06, 0.34, 1.6, 17], [-0.14, 0.36, 1.8, 20], [-0.24, 0.37, 2.0, 21], [-0.34, 0.32, 2.3, 21], [-0.44, 0.24, 2.7, 20], [-0.1, 0.26, 2.0, 20], [-0.22, 0.26, 2.3, 21], [-0.34, 0.2, 2.6, 20], [-0.02, 0.24, 1.7, 16], [-0.44, 0.1, 2.9, 20], [-0.28, 0.12, 2.7, 17]].map(q => [...hF([[q[0], q[1]]])[0], q[2], q[3]]); G.coat(f, L, p => p[2], p => p[3], () => (f.r() < 0.3 ? DARK : PALE), { w: 0.26, sw: 0.8 });
    const cr = [[-0.5, -0.02, 3.0], [-0.52, -0.14, 3.2], [-0.12, -0.49, -1.9], [-0.02, -0.5, -1.7], [0.08, -0.49, -1.5], [0.17, -0.45, -1.3], [0.26, -0.4, -1.1]].map(q => [...hF([[q[0], q[1]]])[0], q[2]]); G.coat(f, cr, p => p[2], () => 17, () => GREY, { w: 0.26, sw: 0.8 });
    // near ear: pinned flat, a notch bitten out of its edge, the rim still smouldering
    f.part(hF([[-0.14, -0.4], [-0.3, -0.46], [-0.52, -0.5], [-0.76, -0.47, 1], [-0.68, -0.36, 1], [-0.62, -0.38, 1], [-0.56, -0.26], [-0.42, -0.18], [-0.26, -0.2]]), { fill: GREY.c, shadow: GREY.d, light: GREY.l, shade: 0.3, maxShade: 5, inkW: 1.6, inkHeavy: 2.8, hatch: false }); f.flat(hF([[-0.24, -0.34], [-0.42, -0.4], [-0.66, -0.42], [-0.54, -0.3], [-0.36, -0.24]]), '#3a2322'); for (const l of [[[-0.26, -0.26], [-0.38, -0.32], [-0.48, -0.36]], [[-0.3, -0.23], [-0.42, -0.27], [-0.52, -0.3]]]) f.line(hF(l), 1.6, PALE.l, { op: 0.8 }); f.line(hF([[-0.76, -0.47], [-0.62, -0.49], [-0.5, -0.5]]), 2, HOT.mid);
    // whiskers, burnt to stubs that end in a spark
    for (const [x, y, a, l] of [[0.36, -0.02, 2.75, 24], [0.34, 0.02, 3.0, 27], [0.33, 0.05, 3.3, 22]]) { const p = hF([[x, y]])[0], m = add(p, rot([l * 0.5, 2], a)), z = add(p, rot([l, 0], a)); f.line([p, m, z], 1.4, '#e4dac4'); f.flat(ell(z, 1.6, 1.6, 0, 6), HOT.hot); }
    G.burn(f, hF([[-0.2, -0.28], [-0.12, -0.16], [-0.18, -0.04]]), 2.6, 0.4); }
  return f;
}
module.exports = { hearthCat, heroes: [{ key: 'hearth_cat', name: 'Hearth Cat', tier: 'small', w: 600, h: 820, flip: true, build: hearthCat }] };
