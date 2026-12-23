'use strict';
// hexface.js: PROPOSAL (2026-12-22), not in the game. Three revised heads for the Hexweaver, drawn with the same figure engine
// (engine.js Fig: part / flat / line / stroke), the same head frame (hf units: head height H, origin at the head's centre,
// facing right), key light, ink weights and hatching as the head in party/dirAC2.js hexweaver().
// drawHead(f, E, variant, { HC, H, hA, neck }) replaces everything from the neck limb to the rubric rag. variant: 'A' | 'B' | 'C'.
const INK = '#14100c';
const SKIN = '#c4a88a', SKIN_S = '#6e5048', BONE = '#cbbf9f', RUBRIC = '#7a2a1c';
const V = {
  // A: hair scraped back off the brow into the plait, dark brown going grey at the temple; ear bare; mouth shut and level
  A: { hair: '#4d3a2c', grey: '#9a9082', streaks: 4, style: 'back', mouth: 'shut', iris: '#4a5a34' },
  // B: iron grey, parted in the middle, loose lengths falling past the cheek before the plait; the oldest of the three; lips parted on a word, plain teeth
  B: { hair: '#6c655d', grey: '#aaa398', streaks: 7, style: 'parted', mouth: 'speak', iris: '#4a5a34', old: true },
  // C: dark brown with one iron-grey lock, a few short wind-blown strands on the brow; the rag bound round the head as a band
  C: { hair: '#46352a', grey: '#a39a8c', streaks: 3, style: 'band', mouth: 'set', iris: '#4a5a34' },
};
function drawHead(f, E, variant, { HC = [370, 350], H = 94, hA = 0.55, neck = [318, 400], rubric = RUBRIC } = {}) {
  const { add, sub, mul, lerp, rot, mix, limb, ell, frame, norm } = E, v = V[variant];
  const hf = frame(HC, hA, H), sock = mix(SKIN, '#2a1712', 0.6), hair = v.hair, hairD = mix(hair, '#0e0a08', 0.55), hairL = mix(hair, v.grey, 0.6);
  const P = (pts, o) => f.part(hf(pts), o), FL = (pts, c, op) => f.flat(hf(pts), c, op ? { op } : {}), LN = (pts, w, c, op) => f.line(hf(pts), w, c, op ? { op } : {});
  const HR = o => Object.assign({ fill: hair, shade: 0.4, tex: 'hatch53', texOp: 0.2 }, o);
  const drop = (q, pts) => { const a = hf([q])[0]; return pts.map(([x, y]) => add(a, [x, y])); };   // pixels from a head point: hangs with gravity

  // ---- the back of the head, behind the face and neck
  P([[0.1, -0.5], [-0.16, -0.6], [-0.42, -0.53], [-0.59, -0.3], [-0.61, 0.0], [-0.53, 0.24], [-0.4, 0.36], [-0.22, 0.3], [-0.1, 0.0]], HR());
  // ---- neck: slimmer than before, a cord and a shadow under the jaw join it to the head
  f.part(limb(neck, add(HC, [-17, 22]), 28, 23), { fill: SKIN, shadow: SKIN_S, tex: 'mottle53', texOp: 0.45, maxShade: 9 });
  f.flat([add(HC, [-30, 16]), add(HC, [2, 34]), add(HC, [-4, 41]), add(HC, [-18, 38]), add(HC, [-34, 30])], sock, { op: 0.5 });
  f.line([add(HC, [-24, 30]), add(HC, [-32, 40]), add(HC, [-38, 50])], 1, INK, { op: 0.5 });
  // ---- face: high brow without a ridge, cheekbone, a narrow jaw rising to the ear, a small square chin
  const face = [[-0.28, -0.38], [-0.08, -0.5], [0.15, -0.485], [0.275, -0.36], [0.322, -0.19], [0.305, -0.085], [0.312, -0.01], [0.33, 0.07], [0.318, 0.17], [0.3, 0.245], [0.302, 0.31], [0.293, 0.385], [0.255, 0.45], [0.17, 0.465], [0.07, 0.415], [-0.06, 0.305], [-0.155, 0.18], [-0.22, 0.03], [-0.33, -0.13]];
  P(face, { fill: SKIN, shade: 0.42, maxShade: 13, tex: 'mottle53', texOp: 0.35 });
  FL([[-0.15, 0.17], [-0.04, 0.29], [0.08, 0.39], [0.17, 0.435], [0.24, 0.43], [0.17, 0.465], [0.07, 0.42], [-0.06, 0.31]], sock, 0.32);   // under-jaw plane, thin
  // ear
  if (v.style !== 'parted') {
    P([[-0.13, -0.1], [-0.2, -0.09], [-0.235, -0.01], [-0.21, 0.08], [-0.165, 0.15], [-0.12, 0.12], [-0.115, 0.02]], { fill: mix(SKIN, '#9a4c3a', 0.18), shade: 0.5, inkW: 1, inkHeavy: 1.6, cast: false });
    LN([[-0.14, -0.055], [-0.195, -0.03], [-0.185, 0.045], [-0.15, 0.065]], 1, mix(SKIN, '#000', 0.55), 0.8);
  }
  // cheekbone: the hollow sits under it, not on the jaw
  FL([[-0.06, 0.07], [0.06, 0.12], [0.17, 0.155], [0.16, 0.225], [0.09, 0.26], [0.0, 0.2]], sock, 0.24);
  FL([[0.02, 0.045], [0.12, 0.05], [0.18, 0.09], [0.12, 0.105], [0.04, 0.085]], mix(SKIN, '#fff1d6', 0.45), 0.5);
  LN([[-0.02, 0.105], [0.05, 0.16], [0.085, 0.235]], 1, INK, 0.45);
  // ---- soot: two fingers' width drawn across the brow and down over the cheekbone
  for (const [q, op] of [[[[-0.17, -0.13], [-0.02, -0.12], [0.12, -0.115], [0.26, -0.115], [0.312, -0.09], [0.31, -0.01], [0.23, 0.015], [0.1, 0.03], [-0.03, 0.055], [-0.15, 0.03]], 0.4], [[[-0.12, -0.09], [0.06, -0.085], [0.24, -0.075], [0.3, -0.05], [0.22, -0.01], [0.04, 0.0], [-0.1, 0.0]], 0.3], [[[-0.09, 0.075], [0.02, 0.066], [0.14, 0.048], [0.2, 0.05], [0.12, 0.078], [0.0, 0.1]], 0.34]]) FL(q, '#2c211b', op);
  // ---- eyes: near and far, heavy upper lid
  FL([[0.045, -0.05], [0.11, -0.095], [0.175, -0.055], [0.12, -0.025]], '#d9cdb4');
  FL(ell([0.128, -0.06], 0.02, 0.025, 0, 8), v.iris); FL(ell([0.13, -0.06], 0.01, 0.013, 0, 6), '#0e0a08'); FL(ell([0.122, -0.07], 0.006, 0.006, 0, 6), '#fff');
  LN([[0.03, -0.045], [0.07, -0.082], [0.12, -0.094], [0.165, -0.068], [0.18, -0.05]], 2.1, INK);
  LN([[0.05, -0.044], [0.115, -0.022], [0.17, -0.046]], 0.9, INK, 0.7);
  LN([[0.05, -0.105], [0.11, -0.122], [0.17, -0.1]], 0.9, INK, 0.55);   // the lid's fold
  FL([[0.258, -0.055], [0.282, -0.088], [0.305, -0.06], [0.286, -0.032]], '#d9cdb4');
  FL(ell([0.287, -0.06], 0.012, 0.022, 0, 8), v.iris); FL(ell([0.289, -0.06], 0.006, 0.012, 0, 6), '#0e0a08');
  LN([[0.25, -0.052], [0.278, -0.09], [0.307, -0.068]], 1.8, INK);
  // brows: thin, drawn down to the nose
  const bc = mix(hair, '#000', 0.35);
  f.stroke(hf([[-0.005, -0.135], [0.085, -0.178], [0.195, -0.128]]), H * 0.03, bc); f.stroke(hf([[0.25, -0.13], [0.285, -0.168], [0.32, -0.155]]), H * 0.024, bc);
  LN([[0.213, -0.15], [0.222, -0.11]], 1, INK, 0.7);   // the frown
  // ---- nose: ordinary size, broken once: out at the break, flat below it, a blunt level tip
  const nose = [[0.262, -0.075], [0.302, -0.05], [0.337, -0.01], [0.34, 0.03], [0.337, 0.07], [0.362, 0.108], [0.372, 0.128], [0.358, 0.148], [0.32, 0.155], [0.275, 0.155], [0.238, 0.145], [0.232, 0.115], [0.255, 0.085], [0.262, 0.03], [0.25, -0.02]];
  P(nose, { fill: mix(SKIN, '#a3553f', 0.12), shade: 0.3, inkW: 0, inkHeavy: 0, cast: false, hatch: false });
  LN([[0.302, -0.052], [0.337, -0.01], [0.34, 0.03], [0.337, 0.07], [0.362, 0.108], [0.372, 0.128], [0.358, 0.148], [0.32, 0.156]], 2.2, INK);
  LN([[0.258, -0.03], [0.272, 0.012], [0.262, 0.05], [0.25, 0.085]], 1, INK, 0.6);   // the near side of the bridge, kinked with it
  LN([[0.268, 0.014], [0.3, 0.0], [0.33, -0.008]], 1.1, mix(SKIN, '#5a2219', 0.6), 0.9); LN([[0.27, 0.022], [0.3, 0.009], [0.33, 0.0]], 1.2, mix(SKIN, '#ead2be', 0.5), 0.8);   // the old break's scar
  LN([[0.243, 0.1], [0.23, 0.128], [0.247, 0.15], [0.27, 0.148]], 1.2, INK, 0.85); LN([[0.283, 0.148], [0.305, 0.142], [0.325, 0.15]], 1.5, INK);
  // ---- mouth
  const lip = mix(SKIN, '#8a3a2e', 0.42);
  if (v.mouth === 'speak') {
    FL([[0.175, 0.268], [0.235, 0.236], [0.268, 0.243], [0.305, 0.25], [0.298, 0.275], [0.283, 0.315], [0.225, 0.318]], lip);
    FL([[0.182, 0.27], [0.236, 0.253], [0.3, 0.258], [0.283, 0.295], [0.228, 0.298]], '#2a0e0a');
    FL([[0.2, 0.264], [0.24, 0.255], [0.297, 0.26], [0.29, 0.274], [0.235, 0.274]], '#d8ccb0'); for (const x of [0.228, 0.252, 0.275]) LN([[x, 0.257], [x, 0.273]], 0.6, '#6a5a48', 0.8);
    LN([[0.17, 0.27], [0.236, 0.251], [0.305, 0.257]], 1.3, INK); LN([[0.185, 0.275], [0.228, 0.3], [0.283, 0.297]], 1, INK, 0.8);
  } else {
    const d = v.mouth === 'shut' ? 0.012 : 0.004;
    FL([[0.172, 0.272 + d], [0.225, 0.246], [0.262, 0.252], [0.3, 0.25], [0.308, 0.27], [0.24, 0.272]], lip, 0.85); FL([[0.185, 0.278], [0.24, 0.272], [0.305, 0.274], [0.29, 0.304], [0.228, 0.306]], mix(lip, '#fff1d6', 0.12), 0.85);
    f.stroke(hf([[0.158, 0.285 + d], [0.205, 0.272], [0.255, 0.27], [0.312, 0.276]]), H * 0.022, INK); LN([[0.205, 0.322], [0.245, 0.328], [0.28, 0.322]], 1, INK, 0.45);
  }
  // ---- weather: lines, thin
  LN([[0.222, 0.155], [0.188, 0.2], [0.165, 0.25]], 1.1, INK, 0.6);
  LN([[0.155, 0.3], [0.158, 0.33]], 1, INK, 0.5);
  LN([[0.06, 0.012], [0.12, 0.026], [0.17, 0.01]], 1, INK, 0.5);
  LN([[0.02, -0.035], [-0.03, -0.015]], 1, INK, 0.55); LN([[0.022, -0.055], [-0.035, -0.06]], 1, INK, 0.5);
  LN([[0.06, -0.24], [0.15, -0.255], [0.23, -0.24]], 0.9, INK, 0.4); LN([[0.08, -0.29], [0.16, -0.305], [0.22, -0.29]], 0.9, INK, 0.3);
  if (v.old) { LN([[0.05, 0.03], [0.11, 0.048], [0.165, 0.035]], 0.9, INK, 0.45); LN([[0.11, 0.19], [0.13, 0.25], [0.125, 0.3]], 1, INK, 0.45); LN([[-0.02, 0.2], [0.02, 0.28]], 0.9, INK, 0.35); }

  // ---- hair over the skull
  const CAP = {
    back: [[0.265, -0.4], [0.2, -0.52], [0.02, -0.61], [-0.2, -0.62], [-0.42, -0.55], [-0.6, -0.32], [-0.62, 0.0], [-0.54, 0.25], [-0.4, 0.36], [-0.27, 0.3], [-0.24, 0.12], [-0.2, -0.06], [-0.12, -0.13], [-0.05, -0.24], [0.04, -0.345], [0.16, -0.4]],
    parted: [[0.27, -0.38], [0.21, -0.52], [0.04, -0.61], [-0.2, -0.62], [-0.42, -0.55], [-0.6, -0.32], [-0.62, 0.0], [-0.55, 0.26], [-0.4, 0.38], [-0.24, 0.36], [-0.14, 0.22], [-0.09, 0.06], [-0.04, -0.12], [0.03, -0.27], [0.14, -0.39], [0.21, -0.42]],
    band: [[0.29, -0.33], [0.24, -0.49], [0.05, -0.61], [-0.2, -0.62], [-0.42, -0.55], [-0.6, -0.32], [-0.62, 0.0], [-0.54, 0.25], [-0.4, 0.36], [-0.27, 0.3], [-0.24, 0.12], [-0.2, -0.06], [-0.13, -0.12], [-0.08, -0.21], [0.02, -0.29], [0.1, -0.29], [0.16, -0.34], [0.22, -0.3]],
  }[v.style];
  P(CAP, HR());
  if (v.style === 'parted') P([[0.2, -0.45], [0.27, -0.42], [0.325, -0.3], [0.345, -0.16], [0.335, -0.06], [0.315, -0.15], [0.285, -0.28]], HR({ inkW: 1.1, inkHeavy: 1.8, cast: false }));   // the far side of the parting
  // combed strands: dark grooves and grey hairs run from the brow to the knot of the plait at the nape
  const K0 = [-0.44, 0.24], strand = (a, bend, w, c, op) => { const m = [(a[0] + K0[0]) / 2 - bend, (a[1] + K0[1]) / 2 - bend * 0.9]; LN([a, m, K0], w, c, op); };
  const from = v.style === 'parted' ? [[0.2, -0.46], [0.13, -0.42], [0.06, -0.33], [0.0, -0.2], [-0.05, -0.05]] : [[0.2, -0.46], [0.1, -0.42], [0.01, -0.36], [-0.07, -0.24], [-0.14, -0.14]];
  from.forEach((a, i) => { strand(a, 0.24 - i * 0.045, 1.5, hairD, 0.85); });
  for (let i = 0; i < v.streaks; i++) { const t = (i + 0.5) / v.streaks, k = t * (from.length - 1), j = Math.min(from.length - 2, Math.floor(k)), a = lerp(from[j], from[j + 1], k - j); strand([a[0] + 0.012, a[1] - 0.03], 0.26 - t * 0.19, i % 2 ? 1.1 : 1.6, i % 3 ? hairL : v.grey, 0.75); }
  if (v.style !== 'parted') FL([[-0.02, -0.33], [-0.1, -0.2], [-0.18, -0.1], [-0.32, 0.06], [-0.44, 0.22], [-0.36, 0.0], [-0.2, -0.2]], v.grey, v.style === 'band' ? 0.75 : 0.5);   // the grey lock from the temple
  // ---- pin and rag, as before
  if (v.style === 'band') {
    P([[0.292, -0.36], [0.27, -0.44], [0.1, -0.475], [-0.14, -0.42], [-0.36, -0.27], [-0.54, -0.08], [-0.57, 0.02], [-0.5, 0.03], [-0.32, -0.16], [-0.12, -0.31], [0.1, -0.37], [0.2, -0.36]], { fill: rubric, inkW: 1.2, inkHeavy: 2, shade: 0.35, maxShade: 6, tex: 'weave53', texOp: 0.4, cast: false });
    LN([[0.24, -0.4], [0.06, -0.425], [-0.16, -0.36], [-0.38, -0.18]], 1, '#3a100a', 0.7);
    P([[-0.52, -0.06], [-0.6, -0.08], [-0.66, 0.0], [-0.6, 0.08], [-0.51, 0.05]], { fill: rubric, inkW: 1.1, cast: false }); f.part(drop([-0.6, 0.04], [[-4, 0], [4, -1], [2, 18], [-2, 34], [-9, 30], [-6, 14]]), { fill: rubric, inkW: 1.1, cast: false });
    P([[-0.42, -0.36], [0.0, -0.74], [0.035, -0.7], [-0.385, -0.32]], { fill: BONE, inkW: 1 }); P(ell([0.025, -0.735], 0.036, 0.036, 0, 8), { fill: BONE, inkW: 1 });
  } else {
    P([[-0.44, -0.3], [0.1, -0.7], [0.13, -0.66], [-0.41, -0.26]], { fill: BONE, inkW: 1 }); P(ell([0.12, -0.7], 0.035, 0.035, 0, 8), { fill: BONE, inkW: 1 });
    P([[-0.5, -0.12], [-0.6, -0.08], [-0.72, 0.2], [-0.64, 0.24], [-0.58, 0.04], [-0.48, -0.02]], { fill: rubric, inkW: 1.1, cast: false });
  }
  // ---- loose hair that hangs plumb
  const lock = (q, l, sw, w, c = hair) => { const a = hf([q])[0]; f.stroke([a, add(a, [sw, l * 0.5]), add(a, [sw * 0.5, l])], w + 2, INK); f.stroke([a, add(a, [sw, l * 0.5]), add(a, [sw * 0.5, l])], w, c); };
  if (v.style === 'back') { lock([-0.09, -0.2], 36, 3, 3); }
  if (v.style === 'band') { lock([0.18, -0.36], 17, 4, 3.4); lock([0.06, -0.33], 20, -3, 3.6); lock([-0.1, -0.2], 40, 3, 3.4); }
  if (v.style === 'parted') { lock([-0.03, -0.14], 50, 3, 5, hair); lock([-0.1, 0.05], 48, -2, 5.5, hairL); }
  // ---- the plait: from the nape forward over the shoulder and down the breast
  const pl = [hf([[-0.5, 0.16]])[0], hf([[-0.38, 0.34]])[0], [331, 392], [338, 428], [341, 466], [337, 506], [334, 530]], cur = []; {
    const C = i => pl[Math.max(0, Math.min(pl.length - 1, i))]; for (let i = 0; i < pl.length - 1; i++) for (let k = 0; k < 12; k++) { const t = k / 12, a = C(i - 1), b = C(i), c = C(i + 1), d = C(i + 2); cur.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } cur.push(pl[pl.length - 1]); }
  const L = [0]; for (let i = 1; i < cur.length; i++) L.push(L[i - 1] + Math.hypot(cur[i][0] - cur[i - 1][0], cur[i][1] - cur[i - 1][1])); const tot = L[L.length - 1];
  const at = s => { s = Math.max(0, Math.min(tot, s)); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const p = lerp(cur[i - 1], cur[i], (s - L[i - 1]) / (L[i] - L[i - 1] || 1)), d = norm(sub(cur[i], cur[i - 1])); return [p, d, [-d[1], d[0]]]; };
  const step = 13, n = Math.floor(tot / step), wid = s => 25 - 9 * (s / tot);
  { const l = [], r = []; for (let i = 0; i <= 14; i++) { const s = tot * i / 14, [p, , nn] = at(s), w = wid(s) / 2 - 1; l.push(add(p, mul(nn, w))); r.push(add(p, mul(nn, -w))); } f.part([...l, ...r.reverse()], HR({ fill: hairD, inkW: 1.6, inkHeavy: 3 })); }
  for (let i = 0; i < n; i++) for (const sd of i % 2 ? [1, -1] : [-1, 1]) {
    const s = i * step + (sd > 0 ? step / 2 : 0), w = wid(s) / 2, [a, , na] = at(s), [b, , nb] = at(s + step * 0.75), [c, , nc] = at(s + step * 1.55);
    f.part([add(a, mul(na, sd * w * 0.85)), add(b, mul(nb, sd * w * 1.12)), add(c, mul(nc, sd * w * 0.5)), add(c, mul(nc, -sd * w * 0.2)), add(b, mul(nb, sd * w * 0.05)), add(a, mul(na, sd * w * 0.3))], { fill: (i * 2 + (sd > 0)) % 5 === 1 ? mix(hair, v.grey, 0.45) : hair, shade: 0.35, inkW: 1.1, inkHeavy: 1.7, cast: false, hatch: false });
    f.line([add(a, mul(na, sd * w * 0.62)), add(b, mul(nb, sd * w * 0.72)), add(c, mul(nc, sd * w * 0.22))], 0.9, hairL, { op: 0.7 });
  }
  { const [e] = at(tot); f.part([add(e, [-7, -2]), add(e, [7, -2]), add(e, [9, 12]), [...add(e, [4, 30]), 1], add(e, [1, 22]), [...add(e, [-3, 33]), 1], add(e, [-8, 13])], HR({ inkW: 1.2, inkHeavy: 2, cast: false })); f.line([add(e, [-1, 6]), add(e, [0, 20])], 0.9, hairL, { op: 0.7 });
    f.part([add(e, [-8, -5]), add(e, [8, -5]), add(e, [8, 4]), add(e, [-8, 4])], { fill: rubric, inkW: 1.1, cast: false }); f.line([add(e, [-8, 0]), add(e, [8, -1])], 1, '#3a100a', { op: 0.7 }); }   // tied off with the same red rag
  return hf;
}
module.exports = { drawHead, V };
