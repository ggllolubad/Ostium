// Anatomy for the object cards (2026-12-07, Cole: "anything that includes a skull needs to get redone ... the teeth are
// symmetrical rectangles"; the Open Palm "doesn't look like anything but a cave painting"). A human skull drawn from its
// real bones, three-quarter view, and a hand drawn from its real proportions, palm out. Every detail is sized in metres
// (times u), so it holds at any size the fit draws the object (L73).
'use strict';
const SO = require('./solid');
const { mix, lerp } = require('../engine');
const INK = '#1a120c';
const f1 = v => (+v).toFixed(1);
const smP = (pts, close = true) => SO.sm(pts, close);

// ---- a human skull, turned three-quarters to our left. o: { x, y (metres, foot of the skull), s (scale; 1 = 0.21 m
// tall with its jaw), bone, jaw: 'shut' | 'open' | 'none', crack, missing: [tooth indices], stain, seed }
// Returns anchor points in metres: crown, temple (near side, for a hole), teeth (the front of the upper row), chin, back.
function skullAt(f, q, u, o = {}) {
  const k = 0.085 * (o.s ?? 1), x0 = o.x ?? 0, jawMode = o.jaw ?? 'shut', yb = jawMode === 'none' ? -0.02 : -0.45;
  const y0 = (o.y ?? 0) - yb * k, Q = (X, Y) => q(x0 + X * k, y0 + Y * k), W = m => f1(m * k * u);   // m in skull units
  const bone = o.bone || '#cdbf98', boneD = mix(bone, '#4a3618', 0.45), boneL = mix(bone, '#fffaf0', 0.45), hole = '#0e0805';
  const rng = (() => { let s = (o.seed ?? 7) * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();
  const path = (pts, fill, sw = 0.018, close = true, extra = '') => f.raw(`<path d="${smP(pts, close)}" fill="${fill}" stroke="${INK}" stroke-width="${W(sw)}" stroke-linejoin="round"${extra}/>`);
  const stroke = (pts, col, sw, op = 1, close = false) => f.raw(`<path d="${smP(pts, close)}" fill="none" stroke="${col}" stroke-width="${W(sw)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
  const zig = (pts, n, amp) => { const out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const p = lerp(pts[i], pts[i + 1], j / n), a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) + Math.PI / 2, d = (j % 2 ? 1 : -1) * amp * (0.6 + rng() * 0.8); out.push([p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]); } out.push(pts[pts.length - 1]); return out; };
  // a tooth: a crown with a slightly rounded biting edge and the neck going up (or down) into its socket
  const tooth = (cx, yEdge, wd, ht, kind, dir, shade) => { const pts = kind === 'canine' ? [Q(cx - wd / 2, yEdge + dir * ht), Q(cx - wd * 0.52, yEdge + dir * ht * 0.4), Q(cx - wd * 0.15, yEdge + dir * 0.02), Q(cx, yEdge - dir * 0.015), Q(cx + wd * 0.2, yEdge + dir * 0.03), Q(cx + wd * 0.52, yEdge + dir * ht * 0.4), Q(cx + wd / 2, yEdge + dir * ht)]
    : kind === 'molar' ? [Q(cx - wd / 2, yEdge + dir * ht), Q(cx - wd * 0.5, yEdge + dir * 0.03), Q(cx - wd * 0.2, yEdge - dir * 0.005), Q(cx + wd * 0.05, yEdge + dir * 0.02), Q(cx + wd * 0.3, yEdge - dir * 0.008), Q(cx + wd / 2, yEdge + dir * 0.03), Q(cx + wd / 2, yEdge + dir * ht)]
    : [Q(cx - wd / 2, yEdge + dir * ht), Q(cx - wd * 0.5, yEdge + dir * ht * 0.3), Q(cx - wd * 0.38, yEdge + dir * 0.01), Q(cx + wd * 0.38, yEdge + dir * 0.005), Q(cx + wd * 0.5, yEdge + dir * ht * 0.3), Q(cx + wd / 2, yEdge + dir * ht)];
    const col = mix(['#efe4c2', '#e4d4a8', '#d8c48e', '#e8dcb4'][Math.floor(rng() * 4)], '#3a2a14', shade);
    path(pts, col, 0.012); stroke([Q(cx - wd * 0.28, yEdge + dir * ht * 0.75), Q(cx - wd * 0.3, yEdge + dir * ht * 0.2)], '#fffaf0', 0.016, 0.55 * (1 - shade)); };
  // the row of teeth along the curve of the jaw: t from -1 (far side) to 1 (near side); front at X = -0.3
  const ROW = [['molar', 1.0], ['premolar', 0.8], ['premolar', 0.8], ['canine', 0.9], ['incisor', 0.75], ['incisor', 0.95], ['incisor', 0.95], ['incisor', 0.75], ['canine', 0.9], ['premolar', 0.8], ['premolar', 0.8], ['molar', 1.0], ['molar', 1.0]];
  const toothRow = (yFront, dir, lift, missing) => { const tot = ROW.reduce((a, r) => a + r[1], 0); let acc = 0;
    // draw from the far side in, so the nearer teeth overlap
    const items = ROW.map(([kind, w], i) => { const t = -1 + 2 * (acc + w / 2) / tot; acc += w; const fore = t < 0 ? 0.62 : 1.0, X = -0.3 + t * (t < 0 ? 0.3 : 0.4), wd = w * 0.105 * Math.cos(t * 1.15) * fore + 0.02, yE = yFront + dir * lift * t * t + (rng() - 0.5) * 0.012;
      const ht = { molar: 0.12, premolar: 0.13, canine: 0.2, incisor: 0.16 }[kind] * (0.92 + rng() * 0.16); return { i, kind, X, wd, yE, ht, shade: 0.1 + Math.abs(t) * 0.35 + (t < 0 ? 0.15 : 0) }; });
    for (const it of items.sort((a, b) => Math.abs(b.X + 0.3) - Math.abs(a.X + 0.3))) { if (missing.includes(it.i)) { path([Q(it.X - it.wd * 0.4, it.yE + dir * it.ht), Q(it.X - it.wd * 0.3, it.yE + dir * it.ht * 0.35), Q(it.X + it.wd * 0.3, it.yE + dir * it.ht * 0.35), Q(it.X + it.wd * 0.4, it.yE + dir * it.ht)], hole, 0.01); continue; }
      tooth(it.X, it.yE, it.wd, it.ht, it.kind, dir, it.shade); } };
  const missing = o.missing || [];
  // bone: a fill lit from the upper left, darkening to the lower right, a few strokes of hatching in the shadow, the ink line
  const boneFill = (pts, darker) => { const id = `skg${f.o.seed}_${(f._nid = (f._nid || 0) + 1)}`, d = smP(pts);
    f.defs.push(`<linearGradient id="${id}" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="${boneL}"/><stop offset="0.45" stop-color="${mix(bone, boneD, darker)}"/><stop offset="1" stop-color="${mix(boneD, '#2a1c0c', 0.2 + darker)}"/></linearGradient>`);
    f.raw(`<path d="${d}" fill="url(#${id})"/>`);
    let g = ''; const bb = pts.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]), step = W(0.07) * 1;
    for (let t = bb[0] + (bb[2] - bb[0]) * 0.45; t < bb[2] + (bb[3] - bb[1]); t += +step) g += `<path d="M${f1(t)} ${f1(bb[1])} L${f1(t - (bb[3] - bb[1]))} ${f1(bb[3])}" stroke="${boneD}" stroke-width="${W(0.012)}" opacity="0.35"/>`;
    f.raw(`<g ${SO.clipTo(f, d)}><g ${SO.clipTo(f, `M${f1(bb[0] + (bb[2] - bb[0]) * 0.55)} ${f1(bb[1])} L${f1(bb[2])} ${f1(bb[1])} L${f1(bb[2])} ${f1(bb[3])} L${f1(bb[0])} ${f1(bb[3])} L${f1(bb[0])} ${f1(bb[1] + (bb[3] - bb[1]) * 0.75)} Z`)}>${g}</g></g>`);
    f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/>`); };

  // ---- the jaw (mandible), behind the skull: a U of bone hinged under the ear, dropped a little if open
  if (jawMode !== 'none') { const open = jawMode === 'open' ? 0.22 : 0, piv = [0.6, 0.52], R = ([X, Y]) => { const dx = X - piv[0], dy = Y - piv[1]; return [piv[0] + dx * Math.cos(open) - dy * Math.sin(open), piv[1] + dx * Math.sin(open) + dy * Math.cos(open)]; }, J = (X, Y) => Q(...R([X, Y]));
    const jaw = [J(0.62, 0.56), J(0.7, 0.44), J(0.66, 0.12), J(0.6, -0.1), J(0.5, -0.17), J(0.25, -0.27), J(0.0, -0.36), J(-0.22, -0.43), J(-0.36, -0.44), J(-0.52, -0.37), J(-0.64, -0.22), J(-0.66, -0.04), J(-0.6, 0.02), J(-0.3, -0.03), J(0.0, 0.0), J(0.2, 0.06), J(0.36, 0.22), J(0.46, 0.45), J(0.52, 0.56)];
    boneFill(jaw, 0.15);
    stroke([J(0.6, -0.08), J(0.45, -0.14), J(0.2, -0.22), J(-0.1, -0.3)], boneD, 0.03, 0.45);            // the jaw's lower edge in shadow
    stroke([J(-0.28, -0.36), J(-0.4, -0.36), J(-0.47, -0.3)], boneL, 0.035, 0.7);                       // light on the chin
    f.raw(`<ellipse cx="${f1(J(0.02, -0.16)[0])}" cy="${f1(J(0.02, -0.16)[1])}" rx="${W(0.035)}" ry="${W(0.028)}" fill="${hole}"/>`);   // the mental foramen
    if (open) path([J(-0.6, 0.02), J(-0.3, -0.03), J(0.0, 0.0), J(0.2, 0.06), Q(0.1, 0.32), Q(-0.3, 0.2), Q(-0.6, 0.25)], hole, 0.012);
    // the lower teeth, set in the jaw, biting edge up (the upper teeth will overlap them a little when shut)
    { const saveQ = Q; const items = []; const tot = ROW.reduce((a, r) => a + r[1], 0); let acc = 0;
      ROW.forEach(([kind, w], i) => { const t = -1 + 2 * (acc + w / 2) / tot; acc += w; const X = -0.3 + t * (t < 0 ? 0.28 : 0.37), wd = w * 0.095 * Math.cos(t * 1.15) * (t < 0 ? 0.62 : 1) + 0.02, yE = 0.13 + 0.07 * t * t, ht = { molar: 0.1, premolar: 0.12, canine: 0.17, incisor: 0.13 }[kind]; items.push({ i, kind, X, wd, yE, ht, shade: 0.15 + Math.abs(t) * 0.35 + (t < 0 ? 0.15 : 0) }); });
      for (const it of items.sort((a, b) => Math.abs(b.X + 0.3) - Math.abs(a.X + 0.3))) { if (missing.includes(20 + it.i)) continue; const [X, Y] = R([it.X, it.yE]); const tq = (XX, YY) => { const [a, b] = R([XX, YY]); return [a, b]; };
        const col = mix('#e4d6ac', '#3a2a14', it.shade), wd = it.wd, ht = it.ht, pts = [[it.X - wd / 2, it.yE - ht], [it.X - wd / 2, it.yE - 0.02], [it.X - wd * 0.3, it.yE], [it.X + wd * 0.3, it.yE - 0.005], [it.X + wd / 2, it.yE - 0.02], [it.X + wd / 2, it.yE - ht]].map(p => saveQ(...tq(...p)));
        path(pts, col, 0.012); } } }

  // ---- the cranium and face in one silhouette
  const S = [[-0.98, 0.72], [-0.97, 1.05], [-0.93, 1.32], [-0.8, 1.66], [-0.5, 1.93], [-0.05, 2.06], [0.45, 2.01], [0.82, 1.8], [1.03, 1.47], [1.08, 1.12], [1.02, 0.82], [0.9, 0.56], [0.8, 0.42], [0.66, 0.46], [0.48, 0.56], [0.3, 0.55], [0.12, 0.5], [0.04, 0.34], [-0.02, 0.22], [-0.3, 0.17], [-0.56, 0.22], [-0.64, 0.36], [-0.78, 0.5], [-0.92, 0.58]];
  boneFill(S.map(p => Q(...p)), 0);
  // the side of the head behind the face: the temporal hollow (shadowed), the squamosal suture over the ear, the ear hole, the mastoid
  f.raw(`<path d="${smP([Q(0.34, 0.68), Q(0.42, 1.08), Q(0.62, 1.3), Q(0.92, 1.24), Q(1.0, 0.9), Q(0.86, 0.66), Q(0.6, 0.62)])}" fill="${boneD}" opacity="0.32"/>`);
  stroke(zig([Q(0.5, 0.82), Q(0.62, 1.06), Q(0.84, 1.08), Q(0.96, 0.9)], 7, 0.012 * k * u), boneD, 0.016, 0.8);
  f.raw(`<ellipse cx="${f1(Q(0.74, 0.62)[0])}" cy="${f1(Q(0.74, 0.62)[1])}" rx="${W(0.06)}" ry="${W(0.075)}" fill="${hole}" stroke="${INK}" stroke-width="${W(0.012)}"/>`);
  f.raw(`<path d="${smP([Q(0.8, 0.52), Q(0.88, 0.44), Q(0.82, 0.38), Q(0.74, 0.46)])}" fill="${boneD}" opacity="0.4"/>`);
  // the zygomatic arch from the cheekbone back to the ear, its shadow under it
  stroke([Q(0.25, 0.7), Q(0.45, 0.725), Q(0.62, 0.72)], boneL, 0.022, 0.55);
  f.raw(`<path d="${smP([Q(0.24, 0.63), Q(0.45, 0.66), Q(0.64, 0.66), Q(0.6, 0.56), Q(0.4, 0.56)])}" fill="${hole}" opacity="0.55"/>`);
  // the temporal line arcing back from the brow, the coronal and sagittal sutures over the crown
  stroke([Q(0.32, 1.2), Q(0.55, 1.5), Q(0.85, 1.55), Q(1.02, 1.36)], boneD, 0.012, 0.5);
  stroke(zig([Q(0.62, 1.3), Q(0.6, 1.62), Q(0.42, 1.88), Q(0.12, 2.04)], 6, 0.014 * k * u), boneD, 0.016, 0.85);
  stroke(zig([Q(0.12, 2.04), Q(-0.3, 1.98), Q(-0.62, 1.84)], 5, 0.012 * k * u), boneD, 0.014, 0.6);
  stroke(zig([Q(0.12, 2.04), Q(0.5, 1.99), Q(0.8, 1.84)], 5, 0.012 * k * u), boneD, 0.014, 0.55);
  // light on the crown and the forehead
  stroke([Q(-0.62, 1.72), Q(-0.32, 1.9), Q(0.02, 1.96)], boneL, 0.05, 0.6); stroke([Q(-0.52, 1.5), Q(-0.3, 1.58), Q(-0.05, 1.58)], boneL, 0.03, 0.35);
  // the brow ridge over the sockets, lit on top
  stroke([Q(-0.94, 1.2), Q(-0.66, 1.27), Q(-0.42, 1.2), Q(-0.3, 1.16), Q(-0.12, 1.24), Q(0.18, 1.27), Q(0.34, 1.18)], boneL, 0.04, 0.65);
  // the sockets: rounded squares tilted down and out, deep, the far one narrowed by the turn; a lit lower rim in each
  const orbit = (cx, cy, rx, ry, tilt, near) => { const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = 0.75; const px = Math.sign(c) * Math.pow(Math.abs(c), sq) * rx, py = Math.sign(s) * Math.pow(Math.abs(s), sq) * ry; pts.push(Q(cx + px, cy + py + px * tilt)); }
    path(pts, '#2a1c10', 0.022); const inner = pts.map(p => lerp(p, Q(cx + (near ? 0.03 : -0.02), cy - 0.04), 0.3)); f.raw(`<path d="${smP(inner)}" fill="${hole}"/>`);
    stroke(pts.slice(13, 19), boneL, 0.03, 0.75); stroke(pts.slice(3, 8), INK, 0.04, 0.5); };
  orbit(-0.64, 0.98, 0.25, 0.3, -0.18, false); orbit(-0.02, 0.97, 0.34, 0.31, 0.16, true);
  // the cheekbones: a lit plane under each socket and the hollow under it
  f.raw(`<path d="${smP([Q(-0.12, 0.64), Q(0.12, 0.62), Q(0.3, 0.66), Q(0.26, 0.56), Q(0.08, 0.5), Q(-0.08, 0.54)])}" fill="${boneD}" opacity="0.35"/>`);
  stroke([Q(-0.08, 0.7), Q(0.14, 0.68), Q(0.3, 0.72)], boneL, 0.04, 0.7); stroke([Q(-0.92, 0.66), Q(-0.8, 0.66), Q(-0.7, 0.62)], boneL, 0.025, 0.5);
  // the nose: the nasal bones, then the pear-shaped opening with its thin septum and the spine at its foot
  f.raw(`<path d="${smP([Q(-0.37, 1.0), Q(-0.29, 1.0), Q(-0.27, 0.87), Q(-0.33, 0.84), Q(-0.39, 0.87)])}" fill="${mix(bone, '#fffaf0', 0.15)}" stroke="${boneD}" stroke-width="${W(0.008)}"/>`);
  path([Q(-0.33, 0.85), Q(-0.22, 0.77), Q(-0.15, 0.62), Q(-0.19, 0.48), Q(-0.33, 0.44), Q(-0.46, 0.48), Q(-0.5, 0.62), Q(-0.43, 0.77)], hole, 0.02);
  stroke([Q(-0.33, 0.82), Q(-0.34, 0.65), Q(-0.33, 0.47)], mix(bone, INK, 0.45), 0.016, 0.8); stroke([Q(-0.22, 0.52), Q(-0.18, 0.62)], boneL, 0.02, 0.6);
  // the upper jaw: the ridges over the roots, then the upper teeth, biting edge down
  for (const X of [-0.58, -0.48, -0.4, -0.3, -0.2, -0.08, 0.02]) stroke([Q(X, 0.43), Q(X + 0.01, 0.3)], boneD, 0.012, 0.45);
  stroke([Q(-0.16, 0.46), Q(-0.14, 0.3)], boneL, 0.02, 0.5);
  toothRow(0.08, 1, 0.08, missing.filter(i => i < 20));
  stroke([Q(-0.6, 0.27), Q(-0.3, 0.24), Q(0.02, 0.28)], boneD, 0.014, 0.6);   // the gum line, worn back
  // age: brown staining low on the bone, a crack, a chip off the far brow
  if (o.stain !== false) for (let i = 0; i < 5; i++) { const c = Q(-0.7 + rng() * 1.5, 0.35 + rng() * 0.5); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${W(0.06 + rng() * 0.1)}" ry="${W(0.04 + rng() * 0.05)}" fill="#7a5a2a" opacity="0.18"/>`); }
  if (o.crack) { const c = zig([Q(0.25, 2.03), Q(0.32, 1.75), Q(0.22, 1.52), Q(0.3, 1.32)], 4, 0.03 * k * u); stroke(c, INK, 0.022, 0.9); stroke(c.map(p => [p[0] + 0.006 * k * u, p[1] + 0.006 * k * u]), boneL, 0.01, 0.6); }
  return { crown: [x0 - 0.05 * k, y0 + 2.06 * k], temple: [x0 + 0.66 * k, y0 + 1.3 * k], teeth: [x0 - 0.3 * k, y0 + 0.1 * k], chin: [x0 - 0.36 * k, y0 + (jawMode === 'none' ? 0.17 : -0.44) * k], back: [x0 + 1.08 * k, y0 + 1.12 * k], k, y0,
    edge: [[-0.8, 1.66], [-0.5, 1.93], [-0.05, 2.06], [0.45, 2.01], [0.82, 1.8]].map(([X, Y]) => [x0 + X * k, y0 + Y * k]), under: [[x0 - 0.6 * k, y0 + (jawMode === 'none' ? 0.2 : -0.36) * k], [x0 + 0.5 * k, y0 + (jawMode === 'none' ? 0.5 : -0.17) * k]] };
}

// ---- a hand, palm out, fingers up (a right hand: the thumb on our right). o: { x, y (metres: the middle of the wrist's
// foot), s (1 = about 0.2 m from wrist to fingertip), col (a material: SO.mat), spread (0..1), curl ([4] 0..1 for each finger,
// index first), glove (seams and a cuff), lines (the palm's creases) }
// Returns metres: tips [index..little], thumbTip, palm (its centre), wrist, top.
function handAt(f, q, u, o = {}) {
  const k = 0.068 * (o.s ?? 1), x0 = o.x ?? 0, y0 = o.y ?? 0, YS = 0.78, Q = (X, Y) => q(x0 + X * k, y0 + Y * YS * k), W = m => f1(m * k * u), m = o.col || SO.mat('#b89a70', 'matte', { lit: '#ecd8b0' });
  const base = m.base || m.mid, dark = mix(base, '#2a1a0e', 0.45), lit = m.lit || mix(base, '#fff', 0.4), spread = o.spread ?? 0.4, curl = o.curl || [0, 0, 0, 0];
  const stroke = (pts, col, sw, op = 1) => f.raw(`<path d="${SO.sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${W(sw)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
  // fingers: base on the palm's top edge, length, width; a gentle taper, rounded pads, two creases
  const F = [[-0.48, 1.6, 0.27, -0.12], [-0.16, 1.8, 0.28, -0.03], [0.16, 1.67, 0.27, 0.06], [0.45, 1.28, 0.23, 0.16]];
  const tips = [];
  F.forEach(([bx, len, wd, ang], i) => { const a = ang * (0.3 + spread * 1.4), c = curl[i] || 0, L2 = len * (1 - c * 0.45), dir = [Math.sin(a), Math.cos(a)], nx = [dir[1], -dir[0]], by = 2.0 - Math.abs(bx) * 0.12;
    const P = (t, side) => { const w2 = wd * (1 - t * 0.18) / 2, bend = c * t * t * 0.25; return Q(bx + dir[0] * L2 * t + nx[0] * w2 * side + bend * 0.2, by + dir[1] * L2 * t + nx[1] * w2 * side - bend); };
    const out = [P(-0.05, -1), P(0.35, -1.04), P(0.7, -1.0), P(0.92, -0.85), P(1.0, -0.35), P(1.02, 0.15), P(0.97, 0.7), P(0.75, 1.0), P(0.35, 1.04), P(-0.05, 1)];
    f.part(out, { fill: base, shade: 0.3, hi: 0.18, inkW: 1.4, inkHeavy: 2.4 });
    for (const t of [0.34, 0.66]) stroke([P(t, -0.7), P(t + 0.015, 0), P(t, 0.7)], dark, 0.02, 0.7);
    stroke([P(0.12, -0.55), P(0.8, -0.6)], lit, 0.03, 0.45);
    if (o.glove) stroke([P(0.05, 1.0), P(0.95, 0.9)], mix(base, '#e8d8b0', 0.5), 0.014, 0.8);
    tips.push([x0 + (bx + dir[0] * L2) * k, y0 + (by + dir[1] * L2 - c * 0.25) * YS * k]); });
  // the thumb, out from the base of the palm on our right, in two segments, its pad toward us
  const th = [[0.6, 0.6], [0.95, 1.05], [1.18, 1.55], [1.28, 1.95]], tw = [0.34, 0.32, 0.3, 0.28];
  const thOut = [...th.map(([X, Y], i) => Q(X - tw[i] / 2 * 0.8, Y + tw[i] / 2 * 0.6)), Q(1.31, 2.12), ...th.slice().reverse().map(([X, Y], i) => Q(X + tw[3 - i] / 2 * 0.8, Y - tw[3 - i] / 2 * 0.6))];
  f.part(thOut, { fill: base, shade: 0.32, hi: 0.18, inkW: 1.4, inkHeavy: 2.4 }); stroke([Q(1.0, 1.42), Q(1.16, 1.36)], dark, 0.02, 0.7);
  // the palm over the finger roots (its top edge is the crease where the fingers fold), the wrist below
  const palm = [Q(-0.62, 0.0), Q(-0.64, 0.6), Q(-0.68, 1.3), Q(-0.64, 1.95), Q(-0.36, 2.04), Q(-0.05, 2.06), Q(0.27, 2.03), Q(0.55, 1.92), Q(0.66, 1.6), Q(0.8, 1.2), Q(0.74, 0.7), Q(0.56, 0.3), Q(0.52, 0.0)];
  f.part(palm, { fill: base, shade: 0.34, hi: 0.16, inkW: 1.6, inkHeavy: 3 });
  // the mounds of the palm: the thumb's (lit), the outer edge's, and the hollow between
  f.raw(`<path d="${SO.sm([Q(0.1, 1.3), Q(0.35, 1.0), Q(0.22, 0.6), Q(-0.05, 0.75), Q(-0.12, 1.15)])}" fill="${dark}" opacity="0.18"/>`);
  stroke([Q(0.4, 0.5), Q(0.62, 0.8), Q(0.66, 1.2)], lit, 0.05, 0.4); stroke([Q(-0.55, 0.5), Q(-0.58, 1.0), Q(-0.55, 1.5)], lit, 0.035, 0.3);
  if (o.lines !== false) { stroke([Q(-0.64, 1.62), Q(-0.3, 1.7), Q(0.05, 1.72), Q(0.3, 1.82)], dark, 0.022, 0.75); stroke([Q(-0.64, 1.36), Q(-0.3, 1.36), Q(0.05, 1.28), Q(0.32, 1.12), Q(0.42, 1.0)], dark, 0.022, 0.75); stroke([Q(0.52, 1.55), Q(0.32, 1.2), Q(0.28, 0.8), Q(0.36, 0.42)], dark, 0.022, 0.75);
    stroke([Q(-0.3, 0.2), Q(-0.32, 0.6), Q(-0.24, 1.1)], dark, 0.012, 0.4); }
  for (const X of [-0.5, -0.17, 0.16, 0.45]) stroke([Q(X - 0.08, 1.98), Q(X + 0.08, 1.98)], dark, 0.016, 0.5);
  // the wrist: the two creases where it meets the palm
  stroke([Q(-0.55, 0.16), Q(-0.05, 0.1), Q(0.46, 0.18)], dark, 0.018, 0.6); stroke([Q(-0.5, 0.06), Q(0.42, 0.08)], dark, 0.012, 0.4);
  if (o.glove) { const cuff = [Q(-0.78, -0.5), Q(0.68, -0.5), Q(0.6, 0.06), Q(-0.66, 0.06)]; f.part(cuff, { fill: mix(base, '#2a1a0e', 0.15), shade: 0.35, hi: 0.15, inkW: 1.6, inkHeavy: 3 }); stroke([Q(-0.74, -0.42), Q(0.64, -0.42)], mix(base, '#e8d8b0', 0.5), 0.014, 0.8); stroke([Q(-0.66, 0.0), Q(0.6, 0.0)], mix(base, '#e8d8b0', 0.5), 0.014, 0.8); }
  return { tips, thumbTip: [x0 + 1.31 * k, y0 + 2.12 * YS * k], palm: [x0 - 0.02 * k, y0 + 1.15 * YS * k], wrist: [x0, y0], top: [x0 - 0.17 * k, y0 + 3.8 * YS * k], k, YS };
}


// ---- any bone (or ivory, horn) in the same light as the skull: a fill lit from the upper left, a few strokes of hatching
// in the shadow, the ink line. pts in figure px.
function boneShape(f, pts, o = {}) { const bone = o.bone || '#d6cbaa', boneL = mix(bone, '#fffaf0', 0.45), boneD = mix(bone, '#4a3618', 0.45), d = SO.sm(pts, o.close !== false);
  const id = `skg${f.o.seed}_${(f._nid = (f._nid || 0) + 1)}`; f.defs.push(`<linearGradient id="${id}" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="${boneL}"/><stop offset="0.45" stop-color="${bone}"/><stop offset="1" stop-color="${mix(boneD, '#2a1c0c', 0.2)}"/></linearGradient>`);
  f.raw(`<path d="${d}" fill="url(#${id})"/>`);
  const bb = pts.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]), hh = bb[3] - bb[1], ww = bb[2] - bb[0], step = Math.max(3, Math.min(ww, hh) / 9); let g = '';
  for (let t = bb[0] + ww * 0.4; t < bb[2] + hh; t += step) g += `<path d="M${f1(t)} ${f1(bb[1])} L${f1(t - hh)} ${f1(bb[3])}" stroke="${boneD}" stroke-width="${f1(step * 0.16)}" opacity="0.35"/>`;
  f.raw(`<g ${SO.clipTo(f, d)}><g ${SO.clipTo(f, `M${f1(bb[0] + ww * 0.55)} ${f1(bb[1])} L${f1(bb[2])} ${f1(bb[1])} L${f1(bb[2])} ${f1(bb[3])} L${f1(bb[0])} ${f1(bb[3])} L${f1(bb[0])} ${f1(bb[1] + hh * 0.75)} Z`)}>${g}</g></g>`);
  f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${SO.w(o.ink ?? 3)}" stroke-linejoin="round"/>`); return { boneL, boneD }; }

module.exports = { skullAt, handAt, boneShape };
