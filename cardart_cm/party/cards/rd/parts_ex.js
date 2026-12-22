'use strict';
// Exhaust-set batch helpers (ex). Nothing here draws a body part: figures are the rigs'. What the shared tools lack for
// this set: ash lying on a real edge or heaped on a real base line (same grey as S.ashBank), a charred timber or stake,
// a pinned part of a library cut-out, the game's fire on a base point, a blade's glow laid on the rig's own rapier.
const K = require('./r2kit'), P = require('./r2parts'), S = require('./surf'), CK = require('../card_kit'), Kit = require('./kit');
const { hy, f, poly, smooth, INK } = K, { rigFig } = require('./rig');
const FXR = require('../fx_real');
const ASH = S.ASH, ASH_D = '#3e4046', ASH_L = '#b4b8be', EMBER = S.EMBER, EMBER_HOT = S.EMBER_HOT, CHAR = S.CHAR;
const D = S.D, f4 = v => (+v).toFixed(4);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const cen = pts => pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);

// ---- figures: a probe (measure first), then draw it lit; over() draws some bones again on top (a fist over a grip)
function fig(C, cls, pose, o) {
  const R = rigFig(new Kit.Card('x', { back: false }), cls, pose, o);
  R.fist = s => cen(R.pts('hand_' + s));
  R.draw = (extra = {}) => K.lit(C, () => rigFig(C, cls, pose, Object.assign({ filter: 'url(#fig)' }, o, extra)));
  R.over = bones => K.lit(C, () => rigFig(C, cls, pose, Object.assign({}, o, { only: bones })));
  // the figure drawn inside a clip (card space): what a nearer thing hides is simply not drawn
  R.drawIn = (clipD, extra = {}) => { const id = 'fc' + C.id_(); C.def(`<clipPath id="${id}"><path d="${clipD}"/></clipPath>`); K.lit(C, () => { C.raw(`<g clip-path="url(#${id})">`); rigFig(C, cls, pose, Object.assign({ filter: 'url(#fig)' }, o, extra)); C.raw('</g>'); }); };
  return R;
}
// solve an arm (side '_n' | '_f') so the fist's centre lands on target; any rig
function reach(cls, base, o, side, target, { sh = [-170, 60], el = [-150, 0], step = 5 } = {}) { let best = null;
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) { const pose = Object.assign({}, base, { ['upperarm' + side]: a, ['forearm' + side]: b }), R = rigFig(new Kit.Card('x', { back: false }), cls, pose, o), c = cen(R.pts('hand' + side)), d = Math.hypot(c[0] - target[0], c[1] - target[1]);
    if (!best || d < best.d) best = { d, pose, c }; }
  return best; }
// every polygon a rig draws for its bones, at rest (as rig.js reads them, kept apart here so an outline can be traced)
const E = require('../../engine'), polyCache = {};
function restPolys(cls) { if (polyCache[cls]) return polyCache[cls]; const [mod, key, list] = require('./rig').figOf(cls), proto = E.Fig.prototype, orig = proto.part, polys = {};
  proto.part = function (pts, o) { if (Array.isArray(pts) && pts.length > 2) { const b = this.marks[this.marks.length - 1].bone; (polys[b] = polys[b] || []).push(pts.map(q => [q[0], q[1]])); } return orig.call(this, pts, o); };
  try { CK.hero(mod, key, {}, list); } finally { proto.part = orig; } return (polyCache[cls] = polys); }
// a posed rig's polygons for some bones, on the card
function polysOf(R, cls, bones) { const Pp = restPolys(cls), out = []; for (const b of [].concat(bones)) for (const pg of (Pp[b] || [])) out.push(pg.map(q => R.map(R.h.at(b, q)))); return out; }
// the upper outline of those bones' drawing, left to right, sampled every step px: what ash or dust settles on
function topOf(R, cls, bones, step = 4) { const pgs = polysOf(R, cls, bones), xs = [].concat(...pgs.map(pg => pg.map(q => q[0]))), x0 = Math.min(...xs), x1 = Math.max(...xs), out = [];
  for (let x = x0 + 1; x < x1; x += step) { let y = Infinity; for (const pg of pgs) for (let i = 0; i < pg.length; i++) { const a = pg[i], b = pg[(i + 1) % pg.length]; if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue; const yy = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if (yy < y) y = yy; } if (y < Infinity) out.push([x, y]); }
  return out; }

// ---- ash: the same grey heap as S.ashBank, but on any base line
// ash settled on a ledge: it lies ON pts (a real upper edge), a thin lumpy layer thinning to nothing at both ends
function ashOn(C, pts, w = 9, { ends = 0.2, flakes = true, col = ASH } = {}) { const r = C.r, q0 = CK.catmull(pts, 4); if (q0.length < 3) return;
  const q = [q0[0]]; let acc = 0; for (let i = 1; i < q0.length; i++) { acc += Math.hypot(q0[i][0] - q0[i - 1][0], q0[i][1] - q0[i - 1][1]); if (acc >= 6) { q.push(q0[i]); acc = 0; } } const n = q.length; if (n < 3) return;
  const lm = S.lumps(r, n, 4), top = [], foot = [];
  q.forEach((p, i) => { const t = i / (n - 1), e = Math.min(1, Math.min(t, 1 - t) / ends), h = w * (0.45 + 0.75 * lm[i]) * Math.sqrt(e); top.push([p[0], p[1] - h]); foot.push([p[0], p[1] + 1.5]); });
  const T = CK.catmull(top, 3), F = CK.catmull(foot, 3), m = Math.min(T.length, F.length);
  const mid = T.slice(0, m).map((p, i) => [F[i][0], F[i][1] + (p[1] - F[i][1]) * 0.4]);
  C.raw(`<path d="${D(T.concat(F.slice().reverse()), true)}" fill="${col}" stroke="#1a1410" stroke-width="2" stroke-linejoin="round"/><path d="${D(mid.concat(F.slice(0, m).reverse()), true)}" fill="${ASH_D}" opacity="0.6"/><path d="${D(T.slice(3, T.length - 3).map(p => [p[0], p[1] + 2.6]))}" fill="none" stroke="${ASH_L}" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>`);
  if (flakes) for (let k = 0; k < Math.round(n / 9); k++) { const p = T[3 + Math.floor(r() * Math.max(1, T.length - 6))]; C.raw(`<path d="${D(CK.blob(r, [p[0], p[1] + 4], 1.6 + r() * 1.6, 5, 0.5, 0.8), true)}" fill="#4a4640" opacity="0.8"/>`); } }
// a heap of ash and cinders standing on a base line (card points, left to right): lumpy crest hgt above the line, lit
// along its top, darker toward its foot, clinker in it, live cinders glowing in it. Returns { top, lives }
function ashHeap(C, base, hgt = 40, { live = 3, peak = 0.5, foot = 6, clinker = true } = {}) { const r = C.r, B = CK.catmull(base, 6), n = B.length, lm = S.lumps(r, n, 5), top = [];
  B.forEach((p, i) => { const t = i / (n - 1), u = Math.pow(t, peak < 0.5 ? 0.6 : peak > 0.5 ? 1.5 : 1), sh = Math.pow(Math.sin(Math.PI * u), 0.75); top.push([p[0], p[1] - hgt * sh * (0.72 + 0.4 * lm[i])]); });
  const T = CK.catmull(top.filter((_, i) => i % 3 === 0 || i === n - 1), 4), Fo = B.map((p, i) => [p[0], p[1] + foot * Math.sin(Math.PI * i / (n - 1))]);
  const body = T.concat(Fo.slice().reverse());
  const cid = 'ah' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  C.raw(`<path d="${D(body, true)}" fill="${ASH}" stroke="#1a1410" stroke-width="2.6" stroke-linejoin="round"/><g clip-path="url(#${cid})"><path d="${D(T.map(p => [p[0], p[1] + hgt * 0.45]).concat(Fo.slice().reverse().map(p => [p[0], p[1] + 20])), true)}" fill="${ASH_D}" opacity="0.75"/></g><path d="${D(T.slice(3, T.length - 3).map(p => [p[0], p[1] + 3.4]))}" fill="none" stroke="${ASH_L}" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>`);
  const inHeap = () => { const i = 4 + Math.floor(r() * Math.max(1, T.length - 8)), t = i / (T.length - 1), b = B[Math.round(t * (n - 1))]; return [T[i][0], T[i][1] + 7 + r() * Math.max(4, (b[1] - T[i][1]) * 0.55)]; };
  if (clinker) for (let k = 0; k < Math.max(2, Math.round((B[n - 1][0] - B[0][0]) / 50)); k++) { const q = inHeap(); C.raw(`<path d="${D(CK.blob(r, q, 3.5 + r() * 4.5, 6, 0.5, 0.8), true)}" fill="${r() < 0.5 ? '#3a342e' : '#6a655e'}" stroke="#1a1410" stroke-width="1.2"/>`); }
  const lives = []; for (let k = 0; k < live; k++) { const q = inHeap(); S.ember(C, q, 5 + r() * 4.5); lives.push(q); }
  return { top: T, lives }; }

// ---- a library cut-out, whole or in part, by its own pixels (scale to 4 places)
function pinPart(C, id, ip, cp, a, s, partPoly, o = {}) { const cid = 'pp' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(partPoly.map(q => P.pinAt(ip, cp, a, s, q, o.flip)))}"/></clipPath>`);
  P.pin(C, id, ip, cp, a, s, Object.assign({ filter: 'url(#fig)' }, o, { clip: cid })); }
const at = (ip, cp, a, s, flip) => q => P.pinAt(ip, cp, a, s, q, flip);

// ---- the game's own fire standing on a base point (fx_real.fire), W wide and H tall
const fire = (C, base, W, H, o = {}) => { P.inkDefs(C); C.raw(require('./hy').keepFire(C, FXR.fire(C.r, base, W, H, o))); };


