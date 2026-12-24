// The three weapons a Bulwark can be given (data/run.json: w_rusted_mace, w_templar_hammer, w_gatebreaker), drawn in the heroes' own
// hand to lie in his fist where his own mace lies (dirAC.js bulwark, bone 'mace'). Trial for Cole, 2026-12-24.
// Each weapon is one layer on the bone 'mace', on his canvas; tools/art/held_weapons.py turns it into assets/art/held and data/held_weapons.json.
// The things themselves are those of tools/art/items3d/gear.py: same head, same leather, same cross, same ram.
//
// Space: u runs along the haft from the fist to the head, v across it on the striking side (when the arm comes down, v goes first), w toward us.
// The weapon is turned a little about its haft and tipped a little to us, so three sides of a head show: its flank, its face and its top.
'use strict';
const E = require('../engine');
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, norm, Fig } = E;
const INK = '#1a120c';
const base = seed => ({ mode: 'ink', seed, ink: INK, shadowTint: '#2a1f2a', keyTint: '#fff3d8', rim: null, grimeY: 640, groundY: 790, mud: '#3a2a18', wobble: 1.8, inkW: 1.6, inkHeavy: 3.6 });

const WN = [336, 408];              // his wrist: the pivot of 'hand_n' and 'mace' (dirAC.js)
const G = [344, 412];               // where the haft runs through the closed fist, in the palm, on the far side of the back of the hand
const A = -48.5 * Math.PI / 180;    // the haft's lie at rest: his own mace's, two degrees nearer the line of his knuckles
const FI = 26 * Math.PI / 180, TIP = 0.3;
const cF = Math.cos(FI), sF = Math.sin(FI);
let X0 = 0, K = 1;                  // a head is drawn at its own size round the point X0 of the haft
const P = (u, v = 0, w = 0) => add(G, rot([X0 + (u - X0 - TIP * w) * K, (v * cF - w * sF) * K], A));
const Q = (u, v = 0) => add(G, rot([u, v], A));   // flat on the picture

function figure(seed, x0 = 0, k = 1) {
  X0 = x0; K = k;
  const f = new Fig(base(seed));
  f.joint('hand_n', WN).joint('mace', WN, 'hand_n');
  f.bone('mace');
  return f;
}
const small = { inkW: 1.1, inkHeavy: 1.9, cast: false };
const S = pts => pts.map(p => [p[0], p[1], 1]);

function clip(f, pts, draw, k = 1) {
  const i0 = f.out.length; draw();
  const body = f.out.splice(i0).join('\n'), id = f.id('wc');
  f.defs.push(`<clipPath id="${id}"><path d="${E.smooth(pts, true, k)}"/></clipPath>`);
  f.raw(`<g clip-path="url(#${id})">${body}</g>`);
}

