// The brethren of the abbey and the folk at its gate, at the newest standard (2026-12-23, art/process/GRADING.md).
// Heads, necks, hair, hands, habits and small gear shared by keeper_aldric.js, keeper_abbot.js, keeper_lucan.js,
// keeper_hosteller.js, keeper_seated.js and folk_new.js. Everything faces screen-right with the breast turned toward us, so the
// near arm is his right. The key light comes from in front and above (the door, the lantern, the candles): brow, nose,
// cheek and chin are lit; the temple, the hollow under the cheekbone, the jaw's side and the nape are in shade.
'use strict';
const KK = require('./kit_keepers');
const T2 = require('./kit_touch2');
const V2 = require('./kit_vessel2');
const V = require('./kit_vessel');
const { K, E, B, INK, P } = KK;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, norm, smooth } = E;
const { split, side } = require('../dirAC');
const { chain } = K;
const { clipDraw } = V;
const T = (f, n) => n + f.o.seed;
const spline = (c, n = 8) => { const o = [], C = i => c[Math.max(0, Math.min(c.length - 1, i))]; for (let i = 0; i < c.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, a = C(i - 1), b = C(i), d = C(i + 1), e = C(i + 2); o.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))); } o.push(c[c.length - 1].slice(0, 2)); return o; };
const at = (c, t) => { const k = Math.max(0, Math.min(0.9999, t)) * (c.length - 1), i = Math.floor(k); return lerp(c[i], c[i + 1], k - i); };

// ---------------------------------------------------------------- cloth
// one garment piece: outline, wool, and what `inside(h)` draws clipped to it. o.edges: draw it open, inking only these edges.
function cloth(f, pts, col, o = {}, inside) {
  const look = V2.wool(f, col, Object.assign({ maxShade: 20, inkHeavy: 3.6, texOp: 0.3 }, o.look));
  const d = o.edges ? V2.open(f, pts, look, o.edges) : f.part(pts, look);
  if (inside) clipDraw(f, d, () => inside(helpers(f, col)));
  return d;
}
function helpers(f, col) {
  return {
    F: (p, w, q) => V2.fold(f, p, w, col, q), C: (p, w = 2.2, op = 0.7) => V2.crease(f, p, w, op),
    lit: (p, op = 0.28) => V2.plane(f, p, col, op),
    dark: (p, op = 0.5, hatch = 0.35) => { f.flat(p, mix(col.dd, '#120c12', 0.3), { op }); if (hatch) f.flat(p, `url(#hatch${f.o.seed})`, { op: hatch }); },
    hem: (p, op = 0.6) => f.line(p, 1, col.dd, { op, dash: '4 3' }),
    // road dust and mud at a hem: clots thickening to the edge
    mud: (x0, x1, y, h, n = 40) => { for (let k = 0; k < n; k++) { const t = Math.pow(f.r(), 0.55), x = x0 + f.r() * (x1 - x0), r = 0.9 + f.r() * 3.2 * t; f.flat(ell([x, y - h * (1 - t)], r * 1.2, r * 0.8, f.r() * 3, 6), f.r() < 0.35 ? '#5a4a34' : '#2a1e12', { op: 0.35 + 0.45 * t }); } },
  };
}