// ---- a hewn timber from a to b (card points), hw its half-width: wood with a shaded under side, a lit upper edge and
// grain. point: its far end is whittled to a point. char: [t0, t1] of its length is charred black-brown, the border of
// the char ragged with a broken line of ember along it (the set's char, as S.charOn makes it on an edge).
// broken: the far end is snapped off ragged. Returns the local frame's mapper (x along, y across) for placing things.
function timber(C, a, b, hw = 9, { col = '#86643e', point = false, char = null, broken = false, grain = 4, ember = true, pale = '#c2a070', rough = 0, cracks = 0 } = {}) {
  const r = C.r, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = deg([b[0] - a[0], b[1] - a[1]]), Lp = point ? L - hw * (rough ? 4.6 : 3.4) : L, ty = point && rough ? -hw * 0.35 : 0;
  // rough: a split, unbarked length of branch, its thickness uneven and a knot or two standing out of it; its point is
  // hewn with a few flat cuts, longer on one side (never a turned cone)
  const ns = rough ? 6 : 3, top = [[0, -hw]], bot = [[0, hw]];
  for (let k = 1; k < ns; k++) { const x = Lp * k / ns; top.push([x, -hw * (1 + (r() - 0.5) * (rough ? 0.34 * rough : 0.06))]); bot.push([x, hw * (1 + (r() - 0.5) * (rough ? 0.34 * rough : 0.06))]); }
  top.push([Lp, -hw * (point ? 0.9 : 1)]); bot.push([Lp, hw * (point ? 0.9 : 1)]); if (point && rough) { top.push([Lp + (L - Lp) * 0.6, -hw * 0.62]); bot.push([Lp + (L - Lp) * 0.34, hw * 0.5], [Lp + (L - Lp) * 0.72, hw * 0.02]); } bot.reverse();
  const end = point ? [[L, ty]] : broken ? [[L + hw * 0.5, -hw * 0.55], [L - hw * 0.3, -hw * 0.2], [L + hw * 0.9, hw * 0.1], [L - hw * 0.1, hw * 0.5]] : [[L + 1.5, 0]];
  const out = [...top, ...end, ...bot], d = poly(out);
  P.at(C, a, ang, 1, C2 => {
    C2.cel(d, col, { w: 3.6, shadow: poly([[-4, hw * 0.12], [L + 20, hw * 0.12], [L + 20, hw * 2], [-4, hw * 2]]), light: poly([[0, -hw], [Lp, -hw], [Lp, -hw * 0.52], [0, -hw * 0.52]]), li: 'rgba(255,236,200,0.28)', hatch: 0.22, tone: 0.16 });
    for (let i = 0; i < grain; i++) { const y = (r() - 0.5) * hw * 1.5, x0 = r() * L * 0.3, x1 = Math.min(Lp - 4, x0 + L * (0.3 + r() * 0.5)); C2.line(`M${f(x0)},${f(y)}C${f(x0 + (x1 - x0) * 0.35)},${f(y + 1.6)} ${f(x0 + (x1 - x0) * 0.7)},${f(y - 1.6)} ${f(x1)},${f(y + 0.8)}`, { w: 1.3, col: '#2a180c', op: 0.5 }); }
    if (rough) for (const t of [0.22 + r() * 0.1, 0.5 + r() * 0.12]) { const x = Lp * t, sg = r() < 0.5 ? -1 : 1; C2.cel(poly([[x - hw * 0.5, sg * hw * 0.8], [x - hw * 0.1, sg * hw * 1.5], [x + hw * 0.5, sg * hw * 1.42], [x + hw * 0.7, sg * hw * 0.8]]), col, { w: 3, tone: 0.1, hatch: 0 }); C2.raw(`<ellipse cx="${f(x + hw * 0.2)}" cy="${f(sg * hw * 0.25)}" rx="${f(hw * 0.4)}" ry="${f(hw * 0.26)}" fill="none" stroke="#2a180c" stroke-width="1.3" opacity="0.6"/>`); }
    if (point && !(char && char[1] >= 1)) { C2.raw(`<path d="${poly([[Lp, -hw * 0.9], [L, 0], [Lp + 2, -hw * 0.1]])}" fill="${pale}" opacity="0.85"/>`); C2.line(`M${f(Lp - 2)},${f(-hw * 0.2)}L${f(L - 3)},0M${f(Lp)},${f(hw * 0.45)}L${f(L - 5)},${f(hw * 0.1)}`, { w: 1.2, col: '#2a180c', op: 0.55 }); }
    if (char) { const x0 = L * char[0], x1 = L * char[1], cid = 'tb' + C.id_(); C2.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
      // the border of the char across the timber at x0 (and x1 when the char stops short of the end): ragged
      const edge = x => { const o = []; for (let k = 0; k <= 6; k++) o.push([x + (r() - 0.5) * hw * 1.1, -hw * 1.3 + k * hw * 2.6 / 6]); return o; };
      const e0 = edge(x0), e1 = char[1] < 1 ? edge(x1) : [[L + 30, -hw * 2], [L + 30, hw * 2]];
      C2.raw(`<g clip-path="url(#${cid})"><path d="${D(e0.concat(e1.slice().reverse()), true)}" fill="${CHAR}"/>`);
      // the crazing of charred wood: short cracks across the grain, a dull sheen on its upper side
      let cr = ''; for (let x = x0 + hw * 0.9; x < Math.min(x1, L) - 3; x += hw * (0.55 + r() * 0.5)) { const y = (r() - 0.5) * hw * 1.2; cr += `M${f(x)},${f(y - hw * (0.3 + r() * 0.4))}L${f(x + (r() - 0.5) * 3)},${f(y + hw * (0.3 + r() * 0.4))}`; }
      C2.raw(`<path d="${cr}" stroke="#4a3a30" stroke-width="1.2" fill="none" opacity="0.8"/><path d="M${f(x0 + hw * 0.6)},${f(-hw * 0.62)}L${f(Math.min(x1, Lp) - 2)},${f(-hw * 0.58)}" stroke="#5a4a40" stroke-width="1.6" opacity="0.55" stroke-linecap="round"/></g>`);
      if (cracks) { let g = ''; for (let k = 0; k < cracks; k++) { const x = x0 + (Math.min(x1, Lp) - x0) * (0.08 + 0.84 * (k + r() * 0.7) / cracks), y = (r() - 0.5) * hw * 1.1, l = hw * (0.8 + r() * 1.4); g += `M${f(x)},${f(y)}l${f(l * 0.5)},${f((r() - 0.5) * 3)}l${f(l * 0.5)},${f((r() - 0.5) * 4)}`; }
        C2.raw(`<g clip-path="url(#${cid})"><path d="${g}" fill="none" stroke="${EMBER_HOT}" stroke-width="3.4" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/><path d="${g}" fill="none" stroke="${EMBER}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`); }
      if (ember) for (const e of (char[1] < 1 ? [e0, e1] : [e0])) { const q = CK.catmull(e, 3); let s = ''; for (let i = 0; i < q.length - 1; i++) { if (Math.abs(q[i][1]) > hw * 0.92 || r() < 0.3) continue; s += `M${f(q[i][0])},${f(q[i][1])}L${f(q[i + 1][0])},${f(q[i + 1][1])}`; }
        C2.raw(`<g clip-path="url(#${cid})"><path d="${s}" fill="none" stroke="${EMBER_HOT}" stroke-width="3.2" stroke-linecap="round" opacity="0.55" filter="url(#soft)"/><path d="${s}" fill="none" stroke="${EMBER}" stroke-width="2.2" stroke-linecap="round"/></g>`); }
      C2.cel(d, 'none', { w: 3.6, tone: 0, hatch: 0 }); }
  });
  const rr = ang * Math.PI / 180; return (x, y = 0) => [a[0] + x * Math.cos(rr) - y * Math.sin(rr), a[1] + x * Math.sin(rr) + y * Math.cos(rr)];
}


// ---- ash ground with any profile: top = its upper outline, left to right (card points, running off both sides of the
// frame); filled down off the bottom of the frame. The same heap as S.ashBank: grey, lit along what faces up, darker
// below, clinker and live cinders lying in it. lumpy(i) = how much that point may be heaped (0 for a cut face)
function ashGround(C, top, { live = 4, shade = 30, clinker = null, liveIn = null, ridges = 2, fleck = 60 } = {}) { const r = C.r, T = top, n = T.length, x0 = T[0][0], x1 = T[n - 1][0];
  const cid = 'ag' + C.id_(), body = D(T.concat([[x1, 660], [x0, 660]]), true); C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  C.raw(`<path d="${body}" fill="${ASH}" stroke="#1a1410" stroke-width="2.6" stroke-linejoin="round"/><g clip-path="url(#${cid})"><path d="${D(T.map(p => [p[0], p[1] + shade]).concat([[x1, 700], [x0, 700]]), true)}" fill="${ASH_D}" opacity="0.75"/></g>`);
  // the lit rim: only where the surface faces up (not down a cut face)
  let s = '', run = []; const flush = () => { if (run.length > 2) s += D(run.slice(1, -1).map(p => [p[0], p[1] + 3.4])); run = []; };
  for (let i = 1; i < n; i++) { const dx = T[i][0] - T[i - 1][0], dy = T[i][1] - T[i - 1][1]; if (dx > 0 && Math.abs(dy) < dx * 1.1) run.push(T[i]); else flush(); } flush();
  C.raw(`<g clip-path="url(#${cid})"><path d="${s}" fill="none" stroke="${ASH_L}" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/></g>`);
  // drifts inside the mass: broken, lumpy ridges lower down (a lit lip over a darker hollow), so a wide bank is heaped
  // ash and not one flat field
  let dr = ''; for (let k = 1; k <= ridges; k++) { const dk = shade * (1.5 + k * 1.25), lm = S.lumps(r, n, 4); let seg = [];
    const out = () => { if (seg.length > 3) { const q = CK.catmull(seg, 3); dr += `<path d="${D(q.map(p => [p[0], p[1] + 5]))}" fill="none" stroke="#2a2a2e" stroke-width="7" stroke-linecap="round" opacity="0.28"/><path d="${D(q)}" fill="none" stroke="${ASH_L}" stroke-width="1.8" stroke-linecap="round" opacity="0.3"/>`; } seg = []; };
    for (let i = 1; i < n - 1; i++) { const dx = T[i + 1][0] - T[i - 1][0], dy = T[i + 1][1] - T[i - 1][1], y = T[i][1] + dk + (lm[i] - 0.5) * 16; if (Math.abs(dy) > Math.abs(dx) * 0.7 || lm[(i * 7 + k * 3) % n] > 0.72 || y > 606) { out(); continue; } seg.push([T[i][0] + k * 9, y]); } out(); }
  C.raw(`<g clip-path="url(#${cid})">${dr}</g>`);
  const pick = () => { for (let k = 0; k < 40; k++) { const i = 2 + Math.floor(r() * (n - 4)), p = T[i]; if (p[0] < 10 || p[0] > 1110 || p[1] > 600) continue; const dx = T[i + 1][0] - T[i - 1][0], dy = T[i + 1][1] - T[i - 1][1]; if (Math.abs(dy) > Math.abs(dx) * 0.9) continue; return p; } return null; };
  const nc = clinker == null ? 16 : clinker; for (let k = 0; k < nc; k++) { const p = pick(); if (!p) continue; const q = [p[0], p[1] + 8 + r() * shade * 0.7]; C.raw(`<path d="${D(CK.blob(r, q, 3.5 + r() * 5, 6, 0.5, 0.8), true)}" fill="${r() < 0.5 ? '#3a342e' : '#6a655e'}" stroke="#1a1410" stroke-width="1.2"/>`); }
  // fine pale flakes lying on what faces up: loose ash, not a slab
  let fl = ''; for (let k = 0; k < fleck; k++) { const p = pick(); if (!p) continue; const q = [p[0] + (r() - 0.5) * 24, p[1] + 5 + r() * shade * 0.9]; fl += `<path d="${D(CK.blob(r, q, 1.2 + r() * 2.2, 5, 0.7, 0.6), true)}" fill="${r() < 0.6 ? ASH_L : '#55585e'}" opacity="${f(0.35 + r() * 0.35)}"/>`; }
  C.raw(`<g clip-path="url(#${cid})">${fl}</g>`);
  const lives = []; for (let k = 0; k < live; k++) { let p = null; for (let t = 0; t < 30 && !p; t++) { const c = pick(); if (c && (!liveIn || (c[0] >= liveIn[0] && c[0] <= liveIn[1]))) p = c; } if (!p) continue; const q = [p[0], p[1] + 8 + r() * 10]; S.ember(C, q, 5.5 + r() * 4.5); lives.push(q); }
  return { top: T, lives }; }
// a lumpy run of ash surface from a to b (for building a profile): n points, heaped by up to amp
function lumpRun(C, a, b, n = 8, amp = 7) { const lm = S.lumps(C.r, n + 1, 3), o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - amp * (lm[i] - 0.5) * 2 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)) * 0.999 + 0.0001) ]); } return o; }


// flakes of ash coming down through the air: small ragged grey flakes of uneven size, a few near and large, drifting on
// a slant (never round dots)
function ashFall(C, n = 30, slant = -0.25, box = [0, 0, 1120, 560]) { const r = C.r; let s = '';
  for (let i = 0; i < n; i++) { const x = box[0] + r() * (box[2] - box[0]), y = box[1] + r() * (box[3] - box[1]), z = r() < 0.18 ? 3.4 + r() * 2.6 : 1.3 + r() * 1.7, a = r() * 180, q = CK.blob(r, [0, 0], z, 5, 0.7, 0.55);
    s += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(a)})" opacity="${f(0.45 + r() * 0.4)}"><path d="${D(q, true)}" fill="${r() < 0.3 ? '#d0d2d6' : '#9a9da2'}"/></g>`;
    if (z > 3.4) s += `<path d="M${f(x)},${f(y)}l${f(-slant * 16)},${f(-16)}" stroke="#b4b8be" stroke-width="1" opacity="0.25"/>`; }
  C.raw(s); }


// a path resampled to a point every d px (S.smoke lays one roll per two points: a long drift needs them close)
function even(pts, d = 26) { const q = CK.catmull(pts, 10), o = [q[0]]; let acc = 0; for (let i = 1; i < q.length; i++) { acc += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (acc >= d) { o.push(q[i]); acc = 0; } } return o; }


