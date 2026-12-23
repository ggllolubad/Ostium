'use strict';
// Silvered Bodkin. MACRO (new, no figure): the far side of a mail shirt, very close, the point coming out at us.
// Chain: a silver-washed bodkin, square in section -> has come through mail and the ward's thin skin at one spot -> the links
// round it are bent open, snapped and pushed out toward us, the ward peels away with them in shards.
// 3D: the body is a big cylinder: pattern x (s) maps to the screen as RX sin(s / RX), so links crowd and narrow toward the
// edges. European 4-in-1: rows of round riveted rings, each row leaning against the next, each ring passing over one
// neighbour and under the other in the row above. The spike runs from the hole toward us, lower right; it widens then tapers.
// Layers: padding -> mail (row by row, interlaced) -> body shade -> ward skin -> hole -> glow -> spike -> broken links in
// front -> ward shards.
const K = require('../r2kit'), P9 = require('../parts_pvz'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_silvered_bodkin', { land: [400, 230] }), r = A.rng11(3), h = [388, 226];
  const Dp = (q, c = true) => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  C.raw('<rect width="1120" height="612" fill="#15110f"/>');
  // ---- the mail
  const RX = 560, X0 = 540, map = (s, t) => { const a = s / RX; return [X0 + RX * Math.sin(a), t + 34 * (1 - Math.cos(a)), Math.cos(a)]; };
  // a link: centre c, its half-width a (narrowed by the turn), half-height b, leaning l deg; arc from a0 to a1 (deg)
  const arcP = (c, a, b, l, a0, a1, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180, x = Math.cos(t) * a, y = Math.sin(t) * b, L = l * Math.PI / 180; return [c[0] + x * Math.cos(L) - y * Math.sin(L), c[1] + x * Math.sin(L) + y * Math.cos(L)]; });
  const wire = (q, w, lit, col = '#6c7178') => { const d = Dp(q, false); C.raw(`<path d="${d}" stroke="#0a0a0c" stroke-width="${f(w + 3)}" fill="none" stroke-linecap="butt"/><path d="${d}" stroke="${col}" stroke-width="${f(w)}" fill="none"/><path d="${d}" stroke="#23262b" stroke-width="${f(w * 0.4)}" fill="none" opacity="0.6" transform="translate(${f(w * 0.2)},${f(w * 0.26)})"/><path d="${d}" stroke="#d4dae0" stroke-width="${f(w * 0.28)}" fill="none" opacity="${f(lit)}" transform="translate(${f(-w * 0.18)},${f(-w * 0.24)})"/>`); };
  const dx = 47, dy = 25.5, R = 23.5, w = 7, rows = 27, link = (i, j) => { const s = (j + (i % 2) * 0.5) * dx - 24 * dx / 1, [x, y, c] = map(s, i * dy - 24); return { x, y, c, s, ok: Math.abs(s / RX) < 1.5, d: Math.hypot((x - h[0]) / 1.06, y - h[1]) }; };
  const seenL = q => q.ok && q.x > -30 && q.x < 1150 && q.d > 96, lit = q => 0.25 + 0.6 * Math.max(0, 1 - q.d / 420) + 0.12 * q.c, lean = i => (i % 2 ? 13 : -13);
  for (let i = 0; i < rows; i++) { for (let j = 0; j < 49; j++) { const q = link(i, j); if (!seenL(q)) continue; wire(arcP([q.x, q.y], R * Math.max(0.16, q.c), R * 0.93, lean(i), -90, 270), w * (0.6 + 0.4 * q.c), lit(q)); }
    // the row above comes back over this one on one side only: over, under
    if (i) for (let j = 0; j < 49; j++) { const q = link(i - 1, j); if (!seenL(q)) continue; wire(arcP([q.x, q.y], R * Math.max(0.16, q.c), R * 0.93, lean(i - 1), 8, 96, 10), w * (0.6 + 0.4 * q.c), lit(q)); }
    for (let j = 0; j < 49; j++) { const q = link(i, j); if (!seenL(q) || q.c < 0.35) continue; const a = arcP([q.x, q.y], R * q.c, R * 0.93, lean(i), 214 + ((i * 7 + j * 13) % 5) * 9, 230, 1)[0]; C.raw(`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(3.5 * q.c + 0.6)}" fill="#8e949c" stroke="#0a0a0c" stroke-width="1.3"/><circle cx="${f(a[0] - 0.8)}" cy="${f(a[1] - 0.9)}" r="${f(1.2)}" fill="#eef2f6"/>`); } }
  { const id = 'cy' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.72"/><stop offset="0.24" stop-color="#000" stop-opacity="0.12"/><stop offset="0.5" stop-color="#000" stop-opacity="0.08"/><stop offset="0.8" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></linearGradient>`); C.raw(`<rect width="1120" height="612" fill="url(#${id})"/>`); }
  // ---- the ward: a thin pale skin over the mail, seen by its sheen; torn open round the hole and lifted there
  const tear = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283, q = 118 + 26 * Math.sin(a * 2 + 0.7) + 16 * Math.sin(a * 5 + 2) + (r() - 0.5) * 22 + 34 * Math.max(0, Math.cos(a - 0.5)); return [h[0] + Math.cos(a) * q, h[1] + Math.sin(a) * q * 0.9]; });
  { const id = 'wd' + C.id_(); C.def(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/><path d="${Dp(tear)}" fill="#000"/></mask><radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="${h[0]}" cy="${h[1]}" r="620"><stop offset="0.14" stop-color="#a8d4ff" stop-opacity="0.62"/><stop offset="0.4" stop-color="#7cb4ec" stop-opacity="0.3"/><stop offset="1" stop-color="#5c98d8" stop-opacity="0.12"/></radialGradient>`);
    C.raw(`<g mask="url(#${id})"><rect width="1120" height="612" fill="url(#${id}g)"/>`); for (const [q, wd, o] of [['M120,-20Q240,300 150,640', 60, 0.1], ['M640,-20Q770,260 700,640', 90, 0.1], ['M700,-20Q826,260 762,640', 14, 0.2]]) C.raw(`<path d="${q}" stroke="#e8f4ff" stroke-width="${wd}" fill="none" opacity="${o}" filter="url(#soft)"/>`); C.raw('</g>');
    // cracks: few, forking, dying out; following the curve of the skin
    for (const [k, a0, n] of [[2, 0.35, 4], [9, 1.7, 5], [13, 2.75, 5], [17, 3.6, 4], [22, 4.6, 5], [27, 5.7, 4]]) { let a = a0, p = tear[k]; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.95; const l = 22 + r() * 36, q = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * 0.9], sw = 3.4 * (1 - i / n) + 0.7; C.raw(`<path d="M${p.map(f)}L${q.map(f)}" stroke="#7aa8cc" stroke-width="${f(sw + 2)}" opacity="0.35"/><path d="M${p.map(f)}L${q.map(f)}" stroke="#f4faff" stroke-width="${f(sw)}" stroke-linecap="round" opacity="0.92"/>`); if (r() < 0.6) { const b = a + (r() < 0.5 ? 0.8 : -0.8), m = 14 + r() * 24; C.raw(`<path d="M${q.map(f)}l${f(Math.cos(b) * m)},${f(Math.sin(b) * m)}" stroke="#f4faff" stroke-width="${f(sw * 0.55)}" stroke-linecap="round" opacity="0.8"/>`); } p = q; } }
    tear.forEach((p, i) => { const b = tear[(i + 1) % 30]; if (r() < 0.16) return; C.raw(`<path d="M${p.map(f)}L${b.map(f)}" stroke="#ffffff" stroke-width="${f(1.4 + r() * 2.6)}" stroke-linecap="round" opacity="0.9"/>`); }); }
  // ---- the hole behind the point: dark torn padding, cold light spilling through it
  { const m = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, q = 84 + 14 * Math.sin(a * 3 + 1) + (r() - 0.5) * 14; return [h[0] + Math.cos(a) * q * 1.04, h[1] + Math.sin(a) * q]; }); C.raw(`<path d="${K.smooth(m, true, 0.8)}" fill="#06070a"/>`); A.halo(C, h, 220, 0.9, '#6cb4ff');
    for (let i = 0; i < 46; i++) { const a = r() * 6.283, q0 = 66 + r() * 16, l = 14 + r() * 26; C.raw(`<path d="M${f(h[0] + Math.cos(a) * q0)},${f(h[1] + Math.sin(a) * q0)}q${f(Math.cos(a) * -l * 0.5 + 5)},${f(Math.sin(a) * -l * 0.5 + 4)} ${f(Math.cos(a) * -l * 0.6 + 12)},${f(Math.sin(a) * -l * 0.6 + 9)}" stroke="${['#6a5a48', '#8a7860', '#42362a'][i % 3]}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.8"/>`); } }
  // links on the rim, behind the spike: bent outward, still hanging in their neighbours
  const open = (c, a, b, l, gap, at, wd = 8, k = 1) => { const q = arcP(c, a, b, l, at + gap / 2, at + 360 - gap / 2, 26); wire(q, wd, 0.95, '#7c828a'); for (const e of [q[0], q[26]]) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(wd * 0.55)}" fill="#e4e8ec" stroke="#0a0a0c" stroke-width="1.6"/>`); };
  const ringL = [[-98, -34, 27, 17, -58, 0], [-102, 20, 28, 14, 80, 60], [-74, 72, 27, 18, 34, 80], [-58, -84, 28, 15, 28, 0], [-4, -104, 29, 16, -4, 70], [54, -92, 28, 18, -34, 110], [-24, 104, 29, 16, 8, 0]];
  for (const [x, y, a, b, l, g2] of ringL) { const c = [h[0] + x, h[1] + y]; C.raw(`<ellipse cx="${f(c[0] + 10)}" cy="${f(c[1] + 14)}" rx="${a + 4}" ry="${b + 4}" transform="rotate(${l} ${f(c[0] + 10)} ${f(c[1] + 14)})" fill="none" stroke="#000" stroke-width="9" opacity="0.45" filter="url(#soft)"/>`); g2 ? open(c, a, b, l, g2, l * 2 + 20) : wire(arcP(c, a, b, l, 0, 360, 30), 8, 0.95, '#7c828a'); }
  // ---- the bodkin
  { const T = [928, 498], u0 = [T[0] - h[0], T[1] - h[1]], l = Math.hypot(...u0), n = [-u0[1] / l, u0[0] / l], Q = (t, o) => [h[0] + u0[0] * t + n[0] * o, h[1] + u0[1] * t + n[1] * o];
    C.raw(`<path d="${Dp([Q(0.06, 60), Q(0.3, 112), Q(1.02, 46), Q(0.3, 60)])}" fill="#000" opacity="0.5" filter="url(#soft2)"/>`);
    const face = (q, c0, c1, c2, a, b) => { const id = 'fc' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"><stop offset="0" stop-color="${c0}"/><stop offset="0.5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`); C.raw(`<path d="${Dp(q)}" fill="url(#${id})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`); };
    // the round socket and neck, still in the hole
    // the wooden shaft: it goes back from the socket into the dark of the hole
    P9.shaftBack(C, Q, h);
    face([Q(-0.012, -33), Q(0.07, -39), Q(0.12, -30), Q(0.12, 30), Q(0.07, 39), Q(-0.012, 33)], '#3a4048', '#9aa2ac', '#23272d', Q(0, -38), Q(0, 38)); C.raw(`<path d="M${Q(0.066, -39).map(f)}Q${Q(0.09, 0).map(f)} ${Q(0.066, 39).map(f)}" stroke="#0e1014" stroke-width="3" fill="none"/><path d="M${Q(0.056, -38).map(f)}Q${Q(0.08, 0).map(f)} ${Q(0.056, 38).map(f)}" stroke="#dfe6ec" stroke-width="1.8" fill="none" opacity="0.7"/>`);
    // two long faces of the square spike meeting at a ridge, the short shoulder faces behind them
    const N0 = Q(0.11, -30), N1 = Q(0.115, 2), N2 = Q(0.11, 30), S0 = Q(0.27, -82), S1 = Q(0.285, 6), S2 = Q(0.265, 84);
    face([N0, S0, S1, N1], '#7a8eaa', '#b4cae6', '#92a8c4', N0, S1); face([N1, S1, S2, N2], '#5a626c', '#424850', '#2a2e36', N1, S2);
    face([S0, T, S1], '#a0bce0', '#eaf4ff', '#b8d0ee', S0, Q(0.62, 20)); face([S1, T, S2], '#566a88', '#8aa2c2', '#2e3a4c', S1, Q(0.5, 66));
    // silver worn through to brown iron along the edges; long file marks; one hard glint down the lit face
    const ln = (a, b, c, wd, o, fl) => C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="${c}" stroke-width="${wd}" stroke-linecap="round" opacity="${o}"${fl ? ` filter="url(#${fl})"` : ''}/>`);
    for (const [a, b] of [[S0, T], [S1, T], [S2, T]]) for (let i = 0; i < 8; i++) { const t = r() * 0.93, m = A.lerp2(a, b, t), e = A.lerp2(a, b, Math.min(1, t + 0.02 + r() * 0.06)); ln([m[0], m[1] + (a === S0 ? 2.5 : a === S2 ? -2.5 : 0)], [e[0], e[1] + (a === S0 ? 2.5 : a === S2 ? -2.5 : 0)], r() < 0.6 ? '#6a4c38' : '#3a3230', f(5 + r() * 6), 0.5, 'soft'); }
    for (let i = 0; i < 22; i++) { const t = 0.3 + r() * 0.5, o = (r() * 1.7 - 0.85) * 70 * (1 - t) * 1.25, L = 0.03 + r() * 0.1; ln(Q(t, o), Q(t + L, o * (1 - L / (1 - t))), r() < 0.5 ? '#5c6672' : '#ffffff', 1.1, 0.4); }
    ln(Q(0.33, -44), Q(0.86, -9), '#ffffff', 9, 0.75, 'soft'); ln(Q(0.36, -42), Q(0.8, -13), '#ffffff', 3.4, 0.95); ln(S1, T, '#ffffff', 2, 0.6); ln(S0, T, '#ffffff', 1.6, 0.7);
    A.halo(C, T, 60, 0.9, '#e4f4ff'); C.raw(`<path d="M${f(T[0] - 26)},${f(T[1])}L${f(T[0] + 24)},${f(T[1])}M${f(T[0])},${f(T[1] - 22)}L${f(T[0])},${f(T[1] + 22)}" stroke="#fff" stroke-width="1.6" opacity="0.7"/>`); }
  // ---- in front: links dragged out on the spike, snapped, one let go; shards of the ward's skin thrown the way it came
  for (const [x, y, a, b, l, g2, at] of [[96, 100, 30, 19, 62, 100, 30], [22, 118, 29, 17, -20, 60, 200], [114, -36, 30, 20, 66, 130, -80], [176, 128, 28, 20, 20, 120, 40], [156, -96, 25, 17, -44, 90, 150], [250, -42, 24, 18, 30, 150, 10]]) open([h[0] + x, h[1] + y], a, b, l, g2, at, 8.5);
  for (const [x, y, a, k, v] of [[210, -110, 24, 34, 0], [300, -20, 60, 24, 1], [150, 180, -30, 30, 2], [270, 230, 12, 22, 3], [-10, 176, 80, 20, 4], [380, 40, -16, 17, 5], [96, -158, 40, 22, 6], [420, -70, 70, 14, 7], [-150, 66, 20, 18, 8], [350, 300, 44, 15, 9]]) AL.glassShard(C, [h[0] + x, h[1] + y], a, k * 1.25, { tint: '#a8d2fa', dark: '#3e6a98', glint: '#ffffff', v, op: 0.8 });
  return C.svg();
};