// ---------------------------------------------------------------- the head
// s: { skin, shade, warm, cool, light, lip, iris } colours; lid 0 (open) .. 1 (shut); gaunt, jowl, age 0..1; brow, chin,
// jaw: small offsets in head units; nose: { l, d, b } length, drop and bulb; mouth: 'firm' | 'smile' | 'slack' | 'press';
// browCol, browW, browLift; ear: false hides it; look: where the pupil sits (-1 back .. 1 front, and down).
const SK = {
  pale: { skin: '#cfae94', shade: '#7c6052', warm: '#b06a50', cool: '#54505e', light: '#f0dabc', lip: '#94574a' },
  ruddy: { skin: '#cb9c7c', shade: '#7a5442', warm: '#ac5840', cool: '#524a54', light: '#ecc8a0', lip: '#8e4a3c' },
  brown: { skin: '#a87a58', shade: '#5c3a34', warm: '#9a4a34', cool: '#46343e', light: '#d8ac80', lip: '#74382e' },
  old: { skin: '#cdb09a', shade: '#75594f', warm: '#a8665a', cool: '#5c5266', light: '#ecdcc6', lip: '#8f6258' },
};
function face(f, HC, H, hA, s) {
  const v = Object.assign({ iris: '#5c5a48', lid: 0.45, gaunt: 0, jowl: 0, age: 0.5, brow: 0, chin: 0, chinL: 0, jaw: 0, mouth: 'firm', browCol: '#4a3a2c', browW: 1, browLift: 0 }, SK[s.tone || 'pale'], s);
  const nz = Object.assign({ l: 0, d: 0, b: 0, h: 0 }, s.nose), k = H / 98, g = v.gaunt, jw = v.jowl, S = f.o.seed;
  const hf = frame(HC, hA, H), P_ = (pts, o) => f.part(hf(pts), o), FL = (pts, c, op = 1) => f.flat(hf(pts), c, { op });
  const LN = (pts, w, c = INK, op = 1) => f.line(hf(pts), w * k, c, { op }), ST = (pts, w, c = INK, op) => f.stroke(hf(pts), w * k, c, { op });
  const clip = (pts, fn) => clipDraw(f, smooth(hf(pts), true), fn);
  const bw = v.brow, ch = v.chin, cl = v.chinL;
  const front = [[0.115, -0.515], [0.258, -0.4], [0.31, -0.26], [0.32 + bw, -0.168], [0.298 + bw * 0.4, -0.1], [0.292, -0.01], [0.316, 0.06], [0.312 - g * 0.006, 0.15], [0.3, 0.205], [0.311, 0.244], [0.321, 0.264], [0.306, 0.281], [0.316, 0.3], [0.297, 0.334], [0.31 + ch, 0.384 + cl * 0.4], [0.302 + ch, 0.44 + cl], [0.256 + ch * 0.7, 0.487 + cl], [0.16 + ch * 0.3, 0.5 + cl * 0.8 + jw * 0.02], [0.045, 0.456 + jw * 0.05], [-0.075, 0.358 + jw * 0.05], [-0.175 - v.jaw, 0.235]];
  const back = [[-0.27, 0.225], [-0.365, 0.16], [-0.442, 0.0], [-0.462, -0.18], [-0.41, -0.37], [-0.28, -0.505], [-0.08, -0.556]];
  const head = [...front, ...back];
  P_(head, { fill: v.skin, light: v.skin, shadow: v.shade, shade: 0.3, maxShade: 9 * k, hi: 0, inkW: 0, inkHeavy: 0, hatch: false, cast: false, tex: 'mottle' + S, texOp: 0.3 });
  // where the head turns from the light: temple, orbit, under the cheekbone, the side of the jaw; one line that turns at each bone
  const edge = [[-0.18, -0.6], [-0.15, -0.44], [-0.09, -0.3], [-0.02, -0.2], [0.0, -0.1], [-0.05, -0.02], [-0.055, 0.05], [0.02 + g * 0.03, 0.105], [0.085 + g * 0.045, 0.17], [0.09 + g * 0.05, 0.25], [0.05 + g * 0.03, 0.32], [0.055, 0.4 + jw * 0.03], [0.13, 0.46 + cl], [0.2, 0.55 + cl]];
  clip(head, () => {
    FL([[-0.03, -0.02], [0.08, -0.01], [0.19, 0.03], [0.17, 0.12], [0.07, 0.15], [-0.03, 0.09]], v.warm, 0.2);
    FL([[0.04, 0.0], [0.12, 0.005], [0.19, 0.045], [0.15, 0.1], [0.07, 0.11], [0.01, 0.06]], v.warm, 0.16);
    FL([[0.0, -0.42], [0.13, -0.44], [0.24, -0.35], [0.28, -0.24], [0.16, -0.23], [0.04, -0.26]], v.light, 0.26); FL([[0.08, -0.39], [0.18, -0.38], [0.24, -0.3], [0.17, -0.27], [0.08, -0.3]], v.light, 0.3);   // the brow in the light
    FL([[0.0, 0.03], [0.08, 0.025], [0.16, 0.05], [0.13, 0.085], [0.05, 0.085], [-0.01, 0.065]], v.light, 0.5);   // the cheekbone
    FL([[0.24, 0.36], [0.3, 0.37], [0.3, 0.43], [0.255, 0.46], [0.21, 0.42]].map(q => [q[0] + ch, q[1] + cl]), v.light, 0.34);
    FL([...edge, [-0.7, 0.6], [-0.7, -0.7]], v.shade, 0.5);
    FL([...edge.map(([x, y]) => [x - 0.045, y]), [-0.7, 0.6], [-0.7, -0.7]], mix(v.shade, v.cool, 0.4), 0.38);
    FL([[-0.2, 0.25], [-0.06, 0.38 + jw * 0.05], [0.06, 0.46 + jw * 0.04], [0.17, 0.485 + cl], [0.27, 0.47 + cl], [0.2, 0.6], [-0.2, 0.6]], mix(v.shade, INK, 0.3), 0.55);   // under the jaw
    for (let y = -0.5; y < 0.5; y += 0.062) LN([[-0.5, y - 0.09], [-0.28, y - 0.035], [-0.1 + (y > 0.1 ? 0.12 : 0), y + 0.03]], 1.15, INK, 0.3);   // hatching that follows the skull
    if (g > 0.2) FL([[0.03, 0.115], [0.12, 0.15], [0.19, 0.23], [0.15, 0.31], [0.07, 0.29], [0.03, 0.2]], v.shade, 0.5 * g);
    if (v.over) v.over(FL, LN, ST, hf);
  });
  // ---- the eye: a ball under a heavy lid
  const L = v.lid * 0.036, shut = v.lid >= 0.97, lx = (v.look || [0, 0])[0] * 0.022, ly = (v.look || [0, 0])[1] * 0.012, bl = v.browLift * 0.02;
  FL([[0.02, -0.062], [0.06, -0.11], [0.14, -0.126], [0.225, -0.106], [0.235, -0.04], [0.19, 0.006], [0.11, 0.016], [0.045, -0.012]], mix(v.shade, v.cool, 0.3), 0.42 + g * 0.2);
  FL([[0.265, -0.12], [0.3, -0.118], [0.313 + bw * 0.5, -0.08], [0.303, -0.035], [0.284, -0.03]], mix(v.shade, v.cool, 0.3), 0.6);   // the far socket
  if (!shut) {
    const ball = [[0.056, -0.04], [0.092, -0.076 + L], [0.142, -0.084 + L], [0.192, -0.064 + L * 0.7], [0.208, -0.04], [0.15, -0.026], [0.094, -0.027]];
    FL(ball, '#cfc2a8');
    clip(ball, () => { const c = [0.152 + lx, -0.05 + ly]; FL(ell(c, 0.026, 0.029, 0, 12), mix(v.iris, '#000', 0.62)); FL(ell(c, 0.019, 0.022, 0, 12), v.iris); FL(ell(c, 0.011, 0.013, 0, 10), '#0c0806'); FL([[0.03, -0.1], [0.22, -0.11], [0.212, -0.054 + L * 0.8], [0.14, -0.07 + L], [0.085, -0.062 + L], [0.04, -0.04]], '#33201a', 0.55); });
    FL(ell([0.143 + lx, -0.055 + L * 0.5 + ly], 0.0055, 0.0055, 0, 8), '#fff6e6');
    FL([[0.273, -0.058], [0.292, -0.066 + L * 0.5], [0.307, -0.058], [0.292, -0.047]], '#a8997f'); FL(ell([0.297 + lx * 0.4, -0.056 + ly], 0.0075, 0.009, 0, 8), '#1a120c');
  }
  const lidC = mix(v.skin, v.warm, 0.22);
  if (shut) { FL([[0.03, -0.044], [0.06, -0.09], [0.13, -0.1], [0.198, -0.076], [0.21, -0.038], [0.15, -0.02], [0.08, -0.022]], lidC, 0.95); FL([[0.08, -0.075], [0.13, -0.084], [0.175, -0.066], [0.13, -0.054], [0.08, -0.056]], v.light, 0.35); ST([[0.036, -0.036], [0.08, -0.022], [0.145, -0.018], [0.212, -0.036]], 2.7); for (const x of [0.07, 0.11, 0.15, 0.185]) LN([[x, -0.02], [x + 0.006, -0.008]], 0.9, INK, 0.6); ST([[0.268, -0.05], [0.288, -0.042], [0.31, -0.05]], 2); }
  else {
    FL([[0.02, -0.05], [0.042, -0.09], [0.09, -0.118], [0.15, -0.12], [0.205, -0.092], [0.203, -0.066 + L * 0.7], [0.142, -0.088 + L], [0.09, -0.08 + L], [0.054, -0.044], [0.032, -0.03]], lidC, 0.92);
    ST([[0.036, -0.03], [0.058, -0.048], [0.092, -0.078 + L], [0.142, -0.086 + L], [0.192, -0.066 + L * 0.7], [0.213, -0.036]], 2.7);
    LN([[0.066, -0.034], [0.1, -0.023], [0.152, -0.022], [0.198, -0.036]], 0.9, INK, 0.7); ST([[0.268, -0.058], [0.29, -0.068 + L * 0.5], [0.311, -0.058]], 2);
  }
  LN([[0.014, -0.036], [0.036, -0.066], [0.084, -0.104 + L * 0.4], [0.145, -0.112 + L * 0.4], [0.2, -0.09 + L * 0.3]], 1.15, INK, 0.7);   // the fold over the lid
  LN([[0.05, -0.002], [0.095, 0.02], [0.15, 0.02], [0.19, 0.003]], 1.2, mix(v.shade, INK, 0.45), 0.5 + 0.35 * v.age);   // the pouch
  if (v.age > 0.6) LN([[0.07, 0.036], [0.12, 0.046], [0.168, 0.034]], 1, mix(v.shade, INK, 0.4), 0.55);
  // brows: hairs laid along the ridge
  { const bc = v.browCol, y = -bl; FL([[-0.02, -0.112 + y], [0.03, -0.15 + y], [0.1, -0.166 + y], [0.185, -0.15 + y], [0.238, -0.118], [0.236, -0.096], [0.185, -0.12 + y], [0.11, -0.134 + y], [0.04, -0.126 + y]].map(([a, b]) => [a, -0.13 + (b + 0.13) * v.browW]), bc);
    for (const [x, z] of [[0.0, -0.118], [0.035, -0.13], [0.07, -0.138], [0.105, -0.142], [0.14, -0.138], [0.175, -0.13], [0.205, -0.118]]) LN([[x, z + y], [x - 0.02, z - 0.026 * v.browW + y]], 1, mix(bc, '#e8dcc4', 0.42), 0.7);
    ST([[0.266 + bw * 0.4, -0.114], [0.292 + bw * 0.8, -0.142 + y], [0.324 + bw, -0.152 + y]], 3.1 * v.browW, bc); }
  LN([[0.245, -0.17], [0.253, -0.116]], 1.1, INK, 0.55);
  // ---- the nose
  const nl = nz.l, nd = nz.d, nb = nz.b, nh = nz.h;
  const nose = [[0.262, -0.09], [0.299, -0.092], [0.322 + nh * 0.6, -0.03], [0.346 + nl * 0.4 + nh, 0.025], [0.372 + nl * 0.8 + nh * 0.4, 0.075 + nd * 0.4], [0.388 + nl, 0.108 + nd * 0.8], [0.383 + nl, 0.139 + nd], [0.35 + nl * 0.5, 0.154 + nd * 0.7], [0.315, 0.154 + nd * 0.2], [0.285, 0.164], [0.25 - nb * 0.3, 0.157], [0.232 - nb * 0.5, 0.13], [0.244 - nb * 0.3, 0.094], [0.266, 0.05], [0.268, -0.02]];
  P_(nose, { fill: mix(v.skin, v.warm, 0.12), shade: 0.3, maxShade: 5 * k, shadow: mix(v.shade, v.warm, 0.12), inkW: 0, inkHeavy: 0, cast: false, hatch: false, hi: 0 });
  clip(nose, () => { FL([[0.296, -0.09], [0.318 + nh * 0.6, -0.03], [0.342 + nl * 0.4 + nh, 0.025], [0.378 + nl * 0.9, 0.09 + nd * 0.7], [0.35 + nl * 0.6, 0.09 + nd * 0.6], [0.32, 0.04], [0.298, -0.02]], v.light, 0.5); FL([[0.33, 0.09 + nd * 0.5], [0.378 + nl, 0.096 + nd * 0.8], [0.376 + nl, 0.126 + nd * 0.9], [0.336, 0.128 + nd * 0.6]], v.warm, 0.3); FL([[0.225, 0.142], [0.3, 0.142], [0.4 + nl, 0.132 + nd], [0.4 + nl, 0.2 + nd], [0.225, 0.19]], v.shade, 0.75); FL([[0.255, -0.08], [0.282, -0.06], [0.285, 0.03], [0.262, 0.07], [0.24, 0.1], [0.24, -0.02]], v.shade, 0.42); });
  LN([[0.298 + bw * 0.3, -0.104], [0.302, -0.078], [0.322 + nh * 0.6, -0.03], [0.346 + nl * 0.4 + nh, 0.025], [0.372 + nl * 0.8 + nh * 0.4, 0.075 + nd * 0.4], [0.388 + nl, 0.108 + nd * 0.8], [0.383 + nl, 0.139 + nd], [0.35 + nl * 0.5, 0.154 + nd * 0.7], [0.318, 0.155 + nd * 0.2]], 2.3);
  LN([[0.264, 0.076], [0.24 - nb * 0.3, 0.1], [0.232 - nb * 0.5, 0.132], [0.248 - nb * 0.3, 0.158], [0.278, 0.164]], 1.7, INK, 0.92); FL([[0.288, 0.152], [0.305, 0.14], [0.332, 0.142 + nd * 0.3], [0.336, 0.153 + nd * 0.4], [0.31, 0.158]], '#1c0f0c');
  LN([[0.27, -0.06], [0.277, -0.01], [0.272, 0.05]], 1, INK, 0.38);
  // ---- the mouth
  const m = { firm: [[0.168, 0.285], [0.19, 0.279], [0.22, 0.273], [0.264, 0.274], [0.315, 0.279]], smile: [[0.158, 0.262], [0.182, 0.273], [0.22, 0.279], [0.266, 0.278], [0.316, 0.276]], slack: [[0.17, 0.298], [0.196, 0.284], [0.226, 0.276], [0.266, 0.277], [0.314, 0.281]], press: [[0.17, 0.278], [0.2, 0.276], [0.23, 0.275], [0.268, 0.276], [0.314, 0.278]] }[v.mouth], thin = v.mouth === 'press' ? 0.4 : 1 - 0.45 * v.age;
  if (!v.noMouth) {
    FL([m[1], [0.225, 0.275 - 0.014 * thin], [0.268, 0.276 - 0.022 * thin], [0.29, 0.277 - 0.018 * thin], [0.311, 0.278 - 0.026 * thin], [0.322, 0.266], m[4], m[3], m[2]], mix(v.lip, v.shade, 0.35));
    FL([m[1], m[2], m[3], m[4], [0.316, 0.28 + 0.018 * thin], [0.29, 0.281 + 0.03 * thin], [0.24, 0.28 + 0.028 * thin]], mix(v.lip, v.skin, 0.35)); FL([[0.235, 0.287], [0.27, 0.285], [0.302, 0.288], [0.288, 0.287 + 0.012 * thin], [0.248, 0.287 + 0.011 * thin]], v.light, 0.4);
    ST(m, 2.2); LN([[0.215, 0.324], [0.255, 0.333], [0.292, 0.326]], 1.4, mix(v.shade, INK, 0.5), 0.75);
    if (v.mouth === 'smile') { LN([[0.146, 0.246], [0.15, 0.266], [0.162, 0.282]], 1.2, INK, 0.65); }
  }
  // ---- the years
  const a = v.age;
  LN([[0.226, 0.152], [0.19, 0.19], [0.16, 0.24]].concat(a > 0.7 ? [[0.148, 0.29]] : []), 1.3, INK, 0.35 + 0.35 * a);
  LN([[0.0, -0.028], [-0.055, 0.002]], 1.05, INK, 0.65 * a); LN([[-0.002, -0.05], [-0.066, -0.048]], 1.05, INK, 0.6 * a); LN([[-0.002, -0.074], [-0.055, -0.096]], 1, INK, 0.5 * a);
  LN([[0.02, -0.235], [0.1, -0.258], [0.18, -0.25], [0.26, -0.232]], 1.15, INK, 0.6 * a); if (a > 0.4) LN([[0.03, -0.295], [0.12, -0.318], [0.25, -0.295]], 1.05, INK, 0.5 * a); if (a > 0.7) LN([[0.08, -0.355], [0.15, -0.367], [0.22, -0.35]], 1, INK, 0.4 * a);
  if (a > 0.6) { LN([[0.14, 0.32], [0.126, 0.35], [0.13, 0.385]], 1.1, INK, 0.5 * a); LN([[0.02, 0.36 + jw * 0.03], [0.07, 0.4 + jw * 0.04], [0.09, 0.45 + jw * 0.04]], 1.2, INK, 0.45 * a); }
  if (g > 0.3) { LN([[0.03, 0.105], [0.085, 0.15], [0.11, 0.215], [0.1, 0.28]], 1.3, mix(v.shade, INK, 0.6), 0.7 * g); }
  // ---- outline: thin in the light, heavy under the jaw and round the back
  if (v.bald !== false) { LN([[-0.28, -0.505], [-0.08, -0.556], [0.115, -0.515], [0.258, -0.4]], 2.4); LN([[-0.25, 0.235], [-0.3, 0.215], [-0.375, 0.15], [-0.442, 0.0], [-0.462, -0.18], [-0.41, -0.37], [-0.28, -0.505]], 3.2); }
  LN([[0.115, -0.515], [0.258, -0.4], [0.31, -0.26], [0.32 + bw, -0.168], [0.298 + bw * 0.4, -0.098]], 2.2);
  LN([[0.313, 0.158], [0.3, 0.205], [0.311, 0.244], [0.321, 0.264], [0.306, 0.281], [0.316, 0.3], [0.297, 0.334], [0.31 + ch, 0.384 + cl * 0.4], [0.302 + ch, 0.44 + cl], [0.256 + ch * 0.7, 0.487 + cl], [0.16 + ch * 0.3, 0.5 + cl * 0.8 + jw * 0.02]], 2.5);
  LN([[0.2, 0.497 + cl], [0.16 + ch * 0.3, 0.5 + cl * 0.8 + jw * 0.02], [0.045, 0.456 + jw * 0.05], [-0.075, 0.358 + jw * 0.05], [-0.165 - v.jaw, 0.25], [-0.2 - v.jaw * 0.6, 0.15]], 3);
  if (v.ear !== false) ear(f, hf, v, k);
  return hf;
}
function ear(f, hf, v, k, o = {}) {
  const e = [[-0.142, -0.075], [-0.175, -0.108], [-0.224, -0.096], [-0.25, -0.03], [-0.235, 0.05], [-0.204, 0.112], [-0.184, 0.162], [-0.15, 0.17], [-0.13, 0.13], [-0.135, 0.06], [-0.128, 0.0]];
  const LN = (pts, w, c = INK, op = 1) => f.line(hf(pts), w * k, c, { op }), FL = (pts, c, op = 1) => f.flat(hf(pts), c, { op });
  f.part(hf(e), { fill: mix(v.skin, v.warm, 0.2), shade: 0.3, maxShade: 4 * k, shadow: v.shade, inkW: 1.4 * k, inkHeavy: 2.3 * k, hatch: false });
  FL([[-0.155, -0.06], [-0.185, -0.072], [-0.212, -0.04], [-0.205, 0.02], [-0.18, 0.068], [-0.158, 0.06], [-0.165, 0.01]], mix(v.shade, v.warm, 0.2), 0.95);
  LN([[-0.148, -0.062], [-0.185, -0.08], [-0.22, -0.045], [-0.212, 0.025], [-0.184, 0.08]], 1.15, INK, 0.75); LN([[-0.186, -0.035], [-0.19, 0.01], [-0.168, 0.042]], 1.1, mix(v.skin, v.light, 0.4), 0.8);
  FL([[-0.15, 0.0], [-0.138, 0.01], [-0.14, 0.045], [-0.158, 0.035]], mix(v.skin, v.warm, 0.2)); LN([[-0.158, 0.0], [-0.15, 0.025], [-0.16, 0.05]], 1, INK, 0.7);
}
// the neck: from the collar up under the jaw and the base of the skull. Drawn before the head. b, w: its foot and width there
function neck(f, b, HC, H, hA, s, w = 40, o = {}) {
  const v = Object.assign({}, SK[s.tone || 'pale'], s), hf = frame(HC, hA, H), k = H / 98, g = v.gaunt || 0, j = hf([[-0.36, 0.05], [0.1, 0.42], [0.0, 0.2]]);
  const pts = [add(b, [-w * 0.58, 6]), lerp(add(b, [-w * 0.5, 0]), j[0], 0.5), j[0], j[2], j[1], add(lerp(add(b, [w * 0.44, 0]), j[1], 0.55), [3 * k, 0]), add(b, [w * 0.46, 2]), add(b, [w * 0.5, 10])];
  const d = f.part(pts, { fill: v.skin, shadow: v.shade, light: v.skin, shade: 0.32, maxShade: 8 * k, inkW: 1.5, inkHeavy: 3, tex: T(f, 'mottle'), texOp: 0.3, hatch: false, hi: 0 });
  const X = (u, t) => add(lerp(add(b, [u * w, 2]), hf([[-0.12 + u * 0.42, 0.25]])[0], t), [0, 0]);
  clipDraw(f, d, () => {
    f.flat([X(-0.7, -0.3), X(-0.02, -0.3), X(-0.16, 0.4), X(-0.2, 1.2), X(-1, 1.2)], v.shade, { op: 0.5 });
    f.flat([X(-0.6, 0.62), X(0.1, 0.56), X(0.7, 0.72), X(0.9, 1.4), X(-0.8, 1.4)], mix(v.shade, INK, 0.35), { op: 0.62 });   // the jaw's shadow
    f.stroke([X(-0.32, 1.1), X(-0.1, 0.5), X(0.26, 0.0)], 5 * k, v.light, { op: 0.3 }); f.stroke([X(-0.22, 1.1), X(0.02, 0.45), X(0.34, 0.0)], 2.2 * k, mix(v.shade, INK, 0.35), { op: 0.75 });   // the long muscle from behind the ear to the collarbone
    f.stroke([X(-0.44, 0.8), X(-0.34, 0.4), X(-0.3, 0.05)], 1.6 * k, INK, { op: 0.45 });
    if (g > 0.2) { f.stroke([X(0.12, 0.95), X(0.24, 0.5), X(0.36, 0.1)], 1.7 * k, INK, { op: 0.6 }); f.stroke([X(0.3, 0.9), X(0.4, 0.55), X(0.44, 0.2)], 1.5 * k, INK, { op: 0.5 }); }
    f.flat(ell(X(0.42, 0.42), 4.2 * k, 6 * k, 0.1, 10), v.light, { op: 0.35 }); f.stroke([X(0.34, 0.55), X(0.32, 0.38), X(0.38, 0.26)], 1.5 * k, INK, { op: 0.5 });   // the larynx
    for (let i = 0; i < 3; i++) f.line([X(-0.36, 0.2 + i * 0.16), X(-0.08, 0.14 + i * 0.16), X(0.16, 0.2 + i * 0.15)], 0.9 * k, mix(v.shade, INK, 0.4), { op: 0.42 * (v.age ?? 0.5) });
    if (o.over) o.over(X);
  });
  return X;
}