// the splintered edge of broken wood, in whatever frame C2 is drawing (a pinned image's own pixels): along the break
// line pts, long pale splinters standing out toward dir (unit-ish vector), uneven, each a sliver with an inked edge
function splinters(C2, pts, dir, { len = 60, w = 14, pale = '#d6b88c', lw = 3, n = null } = {}) { const r = C2.r, q = CK.catmull(pts, 4), k = n || Math.max(4, Math.round(q.length / 2)); let s = '';
  for (let i = 0; i < k; i++) { const p = q[Math.min(q.length - 1, Math.round((i + 0.2 + r() * 0.6) / k * (q.length - 1)))], L = len * (0.35 + r() * 0.9), ww = w * (0.5 + r() * 0.7), a = (r() - 0.5) * 0.7, d = [dir[0] * Math.cos(a) - dir[1] * Math.sin(a), dir[0] * Math.sin(a) + dir[1] * Math.cos(a)], nn = [-d[1], d[0]];
    s += `<path d="M${f(p[0] - d[0] * 6 + nn[0] * ww / 2)},${f(p[1] - d[1] * 6 + nn[1] * ww / 2)}L${f(p[0] + d[0] * L)},${f(p[1] + d[1] * L)}L${f(p[0] - d[0] * 6 - nn[0] * ww / 2)},${f(p[1] - d[1] * 6 - nn[1] * ww / 2)}Z" fill="${r() < 0.35 ? '#b08a5c' : pale}" stroke="#140a06" stroke-width="${lw}" stroke-linejoin="round"/>`; }
  C2.raw(s); }
// a chip of broken wood in flight at p, turned a, k its size: a split sliver with a pale fresh face and a dark old one
function woodChip(C, p, a, k = 1, { dark = '#6a4a2e', pale = '#d6b88c' } = {}) { P.at(C, p, a, k, C2 => { C2.cel(poly([[-22, -5], [-6, -8], [20, -3], [26, 1], [8, 7], [-18, 6]]), dark, { w: 2.6, tone: 0.1, hatch: 0, rough: false }); C2.raw(`<path d="${poly([[-22, -5], [-6, -8], [20, -3], [2, 0], [-18, 1]])}" fill="${pale}"/><path d="M-16,-2L14,-2" stroke="#8a6a44" stroke-width="1"/>`); }); }


// heat laid on a rig's own blade: the last `frac` of it, from the point back, glows (dull orange where the heat stops,
// yellow-white at the point), clipped to the blade's real polygon; a soft glow round it. Returns { tip, start, u }
function hotBlade(C, R, cls, bone = 'rapier', frac = 0.3) { const g = R.J(bone), tip = R.tip(bone), L = Math.hypot(tip[0] - g[0], tip[1] - g[1]), u = [(tip[0] - g[0]) / L, (tip[1] - g[1]) / L], n = [-u[1], u[0]];
  const pgs = polysOf(R, cls, bone), blade = pgs.reduce((b, pg) => { const d = Math.min(...pg.map(q => Math.hypot(q[0] - tip[0], q[1] - tip[1]))); return !b || d < b.d ? { d, pg } : b; }, null).pg;
  const st = [tip[0] - u[0] * L * frac, tip[1] - u[1] * L * frac], fd = [tip[0] - u[0] * L * frac * 1.5, tip[1] - u[1] * L * frac * 1.5], cid = 'hb' + C.id_(), gid = 'hg' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${poly(blade)}"/></clipPath><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(fd[0])}" y1="${f(fd[1])}" x2="${f(tip[0])}" y2="${f(tip[1])}"><stop offset="0" stop-color="${EMBER}" stop-opacity="0"/><stop offset="0.32" stop-color="${EMBER}" stop-opacity="0.9"/><stop offset="0.66" stop-color="${EMBER_HOT}"/><stop offset="1" stop-color="#ffe6a0"/></linearGradient>`);
  const box = [[fd[0] + n[0] * 40, fd[1] + n[1] * 40], [tip[0] + u[0] * 10 + n[0] * 40, tip[1] + u[1] * 10 + n[1] * 40], [tip[0] + u[0] * 10 - n[0] * 40, tip[1] + u[1] * 10 - n[1] * 40], [fd[0] - n[0] * 40, fd[1] - n[1] * 40]];
  C.raw(`<path d="M${f(st[0])},${f(st[1])}L${f(tip[0])},${f(tip[1])}" stroke="${EMBER_HOT}" stroke-width="16" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/><g clip-path="url(#${cid})"><path d="${poly(box)}" fill="url(#${gid})"/><path d="M${f(st[0] + u[0] * L * frac * 0.35)},${f(st[1] + u[1] * L * frac * 0.35)}L${f(tip[0])},${f(tip[1])}" stroke="#fff4c8" stroke-width="1.4" opacity="0.8"/></g><path d="${poly(blade)}" fill="none" stroke="#140a06" stroke-width="1.2" opacity="0.55"/>`);
  return { tip, start: st, u, n, L }; }


// ash heaped in a vessel's mouth: poly is the mouth's real outline (a traced ellipse). The set's grey ash as a low
// dome on the far rim, its foot along the near rim, lit crest, darker foot, clinker in it (S.snowCap's build)
function ashCap(C, pg, { t = 24, droop = 3, live = 0, scoop = null } = {}) { const r = C.r; let il = 0, ir = 0; pg.forEach((p, i) => { if (p[0] < pg[il][0]) il = i; if (p[0] > pg[ir][0]) ir = i; });
  const chain = (a, b) => { const o = []; for (let i = a; ; i = (i + 1) % pg.length) { o.push(pg[i]); if (i === b) break; } return o; };
  let c1 = chain(il, ir), c2 = chain(ir, il).reverse(); const my = a => a.reduce((s2, p) => s2 + p[1], 0) / a.length; if (my(c1) > my(c2)) [c1, c2] = [c2, c1];
  const far = CK.catmull(c1, 3), near = CK.catmull(c2, 3), lf = S.lumps(r, far.length, 3), lg = S.lumps(r, far.length, 9);
  // (scoop: a hollow dug out of the heap at that fraction of its width)
  const crest = far.map((p, i) => { const u = i / (far.length - 1), dig = scoop == null ? 1 : 1 - 0.85 * Math.exp(-Math.pow((u - scoop) / 0.13, 2)); return [p[0], p[1] - t * Math.pow(Math.sin(Math.PI * u), 0.7) * (0.5 + 0.35 * lf[i] + 0.4 * lg[i]) * dig]; });
  const foot = near.map((p, i) => [p[0], p[1] + droop * Math.sin(Math.PI * i / (near.length - 1))]), body = crest.concat(foot.slice().reverse());
  const ys = body.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), Hh = y1 - y0, cid = 'ac' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  const c = cen(body), xs = body.map(p => p[0]), W = Math.max(...xs) - Math.min(...xs);
  // loose and granular: no hard line where it lies against the rim, a broken lumpy crest, specks of dark and pale all
  // through it, crumbs of it spilt over the near rim
  let sp = ''; for (let k = 0; k < Math.round(W * 0.5); k++) { const q = [c[0] + (r() - 0.5) * W * 0.92, y0 + r() * Hh]; sp += `<path d="${D(CK.blob(r, q, 0.8 + r() * 1.6, 5, 0.7, 0.7), true)}" fill="${r() < 0.5 ? '#3e4046' : '#d0d3d7'}" opacity="${f(0.35 + r() * 0.4)}"/>`; }
  C.raw(`<path d="${D(body, true)}" fill="#8a8d92"/><g clip-path="url(#${cid})"><path d="${D(foot.map(p => [p[0], p[1] - Hh * 0.04]))}" fill="none" stroke="${ASH_D}" stroke-width="${f(Hh * 0.4)}" stroke-linecap="round" opacity="0.55"/><path d="${D(crest.slice(3, Math.round(crest.length * 0.7)).map(p => [p[0] + 1, p[1] + 4]))}" fill="none" stroke="${ASH_L}" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>${sp}</g><path d="${D(crest)}" fill="none" stroke="#1a1410" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);
  for (let k = 0; k < 5; k++) { const i = Math.round((0.12 + 0.76 * r()) * (foot.length - 1)), q = [foot[i][0] + (r() - 0.5) * 6, foot[i][1] + 3 + r() * 9]; C.raw(`<path d="${D(CK.blob(r, q, 1.8 + r() * 2.4, 6, 0.6, 0.8), true)}" fill="${r() < 0.5 ? '#8a8d92' : '#b4b8be'}" stroke="#1a1410" stroke-width="0.9"/>`); }
  for (let k = 0; k < 4; k++) { const q = [c[0] + (r() - 0.5) * W * 0.6, c[1] + (r() - 0.6) * Hh * 0.4]; C.raw(`<path d="${D(CK.blob(r, q, 2.4 + r() * 2.6, 6, 0.5, 0.8), true)}" fill="${r() < 0.5 ? '#3a342e' : '#6a655e'}" stroke="#1a1410" stroke-width="1"/>`); }
  for (let k = 0; k < live; k++) S.ember(C, [c[0] + (r() - 0.5) * W * 0.5, c[1] + (r() - 0.7) * Hh * 0.3], 3.6 + r() * 2);
  return { crest, foot, c }; }


// a robed figure (Oracle rigs) down on her knees: the rig's one-panel skirt is drawn squashed toward the belt (ky) and
// spread (kx), so the robe pools on the floor; the rest of her is drawn over it as the rig draws it. Feet hidden.
// Returns the probe R with R.draw(), R.over(), R.floor (the y of the pooled hem) and R.hem [x0, x1]
function kneel(C, cls, pose, o, { ky = 0.5, kx = 1.12, lean = 0 } = {}) { const hide = (o.hide || []).concat(['foot_n', 'foot_f']), o2 = Object.assign({}, o, { hide });
  const R = fig(C, cls, pose, o2), B = R.J('skirt'), sb = R.bbox('skirt'), tf = `translate(${f(B[0])},${f(B[1])}) rotate(${f(lean)}) scale(${f(kx)},${f(ky)}) translate(${f(-B[0])},${f(-B[1])})`;
  R.floor = B[1] + (sb[3] - B[1]) * ky; R.hem = [B[0] + (sb[0] - B[0]) * kx, B[0] + (sb[2] - B[0]) * kx]; R.belt = B;
  R.draw = () => { K.lit(C, () => { C.raw(`<g filter="url(#fig)"><g transform="${tf}">`); rigFig(C, cls, pose, Object.assign({}, o2, { only: ['skirt'] })); C.raw('</g>'); rigFig(C, cls, pose, Object.assign({}, o2, { hide: hide.concat(['skirt']) })); C.raw('</g>'); }); };
  return R; }


// ---- (second ex helper) arm solving, coarse then fine, cached in out/ex/reach_cache.json. side 'n' | 'f'; ua / fa =
// the upper arm's and forearm's range; score(R, pose) = extra cost (an angle wanted, a bone kept clear)
const fs_ = require('fs'), RC2_FILE = '/home/claude/cardart_cm/out/ex/reach_cache.json'; let RC2 = null;
function reach2(cls, base, o, side, target, { ua = [-170, 60], fa = [-150, 150], score } = {}) {
  if (!RC2) { try { RC2 = JSON.parse(fs_.readFileSync(RC2_FILE, 'utf8')); } catch (e) { RC2 = {}; } }
  const key = JSON.stringify([cls, base, o, side, target.map(v => Math.round(v * 10) / 10), ua, fa, score ? score.toString() : 0]); if (RC2[key]) return RC2[key];
  let best = null; const tryIt = (u, a) => { if (u < ua[0] || u > ua[1] || a < fa[0] || a > fa[1]) return; const pose = Object.assign({}, base, { ['upperarm_' + side]: u, ['forearm_' + side]: a }), R = rigFig(new Kit.Card('x', { back: false }), cls, pose, o), q = cen(R.pts('hand_' + side));
    let d = Math.hypot(q[0] - target[0], q[1] - target[1]); if (score) d += score(R, pose); if (!best || d < best.d) best = { d, pose, q, u, a }; };
  for (let u = ua[0]; u <= ua[1]; u += 10) for (let a = fa[0]; a <= fa[1]; a += 10) tryIt(u, a);
  const c = best; for (let u = c.u - 8; u <= c.u + 8; u += 2) for (let a = c.a - 8; a <= c.a + 8; a += 2) tryIt(u, a);
  RC2[key] = { d: best.d, pose: best.pose, q: best.q }; try { fs_.writeFileSync(RC2_FILE, JSON.stringify(RC2)); } catch (e) {}
  return RC2[key]; }