// a wooden haft from u0 to u1: long grain, a lit upper edge, dents and hand-dark
function haft(f, u0, u1, w0, w1, col, T) {
  const a = Q(u0), b = Q(u1), pts = limb(a, b, w0, w1, { steps: 8, p: [[0.7, 0.05, 0.05]], q: [[0.45, 0.05, 0.05]] });
  f.part(pts, { fill: col, shade: 0.42, tex: 'wood' + T, texOp: 0.3 });
  clip(f, pts, () => {
    f.line([lp(a, b, 0.02, -w0 * 0.24), lp(a, b, 0.98, -w1 * 0.24)], 1.6, mix(col, '#ffe2b0', 0.32), { op: 0.6, straight: true });
    for (let i = 0; i < 9; i++) { const t = 0.03 + f.r() * 0.8, o = (f.r() - 0.4) * w0 * 0.7; f.line([lp(a, b, t, o), lp(a, b, t + 0.05 + f.r() * 0.12, o + (f.r() - 0.5) * 1.6)], 0.9, INK, { op: 0.7 }); }
    for (let i = 0; i < 5; i++) { const t = 0.25 + f.r() * 0.6, o = -w0 * 0.42; f.line([lp(a, b, t, o), lp(a, b, t + 0.012, o + 3)], 1.5, INK, { op: 0.8 }); }
  });
}
// leather wound round the haft, each turn a strip of its own that overlaps the last
function wound(f, u0, u1, w, n, col) {
  const L = (u1 - u0) / n;
  f.part(limb(Q(u0 - 1), Q(u1 + 1), w - 1, w - 1.5, { steps: 6 }), { fill: mix(col, '#000', 0.35), shade: 0.4, inkW: 1.4, inkHeavy: 2.4 });
  for (let i = 0; i < n; i++) {
    const u = u0 + i * L, j = (f.r() - 0.5) * 1.4, h = w / 2 + 0.6 + f.r() * 0.7;
    f.part([Q(u + j - 2.5, -h), Q(u + L * 0.86 - 2.5, -h - 0.3), Q(u + L * 0.98, 0), Q(u + L * 0.86 + 2.5, h), Q(u + j + 2.5, h + 0.2), Q(u + L * 0.1, 0)], { fill: i % 3 === 1 ? mix(col, '#000', 0.1) : col, shade: 0.45, inkW: 0.9, inkHeavy: 1.5, cast: false, hatch: false, k: 0.8 });
    if (i % 2 === 0) f.line([Q(u + L * 0.28 - 1.5, -h * 0.62), Q(u + L * 0.42, -h * 0.1)], 1.1, mix(col, '#ffd9b0', 0.4), { op: 0.7 });
  }
}
// a turned ring or cap on the haft: [u0, u1] and its half widths at both edges
function collar(f, u0, u1, h0, h1, col, o = {}) {
  const c = (u, h, d) => [Q(u - d, -h * 0.5), Q(u - d * 1.2, 0), Q(u - d, h * 0.5)];   // the ring's near edge bows toward the hand: we look a little down on it
  f.part([[...Q(u0, -h0), 1], ...c(u0, h0, 1.8), [...Q(u0, h0), 1], [...Q(u1, h1), 1], ...c(u1, h1, 1.4).reverse(), [...Q(u1, -h1), 1]], Object.assign({ fill: col, shade: 0.42 }, small, o));
  f.line([Q(u0 + 2, -h0 * 0.62), Q(u1 - 1.5, -h1 * 0.62)], 1.3, mix(col, '#fff', 0.5), { op: 0.75 });
}
// one side of a head: hard corners, its own grey, a chipped light edge along the given sides
function side(f, pts, col, o = {}) { f.part(o.soft ? pts : S(pts), Object.assign({ fill: col, shade: 0.4, inkW: 1.4, inkHeavy: 2.6, cast: false }, o)); }
function edge(f, a, b, col = '#d9dade', w = 1.5, op = 0.8) {   // the worn light on an edge, broken by nicks
  let t = 0.03; while (t < 0.95) { const e = Math.min(0.97, t + 0.2 + f.r() * 0.4); f.line([lerp(a, b, t), lerp(a, b, e)], w * (0.7 + f.r() * 0.5), col, { straight: true, op }); t = e + 0.02 + f.r() * 0.05; }
}
const nick = (f, p, a, l = 5) => { const d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]]; f.flat(S([add(p, mul(n, -l * 0.42)), add(p, mul(d, l)), add(p, mul(n, l * 0.42))]), INK, { op: 0.9 }); f.line([add(p, mul(n, l * 0.5)), add(p, add(mul(d, l), mul(n, 0.8)))], 0.9, '#c9ccd0', { op: 0.7, straight: true }); };
// rust: ragged stains with a dark bite in the middle, clipped to the piece they sit on
function rust(f, pts, at, r, n, k = 1) {
  clip(f, pts, () => {
    for (let i = 0; i < n; i++) {
      const c = add(at, [(f.r() - 0.5) * r * 2, (f.r() - 0.5) * r * 2]), s = 2.5 + f.r() * r * 0.3, e = [];
      for (let j = 0; j < 9; j++) { const q = j / 9 * 6.283, m = s * (0.55 + f.r() * 0.7); e.push(add(c, [Math.cos(q) * m * 1.2, Math.sin(q) * m])); }
      f.flat(e, ['#643820', '#744126', '#84492a', '#4e2b1b'][Math.floor(f.r() * 4)], { op: 0.55, k: 0.7 });
      if (i % 3 === 0) f.flat(ell(add(c, [s * 0.2, s * 0.1]), s * 0.28, s * 0.16, f.r() * 3, 6), '#2c170f', { op: 0.75 });
      for (let j = 0; j < 3; j++) f.flat(ell(add(c, [(f.r() - 0.5) * s * 2.6, (f.r() - 0.5) * s * 2.6]), 0.9, 0.7, 0, 5), f.r() < 0.5 ? '#b0683a' : '#2c170f', { op: 0.8 });
    }
  }, k);
}