// ---------------------------------------------------------------- hair
// locks between two curves (head units): a dark ground, then n locks from curve A to curve B, each a tapered leaf with its
// own tone; their tips make the hem. o.curl bends them; o.jit: how uneven the tips are.
function locks(f, hf, A, Bc, n, col, o = {}) {
  const a = spline(A), b = spline(Bc), k = o.k ?? 1, dk = mix(col, '#120c12', 0.6), lt = mix(col, '#f4e6cc', 0.38), ground = [...a, ...b.slice().reverse()];
  if (o.ground !== false) f.flat(hf(ground.filter((_, i) => i % 2 === 0)), dk);
  const id = i => { const x = Math.sin(i * 127.1 + (o.seed || 1) * 31.7) * 43758.5; return x - Math.floor(x); };
  const order = [...Array(n).keys()]; if (o.shuffle !== false) order.sort((p, q) => id(p + 50) - id(q + 50));
  for (const i of order) {
    const t = (i + 0.5) / n, t2 = t + (id(i) - 0.5) * (o.cross ?? 0.05), p = at(a, t), q0 = at(b, t2), d = sub(q0, p), len = E.len(d), nn = [-d[1] / len, d[0] / len], q = add(p, mul(d, 1 + (id(i + 9) - 0.4) * (o.jit ?? 0.25)));
    const cu = (o.curl ?? 0.12) * len * (0.7 + 0.6 * id(i + 3)), w = (o.w ?? 0.05) * (0.7 + 0.6 * id(i + 5)), M = add(lerp(p, q, 0.5), mul(nn, cu)), M1 = add(lerp(p, q, 0.25), mul(nn, cu * 0.7)), M2 = add(lerp(p, q, 0.78), mul(nn, cu * 0.75));
    const leaf = [add(p, mul(nn, w * 0.35)), add(M1, mul(nn, w * 0.5)), add(M, mul(nn, w * 0.5)), add(M2, mul(nn, w * 0.36)), [...q, 1], add(M2, mul(nn, -w * 0.34)), add(M, mul(nn, -w * 0.5)), add(M1, mul(nn, -w * 0.5)), add(p, mul(nn, -w * 0.35))];
    const c = mix(col, id(i + 7) > 0.5 ? lt : dk, 0.32 * Math.abs(id(i + 7) - 0.5) * 2);
    f.flat(hf(leaf), c, { stroke: dk, sw: 0.9 * k }); f.line(hf([lerp(p, M1, 0.4), M, lerp(M2, q, 0.4)]), 0.9 * k, id(i + 11) > 0.45 ? lt : dk, { op: 0.6 });
  }
  if (o.ink) f.line(hf(o.ink), 2.6 * k, INK);
}
// hair cropped to the scalp: a film of its colour, darker at the back, and short stubs lying with the growth
function crop(f, hf, col, o = {}) {
  const k = o.k ?? 1, cap = o.cap || [[0.262, -0.392], [0.115, -0.515], [-0.08, -0.556], [-0.28, -0.505], [-0.41, -0.37], [-0.462, -0.18], [-0.442, 0.0], [-0.38, 0.13], [-0.3, 0.2], [-0.26, 0.1], [-0.235, -0.05], [-0.15, -0.12], [-0.12, -0.24], [-0.02, -0.33], [0.1, -0.37], [0.2, -0.355]];
  const d = smooth(hf(cap), true); f.flat(hf(cap), col, { op: o.op ?? 0.5 });
  clipDraw(f, d, () => { f.flat(hf([[-0.12, -0.7], [-0.2, -0.4], [-0.24, -0.1], [-0.3, 0.3], [-0.7, 0.3], [-0.7, -0.7]]), mix(col, '#1a1418', 0.6), { op: 0.4 });
    for (let i = 0; i < (o.n ?? 520); i++) { const u = -0.46 + f.r() * 0.74, v = -0.55 + f.r() * 0.74, an = Math.atan2(v + 0.2, u + 0.05) + 1.9, L = 0.01 + f.r() * 0.012; f.line(hf([[u, v], [u + Math.cos(an) * L, v + Math.sin(an) * L]]), 0.75 * k, i % 3 ? mix(col, '#fff6e6', 0.32) : mix(col, '#1a1418', 0.6), { op: 0.6, straight: true }); } });
}
function stubble(f, hf, col, o = {}) { const k = o.k ?? 1; for (let i = 0; i < (o.n ?? 150); i++) { const t = f.r(), u = -0.14 + t * 0.44, lo = 0.24 + t * 0.24, up = t < 0.5 ? 0.1 + t * 0.2 : 0.2, v = up + f.r() * (lo - up); if (u > 0.16 && v > 0.25 && v < 0.31) continue; f.line(hf([[u, v], [u + 0.006, v + 0.012]]), 0.8 * k, i % 3 ? col : mix(col, '#fff', 0.4), { op: o.op ?? 0.45, straight: true }); } }