// a traced cut-out's features (trace/ex__<id>.json) through a placement's mapper
const TRX = id => require('/home/claude/cardart_cm/trace/ex__' + id + '.json');

// ---- an hour candle (a candle clock) on its dish, from the library's corpse_candle and its trace
// (trace/ex__corpse_candle.json): burnt down BD image px (the cut-out is cut at its traced top face carried down, and a
// new wax top drawn there), painted hour rings that wrap the candle (the top face's near half carried down its sides),
// a dull melt pool and a black wick. ip/cp/a/s place the cut-out (image point ip on card point cp). Returns
// { wick, tip, pl } (tip = the wick's curled end, where a spark or smoke starts)
function hourCandle(C, ip, cp, a, s, BD = 150, { rings = 9, step = 66, spark = true } = {}) { const id = 'corpse_candle', TR = TRX(id), pl = at(ip, cp, a, s);
  const T0 = TR.regions.top, cyT = T0.reduce((q, p) => q + p[1], 0) / T0.length, nT = T0.map(q => [q[0], q[1] + BD]), farT = nT.filter(q => q[1] <= cyT + BD + 0.5).sort((p, q) => p[0] - q[0]);
  pinPart(C, id, ip, cp, a, s, [[0, 1007], [0, cyT + BD], ...farT.map(q => [q[0], q[1] - 1]), [696, cyT + BD], [696, 1007]]);
  C.raw(`<path d="${D(nT.map(pl), true)}" fill="#ece0bf" stroke="#140a06" stroke-width="${f(Math.max(1.4, 6 * s))}"/>`);
  const near = T0.filter(q => q[1] >= cyT - 0.5).sort((p, q) => p[0] - q[0]), bottom = 744;
  for (let k = 1; k <= rings; k++) { const dy = step * k + BD - 40; if (cyT + dy + 14 > bottom || dy < BD + 18) continue; const ring = near.map(q => pl([q[0] + (q[0] < 348 ? 3 : -3), q[1] + dy])), heavy = k % 2 === 1;
    C.raw(`<path d="${D(CK.catmull(ring, 3))}" fill="none" stroke="#4a2a18" stroke-width="${f((heavy ? 7 : 4) * s)}" stroke-linecap="round" opacity="${heavy ? 0.85 : 0.6}"/>`);
    if (heavy) { const m = pl([348, cyT + 11 + dy]), z = 8 * s; C.raw(`<path d="M${f(m[0] - z)},${f(m[1] - z * 0.3)}L${f(m[0])},${f(m[1] + z * 1.4)}L${f(m[0] + z)},${f(m[1] - z * 0.3)}Z" fill="#2a160c" opacity="0.85"/>`); } }
  const pool = TR.regions.pool.map(q => pl([q[0], q[1] + BD])); C.raw(`<path d="${D(pool, true)}" fill="#cbbf9e" stroke="#6a5a40" stroke-width="1" opacity="0.9"/>`);
  const w0 = pl([TR.points.wick[0], TR.points.wick[1] + BD]), k = s / 0.36, w1 = [w0[0] - 1 * k, w0[1] - 16 * k], w2 = [w0[0] + 9 * k, w0[1] - 24 * k];
  C.raw(`<path d="M${f(w0[0])},${f(w0[1] + 2 * k)}Q${f(w1[0] - 3 * k)},${f(w1[1])} ${f(w2[0])},${f(w2[1])}" fill="none" stroke="#0c0806" stroke-width="${f(5.4 * k)}" stroke-linecap="round"/>`);
  if (spark) C.raw(`<circle cx="${f(w2[0])}" cy="${f(w2[1])}" r="${f(6 * k)}" fill="${EMBER_HOT}" opacity="0.5" filter="url(#soft)"/><circle cx="${f(w2[0])}" cy="${f(w2[1])}" r="${f(2.6 * k)}" fill="${EMBER}" stroke="#140a06" stroke-width="0.8"/>`);
  return { wick: w0, tip: w2, pl }; }

