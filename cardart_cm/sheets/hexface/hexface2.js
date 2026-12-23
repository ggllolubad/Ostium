'use strict';
// hexface2.js: head A2 of the Hexweaver (2026-12-22). The owner chose face A (hexface.js) "everywhere", on condition that its finish matches the other heroes.
// Same woman, same design as A; same interface: drawHead(f, E, variant, { HC, H, hA, neck, rubric, drained }). `variant` is accepted and ignored (there is one head).
// drained: true = her second state (hollow cheeks, sunken eyes, greyer skin, whiter hair, a thin nosebleed).
// All face points are in head units (H = 1, origin at the head's centre, facing right). The key light stands up and behind her (screen upper left),
// so temple, cheekbone and jaw hinge are lit, and the front of the face lies in one hard-edged shadow, as on the Duelist and the Alchemist.
const INK = '#14100c', BONE = '#cbbf9f', RUBRIC = '#7a2a1c';
const LOOK = {
  well:    { skin: '#c9a485', shade: '#7d5b50', warm: '#b0604a', cool: '#54465a', light: '#ecd2ae', lip: '#8a4a40', hair: '#46301f', grey: '#a39a8c', white: 0, iris: '#5c7040', lid: 0, sock: 0.3 },
  drained: { skin: '#bfa892', shade: '#705c58', warm: '#94685e', cool: '#4a4152', light: '#d8cab4', lip: '#836058', hair: '#4b4038', grey: '#bdb6aa', white: 0.2, iris: '#5c7040', lid: 0.012, sock: 0.62 },
};
function drawHead(f, E, variant, { HC = [370, 350], H = 94, hA = 0.55, neck = [318, 400], rubric = RUBRIC, drained = false } = {}) {
  const { add, sub, mul, lerp, rot, mix, limb, ell, frame, norm, smooth } = E, v = LOOK[drained ? 'drained' : 'well'], S = f.o.seed;
  const hf = frame(HC, hA, H), hairD = mix(v.hair, '#0e0a10', 0.62), P = (pts, o) => f.part(hf(pts), o);
  const FL = (pts, c, op = 1, k) => f.flat(hf(pts), c, { op, k }), LN = (pts, w, c = INK, op = 1) => f.line(hf(pts), w, c, { op }), ST = (pts, w, c = INK, op) => f.stroke(hf(pts), w, c, { op });
  const clip = (pts, fn, raw) => { const id = f.id('hc'); f.defs.push(`<clipPath id="${id}"><path d="${smooth(raw ? pts : hf(pts), true, 1)}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">`); fn(); f.raw('</g>'); };
  const spline = (c, n = 10) => { const o = [], C = i => c[Math.max(0, Math.min(c.length - 1, i))]; for (let i = 0; i < c.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, a = C(i - 1), b = C(i), d = C(i + 1), e = C(i + 2); o.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))); } o.push(c[c.length - 1].slice(0, 2)); return o; };
  // hatching that wraps the form: strokes run from the shadow's edge round to the front of the face, sagging a little; `x` crosses them where the form turns under
  const wrap = (y0, y1, op = 0.5, w = 1.4) => { for (let y = y0; y < y1; y += 0.074) LN([[-0.22, y - 0.1], [0.0, y - 0.045], [0.18, y + 0.03], [0.42, y + 0.17]], w, INK, op); };
  const cross = (x0, x1, y0, y1, op = 0.42, w = 1.3) => { for (let x = x0; x < x1; x += 0.07) LN([[x + 0.05, y0], [x + 0.01, (y0 + y1) / 2], [x - 0.06, y1]], w, INK, op); };

  // ================================================================ neck
  P([[0.06, -0.48], [-0.16, -0.54], [-0.4, -0.48], [-0.53, -0.28], [-0.55, -0.04], [-0.48, 0.16], [-0.36, 0.32], [-0.22, 0.28], [-0.1, 0.0]], { fill: v.hair, shade: 0.4, maxShade: 11 });
  const nk = limb(neck, add(HC, [-17, 22]), 29, 25);
  f.part(nk, { fill: v.skin, shadow: v.shade, tex: 'mottle' + S, texOp: 0.4, maxShade: 9 });
  clip(nk, () => { f.flat([add(HC, [-36, 6]), add(HC, [-38, 24]), add(HC, [-31, 37]), add(HC, [-22, 48]), add(HC, [-10, 62]), add(HC, [30, 50]), add(HC, [10, 10])], v.shade); for (let i = 0; i < 9; i++) f.line([add(HC, [-46 + i * 7, 14]), add(HC, [-38 + i * 7, 34]), add(HC, [-34 + i * 7, 58])], 1.3, INK, { op: 0.45 }); }, true);
  f.line([add(HC, [-37, 24]), add(HC, [-41, 38]), add(HC, [-47, 50])], 1.3, INK, { op: 0.6 });   // the cord of the neck

  // ================================================================ face: planes
  const face = [[-0.28, -0.38], [-0.08, -0.5], [0.13, -0.49], [0.255, -0.385], [0.31, -0.235], [0.318, -0.17], [0.296, -0.095], [0.292, -0.01], [0.318, 0.06], [0.314, 0.14], [0.3, 0.2], [0.308, 0.238], [0.32, 0.262], [0.307, 0.279], [0.314, 0.298], [0.298, 0.33], [0.31, 0.376], [0.302, 0.428], [0.26, 0.468], [0.18, 0.476], [0.075, 0.425], [-0.06, 0.315], [-0.155, 0.19], [-0.22, 0.03], [-0.33, -0.13]];
  P(face, { fill: v.skin, shade: 0, noShade: false, hi: 0, inkW: 0, inkHeavy: 0, hatch: false, tex: 'mottle' + S, texOp: 0.38 });
  const h = drained ? 0.05 : 0;   // how far the hollow of the cheek eats back
  const edge = [[0.1, -0.52], [0.145, -0.42], [0.13, -0.31], [0.172, -0.225], [0.178, -0.15], [0.228, -0.115], [0.226, -0.045], [0.2, 0.005], [0.208, 0.05], [0.178, 0.098], [0.12 - h * 0.6, 0.128], [0.065 - h * 1.6, 0.15 - h * 0.2], [0.055 - h * 1.7, 0.2], [0.09 - h, 0.27], [0.125 - h * 0.6, 0.34], [0.1, 0.392], [0.02, 0.345], [-0.075, 0.25], [-0.15, 0.13]];
  clip(face, () => {
    // warm and cool in the light: blood under the cheek, a cool temple
    FL([[-0.03, 0.0], [0.08, 0.01], [0.18, 0.03], [0.17, 0.09], [0.05, 0.12], [-0.06, 0.08]], v.warm, drained ? 0.12 : 0.3);
    FL([[-0.2, -0.3], [-0.04, -0.32], [0.03, -0.2], [0.0, -0.1], [-0.1, -0.08], [-0.2, -0.14]], v.cool, drained ? 0.22 : 0.13);
    FL([...edge, [-0.3, 0.3], [0.0, 0.6], [0.5, 0.6], [0.55, -0.6]], v.shade);   // the one shadow
    FL([[0.24, 0.35], [0.29, 0.36], [0.29, 0.42], [0.25, 0.44], [0.2, 0.42], [0.2, 0.37]], mix(v.shade, v.skin, 0.4), 0.8);   // the ball of the chin turns back to the light
    FL([[0.2, -0.36], [0.26, -0.3], [0.28, -0.22], [0.23, -0.21], [0.2, -0.28]], mix(v.shade, v.skin, 0.3), 0.6);   // reflected light on the brow
  });
  clip([...edge, [-0.3, 0.3], [0.0, 0.6], [0.5, 0.6], [0.55, -0.6]], () => clip(face, () => { wrap(-0.62, 0.52, 0.34, 1.3); cross(-0.12, 0.26, 0.4, 0.52, 0.3); }));
  // light on the ridge of the cheekbone, the brow and the jaw hinge: close to the skin's own tone
  const lt = mix(v.skin, v.light, 0.55);
  FL([[-0.06, 0.055], [0.03, 0.042], [0.11, 0.05], [0.175, 0.058], [0.165, 0.086], [0.1, 0.102], [0.0, 0.098]], lt, 0.75);
  FL([[-0.05, -0.27], [0.04, -0.3], [0.115, -0.28], [0.14, -0.225], [0.05, -0.205], [-0.03, -0.215]], lt, 0.6);
  // ================================================================ eye
  const L = v.lid + 0.006, ball = [[0.052, -0.042], [0.09, -0.076 + L], [0.142, -0.084 + L], [0.192, -0.064 + L * 0.5], [0.208, -0.04], [0.15, -0.026], [0.094, -0.027]];
  FL([[0.02, -0.06], [0.06, -0.108], [0.14, -0.125], [0.225, -0.105], [0.235, -0.04], [0.19, 0.004], [0.11, 0.014], [0.045, -0.012]], mix(v.shade, v.cool, drained ? 0.45 : 0.15), v.sock + 0.12);   // the socket
  FL(ball, '#d8cab0');
  clip(ball, () => {
    FL(ell([0.15, -0.052], 0.026, 0.029, 0, 12), mix(v.iris, '#000', 0.65)); FL(ell([0.15, -0.05], 0.019, 0.022, 0, 12), v.iris); FL(ell([0.151, -0.052], 0.0105, 0.013, 0, 10), '#0c0806');
    FL([[0.03, -0.1], [0.22, -0.11], [0.21, -0.056 + L], [0.14, -0.071 + L], [0.085, -0.064 + L], [0.04, -0.04]], '#3a2620', 0.5);   // the lid's shadow on the ball
  });
  FL(ell([0.14, -0.06 + L * 0.6], 0.0068, 0.0068, 0, 8), '#fffaf0');
  // the hooded lid: the skin of the brow hangs over it at the outer corner
  FL([[0.018, -0.052], [0.04, -0.09], [0.09, -0.118], [0.15, -0.12], [0.205, -0.092], [0.2, -0.07 + L * 0.5], [0.142, -0.09 + L], [0.09, -0.082 + L], [0.05, -0.05], [0.032, -0.03]], mix(v.skin, v.warm, 0.2), 0.92);
  LN([[0.012, -0.034], [0.034, -0.062], [0.082, -0.1 + L], [0.145, -0.11 + L], [0.2, -0.088 + L * 0.5]], 1.2, INK, 0.8);
  ST([[0.036, -0.03], [0.058, -0.05], [0.092, -0.079 + L], [0.142, -0.087 + L], [0.192, -0.067 + L * 0.5], [0.212, -0.036]], 2.6);
  LN([[0.066, -0.034], [0.1, -0.024], [0.152, -0.023], [0.198, -0.036]], 0.9, INK, 0.7);
  LN([[0.05, -0.004], [0.095, 0.018], [0.15, 0.018], [0.188, 0.002]], drained ? 1.5 : 1.2, mix(v.shade, INK, 0.5), 0.85);   // the pouch under it
  LN([[0.075, 0.034], [0.12, 0.042], [0.165, 0.032]], 1, mix(v.shade, INK, 0.4), 0.6);
  // brow, near and far: long, low, drawn down to the nose, grey in it
  const bc = mix(v.hair, '#000', 0.3);
  FL([[-0.03, -0.112], [0.03, -0.153], [0.105, -0.168], [0.185, -0.15], [0.24, -0.115], [0.238, -0.092], [0.185, -0.116], [0.11, -0.13], [0.04, -0.126]], bc);
  for (const [a, b] of [[[0.0, -0.122], [0.035, -0.146]], [[0.045, -0.134], [0.085, -0.158]], [[0.095, -0.136], [0.13, -0.158]], [[0.145, -0.133], [0.17, -0.146]]]) LN([a, b], 0.8, v.grey, 0.75);
  ST([[0.264, -0.112], [0.29, -0.142], [0.32, -0.155]], H * 0.03, bc);
  LN([[0.244, -0.168], [0.252, -0.115]], 1.2, INK, 0.7); LN([[0.222, -0.175], [0.226, -0.145]], 1, INK, 0.5);

  // ================================================================ nose: straight, a narrow lit side, a round tip, a cut wing
  const nose = [[0.262, -0.09], [0.298, -0.09], [0.322, -0.03], [0.345, 0.025], [0.37, 0.075], [0.386, 0.108], [0.38, 0.137], [0.35, 0.15], [0.315, 0.152], [0.285, 0.163], [0.252, 0.155], [0.236, 0.128], [0.246, 0.094], [0.266, 0.05], [0.268, -0.02]];
  P(nose, { fill: mix(v.skin, v.warm, 0.14), shade: 0.34, maxShade: 6, shadow: mix(v.shade, v.warm, 0.12), inkW: 0, inkHeavy: 0, cast: false, hatch: false, hi: 0 });
  clip(nose, () => { FL([[0.29, -0.08], [0.31, -0.03], [0.335, 0.03], [0.36, 0.08], [0.345, 0.09], [0.315, 0.04], [0.29, -0.02]], v.light, 0.55); FL([[0.33, 0.085], [0.37, 0.09], [0.375, 0.12], [0.34, 0.125]], v.warm, 0.35); FL([[0.23, 0.14], [0.3, 0.14], [0.39, 0.128], [0.39, 0.18], [0.23, 0.18]], v.shade, 0.8); });
  LN([[0.296, -0.1], [0.302, -0.075], [0.322, -0.03], [0.345, 0.025], [0.37, 0.075], [0.386, 0.108], [0.38, 0.137], [0.35, 0.15], [0.318, 0.153]], 3);
  LN([[0.262, -0.07], [0.27, -0.015], [0.265, 0.05]], 1.2, INK, 0.55);   // the side of the bridge
  LN([[0.264, 0.075], [0.243, 0.1], [0.236, 0.13], [0.25, 0.156], [0.278, 0.162]], 1.8, INK, 0.95);   // the wing
  LN([[0.276, 0.1], [0.29, 0.118], [0.288, 0.14]], 1, INK, 0.5);
  FL([[0.288, 0.15], [0.305, 0.138], [0.332, 0.14], [0.336, 0.151], [0.31, 0.156]], '#1c0f0c');   // nostril

  // ================================================================ mouth: shut, corners down
  FL([[0.176, 0.28], [0.22, 0.262], [0.265, 0.252], [0.29, 0.256], [0.31, 0.249], [0.322, 0.264], [0.31, 0.276], [0.25, 0.274]], mix(v.lip, v.shade, 0.35));
  FL([[0.19, 0.282], [0.25, 0.276], [0.31, 0.278], [0.315, 0.296], [0.29, 0.31], [0.24, 0.308]], mix(v.lip, v.skin, 0.4));
  FL([[0.235, 0.288], [0.27, 0.285], [0.302, 0.288], [0.288, 0.297], [0.248, 0.297]], v.light, 0.35);
  ST([[0.158, 0.294], [0.182, 0.281], [0.218, 0.272], [0.262, 0.273], [0.314, 0.277]], 2.3);
  LN([[0.215, 0.322], [0.255, 0.33], [0.29, 0.324]], 1.5, mix(v.shade, INK, 0.55), 0.8);

  // ================================================================ the years: few lines, each on a fold
  LN([[0.232, 0.155], [0.188, 0.195], [0.158, 0.262]], 1.5, INK, 0.75);   // nose to mouth
  LN([[0.148, 0.306], [0.13, 0.335], [0.128, 0.372]], 1.3, INK, 0.65);
  LN([[0.004, -0.028], [-0.055, 0.0]], 1.1, INK, 0.65); LN([[-0.002, -0.05], [-0.066, -0.05]], 1.1, INK, 0.6);
  LN([[0.02, -0.29], [0.12, -0.312], [0.24, -0.285]], 1.1, INK, 0.5); LN([[0.04, -0.345], [0.13, -0.362], [0.22, -0.34]], 1, INK, 0.4);
  LN([[-0.004, -0.074], [-0.055, -0.098]], 1, INK, 0.5);
  if (drained) { LN([[0.03, 0.12], [0.04, 0.2], [0.075, 0.27]], 1.2, INK, 0.5); }
  // the outline: thin where the light falls, heavy down the shaded front and under the jaw, as the rig's own parts have it
  LN([[0.13, -0.49], [0.255, -0.385], [0.31, -0.235], [0.318, -0.17], [0.3, -0.1]], 3);
  LN([[0.314, 0.156], [0.3, 0.2], [0.308, 0.238], [0.32, 0.262], [0.307, 0.279], [0.314, 0.298], [0.298, 0.33], [0.31, 0.376], [0.302, 0.428], [0.26, 0.468], [0.18, 0.476], [0.075, 0.425]], 3.2);
  LN([[0.12, 0.45], [0.075, 0.425], [-0.06, 0.315], [-0.155, 0.19], [-0.2, 0.08]], 1.8);
  if (drained) { ST([[0.312, 0.15], [0.31, 0.18], [0.302, 0.205], [0.306, 0.236]], 2.8, '#7c1a12'); LN([[0.306, 0.236], [0.3, 0.262]], 1.4, '#7c1a12'); FL(ell([0.299, 0.262], 0.01, 0.013, 0, 8), '#7c1a12'); LN([[0.309, 0.17], [0.303, 0.2]], 0.7, '#c4584a', 0.8); }

  // ================================================================ plait: three strands, each crossing over from the outside to the middle and passing under the next
  let plaitAt; const rootS = 26;
  const PLAIT = () => {
    f.joint('plait', hf([[-0.34, 0.27]])[0], 'head').bone('plait');   // its own bone, so it can hang plumb whatever the head does
    const cur = spline([hf([[-0.36, 0.12]])[0], hf([[-0.33, 0.28]])[0], [330, 388], [338, 424], [342, 462], [338, 500], [335, 524]], 14), Ls = [0]; for (let i = 1; i < cur.length; i++) Ls.push(Ls[i - 1] + Math.hypot(cur[i][0] - cur[i - 1][0], cur[i][1] - cur[i - 1][1]));
    const tot = Ls[Ls.length - 1], at = s => { s = Math.max(0, Math.min(tot, s)); let i = 1; while (i < Ls.length - 1 && Ls[i] < s) i++; const p = lerp(cur[i - 1], cur[i], (s - Ls[i - 1]) / (Ls[i] - Ls[i - 1] || 1)), d = norm(sub(cur[i], cur[i - 1])); return [p, d, [-d[1], d[0]]]; };
    plaitAt = at;
    const Q = (s, x) => { const [p, , n] = at(s); return add(p, mul(n, -x)); }, half = s => 13 - 4.2 * (s / tot), step = 19;   // x: to the right on screen
    { const l = [], r = []; for (let i = 0; i <= 16; i++) { const s = rootS + (tot - rootS) * i / 16, w = half(s) - 2; l.push(Q(s, -w)); r.push(Q(s, w)); } f.part([...l, ...r.reverse()], { fill: hairD, inkW: 2, inkHeavy: 4, hatch: false }); }
    const lobes = []; for (let s = rootS - 6, i = 0; s < tot - 6; s += step / 2, i++) lobes.push([s, i % 2 ? 1 : -1, i]);
    for (const [s, sd, i] of lobes) {
      const w = half(s + 8), t = Math.min(1, Math.max(0, (s - rootS) / (tot - rootS))), g = [0.42, 0.12, 0.2][i % 3] * (1 - t * 0.4) + v.white, col = mix(v.hair, v.grey, Math.min(0.9, g)), lit = sd < 0;
      const q = (ds, x) => Q(Math.min(tot, s + ds), sd * w * x);
      // from the outside edge down over the middle: upper side, tip tucked past the middle, lower side
      const lobe = [q(-3, 0.62), q(1.5, 0.98), q(8, 1.08), q(14, 0.86), q(19.5, 0.42), q(23, -0.02), [...q(24, -0.34), 1], q(19, -0.3), q(12, -0.02), q(5, 0.3)];
      f.part(lobe, { fill: col, shade: 0.34, maxShade: 3.4, shadow: mix(col, '#120c10', 0.55), inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false, hi: 0.1 });
      f.line([q(1, 0.72), q(7, 0.66), q(13, 0.4), q(18, 0.06)], 1.7, mix(col, '#d9c6a4', lit ? 0.5 : 0.26), { op: 0.85 });   // the lit crest
      f.line([q(3, 0.9), q(9, 0.86), q(15, 0.56), q(20, 0.14)], 0.9, hairD, { op: 0.8 }); f.line([q(3, 0.5), q(9, 0.36), q(15, 0.06)], 0.9, hairD, { op: 0.7 });
    }
    // the end: bound with red rag, knotted, a brush of loose hair below
    const e = at(tot)[0], z = (x, y) => add(e, [x, y]);
    f.part([z(-6, 0), z(6, 0), z(9, 9), z(9.5, 18), [...z(6, 32), 1], z(4, 24), [...z(0.5, 38), 1], z(-2, 26), [...z(-6, 33), 1], z(-9, 18), z(-8.5, 8)], { fill: mix(v.hair, v.grey, 0.12 + v.white), shade: 0.35, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false });
    for (const [a, b, c] of [[-4, -6, -5], [-1, -1, 0], [3, 5, 5]]) f.line([z(a, 6), z(b, 15), z(c, 25)], 1, mix(v.hair, v.grey, 0.7), { op: 0.8 });
    f.part([z(5, 1), z(12, 4), z(16, 12), [...z(17, 22), 1], z(13, 19), z(9, 11), z(4, 5)], { fill: rubric, inkW: 1.3, inkHeavy: 2, cast: false, shade: 0.35, hatch: false });
    f.part([z(-8.5, -7), z(0, -5.5), z(8.5, -7), z(9, 0), z(8.5, 6), z(0, 7), z(-8.5, 6), z(-9, 0)], { fill: rubric, inkW: 1.5, inkHeavy: 2.4, cast: false, shade: 0.4, maxShade: 4, hatch: false });
    f.line([z(-8, -2), z(0, -0.5), z(8, -2)], 1.1, '#2c0c08', { op: 0.9 }); f.line([z(-8, 2.5), z(0, 3.6), z(8, 2.5)], 1.1, '#2c0c08', { op: 0.9 }); f.line([z(-7, -4.5), z(-1, -3.2)], 1, '#c46a50', { op: 0.8 });
    f.part(ell(z(6, 0), 3.6, 4.4, 0.3, 8), { fill: mix(rubric, '#c4503a', 0.2), inkW: 1.2, inkHeavy: 1.8, cast: false, shade: 0.4, hatch: false });
    f.bone('head');
  };
  PLAIT();

  // ================================================================ hair over the skull: seven locks drawn back to the nape
  const CAP = [[0.262, -0.388], [0.205, -0.49], [0.03, -0.558], [-0.2, -0.57], [-0.4, -0.505], [-0.54, -0.31], [-0.568, -0.06], [-0.505, 0.14], [-0.425, 0.29], [-0.34, 0.37], [-0.265, 0.31], [-0.235, 0.14], [-0.2, -0.04], [-0.135, -0.14], [-0.05, -0.25], [0.04, -0.34], [0.15, -0.395]];
  clip(face, () => FL([[0.3, -0.37], [0.15, -0.365], [0.045, -0.31], [-0.04, -0.215], [-0.115, -0.11], [-0.14, 0.02], [-0.3, 0.0], [-0.2, -0.5], [0.2, -0.55]], v.shade, 0.7));   // her hair's shadow along the hairline
  P(CAP, { fill: v.hair, shade: 0.4, maxShade: 11, hatch: false });
  const l0 = [[0.24, -0.43], [0.14, -0.4], [0.035, -0.345], [-0.055, -0.25], [-0.14, -0.14], [-0.195, -0.04]], top = [[-0.02, -0.548], [-0.27, -0.54], [-0.5, -0.31], [-0.545, -0.05], [-0.47, 0.17], [-0.375, 0.34]], low = [[-0.205, -0.02], [-0.215, 0.03], [-0.23, 0.1], [-0.245, 0.16], [-0.265, 0.22], [-0.3, 0.31]];
  const curve = t => { const k = Math.min(0.9999, Math.max(0, t)) * (l0.length - 1), j = Math.floor(k), a = lerp(l0[j], l0[j + 1], k - j), tt = Math.pow(Math.max(0, t), 0.92); return spline([a, ...top.map((p, i) => lerp(p, low[i], tt))], 6); };
  const band = (t, w, u0, u1, c, op, pw = 0.7) => { const a = [], b = [], n = 12; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, k = w * Math.pow(Math.sin(Math.PI * Math.min(0.98, Math.max(0.02, i / n))), pw), A = curve(t - k), B = curve(t + k), ix = Math.round(u * (A.length - 1)); a.push(A[ix]); b.push(B[ix]); } FL([...a, ...b.reverse()], c, op, 0.6); };
  const Ts = [0, 0.2, 0.42, 0.62, 0.82, 1], Gs = [0.05, 0.02, 0.1, 0.55, 0.42];   // the grey gathers at the temple
  clip(CAP, () => {
    const thin = c => c.filter((_, k) => k % 3 === 0);
    for (let i = 0; i < 5; i++) {
      const a = Ts[i], b = Ts[i + 1], w = b - a, col = mix(v.hair, v.grey, Math.min(0.95, Gs[i] + v.white));
      FL([...thin(curve(a)), ...thin(curve(b)).reverse()], col, 1);
      band(a + w * 0.8, w * 0.22, 0, 1, mix(col, '#120c12', 0.5), 0.8, 0.4);            // dark underside
      band(a + w * 0.36, w * 0.24, 0.22, 0.8, mix(col, '#dcc8a6', 0.2), 0.75);              // lit crest over the turn of the skull
      band(a + w * 0.32, w * 0.085, 0.36, 0.66, mix(col, '#f0e2c6', 0.36), 0.7);
      LN(thin(curve(a + w * 0.6)), 0.9, hairD, 0.55); LN(thin(curve(a + w * 0.18)).slice(3), 0.8, hairD, 0.45);
      if (i > 2) { LN(thin(curve(a + w * 0.45)), 1.2, mix(v.grey, '#fff', 0.2), 0.7); LN(thin(curve(a + w * 0.7)).slice(1), 0.9, v.grey, 0.6); }
    }
    for (let i = 1; i < 5; i++) LN(thin(curve(Ts[i])), 1.7, INK, 0.85);
    // the front of the crown turns from the light with the brow
    const cs = [[0.02, -0.62], [0.045, -0.5], [0.0, -0.42], [0.06, -0.3], [0.4, -0.3], [0.4, -0.7]]; FL(cs, '#1c1218', 0.5); clip(cs, () => { for (let i = 0; i < 8; i++) LN([[-0.1, -0.72 + i * 0.068], [0.1, -0.64 + i * 0.068], [0.36, -0.5 + i * 0.068]], 1.4, INK, 0.5); });
  });
  f.raw(`<path d="${smooth(hf(CAP), true, 1)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`);
  LN([[0.13, -0.53], [0.205, -0.49], [0.262, -0.388]], 3.2);
  // two short strands that got away, in front of the ear
  ST([[-0.125, -0.16], [-0.085, -0.06], [-0.09, 0.05], [-0.06, 0.13]], 2.6, mix(v.hair, v.grey, 0.45 + v.white)); LN([[-0.13, -0.14], [-0.108, -0.04], [-0.12, 0.06]], 1.1, hairD, 0.9);

  // ================================================================ ear
  const ear = [[-0.142, -0.075], [-0.175, -0.105], [-0.222, -0.092], [-0.247, -0.03], [-0.232, 0.045], [-0.2, 0.1], [-0.182, 0.148], [-0.15, 0.158], [-0.132, 0.125], [-0.135, 0.06], [-0.128, 0.0]];
  P(ear, { fill: mix(v.skin, v.warm, 0.22), shade: 0.3, maxShade: 4, shadow: v.shade, inkW: 1.5, inkHeavy: 2.4, hatch: false });
  FL([[-0.155, -0.06], [-0.185, -0.072], [-0.212, -0.04], [-0.205, 0.02], [-0.18, 0.065], [-0.158, 0.06], [-0.165, 0.01]], mix(v.shade, v.warm, 0.2), 0.95);   // the bowl
  LN([[-0.148, -0.062], [-0.185, -0.078], [-0.218, -0.045], [-0.21, 0.02], [-0.182, 0.07]], 1.2, INK, 0.8);   // helix
  LN([[-0.185, -0.035], [-0.188, 0.01], [-0.168, 0.04]], 1.1, mix(v.skin, v.light, 0.4), 0.8);
  FL([[-0.15, 0.0], [-0.138, 0.01], [-0.14, 0.045], [-0.158, 0.035]], mix(v.skin, v.warm, 0.2)); LN([[-0.158, 0.0], [-0.15, 0.025], [-0.16, 0.05]], 1, INK, 0.7);   // tragus

  // ================================================================ cord round the root of the plait
  { const [a, d, n] = plaitAt(rootS), q = (x, y) => add(a, add(mul(n, -x), mul(d, y))); f.part([q(-11, -6), q(0, -7), q(11, -6), q(12, 0), q(11, 6), q(0, 7), q(-11, 6), q(-12, 0)], { fill: '#7a6748', inkW: 1.6, inkHeavy: 2.8, cast: false, shade: 0.35, maxShade: 5, hatch: false }); for (const y of [-2.6, 1.6]) f.line([q(-11, y), q(0, y + 1.2), q(11, y - 0.6)], 1.2, INK, { op: 0.8 }); f.line([q(-9, -4.4), q(-1, -4)], 1, '#c4b088', { op: 0.8 }); }

  // ================================================================ bone pin through the hair, red rag
  const pin = [[-0.44, -0.262], [-0.3, -0.33], [0.0, -0.535], [0.112, -0.652], [0.142, -0.622], [0.03, -0.505], [-0.28, -0.298]];
  FL(pin.map(([x, y]) => [x + 0.02, y + 0.04]), '#120c10', 0.45);
  P(pin, { fill: BONE, shade: 0.4, maxShade: 3, shadow: '#7e6e54', inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false });
  P(ell([0.137, -0.655], 0.038, 0.036, 0, 10), { fill: BONE, shade: 0.4, shadow: '#7e6e54', inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false });
  LN([[0.075, -0.612], [0.105, -0.582]], 1.1, INK, 0.75); LN([[0.052, -0.59], [0.082, -0.56]], 1.1, INK, 0.75);
  // a lock laid over the pin's shaft holds it
  P([[0.0, -0.545], [-0.09, -0.565], [-0.2, -0.5], [-0.26, -0.37], [-0.24, -0.26], [-0.19, -0.27], [-0.17, -0.37], [-0.1, -0.46]], { fill: mix(v.hair, v.grey, 0.1 + v.white), shade: 0.35, maxShade: 5, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }); LN([[-0.03, -0.54], [-0.13, -0.49], [-0.2, -0.38], [-0.215, -0.29]], 1.6, mix(v.hair, '#dcc8a6', 0.4), 0.8);
  // the rag: a strip round the drawn-back hair, a knot, two ends
  { const a = hf([[-0.5, -0.09]])[0], z = (x, y) => add(a, [x, y]), R = (pts, k) => f.part(pts, { fill: mix(rubric, '#000', k), shade: 0.4, maxShade: 5, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false });
    R([z(-1, 0), z(-7, 5), z(-9, 15), z(-14, 26), [...z(-15, 33), 1], z(-10, 31), [...z(-7, 36), 1], z(-4, 24), z(-1, 13), z(3, 4)], 0.12);
    R([z(-2, -3), z(-10, -2), z(-17, 5), z(-23, 14), [...z(-26, 20), 1], z(-20, 20), [...z(-18, 25), 1], z(-12, 14), z(-6, 7), z(0, 4)], 0);
    f.line([z(-4, 6), z(-6, 16), z(-10, 27)], 1, '#2c0c08', { op: 0.8 }); f.line([z(-6, 1), z(-14, 8), z(-19, 16)], 1, '#2c0c08', { op: 0.8 });
    R([z(4, -6), z(-2, -7), z(-6, -2), z(-5, 4), z(1, 6), z(6, 2)], 0); f.line([z(2, -4), z(-2, -1), z(-1, 3)], 1, '#2c0c08', { op: 0.8 }); }
  return hf;
}
module.exports = { drawHead, LOOK };
