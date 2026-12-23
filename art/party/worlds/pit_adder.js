// World VIII, the Pit Adder, redrawn (2026-12-22, night). "The jarl threw his enemies to the adders. When the hold split,
// the pit split with it, and the adders came up warm." The biggest of them: a heavy short-tailed snake in three turns, one
// body from tail tip to skull, each turn lying in the hollow of the one below, the first third raised in an S and the
// head drawn back to strike. Where the coils lay on the hot rock they are char, and the zigzag down the back has split
// into fire; every turn that faced the air is rimed, the scales lifted into plates, the zigzag black under the frost.
// An arm ring it grew through as a young snake, a dead man's finger bones in the coils, half a shed skin frozen on it.
// The dorsal ridge runs along the upper side of each turn; belly shields show only under the raised neck and the jaw.
// Same bones: coil (root) > neck_1 > neck_2 > neck_3 > head > jaw. Drawn large, set down at 0.86.
'use strict';
const Q = require('./kit_rime2');
const { E, INK, P, SFig, relief, glaze, split2, dense, clipDraw, edges, veil, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const GY = 790, ICE = ['#f1f8fa', '#c5d8e2', '#8ea9bb', '#557189', '#2a4059'], HOT = ['#94796a', '#655046', '#40332d', '#261d1a', '#110b0a'];

function pitAdder() {
  const f = new SFig(Q.base(829, 820, { grimeY: 756, inkW: 1.9, inkHeavy: 4.2, wobble: 1.6 }), [270, GY], 0.86); Q.texturesB(f);
  const Z = q => q.map(p => [p[0], p[1], 1]);
  const neckC = [[176, 676], [172, 628], [206, 584], [268, 556], [318, 518], [322, 462], [284, 420], [288, 374], [332, 352], [372, 352]];
  const HC = [408, 356], hA = 0.06, HF = frame(HC, hA, 112), JH = HF([[-0.3, 0.08]])[0];
  f.joint('coil', [262, 730]).joint('neck_1', [176, 664], 'coil').joint('neck_2', [246, 564], 'neck_1').joint('neck_3', [312, 446], 'neck_2').joint('head', [366, 352], 'neck_3').joint('jaw', JH, 'head');
  const RO = x => Object.assign({ step: 2.6, soft: 10, ph: 6, th: [0.93, 0.74, 0.42, 0.14], hatch: 8, hw: 1.8, hl: 16, noise: 0.05 }, x);
  // a length of the snake. C0 control points, ws widths, o.hot(u, v): burnt there? (v: +1 the back, -1 the belly); o.zig
  // how the zigzag sits (v), o.lit: which side is up
  const len = (C0, ws, o = {}) => {
    const C = Q.spline(C0, 3), S = Q.arcLen(C), L = S[S.length - 1], m = ws.length - 1, W = u => { const t = Math.max(0, Math.min(1, u)) * m, a = Math.min(m - 1, Math.floor(t)), k = t - a, s = k * k * (3 - 2 * k); return ws[a] + (ws[a + 1] - ws[a]) * s; };
    const up = o.up || 1, q = (u, v) => { const a = Q.at(C, S, L * Math.max(0, Math.min(1, u))); return add(a.p, mul(a.n, up * v * W(u) / 2)); }, n = Math.max(12, Math.round(L / 9)), A = [], B = []; for (let i = 0; i <= n; i++) { const ed = i === 0 || i === n ? [1] : []; A.push([...q(i / n, 1), ...ed]); B.push([...q(i / n, -1), ...ed]); }
    const O = [...A, ...B.reverse()], d = f.part(O, { fill: o.hv && o.hv(0.02) > 0 ? HOT[3] : ICE[3], light: o.hv && o.hv(0.02) > 0 ? HOT[3] : ICE[3], hi: 0, gritOp: 0, shade: 0.1, inkW: 0, hatch: false, cast: false, gritOp: 0.25 }), k = Math.max(4, Math.round(L / 40)), us = Array.from({ length: k + 1 }, (_, i) => i / k), mp = us.map(u => q(u, 0)), M = [{ p: [add(mp[0], mul(norm(sub(mp[0], mp[1])), W(0) * 0.9)), ...mp, add(mp[k], mul(norm(sub(mp[k], mp[k - 1])), W(1) * 0.9))], r: [W(0) / 2 + 1, ...us.map(u => W(u) / 2 + 1), W(1) / 2 + 1], h: 1 }], bb = E.bbox(O);
    relief(f, d, bb, M, o.dark ? ICE.map(c => mix(c, '#1b2a3a', o.dark)) : ICE, RO());
    const hot = o.hot || (() => false), hv = o.hv; // hv(u): burnt from the belly side up to this v
    if (hv) { const e = [], b = []; for (let i = 0; i <= n; i++) { e.push([...q(i / n, hv(i / n) + (f.r() - 0.5) * 0.24), 1]); b.push(q(i / n, -1.3)); } const R = [...e, ...b.reverse()], Rd = Q.regionD(R); clipDraw(f, d, () => { relief(f, Rd, bb, M, o.dark ? HOT.map(c => mix(c, '#0a0706', o.dark)) : HOT, RO()); f.line(e, 3.2, '#0d0807'); f.line(e, 1.6, '#c4551c'); for (let i = 0; i < e.length - 1; i += 3) if (f.r() < 0.6) f.line([e[i], e[i + 1]], 2, '#ffb75c'); }); }
    clipDraw(f, d, () => {
      // scales: overlapping, free edge toward the tail, smaller as they turn away
      const st = o.sc || 8; for (let i = 0; i * st < L; i++) { const u = i * st / L; for (let j = -4; j <= 4; j++) { const a = (j + (i % 2) * 0.5) * 0.36; if (Math.abs(a) > 1.5) continue; const v = Math.sin(a), cs = Math.cos(a), w = 0.2 * cs, du = st * 0.62 / L, isH = hv ? v < hv(u) : false, p = [q(u + du * 0.9, v - w * 0.9), q(u - du * 0.2, v - w * 0.62), q(u - du * 0.75, v), q(u - du * 0.2, v + w * 0.62), q(u + du * 0.9, v + w * 0.9)];
          f.line(p, 1.15, isH ? '#0c0706' : '#1f3245', { op: 0.78 }); if (f.r() < 0.55 * cs) f.line([q(u - du * 0.4, v), q(u + du * 0.6, v)], 1.3, isH ? (f.r() < 0.4 ? '#a38a78' : '#5a463b') : '#ffffff', { op: isH ? 0.7 : 0.85 }); if (!isH && !o.dark && f.r() < 0.09 && v > -0.4) { f.flat([p[1], p[2], p[3], q(u + du * 0.7, v + w * 0.5), q(u + du * 0.7, v - w * 0.5)], '#ffffff', { op: 0.85 }); f.line([p[1], p[2], p[3]], 1.6, ICE[4]); } } }
      // the zigzag: broad, black; where the back is burnt it has opened
      const z0 = o.z ?? 0.36, per = o.per || 26, N = Math.round(L / per * 2), z = v0 => Array.from({ length: N + 1 }, (_, i) => [...q(i / N, z0 + (i % 2 ? 0.24 : -0.24) + v0), 1]); f.flat([...z(0.17), ...z(-0.17).reverse()], '#15131a', { op: 0.94 });
      for (let i = 0; i <= N; i++) { const u = i / N; if (i % 2 === 0) f.flat(ell(q(u, z0 + 0.52), 2.6, 2.2, 0, 7), '#15131a', { op: 0.8 }); }
      const h = z(0).filter((_, i) => o.fire && o.fire(i / N)); if (h.length > 2) { Q.glowLine(f, h, 12, P.lamp, 0.3); f.line(h, 5.6, '#0c0706'); f.line(h, 3.4, '#b5481a'); f.line(h, 1.9, P.lamp); for (let i = 0; i < h.length - 1; i += 2) if (f.r() < 0.7) f.line([lerp(h[i], h[i + 1], 0.2), lerp(h[i], h[i + 1], 0.8)], 1.1, '#ffdc94'); } else if (!o.fire) for (let i = 0; i < N; i++) { if (f.r() < 0.5) continue; const a = q(i / N, z0 + (i % 2 ? 0.24 : -0.24) + 0.1), b = q((i + 0.7) / N, z0 + ((i + 1) % 2 ? 0.24 : -0.24) * 0.4 + 0.1); f.line([a, b], 1.8, '#dfeaef', { op: 0.8 }); }
      // rime along the upper face
      if (!o.fire || o.rime) for (let i = 0; i < L / 4; i++) { const u = f.r(), v = 0.72 + f.r() * 0.3, p = q(u, v); f.stroke([p, add(p, [1, 4]), add(p, [0, 7 + f.r() * 5])], 1.6 + f.r() * 1.4, '#f6fbfb', { op: 0.9 }); }
      if (o.after) o.after(q, L);
    });
    // contact: each turn darkens where it lies on the next
    const cp = [q(0, 1), q(0, -1), q(1, 1), q(1, -1)]; edges(f, dense(O, 1), p => (o.caps && cp.some(c => E.len(sub(c, p)) < 1.5)) || (o.open ? o.open(p) : false), 1.9, 4.2);
    if (o.caps) for (const u of [0, 1]) for (let j = 0; j < 9; j++) { const v = -0.92 + j * 0.23, isH = hv ? v < hv(u) : false, s1 = u ? -1 : 1, b = q(u, v), c2 = q(u, v + 0.2), t = norm(sub(q(u, 0), q(u ? 0.96 : 0.04, 0))), k = 5 + f.r() * 4;   // a row of scales laid over the join of the two halves
      const m = add(lerp(b, c2, 0.5), mul(t, k)), sc = [add(b, mul(t, -5)), add(b, mul(t, k * 0.4)), m, add(c2, mul(t, k * 0.4)), add(c2, mul(t, -5))]; if (v + 0.2 > 1.0) continue; f.line([sc[0], sc[4]].map(p => add(p, mul(t, 5))), 2.2, isH ? '#1d1412' : '#5b7f98', { op: 0.55 }); f.line(sc.slice(1, 4), 1.15, isH ? '#0c0706' : '#1f3245', { op: 0.85 }); }
    return { q, L, O }; };

  // ================= the pile. Each turn: back half behind, front half before
  f.bone('coil');
  const arc = (c, rx, ry, a0, a1, n = 9) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)]; }), PI = Math.PI;
  f.flat([[104, 786], [200, 792], [340, 794], [450, 788], [470, 780], [440, 772], [120, 774]], '#0f131b', { op: 0.55 }); Q.glow(f, [262, 780], 150, 14, P.lamp, 0.28);
  len(arc([262, 740], 144, 45, PI * 0.8, PI * 2.2, 15), [58, 58, 58, 58], { up: 1, dark: 0.4, hv: () => 0.9, fire: () => false, z: 0.4 });
  len(arc([264, 702], 116, 39, PI * 0.8, PI * 2.2, 15), [58, 58, 58, 58], { up: 1, dark: 0.34, hv: () => 0.3, fire: () => false, z: 0.4 });
  len(arc([260, 668], 86, 31, PI * 0.8, PI * 2.2, 15), [54, 54, 54, 54], { up: 1, dark: 0.3, hv: u => -0.5 + 1.5 * Math.pow(Math.abs(u - 0.5) * 2, 3), z: 0.4 });
  f.flat(ell([260, 680], 62, 18, 0, 16), '#0a0d14', { op: 0.9 });
  // tail: out from under, short and blunt, the tip lifted, burning like a wick
  len([[474, 716], [478, 742], [462, 764], [424, 774], [384, 772]], [4, 14, 28, 40, 48], { up: 1, hv: () => 1.4, fire: u => u > 0.12, z: 0.2, per: 18, sc: 7, open: p => p[0] < 402 });
  Q.glow(f, [475, 716], 8, 8, P.lamp, 0.5); 
  // front of the lowest turn: char to the ridge
  len(arc([262, 740], 144, 45, PI * -0.03, PI * 1.03, 13).reverse(), [58, 62, 64, 62, 58], { caps: true, up: -1, hv: () => 0.86, fire: () => true, z: 0.34, after: (q) => { split2(f, [q(0.2, -0.2), q(0.27, -0.5), q(0.33, -0.4), q(0.4, -0.7)], 3.4, { glowOp: 0.25 }); split2(f, [q(0.62, -0.1), q(0.68, -0.44), q(0.76, -0.4)], 3, { glowOp: 0.25 }); } });
  // the shed skin, stiff as horn, hung over it and down to the ice
  { const sk = [[150, 742], [176, 730], [214, 740], [228, 756], [222, 776], [232, 790, 1], [212, 786, 1], [206, 798, 1], [190, 784, 1], [178, 794, 1], [168, 778], [150, 772, 1], [142, 760]], d = f.part(sk, { fill: '#d5d2c4', shadow: '#77736a', light: '#f7f4e8', shade: 0.4, maxShade: 9, inkW: 1.6, inkHeavy: 3, hatch: false, cast: false, opacity: 0.94 }); clipDraw(f, d, () => { for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) { const x = 144 + i * 11 + (r % 2) * 5.5, y = 734 + r * 9; f.line([[x - 5, y], [x, y + 5], [x + 5, y]], 1, '#5d594f', { op: 0.75 }); } }); Q.icicles(f, [[170, 788], [212, 792]], 2, 7, 12, { }); }
  const shade = (c, rx, ry, w) => { const a = arc(c, rx, ry, PI * 0.0, PI * 1.0); f.stroke(a, w, '#070507', { op: 0.6 }); };
  shade([264, 726], 120, 42, 26);
  // front of the middle turn: burnt below, rimed above
  len(arc([264, 702], 116, 39, PI * -0.03, PI * 1.03, 13).reverse(), [58, 61, 62, 61, 58], { caps: true, up: -1, hv: u => 0.02 + 0.16 * Math.sin(u * 14), z: 0.42 , rime: true, after: q => { split2(f, [q(0.34, -0.1), q(0.42, -0.42), q(0.5, -0.34), q(0.56, -0.66)], 3.2, { glowOp: 0.25 }); } });
  // finger bones caught between the turns, a ring still on one
  { const B = (a, b, w) => { const d = norm(sub(b, a)), n = [-d[1], d[0]], q = (t, v) => add(lerp(a, b, t), mul(n, v * w)); f.part([q(-0.05, -0.4), q(0.02, -0.66), q(0.2, -0.38), q(0.8, -0.34), q(0.96, -0.6), q(1.06, -0.3), q(1.06, 0.3), q(0.96, 0.6), q(0.8, 0.34), q(0.2, 0.38), q(0.02, 0.66), q(-0.05, 0.4)], { fill: '#cfc4a4', shadow: '#66583c', light: '#f5eed8', shade: 0.42, inkW: 1.5, inkHeavy: 2.6, hatch: false, cast: false }); };
    B([300, 728], [336, 712], 11); B([338, 711], [362, 706], 9); B([364, 706], [378, 712], 7.6); f.part([[345, 700], [353, 698], [356, 714], [348, 716]], { fill: '#8d8272', shadow: '#2c261f', light: '#e2d8c2', shade: 0.42, inkW: 1.4, inkHeavy: 2.2, hatch: false, cast: false }); B([290, 734], [316, 738], 9); }
  shade([260, 694], 90, 34, 24);
  // front of the top turn: ice
  len(arc([260, 668], 86, 31, PI * -0.03, PI * 1.03, 13).reverse(), [54, 56, 57, 56, 54], { caps: true, up: -1, hv: u => -0.66 + 0.12 * Math.sin(u * 12) + 1.7 * Math.pow(Math.abs(u - 0.5) * 2, 3.2), z: 0.42, rime: true, after: (q, L) => { // where it burns over: scales curling up black one by one ahead of the crust, a red edge under each, fewer the further in
    for (let i = 0; i < 90; i++) { const s = f.r() < 0.5 ? 0 : 1, k = f.r() ** 1.5 * 0.36, u = s ? 1 - k : k, v = -0.75 + f.r() * 1.7; if (f.r() < k * 2) continue; const c = q(u, v), a = q(u + 0.012, v), b = q(u - 0.02, v), l = q(u, v + 0.1), r = q(u, v - 0.1); f.flat([a, l, [...b, 1], r], k < 0.16 ? '#241915' : '#4b3a33', { stroke: '#0c0706', sw: 1.2 }); f.line([l, b, r], 1.5, f.r() < 0.6 ? '#d8641f' : '#7a2c12', { op: 0.9 }); void c; } } });
  Q.icicles(f, [[210, 720], [260, 726], [316, 716]], 4, 8, 18);

  // ================= the raised third
  const cutN = (p, d, r) => side(p, d, r);
  let nq; split(f, () => { const r = len(neckC, [58, 58, 56, 54, 52, 48, 43, 40, 38, 40], { up: -1, z: 0.3, hv: null, rime: true, per: 27, open: p => p[1] > 652 || p[0] > 362, after: (q, L) => { nq = q;
      // belly shields: the pale broad plates down the inside of the S
      const e = []; for (let i = 0; i <= 40; i++) e.push(q(i / 40, -0.52)); const b = []; for (let i = 40; i >= 0; i--) b.push(q(i / 40, -1.2)); f.flat([...e, ...b], '#d9d4c0', { op: 0.92 }); f.flat([...Array.from({ length: 41 }, (_, i) => q(i / 40, -0.8)), ...b], '#8f8a7c', { op: 0.75 }); for (let i = 0; i < 52; i++) { const u = i / 52; f.line([q(u, -0.5), q(u + 0.006, -0.78), q(u, -1.05)], 1.5, '#3a382f', { op: 0.85 }); } f.line(e, 1.5, INK, { op: 0.6 });
      // one plate broken out of the neck, raw under it
      f.flat(Z([q(0.44, 0.0), q(0.462, 0.2), q(0.49, 0.1), q(0.484, -0.2), q(0.455, -0.26)]), '#5a1f1a'); f.line(Z([q(0.44, 0.0), q(0.462, 0.2), q(0.49, 0.1), q(0.484, -0.2), q(0.455, -0.26), q(0.44, 0.0)]), 1.7, INK); f.part(Z([q(0.47, 0.24), q(0.5, 0.36), q(0.515, 0.18), q(0.495, 0.1)]), { fill: '#e6f0f3', shadow: ICE[3], light: '#fff', shade: 0.4, inkW: 1.5, inkHeavy: 2.4, hatch: false, cast: false }); } }); }, [
    ['neck_1', cutN([246, 564], [-0.86, 0.4], 30)], ['neck_2', [cutN([246, 564], [0.86, -0.4], 30), cutN([312, 446], [0.5, 0.9], 27)]], ['neck_3', cutN([312, 446], [-0.5, -0.9], 27)]]);
  f.bone('neck_1'); Q.icicles(f, [[214, 606], [262, 588]], 2, 9, 18); f.bone('neck_2'); Q.icicles(f, [[290, 566], [330, 538]], 3, 9, 20);
  // the arm ring, grown into: the body swells either side of it
  f.bone('neck_3'); { const u = 0.68, R = (du, v) => nq(u + du + 0.012 * (1 - v * v), v), row = du => [-1.1, -0.7, -0.25, 0.25, 0.7, 1.1].map(v => R(du, v)); const o = [...row(-0.017), ...row(0.017).reverse()]; f.stroke(row(-0.026), 9, '#0a0d14', { op: 0.6 }); f.part(o, { fill: '#77716a', shadow: '#1f1c1a', light: '#dcd5c6', shade: 0.42, inkW: 2, inkHeavy: 4, hatch: false, cast: false }); for (let i = 0; i < 9; i++) { const v = -1 + i * 0.25; f.stroke([R(-0.016, v - 0.08), R(0, v), R(0.016, v + 0.08)], 3.2, INK, { op: 0.85 }); f.line([R(-0.01, v + 0.08), R(0.006, v + 0.14)], 1.3, '#efe9da', { op: 0.8 }); } }

  // ================= the lower jaw, swung open; only the room between the jaws
  f.bone('jaw');
  const jF = pts => HF(pts).map((q, i) => { const r = add(JH, rot(sub(q, JH), 0.5)); return pts[i][2] ? [...r, 1] : r; });
  f.part(jF([[-0.28, 0.1], [0.0, 0.11], [0.3, 0.09], [0.44, 0.07], [0.42, 0.13], [0.1, 0.18], [-0.24, 0.18]]), { fill: '#8a4a44', shadow: '#36171a', light: '#cf938a', shade: 0.4, inkW: 1.4, cast: false, hatch: false });
  { const j = jF([[-0.38, 0.12], [-0.2, 0.16], [0.1, 0.145], [0.34, 0.11], [0.46, 0.075], [0.5, 0.11], [0.45, 0.17], [0.26, 0.235], [0.0, 0.28], [-0.24, 0.28], [-0.4, 0.22]]), d = f.part(j, { fill: ICE[2], shade: 0.1, inkW: 1.9, inkHeavy: 4.2, hatch: false, cast: false }); relief(f, d, E.bbox(j), [{ p: jF([[-0.3, 0.2], [0.1, 0.21], [0.42, 0.12]]), r: [10, 9, 6], h: 1 }], ['#f7f4e8', '#dcd8c8', '#aaa99f', '#6b6f73', '#353c46'], RO({ step: 2, hatch: 6, hl: 9 })); clipDraw(f, d, () => { for (let i = 0; i < 9; i++) f.line(jF([[-0.3 + i * 0.085, 0.13], [-0.29 + i * 0.085, 0.19]]), 1.1, INK, { op: 0.6 }); f.line(jF([[-0.36, 0.19], [0.0, 0.2], [0.4, 0.13]]), 1.2, INK, { op: 0.6 }); }); for (const [x, h] of [[0.36, 0.06], [0.28, 0.05], [0.2, 0.045]]) f.part(jF([[x - 0.016, 0.1], [x + 0.016, 0.098], [x - 0.02, 0.1 - h, 1]]), { fill: '#e8e0c4', shadow: '#6a5b3c', light: '#fffbe8', shade: 0.4, inkW: 1.1, inkHeavy: 1.6, hatch: false, cast: false }); }
  // the tongue: out, forked, hoar on the tips
  { const t = [...jF([[0.12, 0.1]]), [...HF([[0.52, 0.2]])[0]], HF([[0.7, 0.17]])[0]]; f.line(t, 6, INK); f.line(t, 3.6, '#7a2430'); for (const e of [[[0.7, 0.17], [0.82, 0.12], [0.93, 0.13]], [[0.7, 0.17], [0.81, 0.21], [0.9, 0.28]]]) { f.stroke(HF(e), 5.4, INK); f.stroke(HF(e), 3, '#7a2430'); const p = HF([e[2]])[0]; for (let i = 0; i < 5; i++) f.line([add(p, [-i * 3, 0]), add(p, [-i * 3 + 2, -5 + (i % 2) * 9])], 1.3, '#f4fafb'); } }
  // ================= the skull: flat, broad behind, a ridge of bone over the eye
  f.bone('head');
  f.part(HF([[-0.26, 0.08], [0.06, 0.04], [0.36, 0.0], [0.46, 0.04], [0.42, 0.09], [0.1, 0.12], [-0.22, 0.15]]), { fill: '#96524b', shadow: '#36171a', light: '#d49a90', shade: 0.42, inkW: 1.3, cast: false, hatch: false });
  const fang = (x, h, chip) => { f.part(HF([[x - 0.05, 0.03], [x + 0.05, 0.03], [x + 0.045, 0.1], [x - 0.04, 0.11]]), { fill: '#b06a62', shadow: '#4a2022', light: '#e0aaa0', shade: 0.4, inkW: 1.3, inkHeavy: 2, hatch: false, cast: false }); f.part(HF(chip ? [[x - 0.028, 0.09], [x + 0.03, 0.085], [x + 0.016, 0.09 + h * 0.5], [...[x + 0.012, 0.09 + h * 0.62], 1], [...[x - 0.022, 0.09 + h * 0.54], 1]] : [[x - 0.028, 0.09], [x + 0.03, 0.085], [x + 0.02, 0.09 + h * 0.5], [...[x - 0.05, 0.09 + h], 1], [x - 0.03, 0.09 + h * 0.5]]), { fill: '#e4dabb', shadow: '#7a683f', light: '#fffdf0', shade: 0.42, inkW: 1.4, inkHeavy: 2.2, hatch: false, cast: false }); };
  fang(0.33, 0.24, true); fang(0.24, 0.27, false); { const p = HF([[0.2, 0.36]])[0]; f.flat([add(p, [0, 0]), add(p, [2.6, 7]), add(p, [0, 11]), add(p, [-2.6, 7])], '#c9d39a'); f.line([add(p, [0, 0]), add(p, [2.6, 7]), add(p, [0, 11]), add(p, [-2.6, 7]), p], 1, INK); }
  { const o = HF([[-0.56, -0.16], [-0.4, -0.25], [-0.16, -0.275], [0.08, -0.265], [0.2, -0.25], [0.32, -0.175], [0.45, -0.12], [0.52, -0.05], [0.52, 0.02], [0.47, 0.065], [0.3, 0.045], [0.08, 0.075], [-0.14, 0.12], [-0.34, 0.16], [-0.5, 0.12], [-0.6, 0.0]]), d = f.part(o, { fill: ICE[2], shade: 0.1, inkW: 0, hatch: false, cast: false, gritOp: 0.25 });
    relief(f, d, E.bbox(o), [{ c: HF([[-0.2, -0.06]])[0], rx: 46, ry: 25, h: 24, a: hA }, { c: HF([[0.24, -0.06]])[0], rx: 36, ry: 16, h: 15, a: hA + 0.2 }, { c: HF([[-0.4, 0.05]])[0], rx: 22, ry: 13, h: 10, add: true }, { p: HF([[0.04, -0.2], [0.2, -0.2], [0.32, -0.13]]), r: [6, 7, 5], h: 1.1, add: true }, { p: HF([[-0.34, 0.09], [0.0, 0.05], [0.44, 0.02]]), r: [5, 5, 5], h: 0.9, add: true }, { c: HF([[0.2, -0.09]])[0], rx: 12, ry: 8, h: 7, add: true, k: -1 }], ICE, RO({ step: 1.8, hatch: 6, hl: 11, soft: 8 }));
    clipDraw(f, d, () => { // head shields and small scales
      for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const x = -0.54 + i * 0.066 + (r % 2) * 0.033, y = -0.22 + r * 0.055; if (x > 0.02 || y > 0.06) continue; f.line(HF([[x + 0.03, y - 0.024], [x - 0.014, y - 0.014], [x - 0.026, y + 0.006], [x - 0.008, y + 0.024], [x + 0.03, y + 0.03]]), 1.1, '#1f3245', { op: 0.75 }); if (f.r() < 0.4) f.line(HF([[x - 0.01, y], [x + 0.02, y]]), 1.2, '#fff', { op: 0.85 }); }
      for (let i = 0; i < 9; i++) { const x = -0.3 + i * 0.085, y = 0.1 - (i > 2 ? (i - 2) * 0.012 : 0) - (i > 6 ? 0.01 : 0); f.line(HF([[x, y - 0.052], [x + 0.008, y + 0.03]]), 1.2, INK, { op: 0.7 }); } f.line(HF([[-0.36, 0.06], [0.0, 0.022], [0.3, -0.002], [0.5, -0.004]]), 1.3, INK, { op: 0.65 });
      f.flat(HF([[-0.6, -0.12], [-0.34, -0.17], [-0.1, -0.13], [0.1, -0.11], [0.12, -0.06], [-0.1, -0.06], [-0.34, -0.05], [-0.6, 0.02]]), '#17151c', { op: 0.85 }); f.flat(HF([[-0.42, -0.26], [-0.24, -0.24], [-0.12, -0.27], [-0.2, -0.2], [-0.36, -0.2]]), '#17151c', { op: 0.8 });   // the dark bar behind the eye, half the V of the crown
      split2(f, HF([[-0.44, 0.1], [-0.3, 0.03], [-0.2, 0.08], [-0.06, 0.02]]), 3, { glowOp: 0.25 });
      for (let i = 0; i < 30; i++) { const p = HF([[-0.5 + f.r() * 0.9, -0.26 + f.r() * 0.05]])[0]; f.stroke([p, add(p, [1, 4]), add(p, [0, 8])], 2, '#f6fbfb', { op: 0.9 }); } });
    edges(f, dense(o, 5), p => p[0] < HF([[-0.48, 0]])[0][0], 1.9, 4.2); }
  // eye: copper, a slit, the brow shield cutting it off flat
  f.flat(HF([[0.1, -0.1], [0.16, -0.155], [0.25, -0.15], [0.31, -0.1], [0.26, -0.052], [0.16, -0.05]]), '#0b0807'); f.flat(HF([[0.135, -0.1], [0.175, -0.138], [0.24, -0.134], [0.275, -0.1], [0.24, -0.07], [0.17, -0.068]]), '#a8481a'); f.flat(HF([[0.15, -0.09], [0.2, -0.075], [0.25, -0.09], [0.23, -0.07], [0.18, -0.068]]), '#f0a040'); f.flat(HF([[0.2, -0.142], [0.216, -0.142], [0.22, -0.1], [0.21, -0.064], [0.198, -0.1]]), '#070303'); f.flat(ell(HF([[0.236, -0.122]])[0], 1.8, 1.5, 0, 6), '#fff4dc');
  f.part(HF([[0.06, -0.15], [0.14, -0.215], [0.26, -0.2], [0.36, -0.12], [0.33, -0.105], [0.25, -0.145], [0.15, -0.148], [0.09, -0.115]]), { fill: ICE[1], shadow: ICE[3], light: '#ffffff', shade: 0.42, maxShade: 4, inkW: 1.7, inkHeavy: 3, hatch: false, cast: false });
  f.flat(ell(HF([[0.44, -0.06]])[0], 3.2, 2.2, 0.3, 7), '#0b0f16'); f.line(HF([[0.4, -0.085], [0.44, -0.09], [0.48, -0.06]]), 1.3, INK, { op: 0.7 }); Q.icicles(f, HF([[-0.3, 0.17], [-0.14, 0.13]]), 2, 6, 13);
  return f;
}

module.exports = { heroes: [{ key: 'pit_adder', name: 'Pit Adder', tier: 'small', w: 600, h: 820, flip: true, build: pitAdder }] };