// ---- (third ex helper) a squat fired-clay crucible, its mouth at m (card point), its axis pointing out of the mouth at
// angle ang (deg), k its scale (1: mouth 84 px across, 62 px deep). Wide mouth, belly a touch wider, a rounded foot;
// buff clay shaded by its form (lit from the upper left), soot climbing its sides from the fire, the lip charred black-
// brown with a broken ember line, the calx inside heaped against the lower lip. Returns { pt(local) -> card, lip: the
// mouth's lowest card point, belly: the belly's centre, body: outline (card points), u: axis unit }
function crucible(C, m, ang, k = 1, { calx = true, live = true } = {}) { const r = C.r, a = ang * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], nn = [-u[1], u[0]];
  const pt = q => [m[0] + (q[0] * u[0] + q[1] * nn[0]) * k, m[1] + (q[0] * u[1] + q[1] * nn[1]) * k];
  // the outline in its own frame: +x out of the mouth, y across: a cup tapering from the wide mouth to a rounded foot,
  // the lip rolled a little proud of the wall
  const half = [[4, -47], [-3, -45], [-16, -43], [-32, -39], [-46, -33], [-58, -24], [-66, -12], [-68, 0], [-66, 12], [-58, 24], [-46, 33], [-32, 39], [-16, 43], [-3, 45], [4, 47]];
  const bodyL = CK.catmull(half, 6), body = bodyL.map(pt);
  // light from the upper left of the card, in the crucible's own frame
  const lc = [-0.6, -0.8], ll = [lc[0] * u[0] + lc[1] * u[1], lc[0] * nn[0] + lc[1] * nn[1]];
  const halfPlane = (s0, s1) => { const t = [-ll[1], ll[0]], pts = [[t[0] * 300 + ll[0] * s0, t[1] * 300 + ll[1] * s0], [-t[0] * 300 + ll[0] * s0, -t[1] * 300 + ll[1] * s0], [-t[0] * 300 + ll[0] * s1, -t[1] * 300 + ll[1] * s1], [t[0] * 300 + ll[0] * s1, t[1] * 300 + ll[1] * s1]]; return poly(pts.map(pt)); };
  C.cel(D(body, true), '#c4ae90', { w: 3.4, shadow: halfPlane(-16, -400), sh: 'rgba(30,14,6,0.42)', light: halfPlane(16, 400), li: 'rgba(255,236,206,0.3)', hatch: 0.2, tone: 0.16 });
  const cid = 'cru' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  // soot: the foot black from standing in the coals, fading up the walls in soft uneven tongues (a gradient along the
  // axis, then a few blurred tongues reaching higher)
  const gid = 'crg' + C.id_(), f0 = pt([-70, 0]), f1 = pt([-22, 0]);
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(f0[0])}" y1="${f(f0[1])}" x2="${f(f1[0])}" y2="${f(f1[1])}"><stop offset="0" stop-color="${CHAR}" stop-opacity="1"/><stop offset="0.5" stop-color="${CHAR}" stop-opacity="0.88"/><stop offset="1" stop-color="${CHAR}" stop-opacity="0"/></linearGradient>`);
  let soot = `<path d="${D(body, true)}" fill="url(#${gid})"/>`;
  for (let i = 0; i < 5; i++) { const y = -34 + i * 17 + (r() - 0.5) * 6, x1 = -34 + r() * 14; soot += `<path d="${smooth([[-50, y - 6], [x1 - 6, y - 3], [x1, y], [x1 - 6, y + 3], [-50, y + 6]].map(pt), true, 0.8)}" fill="${CHAR}" opacity="${f(0.35 + r() * 0.3)}" filter="url(#soft)"/>`; }
  // crazing in the fired clay
  // the grit of the fired clay: fine dark and pale specks
  let cz = ''; for (let i = 0; i < 60; i++) { const q = pt([-60 + r() * 62, (r() - 0.5) * 84]); cz += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(0.5 + r() * 0.9)}" fill="${r() < 0.6 ? '#5a4232' : '#e8dcc6'}" opacity="0.6"/>`; }
  C.raw(`<g clip-path="url(#${cid})">${cz}${soot}</g>`);
  // the mouth: an ellipse seen edge-on, the inside dark, the calx heaped against its lower lip
  const mo = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 2 * Math.PI; return [2 + Math.cos(t) * 13, Math.sin(t) * 46]; }), moC = mo.map(pt);
  const mid0 = 'ci' + C.id_(); C.def(`<clipPath id="${mid0}"><path d="${D(moC, true)}"/></clipPath>`);
  C.raw(`<path d="${D(moC, true)}" fill="#5a4434" stroke="#140a06" stroke-width="2.6"/><g clip-path="url(#${mid0})"><path d="${D(mo.map(q => pt([q[0] - 7, q[1] * 0.9 - (nn[1] > 0 ? 12 : -12)])), true)}" fill="#22160e" opacity="0.85" filter="url(#soft)"/></g>`);
  if (calx) { const mid = 'cm' + C.id_(); C.def(`<clipPath id="${mid}"><path d="${D(moC, true)}"/></clipPath>`);
    // the lower lip is the side of the mouth nearest the ground: the calx lies against it
    const low = nn[1] > 0 ? 1 : -1, heap = [[-16, low * 52], [-14, low * 34], [-8, low * 30], [-3, low * 25], [3, low * 27], [8, low * 22], [14, low * 26], [18, low * 52]];
    C.raw(`<g clip-path="url(#${mid})"><path d="${smooth(heap.map(pt), true, 0.7)}" fill="#d4d0c6" stroke="#4a443c" stroke-width="1.2"/><path d="${D(CK.catmull([[-10, low * 32], [-3, low * 27], [3, low * 29], [9, low * 25]].map(pt), 3))}" stroke="#f4f2ea" stroke-width="2" fill="none" stroke-linecap="round"/></g>`);
    for (let i = 0; i < 6; i++) { const q = pt([-6 + r() * 20, low * (30 + r() * 12)]); C.raw(`<path d="${D(CK.blob(r, q, 1 + r() * 1.4, 5, 0.6, 0.7), true)}" fill="#8a867e" opacity="0.8"/>`); } }
  // the lip: charred black-brown all round, an ember line broken along its outer edge (it came out of the coals)
  const lipO = mo.map(q => pt([q[0] + 1, q[1] * 1.04])), lipI = mo.map(q => pt([q[0] - 1, q[1] * 0.9]));
  C.raw(`<path d="${D(lipO, true)}${D(lipI.slice().reverse(), true)}" fill="${CHAR}" fill-rule="evenodd"/>`);
  let el = ''; for (let i = 0; i < lipO.length; i++) { if (r() < 0.5) continue; const p0 = lipO[i], p1 = lipO[(i + 1) % lipO.length]; el += `M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}`; }
  if (live) C.raw(`<path d="${el}" stroke="${EMBER_HOT}" stroke-width="3.4" opacity="0.5" fill="none" filter="url(#soft)"/><path d="${el}" stroke="${EMBER}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  C.raw(`<path d="${D(moC, true)}" fill="none" stroke="#140a06" stroke-width="1.6"/>`);
  const lip = moC.reduce((b, q) => (q[1] > b[1] ? q : b)), rimTop = moC.reduce((b, q) => (q[1] < b[1] ? q : b));
  return { pt, lip, rimTop, belly: pt([-30, 0]), body, u, n: nn, k, half: 40 * k }; }
// iron ring tongs: the handles' ends in a fist at g, two bars to the pivot, and past it two jaws that together make a
// ring clasping a round body: the ring's centre c, its radius rr, its major axis A (unit, across the body) and its depth
// foreshortened by flat. part 'back' draws the jaw that passes behind the body (draw it before the body), 'front' the
// handles, the pivot and the jaw that crosses in front. Returns { pivot }
function tongs(C, g, c, rr, A, part = 'front', { w = 7, flat = 0.3 } = {}) { const dg = [g[0] - c[0], g[1] - c[1]], Lg = Math.hypot(dg[0], dg[1]), ug = [dg[0] / Lg, dg[1] / Lg];
  if (A[0] * ug[0] + A[1] * ug[1] > 0) A = [-A[0], -A[1]]; const B = [-A[1], A[0]];
  const ring = t => [c[0] + (A[0] * Math.cos(t) + B[0] * Math.sin(t) * flat) * rr, c[1] + (A[1] * Math.cos(t) + B[1] * Math.sin(t) * flat) * rr];
  const pv = [c[0] + ug[0] * (rr + 26), c[1] + ug[1] * (rr + 26)], nn = [-ug[1], ug[0]];
  const iron = (pts, ww) => { const q = CK.catmull(pts, 6), dd = D(q); C.raw(`<path d="${dd}" fill="none" stroke="#140a06" stroke-width="${f(ww + 4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${dd}" fill="none" stroke="#3e3a38" stroke-width="${f(ww)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(q.map(p => [p[0] - 0.6, p[1] - ww * 0.26]))}" fill="none" stroke="#8a8682" stroke-width="${f(Math.max(1.2, ww * 0.26))}" stroke-linecap="round" opacity="0.8"/>`); };
  const half = (t0, t1) => Array.from({ length: 14 }, (_, i) => ring(t0 + (t1 - t0) * i / 13));
  if (part === 'back') { iron([pv, ...half(Math.PI - 0.3, 0.12)], w * 0.9); return { pivot: pv }; }
  iron([[g[0] + nn[0] * 3, g[1] + nn[1] * 3], [(g[0] + pv[0]) / 2 + nn[0] * 4.5, (g[1] + pv[1]) / 2 + nn[1] * 4.5], [pv[0] + nn[0] * 2, pv[1] + nn[1] * 2]], w);
  iron([[g[0] - nn[0] * 3, g[1] - nn[1] * 3], [(g[0] + pv[0]) / 2 - nn[0] * 4.5, (g[1] + pv[1]) / 2 - nn[1] * 4.5], [pv[0] - nn[0] * 2, pv[1] - nn[1] * 2]], w);
  iron([pv, ...half(Math.PI + 0.3, 2 * Math.PI - 0.12)], w * 0.9);
  C.raw(`<circle cx="${f(pv[0])}" cy="${f(pv[1])}" r="${f(w * 0.9)}" fill="#55504c" stroke="#140a06" stroke-width="2"/><circle cx="${f(pv[0] - 1)}" cy="${f(pv[1] - 1)}" r="${f(w * 0.32)}" fill="#a8a4a0"/>`);
  return { pivot: pv }; }
// smith's tongs pinching a vessel's rim: the handles' ends in a fist at g, two bars to the pivot, then two short jaws
// that close on the wall at the rim point rim: one along the outside of the wall (out = the wall's outward normal there,
// along = unit along the wall away from the rim, into the body), one hooked over the rim into the mouth (drawn only
// where it crosses the mouth). Returns { pivot }
function rimTongs(C, g, rim, out, along, { w = 7 } = {}) { const dg = [g[0] - rim[0], g[1] - rim[1]], Lg = Math.hypot(dg[0], dg[1]), ug = [dg[0] / Lg, dg[1] / Lg], nn = [-ug[1], ug[0]];
  const pv = [rim[0] + ug[0] * 46 + out[0] * 10, rim[1] + ug[1] * 46 + out[1] * 10];
  const iron = (pts, ww) => { const q = CK.catmull(pts, 6), dd = D(q); C.raw(`<path d="${dd}" fill="none" stroke="#140a06" stroke-width="${f(ww + 4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${dd}" fill="none" stroke="#3e3a38" stroke-width="${f(ww)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(q.map(p => [p[0] - 0.6, p[1] - ww * 0.26]))}" fill="none" stroke="#8a8682" stroke-width="${f(Math.max(1.2, ww * 0.26))}" stroke-linecap="round" opacity="0.8"/>`); };
  // the inner jaw first (it goes over the rim and down inside), then the handles, then the outer jaw on the wall
  iron([pv, [rim[0] - out[0] * 3 + ug[0] * 14, rim[1] - out[1] * 3 + ug[1] * 14], [rim[0] - out[0] * 9, rim[1] - out[1] * 9], [rim[0] - out[0] * 12 + along[0] * 16, rim[1] - out[1] * 12 + along[1] * 16]], w * 0.85);
  iron([[g[0] + nn[0] * 3, g[1] + nn[1] * 3], [(g[0] + pv[0]) / 2 + nn[0] * 4, (g[1] + pv[1]) / 2 + nn[1] * 4], [pv[0] + nn[0] * 1.5, pv[1] + nn[1] * 1.5]], w);
  iron([[g[0] - nn[0] * 3, g[1] - nn[1] * 3], [(g[0] + pv[0]) / 2 - nn[0] * 4, (g[1] + pv[1]) / 2 - nn[1] * 4], [pv[0] - nn[0] * 1.5, pv[1] - nn[1] * 1.5]], w);
  iron([pv, [rim[0] + out[0] * 9 + ug[0] * 10, rim[1] + out[1] * 9 + ug[1] * 10], [rim[0] + out[0] * 6 + along[0] * 10, rim[1] + out[1] * 6 + along[1] * 10], [rim[0] + out[0] * 4 + along[0] * 30, rim[1] + out[1] * 4 + along[1] * 30]], w);
  C.raw(`<circle cx="${f(pv[0])}" cy="${f(pv[1])}" r="${f(w * 0.9)}" fill="#55504c" stroke="#140a06" stroke-width="2"/><circle cx="${f(pv[0] - 1)}" cy="${f(pv[1] - 1)}" r="${f(w * 0.32)}" fill="#a8a4a0"/>`);
  return { pivot: pv }; }
// a dry powder falling from a lip a to a landing b: a sift that leaves the lip as a narrow clotted run, breaks up and
// spreads as it falls, a dusty haze round it, grains of uneven size and tone (never a stream: no solid core, gaps in it)
function sift(C, a, b, { w0 = 6, w1 = 34, n = 260, col = '#e6e3da', dark = '#9a978f' } = {}) { const r = C.r, L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], nn = [-u[1], u[0]];
  const at2 = (t, s) => { const w = w0 + (w1 - w0) * Math.pow(t, 0.8); return [a[0] + u[0] * L * t + nn[0] * s * w / 2 + Math.sin(t * 7) * 2, a[1] + u[1] * L * t + nn[1] * s * w / 2]; };
  // the haze: a faint soft envelope
  const env = []; for (let i = 0; i <= 10; i++) env.push(at2(i / 10, -1.3)); for (let i = 10; i >= 0; i--) env.push(at2(i / 10, 1.3));
  C.raw(`<path d="${D(env, true)}" fill="${col}" opacity="0.26" filter="url(#soft)"/><path d="${D(env.map((q, i) => q), true)}" fill="${col}" opacity="0.1"/>`);
  // gaps where the run breaks
  const gaps = [[0.3 + r() * 0.06, 0.04], [0.55 + r() * 0.08, 0.05], [0.78 + r() * 0.06, 0.04]];
  let s = ''; for (let i = 0; i < n; i++) { const t = Math.pow(r(), 0.85); if (gaps.some(([g0, gw]) => t > g0 && t < g0 + gw) && r() < 0.85) continue; const sp = (r() + r() + r() - 1.5) / 1.5 * (t < 0.12 ? 0.7 : 1), p = at2(t, sp), z = (0.45 + r() * 1.1) * (t < 0.15 ? 1.3 : 1);
    s += `<path d="${D(CK.blob(r, p, z, 5, 0.6, 0.7), true)}" fill="${r() < 0.75 ? col : dark}" opacity="${f(0.55 + r() * 0.45)}"/>`; }
  // the clotted run leaving the lip, and a few clumps falling free
  for (let i = 0; i < 7; i++) { const t = i * 0.022, p = at2(t, (r() - 0.5) * 0.6); s += `<path d="${D(CK.blob(r, p, w0 * (0.5 + r() * 0.3), 7, 0.5, 0.8), true)}" fill="${col}" stroke="#6a665e" stroke-width="0.8"/>`; }
  for (let i = 0; i < 4; i++) { const t = 0.2 + r() * 0.6, p = at2(t, (r() - 0.5) * 1.2); s += `<path d="${D(CK.blob(r, p, 1.8 + r() * 1.6, 6, 0.5, 0.8), true)}" fill="${col}" opacity="0.9"/>`; }
  C.raw(s); }

// a squat round furnace of brick (an athanor) standing on the floor: centre x cx, base line yB, radius R, height H,
// seen a little from above (courses are the lower halves of ellipses, ry = R * ky). The bricks are laid in courses that
// follow the curve, their joints spaced by the cylinder (closer at the edges), each brick its own tone; lit from the
// left, dark on the right edge, sooted above the door. The fire door is an arch at angle th (rad, 0 = facing us) with
// its sill at ySill, a ring of wedge bricks round it, a stone sill, a deep reveal, and the fire inside. On top an iron
// plate (a sand bath) for vessels. Returns { top (the plate's upper face polygon), topC, ry, door (opening polygon),
// doorC, doorL (its left edge x), sill }
function furnace(C, cx, yB, R, H, { th = -0.12, ySill = null, dw = 86, dh = 96, ky = 0.2, ch = 23, brickL = 44 } = {}) { const r = C.r, ry = R * ky, yT = yB - H;
  const cyl = (t, y) => [cx + R * Math.sin(t), y + ry * Math.cos(t)], N = 40, T = Array.from({ length: N + 1 }, (_, i) => -Math.PI / 2 + Math.PI * i / N);
  const outline = [...T.map(t => cyl(t, yB)).reverse(), ...T.map(t => cyl(t, yT))];   // front of base arc (right to left), then the top's near arc left to right
  const body = [cyl(-Math.PI / 2, yT), ...T.map(t => cyl(t, yT)), ...T.slice().reverse().map(t => cyl(t, yB))];
  const bid = 'fu' + C.id_(); C.def(`<clipPath id="${bid}"><path d="${D(body, true)}"/></clipPath>`);
  // the door: an arch on the face at angle th, foreshortened by cos(th)
  const dx = cx + R * Math.sin(th), sy = (ySill == null ? yB - 70 : ySill) + ry * Math.cos(th), hw = dw / 2 * Math.cos(th), arch = [];
  arch.push([dx - hw, sy]); for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; arch.push([dx + Math.cos(a) * hw, sy - dh + hw + Math.sin(a) * hw * 1.0]); } arch.push([dx + hw, sy]);
  const ring = k => { const o = [[dx - hw - k, sy]]; for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; o.push([dx + Math.cos(a) * (hw + k), sy - dh + hw + Math.sin(a) * (hw + k)]); } o.push([dx + hw + k, sy]); return o; };
  // bricks, course by course: each brick a quad between two course lines and two joints, its own tone
  let br = ''; const nC = Math.ceil(H / ch) + 1;
  for (let i = 0; i < nC; i++) { const y0 = yB - i * ch, y1 = Math.max(yT - 2, y0 - ch); const dt = brickL / R, off = (i % 2) * dt / 2;
    for (let t0 = -Math.PI / 2 - off; t0 < Math.PI / 2; t0 += dt) { const a0 = Math.max(-Math.PI / 2, t0), a1 = Math.min(Math.PI / 2, t0 + dt); if (a1 <= a0) continue; const ts = Array.from({ length: 5 }, (_, k) => a0 + (a1 - a0) * k / 4);
      const quad = [...ts.map(t => cyl(t, y0)), ...ts.slice().reverse().map(t => cyl(t, y1))], v = r(), col = v < 0.3 ? '#8a4a30' : v < 0.65 ? '#9a5638' : v < 0.85 ? '#a8623e' : '#7a4230';
      br += `<path d="${D(quad, true)}" fill="${col}" stroke="#3a2016" stroke-width="2.2" stroke-linejoin="round"/>`;
      // a worn lit upper arris and a few pits
      br += `<path d="${D(ts.map(t => cyl(t, y1)).map(q => [q[0], q[1] + 2.4]))}" stroke="#d08a5c" stroke-width="1.4" fill="none" opacity="${f(0.35 + 0.3 * Math.max(0, -Math.sin((a0 + a1) / 2)))}"/>`;
      if (r() < 0.5) { const q = cyl((a0 + a1) / 2 + (r() - 0.5) * dt * 0.5, (y0 + y1) / 2 + (r() - 0.5) * 6); br += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(0.8 + r() * 1.2)}" fill="#3a2016" opacity="0.6"/>`; } } }
  // round shading: lit from the left, the right edge turning away into shadow, dark at the foot
  const gid = 'fug' + C.id_(), gid2 = 'fuh' + C.id_();
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(cx - R)}" y1="0" x2="${f(cx + R)}" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.35"/><stop offset="0.18" stop-color="#fff" stop-opacity="0.08"/><stop offset="0.42" stop-color="#000" stop-opacity="0"/><stop offset="0.75" stop-color="#000" stop-opacity="0.4"/><stop offset="1" stop-color="#000" stop-opacity="0.72"/></linearGradient><linearGradient id="${gid2}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(yB + ry)}" x2="0" y2="${f(yB - 60)}"><stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`);
  // soot above the door: a dark smudge climbing from the arch
  const sgid = 'fus' + C.id_(); C.def(`<radialGradient id="${sgid}" gradientUnits="userSpaceOnUse" cx="${f(dx)}" cy="${f(sy - dh - 10)}" r="${f(dh * 1.2)}" gradientTransform="translate(${f(dx)},${f(sy - dh - 10)}) scale(0.8,1.3) translate(${f(-dx)},${f(-(sy - dh - 10))})"><stop offset="0" stop-color="${CHAR}" stop-opacity="0.85"/><stop offset="0.6" stop-color="${CHAR}" stop-opacity="0.35"/><stop offset="1" stop-color="${CHAR}" stop-opacity="0"/></radialGradient>`);
  C.raw(`<path d="${D(body, true)}" fill="#8a4a30"/><g clip-path="url(#${bid})">${br}<path d="${D(body, true)}" fill="url(#${sgid})"/><path d="${D(body, true)}" fill="url(#${gid})"/><path d="${D(body, true)}" fill="url(#${gid2})"/></g>`);
  // the arch's ring of wedge bricks (voussoirs), radiating from the arch's centre; the stone sill under the door
  const rI = ring(2), rO = ring(20), vq = []; for (let i = 0; i < rI.length - 1; i++) vq.push(i);
  let vs = `<path d="${D(rO.concat(rI.slice().reverse()), true)}" fill="#9a5638" stroke="#2a160e" stroke-width="2.4" stroke-linejoin="round"/>`;
  for (let i = 1; i < rI.length - 1; i += 2) vs += `<path d="M${f(rI[i][0])},${f(rI[i][1])}L${f(rO[i][0])},${f(rO[i][1])}" stroke="#2a160e" stroke-width="2"/>`;
  vs += `<path d="${D(rO.slice(1, 9).map(q => [q[0] + 1, q[1] + 2.4]))}" stroke="#d08a5c" stroke-width="1.6" fill="none" opacity="0.6"/>`;
  C.raw(vs);
  // inside the door: the dark firebox, the far wall glowing, the reveal (the wall's thickness) on the right in shade
  const did = 'fud' + C.id_(); C.def(`<clipPath id="${did}"><path d="${D(arch, true)}"/></clipPath>`);
  const fg = 'fuf' + C.id_(); C.def(`<radialGradient id="${fg}" cx="0.45" cy="0.75" r="0.7"><stop offset="0" stop-color="#ffd27a"/><stop offset="0.35" stop-color="${EMBER_HOT}"/><stop offset="0.7" stop-color="${EMBER}"/><stop offset="1" stop-color="#3a1408"/></radialGradient>`);
  C.raw(`<path d="${D(arch, true)}" fill="url(#${fg})"/><g clip-path="url(#${did})"><path d="${D([[dx + hw * 0.55, sy + 4], [dx + hw * 0.55, sy - dh - 4], [dx + hw + 4, sy - dh - 4], [dx + hw + 4, sy + 4]], true)}" fill="#3a1a0e" opacity="0.85"/><path d="${D([[dx - hw - 4, sy - dh * 0.72], [dx + hw * 0.6, sy - dh * 0.62], [dx + hw * 0.6, sy - dh - 6], [dx - hw - 4, sy - dh - 6]], true)}" fill="#2a1208" opacity="0.7"/></g>`);
  const sill = [[dx - hw - 14, sy + 2], [dx + hw + 14, sy + 2], [dx + hw + 12, sy + 13], [dx - hw - 12, sy + 13]];
  C.cel(D(sill, true), '#7a7068', { w: 2.6, shadow: D([[dx - hw - 20, sy + 8], [dx + hw + 20, sy + 8], [dx + hw + 20, sy + 20], [dx - hw - 20, sy + 20]], true), hatch: 0.2, tone: 0.1 });
  // the iron plate on top: a disc a little wider than the tower, its upper face (where vessels stand) and its rim
  const PR = R + 10, pry = PR * ky, yP = yT - 6, face = Array.from({ length: 48 }, (_, i) => { const t = i / 48 * 2 * Math.PI; return [cx + PR * Math.cos(t), yP + pry * Math.sin(t)]; });
  const rimB = [...Array.from({ length: 25 }, (_, i) => { const t = Math.PI * i / 24; return [cx + PR * Math.cos(t), yP + pry * Math.sin(t)]; }), ...Array.from({ length: 25 }, (_, i) => { const t = Math.PI - Math.PI * i / 24; return [cx + PR * Math.cos(t), yP + 12 + pry * Math.sin(t)]; })];
  C.cel(D(rimB, true), '#3e3a38', { w: 3, shadow: D([[cx + PR * 0.2, yP - 40], [cx + PR + 10, yP - 40], [cx + PR + 10, yP + pry + 20], [cx + PR * 0.2, yP + pry + 20]], true), hatch: 0.2, tone: 0.1 });
  C.cel(D(face, true), '#55504a', { w: 3, light: D(face.map(q => [q[0] - 10, q[1] - 2]), true), li: 'rgba(255,236,200,0.12)', hatch: 0, tone: 0.2 });
  C.raw(`<path d="${D(face.slice(26, 46).map(q => [q[0], q[1] + 2]))}" stroke="#9a948c" stroke-width="1.6" fill="none" opacity="0.7"/>`);
  return { top: face, topC: [cx, yP], ry: pry, door: arch, doorC: [dx, sy - dh * 0.45], doorL: dx - hw, doorR: dx + hw, sill: sy, dh, hw }; }

// a shallow iron brazier dish on three legs, knocked over: its mouth at m (card point), its axis out of the mouth at
// angle ang (deg), k scale (mouth 168 px across, 36 deep). Iron, shaded by its form, a rolled lip with rivets, the
// inside sooted with ash lying along its low side; the three legs stand out from its base away from the mouth (part
// 'legsBack' = the two far legs, drawn first; 'dish' the rest). Returns { pt, lowLip (the mouth's lowest point), body }
function brazierDish(C, m, ang, k = 1, part = 'dish', { ash = true } = {}) { const r = C.r, ember = S.ember, a = ang * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], nn = [-u[1], u[0]];
  const pt = q => [m[0] + (q[0] * u[0] + q[1] * nn[0]) * k, m[1] + (q[0] * u[1] + q[1] * nn[1]) * k];
  const leg = (y0, y1, L) => { const b = pt([-48, y0]), e = pt([-48 - L, y1]), w = 7 * k, dd = D([b, e]); C.raw(`<path d="${dd}" stroke="#140a06" stroke-width="${f(w + 4)}" stroke-linecap="round"/><path d="${dd}" stroke="#3e3a38" stroke-width="${f(w)}" stroke-linecap="round"/><path d="${D([b, e].map(q => [q[0] - 1, q[1] - w * 0.3]))}" stroke="#8a8682" stroke-width="${f(w * 0.28)}" stroke-linecap="round" opacity="0.8"/>`); C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(w * 0.9)}" ry="${f(w * 0.7)}" fill="#3e3a38" stroke="#140a06" stroke-width="2"/>`); };
  if (part === 'legsBack') { leg(-30, -70, 120); leg(26, 50, 132); return { pt }; }
  const half = [[4, -86], [-6, -84], [-18, -78], [-32, -66], [-44, -48], [-52, -26], [-55, 0], [-52, 26], [-44, 48], [-32, 66], [-18, 78], [-6, 84], [4, 86]];
  const body = CK.catmull(half, 6).map(pt);
  const lc = [-0.6, -0.8], ll = [lc[0] * u[0] + lc[1] * u[1], lc[0] * nn[0] + lc[1] * nn[1]];
  const hp = (s0, s1) => { const t = [-ll[1], ll[0]], q = [[t[0] * 400 + ll[0] * s0, t[1] * 400 + ll[1] * s0], [-t[0] * 400 + ll[0] * s0, -t[1] * 400 + ll[1] * s0], [-t[0] * 400 + ll[0] * s1, -t[1] * 400 + ll[1] * s1], [t[0] * 400 + ll[0] * s1, t[1] * 400 + ll[1] * s1]]; return poly(q.map(pt)); };
  C.cel(D(body, true), '#5e5854', { w: 3.6, shadow: hp(-10, -500), sh: 'rgba(14,8,6,0.5)', light: hp(30, 500), li: 'rgba(255,236,206,0.22)', hatch: 0.22, tone: 0.18 });
  const cid = 'bd' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  // hammer marks and rust bloom on the iron, soot toward the base
  let tx = ''; for (let i = 0; i < 50; i++) { const q = pt([-50 + r() * 50, (r() - 0.5) * 160]); tx += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(0.8 + r() * 2)}" fill="${r() < 0.5 ? '#2a2422' : '#8a6a4a'}" opacity="0.5"/>`; }
  C.raw(`<g clip-path="url(#${cid})">${tx}</g>`);
  leg(-2, 6, 126);
  // the mouth: the inside seen at a slant, dark with soot, ash lying along its low side and a coal or two in it
  const mo = Array.from({ length: 36 }, (_, i) => { const t = i / 36 * 2 * Math.PI; return [2 + Math.cos(t) * 28, Math.sin(t) * 88]; }), moC = mo.map(pt);
  const mid = 'bm' + C.id_(); C.def(`<clipPath id="${mid}"><path d="${D(moC, true)}"/></clipPath>`);
  const low = nn[1] > 0 ? 1 : -1;
  // the inside is a hollow: its far wall (the high side) in deep shadow, its low side catching light, sooted all over
  C.raw(`<path d="${D(moC, true)}" fill="#3a3330" stroke="#140a06" stroke-width="3"/><g clip-path="url(#${mid})"><path d="${D(mo.map(q => pt([q[0] - 10, q[1] * 0.9 - low * 26])), true)}" fill="#120e0c" opacity="0.85" filter="url(#soft)"/></g>`);
  if (ash) { const hp2 = [[-22, low * 96], [-18, low * 50], [-8, low * 40], [0, low * 30], [8, low * 36], [16, low * 28], [26, low * 40], [26, low * 96]];
    C.raw(`<g clip-path="url(#${mid})"><path d="${smooth(hp2.map(pt), true, 0.7)}" fill="#7a7d82" stroke="#1a1410" stroke-width="1.6"/><path d="${D(CK.catmull([[-10, low * 42], [0, low * 32], [8, low * 37], [16, low * 30]].map(pt), 3))}" stroke="${ASH_L}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`);
    for (const [x, y, z] of [[-4, 46, 7], [8, 58, 6], [-12, 64, 5.5]]) ember(C, pt([x, low * y]), z * k); }
  // the rolled lip, with rivets along it
  C.raw(`<path d="${D(moC, true)}" fill="none" stroke="#140a06" stroke-width="9"/><path d="${D(moC, true)}" fill="none" stroke="#6e6864" stroke-width="5"/><path d="${D(moC.slice(18, 33))}" fill="none" stroke="#a8a29c" stroke-width="1.6" opacity="0.8"/>`);
  for (const y of [-60, -30, 0, 30, 60]) { const q = pt([-12, y]); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(2.8 * k)}" fill="#7a7470" stroke="#140a06" stroke-width="1.2"/>`); }
  const lowLip = moC.reduce((b, q) => (q[1] > b[1] ? q : b)), lowest = body.concat(moC).reduce((b, q) => (q[1] > b[1] ? q : b));
  return { pt, lowLip, lowest, body, mouth: moC }; }
