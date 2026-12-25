// The abbey's crypt, the Ossuary Grub, redrawn (2026-12-22, to art/process/GRADING.md). "It has eaten its way through the old
// ossuary, shelf by shelf. It comes up under whoever stands furthest back." A chafer grub grown as thick as a man, and drawn
// as one: a fat, slack, half-transparent body in folds, the dark meal showing through the skin of its lower rings, a hard
// brown head capsule with crossing jaws, three pairs of small clawed legs behind it, a row of breathing slits down its side.
// It has gone through three hundred years of the abbey's dead: a rosary has caught round it, a skull has gone up on its
// back like a cap, and it is still busy with a shin bone.
//   One outline for the whole body, shared out to the segments. `sunk` is its Block pose, down among the bones. Bones as before.
'use strict';
const K = require('../kit');
const Q = require('./kit_foe2');
const { E, INK, foeBase } = K;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const { clip, tube, longBone, skull, split, side, spline, BONE } = Q;
const GY = 790, cx = 262;

function heap(f, h, front, seed) { // the bones it lives in: laid like a fallen shelf, long ones across, skulls where they rolled
  const r = E.rng(seed), dim = front ? null : { c: '#8f8468', d: '#40372a', l: '#b9ad8a', dd: '#1e180f' }, B = (x0, y0, x1, y1, w, o = {}) => longBone(f, [x0, y0], [x1, y1], w, Object.assign({ c: dim }, o)), S = (x, y, a, s, o = {}) => skull(f, [x, y], a, s, Object.assign({ c: dim }, o));
  if (!front) {
    f.flat([[40, 786], [70, 726], [120, 690], [170, 662], [230, 650], [300, 652], [360, 676], [420, 704], [470, 742], [506, 786]].map(q => [q[0], GY - (GY - q[1]) * h / 140]), '#1b130c', { stroke: INK, sw: 3 });
    for (const b of [[60, 770, 150, 690, 13], [92, 716, 190, 676, 12], [330, 668, 430, 716, 13], [380, 700, 482, 770, 12], [110, 740, 60, 706, 11], [420, 738, 470, 700, 11]]) B(...b); S(116, 708, -0.3, 58, { m: -1 }); S(404, 690, 0.35, 56, { view: 'front' }); S(356, 668, -0.1, 50, {}); return;
  }
  for (const b of [[36, 780, 132, 742, 14], [470, 742, 520, 782, 13], [330, 742, 460, 776, 14], [80, 744, 196, 778, 13], [214, 740, 330, 780, 13], [120, 716, 214, 742, 11], [340, 716, 424, 744, 12, { broken: true }], [150, 784, 262, 760, 12], [300, 786, 412, 758, 12], [440, 786, 536, 776, 12], [18, 788, 88, 784, 11]]) B(...b);
  // half a rib cage come down together
  for (let i = 0; i < 4; i++) { const x = 432 + i * 15, p = [[x, 758 + i * 5], [x + 12, 730 + i * 7], [x + 38, 726 + i * 9], [x + 52, 748 + i * 9]]; f.line(spline(p, 5), 8.4, INK); f.line(spline(p, 5), 5.4, '#b8ab88'); f.line(spline(p, 5).map(q => add(q, [0.6, -1.4])), 1.8, '#ebe0c0', { op: 0.8 }); }
  S(66, 752, -0.45, 64, { m: -1, jaw: false, crack: true }); S(178, 752, 0.2, 66, { view: 'front' }); S(296, 752, -0.12, 62, { m: 1 }); S(390, 762, 0.5, 58, { view: 'front', m: -1 });
  for (let i = 0; i < 9; i++) { const x = 40 + r() * 460, y = 778 + r() * 10; longBone(f, [x, y], [x + 18 + r() * 14, y - 6 + r() * 10], 6); }
}

