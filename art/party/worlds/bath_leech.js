// World III, the Bath Leech, redrawn (2026-12-23, art/process/GRADING.md). "Grown fat on the bathers."
// A real leech, grown to a dog's size: a flat hind sucker holding the tiles, a sac of a body so full of blood that its paired gut shows
// dark through the stretched skin, then a neck that thins, rears and swings its mouth round. The mouth is a cup of pleated lip with three
// saw-edged jaws meeting in a Y, as leeches have. A bather's bangle has stayed on it, and the neck has grown round it.
// Sides: faces right; its back is up along the floor and to the left where it rears. Bones, names and parents as before.
'use strict';
const D = require('./kit_bathsB');
const { K, E, INK, pal, clip, plane, flesh, leather, tube, sweep, roundOff, runlet, R, BRONZE, sore, peel, blister } = D;
const { add, sub, mul, lerp, rot, mix, ell, norm, Fig } = E;

function bathLeech() {
  const f = new Fig(K.foeBase(307, { shadowTint: '#3a2030', mud: '#2a221e', grimeY: 9999 }));
  const p = pal('#bd8a84', { d: '#77424f', dd: '#40202f', l: '#f0cdbd' }), sk = pal('#cfa79a', { d: '#8a5660', dd: '#4a2430', l: '#f4e0d0' }), GUT = '#5c1c30', ST = '#6b4038';
  const ctrl = [[92, 766], [140, 740], [212, 712], [302, 703], [388, 680], [418, 622], [396, 552], [370, 486], [386, 426], [436, 398], [486, 414]], hw = [27, 40, 68, 83, 74, 56, 43, 35, 30, 27, 27];
  const B = sweep(ctrl, hw, 5), n = B.n, ix = ctrl.map(c => B.near(c)), cut = [0, 1, 3, 4, 5, 7, 9].map(i => ix[i]);   // where each bone begins
  const J = [[96, 772], [150, 750], [302, 730], [396, 672], [406, 596], [370, 486], [444, 400]];
  ['seg_1', 'seg_2', 'seg_3', 'seg_4', 'seg_5', 'seg_6', 'head'].forEach((b, i, a) => f.joint(b, J[i], i ? a[i - 1] : null));
  f.bone('root'); f.flat(ell([270, 788], 224, 12, 0, 24), '#2b2a2e', { op: 0.42 }); f.stroke([[330, 790], [420, 793], [520, 789]], 5, '#7a4450', { op: 0.35 }); f.stroke([[40, 788], [90, 793], [170, 790]], 4, '#cdbfb8', { op: 0.3 });

  // the ringed outline: each ring stands out a little, every fifth a little more
  const ring = Math.max(2, 1), wv = i => 1 + 0.028 * Math.abs(Math.sin(i / 2 * Math.PI / ring)) + (i % 10 === 5 ? 0.012 : 0), out = v => B.C.map((_, i) => B.at(i, v * wv(i))), P = out(1), Q = out(-1), poly = [...P, ...Q.slice().reverse()];
  const paint = () => {
    f.part(poly, flesh(f, p, { shade: 0, hi: 0, hatch: false, inkW: 0, inkHeavy: 0, castOp: 0.4, k: 0.8 }));
    clip(f, E.smooth(poly, true, 0.8), () => {
      // belly paler than back
      f.flat(B.band(0, n - 1, -0.2, -1.2), sk.c, { op: 0.45 }); f.flat(B.band(0, n - 1, z => 0.3 + 0.06 * Math.sin(z), 1.2), '#8d5450', { op: 0.5 });
      // the gut, in pairs of pouches, seen through the skin where it is stretched
      for (let i = ix[1] + 2, k = 0; i < ix[6]; i += 5, k++) { const t = Math.min(1, Math.sin(Math.PI * (i - ix[1]) / (ix[6] - ix[1])) * 1.3); for (const s of [1, -1]) { const a = s > 0 ? 0.36 : -0.52, q = [B.at(i, -0.08), B.at(i + 1, s > 0 ? 0.2 : -0.3), B.at(i + 2.6, a * 1.15 * (0.7 + 0.3 * t)), B.at(i + 4.2, a * (0.75 + 0.35 * t)), B.at(i + 4, s > 0 ? 0.12 : -0.24), B.at(i + 4.6, -0.08)]; f.flat(q, GUT, { op: 0.18 + 0.34 * t }); f.flat(q.map(z => lerp(q[2], z, 0.6)), GUT, { op: 0.2 * t }); } }
      f.stroke(B.C.slice(ix[1], ix[8]).map((_, i) => B.at(i + ix[1], -0.08)), 13, GUT, { op: 0.42 });
      roundOff(f, B, p, 0, n - 1, { lit: 0.3, glint: 0 });
      // the drawing on its back: two broken lines of rust, a dark spot to every other ring between them
      for (let i = 3; i < n - 6; i += 2) { const w = B.W[i]; for (const [v, k] of [[0.5, 0.12], [0.8, 0.09]]) if (f.r() > 0.12) f.flat([B.at(i - 0.7, v - k * R(f, 0.5, 1)), B.at(i + 0.8, v - k * R(f, 0.6, 1)), B.at(i + 0.9, v + k * R(f, 0.5, 1)), B.at(i - 0.6, v + k * R(f, 0.6, 1.1))], ST, { op: 0.62 }); if (i % 10 === 5) f.flat(ell(B.at(i, 0.65), w * 0.055, w * 0.075, 0, 7), '#24141a', { op: 0.75 }); }
      // the rings themselves: they wrap the round, bowed toward the head
      for (let i = 1; i < n - 1; i += 2) { const w = B.W[i], bw = w / 5 * 0.24, big = (i % 10) === 1, l = [-1, -0.8, -0.45, 0, 0.45, 0.8, 1].map(v => B.at(i + bw * Math.sqrt(1 - v * v * 0.98), v)); const inner = (m, z) => m; f.line(l, big ? 2 : 1.3, '#3a1a28', { op: big ? 0.72 : 0.5 }); f.line(l.slice(1, 6).map((z, k) => add(z, mul(norm(sub(B.C[Math.min(n - 1, i + 2)], B.C[i])), 2.4))), big ? 1.8 : 1.1, p.l, { op: big ? 0.5 : 0.34 }); }
      // wet light on the crests
      for (let i = 6; i < n - 4; i += 2) { const L = norm(f.o.light), s = (B.N[i][0] * L[0] + B.N[i][1] * L[1]), sg = s > 0 ? 1 : -1; if (Math.abs(s) < 0.35 || f.r() < 0.3) continue; const v = sg * (0.5 + R(f, -0.06, 0.06)), d = R(f, 0.07, 0.2); f.stroke([B.at(i + 0.6, v - d), B.at(i + 1, v), B.at(i + 0.7, v + d)], R(f, 2.4, 4.6), '#fff4ea', { op: 0.8 }); }
    });
    f.line(P, 2, INK, { k: 0.8 }); f.line(Q, 3.2, INK, { k: 0.8 });
  };
  const names = ['seg_1', 'seg_2', 'seg_3', 'seg_4', 'seg_5', 'seg_6'], i0 = f.out.length; paint(); const art = f.out.splice(i0).join('\n');
  // hind sucker: a foot like a limpet's, gripping
  names.forEach((b, i) => { const a = cut[i], e = i < 5 ? cut[i + 1] : ix[10], ov = j => Math.round(B.W[j] / 5 * 0.62), lo = i ? Math.max(0, a - ov(a)) : 0, hi = Math.min(n - 1, e + (i < 5 ? ov(e) : 0)), id = f.id('sg'), rd = z => { const u = i && z < a ? (a - z) / (a - lo + 0.4) : i < 5 && z > e ? (z - e) / (hi - e + 0.4) : 0; return 1.12 * Math.sqrt(Math.max(0, 1 - u * u)); }, g = B.band(lo, hi, rd, z => -rd(z), 1); f.defs.push(`<clipPath id="${id}"><path d="M${g.map(q => q.map(v => v.toFixed(1)).join(',')).join('L')}Z"/></clipPath>`); f.bone(b); f.raw(`<g clip-path="url(#${id})">${art}</g>`); });

  f.bone('seg_1'); { const s = [[50, 790], [44, 779], [50, 763], [66, 744], [86, 735], [106, 744], [120, 760], [136, 772], [142, 782], [138, 790], [96, 793]]; f.part(s, flesh(f, p, { maxShade: 9 })); clip(f, s, () => { for (const [x0, x1] of [[56, 70], [70, 79], [88, 90], [104, 100], [120, 109], [132, 118]]) { const q = [[x0, 791], [lerp([x0], [x1], 0.45)[0], 777], [x1, 748]]; f.stroke(q, 3, p.dd, { op: 0.65 }); f.stroke(q.map(z => add(z, [5, 0])), 2.4, p.l, { op: 0.55 }); } }); f.line([[48, 789], [66, 792], [96, 793], [126, 792], [140, 789]], 3.4, INK); }
  // ---- what has happened to it
  f.bone('seg_3'); { const c = B.at(ix[3] + 3, 0.35); sore(f, [add(c, [-8, -30]), add(c, [7, -34]), add(c, [15, -14]), add(c, [12, 10]), add(c, [2, 20]), add(c, [-9, 6]), add(c, [-13, -14])], sk, { dir: [0.1, 1], amp: 4 }); peel(f, add(c, [-9, 10]), add(c, [11, 11]), 40, sk, { lean: -6 }); }
  f.bone('seg_2'); blister(f, [[196, 690, 8], [210, 684, 5], [184, 700, 4.5]], sk);
  f.bone('seg_4'); { const c = B.at(ix[5] - 1, 0.5); blister(f, [[c[0], c[1], 7], [c[0] + 9, c[1] + 10, 5]], sk); }
  // the bangle, sunk in a waist of its own making
  f.bone('seg_5'); { const i = ix[7] - 5, w = B.W[i], q = v => B.at(i + 2.6 * Math.sqrt(Math.max(0, 1 - v * v)), v), l = [-1.02, -0.82, -0.55, -0.27, 0, 0.27, 0.55, 0.82, 1.02].map(q); for (const [o, op] of [[-9, 0.55], [9, 0.45]]) f.stroke(l.map(z => add(z, mul(norm(sub(B.C[i + 1], B.C[i - 1])), o))), 8, p.dd, { op }); const b = tube(l, [11, 13, 14, 15, 15, 15, 14, 13, 11]); f.part(b, leather(f, BRONZE, { inkW: 1.5, inkHeavy: 2.8, castOp: 0.6, maxShade: 4 })); f.stroke(l.slice(1, 6).map(z => add(z, [1, -3.4])), 3.4, '#f4dca4', { op: 0.85 }); for (let k = 1; k < 8; k++) f.line([add(l[k], [-1.5, -6]), add(l[k], [0.6, 0]), add(l[k], [-1, 6])], 1.4, BRONZE.dd, { op: 0.8 }); f.flat(ell(l[1], 3, 2.4, 0, 7), '#5f8a78', { op: 0.7 }); f.flat(ell(add(l[4], [2, 3]), 3.4, 2, 0, 7), '#5f8a78', { op: 0.7 }); }

  // ================================================================ the head: lip and jaws
  f.bone('head');
  { const lo = ix[9] - 4, rh = z => 1.12 * Math.sqrt(Math.max(0, 1 - (Math.max(0, ix[9] + 1 - z) / 5.4) ** 2)), g = B.band(lo, n - 1, rh, z => -rh(z), 1), id = f.id('sg'); f.defs.push(`<clipPath id="${id}"><path d="M${g.map(q => q.map(v => v.toFixed(1)).join(',')).join('L')}Z"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${art}</g>`);
    for (const [k, v] of [[8, 0.86], [6, 0.6], [4, 0.34]]) f.flat(ell(B.at(n - k, v), 2.4, 2, 0, 6), '#140a10');   // its eyes: specks along the brow, nothing more
    const M = [500, 420], a = 0.42, F = q => q.map(z => { const r = add(M, rot([z[0], z[1]], a)); return z[2] ? [...r, 1] : r; });
    // the cup, turned a third toward us: a fat upper lip, the lower one curled back
    const cup = [[-26, -26], [-10, -42], [12, -46], [30, -34], [38, -12], [37, 14], [28, 36], [10, 46], [-10, 42], [-24, 27], [-20, 0]]; f.part(F(cup), flesh(f, p, { fill: '#b57c78', maxShade: 13, inkW: 1.8, inkHeavy: 3.2 }));
    clip(f, F(cup), () => { plane(f, F([[-10, -38], [12, -43], [28, -33], [34, -16], [22, -26], [4, -32]]), p.l, 0.7); for (let i = 0; i < 13; i++) { const t = -2.3 + i * 0.42, u = [8 + Math.cos(t) * 22, Math.sin(t) * 31], v = [6 + Math.cos(t) * 35, Math.sin(t) * 48]; f.stroke(F([u, lerp(u, v, 0.5), v]), 3.4, p.dd, { op: 0.5 }); const w = rot([4, 3], 0.4); f.stroke(F([add(u, w), add(lerp(u, v, 0.5), w), add(v, w)]), 2.2, p.l, { op: 0.4 }); } });
    const inn = [[-2, -30], [14, -33], [26, -20], [30, 2], [25, 22], [12, 32], [-3, 28], [-10, 12], [-11, -12]]; f.part(F(inn), { fill: '#6f2632', shadow: '#2c0c16', light: '#a8494a', shade: 0.4, maxShade: 9, inkW: 1.6, inkHeavy: 2.6, cast: false, hatch: false });
    // three jaws: each a fleshy ridge with a row of teeth along its edge, closing on one another
    for (const [t, l] of [[-1.72, 32], [0.3, 23], [2.3, 33]]) { const o = [9, 0], d = [Math.cos(t) * 0.72, Math.sin(t)], nn = norm([-d[1], d[0]]), e = add(o, mul(d, l)), j = [add(o, mul(d, 3)), add(lerp(o, e, 0.45), mul(nn, 9)), add(e, mul(nn, 12.5)), add(e, mul(d, 1.5)), add(e, mul(nn, -12.5)), add(lerp(o, e, 0.45), mul(nn, -9))]; f.part(F(j), { fill: '#b5605c', shadow: '#5c1e2a', light: '#e8a090', shade: 0.4, maxShade: 5, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false });
      for (let i = 0; i < 7; i++) { const c = add(o, mul(d, 4 + (l - 6) * i / 6.5)), h = 5.4 - Math.abs(i - 3) * 0.6 + R(f, -0.6, 0.6); f.flat(F([[...add(c, mul(d, -1.7)), 1], [...add(c, add(mul(nn, h * (i % 2 ? 1 : -1)), mul(d, R(f, -0.6, 0.6)))), 1], [...add(c, mul(d, 1.7)), 1]]), '#e6dcc0', { stroke: INK, sw: 0.8 }); } f.stroke(F([add(e, mul(nn, -4)), lerp(e, o, 0.3), lerp(e, o, 0.6)]), 1.8, '#ffd8c8', { op: 0.6 }); }
    // what it was at before we came
    f.stroke(F([[14, 32], [19, 40], [24, 47]]), 7, '#7a1420', { op: 0.9 }); const b0 = F([[22, 44]])[0]; f.stroke([b0, add(b0, [2, 12]), add(b0, [-1, 26])], 5, '#7a1420'); f.stroke([add(b0, [1, 4]), add(b0, [2.4, 11]), add(b0, [0.6, 20])], 1.6, '#d0605c', { op: 0.8 }); const b1 = F([[30, 30]])[0]; f.stroke([b1, add(b1, [1, 9]), add(b1, [0, 20])], 2.4, '#cbb8b0', { op: 0.7 }); }
  f.bone('root'); return f;
}
module.exports = { bathLeech, heroes: [{ key: 'bath_leech', name: 'Bath Leech', tier: 'small', w: 600, h: 820, flip: true, build: bathLeech }] };