// a groove drawn through ash with a point, following pts (card points): the trough dark, the ash pushed up into a raised
// lip on each side (lit along its crest, a soft shadow at its outer foot), darker on the wall that faces away from the
// light. w = the trough's width
function ashGroove(C, pts, w = 7, { sq = 1 } = {}) { const q = CK.catmull(pts, 6), N = CK.normals(q), off = k => q.map((p, i) => [p[0] + N[i][0] * w * k, p[1] + N[i][1] * w * k * sq]);
  const up = N.reduce((t, n) => t + n[1], 0) < 0 ? 1 : -1;   // +1: N points up the picture (toward the far side)
  const lipFar = off(up * 1.15), lipNear = off(-up * 1.15);
  C.raw(`<path d="${D(off(up * 1.6))}" fill="none" stroke="#2e2e30" stroke-width="${f(w * 0.9)}" stroke-linecap="round" opacity="0.35" filter="url(#soft)"/>`);
  C.raw(`<path d="${D(lipFar)}" fill="none" stroke="#9a9ca0" stroke-width="${f(w * 1.0)}" stroke-linecap="round"/><path d="${D(lipNear)}" fill="none" stroke="#a6a8ac" stroke-width="${f(w * 1.0)}" stroke-linecap="round"/>`);
  C.raw(`<path d="${D(q)}" fill="none" stroke="#1e1c1c" stroke-width="${f(w * 1.1)}" stroke-linecap="round"/><path d="${D(off(up * 0.35))}" fill="none" stroke="#0e0c0c" stroke-width="${f(w * 0.45)}" stroke-linecap="round" opacity="0.8"/><path d="${D(off(-up * 0.42))}" fill="none" stroke="#5a5a5e" stroke-width="${f(w * 0.3)}" stroke-linecap="round"/>`);
  C.raw(`<path d="${D(off(up * 1.45))}" fill="none" stroke="${ASH_L}" stroke-width="${f(Math.max(1.4, w * 0.3))}" stroke-linecap="round"/><path d="${D(off(-up * 0.95))}" fill="none" stroke="#d6d8dc" stroke-width="${f(Math.max(1.2, w * 0.24))}" stroke-linecap="round" opacity="0.8"/>`);
  return q; }