// ------------------------------------------------------------------ RUSTED MACE
// Seven flanges round a socket, a spike, and most of it gone to rust: the poorest of the three, and the nearest to his own.
function rustedMace() {
  const f = figure(7311), T = 7311, iron = '#6a6260', hc = '#4e3420', X = 212;   // X: where the head begins
  haft(f, -46, X + 8, 12.5, 11.5, hc, T);
  wound(f, -44, 46, 14.5, 9, '#4a2f1e');
  collar(f, -58, -46, 8.5, 7.6, '#5a4a40');
  // the thong through the butt: a loose loop that lies back over the wrist's side of the haft
  f.line([Q(-50, 2), Q(-66, 7), Q(-76, 1), Q(-70, -7), Q(-56, -5)], 4.4, INK); f.line([Q(-50, 2), Q(-66, 7), Q(-76, 1), Q(-70, -7), Q(-56, -5)], 2.4, '#6a4227');
  collar(f, 48, 57, 8.4, 8.4, '#5e4c40');
  // seven flanges: each stands off the socket at its own turn. s: how far out to the side it shows (-1..1), c: towards us or away
  const prof = [[3, 10], [15, 29], [27, 41], [51, 43], [65, 27], [81, 10]];
  const fl = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * Math.PI + 0.1; fl.push([Math.sin(a), Math.cos(a), i]); }
  fl.sort((a, b) => a[1] - b[1]);
  const drawF = ([s, c, i]) => {
    const near = c >= 0, lit = s < -0.1;
    const tone = near ? mix(iron, lit ? '#fff' : '#000', lit ? 0.14 : 0.16) : mix(iron, '#3a1c10', 0.62);
    const at = (u, r) => Q(X + u - c * 3.2 * (r / 40), r * s);
    const pr = i % 2 ? prof : [...prof.slice(0, 3), [34, 41.6], [36.5, 36], [41, 42], ...prof.slice(3)];   // every other plate has a bite out of its edge
    const out = pr.map(([u, r]) => at(u, r)), pl = [...out, at(80, 5), at(4, 5)];
    side(f, pl, tone, Object.assign({ shade: lit ? 0.3 : 0.5, k: 0.08, soft: true, hatch: near }, near ? {} : { light: mix(tone, '#c08050', 0.12) }));
    rust(f, pl, at(lit ? 26 : 54, 26), 14, 9, 0.08);
    if (near && Math.abs(s) > 0.3) edge(f, at(27, 38), at(51, 40), '#c9bfb4', 1.2, 0.6);
    // the edge that strikes, as thick as it is turned to us, bright where it has worn
    const t = 2.2 + 5 * Math.max(0, c) ** 3, n = mul([-Math.sin(A), Math.cos(A)], s < 0 ? -1 : 1), e2 = out.map((p, k) => add(p, mul(n, t * (k === 0 || k === out.length - 1 ? 0.4 : 1))));
    side(f, [...out, ...e2.slice().reverse()], near ? mix(iron, '#fff', lit ? 0.45 : c > 0.9 ? 0.34 : 0.2) : mix(iron, '#3a1c10', 0.4), { shade: 0.25, inkW: 1.1, inkHeavy: 1.7, soft: true, k: 0.2, hatch: false });
  };
  for (const q of fl.filter(q => q[1] < 0)) drawF(q);
  // socket and spike
  const sk = [Q(X - 6, -9), Q(X + 4, -11), Q(X + 40, -9), Q(X + 82, -8), Q(X + 88, -5), Q(X + 88, 5), Q(X + 82, 8), Q(X + 40, 9), Q(X + 4, 11), Q(X - 6, 9)];
  side(f, sk, mix(iron, '#000', 0.5), { soft: true, k: 0.5 });
  side(f, [Q(X + 78, -9), Q(X + 86, -8), Q(X + 86, 8), Q(X + 78, 9)], mix(iron, '#000', 0.15), small);
  const sp = [Q(X + 84, -6.5), Q(X + 95, -4.5), Q(X + 108, -0.8), Q(X + 108, 1), Q(X + 95, 4.5), Q(X + 84, 6.5)];
  side(f, sp, iron, { soft: true, k: 0.4 }); f.line([Q(X + 86, -1), Q(X + 104, 0)], 1.1, '#aeb0b2', { op: 0.75 });
  rust(f, sp, Q(X + 92, 1), 9, 6, 0.4);
  for (const q of fl.filter(q => q[1] >= 0).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))) drawF(q);
  collar(f, X - 9, X + 3, 9.5, 11.5, '#565258');
  rust(f, [Q(X - 9, -10), Q(X + 3, -12), Q(X + 3, 12), Q(X - 9, 10)], Q(X - 3, 1), 9, 8);
  rust(f, [Q(48, -8), Q(57, -8), Q(57, 8), Q(48, 8)], Q(53, 1), 6, 5);
  f.spatter(Q(X + 44, 14), 15, 14);
  return f;
}