function ossuaryGrub(sunk) {
  const f = new Fig(foeBase(sunk ? 9712 : 9702, { shadowTint: '#261c14', mud: '#2a2016', groundY: GY, grimeY: 730 }));
  const c = { c: '#b7aa86', d: '#6b5d45', l: '#e6dcb8', dd: '#3a2f22' }, MEAL = '#4d4132', HD = { c: '#6e3f20', d: '#2c160b', l: '#b87a42', dd: '#160a05' };
  f.joint('heap', [cx, GY - 20]); f.bone('heap'); f.flat(ell([cx + 6, 788], 262, 13, 0, 22), '#120c08', { op: 0.55 }); heap(f, sunk ? 118 : 140, false, 5);
  const C = sunk ? [[92, 736], [168, 694], [252, 676], [330, 688], [392, 712]] : [[cx - 30, GY - 60], [cx - 56, GY - 150], [cx - 46, GY - 240], [cx - 4, GY - 314], [cx + 50, GY - 358], [cx + 104, GY - 370], [cx + 148, GY - 350]];
  const W = sunk ? [80, 112, 122, 112, 90] : [186, 180, 164, 146, 130, 116, 102], n = C.length - 1;
  let prev = 'heap'; for (let i = 0; i < n; i++) { f.joint('seg_' + (i + 1), C[i], prev); prev = 'seg_' + (i + 1); }
  const NK = C[n], HA = Math.atan2(NK[1] - C[n - 1][1], NK[0] - C[n - 1][0]) + (sunk ? 0.05 : 0.38), H = frame(add(NK, rot([-6, 0], HA)), HA, sunk ? 84 : 92);
  f.joint('head', NK, prev); if (!sunk) f.joint('jaw_f', H([[0.62, -0.24]])[0], 'head').joint('jaw_n', H([[0.6, 0.3]])[0], 'head');
  if (!sunk) { f.flat([[132, 734], [150, 712], [210, 700], [280, 702], [330, 718], [344, 738], [300, 756], [180, 758]], '#0a0604', { stroke: INK, sw: 2.4 }); }

  // ---- body: each ring bulges and laps the one before it, slacker on the belly
  const T0 = tube([sunk ? [48, 806] : [cx - 14, GY - 16], ...C], [W[0] * (sunk ? 0.5 : 0.96), ...W], { curve: true, steps: 12 }), per = 3; // rings per bone
  const ring = t => Math.abs(Math.sin(t * Math.PI * per / 2)), top = sunk ? -1 : 1; // rings of 2/3 bone
  const bulge = (t, v) => { const k = Math.pow(ring(t), 0.55); return v * (0.93 + 0.1 * k + (v * top < 0 ? 0.05 * k : 0)); };
  const at = (t, v) => T0.at(t, bulge(t, v)), L = [], R = []; for (let t = 0; t <= n + 1.0001; t += 0.055) { L.push(at(t, 1)); R.push(at(t, -1)); } const poly = [...L, ...R.reverse()];
  const lit = ((v) => v[0] * f.L[0] + v[1] * f.L[1] > 0 ? 1 : -1)(T0.normal(sunk ? 2 : 2)); // the side facing the light
  const back = sunk ? -1 : 1; // + side is the outer curve (its back) when reared
  const B = (t0, t1, v0, v1, m = 12) => { const a = [], b = []; for (let i = 0; i <= m; i++) { const t = t0 + (t1 - t0) * i / m; a.push(at(t, v0)); b.push(at(t, v1)); } return [...a, ...b.reverse()]; };
  const draw = () => { const d = f.part(poly, { fill: c.c, shadow: c.d, light: c.l, shade: 0.06, maxShade: 12, inkW: 1.8, inkHeavy: 4.2, hatch: false });
    clip(f, d, () => {
      const tk = t => { const u = norm(sub(T0.at(Math.min(n + 1, t + 0.1), 0), T0.at(Math.max(0, t - 0.1), 0))), m = [-u[1], u[0]]; return m[0] * f.L[0] + m[1] * f.L[1]; }; // how the light falls at t on the + side
      for (let t = 0; t < n + 1; t += 0.11) { const l = tk(t), s = l > 0 ? -1 : 1, k = Math.min(1, Math.abs(l) * 1.6); f.flat(B(t - 0.01, t + 0.125, s * 0.2, s * 1.3, 2), c.d, { op: 0.62 * k }); f.flat(B(t - 0.01, t + 0.125, s * 0.62, s * 1.3, 2), c.dd, { op: 0.42 * k }); }
      // the meal, dark through the skin in the lower rings, thinning upward
      if (!sunk) { const p = [], q = []; for (let t = 0; t <= 4.4; t += 0.2) { const w = 0.5 * (1 - t / 4.7) * (0.8 + 0.3 * Math.sin(t * 4)); p.push(at(t, 0.1 + w)); q.push(at(t, 0.1 - w)); } f.flat([...p, ...q.reverse()], MEAL, { op: 0.4 }); const p2 = p.map((v, i) => lerp(v, at(i * 0.2, 0.1), 0.4)), q2 = q.map((v, i) => lerp(v, at((q.length - 1 - i) * 0.2, 0.1), 0.4)); f.flat([...p2, ...q2], MEAL, { op: 0.4 }); for (let i = 0; i < 26; i++) { const t = f.r() * 3.4; f.flat(ell(at(t, 0.1 + (f.r() - 0.5) * 0.6 * (1 - t / 4)), 2.5 + f.r() * 4.5, 1.6 + f.r() * 2, f.r() * 3, 7), i % 2 ? '#2e251a' : '#8f7f5c', { op: 0.6 }); } }
      for (let t = 1 / 1.5; t < n + 1; t += 2 / 3) { // a fold: deep crease, the shade under the lapping ring, the lit roll above it
        const bow = 0.12, line = (dt, a = -1.05, b = 1.05) => [a, a * 0.55, 0, b * 0.55, b].map(v => at(Math.max(0, Math.min(n + 1, t + dt - bow * (1 - v * v))), v));
        f.flat([...line(-0.02), ...line(-0.15).reverse()], c.dd, { op: 0.3 }); f.flat([...line(0), ...line(-0.075).reverse()], c.dd, { op: 0.45 }); f.stroke(line(0), 6, INK, { op: 0.9 }); f.line(line(0), 1.6, INK); f.flat([...line(0.05), ...line(0.2).reverse()], c.l, { op: 0.5 }); f.stroke(line(0.1, -0.7, 0.75), 4, '#f7efd2', { op: 0.55 });
        for (const [dt, a, b] of [[0.3, -0.95, -0.2], [0.42, 0.2, 0.95], [0.5, -0.9, -0.4]]) f.stroke(line(dt, a, b).slice(0, 5), 2.6, c.dd, { op: 0.45 });                                        // smaller wrinkles in the slack
        // a breathing slit low on the near side, its rim raised and rusty
        const q = at(t + 0.33, 0.5 * back * -0.2 + 0.36), u = norm(sub(at(t + 0.4, 0.4), at(t + 0.26, 0.4))), g = Math.atan2(u[1], u[0]); if (t > 0.9) { f.flat(ell(q, 9, 5.4, g + 1.2, 10), '#8d6a42', { op: 0.75 }); f.stroke([add(q, rot([-7, 0], g + 1.2)), q, add(q, rot([7, 0], g + 1.2))], 3.6, '#1c0f08'); f.stroke([add(q, rot([-6, -3.6], g + 1.2)), add(q, rot([0, -4.6], g + 1.2)), add(q, rot([6, -3.4], g + 1.2))], 1.8, '#e6dcb8', { op: 0.6 }); }
      }
      // dirt ground into it, scars from the shelves
      for (let i = 0; i < 70; i++) { const p = at(f.r() * (n + 1), f.r() * 1.9 - 0.95), r = 1 + f.r() * 2.6; f.flat(ell(p, r * 1.4, r, f.r() * 3, 6), i % 3 ? '#5e5038' : '#f0e6c6', { op: 0.45 }); }
      if (!sunk) for (const [t, v, l] of [[2.2, -0.5, 34], [3.5, 0.5, 26], [1.5, 0.5, 40]]) { const q = at(t, v), e = add(q, rot([l, 0], 0.7)), m = add(lerp(q, e, 0.5), [4, -4]); f.stroke([q, m, e], 6, '#8a6a4c', { op: 0.8 }); f.line([q, m, e], 1.5, '#3a2318'); f.stroke([q, m, e].map(z => add(z, [2, -3])), 2.4, '#f2e8c8', { op: 0.6 }); }
    }); };
  const cut = C.slice(1).map((p, i) => { const q = C[i + 2] || H([[0.4, 0]])[0]; return norm(sub(q, C[i])); }), J = C.map((p, i) => i ? p : p);
  const regs = []; for (let i = 0; i < n; i++) { const r = []; if (i) r.push(side(C[i], cut[i - 1], W[i] * 0.42)); if (i < n - 1) r.push(side(C[i + 1], mul(cut[i], -1), W[i + 1] * 0.42)); regs.push(['seg_' + (i + 1), r]); } split(f, draw, regs);
  // stiff hairs, few, from the crest of each ring
  for (let i = 0; i < (sunk ? 22 : 40); i++) { const t = 1 + f.r() * n * 0.98, k = Math.min(n, Math.max(1, Math.ceil(t - 0.001) - 0)), v = f.r() > 0.35 ? 1 : -1, p = at(t, v), nn = mul(T0.normal(t), v); f.bone('seg_' + Math.min(n, Math.max(1, Math.floor(t)))); f.stroke([add(p, mul(nn, -3)), add(p, add(mul(nn, 9), [1, -2])), add(p, add(mul(nn, 15 + f.r() * 10), [3, -1 + f.r() * 5]))], 1.9, '#5a3a20'); }

  if (!sunk) {
    // the skull it has worn since the third shelf, jammed in a fold of its back
    f.bone('seg_4'); { const q = at(4.05, -0.9); skull(f, add(q, [-8, -14]), -0.35, 70, { m: -1, jaw: false, crack: true, c: { c: '#b5a57c', d: '#54452e', l: '#e0d3ac', dd: '#231a10' } }); }
    // the rosary: box beads on a cord, bitten into the slack below, the cross hanging
    f.bone('seg_3'); { const p = [-1.0, -0.7, -0.35, 0, 0.35, 0.7, 1.0].map(v => add(at(2.98 - 0.16 * (1 - v * v), v), [0, 0])), s = spline(p, 4); f.stroke(s.map(q => add(q, [-2, 6])), 11, c.dd, { op: 0.55 }); f.line(s, 2.4, '#1c120a'); for (let i = 1; i < s.length - 1; i += 3) { const big = i % 12 === 1; f.part(ell(s[i], big ? 7 : 5.2, big ? 6.6 : 5, 0, 10), { fill: '#5a2e1c', shadow: '#210e07', light: '#b06c44', shade: 0.4, maxShade: 3, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false }); f.flat(ell(add(s[i], [1.4, -1.8]), 1.3, 1, 0, 5), '#e8b890', { op: 0.8 }); }
      const e = s[Math.floor(s.length * 0.3)]; for (let i = 1; i < 5; i++) f.flat(ell(add(e, [i * 0.6, i * 12]), 5, 5, 0, 9), '#5a2e1c', { stroke: INK, sw: 1.5 }); f.line([e, add(e, [2, 58])], 1.6, '#1c120a'); const x = add(e, [3, 60]); f.part([[-5, -4], [5, -4], [5, 10], [15, 10], [15, 19], [5, 19], [5, 40], [-5, 40], [-5, 19], [-15, 19], [-15, 10], [-5, 10]].map(q => [...add(x, q), 1]), { fill: '#7a5c34', shadow: '#2c1e0e', light: '#c49c60', shade: 0.35, maxShade: 4, inkW: 1.5, inkHeavy: 2.6, hatch: false }); }
    // three pairs of legs under the forepart: jointed, amber, each with its hook, the far ones darker
    for (const [t, l, sg] of [[5.05, 40, 5], [5.5, 44, 6], [5.95, 46, 6]]) { f.bone('seg_' + sg); const b = at(t, 0.86), dn = T0.normal(t); for (const far of [1, 0]) { const o = far ? [10, 2] : [0, 0], cc = far ? '#4a2a14' : '#8a5528', p = [add(b, o), add(add(b, o), add(mul(dn, l * 0.42), [10, 0])), add(add(b, o), add(mul(dn, l * 0.86), [2, 0])), add(add(b, o), add(mul(dn, l * 1.12), [-10, 2]))]; const TL = tube(p, [15, 11, 8, 2.4]); f.part(TL.poly, { fill: cc, shadow: '#24120a', light: '#cf9450', shade: 0.4, maxShade: 4, inkW: 1.4, inkHeavy: 2.6, cast: false, hatch: false }); for (const k of [1, 2]) f.line([TL.at(k, -1), TL.at(k, 1)], 1.8, INK, { op: 0.8 }); for (let i = 0; i < 4; i++) { const q = TL.at(0.4 + i * 0.5, 1); f.line([q, add(q, [6, 4])], 1.2, '#24120a'); } } }
  }

  // ---- the head: a capsule of horn, seamed down the middle, blind; feelers, then the mouth between two toothed jaws
  f.bone('head');
  const jaw = (piv, a, m, far) => { const G = frame(piv, a, sunk ? 74 : 82), p = [[-0.08, -0.17], [0.16, -0.2], [0.42, -0.13], [0.62, 0.02], [0.72, 0.2], [0.7, 0.34, 1], [0.58, 0.24], [0.52, 0.32, 1], [0.44, 0.18], [0.35, 0.24, 1], [0.26, 0.11], [0.1, 0.13], [-0.08, 0.14]].map(q => [q[0], q[1] * m, q[2] || 0].slice(0, q[2] ? 3 : 2)), d = f.part(G(p), { fill: far ? '#2e1a10' : '#4a2814', shadow: '#0f0704', light: '#a4683a', shade: 0.34, maxShade: 7, inkW: 1.6, inkHeavy: 3, hatch: false, cast: !far }); clip(f, d, () => { f.stroke(G([[0.0, -0.1 * m], [0.3, -0.1 * m], [0.54, 0.02 * m], [0.64, 0.18 * m]]), 5, far ? '#6e4224' : '#c98a50', { op: 0.75 }); f.flat(G([[0.5, 0.0], [0.8, 0.1 * m], [0.8, 0.4 * m], [0.4, 0.4 * m], [0.4, 0.14 * m]]), '#120805', { op: 0.55 }); }); };
  if (!sunk) f.bone('jaw_f'); jaw(H([[0.62, -0.24]])[0], HA - 0.32, 1, true);
  f.bone('head');
  f.flat(H([[0.46, -0.3], [0.74, -0.24], [0.84, 0.02], [0.76, 0.3], [0.46, 0.38]]), '#140806', { stroke: INK, sw: 2 });
  for (const [x, y, a, l] of [[0.66, -0.12, 0.35, 0.2], [0.72, 0.02, 0.0, 0.2], [0.68, 0.16, -0.3, 0.2]]) { const p = H([[x, y]])[0], e = add(p, rot([l * 90, 0], HA + a)); f.stroke([p, lerp(p, e, 0.5), e], 8, INK); f.stroke([p, lerp(p, e, 0.5), e], 5, '#a8713c'); }          // the soft mouthparts
  { const cp = [[-0.14, -0.5], [0.06, -0.62], [0.3, -0.58], [0.5, -0.42], [0.62, -0.2], [0.66, 0.0], [0.62, 0.22], [0.5, 0.44], [0.28, 0.58], [0.04, 0.6], [-0.14, 0.48], [-0.22, 0.2], [-0.24, -0.2]], d = f.part(H(cp), { fill: HD.c, shadow: HD.d, light: HD.l, shade: 0.12, maxShade: 10, inkW: 1.8, inkHeavy: 4, hatch: false });
    clip(f, d, () => { f.flat(H([[-0.3, 0.06], [0.2, 0.12], [0.7, 0.1], [0.7, 0.7], [-0.3, 0.7]]), HD.d, { op: 0.72 }); f.flat(H([[-0.3, 0.34], [0.2, 0.36], [0.6, 0.3], [0.6, 0.7], [-0.3, 0.7]]), HD.dd, { op: 0.6 }); f.flat(H([[-0.06, -0.46], [0.12, -0.52], [0.34, -0.44], [0.46, -0.28], [0.26, -0.26], [0.02, -0.32]]), HD.l, { op: 0.6 }); f.stroke(H([[0.02, -0.46], [0.2, -0.46], [0.36, -0.36]]), 5, '#f0bf86', { op: 0.7 });
      f.line(H([[-0.24, -0.06], [0.06, -0.08], [0.24, -0.1]]), 2.6, INK, { op: 0.8 }); f.line(H([[0.24, -0.1], [0.42, -0.24], [0.56, -0.28]]), 2.2, INK, { op: 0.75 }); f.line(H([[0.24, -0.1], [0.42, 0.06], [0.62, 0.1]]), 2.2, INK, { op: 0.75 });   // the forked seam it will split along
      f.stroke(H([[0.5, -0.36], [0.55, 0.0], [0.48, 0.38]]), 7, HD.dd, { op: 0.7 }); for (let i = 0; i < 26; i++) f.flat(ell(H([[-0.16 + f.r() * 0.66, -0.5 + f.r()]])[0], 1.4, 1.4, 0, 5), HD.dd, { op: 0.6 }); for (let i = 0; i < 9; i++) f.stroke(H([[-0.1 + f.r() * 0.5, 0.0 + f.r() * 0.4], [0.02 + f.r() * 0.5, 0.06 + f.r() * 0.4]]), 2, HD.dd, { op: 0.4 }); });
    f.flat(H([[-0.24, -0.46], [-0.1, -0.52], [-0.18, -0.2], [-0.17, 0.2], [-0.08, 0.5], [-0.24, 0.46], [-0.34, 0.0]]), c.dd, { op: 0.4 });
    for (const [y, a] of [[-0.42, -0.9], [0.42, 0.75]]) { const p = H([[0.4, y]])[0], q = add(p, rot([20, 0], HA + a)), e = add(q, rot([18, 0], HA + a * 0.4)), g = add(e, rot([9, 0], HA + a * 0.2)); f.line([p, q, e, g], 8.4, INK); f.line([p, q, e], 5.2, '#8a5528'); f.line([e, g], 4, '#cf9450'); for (const z of [q, e]) f.flat(ell(z, 3.4, 3.4, 0, 8), '#5e3618', { stroke: INK, sw: 1 }); }                          // feelers
    for (let i = 0; i < 10; i++) { const a = -2.4 + i * 0.5, p = H([[0.16 + Math.cos(a) * 0.42, Math.sin(a) * 0.56]])[0]; f.stroke([p, add(p, rot([9, 0], HA + a)), add(p, add(rot([17, 0], HA + a), [0, 3]))], 1.8, '#4a2c16'); } }
  // what it is eating
  if (!sunk) { const p = H([[0.86, 0.06]])[0]; longBone(f, add(p, rot([-6, -62], HA + 0.3)), add(p, rot([8, 44], HA + 0.3)), 15, { broken: true }); for (const [x, y, r] of [[26, 58, 4], [10, 70, 3], [36, 78, 2.6], [22, 92, 2]]) f.flat([[-r, 0], [0, -r], [r, 0.3], [0.2, r]].map(q => add(p, add(q, [x, y]))), '#d8ccaa', { stroke: INK, sw: 1.2 }); }
  if (!sunk) f.bone('jaw_n'); jaw(H([[0.56, 0.36]])[0], HA + 0.28, -1, false);

  // ---- the near side of the heap, over its foot
  f.bone('heap'); heap(f, 140, true, 11);
  if (!sunk) { longBone(f, [128, 730], [250, 700], 14); longBone(f, [318, 700], [226, 738], 13); longBone(f, [150, 700], [196, 752], 11, { broken: true }); skull(f, [336, 716], 0.25, 56, { m: 1, jaw: false }); }
  else { longBone(f, [120, 700], [236, 730], 13); longBone(f, [214, 716], [330, 746], 14); skull(f, [160, 706], -0.2, 54, { m: -1, jaw: false }); }
  for (let i = 0; i < 20; i++) { const x = 24 + i * 26 + f.r() * 12, r = 2 + f.r() * 3; f.flat([[-r, 1], [0, -r], [r, 0], [0.4, r * 0.7]].map(q => add([x, 786 + f.r() * 4], q)), i % 2 ? '#a89a76' : '#4a3c2a', { op: 0.85 }); }
  return f;
}
module.exports = { ossuaryGrub, heap, heroes: [{ key: 'ossuary_grub', name: 'Ossuary Grub', tier: 'small', w: 600, h: 820, flip: true, build: () => ossuaryGrub(false) }, { key: 'ossuary_grub_sunk', name: 'Ossuary Grub, sunk', tier: 'small', w: 600, h: 820, flip: true, build: () => ossuaryGrub(true) }] };