// a spill of ash lying on the floor: base = its outline on the floor plane (card points, a flattened loop). A real low
// heap: the far edge of the base lifted into a lumpy crest (several mounds, hgt the tallest), the near edge its foot;
// lit grey along the crest and on what faces up, darker toward the foot, a dark soft shadow on the floor round it, its
// edge broken by loose grains. Returns { crest, foot, surf(x, f) -> the y of the surface at x, f of the way from the
// crest (0) to the foot (1) }
function ashSpill(C, base, hgt = 40, { mounds = [[0.3, 1], [0.62, 0.8], [0.85, 0.55]], wide = 1 } = {}) { const r = C.r; let il = 0, ir = 0; base.forEach((p, i) => { if (p[0] < base[il][0]) il = i; if (p[0] > base[ir][0]) ir = i; });
  const chain = (a, b) => { const o = []; for (let i = a; ; i = (i + 1) % base.length) { o.push(base[i]); if (i === b) break; } return o; };
  let c1 = chain(il, ir), c2 = chain(ir, il).reverse(); const my = q => q.reduce((t, p) => t + p[1], 0) / q.length; if (my(c1) > my(c2)) [c1, c2] = [c2, c1];
  const far = CK.catmull(c1, 4), near = CK.catmull(c2, 4), lm = S.lumps(r, far.length, 5), lf = S.lumps(r, near.length, 3);
  const prof = u => Math.max(0.1, ...mounds.map(([c, h]) => h * Math.exp(-Math.pow((u - c) / ((0.1 + 0.08 * h) * wide), 2)))) * Math.pow(Math.sin(Math.PI * u), 0.5);
  const crest = far.map((p, i) => { const u = i / (far.length - 1); return [p[0], p[1] - hgt * prof(u) * (0.78 + 0.44 * lm[i])]; });
  const foot = near.map((p, i) => [p[0], p[1] + 2 + (lf[i] - 0.5) * 7]), body = crest.concat(foot.slice().reverse());
  const cid = 'as' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  const xs = body.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const yAt = (ch, x) => { for (let i = 1; i < ch.length; i++) if ((ch[i - 1][0] - x) * (ch[i][0] - x) <= 0) { const t = (x - ch[i - 1][0]) / ((ch[i][0] - ch[i - 1][0]) || 1); return ch[i - 1][1] + (ch[i][1] - ch[i - 1][1]) * t; } return ch[ch.length - 1][1]; };
  const surf = (x, fr) => yAt(crest, x) * (1 - fr) + yAt(foot, x) * fr;
  // shadow on the floor, then the heap: base grey, a darker lower half toward the foot, mound shading, lit crest
  C.raw(`<path d="${D(body.map(q => [q[0] + 4, q[1] + 6]), true)}" fill="#0a0604" opacity="0.6" filter="url(#soft)"/>`);
  const band = fr => { const o = []; for (let x = x0; x <= x1; x += 6) o.push([x, surf(x, fr)]); return o; };
  let sh = `<path d="${D(band(0.5).concat(band(1.3).reverse()), true)}" fill="${ASH_D}" opacity="0.5" filter="url(#soft2)"/><path d="${D(band(0.85).concat(band(1.3).reverse()), true)}" fill="${ASH_D}" opacity="0.35" filter="url(#soft)"/>`;
  // each mound turns its right flank from the light
  for (const [c, h] of mounds) { const xm = x0 + (x1 - x0) * c, w = (x1 - x0) * 0.08; sh += `<ellipse cx="${f(xm + w * 0.9)}" cy="${f(surf(xm + w, 0.3))}" rx="${f(w)}" ry="${f(hgt * h * 0.5)}" fill="${ASH_D}" opacity="0.6" filter="url(#soft)"/><ellipse cx="${f(xm - w * 0.7)}" cy="${f(surf(xm - w, 0.15))}" rx="${f(w * 0.7)}" ry="${f(hgt * h * 0.25)}" fill="${ASH_L}" opacity="0.45" filter="url(#soft)"/>`; }
  // drifts: broken lit ridges across the surface, lower down
  for (const fr of [0.38, 0.62]) { let seg = []; const lmr = S.lumps(r, 80, 4); for (let x = x0 + 20, i = 0; x < x1 - 20; x += 8, i++) { if (lmr[i] > 0.7) { if (seg.length > 3) sh += `<path d="${D(CK.catmull(seg, 3))}" fill="none" stroke="${ASH_L}" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/><path d="${D(CK.catmull(seg, 3).map(q => [q[0], q[1] + 4]))}" fill="none" stroke="#2a2a2e" stroke-width="4" stroke-linecap="round" opacity="0.25"/>`; seg = []; continue; } seg.push([x, surf(x, fr) + (lmr[i] - 0.5) * 8]); } }
  sh += `<path d="${D(crest.slice(2, -2).map(q => [q[0] + 1, q[1] + 4]))}" fill="none" stroke="${ASH_L}" stroke-width="3" stroke-linecap="round" opacity="0.95"/>`;
  let sp = ''; for (let k = 0; k < Math.round((x1 - x0) * 1.3); k++) { const x = x0 + r() * (x1 - x0), q = [x, surf(x, r())]; sp += `<path d="${D(CK.blob(r, q, 0.7 + r() * 1.5, 5, 0.7, 0.6), true)}" fill="${r() < 0.5 ? '#3e4046' : '#c8cbd0'}" opacity="${f(0.3 + r() * 0.4)}"/>`; }
  C.raw(`<path d="${D(body, true)}" fill="${ASH}"/><g clip-path="url(#${cid})">${sh}${sp}</g><path d="${D(crest)}" fill="none" stroke="#1a1410" stroke-width="1.6" stroke-linejoin="round" filter="url(#rough)"/><path d="${D(foot)}" fill="none" stroke="#1a1410" stroke-width="1.4" opacity="0.6"/>`);
  // the broken edge: grains sitting on the crest's silhouette, crumbs past the foot and the ends
  for (let k = 0; k < Math.round(crest.length * 0.5); k++) { const q = crest[Math.floor(r() * crest.length)]; C.raw(`<path d="${D(CK.blob(r, [q[0] + (r() - 0.5) * 4, q[1] - r() * 2], 0.9 + r() * 1.6, 5, 0.6, 0.7), true)}" fill="${r() < 0.5 ? '#9a9da2' : '#55585c'}"/>`); }
  for (let k = 0; k < 26; k++) { const i = Math.floor(r() * foot.length), q = [foot[i][0] + (r() - 0.5) * 10, foot[i][1] + 2 + r() * 10]; C.raw(`<path d="${D(CK.blob(r, q, 1 + r() * 2.2, 6, 0.6, 0.8), true)}" fill="${r() < 0.6 ? '#8a8d92' : '#4a4a4e'}" stroke="#1a1410" stroke-width="0.8"/>`); }
  return { crest, foot, surf }; }

