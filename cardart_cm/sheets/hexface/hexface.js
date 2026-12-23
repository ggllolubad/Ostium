'use strict';
// hexface.js: PROPOSAL (2026-12-22), not in the game. Three revised heads for the Hexweaver, drawn with the same figure engine
// (engine.js Fig: part / flat / line / stroke), the same head frame (hf units: head height H, origin at the head's centre,
// facing right), key light, ink weights and hatching as the head in party/dirAC2.js hexweaver().
// drawHead(f, E, variant, { HC, H, hA, neck }) replaces everything from the neck limb to the rubric rag. variant: 'A' | 'B' | 'C'.
const INK = '#14100c';
const SKIN = '#c4a88a', SKIN_S = '#6e5048', BONE = '#cbbf9f', RUBRIC = '#7a2a1c';
const V = {
  // A: hair scraped back off the brow into the plait, dark brown going grey at the temple; ear bare; mouth shut, corners down; the leanest face
  A: { hair: '#412f24', grey: '#8f8578', streaks: 5, style: 'back', mouth: 'shut', iris: '#4a5a34', hollow: 0.3, dx: 0 },
  // B: iron grey, parted in the middle, loose lengths falling past the ear before the plait; the oldest of the three; lips parted on a word, plain teeth
  B: { hair: '#645d55', grey: '#a49d92', streaks: 6, style: 'parted', mouth: 'speak', iris: '#4a5a34', hollow: 0.26, dx: 0.004, old: true },
  // C: dark brown with one iron-grey lock and short strands on the brow; the red rag bound round the head as a band; mouth set, a squarer chin
  C: { hair: '#3e2e25', grey: '#a39a8c', streaks: 4, style: 'band', mouth: 'set', iris: '#4a5a34', hollow: 0.2, dx: 0.012 },
};
function drawHead(f, E, variant, { HC = [370, 350], H = 94, hA = 0.55, neck = [318, 400], rubric = RUBRIC } = {}) {
  const { add, sub, mul, lerp, rot, mix, limb, ell, frame, norm } = E, v = V[variant];
  const hf = frame(HC, hA, H), sock = mix(SKIN, '#2a1712', 0.6), hair = v.hair, hairD = mix(hair, '#0e0a08', 0.55), hairL = mix(hair, v.grey, 0.6);
  const P = (pts, o) => f.part(hf(pts), o), FL = (pts, c, op) => f.flat(hf(pts), c, op ? { op } : {}), LN = (pts, w, c, op) => f.line(hf(pts), w, c, op ? { op } : {});
  const HR = o => Object.assign({ fill: hair, shade: 0.4, maxShade: 11, tex: 'hatch53', texOp: 0.16 }, o);
  // the rig's own hatching laid over a drawn area (the old face carried it as one band over brow and cheek)
  const HX = (pts, op, x) => f.raw(`<path d="${E.smooth(hf(pts), true, 1)}" fill="url(#${x ? 'xhatch' : 'hatch'}53)" opacity="${op}"/>`);
  const drop = (q, pts) => { const a = hf([q])[0]; return pts.map(([x, y]) => add(a, [x, y])); };   // pixels from a head point: hangs with gravity

  // ---- the plait: from under the hair at the nape, forward over the shoulder and down the breast (drawn after the face, before the cap of hair)
  let plaitAt; const rootS = 24, PLAIT = () => {
  f.joint('plait', hf([[-0.34, 0.27]])[0], 'head').bone('plait');   // its own bone, so it can hang plumb whatever the head does
  const pl = [hf([[-0.36, 0.12]])[0], hf([[-0.33, 0.28]])[0], [330, 388], [338, 424], [342, 462], [338, 500], [335, 522]], cur = []; {
    const C = i => pl[Math.max(0, Math.min(pl.length - 1, i))]; for (let i = 0; i < pl.length - 1; i++) for (let k = 0; k < 12; k++) { const t = k / 12, a = C(i - 1), b = C(i), c = C(i + 1), d = C(i + 2); cur.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } cur.push(pl[pl.length - 1]); }
  const L = [0]; for (let i = 1; i < cur.length; i++) L.push(L[i - 1] + Math.hypot(cur[i][0] - cur[i - 1][0], cur[i][1] - cur[i - 1][1])); const tot = L[L.length - 1];
  const at = s => { s = Math.max(0, Math.min(tot, s)); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const p = lerp(cur[i - 1], cur[i], (s - L[i - 1]) / (L[i] - L[i - 1] || 1)), d = norm(sub(cur[i], cur[i - 1])); return [p, d, [-d[1], d[0]]]; };
  plaitAt = at; const step = 12, n = Math.floor(tot / step), wid = s => 25 - 8 * (s / tot);
  { const l = [], r = []; for (let i = 0; i <= 14; i++) { const s = rootS + (tot - rootS) * i / 14, [p, , nn] = at(s), w = wid(s) / 2 - 1; l.push(add(p, mul(nn, w))); r.push(add(p, mul(nn, -w))); } f.part([...l, ...r.reverse()], HR({ fill: hairD, inkW: 1.6, inkHeavy: 3 })); }
  for (let i = 1; i < n; i++) for (const sd of i % 2 ? [1, -1] : [-1, 1]) {
    const s = i * step + (sd > 0 ? step / 2 : 0), w = wid(s) / 2, [a, , na] = at(s), [b, , nb] = at(s + step * 0.6), [c, , nc] = at(s + step * 1.25), [d, , nd] = at(s + step * 1.75);
    f.part([add(a, mul(na, sd * w * 0.8)), add(b, mul(nb, sd * w * 1.12)), add(c, mul(nc, sd * w * 0.85)), add(d, mul(nd, sd * w * 0.12)), add(d, mul(nd, -sd * w * 0.3)), add(c, mul(nc, -sd * w * 0.42)), add(b, mul(nb, -sd * w * 0.12)), add(a, mul(na, sd * w * 0.25))], { fill: (i * 2 + (sd > 0)) % 5 === 1 ? mix(hair, v.grey, 0.55) : mix(hair, v.grey, 0.22), shade: 0.3, maxShade: 3, shadow: hairD, inkW: 1, inkHeavy: 1.5, cast: false, hatch: false });
    f.line([add(a, mul(na, sd * w * 0.62)), add(b, mul(nb, sd * w * 0.62)), add(c, mul(nc, sd * w * 0.25)), add(d, mul(nd, -sd * w * 0.08))], 1, v.grey, { op: 0.6 });
  }
  { const [e] = at(tot); f.part([add(e, [-7, -2]), add(e, [7, -2]), add(e, [9, 12]), [...add(e, [4, 30]), 1], add(e, [1, 22]), [...add(e, [-3, 33]), 1], add(e, [-8, 13])], HR({ inkW: 1.2, inkHeavy: 2, cast: false })); f.line([add(e, [-1, 6]), add(e, [0, 20])], 0.9, hairL, { op: 0.7 });
    f.part([add(e, [-8, -5]), add(e, [8, -5]), add(e, [8, 4]), add(e, [-8, 4])], { fill: rubric, inkW: 1.1, cast: false }); f.line([add(e, [-8, 0]), add(e, [8, -1])], 1, '#3a100a', { op: 0.7 }); }   // tied off with the same red rag
  f.bone('head');
  };

  // ---- B only: half of her hair is left loose down her back, behind the neck and the candles
  if (v.style === 'parted') {
    const n0 = hf([[-0.5, -0.2]])[0], n1 = hf([[-0.2, 0.2]])[0];
    f.part([n0, add(n0, [-14, 20]), add(n0, [-31, 48]), add(n0, [-40, 80]), [...add(n0, [-38, 104]), 1], add(n0, [-24, 90]), [...add(n0, [-14, 106]), 1], add(n0, [4, 90]), [...add(n0, [24, 92]), 1], add(n1, [-6, 40]), add(n1, [0, 8])], HR({ shade: 0.3 }));
    for (const [x, c, w] of [[-33, v.grey, 1.4], [-26, hairD, 1.6], [-20, hairL, 1.1], [-14, v.grey, 1.4], [-7, hairD, 1.5]]) f.line([add(n0, [x * 0.3 + 6, 8]), add(n0, [x * 0.8, 44]), add(n0, [x, 80])], w, c, { op: 0.7 });
  }
  // ---- the back of the head, behind the face and neck
  P([[0.1, -0.48], [-0.16, -0.54], [-0.4, -0.48], [-0.53, -0.28], [-0.55, -0.04], [-0.48, 0.16], [-0.36, 0.32], [-0.22, 0.28], [-0.1, 0.0]], HR());
  // ---- neck: slimmer than before, a cord and a shadow under the jaw join it to the head
  f.part(limb(neck, add(HC, [-17, 22]), 28, 23), { fill: SKIN, shadow: SKIN_S, tex: 'mottle53', texOp: 0.45, maxShade: 9 });
  f.flat([add(HC, [-30, 16]), add(HC, [2, 34]), add(HC, [-4, 41]), add(HC, [-18, 38]), add(HC, [-34, 30])], sock, { op: 0.5 });
  f.line([add(HC, [-24, 30]), add(HC, [-32, 40]), add(HC, [-38, 50])], 1, INK, { op: 0.5 });
  // ---- face: high brow without a ridge, cheekbone, a narrow jaw rising to the ear, a small square chin
  const dx = v.dx, face = [[-0.28, -0.38], [-0.08, -0.5], [0.15, -0.485], [0.275, -0.36], [0.322, -0.19], [0.31, -0.095], [0.306, -0.02], [0.328, 0.06], [0.318, 0.16], [0.297, 0.24], [0.302, 0.31], [0.3 + dx, 0.385], [0.268 + dx, 0.452 + dx], [0.18, 0.47 + dx], [0.07 - dx, 0.415 + dx], [-0.065 - dx, 0.305 + dx], [-0.16 - dx, 0.18], [-0.22, 0.03], [-0.33, -0.13]];
  P(face, { fill: SKIN, shade: 0.42, maxShade: 11, shadow: '#8c6a58', hatch: false, tex: 'mottle53', texOp: 0.45 });   // no hatching on chin and jaw: at card size it read as a beard
  FL([[-0.15, 0.17], [-0.04, 0.29], [0.08, 0.39], [0.17, 0.44], [0.2, 0.45], [0.16, 0.468 + dx], [0.07, 0.42 + dx], [-0.06, 0.31 + dx]], sock, 0.34);   // under-jaw plane, thin
  // cheekbone: the hollow sits under it, not on the jaw
  const hol = [[-0.09, 0.075], [0.04, 0.125], [0.17, 0.155], [0.165, 0.225], [0.115, 0.29], [0.03, 0.27], [-0.05, 0.17]];
  FL(hol, sock, v.hollow); HX(hol, 0.22);
  FL([[0.02, 0.055], [0.12, 0.055], [0.19, 0.09], [0.12, 0.112], [0.04, 0.095]], mix(SKIN, '#fff1d6', 0.45), 0.5);
  LN([[-0.05, 0.1], [0.04, 0.15], [0.085, 0.24], [0.08, 0.3]], 1.1, INK, 0.5);
  // ---- soot: a hand's breadth wiped across the brow and down over the cheekbone, with the rig's hatching in it
  const soot = [[-0.1, -0.14], [-0.01, -0.16], [0.14, -0.175], [0.27, -0.19], [0.318, -0.15], [0.306, -0.02], [0.24, 0.02], [0.1, 0.045], [-0.02, 0.075], [-0.1, 0.04]];
  FL(soot, '#2c211b', 0.34); HX(soot, 0.34); HX([[-0.12, -0.12], [0.3, -0.14], [0.3, -0.02], [-0.1, 0.03]], 0.22, 1);
  FL([[-0.1, 0.1], [0.02, 0.092], [0.15, 0.068], [0.22, 0.072], [0.13, 0.1], [0.0, 0.122]], '#2c211b', 0.26);
  // ---- the eye, under a heavy upper lid
  FL([[0.048, -0.04], [0.118, -0.1], [0.203, -0.075], [0.208, -0.03], [0.128, -0.005]], sock, 0.4); FL([[0.262, -0.1], [0.3, -0.12], [0.316, -0.09], [0.304, -0.03], [0.28, -0.03]], sock, 0.45);   // she is all but in profile: the far eye is behind the bridge
  FL([[0.068, -0.048], [0.128, -0.076], [0.19, -0.054], [0.133, -0.028]], '#d9cdb4');
  FL(ell([0.146, -0.055], 0.018, 0.021, 0, 8), v.iris); FL(ell([0.148, -0.055], 0.009, 0.011, 0, 6), '#0e0a08'); FL(ell([0.14, -0.061], 0.005, 0.005, 0, 6), '#fff');
  LN([[0.046, -0.04], [0.088, -0.07], [0.143, -0.078], [0.186, -0.062], [0.202, -0.045]], 2.3, INK);
  LN([[0.068, -0.043], [0.133, -0.025], [0.19, -0.045]], 0.9, INK, 0.7);
  LN([[0.048, -0.075], [0.118, -0.105], [0.193, -0.085]], 1, INK, 0.6);   // the heavy lid's fold
  // brows: straight, drawn down to the nose
  const bc = mix(hair, '#000', 0.4);
  f.stroke(hf([[0.012, -0.132], [0.11, -0.142], [0.222, -0.1]]), H * 0.034, bc); f.stroke(hf([[0.272, -0.112], [0.3, -0.142], [0.327, -0.15]]), H * 0.024, bc);
  LN([[0.232, -0.165], [0.242, -0.1]], 1.1, INK, 0.7); LN([[0.256, -0.165], [0.258, -0.125]], 0.9, INK, 0.5);   // the frown
  // ---- nose: ordinary size, broken once: out at the break, flat below it, a blunt level tip
  const nose = [[0.258, -0.075], [0.303, -0.055], [0.342, -0.016], [0.349, 0.018], [0.337, 0.05], [0.342, 0.08], [0.36, 0.11], [0.366, 0.13], [0.352, 0.149], [0.32, 0.155], [0.28, 0.155], [0.25, 0.146], [0.243, 0.115], [0.255, 0.085], [0.258, 0.045], [0.272, 0.01], [0.25, -0.03]];
  P(nose, { fill: mix(SKIN, '#a3553f', 0.14), shade: 0.3, maxShade: 4, shadow: '#8c6a58', inkW: 0, inkHeavy: 0, cast: false, hatch: false });
  FL([[0.275, -0.05], [0.31, -0.035], [0.346, -0.01], [0.34, 0.03], [0.275, 0.02], [0.262, -0.02]], '#2c211b', 0.3);   // the soot runs over the bridge
  LN([[0.303, -0.056], [0.342, -0.016], [0.349, 0.018], [0.337, 0.05], [0.342, 0.08], [0.36, 0.11], [0.366, 0.13], [0.352, 0.149], [0.32, 0.156]], 2.3, INK);
  LN([[0.252, -0.035], [0.275, 0.01], [0.259, 0.045], [0.253, 0.085]], 1.1, INK, 0.65);   // the near side of the bridge, kinked with it
  LN([[0.284, 0.022], [0.308, 0.03], [0.332, 0.05]], 1, INK, 0.6);   // the step where it was broken
  LN([[0.254, 0.104], [0.243, 0.128], [0.257, 0.147], [0.277, 0.146]], 1.2, INK, 0.85); LN([[0.283, 0.148], [0.305, 0.142], [0.325, 0.15]], 1.5, INK);
  // ---- mouth
  const lip = mix(SKIN, '#7a3a2e', 0.3);
  if (v.mouth === 'speak') {
    FL([[0.175, 0.287], [0.235, 0.24], [0.268, 0.243], [0.305, 0.25], [0.298, 0.275], [0.283, 0.315], [0.225, 0.318]], lip);
    FL([[0.18, 0.288], [0.236, 0.255], [0.3, 0.258], [0.283, 0.295], [0.228, 0.298]], '#2a0e0a');
    FL([[0.2, 0.273], [0.24, 0.257], [0.297, 0.262], [0.29, 0.274], [0.235, 0.274]], '#d8ccb0'); for (const x of [0.228, 0.252, 0.275]) LN([[x, 0.257], [x, 0.273]], 0.6, '#6a5a48', 0.8);
    LN([[0.163, 0.297], [0.19, 0.275], [0.236, 0.253], [0.305, 0.26]], 1.4, INK); LN([[0.178, 0.29], [0.228, 0.302], [0.283, 0.297]], 1, INK, 0.8);
  } else {
    const d = v.mouth === 'shut' ? 0.012 : 0.004;
    FL([[0.172, 0.272 + d], [0.225, 0.256], [0.262, 0.259], [0.3, 0.258], [0.308, 0.27], [0.24, 0.272]], lip, 0.85); FL([[0.185, 0.278], [0.24, 0.272], [0.305, 0.274], [0.29, 0.296], [0.228, 0.298]], mix(lip, '#fff1d6', 0.12), 0.85);
    f.stroke(hf([[0.158, 0.285 + d], [0.205, 0.272], [0.255, 0.27], [0.312, 0.276]]), H * 0.022, INK); LN([[0.205, 0.322], [0.245, 0.328], [0.28, 0.322]], 1, INK, 0.45);
  }
  // ---- weather: lines, thin
  LN([[0.224, 0.15], [0.182, 0.2], [0.152, 0.262]], 1.2, INK, 0.7);
  LN([[0.152, 0.296], [0.14, 0.32], [0.142, 0.36]], 1.2, INK, 0.65);
  LN([[0.05, 0.004], [0.115, 0.022], [0.175, 0.004]], 1, INK, 0.6); LN([[0.07, 0.03], [0.125, 0.042], [0.175, 0.026]], 0.9, INK, 0.4);
  LN([[0.01, -0.03], [-0.045, -0.005]], 1, INK, 0.6); LN([[0.01, -0.052], [-0.055, -0.052]], 1, INK, 0.55); LN([[0.01, -0.074], [-0.045, -0.1]], 0.9, INK, 0.45);
  LN([[0.04, -0.225], [0.14, -0.245], [0.24, -0.225]], 1, INK, 0.45); LN([[0.07, -0.275], [0.15, -0.292], [0.23, -0.275]], 0.9, INK, 0.38);
  LN([[0.02, 0.335], [0.1, 0.385]], 0.9, INK, 0.35);
  if (v.old) { LN([[0.115, 0.2], [0.125, 0.26], [0.112, 0.32]], 1, INK, 0.5); LN([[-0.03, 0.19], [0.0, 0.27]], 0.9, INK, 0.4); LN([[0.09, -0.325], [0.16, -0.338], [0.22, -0.32]], 0.9, INK, 0.3); LN([[0.225, 0.236], [0.228, 0.22]], 0.8, INK, 0.5); LN([[0.27, 0.232], [0.272, 0.217]], 0.8, INK, 0.5); }

  // ---- loose hair that hangs plumb, rooted under the cap of hair: broad at the root, curling a little to a point
  const lock = (q, l, sw, w, c = hair) => { const a = hf([q])[0], y = t => l * t, x = t => sw * Math.sin(t * 2.6), W = t => w * (1 - 0.8 * t) / 2, ts = [0, 0.25, 0.5, 0.75]; f.part([...ts.map(t => add(a, [x(t) - W(t), y(t)])), [...add(a, [x(1), l]), 1], ...ts.slice().reverse().map(t => add(a, [x(t) + W(t), y(t)]))], { fill: c, shade: 0.3, inkW: 1, inkHeavy: 1.6, cast: false, hatch: false }); };
  if (v.style === 'back') { lock([-0.13, -0.17], 44, -4, 4.5); }
  if (v.style === 'band') { lock([0.2, -0.36], 20, 4, 5); lock([0.1, -0.35], 24, -4, 5); lock([-0.12, -0.2], 50, -4, 5.5); }
  if (v.style === 'parted') { lock([-0.06, -0.12], 50, -6, 6, hairL); lock([-0.16, 0.08], 54, -5, 9); }
  PLAIT();
  // ---- hair over the skull
  const CAP = {
    back: [[0.268, -0.39], [0.2, -0.49], [0.02, -0.555], [-0.2, -0.565], [-0.4, -0.5], [-0.54, -0.3], [-0.565, -0.06], [-0.5, 0.14], [-0.425, 0.29], [-0.34, 0.37], [-0.265, 0.3], [-0.235, 0.12], [-0.2, -0.06], [-0.12, -0.13], [-0.05, -0.24], [0.04, -0.345], [0.16, -0.4]],
    parted: [[0.275, -0.37], [0.21, -0.49], [0.04, -0.56], [-0.2, -0.57], [-0.4, -0.5], [-0.54, -0.3], [-0.565, -0.06], [-0.5, 0.14], [-0.425, 0.29], [-0.34, 0.38], [-0.25, 0.34], [-0.15, 0.22], [-0.09, 0.06], [-0.04, -0.12], [0.03, -0.27], [0.14, -0.38], [0.21, -0.41]],
    band: [[0.29, -0.33], [0.24, -0.46], [0.05, -0.555], [-0.2, -0.57], [-0.4, -0.5], [-0.54, -0.3], [-0.565, -0.06], [-0.5, 0.14], [-0.425, 0.29], [-0.34, 0.37], [-0.265, 0.3], [-0.235, 0.12], [-0.2, -0.06], [-0.13, -0.12], [-0.08, -0.21], [0.02, -0.29], [0.1, -0.31], [0.16, -0.34], [0.22, -0.31]],
  }[v.style];
  P(CAP, HR());
  if (v.style === 'parted') P([[0.2, -0.45], [0.27, -0.42], [0.325, -0.3], [0.345, -0.16], [0.335, -0.06], [0.315, -0.15], [0.285, -0.28]], HR({ inkW: 1.1, inkHeavy: 1.8, cast: false }));   // the far side of the parting
  // combed strands: every one runs from the hairline over the skull to the root of the plait at the nape, dark grooves and grey hairs between them
  const line0 = v.style === 'parted' ? [[0.215, -0.445], [0.13, -0.385], [0.03, -0.27], [-0.04, -0.12], [-0.09, 0.05]] : v.style === 'band' ? [[0.25, -0.43], [0.14, -0.36], [0.02, -0.31], [-0.08, -0.22], [-0.17, -0.09]] : [[0.23, -0.435], [0.13, -0.4], [0.03, -0.345], [-0.06, -0.24], [-0.16, -0.1]];
  const top = [[-0.02, -0.535], [-0.27, -0.525], [-0.5, -0.29], [-0.525, -0.05], [-0.45, 0.17], [-0.365, 0.33]], low = v.style === 'parted' ? [[-0.12, 0.1], [-0.16, 0.14], [-0.2, 0.18], [-0.24, 0.22], [-0.27, 0.26], [-0.3, 0.31]] : [[-0.2, -0.02], [-0.225, 0.04], [-0.24, 0.1], [-0.255, 0.16], [-0.27, 0.22], [-0.3, 0.3]];
  const strand = (t, w, c, op, u0 = 0) => { const k = t * (line0.length - 1), j = Math.min(line0.length - 2, Math.floor(k)), a = lerp(line0[j], line0[j + 1], k - j), q = [[a[0] - 0.012, a[1] + 0.004], ...top.map((p, i) => lerp(p, low[i], Math.pow(t, 0.9)))]; LN(u0 ? q.slice(u0) : q, w, c, op); };
  for (let i = 0; i < 9; i++) strand(0.04 + i * 0.115, i % 2 ? 1.1 : 1.7, hairD, 0.8, i % 4 === 2 ? 1 : 0);
  for (let i = 0; i < v.streaks * 2; i++) strand((i + 0.35) / (v.streaks * 2), i % 3 ? 1 : 1.7, i % 3 === 1 ? hairL : v.grey, i % 3 === 1 ? 0.6 : 0.7, i % 5 === 3 ? 2 : 0);
  if (v.style !== 'parted') for (const t of [0.68, 0.74]) strand(t, 2.2, v.grey, 0.75);   // the grey lock from the temple
  // ear, over the hair drawn back behind it
  if (v.style !== 'parted') {
    P([[-0.13, -0.1], [-0.2, -0.09], [-0.235, -0.01], [-0.21, 0.08], [-0.165, 0.15], [-0.12, 0.12], [-0.115, 0.02]], { fill: mix(SKIN, '#9a4c3a', 0.18), shade: 0.5, inkW: 1, inkHeavy: 1.6, cast: false });
    LN([[-0.14, -0.055], [-0.195, -0.03], [-0.185, 0.045], [-0.15, 0.065]], 1, mix(SKIN, '#000', 0.55), 0.8);
  }
  { const [a, d, nn] = plaitAt(rootS), q = (x, y) => add(a, add(mul(nn, x), mul(d, y))); f.part([q(-9.5, -4), q(9.5, -4), q(9, 5), q(-9, 5)], { fill: '#6a5a44', inkW: 1.2, inkHeavy: 2, cast: false, shade: 0.3 }); f.line([q(-9, -1), q(9, 0)], 1, INK, { op: 0.6 }); f.line([q(-9, 2), q(9, 3)], 1, INK, { op: 0.6 }); }   // cord bound round the root of the plait
  // ---- pin and rag, as before
  if (v.style === 'band') {
    P([[0.298, -0.35], [0.28, -0.42], [0.1, -0.455], [-0.12, -0.4], [-0.33, -0.25], [-0.49, -0.06], [-0.52, 0.04], [-0.46, 0.05], [-0.3, -0.14], [-0.11, -0.3], [0.1, -0.37], [0.2, -0.36]], { fill: mix(rubric, '#3a2018', 0.35), inkW: 1.2, inkHeavy: 2, shade: 0.35, maxShade: 6, tex: 'weave53', texOp: 0.4, cast: false });
    LN([[0.24, -0.39], [0.06, -0.41], [-0.14, -0.345], [-0.35, -0.17]], 1, '#3a100a', 0.7);
    P([[-0.47, -0.05], [-0.55, -0.07], [-0.61, 0.0], [-0.55, 0.08], [-0.47, 0.06]], { fill: mix(rubric, '#3a2018', 0.35), inkW: 1.1, cast: false }); f.part(drop([-0.55, 0.04], [[-4, 0], [4, -1], [1, 16], [-3, 30], [-9, 27], [-6, 13]]), { fill: mix(rubric, '#3a2018', 0.35), inkW: 1.1, cast: false });
    P([[-0.42, -0.32], [0.02, -0.69], [0.055, -0.65], [-0.385, -0.28]], { fill: BONE, inkW: 1, cast: false }); P(ell([0.045, -0.685], 0.036, 0.036, 0, 8), { fill: BONE, inkW: 1 });
  } else {
    P([[-0.42, -0.26], [0.11, -0.66], [0.14, -0.62], [-0.39, -0.22]], { fill: BONE, inkW: 1, cast: false }); P(ell([0.13, -0.66], 0.035, 0.035, 0, 8), { fill: BONE, inkW: 1 });
    P([[-0.44, -0.12], [-0.54, -0.1], [-0.67, 0.16], [-0.6, 0.21], [-0.53, 0.02], [-0.42, -0.03]], { fill: rubric, inkW: 1.1, cast: false });
  }
  return hf;
}
module.exports = { drawHead, V };
