// World XIV, the Blight Snails, redrawn (2026-12-23). "Slow. Very slow. They have all the time the garden has." A garden urn on
// its side, resting on its lip and the corner of its plinth, and a dozen snails on it, in it and round it. No two are
// the same: one rides another, one hangs off the lip by its foot, one is seen from behind going over, one has shut itself
// up, one has a hole clean through it, a small one eats a leaf to lace, and one is only a broken shell. Each lies along
// the stone it is on. Their stalks end in real eyes, too many of them. Bones as before. Built facing right.
'use strict';
const { K, E, INK, T2, rnd, clipDraw, soft, glow, rib, tidy, lens, strand, wildEye } = require('./kit_foe3');
const { unmade } = require('./unmade');
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig } = E;
const W = 680, H = 820, GY = 790;

function blightSnails() {
  const f = new Fig(K.foeBase(1441, { groundY: GY, grimeY: null, shadowTint: '#221a2a' }));
  const J = { urn: [482, 682], snail_6: [300, 566], snail_1: [404, 540], snail_2: [398, 470], snail_8: [500, 520], snail_5: [196, 640], snail_9: [420, 660], snail_10: [306, 712], snail_3: [566, 746], snail_7: [78, 768], snail_11: [420, 776], snail_4: [628, 770], snail_12: [250, 780] };
  for (const k in J) f.joint(k, J[k], k === 'urn' ? null : k === 'snail_2' ? 'snail_1' : 'urn');
  const st = '#97918a', stD = '#544e56', stDD = '#28232d', stL = '#d6d0c4', PINK = '#a3797f', LIL = '#857c98', GRN = '#8d8a70', BRN = '#7d6252', PAL_ = '#b3a89c';

  // ---- a snail on a surface: c where its foot rests under the shell, a the way it faces along the surface (0 to the right),
  // s its size, flip: mirrored so it goes left. o: col, turns, shell size, stalks [[angle, length]...], eyes, hole, galls, mould
  const snail = (c, a, s, o = {}) => {
    const m = o.flip ? -1 : 1, q = v => v.map(p => { const r = rot([p[0] * s * m, p[1] * s], a); return p[2] ? [c[0] + r[0], c[1] + r[1], 1] : [c[0] + r[0], c[1] + r[1]]; }), Q = p => q([p])[0], bc = o.body || '#8b8785', R0 = o.shell || 25, up = o.head ?? 0.0;
    const slug = { fill: bc, shadow: '#3d3844', light: '#d3cec4', shade: 0.38, maxShade: 9 * s, inkW: 1.6, inkHeavy: 3.4, cast: true, castOp: 0.4 };
    // the foot: pressed flat, its edge rippling, a drying trail behind
    if (o.trail) { f.flat(q([[-46, 1], [-80, -2], [-116, 2], [-140, 1, 1], [-116, 6], [-70, 6], [-40, 4]]), '#c9c4b0', { op: 0.35 }); f.stroke(q([[-48, 2], [-80, 1], [-112, 4]]), 1.8, '#f0ecd8', { op: 0.6 }); }
    // stalks behind the head
    const hx = 37, hy = -9 - 12 * up, sk = o.stalks || [[-1.2, 28], [-0.72, 25]];
    const stalk = ([an, l], i) => { const b = [hx + 3 + (i % 3) * 2.4, hy - 7], t = add(b, [Math.cos(an) * l, Math.sin(an) * l]), md = add(lerp(b, t, 0.55), [Math.sin(an) * 3.4 * (i % 2 ? 1 : -1), -Math.cos(an) * 3.4 * (i % 2 ? 1 : -1)]); f.stroke(q([b, md, t]), 7.4 * s, INK); f.stroke(q([b, md, t]), 4.6 * s, i % 2 ? bc : mix(bc, '#3d3844', 0.3)); f.stroke(q([b, md, t].map(z => add(z, [0.8, -0.6]))), 1.5 * s, '#d3cec4', { op: 0.7 }); const e = Q(t), r = 5.4 * s * (o.er || 1); f.part(ell(e, r * 1.12, r, 0, 12), { fill: '#cfc7b2', shadow: '#6d6470', light: '#fbf6e6', shade: 0.42, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }); const g = o.look || [m * 0.42, 0.06]; f.flat(ell(add(e, [g[0] * r, g[1] * r]), r * 0.5, r * 0.54, 0, 9), ['#7a5a80', '#7a7240', '#5a6a70'][i % 3], { stroke: INK, sw: 1 }); f.flat(ell(add(e, [g[0] * r * 1.16, g[1] * r]), r * 0.22, r * 0.3, 0, 7), '#07060a'); f.flat(ell(add(e, [r * 0.2, -r * 0.36]), r * 0.17, r * 0.15, 0, 5), '#fff'); };
    sk.forEach((z, i) => { if (i >= Math.ceil(sk.length / 2)) stalk(z, i); });
    const bd = [[-52, 1, 1], [-38, -7], [-20, -13], [6, -16], [24, -15], [32, -20 - 12 * up], [42, -19 - 14 * up], [50, -11 - 13 * up], [51, -3 - 9 * up], [46, 3 - 3 * up], [40, 5], [18, 6], [0, 4.4], [-18, 6], [-36, 4]]; if (!o.shut) { f.part(q(bd), slug); clipDraw(f, q(bd), () => { f.stroke(q([[-46, 1], [-20, 1.4], [10, 0.4], [44, 1]]), 5 * s, '#3d3844', { op: 0.55 }); for (let i = 0; i < 26; i++) { const p = [rnd(f, -42, 48), rnd(f, -18, 0)]; f.flat(q(ell(p, rnd(f, 1.2, 2.8), rnd(f, 1, 2), 0.3, 7)), i % 2 ? '#d3cec4' : '#5a5460', { op: 0.6 }); } for (let i = 0; i < 9; i++) f.stroke(q([[-40 + i * 10, 5], [-38 + i * 10, 1], [-40 + i * 10, -3]]), 1.8 * s, '#3d3844', { op: 0.7 }); f.stroke(q([[27, -13], [36, -16 - 12 * up], [46, -12 - 12 * up]]), 2.6 * s, '#f0ebde', { op: 0.6 }); });
      f.stroke(q([[45, -4 - 8 * up], [49, -2 - 8 * up], [48, 1 - 6 * up]]), 2 * s, INK); for (const [x, y, l] of [[46, -2 - 8 * up, 8], [42, 0 - 6 * up, 7]]) { f.stroke(q([[x, y], [x + l * 0.7, y + 2], [x + l, y + 5]]), 4 * s, INK); f.stroke(q([[x, y], [x + l * 0.7, y + 2], [x + l, y + 5]]), 2.2 * s, bc); }
      for (const [x, y, r] of o.pox || [[20, -12, 2.6], [34, -9, 2.2], [-26, -7, 2.4]]) { f.part(q(ell([x, y], r, r * 0.9, 0, 8)), { fill: '#b7ad86', shadow: '#5d5444', light: '#efe8c4', shade: 0.4, inkW: 1.1, inkHeavy: 1.7, cast: false, hatch: false }); } }
    sk.forEach((z, i) => { if (i < Math.ceil(sk.length / 2)) stalk(z, i); });
    // the shell: a coil laid on its side, the last turn widening to the mouth low in front; ridged where it stopped growing
    const col = o.col || PINK, C = [-5, -9 - R0 * 0.94], tn = o.turns || 2.6, G = (t) => { const k = t / (tn * 6.283), r = R0 * Math.pow(k, 0.72); return [C[0] + Math.cos(t + 0.9 - tn * 6.283) * r * 1.06, C[1] + Math.sin(t + 0.9 - tn * 6.283) * r]; }, T = tn * 6.283;
    const outl = [...Array.from({ length: 27 }, (_, i) => G(T - 6.283 + i / 26 * 6.283)), [C[0] + R0 * 0.98, C[1] + R0 * 0.96], [C[0] + R0 * 0.6, C[1] + R0 * 1.12], [C[0] + R0 * 0.05, C[1] + R0 * 1.0]];
    const sh = { fill: col, shadow: mix(col, '#251c30', 0.66), light: mix(col, '#fff6e6', 0.5), shade: 0.42, maxShade: R0 * 0.5 * s, inkW: 1.9, inkHeavy: 4.4, castOp: 0.45 };
    f.part(q(outl), sh); clipDraw(f, q(outl), () => {
      for (let i = 0; i < 44; i++) { const t = T - i * 0.2, a0 = G(t), k = Math.max(0, t - 6.283), b0 = k > 0.4 ? G(k) : C, w = i % 5 === 0 ? 3 : 1.8; if (t < 1.2) break; f.stroke(q([a0, add(lerp(a0, b0, 0.45), mul(E.norm(sub(a0, C)), 1.6)), lerp(a0, b0, 0.94)]), w * s, i % 5 === 0 ? mix(col, '#1a1424', 0.72) : mix(col, i % 2 ? '#1a1424' : '#fff', 0.42), { op: i % 5 === 0 ? 0.75 : 0.5 }); }   // ridges across the turn
      for (let i = 0; i < 9; i++) { const t = rnd(f, T - 6, T), g = G(t), k = lerp(g, C, rnd(f, 0.05, 0.5)), r = rnd(f, 2.6, 6.4); f.flat(q(Array.from({ length: 9 }, (_, j) => [k[0] + Math.cos(j * 0.7) * r * rnd(f, 0.7, 1.3), k[1] + Math.sin(j * 0.7) * r * rnd(f, 0.6, 1.1)])), i % 2 ? (o.blot || LIL) : '#d6d0c4', { op: 0.55 }); }
      const sp = []; for (let t = 1.0; t <= T - 0.2; t += 0.24) { const g = G(Math.max(0.2, t)); sp.push(g); } f.line(q(sp.slice(0, Math.max(3, sp.length - 26))), 4 * s, mix(col, '#140e1c', 0.76)); f.line(q(sp.slice(0, Math.max(3, sp.length - 26)).map(z => add(z, [1.6, -2]))), 1.5 * s, mix(col, '#fff6e6', 0.45), { op: 0.45 });
      f.stroke(q([[C[0] - R0 * 0.1, C[1] - R0 * 0.84], [C[0] + R0 * 0.42, C[1] - R0 * 0.74], [C[0] + R0 * 0.8, C[1] - R0 * 0.36]]), 4.4 * s, '#fffaf0', { op: 0.55 }); });
    // the lip of it, pale, thick, the body coming out from under
    f.line(q([[C[0] + R0 * 1.02, C[1] + R0 * 0.5], [C[0] + R0 * 1.0, C[1] + R0 * 0.94], [C[0] + R0 * 0.6, C[1] + R0 * 1.12], [C[0] + R0 * 0.02, C[1] + R0 * 1.0]]), 6 * s, INK); f.line(q([[C[0] + R0 * 1.02, C[1] + R0 * 0.52], [C[0] + R0 * 1.0, C[1] + R0 * 0.94], [C[0] + R0 * 0.6, C[1] + R0 * 1.12], [C[0] + R0 * 0.04, C[1] + R0 * 1.0]]), 3.2 * s, mix(col, '#fff6e6', 0.55));
    if (o.shut) f.part(q([[C[0] + R0 * 0.98, C[1] + R0 * 0.5], [C[0] + R0 * 1.0, C[1] + R0 * 0.94], [C[0] + R0 * 0.6, C[1] + R0 * 1.1], [C[0] + R0 * 0.2, C[1] + R0 * 1.02], [C[0] + R0 * 0.4, C[1] + R0 * 0.66]]), { fill: '#c9c0a4', shadow: '#6d6456', light: '#f4eed6', shade: 0.4, inkW: 1.6, inkHeavy: 2.6, cast: false });
    for (const [x, y, r] of o.galls || []) { f.part(q(ell([C[0] + x * R0, C[1] + y * R0], r, r * 0.92, 0, 10)), { fill: mix(col, '#e8c0b8', 0.5), shadow: mix(col, '#251c30', 0.66), light: '#fbeee2', shade: 0.42, inkW: 1.4, inkHeavy: 2.6, cast: false, hatch: false }); f.flat(q(ell([C[0] + x * R0 + r * 0.3, C[1] + y * R0 - r * 0.34], r * 0.26, r * 0.2, 0, 6)), '#fff', { op: 0.85 }); }
    if (o.fuzz) for (let i = 0; i < 46; i++) { const t = rnd(f, -2.9, -0.7), r = R0 * rnd(f, 0.7, 1.02), p = [C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r]; f.stroke(q([p, [p[0] + rnd(f, -2, 2), p[1] - rnd(f, 3, 7)]]), 2 * s, i % 3 ? '#c9c4d6' : '#7d7690', { op: 0.85 }); }
    if (o.hole) unmade(f, Q([C[0] + o.hole[0] * R0, C[1] + o.hole[1] * R0]), o.hole[2] * s, o.hole[2] * 1.06 * s, 0.2);
    return { q, Q, C, R0 }; };

  // =========== the bed it fell in
  f.bone('urn');
  { const gd = [[30, 792, 1], [90, 780], [170, 774], [300, 778], [430, 773], [560, 778], [640, 790, 1], [560, 796], [480, 791, 1], [360, 799], [250, 792, 1], [130, 798]]; f.part(gd, { fill: '#2d2524', shadow: '#110d10', light: '#5d4e48', shade: 0.3, maxShade: 9, inkW: 0, cast: false, tex: 'mottle1441', texOp: 0.5 }); f.line(gd.slice(1, 6), 2, INK, { op: 0.6 }); }
  // dead stems still in its mouth and lying out of it
  for (const [p, w] of [[[[520, 690], [570, 640], [610, 560], [640, 540]], [5, 4, 3, 1.4]], [[[524, 700], [590, 690], [640, 640], [664, 646]], [5, 4, 3, 1.4]], [[[516, 720], [580, 740], [640, 736], [672, 752]], [4.4, 4, 3, 1.4]]]) strand(f, p, w, { col: '#5d5236', dk: '#1f1b12', lt: '#a89c68', knots: 0 });
  { const dl = (p, a, s) => { const q = frame(p, a, s); for (let i = 0; i < 7; i++) { const b = -1.5 + i * 0.5, e = [Math.cos(b) * 20, Math.sin(b) * 17]; f.part(q([[0, 0], [e[0] * 0.5 - e[1] * 0.26, e[1] * 0.5 + e[0] * 0.26], [e[0], e[1], 1], [e[0] * 0.5 + e[1] * 0.26, e[1] * 0.5 - e[0] * 0.26]]), { fill: i % 2 ? '#8f7d86' : '#6d5d68', shadow: '#2c2430', light: '#cbb8be', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }); } f.part(q(ell([0, 0], 5, 5, 0, 8)), { fill: '#5d5236', shadow: '#1f1b12', shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false, hatch: false }); }; dl([642, 536], 0.6, 1); dl([667, 644], 1.4, 0.8); }

  // =========== the urn. ax its axis, from the plinth to the lip; half widths along it
  const PRF = [[0, 0], [0, 78], [0.13, 78], [0.13, 60], [0.17, 52], [0.2, 36], [0.24, 30], [0.27, 40], [0.29, 46], [0.31, 44], [0.35, 62], [0.42, 92], [0.52, 112], [0.62, 116], [0.72, 104], [0.8, 92], [0.86, 94], [0.92, 112], [0.97, 138], [1, 150]], A0 = [100, 706], A1 = [520, 640], ad = E.norm(sub(A1, A0)), an = [ad[1], -ad[0]], AL = E.len(sub(A1, A0));
  const wAt = u => { u = Math.max(u, 1e-4); let i = 1; while (i < PRF.length - 1 && PRF[i][0] < u) i++; const a = PRF[i - 1], b = PRF[i], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0] || 1))); return a[1] + (b[1] - a[1]) * t; }, U = (u, v) => add(add(A0, mul(ad, u * AL)), add(mul(an, v * wAt(u)), mul(ad, 0.27 * wAt(u) * Math.sqrt(Math.max(0, 1 - v * v)) * (u > 0.16 ? 1 : 0)))), UP = (u, v) => add(add(A0, mul(ad, u * AL)), mul(an, v * wAt(u)));
  const urnP = []; for (let i = 0; i <= 50; i++) urnP.push(UP(i / 50, 1)); for (let i = 1; i < 12; i++) { const v = 1 - i / 6; urnP.push(U(1, v)); } for (let i = 50; i >= 0; i--) urnP.push(UP(i / 50, -1));
  const stone = { fill: st, shadow: stD, light: stL, shade: 0.02, maxShade: 6, inkW: 2.4, inkHeavy: 4.6, tex: 'mottle1441', texOp: 0.4 };
  f.part(urnP.map(p => p), Object.assign({ k: 0.6 }, stone));
  const line = (u, n = 14) => Array.from({ length: n + 1 }, (_, i) => U(u, 1 - 2 * i / n));
  clipDraw(f, E.smooth(urnP, true, 0.6), () => {
    // the round of it: dark underneath, broad light along the top
    const bd = (v0, v1, c, op) => f.flat([...Array.from({ length: 31 }, (_, i) => U(i / 30, v0)), ...Array.from({ length: 31 }, (_, i) => U(1 - i / 30, v1))], c, { op }); bd(-0.24, -1.2, stD, 0.75); bd(-0.6, -1.2, stDD, 0.7); bd(0.9, 0.48, stL, 0.5);
    for (let i = 0; i < 60; i++) { const u = 0.16 + i / 60 * 0.84; f.stroke([U(u, -0.12 - 0.1 * f.r()), U(u, -0.3), U(u, -0.5 - 0.1 * f.r())], 2, INK, { op: 0.45 }); }
    // the bowl cut into lobes, which run from the stem and close under the band
    for (let i = 0; i < 9; i++) { const v = 0.94 - i * 0.235, g = [0.33, 0.4, 0.5, 0.6, 0.7, 0.76].map(u => U(u, v * (u < 0.4 ? 0.96 : 1))); f.line(g, 9, stD, { op: 0.45 }); f.line(g, 3.6, stDD, { op: 0.8 }); f.line(g.map(p => add(p, [1, 4])), 1.8, stL, { op: 0.4 }); }
    for (let i = 0; i < 9; i++) { const v = 1.06 - i * 0.235, e = U(0.765, v), b = U(0.765, v - 0.23); f.stroke([e, add(lerp(e, b, 0.5), mul(ad, 9)), b], 5, stDD, { op: 0.85 }); }
    for (const [u, w, c] of [[0.8, 7, stDD], [0.815, 3, stL], [0.88, 5, stDD], [0.893, 2.4, stL], [0.31, 5, stDD], [0.2, 4, stDD], [0.955, 4, stDD]]) f.line(line(u), w, c, { op: 0.8 });
    // a band of cut leaves between the mouldings
    for (let i = 0; i < 8; i++) { const v = 0.9 - i * 0.25, p = U(0.85, v), q = frame(p, Math.atan2(ad[1], ad[0]) + v * 0.3, 0.9); f.flat(q([[-9, 0, 1], [-3, -6], [6, -5], [11, 0, 1], [6, 5], [-3, 6]]), stL, { stroke: stDD, sw: 2 }); f.line(q([[-7, 0], [9, 0]]), 1.6, stDD); }
    // moss in the lobes, damp, a crack from the lip to the stem and a piece out
    for (let i = 0; i < 150; i++) { const u = rnd(f, 0.3, 0.8), v = 0.62 + 0.3 * f.r() - 0.4 * (f.r() < 0.2 ? 1 : 0), p = U(u, v); f.stroke([p, add(p, [rnd(f, -2, 2), -6])], 2.6, i % 3 ? '#4f5a34' : '#8f9a58', { op: 0.75 }); }
    for (let i = 0; i < 40; i++) { const p = U(rnd(f, 0, 1), rnd(f, -1, 1)), l = rnd(f, 5, 18); f.stroke([p, add(p, [l * 0.5, -1.4]), add(p, [l, 1])], 1.8, i % 2 ? stD : stL, { op: 0.6 }); }
    const jag = (P, w) => { const o = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 5; j++) o.push(add(lerp(P[i], P[i + 1], j / 5), [rnd(f, -3, 3), rnd(f, -4, 4)])); o.push(P[P.length - 1]); f.stroke(o, w, INK); f.line(o.map(p => add(p, [1.4, 2.4])), 1.4, stL, { op: 0.6 }); }; jag([U(0.99, 0.3), U(0.9, 0.36), U(0.84, 0.22), U(0.74, 0.3), U(0.66, 0.18), U(0.6, 0.24)], 4.6); jag([U(0.74, 0.3), U(0.71, 0.44), U(0.66, 0.52)], 3); });
  // the plinth is square: its long face toward us, the end of it in shade
  { const p = [UP(0, 1), UP(0.14, 1), UP(0.14, -1), UP(0, -1)].map(z => [...z, 1]), bk = p.map(z => [z[0] - 17, z[1] + 9, 1]); f.part([p[0], p[3], bk[3], bk[0]], { fill: stD, shadow: stDD, light: '#7d767c', shade: 0.24, inkW: 2.2, inkHeavy: 4 }); f.part(p, Object.assign({}, stone, { shade: 0, maxShade: 1 })); const pl = 'M' + p.map(z => z[0] + ',' + z[1]).join('L') + 'Z'; clipDraw(f, pl, () => { f.flat([UP(-0.02, -0.2), UP(0.16, -0.12), UP(0.16, -1.2), UP(-0.02, -1.2)], stD, { op: 0.8 }); f.flat([UP(-0.02, -0.66), UP(0.16, -0.6), UP(0.16, -1.2), UP(-0.02, -1.2)], stDD, { op: 0.7 }); f.stroke([UP(0.02, 0.9), UP(0.07, 0.93), UP(0.12, 0.9)], 7, stL, { op: 0.8 }); f.line([UP(0.112, 1), UP(0.112, -1)], 3, stDD, { op: 0.8 }); f.line([UP(0.122, 1), UP(0.122, -1)], 1.8, stL, { op: 0.6 }); for (let i = 0; i < 26; i++) { const z = UP(rnd(f, 0, 0.14), rnd(f, -1, 1)); f.stroke([z, add(z, [rnd(f, 3, 9), rnd(f, -2, 2)])], 1.8, i % 2 ? stDD : stL, { op: 0.6 }); } for (let i = 0; i < 40; i++) { const z = UP(rnd(f, 0, 0.14), rnd(f, -1, -0.5)); f.stroke([z, add(z, [0, -6])], 2.6, i % 3 ? '#4f5a34' : '#8f9a58', { op: 0.7 }); } f.flat([UP(0, 0.5), UP(0.03, 0.42), UP(0.02, 0.28), UP(0, 0.2)].map(z => [...z, 1]), stDD, { stroke: INK, sw: 1.6 }); }); }
  // the mouth, and the dark in it
  { const M = (k, dx = 0) => Array.from({ length: 30 }, (_, i) => { const t = i / 30 * 6.283; return add(add(A1, mul(ad, dx)), add(mul(an, Math.cos(t) * 150 * k), mul(ad, Math.sin(t) * 40 * k))); }); f.part(M(1), { fill: '#b7b0a6', shadow: stD, light: '#efe9dc', shade: 0.1, maxShade: 8, inkW: 2.4, inkHeavy: 4.4, tex: 'mottle1441', texOp: 0.3 }); const inn = M(0.84, -2); f.part(inn, { fill: '#2b252e', shadow: '#0a070c', light: '#5d5660', shade: 0.4, maxShade: 26, inkW: 2.2, inkHeavy: 3.4, cast: false }); clipDraw(f, inn, () => { f.flat(M(0.74, -14), '#141016'); f.flat(M(0.6, -26), '#070509'); });
    for (const [t, w] of [[0.5, 0.2], [2.7, 0.14], [4.9, 0.16]]) { const p = v => add(A1, add(mul(an, Math.cos(v) * 150), mul(ad, Math.sin(v) * 40))), i2 = v => add(A1, add(mul(an, Math.cos(v) * 134), mul(ad, Math.sin(v) * 36))); f.flat([[...p(t - w), 1], [...i2(t - w * 0.4), 1], [...i2(t + w * 0.5), 1], [...p(t + w), 1]], stD, { stroke: INK, sw: 1.6 }); } }

  // =========== the snails, far ones first
  f.bone('snail_6'); snail([284, 603], -0.2 + Math.PI * 0, 0.82, { flip: true, col: LIL, blot: PINK, shell: 26, stalks: [[-1.5, 26], [-0.9, 30], [-0.5, 20]], galls: [[0.2, -0.86, 4.6]] });
  f.bone('snail_1'); snail([404, 549], -0.12, 1.34, { col: PINK, shell: 30, turns: 3.0, stalks: [[-1.5, 30], [-1.06, 36], [-0.62, 30], [-0.2, 20]], galls: [[-0.5, -0.86, 5.4], [-0.16, -1.0, 4]], fuzz: true, trail: true, up: 0.4 });
  f.bone('snail_2'); snail([392, 462], -0.3, 0.72, { col: '#a3a08c', blot: '#8d9a72', shell: 24, head: 0.5, stalks: [[-1.7, 24], [-1.1, 30], [-0.5, 24]], look: [0.3, 0.3] });
  f.bone('snail_8'); snail([514, 517], 0.52, 0.95, { col: GRN, blot: LIL, shell: 25, head: 0.1, stalks: [[-0.9, 24], [-0.4, 30], [0.1, 24], [-1.4, 18]], hole: [0.56, -0.5, 6.4] });
  f.bone('snail_5'); snail([176, 634], 0.16, 0.86, { flip: true, col: BRN, blot: PINK, shell: 24, head: 0.6, stalks: [[-1.4, 26], [-0.8, 22]], trail: true });
  // on the side of the bowl, seen from above as it climbs
  f.bone('snail_9'); snail([414, 668], -1.0, 1.02, { col: '#a58ea6', blot: '#d6b8ba', shell: 28, stalks: [[-1.1, 26], [-0.5, 32], [0.0, 24]], galls: [[0.5, -0.6, 4.4], [0.68, -0.3, 3.4]], trail: true });
  f.bone('snail_10'); { const r = snail([290, 720], 0.34, 0.8, { col: '#8a8296', shell: 25, shut: true, stalks: [], fuzz: true, blot: PINK }); void r; }
  // coming out of the mouth over the lip
  f.bone('snail_3'); snail([548, 762], 0.3, 1.16, { col: PINK, blot: '#8d9a72', shell: 27, turns: 2.8, head: 0.5, stalks: [[-1.4, 30], [-0.9, 36], [-0.4, 30], [0.0, 20], [-1.9, 20]], galls: [[-0.6, -0.72, 5]] });
  f.bone('snail_4'); snail([640, 786], 0.02, 0.74, { col: LIL, blot: '#d6d0c4', shell: 26, head: 0.2, stalks: [[-1.3, 26], [-0.7, 28]], hole: [-0.6, -0.44, 6] });
  f.bone('snail_7'); snail([72, 788], 0.0, 0.92, { flip: true, col: PINK, blot: LIL, shell: 26, head: 0.3, stalks: [[-1.6, 22], [-1.1, 32], [-0.6, 26]], trail: false, galls: [[0.1, -0.92, 4.4]] });
  f.bone('snail_11'); snail([412, 790], 0.0, 0.9, { col: BRN, blot: '#c9b0a8', shell: 25, turns: 2.4, stalks: [[-1.2, 22], [-0.7, 30], [-0.2, 20]], trail: true, fuzz: true });
  // the small one, on a leaf it has eaten to lace
  f.bone('snail_12');
  { const q = frame([238, 784], -0.06, 1), lf = q([[-62, 6, 1], [-40, -10], [-8, -18], [30, -14], [58, 2, 1], [34, 10], [0, 13], [-36, 12]]); f.part(lf, { fill: '#5d6a3c', shadow: '#232a18', light: '#a3ab68', shade: 0.36, inkW: 1.8, inkHeavy: 3.4, castOp: 0.4 }); clipDraw(f, lf, () => { f.line(q([[-60, 6], [0, -2], [56, 2]]), 2.6, '#232a18'); for (let i = 0; i < 7; i++) { f.line(q([[-44 + i * 15, 3 - i * 0.6], [-32 + i * 15, -15]]), 1.6, '#232a18', { op: 0.85 }); f.line(q([[-44 + i * 15, 3 - i * 0.6], [-34 + i * 15, 13]]), 1.6, '#232a18', { op: 0.85 }); } }); for (const [x, y, w, h] of [[-38, -2, 7, 4], [-22, -8, 6, 4], [-8, 5, 8, 3.4], [28, -7, 8, 4], [40, 3, 6, 3], [18, 6, 6, 3]]) f.flat(q([[x - w, y + 1, 1], [x - w * 0.3, y - h], [x + w * 0.7, y - h * 0.7, 1], [x + w, y + 1], [x + w * 0.2, y + h, 1]]), '#1a1518', { stroke: '#2f3820', sw: 1.6 }); }
  snail([232, 774], -0.05, 0.42, { col: '#c0a8a4', shell: 24, stalks: [[-1.3, 26], [-0.7, 24]], er: 1.2, pox: [] });
  // on the ground in front: the lead label off it, and what is left of one shell
  f.bone('urn');
  { const q = frame([330, 784], -0.16, 1); f.part(q([[-30, -13, 1], [16, -13, 1], [28, -2, 1], [16, 9, 1], [-30, 9, 1]]), { fill: '#767b84', shadow: '#2f323c', light: '#c0c6ce', shade: 0.34, inkW: 1.8, inkHeavy: 3.4 }); for (const y of [-6, 0, 5]) f.line(q([[-24, y], [-8, y - 1], [8 - y, y]]), 2, '#262932', { op: 0.85 }); f.flat(q(ell([20, -2], 2.6, 2.6, 0, 7)), '#17181f'); f.line(q([[20, -2], [32, -14], [44, -8]]), 2, '#a0a6b0'); }
  { const c = [152, 786]; const b = [[-22, 4], [-24, -10], [-12, -23], [6, -24, 1], [2, -14, 1], [14, -12, 1], [10, -2, 1], [20, 5]].map(p => [c[0] + p[0], c[1] + p[1], p[2] || 0]); f.flat([[c[0] - 16, c[1] + 3], [c[0] - 14, c[1] - 12], [c[0] - 2, c[1] - 17], [c[0] + 8, c[1] - 6], [c[0] + 14, c[1] + 4]], '#120d14'); f.part(b, { fill: '#a88f96', shadow: '#4b3c4c', light: '#e6d4cf', shade: 0.4, inkW: 1.8, inkHeavy: 3.4 }); f.flat([[c[0] - 13, c[1] + 2], [c[0] - 10, c[1] - 10], [c[0], c[1] - 13], [c[0] + 4, c[1] - 6], [c[0] + 2, c[1] + 3]], '#241a26', { stroke: INK, sw: 1.6 }); f.stroke([[c[0] - 7, c[1]], [c[0] - 4, c[1] - 7], [c[0] + 2, c[1] - 7]], 3, '#8a7480'); for (const [x, y, a] of [[28, 4, 0.3], [36, 0, -0.5], [-32, 4, 1]]) f.part(frame(add(c, [x, y]), a, 1)([[-6, 2, 1], [0, -5, 1], [6, 0, 1], [1, 4, 1]]), { fill: '#a88f96', shadow: '#4b3c4c', light: '#e6d4cf', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false }); }
  // grass, dead, thinning outward
  for (let i = 0; i < 60; i++) { const x = i % 2 ? rnd(f, 20, 210) : rnd(f, 440, 670), l = rnd(f, 9, 30), b = rnd(f, -11, 11), y = rnd(f, 786, 798); f.stroke([[x, y], [x + b * 0.3, y - l * 0.6], [x + b, y - l]], 2.8, i % 3 ? '#4b4838' : '#8a8560'); }
  return tidy(f);
}
module.exports = { build: blightSnails, heroes: [{ key: 'blight_snails', name: 'Blight Snails', tier: 'small', w: W, h: H, flip: true, build: blightSnails }] };