// ---------------------------------------------------------------- hands
const digit = (f, J, w0, w1, skin, o = {}) => T2.inkedFinger(f, J, w0, w1, skin, o.ink || null, o);
// a plate of the hand (back or palm), open at the wrist: ink runs from `from` to `to` of its points only
function plate(f, pts, skin, from, to, o = {}) {
  f.part(pts, { fill: skin, shadow: o.shadow, shade: 0.4, maxShade: 7, inkW: 0, inkHeavy: 0, cast: false, tex: T(f, 'mottle'), texOp: 0.3, hatch: false });
  const L = pts.slice(from, to + 1), n = L.length; f.line(L.slice(0, Math.ceil(n / 2) + 1), o.w0 ?? 1.6, INK); f.line(L.slice(Math.floor(n / 2)), o.w1 ?? 2.6, INK);
  if (o.inside) clipDraw(f, smooth(pts, true), o.inside);
}

// ---------------------------------------------------------------- small gear
// a laid cord round the waist, sagging, with its lay, a knot and two tails that hang plumb
function cord(f, pts, w, col, o = {}) {
  const c = V2.dye(col), rope = (p, w1) => { const ln = spline(p, 6); f.stroke(ln.map(q => add(q, [1, w1 * 0.75])), w1 * 1.2, '#0e0a12', { op: 0.4 }); f.line(ln, w1 + 2.8, INK); f.line(ln, w1, c.c); let s = 0; for (let i = 1; i < ln.length; i++) { const L = E.len(sub(ln[i], ln[i - 1])), d = norm(sub(ln[i], ln[i - 1])), n = [-d[1], d[0]]; for (; s < L; s += w1 * 0.72) { const q = add(ln[i - 1], mul(d, s)); f.line([add(add(q, mul(n, -w1 * 0.46)), mul(d, -w1 * 0.3)), add(add(q, mul(n, w1 * 0.46)), mul(d, w1 * 0.32))], 1.1, c.dd, { op: 0.85 }); f.line([add(add(q, mul(n, -w1 * 0.36)), mul(d, w1 * 0.08)), add(add(q, mul(n, 0)), mul(d, w1 * 0.3))], 0.9, c.l, { op: 0.75 }); } s -= L; } };
  rope(pts, w); if (o.twice) rope(pts.map(q => add(q, [0, w + 1.2])), w);
  const kn = o.knot; if (kn) {
    if (o.tailBone) f.bone(o.tailBone);
    for (const [dx, sw, L] of o.tails || [[-2, -4, 90], [5, 5, 72]]) { const p = add(kn, [dx, 4]), e = add(p, [sw, L]); rope([p, add(p, [sw * 0.8, L * 0.35]), add(p, [sw * 1.2, L * 0.7]), e], w * 0.86); f.part([add(e, [-w * 0.7, -4]), add(e, [w * 0.7, -4]), add(e, [w * 0.8, 4]), add(e, [-w * 0.8, 4])], { fill: c.d, shade: 0.3, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false }); for (let j = -2; j <= 2; j++) f.line([add(e, [j * w * 0.28, 4]), add(e, [j * w * 0.45, 11 + (j & 1) * 3])], 1.2, c.d); }
    if (o.bone) f.bone(o.bone);
    f.part([add(kn, [-w * 1.5, -w * 0.7]), add(kn, [0, -w * 1.3]), add(kn, [w * 1.4, -w * 0.6]), add(kn, [w * 1.5, w * 0.7]), add(kn, [w * 0.2, w * 1.3]), add(kn, [-w * 1.4, w * 0.8])], { fill: c.c, shadow: c.dd, light: c.l, shade: 0.4, inkW: 1.2, inkHeavy: 2, hatch: false }); f.stroke([add(kn, [-w * 1.3, 0]), add(kn, [0, -w * 0.6]), add(kn, [w * 1.3, 0])], 1.7, INK); f.stroke([add(kn, [-w * 0.4, w * 1.1]), add(kn, [w * 0.3, 0]), add(kn, [w * 0.4, -w])], 1.5, INK);
  }
}
// one iron key, hanging from p along angle a: a bow you could put a finger through, collar, shank, a bit with cut wards
function key(f, p, a, L, s, col = '#4a4a4c') {
  const d = rot([1, 0], a), n = [-d[1], d[0]], q = (u, v) => add(add(p, mul(d, u)), mul(n, v)), lt = mix(col, '#e8e4d8', 0.5), dk = mix(col, '#0c0a0c', 0.6);
  const bow = [[0, -s * 0.5], [s * 0.7, -s * 1.05], [s * 1.7, -s * 0.8], [s * 2.1, 0], [s * 1.7, s * 0.8], [s * 0.7, s * 1.05], [0, s * 0.5]].map(z => q(...z)); f.line([...bow, bow[0]], s * 0.62 + 2, INK); f.line([...bow, bow[0]], s * 0.62, col); f.line(bow.slice(1, 4), s * 0.22, lt, { op: 0.8 });
  f.part([q(s * 1.9, -s * 0.26), q(L, -s * 0.22), q(L, s * 0.22), q(s * 1.9, s * 0.26)].map(z => [...z, 1]), { fill: col, shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false }); f.line([q(s * 2.4, -s * 0.06), q(L - 2, -s * 0.05)], 0.9, lt, { op: 0.8, straight: true });
  f.part([q(s * 2.2, -s * 0.5), q(s * 2.65, -s * 0.5), q(s * 2.65, s * 0.5), q(s * 2.2, s * 0.5)], { fill: dk, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false });
  const b = L - s * 1.9; f.part([[b, s * 0.15], [b, s * 1.45], [b + s * 0.45, s * 1.45], [b + s * 0.45, s * 0.9], [b + s * 0.8, s * 0.9], [b + s * 0.8, s * 1.5], [b + s * 1.5, s * 1.5], [b + s * 1.5, s * 0.15]].map(z => [...q(...z), 1]), { fill: col, shade: 0.35, inkW: 1.1, inkHeavy: 1.5, cast: false, hatch: false });
}
// keys on an iron ring that hangs from a strap: seen at a slant, the keys bunched where the ring's foot is
function keysOn(f, h, r, ks, o = {}) {
  const c = add(h, [0, (o.drop ?? 14) + r]), slant = o.slant ?? 0.72, rg = t => add(c, [Math.cos(t) * r * slant, Math.sin(t) * r]);
  const arc = (a, b) => { const p = []; for (let i = 0; i <= 12; i++) p.push(rg(a + (b - a) * i / 12)); return p; }, ring = p => { f.line(p, r * 0.2 + 2.2, INK); f.line(p, r * 0.2, '#56565a'); f.line(p.map(q => add(q, [-0.6, -0.6])), 0.9, '#b8b4aa', { op: 0.7 }); };
  ring(arc(-1.6, 1.55)); ks.forEach((k, i) => { if (i % 2) key(f, rg(Math.PI / 2 + k[0] * 0.9), Math.PI / 2 + k[0] * 0.55, k[1], k[2], k[3] || '#46464a'); });
  ring(arc(1.5, 4.75)); ks.forEach((k, i) => { if (!(i % 2)) key(f, rg(Math.PI / 2 + k[0] * 0.9), Math.PI / 2 + k[0] * 0.55, k[1], k[2], k[3] || '#525256'); });
  f.part([add(h, [-4, -6]), add(h, [4, -6]), add(h, [4.4, o.drop ?? 14]), add(h, [0, (o.drop ?? 14) + r * 0.22]), add(h, [-4.4, o.drop ?? 14])], { fill: o.strap || '#3e2c1c', shade: 0.4, inkW: 1.3, inkHeavy: 2, cast: false }); f.rivet(add(h, [0, (o.drop ?? 14) - 4]), 1.6, '#8a8678');
  return c;
}
// a soft low shoe of turned leather, side on, laced at the instep; foot under a hem. dir +1 right
function shoe(f, A, s, col, o = {}) {
  const gy = o.gy ?? f.o.groundY, h = gy - A[1], X = (u, v) => [A[0] + u * s, gy - v * h], pts = [X(-0.32, 1.25), X(-0.36, 0.7), X(-0.42, 0.3), [...X(-0.38, 0.02), 1], X(0.1, 0.06), X(0.5, 0), [...X(1.12, 0.02), 1], X(1.26, 0.2), X(1.18, 0.42), X(0.92, 0.6), X(0.6, 0.86), X(0.36, 1.2), X(0.34, 1.4)];
  const lt = mix(col, '#f0d8b0', 0.4), dk = mix(col, '#0c0808', 0.55), d = f.part(pts, { fill: col, shade: 0.4, maxShade: 9, tex: T(f, 'mottle'), texOp: 0.35, inkHeavy: 3.4 });
  clipDraw(f, d, () => { f.stroke([X(0.5, 0.82), X(0.86, 0.58), X(1.14, 0.38)], 5, lt, { op: 0.4 }); f.stroke([X(0.5, 0.9), X(0.42, 0.5), X(0.5, 0.2)], 2.4, dk, { op: 0.8 }); f.stroke([X(0.78, 0.66), X(0.7, 0.42), X(0.76, 0.24)], 2.2, dk, { op: 0.8 }); f.stroke([X(0.92, 0.6), X(0.85, 0.4), X(0.9, 0.24)], 1.8, dk, { op: 0.7 }); f.line([X(-0.4, 0.16), X(0.3, 0.18), X(1.2, 0.16)], 1, lt, { op: 0.5, dash: '3 2.5' }); f.flat([X(-0.5, 0), X(-0.5, 0.12), X(0.4, 0.13), X(1.3, 0.12), X(1.3, 0)], dk, { op: 0.7 }); f.stroke([X(-0.36, 0.9), X(-0.26, 0.5), X(-0.3, 0.2)], 2, dk, { op: 0.6 }); f.flat([X(-0.4, 1.5), X(0.4, 1.5), X(0.36, 1.0), X(-0.36, 0.9)], '#120c0c', { op: 0.55 }); });
  if (o.lace !== false) { f.line([X(-0.36, 0.78), X(0.0, 0.7), X(0.46, 1.0)], 3.4, INK); f.line([X(-0.36, 0.78), X(0.0, 0.7), X(0.46, 1.0)], 1.8, mix(col, '#c8a878', 0.35)); }
}
// each foot on its own bone, the ankle cut between shin and foot
const feet = (f, sets, col, o = {}) => { for (const [sfx, A, s] of sets) split(f, () => shoe(f, A, s, sfx === '_f' ? mix(col, '#120c10', 0.25) : col, o), [['shin' + sfx, side(A, [-0.3, -0.95], 14)], ['foot' + sfx, side(A, [0.3, 0.95], 14)]]); };
// hidden legs for the rig, under a long habit
const legs = (f, L, col = '#4a4038') => { for (const [sfx, Hp, Kn, A] of L) { f.bone('thigh' + sfx); f.part(limb(Hp, Kn, 40, 32, { steps: 6 }), { fill: col, tex: T(f, 'weave') }); f.bone('shin' + sfx); f.part(limb(Kn, lerp(Kn, A, 0.8), 32, 24, { steps: 6 }), { fill: col, tex: T(f, 'weave') }); } };
// breath in the cold: a slow cloud
const breath = (f, p, dir = [1, -0.12]) => { for (const [k, rx, ry, op] of [[0.4, 6, 4, 0.36], [1.2, 10, 6, 0.26], [2.3, 14, 8.5, 0.15], [3.6, 18, 10, 0.08]]) KK.glow(f, add(p, mul(dir, k * 9)), rx, ry, '#e6eef4', op); };
// the yard's light and a room's light on the same drawing
const LIGHT = {
  yard: { light: [0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25] },
  room: { light: [0.55, -0.8], keyTint: '#ffcf9a', shadowTint: '#221a1c', rim: null },
};
// a wax seal on its tag of parchment, hanging from p
function seal(f, p, L, r, col = '#7a2018', sw = 0) {
  const e = add(p, [sw, L]); f.part([add(p, [-3.2, 0]), add(p, [3.2, 0]), add(e, [3, -r * 0.4]), add(e, [-3, -r * 0.4])].map(q => [...q, 1]), { fill: '#c8b88e', shade: 0.35, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false });
  const pts = []; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; pts.push(add(e, [Math.cos(a) * r * (0.92 + f.r() * 0.2), Math.sin(a) * r * (0.92 + f.r() * 0.2)])); }
  f.part(pts, { fill: col, shade: 0.4, light: '#c0503c', inkW: 1.2, inkHeavy: 2, cast: false, hatch: false }); f.line([add(e, [-r * 0.35, r * 0.4]), add(e, [-r * 0.35, -r * 0.1]), add(e, [0, -r * 0.48]), add(e, [r * 0.35, -r * 0.1]), add(e, [r * 0.35, r * 0.4])], 1.2, '#3a0c08', { op: 0.85 });   // the abbey's door pressed in it
}
module.exports = { KK, T2, V2, V, K, E, B, INK, P, T, SK, spline, at, cloth, helpers, face, ear, neck, locks, crop, stubble, digit, plate, cord, key, keysOn, shoe, feet, legs, breath, LIGHT, seal, split, side, clipDraw, chain };