// ------------------------------------------------------------------ TEMPLAR'S HAMMER
// A knight's war hammer: a flared square face that goes first, a down-bent beak behind, the order's red cross on the flank.
function templarHammer() {
  const X = 246, f = figure(7312, X, 1.2), T = 7312, st = '#7f858c', hc = '#553820', red = '#8e1f17';
  haft(f, -38, X, 12.5, 12, hc, T);
  wound(f, -36, 64, 14.6, 10, '#611c15');
  collar(f, -41, -36, 8, 8, '#7d6236');
  f.part([Q(-41, -7), Q(-45, -9), Q(-51, -8.2), Q(-55.5, -4), Q(-55.5, 4), Q(-51, 8.2), Q(-45, 9), Q(-41, 7)], { fill: '#86693a', shade: 0.45, ...small }); f.line([Q(-45, -4.8), Q(-50, -4.2)], 1.6, '#d9c08a', { op: 0.75 });
  collar(f, 66, 75, 8.6, 8.6, '#7d6236');
  // the langet, a strap of steel down the flank of the haft with its rivets
  side(f, [Q(X - 14, -4.2), Q(X - 74, -3.8), Q(X - 81, 0), Q(X - 74, 3.8), Q(X - 12, 4.2)], mix(st, '#000', 0.15), { inkW: 1.1, inkHeavy: 1.7 });
  for (const u of [-68, -48, -28]) f.rivet(Q(X + u, 0), 2.1);
  // beak, behind the haft's line: four-sided, bent down toward the hand, its upper plane lit
  const B = (v, u, h) => [P(X + u + h, v, 0), P(X + u - h, v, 0)];
  const bk = [[-14, 0, 13.5], [-30, 0, 12.5], [-48, -3, 10], [-64, -10, 6.8], [-77, -20, 3.4], [-86, -31, 0.5]].map(q => B(...q));
  const up = bk.map(q => q[0]), dn = bk.map(q => q[1]), mid = bk.map(q => lerp(q[0], q[1], 0.36));
  side(f, [...up, ...dn.slice().reverse()], mix(st, '#000', 0.12), { soft: true, k: 0.7, inkW: 1.6, inkHeavy: 3.2, cast: true });
  f.flat([...up, ...mid.slice().reverse()], mix(st, '#fff3d8', 0.3), { op: 0.55, k: 0.7 });
  f.line(mid, 1.2, INK, { op: 0.65 }); f.line(up.slice(0, 5).map((p, i) => lerp(p, mid[i], 0.3)), 1.4, '#dfe0e0', { op: 0.6 });
  // eye block round the haft
  const box = (u0, u1, v0, v1, w) => ({ fl: [P(X + u0, v0, w), P(X + u1, v0, w), P(X + u1, v1, w), P(X + u0, v1, w)], top: [P(X + u1, v0, w), P(X + u1, v1, w), P(X + u1, v1, -w), P(X + u1, v0, -w)], face: [P(X + u0, v1, w), P(X + u1, v1, w), P(X + u1, v1, -w), P(X + u0, v1, -w)] });
  const e = box(-17, 17, -15, 17, 14);
  side(f, e.face, mix(st, '#000', 0.3)); side(f, e.top, mix(st, '#fff', 0.14)); side(f, e.fl, mix(st, '#000', 0.04), { cast: true });
  // the haft's end wedged in the eye, standing proud of the top
  f.part([Q(X + 17, -5), Q(X + 24, -5.5), Q(X + 25.5, 0), Q(X + 24, 5.5), Q(X + 17, 5)], { fill: hc, shade: 0.4, ...small });
  f.rivet(P(X, 0, 14), 3.4); edge(f, e.fl[1], e.fl[2]);
  // the hammer: a square neck that flares to the face
  const sec = [[15, 11], [29, 12], [41, 18.5], [65, 20.5]].map(([v, h]) => ({ v, h }));
  const top = [...sec.map(s => P(X + s.h, s.v, s.h)), ...sec.slice().reverse().map(s => P(X + s.h, s.v, -s.h))];
  const flank = [...sec.map(s => P(X + s.h, s.v, s.h)), ...sec.slice().reverse().map(s => P(X - s.h, s.v, s.h))];
  const h = 20.5, vF = 65, face = [P(X - h, vF, h), P(X + h, vF, h), P(X + h, vF, -h), P(X - h, vF, -h)];
  side(f, top, mix(st, '#fff', 0.16), { soft: true, k: 0.35 });
  side(f, flank, st, { soft: true, k: 0.35, cast: true, shade: 0.2, inkW: 1.6, inkHeavy: 3 });
  // the order's cross, painted on the flank by a steady hand and worn since
  const cx = (u, v) => P(X + u, v, 19.5), cr = [[-4.6, 38.5], [4.6, 38.5], [4.2, 46], [14.2, 45.4], [14.2, 55], [4.2, 54.4], [4.6, 62], [-4.6, 62], [-4.2, 54.4], [-14.2, 55], [-14.2, 45.4], [-4.2, 46]];
  f.flat(S(cr.map(q => cx(...q))), red, { op: 0.92 });
  for (let i = 0; i < 3; i++) { const p = cx([-11, 9, 1][i], [51, 48, 56][i]); f.line([p, add(p, [2.5 + f.r() * 2, 2 + f.r() * 2])], 1.1, st, { straight: true, op: 0.9 }); }
  f.line([cx(-4.4, 39.5), cx(-4, 45.6)], 1.2, '#5c0f0b', { straight: true, op: 0.8 }); f.line([cx(-13.8, 46), cx(-13.8, 54.6)], 1.2, '#5c0f0b', { straight: true, op: 0.8 });
  side(f, face, mix(st, '#000', 0.16), { shade: 0.55, inkW: 1.6, inkHeavy: 3 });
  // a face that has met doors: dished, scored across, its corners chipped
  const fp = (a, b) => lerp(lerp(face[0], face[1], a), lerp(face[3], face[2], a), b);
  for (let i = 0; i < 6; i++) { const a = 0.12 + f.r() * 0.7, b = 0.1 + f.r() * 0.6; f.line([fp(a, b), fp(a + 0.1 + f.r() * 0.12, b + 0.1 + f.r() * 0.2)], 1, i % 2 ? '#aeb3b8' : INK, { straight: true, op: 0.7 }); }
  for (const [t0, t1, w] of [[0.04, 0.17, 1.2], [0.24, 0.52, 1.4], [0.57, 0.63, 1], [0.76, 0.95, 1.2]]) f.line([lerp(face[0], face[1], t0), lerp(face[0], face[1], t1)], w, '#d4d6d6', { straight: true, op: 0.75 }); edge(f, flank[0], flank[3], '#dcdedf', 1.3, 0.6);
  nick(f, lerp(face[0], face[1], 0.2), A + Math.PI, 5); nick(f, lerp(top[2], top[3], 0.6), A + Math.PI * 0.9, 4);
  f.scratches(P(X, 25, 13), 6, 2); f.scratches(P(X - 2, -4, 14), 10, 3);
  clip(f, S(face), () => f.spatter(P(X - 4, 65, -8), 15, 18), 0.01); clip(f, [...up, ...dn.slice().reverse()], () => f.spatter(P(X - 8, -62, 0), 12, 9), 0.7);
  return f;
}