// an oil lamp standing on a surface at base b (card point; the foot's middle), k its scale (about 190 px tall): a
// brass foot and stem, a glass font (its oil burnt down to level 'oil', 0..1 of the font, a dark tide-line where the
// oil stood), a brass burner collar, a charred wick, a small guttering flame leaning with the draught, and a glass
// chimney over it. Returns { wick, flame (tip), font (polygon), glow (the flame's middle) }
function oilLamp(C, b, k = 1, { oil = 0.16 } = {}) { const r = C.r, P2 = (x, y) => [b[0] + x * k, b[1] + y * k];
  const brass = '#a88a4a';
  // the foot: a low dome on a rim, seen a little from above
  C.raw(`<ellipse cx="${f(b[0])}" cy="${f(b[1] + 2 * k)}" rx="${f(46 * k)}" ry="${f(9 * k)}" fill="#000" opacity="0.45" filter="url(#soft)"/>`);
  const foot = [P2(-42, 0), P2(-40, -8), P2(-26, -16), P2(-10, -22), P2(10, -22), P2(26, -16), P2(40, -8), P2(42, 0), P2(30, 6), P2(0, 8), P2(-30, 6)];
  C.cel(smooth(foot, true, 0.7), brass, { w: 3, shadow: poly([P2(6, -30), P2(60, -30), P2(60, 12), P2(6, 12)]), light: poly([P2(-40, -10), P2(-8, -24), P2(-8, -14), P2(-36, -2)]), li: 'rgba(255,240,190,0.45)', hatch: 0.18, tone: 0.2 });
  const stem = [P2(-7, -20), P2(-5, -48), P2(-9, -54), P2(9, -54), P2(5, -48), P2(7, -20)];
  C.cel(poly(stem), brass, { w: 2.6, shadow: poly([P2(1, -60), P2(12, -60), P2(12, -16), P2(1, -16)]), hatch: 0.15, tone: 0.2 });
  // the font: a round glass bulb
  const font = Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 2 * Math.PI; return P2(Math.cos(t) * 36, -86 + Math.sin(t) * 32); });
  const fid = 'lf' + C.id_(); C.def(`<clipPath id="${fid}"><path d="${D(font, true)}"/></clipPath>`);
  const yO = -86 + 32 - 64 * oil, yTide = -86 + 32 - 64 * 0.72;
  C.raw(`<path d="${D(font, true)}" fill="#3a3a30" opacity="0.35"/><g clip-path="url(#${fid})"><path d="${D([P2(-40, yO), P2(40, yO), P2(40, 0), P2(-40, 0)], true)}" fill="#b07a22"/><path d="${D([P2(-40, yO + 4), P2(40, yO + 4), P2(40, 0), P2(-40, 0)], true)}" fill="#6a4410" opacity="0.6"/><path d="M${f(P2(-36, yO)[0])},${f(P2(-36, yO)[1])}L${f(P2(36, yO)[0])},${f(P2(36, yO)[1])}" stroke="#f0c060" stroke-width="${f(2 * k)}"/><path d="M${f(P2(-36, yTide)[0])},${f(P2(-36, yTide)[1])}L${f(P2(36, yTide)[0])},${f(P2(36, yTide)[1])}" stroke="#4a3418" stroke-width="${f(1.6 * k)}" opacity="0.7"/><path d="${D([P2(-40, yTide), P2(40, yTide), P2(40, yO), P2(-40, yO)], true)}" fill="#8a6a2a" opacity="0.14"/></g>`);
  C.raw(`<path d="${D(font, true)}" fill="none" stroke="#140a06" stroke-width="${f(2.8 * k)}"/><path d="${D(CK.catmull([P2(-28, -104), P2(-22, -112), P2(-12, -116)], 3))}" stroke="#f8f4e6" stroke-width="${f(3 * k)}" stroke-linecap="round" fill="none" opacity="0.85"/><path d="${D(CK.catmull([P2(24, -72), P2(28, -82)], 2))}" stroke="#f8f4e6" stroke-width="${f(1.6 * k)}" stroke-linecap="round" opacity="0.5"/>`);
  // the burner: a brass collar and gallery on the font's neck
  const col = [P2(-16, -114), P2(16, -114), P2(18, -126), P2(-18, -126)];
  C.cel(poly(col), brass, { w: 2.6, shadow: poly([P2(2, -130), P2(24, -130), P2(24, -110), P2(2, -110)]), hatch: 0.15, tone: 0.2 });
  const gal = [P2(-20, -126), P2(20, -126), P2(17, -138), P2(-17, -138)];
  C.cel(poly(gal), '#8a6e38', { w: 2.4, tone: 0.2, hatch: 0 });
  for (let x = -14; x <= 14; x += 7) C.raw(`<path d="M${f(P2(x, -128)[0])},${f(P2(x, -128)[1])}L${f(P2(x, -136)[0])},${f(P2(x, -136)[1])}" stroke="#3a2a14" stroke-width="${f(1.6 * k)}"/>`);
  // the wick: charred, a little curled; the flame low and leaning, blue at its root
  const wk = P2(0, -140), wt = P2(2, -146);
  C.raw(`<path d="M${f(wk[0])},${f(wk[1])}L${f(wt[0])},${f(wt[1])}" stroke="#0c0806" stroke-width="${f(5 * k)}" stroke-linecap="round"/>`);
  const ft = P2(9, -184), fl = [P2(-7, -146), P2(-9, -156), P2(-3, -170), ft, P2(6, -168), P2(9, -154), P2(7, -146), P2(0, -142)];
  const gid = 'lg' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(P2(0, -142)[1])}" x2="0" y2="${f(ft[1])}"><stop offset="0" stop-color="#4a6ad0"/><stop offset="0.18" stop-color="#ffe8a0"/><stop offset="0.6" stop-color="#ffb040"/><stop offset="1" stop-color="${EMBER}"/></linearGradient>`);
  C.raw(`<circle cx="${f(P2(2, -160)[0])}" cy="${f(P2(2, -160)[1])}" r="${f(34 * k)}" fill="${EMBER_HOT}" opacity="0.3" filter="url(#soft2)"/><path d="${smooth(fl, true, 0.8)}" fill="url(#${gid})" stroke="#8a3a0a" stroke-width="${f(1 * k)}"/><path d="${smooth([P2(-2, -148), P2(-3, -158), P2(3, -168), P2(3, -152)], true, 0.8)}" fill="#fff6d8" opacity="0.85"/>`);
  // the chimney: a glass tube over the flame, clear, a lit streak down one side
  const ch = [P2(-15, -136), P2(-14, -170), P2(-19, -190), P2(-17, -222), P2(17, -222), P2(19, -190), P2(14, -170), P2(15, -136)];
  C.raw(`<path d="${smooth(ch, true, 0.4)}" fill="#e8f0e8" opacity="0.1" stroke="#2a3a30" stroke-width="${f(2.2 * k)}"/><path d="${D(CK.catmull([P2(-10, -142), P2(-11, -176), P2(-13, -214)], 3))}" stroke="#f8f8f0" stroke-width="${f(2.4 * k)}" fill="none" opacity="0.7" stroke-linecap="round"/><ellipse cx="${f(P2(0, -222)[0])}" cy="${f(P2(0, -222)[1])}" rx="${f(17 * k)}" ry="${f(4 * k)}" fill="none" stroke="#2a3a30" stroke-width="${f(2 * k)}"/><path d="${D(CK.catmull([P2(-14, -200), P2(0, -206), P2(14, -200)], 3))}" stroke="#3a3028" stroke-width="${f(4 * k)}" opacity="0.35" fill="none"/>`);
  return { wick: wt, flame: ft, top: P2(0, -222), font, glow: P2(2, -160) }; }
// an open book lying on a desk top: spine at s (card point), the pages running out to either side along the desk's
// left-to-right (u) and back (v: up the picture, foreshortened). Pages bow up from the spine, text in brushed lines.
function openBook(C, s, { W = 120, Dp = 60, ky = 0.42 } = {}) { const r = C.r, P2 = (x, y) => [s[0] + x, s[1] - y * ky];
  const cover = [P2(-W - 8, -Dp / 2 - 6), P2(W + 8, -Dp / 2 - 6), P2(W + 8, Dp / 2 + 6), P2(-W - 8, Dp / 2 + 6)];
  C.raw(`<path d="${D(cover.map(q => [q[0] + 3, q[1] + 5]), true)}" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  C.cel(poly(cover), '#4a2418', { w: 3, tone: 0.15, hatch: 0 });
  for (const sg of [-1, 1]) { const pg = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = sg * W * t, lift = 10 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t * 0.5); pg.push(P2(x, -Dp / 2 + 0)); pg[pg.length - 1][1] -= lift; } const far = pg.map((q, i) => [q[0], q[1] - Dp * ky]);
    const page = pg.concat(far.slice().reverse()); C.cel(D(page, true), '#e8dcbc', { w: 2.2, tone: 0.1, hatch: 0, shadow: sg < 0 ? D(page, true) : undefined, sh: 'rgba(90,60,30,0.12)' });
    for (let ln = 1; ln <= 5; ln++) { const fy = ln / 6; let x0 = 10; while (x0 < W - 18) { const l = 6 + r() * 14, p0 = [s[0] + sg * x0, 0], p1 = [s[0] + sg * Math.min(W - 12, x0 + l), 0]; const yAt = x => { const t = Math.abs(x - s[0]) / W, lift = 10 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t * 0.5); return s[1] + Dp / 2 * ky - lift - Dp * ky * fy; }; C.raw(`<path d="M${f(p0[0])},${f(yAt(p0[0]))}L${f(p1[0])},${f(yAt(p1[0]))}" stroke="#4a2c18" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>`); x0 += l + 4 + r() * 4; } } }
  C.raw(`<path d="M${f(s[0])},${f(s[1] + Dp / 2 * ky)}L${f(s[0])},${f(s[1] - Dp / 2 * ky)}" stroke="#5a3a22" stroke-width="2" opacity="0.7"/>`);
  return { spine: s, right: P2(W * 0.5, 0), left: P2(-W * 0.5, 0) }; }

// the Chronomancer's chest clock, measured from the posed rig's own torso polygons: its rim (the largest round polygon
// of the torso) and its face (the smallest). Returns { cc (centre), cr (face radius), face (polygon), rim }
function chestClock(R, cls) { const tp = polysOf(R, cls, 'torso'), wd = pg => { const xs = pg.map(q => q[0]); return Math.max(...xs) - Math.min(...xs); };
  const rnd = tp.filter(pg => { const xs = pg.map(q => q[0]), ys = pg.map(q => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); return pg.length >= 20 && w > 20 && w < 140 && Math.abs(w - h) < 0.2 * w; });
  const rim = rnd.reduce((a, b) => (wd(b) > wd(a) ? b : a)), face = rnd.reduce((a, b) => (wd(b) < wd(a) ? b : a));
  return { cc: cen(rim), cr: wd(face) / 2, face, rim }; }
// the dial redrawn on that face: hour marks, the hands at the angles given (degrees, 0 = twelve, clockwise as seen on
// the card); ghost: earlier positions of a hand being dragged ([angle, opacity] for the hour hand)
function clockDial(C, K2, hourA, minA, { ghosts = [] } = {}) { const { cc, cr, face } = K2; let tk = '';
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, L = k % 3 === 0 ? 0.22 : 0.12; tk += `M${f(cc[0] + Math.cos(a) * cr * 0.92)},${f(cc[1] + Math.sin(a) * cr * 0.92)}L${f(cc[0] + Math.cos(a) * cr * (0.92 - L))},${f(cc[1] + Math.sin(a) * cr * (0.92 - L))}`; }
  C.raw(`<path d="${D(face, true)}" fill="#e6dcc0" stroke="#2a1a10" stroke-width="1.6"/><path d="${tk}" stroke="#2a1a10" stroke-width="1.8" stroke-linecap="round"/>`);
  const hand = (deg, L, w, op = 1, col = '#1a120c') => { const a = (deg - 90) * Math.PI / 180, t = [cc[0] + Math.cos(a) * cr * L, cc[1] + Math.sin(a) * cr * L], n = [-Math.sin(a), Math.cos(a)];
    C.raw(`<path d="M${f(cc[0] + n[0] * w)},${f(cc[1] + n[1] * w)}L${f(t[0])},${f(t[1])}L${f(cc[0] - n[0] * w)},${f(cc[1] - n[1] * w)}L${f(cc[0] - Math.cos(a) * cr * 0.14)},${f(cc[1] - Math.sin(a) * cr * 0.14)}Z" fill="${col}" opacity="${op}"/>`); return t; };
  for (const [g, op] of ghosts) hand(g, 0.62, 3, op, '#5a4a3a');
  const mt = hand(minA, 0.86, 2.2), ht = hand(hourA, 0.6, 3.4);
  C.raw(`<circle cx="${f(cc[0])}" cy="${f(cc[1])}" r="2.8" fill="#b08a4a" stroke="#1a120c" stroke-width="1"/>`);
  return { hourTip: ht, minTip: mt }; }

// a blow landing at p, driven along d (unit-ish): a small pale flash at the contact, a fan of short tapered dry-brush
// strokes thrown out ahead of the blow (spread +-sp degrees round d, R long), and a few flecks of the struck cloak.
// Small and aimed: it never covers the struck foe's eyes (use instead of the stock burst, which hid foes)
function knock(C, p, d, R = 70, { sp = 55, col = '#efe4cc', fleck = '#2a201a' } = {}) { const r = C.r, a0 = Math.atan2(d[1], d[0]);
  C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.32)}" fill="#fff4d8" opacity="0.55" filter="url(#soft)"/>`);
  for (let i = 0; i < 6; i++) { const a = a0 + (i / 5 - 0.5) * 2 * sp * Math.PI / 180 + (r() - 0.5) * 0.15, L = R * (0.6 + 0.4 * r()), s0 = [p[0] + Math.cos(a) * R * 0.22, p[1] + Math.sin(a) * R * 0.22], s1 = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L];
    P.dry(C, [s0, lerp(s0, s1, 0.5), s1], 3.4, col, { dry: 0.4, body: true, op: 0.85, bristles: 2, profile: t => 1 - 0.85 * t }); }
  for (let i = 0; i < 5; i++) { const a = a0 + (r() - 0.5) * 2 * sp * Math.PI / 180, q = [p[0] + Math.cos(a) * R * (0.5 + 0.6 * r()), p[1] + Math.sin(a) * R * (0.5 + 0.6 * r())]; C.raw(`<path d="${D(CK.blob(r, q, 2 + r() * 2.6, 6, 0.5, 0.8), true)}" fill="${fleck}" stroke="#0c0806" stroke-width="0.8"/>`); } }

module.exports = { knock, chestClock, clockDial, oilLamp, openBook, ashSpill, brazierDish, ashGroove, furnace, crucible, tongs, rimTongs, sift, hourCandle, reach2, TRX, kneel, ashCap, hotBlade, splinters, woodChip, even, restPolys, polysOf, ashFall, ashGround, lumpRun, timber, fig, reach, topOf, ashOn, ashHeap, pinPart, at, fire, lerp, deg, norm, cen, D, f4, ASH, ASH_D, ASH_L, EMBER, EMBER_HOT, CHAR };