// ------------------------------------------------------------------ GATEBREAKER
// A maul made from a ram: the beast's iron head goes first, horns of real horn, the strapped block behind it for weight.
function gatebreaker() {
  const X = 234, f = figure(7313, X, 1.14), T = 7313, ir = '#484b51', ram = '#6d727a', horn = '#8a7448', hc = '#533722';
  haft(f, -48, X - 18, 14.5, 14, hc, T);
  wound(f, -46, 48, 16.8, 8, '#4a2f1e');
  collar(f, -64, -48, 10.5, 9, '#4f5258');
  collar(f, 52, 60, 9.4, 9.4, '#4f5258');
  // the chain: one chain, made fast to a ring on the grip's collar, wound up the haft (each run over the front ends at the haft's edge,
  // where it goes behind) and hooked to the socket under the ram's jaw. Wound tight: nothing swings
  const u0 = 63, u1 = X - 40, hw = 8.6, runs = 3, pitch = (u1 - u0 + 14) / runs;
  clip(f, [[...Q(u0 - 6, -hw + 0.9), 1], [...Q(u1 + 8, -hw + 0.9), 1], [...Q(u1 + 8, hw - 0.9), 1], [...Q(u0 - 6, hw - 0.9), 1]], () => {
    for (let k = 0; k < runs; k++) {
      const a = Q(u0 + pitch * k - 8, -hw - 2), b = Q(u0 + pitch * (k + 0.8) - 2, hw + 2), L = E.len(sub(b, a)), n = 6, an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      f.line([add(a, [2.5, 3.5]), add(b, [2.5, 3.5])], 8, '#120b08', { straight: true, op: 0.55 });   // its shadow on the wood
      for (let i = 0; i < n; i++) {
        const p = lerp(a, b, (i + 0.5) / n), hl = L / n * 0.66;
        if ((i + k) % 2) { const e = ell(p, hl, 3.7, an, 12); f.line([...e, e[0]], 3.8, INK); f.line([...e, e[0]], 2.1, '#6a6e74'); f.line(e.slice(6, 10), 1.1, '#c0c3c6', { op: 0.85 }); }
        else { const d = [Math.cos(an) * hl, Math.sin(an) * hl]; f.line([sub(p, d), add(p, d)], 5.2, INK, { straight: true }); f.line([sub(p, d), add(p, d)], 2.9, '#565a60', { straight: true }); f.line([add(sub(p, d), [0, -0.8]), add(add(p, d), [0, -0.8])], 0.9, '#a4a7ab', { straight: true, op: 0.7 }); }
      }
    }
  });
  const quad = (u0, u1, v0, v1, w) => ({ fl: [P(X + u0, v0, w), P(X + u1, v0, w), P(X + u1, v1, w), P(X + u0, v1, w)], top: [P(X + u1, v0, w), P(X + u1, v1, w), P(X + u1, v1, -w), P(X + u1, v0, -w)] });
  const lip = (u0, u1, v, w) => [P(X + u0, v, w), P(X + u1, v, w), P(X + u1, v, -w), P(X + u0, v, -w)];   // the bit of a strap's or end's far side that stands above the block
  collar(f, X - 44, X - 24, 9.6, 13, '#4f5258'); f.rivet(Q(X - 35, 5), 2.6);
  // the block, its back end burred over by blows, two straps round it
  const bl = quad(-24, 24, -46, 20, 22), back = quad(-27, 27, -59, -44, 24.5);
  side(f, lip(23, 27, -44, 24.5), mix(ir, '#000', 0.3), small); side(f, back.top, mix(ir, '#fff', 0.2)); side(f, back.fl, mix(ir, '#fff', 0.05), { cast: true, inkHeavy: 3.2 });
  side(f, lip(-24, 24, 20, 22), mix(ir, '#000', 0.35)); side(f, bl.top, mix(ir, '#fff', 0.14)); side(f, bl.fl, ir, { cast: true, inkHeavy: 3.2 });
  for (const [v0, v1] of [[-27, -14]]) { const s = quad(-26, 26, v0, v1, 23.5); side(f, lip(23.5, 26, v1, 23.5), mix(ir, '#000', 0.3), small); side(f, s.top, mix(ir, '#fff', 0.24), small); side(f, s.fl, mix(ir, '#fff', 0.14), small); f.rivet(lerp(s.fl[0], s.fl[2], 0.22), 2.4); f.rivet(lerp(s.fl[0], s.fl[2], 0.78), 2.4); edge(f, s.fl[0], s.fl[1], '#c9ccd0', 1.1, 0.6); }
  rust(f, S(bl.fl), P(X - 14, -4, 22), 13, 6, 0.01); rust(f, S(back.fl), P(X - 8, -52, 24), 11, 4, 0.01);
  for (let i = 0; i < 9; i++) { const p = P(X - 18 + f.r() * 36, -40 + f.r() * 52, 22); f.line([p, add(p, [2 + f.r() * 4, 1 + f.r() * 2.5])], 1.1, f.r() < 0.6 ? INK : '#8d9197', { op: 0.6 }); }   // the hammer that forged it, and the doors since
  edge(f, bl.fl[1], bl.fl[2], '#aeb1b6', 1.4, 0.6); edge(f, back.fl[1], back.fl[2], '#c4c7cb', 1.6, 0.75); edge(f, back.fl[0], back.fl[1], '#aeb1b6', 1.2, 0.55);
  for (let i = 0; i < 4; i++) nick(f, lerp(back.fl[0], back.fl[1], 0.15 + i * 0.22), A + Math.PI / 2, 3 + f.r() * 4);
  f.part([Q(X + 25, -6), Q(X + 31, -6.5), Q(X + 32.5, 0), Q(X + 31, 6.5), Q(X + 25, 6)], { fill: hc, shade: 0.4, ...small });   // the haft's end, through the block
  // the far horn, a dark curl beyond the crown
  const R = (u, v) => P(X + 2 + u * 1.16, 14 + (v - 14) * 1.16, 10);
  hornCurl(f, [R(30, 24), R(41, 22), R(45, 34), R(40, 45), R(33, 49)], 13, mix(horn, '#000', 0.4), 6);
  // the ram's head in iron: brow, long nose, the jaw set back under it
  const jaw = [R(-20, 18), R(-24, 32), R(-20, 48), R(-15, 62), R(-9, 66), R(-4, 56), R(-4, 30)];
  side(f, jaw, mix(ram, '#000', 0.22), { soft: true, k: 0.8 });
  const sk = [R(-14, 16), R(8, 14), R(24, 17), R(30, 26), R(28, 36), R(22, 47), R(15, 58), R(9, 70), R(2, 77), R(-6, 77), R(-11, 71), R(-10, 62), R(-13, 48), R(-17, 34)];
  f.part(sk, { fill: ram, shade: 0.42, inkW: 1.6, inkHeavy: 3.4 });
  clip(f, sk, () => {
    f.stroke([R(29, 28), R(20, 45), R(12, 60), R(4, 72)], 7, mix(ram, '#fff3d8', 0.35), { op: 0.55 });   // the lit bridge of the nose
    f.stroke([R(-6, 30), R(-2, 46), R(-4, 60)], 9, '#2a1f2a', { op: 0.35 });   // under the cheekbone
    for (let i = 0; i < 4; i++) f.line([R(23 - i * 4, 44 + i * 6), R(17 - i * 4, 42 + i * 6)], 1, INK, { op: 0.55 });   // cast wrinkles over the nose
  });
  // brow and eye: a slit cut under a heavy lid, dead iron
  f.stroke([R(3, 32), R(2, 41), R(5, 50)], 4.5, '#2a1f2a', { op: 0.5 });
  f.flat([R(7, 31), R(11, 36), R(11.4, 42), R(9, 49), R(7.4, 42), R(6.4, 36)], '#0c0908');
  f.part([R(9, 26), R(16, 33), R(17, 43), R(11.5, 53), R(11.6, 47), R(12.2, 40), R(10.5, 34)], { fill: mix(ram, '#000', 0.12), shade: 0.45, ...small, hatch: false }); f.line([R(14, 33), R(15.2, 41), R(13, 48)], 1.2, '#c4c7cb', { op: 0.7 });
  // nostril and mouth
  f.stroke([R(1, 69), R(-3, 71), R(-5, 68)], 3.4, '#0c0908'); f.line([R(-10, 73), R(-10, 62), R(-14, 52)], 1.7, INK);
  // the near horn: out of the crown, back, down and forward again beside the jaw, ridged, its tip free
  hornCurl(f, [R(20, 24), R(27, 10), R(18, -4), R(0, -9), R(-18, -2), R(-25, 15), R(-19, 31), R(-7, 36)], 19, horn, 15);
  clip(f, [...sk], () => { f.spatter(R(0, 72), 15, 26); f.spatter(R(-6, 44), 12, 8); });
  return f;
}
// a horn along a curve: thick at the root, thin at the tip, ringed by growth, each ring a small step in the outline
function hornCurl(f, pts, w, col, n) {
  const N = 40, C = [];   // even points along a smooth curve
  const cr = t => { const m = pts.length - 1, i = Math.min(m - 1, Math.floor(t * m)), x = t * m - i, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(m, i + 2)]; return [0, 1].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * x + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * x * x + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * x * x * x)); };
  for (let i = 0; i <= N; i++) C.push(cr(i / N));
  const wd = t => w * (1 - 0.86 * Math.pow(t, 1.25)) / 2, nr = i => { const d = norm(sub(C[Math.min(N, i + 1)], C[Math.max(0, i - 1)])); return [-d[1], d[0]]; };
  const L = [], Rr = [];
  for (let i = 0; i <= N; i++) { const t = i / N, s = wd(t) + (Math.sin(t * n * 6.283) > 0.2 ? 0.9 : -0.3) * (1 - t); L.push(add(C[i], mul(nr(i), s))); Rr.push(add(C[i], mul(nr(i), -s))); }
  const pg = [...L, ...Rr.slice().reverse()];
  f.part(pg, { fill: col, shade: 0.4, inkW: 1.4, inkHeavy: 2.8, k: 0.6 });
  clip(f, pg, () => {
    for (let k = 1; k < n; k++) { const i = Math.round(k / n * N), t = i / N, s = wd(t) * 1.1, a = nr(i), fw = norm(sub(C[Math.min(N, i + 1)], C[i - 1])); f.line([add(C[i], mul(a, s)), add(C[i], mul(fw, 2.6 * (1 - t))), add(C[i], mul(a, -s))], 1.5 * (1 - t * 0.5), INK, { op: 0.75 }); f.line([add(add(C[i], mul(a, s * 0.7)), mul(fw, 2)), add(C[i], mul(fw, 4 * (1 - t) + 0.6))], 1.2, mix(col, '#fff3d8', 0.5), { op: 0.65 }); }
  }, 0.6);
}

const rigs = () => ({ bulwark: { mace: { as: '15_mace', z: 13.5 } }, bulwark__ironwarden: { mace: { as: '16_mace', z: 14.5 } }, bulwark__last_bastion: { mace: { as: '16_mace', z: 14.5 } }, bulwark__thornguard: { mace: { as: '16_mace', z: 14.5 } } });   // under the forearm: the haft goes through the palm
module.exports = {
  held: { w_rusted_mace: rigs(), w_templar_hammer: rigs(), w_gatebreaker: rigs() },
  // too heavy for his own quick blows (Cole, 2026-12-24): the same motions with weight in them (data/motions/hero_bulwark.json)
  swap: { w_gatebreaker: { overhead: 'overhead_heavy', wide_swing: 'wide_swing_heavy', rally: 'rally_heavy', taunt: 'taunt_heavy' } },
  heroes: [
    { key: 'w_rusted_mace', name: 'Rusted Mace', build: rustedMace },
    { key: 'w_templar_hammer', name: "Templar's Hammer", build: templarHammer },
    { key: 'w_gatebreaker', name: 'Gatebreaker', build: gatebreaker },
  ],
};
