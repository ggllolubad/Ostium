'use strict';
// Helpers for the Oracle batch (or). Nothing here draws a body part: hands and arms are the rig's.
//   hero(C, pose, o)       the oracle rig (or a path rig via o.cls) posed and probed; o.mirror turns her to face left.
//                          R.fist(s), R.fa(s), R.put() (drawn lit), R.over(bones) (those bones again, on top)
//   reach(C, base, s, target, o)   search an arm's two angles so the fist lands on a card point (cached)
//   pin / inImg / at / hold        a cut-out placed by its own pixels, with exact scale
//   traced / tracedAt             this batch's traces (trace/or__<id>.json) as image or card points
const K = require('./r2kit'), P = require('./r2parts'), S = require('./surf'), CK = require('../card_kit'), { hy, f, poly, smooth, INK } = K;
const { rigFig } = require('./rig'), Kit = require('./kit');
const fs = require('fs');
const CM = '/home/claude/cardart_cm';
const OBJ = '/home/claude/ostium/build/emblem2/_objcut/';
const META = require(OBJ + 'meta.json');
const g = v => (Math.round(v * 10000) / 10000).toString();
const T = (ip, cp, a, s, flip) => `translate(${g(cp[0])},${g(cp[1])}) rotate(${g(a)}) scale(${g(flip ? -s : s)},${g(s)}) translate(${g(-ip[0])},${g(-ip[1])})`;
const cen = pts => [pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length];
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const D = (pp, close) => 'M' + pp.map(q => g(q[0]) + ',' + g(q[1])).join('L') + (close ? 'Z' : '');

// ---- cut-outs
// a cut-out whose library copy has a blot punched through it is pinned from its patched copy (trace/t_or_fix.py)
const FIX = CM + '/trace/or_fix/';
function def(C, id) { C._pins = C._pins || {}; if (!C._pins[id]) { C._pins[id] = 1; const b = fs.readFileSync(fs.existsSync(FIX + id + '.png') ? FIX + id + '.png' : OBJ + id + '.png'), w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  C.def(`<image id="pin_${id}" href="data:image/png;base64,${b.toString('base64')}" x="0" y="0" width="${w}" height="${h}"/>`); } return 'pin_' + id; }
// a library cut-out with image point ip on card point cp, turned a degrees, scaled s. clip: a polygon in image pixels
// (a traced region) to show only that part; the halo is drawn round the clipped shape
function pin(C, id, ip, cp, a = 0, s = 1, { flip = false, filter = 'url(#fig)', op = 1, lit = true, clip } = {}) { const ref = def(C, id); let cid;
  if (clip) { cid = 'pc' + C.id_(); const many = Array.isArray(clip[0][0]); C.def(`<clipPath id="${cid}"><path d="${many ? clip.map(q => D(q, true)).join(' ') : D(clip, true)}"${many ? ' clip-rule="evenodd"' : ''}/></clipPath>`); }   // clip: one polygon, or a list (outlines and their holes, even-odd)
  const draw = () => C.raw(`<g${op < 1 ? ` opacity="${op}"` : ''}${filter ? ` filter="${filter}"` : ''}><g transform="${T(ip, cp, a, s, flip)}">${cid ? `<g clip-path="url(#${cid})">` : ''}<use href="#${ref}"/>${cid ? '</g>' : ''}</g></g>`);
  if (lit) K.lit(C, draw); else draw();
  return { id, ip, cp, a, s, flip, at: q => P.pinAt(ip, cp, a, s, q, flip) }; }
function inImg(C, H, fn) { C.raw(`<g transform="${T(H.ip, H.cp, H.a, H.s, H.flip)}">`); fn(C); C.raw('</g>'); }
// the placement only (no drawing): for measuring before anything is drawn
const place = (id, ip, cp, a = 0, s = 1, flip = false) => ({ id, ip, cp, a, s, flip, at: q => P.pinAt(ip, cp, a, s, q, flip) });
// a placement that puts image point gI on card point grip and image point eI along angle ang (degrees), L px away
function along(id, gI, eI, grip, angle, L, flip = false) { const v = [(eI[0] - gI[0]) * (flip ? -1 : 1), eI[1] - gI[1]], li = Math.hypot(v[0], v[1]); return place(id, gI, grip, angle - Math.atan2(v[1], v[0]) * 180 / Math.PI, L / li, flip); }
const drawPin = (C, H, o = {}) => pin(C, H.id, H.ip, H.cp, H.a, H.s, Object.assign({ flip: H.flip }, o));
// this batch's traces
const feats = id => require(`${CM}/trace/or__${id}.json`);
const traced = (id, name) => { const F = feats(id), r = (F.regions || {})[name] || (F.lines || {})[name] || (F.points || {})[name]; if (!r) throw new Error(`no traced feature ${name} in trace/or__${id}.json`); return r; };
const tracedAt = (id, name, H) => traced(id, name).map(q => H.at(q));
const ptAt = (id, name, H) => H.at(traced(id, name));

// ---- the Oracle
function hero(C, pose, o = {}) { const cls = o.cls || 'oracle', rot = o.rot ?? C.tilt ?? 0, opt = { at: o.at, scale: o.scale || 1, rot, hide: o.hide || [], mirror: !!o.mirror };
  const R = rigFig(new Kit.Card('x', { back: false }), cls, pose, opt);
  R.fist = s => cen(R.pts('hand_' + s)); R.fa = s => ang(R.J('forearm_' + s), R.J('hand_' + s));
  // the axis a rod held in the fist runs along (the rig's grip lies square to the forearm), as a unit vector pointing to
  // the thumb side (up when the forearm is level and she faces right)
  R.gripAxis = s => { const a = R.J('forearm_' + s), b = R.J('hand_' + s), u = norm([b[0] - a[0], b[1] - a[1]]); return opt.mirror ? [-u[1], u[0]] : [u[1], -u[0]]; };
  R.put = () => K.lit(C, () => { if (opt.mirror) rigFig(C, cls, pose, Object.assign({ filter: 'url(#fig)' }, opt)); else hy.hero(C, cls, pose, { at: opt.at, scale: opt.scale, rot, hide: opt.hide, hand: o.hand }); });
  R.over = (bones, halo = false) => K.lit(C, () => rigFig(C, cls, pose, Object.assign({ only: bones }, halo ? { filter: 'url(#fig)' } : {}, opt)));
  R.opt = opt; R.pose = pose; return R; }
// search arm angles (upperarm, forearm) of side s so that the fist lands as near as can be to target. Coarse, then fine.
// The elbow only flexes forward and the search stays inside ua / fa. Cached in out/or/reach_cache.json.
const RC_FILE = CM + '/out/or/reach_cache.json'; let RC = null;
function reach(C, base, s, target, o = {}, { ua, fa, score } = {}) {
  if (!RC) { try { RC = JSON.parse(fs.readFileSync(RC_FILE, 'utf8')); } catch (e) { RC = {}; } }
  ua = ua || (s === 'n' ? [-150, 60] : [-150, 30]); fa = fa || (s === 'n' ? [-40, 88] : [-140, 6]);
  const key = JSON.stringify([C.cardId || C.id, C.tilt, base, s, target.map(v => Math.round(v * 10) / 10), o, ua, fa, score ? score.toString() : 0]);
  if (RC[key]) return RC[key];
  let best = null; const tryIt = (u, a) => { if (u < ua[0] || u > ua[1] || a < fa[0] || a > fa[1]) return; const pose = Object.assign({}, base, { ['upperarm_' + s]: u, ['forearm_' + s]: a }), R = hero(C, pose, o), q = R.fist(s);
    let d = Math.hypot(q[0] - target[0], q[1] - target[1]); if (score) d += score(R, pose); if (!best || d < best.d) best = { d, pose, q, u, a }; };
  for (let u = ua[0]; u <= ua[1]; u += 10) for (let a = fa[0]; a <= fa[1]; a += 10) tryIt(u, a);
  const c = best; for (let u = c.u - 8; u <= c.u + 8; u += 2) for (let a = c.a - 8; a <= c.a + 8; a += 2) tryIt(u, a);
  RC[key] = { d: best.d, pose: best.pose, q: best.q }; try { fs.mkdirSync(CM + '/out/or', { recursive: true }); fs.writeFileSync(RC_FILE, JSON.stringify(RC)); } catch (e) {}
  return RC[key]; }

module.exports = { g, T, D, cen, ang, norm, lerp, def, pin, inImg, place, along, drawPin, feats, traced, tracedAt, ptAt, hero, reach, META };

// ---- a wake: the streak a fast thing leaves along the path it has just run (pts: from the thing backward along its
// real track, card points). A soft tapering band of its own colour, bright hair lines that follow the track, and
// fading after-images of the thing itself (ghost: fn(C, p, k) draws one at p with strength k)
function wake(C, pts, w0, col, { lite = '#fff4d8', lines = 4, op = 0.55, ghosts = [], ghost } = {}) { const Pp = CK.catmull(pts, 4), N = CK.normals(Pp), n = Pp.length; let s = '';
  for (let i = 0; i < n - 1; i++) { const t0 = i / (n - 1), t1 = (i + 1) / (n - 1), wa = w0 * Math.pow(1 - t0, 0.8) / 2, wb = w0 * Math.pow(1 - t1, 0.8) / 2, a = Pp[i], b = Pp[i + 1], na = N[i], nb = N[i + 1];
    s += `<path d="${D([[a[0] + na[0] * wa, a[1] + na[1] * wa], [b[0] + nb[0] * wb, b[1] + nb[1] * wb], [b[0] - nb[0] * wb, b[1] - nb[1] * wb], [a[0] - na[0] * wa, a[1] - na[1] * wa]], true)}" fill="${col}" stroke="${col}" stroke-width="1" opacity="${g(op * Math.pow(1 - t0, 1.3))}"/>`; }
  C.raw(`<g filter="url(#soft)" opacity="0.9">${s}</g><g opacity="0.75">${s}</g>`);
  // hair lines along the track: each one unbroken, strongest near the thing and dying away behind it
  for (let k = 0; k < lines; k++) { const off = (k / (lines - 1 || 1) - 0.5) * 0.74, len = 0.55 + 0.4 * C.r(), st = 0.01 + 0.08 * C.r(), i0 = Math.round(st * n), i1 = Math.round((st + len) * (n - 1)), parts = 7, sw = 1.1 + C.r() * 1.3;
    for (let c = 0; c < parts; c++) { const a = i0 + Math.floor((i1 - i0) * c / parts), b = Math.min(n - 1, i0 + Math.floor((i1 - i0) * (c + 1) / parts) + 1), q = [];
      for (let i = a; i <= b; i++) { const t = i / (n - 1), w = w0 * Math.pow(1 - t, 0.8); q.push([Pp[i][0] + N[i][0] * w * off, Pp[i][1] + N[i][1] * w * off]); }
      if (q.length > 1) C.raw(`<path d="${D(q)}" fill="none" stroke="${lite}" stroke-width="${g(sw * (1 - 0.5 * c / parts))}" stroke-linecap="round" opacity="${g(0.85 * Math.pow(1 - c / parts, 1.4))}"/>`); } }
  if (ghost) ghosts.forEach((t, j) => { const i = Math.round(t * (n - 1)); ghost(C, Pp[i], 1 - (j + 1) / (ghosts.length + 1), Math.atan2(-N[i][0], N[i][1]) * 180 / Math.PI); });
}
module.exports.wake = wake;

// ---- copied from parts_du.js (the measured-foe helpers): everything laid on a foe is placed from its own drawn outline
function foePoly(F, n = 8) { const pts = F.outline, m = pts.length, t = 0.75, out = [], Pn = i => pts[(i + m) % m];
  for (let i = 0; i < m; i++) { const p0 = Pn(i - 1), p1 = Pn(i), p2 = Pn(i + 1), p3 = Pn(i + 2), c1 = [p1[0] + (p2[0] - p0[0]) / 6 * t, p1[1] + (p2[1] - p0[1]) / 6 * t], c2 = [p2[0] - (p3[0] - p1[0]) / 6 * t, p2[1] - (p3[1] - p1[1]) / 6 * t];
    for (let k = 0; k < n; k++) { const u = k / n, v = 1 - u; out.push([v * v * v * p1[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p2[0], v * v * v * p1[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p2[1]]); } }
  return out; }
function spanAt(pg, y) { const xs = []; for (let i = 0; i < pg.length; i++) { const a = pg[i], b = pg[(i + 1) % pg.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return xs.length ? [Math.min(...xs), Math.max(...xs)] : null; }
function onFoe(F, y, t = 0.5) { const sp = spanAt(F._poly || (F._poly = foePoly(F)), y); if (!sp) return null; const [a, b] = F.facing < 0 ? sp : [sp[1], sp[0]]; return [a + (b - a) * t, y]; }
function foeArm(F) { const e = F.elbow, w = F.hand, L = Math.hypot(w[0] - e[0], w[1] - e[1]), u = [(w[0] - e[0]) / L, (w[1] - e[1]) / L]; let n = [-u[1], u[0]]; if (n[1] > 0) n = [-n[0], -n[1]];
  const r = t => (24 + (18 - 24) * t) * F.s, c = t => [e[0] + u[0] * L * t, e[1] + u[1] * L * t];
  return { e, w, u, n, L, r, c, top: (t, k = 1) => { const q = c(t); return [q[0] + n[0] * r(t) * k, q[1] + n[1] * r(t) * k]; }, bot: (t, k = 1) => { const q = c(t); return [q[0] - n[0] * r(t) * k, q[1] - n[1] * r(t) * k]; } }; }
function inside(p, pg) { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const a = pg[i], b = pg[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function gash(C, pts, w = 10, { well = true } = {}) { const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = [], A2 = [], B2 = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), j = 0.8 + 0.4 * C.r(), ww = (w * Math.sin(Math.PI * t) + 1.5) * j; A.push([q[0] + N[i][0] * (ww / 2 + 2.5), q[1] + N[i][1] * (ww / 2 + 2.5)]); B.push([q[0] - N[i][0] * (ww / 2 + 2.5), q[1] - N[i][1] * (ww / 2 + 2.5)]); A2.push([q[0] + N[i][0] * ww * 0.35, q[1] + N[i][1] * ww * 0.35]); B2.push([q[0] - N[i][0] * ww * 0.35, q[1] - N[i][1] * ww * 0.35]); });
  C.raw(`<path d="${CK.pathD([...A, ...B.slice().reverse()], true)}" fill="#d8a890" stroke="#1a0302" stroke-width="1.6"/><path d="${CK.pathD([...A2, ...B2.slice().reverse()], true)}" fill="#3a0604"/><path d="M${A.slice(1, -1).map(q => `${f(q[0])},${f(q[1])}`).join('L')}" fill="none" stroke="#f8e4d4" stroke-width="1.6" opacity="0.9"/>`);
  if (well) { const lo = Pp.reduce((m, q) => q[1] > m[1] ? q : m, Pp[0]); P.blood(C, [lo[0], lo[1] + 2], Math.max(4, w * 0.45), { runs: 1, run: w * 3, fleck: 0 }); }
  return Pp; }
function foeEdgeAt(C, pose, x, y, { h = 480, feet = 612, o = {} } = {}) { const hy = require('./hy');
  const m = hy.foe(C, pose, Object.assign({}, o, { at: [0, feet], h, measure: true })), sp = spanAt(foePoly(m), y); return hy.foe(C, pose, Object.assign({}, o, { h, at: [x - sp[0], feet] })); }
function bloodRun(C, pts, w0 = 7, w1 = 4, { bead = true, fill = '#6a0a06', edge = '#240302', lite = '#e0604a', glint = '#f4d8d0' } = {}) {
  const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (0.85 + 0.3 * Math.sin(t * 11)); A.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); });
  C.raw(`<path d="${CK.pathD([...A, ...B.reverse()], true)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/><path d="M${Pp.map(q => `${f(q[0] - 1)},${f(q[1] - 1)}`).join('L')}" fill="none" stroke="${lite}" stroke-width="${f(w1 * 0.5)}" opacity="0.8"/>`);
  const e = Pp[Pp.length - 1], r = w1 * 1.1;
  if (bead) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1] + r * 0.6)}" r="${f(r)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/><circle cx="${f(e[0] - r * 0.35)}" cy="${f(e[1] + r * 0.3)}" r="${f(r * 0.35)}" fill="${glint}" opacity="0.8"/>`);
  return Pp;
}
function crossX(pg, x) { const ys = []; for (let i = 0; i < pg.length; i++) { const a = pg[i], b = pg[(i + 1) % pg.length]; if ((a[0] > x) !== (b[0] > x)) ys.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return ys.sort((p, q) => p - q); }
function foeTo(C, pose, pick, target, { feet = 612, o = {} } = {}) { const hy = require('./hy');
  const m = hy.foe(C, pose, Object.assign({}, o, { at: [0, 0], h: 500, measure: true })), q = pick(m), h = Math.round((target[1] - feet) * 500 / q[1]);
  return hy.foe(C, pose, Object.assign({}, o, { h, at: [target[0] - q[0] * h / 500, feet] })); }
Object.assign(module.exports, { foePoly, spanAt, onFoe, foeArm, inside, gash, foeEdgeAt, bloodRun, crossX, foeTo });

// ---- a casting cloth lying on a table top: quad = its four corners on the card (far-left, far-right, near-right,
// near-left), already in the table's perspective. Wool with a nap: edges that wander a little, creases where it was
// folded (running with the quad's own grid), a worn lighter selvedge, a fringe at both short ends, its shadow on the
// stone under the near edge
function cloth(C, quad, { col = '#5c1f22', dark = '#2e0c10', lite = '#8f4a44', fringe = '#c9b48a' } = {}) { const r = C.r, [fl, fr, nr, nl] = quad;
  const Q = (u, v) => { const a = lerp(fl, fr, u), b = lerp(nl, nr, u); return lerp(a, b, v); };
  const edge = (p0, p1, n = 10, amp = 3) => Array.from({ length: n + 1 }, (_, i) => { const p = lerp(p0, p1, i / n), k = i === 0 || i === n ? 0 : 1; return [p[0] + (r() - 0.5) * amp * k, p[1] + (r() - 0.5) * amp * k]; });
  const out = [...edge(fl, fr), ...edge(fr, nr, 6), ...edge(nr, nl), ...edge(nl, fl, 6)], d = D(out, true), cid = 'cl' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${D([[nl[0] - 4, nl[1] + 5], [nr[0] + 6, nr[1] + 6], [fr[0] + 8, fr[1] + 4], [nr[0] + 2, nr[1] + 12], [nl[0] - 2, nl[1] + 12]], true)}" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  // the fringe: short threads off both short ends, each a little different
  let fs2 = ''; for (const [a, b, sg] of [[fl, nl, -1], [fr, nr, 1]]) for (let i = 0; i <= 22; i++) { const p = lerp(a, b, i / 22), L = 9 + r() * 7; fs2 += `M${g(p[0])},${g(p[1])}l${g(sg * L)},${g((r() - 0.3) * 5)}`; }
  C.raw(`<path d="${fs2}" fill="none" stroke="#140a06" stroke-width="3.2" stroke-linecap="round"/><path d="${fs2}" fill="none" stroke="${fringe}" stroke-width="1.5" stroke-linecap="round"/>`);
  let s = `<path d="${d}" fill="${col}"/>`;
  // light falls from the upper left: the far-left of the cloth is lit, the near-right lies in shade
  s += `<path d="${D([Q(0, 0), Q(0.55, 0), Q(0.3, 0.5), Q(0, 0.7)], true)}" fill="${lite}" opacity="0.28" filter="url(#soft)"/><path d="${D([Q(1, 0.2), Q(1, 1), Q(0.3, 1), Q(0.7, 0.6)], true)}" fill="${dark}" opacity="0.5" filter="url(#soft)"/>`;
  // creases: two along its length, two across, each a dark valley with a lit ridge beside it
  for (const [a, b] of [[Q(0, 0.34), Q(1, 0.36)], [Q(0, 0.68), Q(1, 0.66)], [Q(0.33, 0), Q(0.32, 1)], [Q(0.67, 0), Q(0.68, 1)]]) { const m = [lerp(a, b, 0.3), lerp(a, b, 0.7)].map(p => [p[0] + (r() - 0.5) * 4, p[1] + (r() - 0.5) * 3]), pd = D([a, ...m, b]);
    s += `<path d="${pd}" fill="none" stroke="${dark}" stroke-width="2.6" opacity="0.7"/><path d="${pd}" fill="none" stroke="${lite}" stroke-width="1.4" opacity="0.55" transform="translate(0,-2.6)"/>`; }
  // the selvedge: a paler worn line just inside both long edges
  for (const v of [0.045, 0.955]) s += `<path d="${D([Q(0.01, v), Q(0.5, v), Q(0.99, v)])}" fill="none" stroke="${lite}" stroke-width="2" opacity="0.75" stroke-dasharray="46 5 22 4"/>`;
  C.raw(`<g clip-path="url(#${cid})">${s}</g><path d="${d}" fill="none" stroke="#140a06" stroke-width="2.6" stroke-linejoin="round"/>`);
  return { Q, out }; }
// a knucklebone (a sheep's ankle bone) at p, turned a degrees, k its scale (about 26 px long at k = 1): a blocky little
// bone with a knuckle at each end, a hollow down its middle, lit above and shaded below
function knuckle(C, p, a = 0, k = 1, { fall = 0 } = {}) { const r = C.r;
  if (fall) for (const dx of [-5, 5]) C.raw(`<path d="M${g(p[0] + dx * k)},${g(p[1] - 16 * k)}l${g((r() - 0.5) * 2)},${g(-fall * (0.6 + 0.6 * r()))}" stroke="#f0e6d0" stroke-width="1.4" stroke-linecap="round" opacity="0.4"/>`);
  P.at(C, p, a, k, C2 => { const body = 'M-13,-6C-11,-10 -5,-10 -3,-7C0,-5.5 3,-5.5 5,-7.5C8,-10.5 13,-9 13.5,-4C14,0 14,3 12.5,6.5C10,10 5,9.5 3,7C0,5.5 -2,5.5 -4,7.5C-7,10.5 -12.5,9.5 -13.5,5C-14.2,1 -14.2,-3 -13,-6Z', cid = 'kb' + C.id_();
    C2.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
    C2.raw(`<path d="${body}" fill="#e2d6b6" stroke="#1a0f08" stroke-width="2.2" stroke-linejoin="round"/><g clip-path="url(#${cid})"><path d="M-16,2C-6,6 6,5 16,1L16,14L-16,14Z" fill="#8f7d5a" opacity="0.75"/><path d="M-11,-7.5C-8,-9 -5,-8.5 -3.5,-6.5M5,-6.5C8,-9 11,-8 12,-5.5" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/><path d="M-6,-1.5C-2,0.5 2,0.5 6,-1.5" fill="none" stroke="#6a583a" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="0" cy="1.2" rx="3.2" ry="1.6" fill="#4a3a26" opacity="0.7"/></g>`); }); }
Object.assign(module.exports, { cloth, knuckle });

// ---- a thread or thin cord along pts: spun wool with a faint twist, a shaded side and a lit side (S.rope's make, for
// something a few px thick). taut: drawn straight through its points
function thread(C, pts, w = 4, { col = '#a3221c', dark = '#4e0a0a', lite = '#ea8a78' } = {}) { const Pp = pts.length > 2 ? CK.catmull(pts, 10) : pts, N = CK.normals(Pp), d = D(Pp);
  C.raw(`<path d="${d}" fill="none" stroke="#1a0606" stroke-width="${g(w + 2.6)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${g(w)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D(Pp.map((q, i) => [q[0] + N[i][0] * w * 0.26, q[1] + N[i][1] * w * 0.26]))}" fill="none" stroke="${dark}" stroke-width="${g(w * 0.36)}" opacity="0.7"/><path d="${D(Pp.map((q, i) => [q[0] - N[i][0] * w * 0.24, q[1] - N[i][1] * w * 0.24]))}" fill="none" stroke="${lite}" stroke-width="${g(Math.max(1, w * 0.22))}" opacity="0.85" stroke-dasharray="${g(w * 2.2)} ${g(w * 0.9)}"/>`);
  return Pp; }
module.exports.thread = thread;

// ---- a bronze writing stylus: its point at tip, its body running back along unit vector back for L px; a round
// shank swelling a little at the grip, the far end beaten flat into a spatula (the eraser); lit along its upper side
function stylus(C, tip, back, L = 150, { w = 5.5, col = '#b08a4e', dark = '#5a3e1c', lite = '#f0dca4', point = 0 } = {}) { P.at(C, tip, Math.atan2(back[1], back[0]) * 180 / Math.PI, 1, C2 => {
  if (point) { const pid = 'sp' + C.id_(); C2.def(`<clipPath id="${pid}"><rect x="-6" y="-30" width="${g(point + 6)}" height="60"/></clipPath>`); C2.raw(`<g clip-path="url(#${pid})">`); }
  const body = `M0,0L${g(L * 0.16)},${g(-w * 0.55)}L${g(L * 0.5)},${g(-w * 0.8)}L${g(L * 0.8)},${g(-w * 0.62)}L${g(L * 0.86)},${g(-w * 1.5)}L${g(L)},${g(-w * 1.7)}L${g(L)},${g(w * 1.7)}L${g(L * 0.86)},${g(w * 1.5)}L${g(L * 0.8)},${g(w * 0.62)}L${g(L * 0.5)},${g(w * 0.8)}L${g(L * 0.16)},${g(w * 0.55)}Z`, cid = 'st' + C.id_();
  C2.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  C2.raw(`<path d="${body}" fill="${col}" stroke="#140a06" stroke-width="2.4" stroke-linejoin="round"/><g clip-path="url(#${cid})"><path d="M0,${g(w * 0.2)}L${g(L)},${g(w * 0.3)}L${g(L)},${g(w * 2)}L0,${g(w * 2)}Z" fill="${dark}" opacity="0.6"/><path d="M${g(L * 0.1)},${g(-w * 0.28)}L${g(L * 0.78)},${g(-w * 0.42)}M${g(L * 0.88)},${g(-w * 1.0)}L${g(L * 0.98)},${g(-w * 1.1)}" fill="none" stroke="${lite}" stroke-width="1.8" stroke-linecap="round"/></g>`);
  for (const x of [0.6, 0.64, 0.68]) C2.raw(`<path d="M${g(L * x)},${g(-w * 0.78)}L${g(L * x)},${g(w * 0.78)}" stroke="${dark}" stroke-width="1.4" opacity="0.8"/>`);
  if (point) C2.raw('</g>'); }); }
// a wood shaving at p: a thin ribbon of pale wood peeled up off a cut, springing away along a degrees and curling over
// at its free end (never a closed loop); its face lit, its underside darker where it turns over. k = size
function shaving(C, p, a = -60, k = 1, curl = 1, { face = '#e9d6aa', under = '#8f6f42', lite = '#fff8e2' } = {}) { P.at(C, p, a, k, C2 => { const mid = [], n = 22; for (let i = 0; i <= n; i++) { const t = i / n, th = t * t * 3.6 * curl; mid.push([t * 30 * (1 - 0.35 * t) + Math.sin(th) * 7 * t, -Math.pow(t, 0.8) * 22 + (1 - Math.cos(th)) * 6 * t]); }
  const N = CK.normals(mid), wd = t => 0.6 + 3.6 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)), A = mid.map((q, i) => [q[0] + N[i][0] * wd(i / n), q[1] + N[i][1] * wd(i / n)]), B = mid.map((q, i) => [q[0] - N[i][0] * wd(i / n), q[1] - N[i][1] * wd(i / n)]), d = D([...A, ...B.slice().reverse()], true);
  C2.raw(`<path d="${d}" fill="${face}" stroke="#140a06" stroke-width="1.8" stroke-linejoin="round"/><path d="${D([...mid.slice(13), ...B.slice(13).reverse()], true)}" fill="${under}" opacity="0.8"/><path d="${D(A.slice(2, 13).map((q, i) => [q[0] - N[i + 2][0] * 1.2, q[1] - N[i + 2][1] * 1.2]))}" fill="none" stroke="${lite}" stroke-width="1.2" stroke-linecap="round"/>`); }); }
Object.assign(module.exports, { stylus, shaving });

// ---- a cord wound round a foe's forearm (A = foeArm(F)): `turns` of it cross the arm from one drawn edge to the
// other on a slant, each bowed toward the wrist so it reads as going round the limb, its ends tucked just past the
// edges. Returns each turn's two ends { a (hero side), b (far side), t }
function windFoe(C, A, { turns = 3, t0 = 0.25, t1 = 0.8, w = 5, col } = {}) { const out = [];
  for (let i = 0; i < turns; i++) { const t = t0 + (t1 - t0) * i / (turns - 1), a = A.bot(t - 0.05, 1.12), b = A.top(t + 0.05, 1.12), m = A.c(t + 0.07);
    thread(C, [a, [(a[0] + m[0]) / 2 + A.u[0] * 2, (a[1] + m[1]) / 2 + A.u[1] * 2], m, [(b[0] + m[0]) / 2 + A.u[0] * 2, (b[1] + m[1]) / 2 + A.u[1] * 2], b], w, col); out.push({ a, b, t }); }
  return out; }
module.exports.windFoe = windFoe;

// ---- a cord wound round a foe's forearm as ONE helix (A = foeArm(F)): the front of each turn crosses the arm from its
// lower drawn edge to its upper one, slanting toward the elbow, and tucks just past both edges (the back of each turn
// is hidden by the arm). The cord arrives (inn: points leading to the first turn, card points) at the lower edge of
// the turn nearest the wrist and leaves from the upper edge of the turn nearest the elbow (out: points after it), so
// arrival, turns and the free end are drawn as one rope where they join. Returns { strokes, entry, exit }.
function coilFoe(C, A, { turns = 3, t0 = 0.3, t1 = 0.8, w = 7, inn = [], out = [], col } = {}) { const p = turns > 1 ? (t1 - t0) / (turns - 1) : 0.2, k = 1.1, strokes = [];
  for (let i = 0; i < turns; i++) { const t = t1 - p * i, a = A.bot(t, k), b = A.top(t - p * 0.45, k), m = A.c(t - p * 0.2), mm = [m[0] + A.u[0] * w * 0.35, m[1] + A.u[1] * w * 0.35];
    strokes.push([a, [(a[0] + mm[0]) / 2, (a[1] + mm[1]) / 2], mm, [(b[0] + mm[0]) / 2, (b[1] + mm[1]) / 2], b]); }
  // the middle turns alone; the first joins the arriving cord and the last joins the free end
  for (let i = 1; i < turns - 1; i++) S.rope(C, strokes[i], w, col);
  if (turns > 1) S.rope(C, strokes[turns - 1].concat(out), w, col);
  S.rope(C, inn.concat(strokes[0]), w, col);
  return { strokes, entry: strokes[0][0], exit: strokes[turns - 1][4] }; }
module.exports.coilFoe = coilFoe;

// ---- an iron stake driven into the floor: its foot at p (on the floor line), leaning a degrees from upright, a
// forged ring through the eye at its top. Dark iron with a lit edge and hammer-flattened head, a little earth heaved up
// round its foot, its shadow on the floor. Returns the ring's centre (where a cord is tied)
function stake(C, p, a = 0, L = 96) { const r = a * Math.PI / 180, u = [Math.sin(r), -Math.cos(r)], n = [-u[1], u[0]], at = t => [p[0] + u[0] * L * t, p[1] + u[1] * L * t];
  C.raw(`<ellipse cx="${g(p[0] + 18)}" cy="${g(p[1] + 3)}" rx="44" ry="7" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  const w0 = 4, w1 = 9, sh = [[...at(0)].map((v, i) => v), at(1)], body = [[p[0] + n[0] * w0, p[1] + n[1] * w0], [at(0.92)[0] + n[0] * w1, at(0.92)[1] + n[1] * w1], [at(1)[0] + n[0] * (w1 + 2), at(1)[1] + n[1] * (w1 + 2)], [at(1)[0] - n[0] * (w1 + 2), at(1)[1] - n[1] * (w1 + 2)], [at(0.92)[0] - n[0] * w1, at(0.92)[1] - n[1] * w1], [p[0] - n[0] * w0, p[1] - n[1] * w0]];
  // the ring behind/through the eye: a heavy forged loop standing up off the head
  const rc = at(1.18), rr = 15;
  C.raw(`<ellipse cx="${g(rc[0])}" cy="${g(rc[1])}" rx="${rr}" ry="${rr * 0.86}" fill="none" stroke="#120c0a" stroke-width="10" transform="rotate(${g(a)} ${g(rc[0])} ${g(rc[1])})"/><ellipse cx="${g(rc[0])}" cy="${g(rc[1])}" rx="${rr}" ry="${rr * 0.86}" fill="none" stroke="#4a4644" stroke-width="5.5" transform="rotate(${g(a)} ${g(rc[0])} ${g(rc[1])})"/><path d="M${g(rc[0] - rr * 0.8)},${g(rc[1] - 4)}A${rr},${rr * 0.86} 0 0 1 ${g(rc[0] + 2)},${g(rc[1] - rr * 0.84)}" fill="none" stroke="#a8a29a" stroke-width="1.8" stroke-linecap="round"/>`);
  const cid = 'sk' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  C.raw(`<path d="${D(body, true)}" fill="#3e3a38" stroke="#120c0a" stroke-width="2.6" stroke-linejoin="round"/><g clip-path="url(#${cid})"><path d="${D([at(0), at(1.1), [at(1.1)[0] + n[0] * 20, at(1.1)[1] + n[1] * 20], [p[0] + n[0] * 20, p[1] + n[1] * 20]], true)}" fill="#1a1614" opacity="0.6"/><path d="${D([[p[0] - n[0] * 2, p[1] - n[1] * 2], [at(0.9)[0] - n[0] * 6, at(0.9)[1] - n[1] * 6]])}" stroke="#9a948c" stroke-width="2" fill="none"/><path d="${D([[at(1)[0] - n[0] * 11, at(1)[1] - n[1] * 11], [at(1)[0] + n[0] * 11, at(1)[1] + n[1] * 11]])}" stroke="#7a746c" stroke-width="3" fill="none"/></g>`);
  // earth heaved up round its foot: a few clods, lit on top
  for (const [dx, k] of [[-14, 1], [-5, 0.7], [9, 0.9], [17, 0.6]]) { const q = [p[0] + dx, p[1] - 2 + (1 - k) * 2]; C.raw(`<path d="${D(CK.blob(C.r, q, 5.5 * k + 2, 6, 0.5, 0.8), true)}" fill="#2e2620" stroke="#120c0a" stroke-width="1.4"/><path d="M${g(q[0] - 3 * k)},${g(q[1] - 3 * k)}l${g(5 * k)},-1" stroke="#6a5c4c" stroke-width="1.4"/>`); }
  return [rc[0] - u[0] * rr * 0.8, rc[1] - u[1] * rr * 0.8]; }
module.exports.stake = stake;

// ---- a flagstone floor seen from a little above: from its far edge yFar to the bottom of the card, laid in courses
// that crowd together toward the far edge (perspective) with joints running to a vanishing point vp. Each flag has
// its own tint; the joints are dark with a lit lip on their far side; light pools round lp (where the light falls,
// on the floor), the far edge fades into the dark. Returns { y(t): the floor's y for depth t 0 far..1 near }
function flags(C, yFar, { vp = [560, -300], lp = [400, 420], lr = 520, col = '#6e6458', rows = 7, cols = 16, lop = 0.5, fade = !C._wall } = {}) { const r = C.r, yN = 650, yAt = t => yFar + (yN - yFar) * Math.pow(t, 1.7);
  const cid = 'fl' + C.id_(), gid = 'fg' + C.id_(), lid = 'fp' + C.id_();
  C.def(`<clipPath id="${cid}"><rect x="-10" y="${g(yFar)}" width="1140" height="${g(yN - yFar + 10)}"/></clipPath><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140c10" stop-opacity="0.95"/><stop offset="0.35" stop-color="#140c10" stop-opacity="0.35"/><stop offset="1" stop-color="#140c10" stop-opacity="0.1"/></linearGradient><radialGradient id="${lid}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f6d8a8" stop-opacity="${g(lop)}"/><stop offset="1" stop-color="#f6d8a8" stop-opacity="0"/></radialGradient>`);
  let s = `<rect x="-10" y="${g(yFar)}" width="1140" height="${g(yN - yFar + 10)}" fill="${col}"/>`;
  // each flag: the cell between two course lines and two joints, its own tint, offset every other course
  const xAt = (u, y) => vp[0] + (u - vp[0]) * (y - vp[1]) / (yN - vp[1]);
  for (let i = 0; i < rows; i++) { const y0 = yAt(i / rows), y1 = yAt((i + 1) / rows), off = (i % 2) * 0.5;
    for (let j = -4; j < cols + 4; j++) { const u0 = -400 + (j + off + (r() - 0.5) * 0.2) * 1920 / cols, u1 = -400 + (j + 1 + off) * 1920 / cols, k = (r() - 0.5) * 0.16;
      const q = [[xAt(u0, y0), y0], [xAt(u1, y0), y0], [xAt(u1, y1), y1], [xAt(u0, y1), y1]];
      s += `<path d="${D(q, true)}" fill="${k > 0 ? '#e8dccb' : '#1a1210'}" opacity="${g(Math.abs(k) * 1.6)}"/>`;
      // the joint on the near side of each flag: a dark groove with a lit lip
      s += `<path d="${D([q[3], q[2]])}" stroke="#1a120e" stroke-width="${g(1.2 + 2.2 * (i + 1) / rows)}" fill="none"/><path d="${D([q[0], q[3]])}" stroke="#1a120e" stroke-width="${g(1 + 1.8 * (i + 1) / rows)}" fill="none"/>`;
      s += `<path d="${D([[q[3][0] + 2, q[3][1] - 2.2], [q[2][0] - 2, q[2][1] - 2.2]])}" stroke="#b8ac98" stroke-width="1" opacity="0.5" fill="none"/>`;
      if (r() < 0.12) { const c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; s += `<path d="M${g(c[0] - 20)},${g(c[1] - 3)}l${g(14 + r() * 10)},${g(4)}l${g(10 + r() * 10)},${g(-3)}" stroke="#2a201a" stroke-width="1.3" fill="none" opacity="0.7"/>`; } } }
  s += `<ellipse cx="${g(lp[0])}" cy="${g(lp[1])}" rx="${g(lr)}" ry="${g(lr * 0.32)}" fill="url(#${lid})"/>`;
  s += `<rect x="-10" y="${g(yFar)}" width="1140" height="${g(yN - yFar + 10)}" fill="url(#${gid})"/>`;
  // the far edge dissolves into the backdrop over a band (Cole, 2026-12-17: never a hard ruled horizon); against a wall
  // (wall() drawn first) the edge is a real corner and keeps a soft contact shadow instead
  let mk = '';
  if (fade) { const band = Math.max(70, (yN - yFar) * 0.38), mid = 'fm' + C.id_(), mgid = 'fmg' + C.id_();
    C.def(`<linearGradient id="${mgid}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(yFar)}" x2="0" y2="${g(yFar + band)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.55" stop-color="#fff" stop-opacity="0.6"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="-10" y="${g(yFar - 2)}" width="1140" height="${g(yN - yFar + 14)}"><rect x="-10" y="${g(yFar - 2)}" width="1140" height="${g(yN - yFar + 14)}" fill="url(#${mgid})"/></mask>`);
    mk = ` mask="url(#${mid})"`; }
  else { const sg = 'fs' + C.id_(); C.def(`<linearGradient id="${sg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0808" stop-opacity="0.7"/><stop offset="1" stop-color="#0c0808" stop-opacity="0"/></linearGradient>`);
    s += `<rect x="-10" y="${g(yFar)}" width="1140" height="26" fill="url(#${sg})"/>`; }
  C.raw(`<g clip-path="url(#${cid})"${mk}>${s}</g>`);
  return { yAt }; }
// a foe's shadow cast on the ground (and anything else): the foe's own drawing (hy.foe with pose and its options, feet
// at the origin, h its height) mapped so its feet sit at feet and its height runs along dir for len px, its width
// foreshortened by k; drawn flat dark, through clip (a clipPath id) if given, and shifted by off
function foeShadow(C, pose, feet, dir, len, { h = 500, k = 0.42, op = 0.62, clip, off = [0, 0], fo = {} } = {}) { const hy = require('./hy'), u = norm(dir), sc = len / h, pr = [u[1], -u[0]];   // pr keeps the foe's screen-left on the cast's left as it comes toward us
  const m = [pr[0] * k, pr[1] * k, -u[0] * sc, -u[1] * sc, feet[0] + off[0], feet[1] + off[1]];   // local x -> across, local -y -> along dir
  const fid = 'sh' + C.id_(); C.def(`<filter id="${fid}" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.06  0 0 0 0 0.03  0 0 0 0 0.05  0 0 0 1 0"/><feGaussianBlur stdDeviation="0.8"/></filter>`);
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}><g opacity="${op}" filter="url(#${fid})"><g transform="matrix(${m.map(g).join(',')})">`);
  const F = hy.foe(C, pose, Object.assign({}, fo, { at: [0, 0], h }));
  C.raw('</g></g></g>');
  const map = q => [m[0] * q[0] + m[2] * q[1] + m[4], m[1] * q[0] + m[3] * q[1] + m[5]];
  return { map, F }; }
Object.assign(module.exports, { flags, foeShadow });

// ---- a small iron-bound casket seen from a little above, centred on the eye: lid top face (far edge shorter than the
// near), the lid's front edge, the front face below the seam; dark wood with grain, iron straps over both front
// corners and round the lid's front edge with rivets, the lit top and a shaded lower front. Returns its key points
// { seam(t): a point on the lid seam t 0 left .. 1 right, top(u, v): a point on the lid's top face, nearL, nearR, bot }
function casket(C, x0, x1, yFar, { depth = 46, lid = 30, front = 96, inset = 16, col = '#5e3e24' } = {}) { const r = C.r, yN = yFar + depth, ySeam = yN + lid, yB = ySeam + front;
  const fl = [x0 + inset, yFar], fr = [x1 - inset, yFar], nl = [x0, yN], nr = [x1, yN];
  const top = (u, v) => lerp(lerp(fl, fr, u), lerp(nl, nr, u), v), seam = t => [x0 + (x1 - x0) * t, ySeam];
  C.raw(`<ellipse cx="${g((x0 + x1) / 2 + 10)}" cy="${g(yB + 4)}" rx="${g((x1 - x0) * 0.58)}" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  // the lid's top face (lit), its front edge, the front face (shade deepening downward)
  const gid = 'ck' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.05"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></linearGradient>`);
  C.raw(`<path d="${D([fl, fr, nr, nl], true)}" fill="${col}" stroke="#140a06" stroke-width="3" stroke-linejoin="round"/><path d="${D([fl, fr, nr, nl], true)}" fill="#f0c890" opacity="0.18"/>`);
  C.raw(`<path d="${D([nl, nr, [x1, yB], [x0, yB]], true)}" fill="${col}" stroke="#140a06" stroke-width="3" stroke-linejoin="round"/><path d="${D([nl, nr, [x1, yB], [x0, yB]], true)}" fill="url(#${gid})"/>`);
  // grain: long thin dark strokes along the boards, wavering a little; board joints on the front
  let s = ''; for (let k = 0; k < 7; k++) { const v = 0.12 + 0.12 * k, a = top(0.02, v), b = top(0.98, v); s += `M${g(a[0])},${g(a[1] + (r() - 0.5) * 2)}Q${g((a[0] + b[0]) / 2)},${g(a[1] + (r() - 0.5) * 5)} ${g(b[0])},${g(b[1] + (r() - 0.5) * 2)}`; }
  for (let k = 0; k < 6; k++) { const y = ySeam + 8 + (front - 14) * k / 5 + (r() - 0.5) * 4; s += `M${g(x0 + 6)},${g(y)}Q${g((x0 + x1) / 2)},${g(y + (r() - 0.5) * 6)} ${g(x1 - 6)},${g(y + (r() - 0.5) * 3)}`; }
  C.raw(`<path d="${s}" fill="none" stroke="#2a1810" stroke-width="1.3" opacity="0.6"/>`);
  // the seam between lid and body: a dark gap with a lit lip above it
  C.raw(`<path d="M${g(x0)},${g(ySeam)}L${g(x1)},${g(ySeam)}" stroke="#0c0604" stroke-width="3.6"/><path d="M${g(x0 + 3)},${g(ySeam - 3)}L${g(x1 - 3)},${g(ySeam - 3)}" stroke="#c09a6a" stroke-width="1.4" opacity="0.6"/><path d="M${g(x0 + 2)},${g(yN + 2)}L${g(x1 - 2)},${g(yN + 2)}" stroke="#e8c898" stroke-width="2" opacity="0.55"/>`);
  // iron straps over the two front corners (over the lid top, down the front) and their rivets
  const iron = (pts, w) => { C.raw(`<path d="${D(pts)}" fill="none" stroke="#120c0a" stroke-width="${g(w + 4)}" stroke-linejoin="round"/><path d="${D(pts)}" fill="none" stroke="#45403c" stroke-width="${g(w)}" stroke-linejoin="round"/><path d="${D(pts.map(p => [p[0] - w * 0.25, p[1] - 1]))}" fill="none" stroke="#8a847c" stroke-width="1.4" opacity="0.8"/>`); };
  for (const u of [0.1, 0.9]) { const a = top(u, 0.05), b = top(u, 1), x = x0 + (x1 - x0) * u; iron([a, b, [x, yB - 2]], 12);
    for (const p of [top(u, 0.5), [x, ySeam - lid * 0.5], [x, ySeam + front * 0.35], [x, ySeam + front * 0.8]]) C.raw(`<circle cx="${g(p[0])}" cy="${g(p[1])}" r="2.8" fill="#2a2624" stroke="#0c0806" stroke-width="1"/><circle cx="${g(p[0] - 0.8)}" cy="${g(p[1] - 0.8)}" r="1" fill="#c8c2b8"/>`); }
  return { seam, top, yN, ySeam, yB, nl, nr }; }
// an iron hasp hanging from a lid's front edge over the seam: a strap plate from p0 (on the lid edge) down to its
// slotted end, with the staple (a small iron loop fixed in the body below the seam) standing out through the slot.
// Returns { staple: the staple's inner top, where a shackle hangs }. Draw a lock between the plate (back) and the
// staple's front half (front) so the shackle passes through the staple: call hasp.front() after the lock.
function hasp(C, p0, L = 62, w = 22) { const p1 = [p0[0], p0[1] + L], st = [p1[0], p1[1] - 12];
  const plate = [[p0[0] - w / 2, p0[1] - 4], [p0[0] + w / 2, p0[1] - 4], [p1[0] + w / 2, p1[1] - 6], [p1[0] + w * 0.3, p1[1] + 2], [p1[0] - w * 0.3, p1[1] + 2], [p1[0] - w / 2, p1[1] - 6]];
  C.raw(`<path d="${D(plate, true)}" fill="#46403c" stroke="#0e0a08" stroke-width="2.6" stroke-linejoin="round"/><path d="M${g(p0[0] - w / 2 + 3)},${g(p0[1])}L${g(p1[0] - w / 2 + 3)},${g(p1[1] - 8)}" stroke="#9a948a" stroke-width="1.6"/>`);
  for (const y of [p0[1] + 7, p0[1] + 20]) C.raw(`<circle cx="${g(p0[0])}" cy="${g(y)}" r="2.8" fill="#2a2624" stroke="#0c0806" stroke-width="1"/><circle cx="${g(p0[0] - 0.8)}" cy="${g(y - 0.8)}" r="1" fill="#c8c2b8"/>`);
  // the slot and the back half of the staple showing through it
  C.raw(`<rect x="${g(st[0] - 5)}" y="${g(st[1] - 10)}" width="10" height="22" rx="4" fill="#0a0604"/><path d="M${g(st[0] - 4)},${g(st[1] + 8)}L${g(st[0] - 4)},${g(st[1] - 6)}" stroke="#2e2a28" stroke-width="3"/>`);
  return { staple: [st[0], st[1] - 6], front: () => C.raw(`<path d="M${g(st[0] + 4)},${g(st[1] + 9)}C${g(st[0] + 9)},${g(st[1] - 2)} ${g(st[0] + 8)},${g(st[1] - 13)} ${g(st[0])},${g(st[1] - 14)}C${g(st[0] - 8)},${g(st[1] - 13)} ${g(st[0] - 9)},${g(st[1] - 4)} ${g(st[0] - 5)},${g(st[1] + 2)}" fill="none" stroke="#0e0a08" stroke-width="6.5" stroke-linecap="round"/><path d="M${g(st[0] + 4)},${g(st[1] + 9)}C${g(st[0] + 9)},${g(st[1] - 2)} ${g(st[0] + 8)},${g(st[1] - 13)} ${g(st[0])},${g(st[1] - 14)}" fill="none" stroke="#6a645c" stroke-width="3.2" stroke-linecap="round"/>`) }; }
Object.assign(module.exports, { casket, hasp });

// ---- a length of gut along pts (card points): a soft wet tube, w thick. Ink outline, a dark red-purple body, a lit
// wet sheen along its upper side, a darker belly, and the shallow pinches of its segments every so often
function gut(C, pts, w = 14, { col = '#7a2a3a', dark = '#3a0a18', lite = '#e8a0a8', res = 8 } = {}) { const Pp = CK.catmull(pts, res), N = CK.normals(Pp), d = D(Pp);
  C.raw(`<path d="${d}" fill="none" stroke="#14040a" stroke-width="${g(w + 4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${g(w)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const side = k => D(Pp.map((q, i) => { const n = N[i][1] > 0 ? N[i] : [-N[i][0], -N[i][1]]; return [q[0] + n[0] * w * k, q[1] + n[1] * w * k]; }));
  C.raw(`<path d="${side(0.22)}" fill="none" stroke="${dark}" stroke-width="${g(w * 0.42)}" opacity="0.75"/><path d="${side(-0.24)}" fill="none" stroke="${lite}" stroke-width="${g(Math.max(1.4, w * 0.16))}" stroke-linecap="round" opacity="0.8"/>`);
  let acc = 0, s = ''; for (let i = 1; i < Pp.length; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); if (acc > w * (7 + 4 * C.r())) { acc = 0; const q = Pp[i], n = N[i]; s += `M${g(q[0] + n[0] * w * 0.5)},${g(q[1] + n[1] * w * 0.5)}Q${g(q[0] + 2)},${g(q[1] + 2)} ${g(q[0] - n[0] * w * 0.3)},${g(q[1] - n[1] * w * 0.3)}`; } }
  C.raw(`<path d="${s}" stroke="${dark}" stroke-width="1.6" opacity="0.7" fill="none"/>`); return Pp; }
module.exports.gut = gut;

// ---- one continuous length of gut along pts: a soft wet tube whose thickness swells and narrows (w0 its mean), pinkish
// grey, darker in its folds and along its belly, with broken wet highlights of uneven length along its upper side and a
// few soft creases where it bends. Drawn as a filled outline (not a stroke), so its width really varies
function gutTube(C, pts, w0 = 16, { col = '#b08a88', dark = '#5e343c', fold = '#7e4a52', lite = '#fff2ee', res = 10, seed = 1 } = {}) { const r = C.r, Pp = CK.catmull(pts, res), N = CK.normals(Pp), n = Pp.length;
  const lm = require('./surf').lumps(r, n, 9), W = Pp.map((_, i) => w0 * (0.72 + 0.5 * lm[i]) * (i < 3 ? 0.8 : 1));
  const up = i => (N[i][1] > 0 ? [-N[i][0], -N[i][1]] : N[i]);
  const A = Pp.map((q, i) => [q[0] + N[i][0] * W[i] / 2, q[1] + N[i][1] * W[i] / 2]), B = Pp.map((q, i) => [q[0] - N[i][0] * W[i] / 2, q[1] - N[i][1] * W[i] / 2]);   // one side each, never swapped (no twist where it turns back)
  const body = D(A.concat(B.slice().reverse()), true), cid = 'gt' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  let s = `<path d="${body}" fill="${col}"/>`;
  // the belly in shade (whichever side is lower), the fold line darker along it
  const low = k => D(Pp.map((q, i) => [q[0] - up(i)[0] * W[i] * k, q[1] - up(i)[1] * W[i] * k]));
  s += `<path d="${low(0.3)}" fill="none" stroke="${fold}" stroke-width="${g(w0 * 0.45)}" opacity="0.6" stroke-linejoin="round"/><path d="${low(0.4)}" fill="none" stroke="${dark}" stroke-width="${g(w0 * 0.2)}" opacity="0.75" stroke-linejoin="round"/>`;
  // creases where it bends hardest: short soft arcs across the tube
  for (let i = 4; i < n - 4; i += 1) { const a = N[i - 3], b = N[i + 3], bend = Math.abs(a[0] * b[1] - a[1] * b[0]); if (bend > 0.32 && r() < 0.35) { const q = Pp[i], u = up(i); s += `<path d="M${g(q[0] + u[0] * W[i] * 0.45)},${g(q[1] + u[1] * W[i] * 0.45)}Q${g(q[0] + N[i][1] * 3)},${g(q[1] - N[i][0] * 3)} ${g(q[0] - u[0] * W[i] * 0.4)},${g(q[1] - u[1] * W[i] * 0.4)}" fill="none" stroke="${dark}" stroke-width="1.4" opacity="0.55"/>`; i += 6; } }
  // wet highlights: broken streaks of uneven length along the upper side, and a few pin-point glints
  let i = 2; while (i < n - 3) { const L = 4 + Math.floor(r() * 12), j = Math.min(n - 2, i + L), seg = []; for (let k = i; k <= j; k++) seg.push([Pp[k][0] + up(k)[0] * W[k] * 0.22, Pp[k][1] + up(k)[1] * W[k] * 0.22]);
    s += `<path d="${D(seg)}" fill="none" stroke="${lite}" stroke-width="${g(Math.max(1.3, w0 * (0.1 + 0.08 * r())))}" stroke-linecap="round" opacity="${g(0.55 + 0.35 * r())}"/>`; i = j + 3 + Math.floor(r() * 8); }
  C.raw(`<g clip-path="url(#${cid})">${s}</g><path d="${body}" fill="none" stroke="#1c080c" stroke-width="2.2" stroke-linejoin="round"/>`);
  return { Pp, W }; }
module.exports.gutTube = gutTube;

// ---- gut, third make (Entrails redo): one fat glossy length of bowel along pts (card points), w thick. Its width
// swells and narrows slowly (no beads, no pinches, no creases across it), dark red-grey, shaded along the side away
// from the light (light from the upper left, Ld), a duller sheen band and broken wet highlights along the lit side, a
// few pin glints. Its ends are not drawn round: whatever it comes out of or goes into is drawn over them.
// Returns { Pp, W, at(t) } (t 0..1 along it).
function bowel(C, pts, w = 24, { col = '#6e4046', dark = '#2c1216', mid = '#94646a', lite = '#fbe6e4', res = 10, Ld = [-0.45, -0.89], phase = 0 } = {}) { const r = C.r, Pp = CK.catmull(pts, res), N = CK.normals(Pp), n = Pp.length;
  let acc = 0; const sArr = Pp.map((q, i) => (acc += i ? Math.hypot(q[0] - Pp[i - 1][0], q[1] - Pp[i - 1][1]) : 0));
  const W = sArr.map(s => w * (0.9 + 0.09 * Math.sin(s / (w * 0.9) + phase) + 0.05 * Math.sin(s / (w * 2.3) + phase * 2)));   // soft swellings about a width apart: a bowel, not a pipe
  const up = i => (N[i][0] * Ld[0] + N[i][1] * Ld[1] >= 0 ? N[i] : [-N[i][0], -N[i][1]]);
  const off = (k, j0 = 0, j1 = n - 1) => { const o = []; for (let i = j0; i <= j1; i++) { const u = up(i); o.push([Pp[i][0] + u[0] * W[i] * k, Pp[i][1] + u[1] * W[i] * k]); } return o; };
  const A = Pp.map((q, i) => [q[0] + N[i][0] * W[i] / 2, q[1] + N[i][1] * W[i] / 2]), B = Pp.map((q, i) => [q[0] - N[i][0] * W[i] / 2, q[1] - N[i][1] * W[i] / 2]);
  const body = D(A.concat(B.slice().reverse()), true), cid = 'bw' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  let s = `<path d="${body}" fill="${col}"/>`;
  s += `<path d="${D(off(-0.34))}" fill="none" stroke="${dark}" stroke-width="${g(w * 0.5)}" opacity="0.72" stroke-linejoin="round"/><path d="${D(off(-0.48))}" fill="none" stroke="#14060a" stroke-width="${g(w * 0.14)}" opacity="0.6" stroke-linejoin="round"/>`;
  s += `<path d="${D(off(0.16))}" fill="none" stroke="${mid}" stroke-width="${g(w * 0.3)}" opacity="0.55" stroke-linejoin="round" filter="url(#soft)"/>`;
  // wet highlights: short glossy flecks on the lit side of each swelling (an elongated lens along the tube, a white
  // core in it), never one long line down its length; and a few pin glints
  for (let i = 4; i < n - 4; i++) { const ph = sArr[i] / (w * 0.9) + phase; if (Math.sin(ph) > 0.92 && r() < 0.9) { const L = Math.round(3 + r() * 5), j0 = Math.max(1, i - L), j1 = Math.min(n - 2, i + L), A2 = off(0.2, j0, j1), B2 = off(0.32, j0, j1).reverse(), sw = w * (0.1 + 0.05 * r());
      s += `<path d="${D(A2.concat(B2), true)}" fill="${lite}" opacity="${g(0.55 + 0.25 * r())}" stroke="${lite}" stroke-width="${g(sw * 0.5)}" stroke-linejoin="round"/>`;
      const cc = off(0.26, i, i)[0]; s += `<ellipse cx="${g(cc[0])}" cy="${g(cc[1])}" rx="${g(sw * 0.9)}" ry="${g(sw * 0.4)}" transform="rotate(${g(Math.atan2(N[i][0], -N[i][1]) * 180 / Math.PI)} ${g(cc[0])} ${g(cc[1])})" fill="#fff" opacity="0.9"/>`; i += L + 2; } }
  // the furrow between swellings: a soft darker dip on the lit side only (not a line across the tube)
  for (let i = 4; i < n - 4; i++) { const ph = sArr[i] / (w * 0.9) + phase; if (Math.sin(ph) < -0.97) { const q = off(0.18, i, i)[0]; s += `<ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(w * 0.1)}" ry="${g(w * 0.22)}" transform="rotate(${g(Math.atan2(N[i][1], N[i][0]) * 180 / Math.PI + 90)} ${g(q[0])} ${g(q[1])})" fill="${dark}" opacity="0.35" filter="url(#soft)"/>`; i += 3; } }
  C.raw(`<g clip-path="url(#${cid})">${s}</g><path d="${body}" fill="none" stroke="#16070a" stroke-width="2.4" stroke-linejoin="round"/>`);
  return { Pp, W, at: t => Pp[Math.max(0, Math.min(n - 1, Math.round(t * (n - 1))))] }; }
module.exports.bowel = bowel;

// ---- a pool of blood lying flat on a floor round c: an irregular wet patch squashed by the floor's perspective (rx
// across, ry deep), dark rim, deeper red body, a lighter wet middle, a highlight along its far edge, and small satellite
// drops at its edge. Never a plain ellipse: its outline wanders
function pool(C, c, rx, ry, { col = '#4a0608', mid = '#6e0e0c', lite = '#e8908a' } = {}) { const r = C.r, out = [];
  for (let i = 0; i < 26; i++) { const a = Math.PI * 2 * i / 26, k = 0.78 + 0.3 * r() + 0.12 * Math.sin(a * 3 + 1); out.push([c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a) * ry * k]); }
  const d = CK.pathD(out, true), cid = 'po' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${col}" stroke="#1a0204" stroke-width="2"/><g clip-path="url(#${cid})"><ellipse cx="${g(c[0] - rx * 0.1)}" cy="${g(c[1])}" rx="${g(rx * 0.6)}" ry="${g(ry * 0.5)}" fill="${mid}" opacity="0.8" filter="url(#soft)"/></g>`);
  const far = out.filter(q => q[1] < c[1] - ry * 0.25).sort((a, b) => a[0] - b[0]).map(q => [q[0], q[1] + ry * 0.22]);
  if (far.length > 2) C.raw(`<path d="${CK.pathD(far)}" fill="none" stroke="${lite}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`);
  for (let k = 0; k < 3; k++) { const a = r() * Math.PI * 2, q = [c[0] + Math.cos(a) * rx * 1.15, c[1] + Math.sin(a) * ry * 1.15], rr = 2 + r() * 3; C.raw(`<ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(rr)}" ry="${g(rr * ry / rx + 0.8)}" fill="${col}" stroke="#1a0204" stroke-width="1"/>`); }
  return out; }
module.exports.pool = pool;

// the fill colour hy.foe gives a (front) foe on this card, so a flap of its body can be drawn over something
const foeFill = C => { if (require('./hy').CLOAK()) return require('./hy').cloakCol(C); const { DK } = require('./kit'), pal = C.pal; return DK.mix(DK.mix(pal[1], pal[0], 0.3), '#000000', 0.1); };
module.exports.foeFill = foeFill;

// ---- a long forged iron nail (a spike) driven into the floor: its point buried at tip (on the floor), its shank
// running up along unit vector up for L px to a broad hammered head. Square-section shank shown by a lit face and a
// shadow face, forge scale, the head wider than the shank with a lit top. Returns { head: the head's top centre }
function spike(C, tip, up, L = 150, { w = 9 } = {}) { const n = [-up[1], up[0]], at = (t, k) => [tip[0] + up[0] * L * t + n[0] * k, tip[1] + up[1] * L * t + n[1] * k];
  const shank = [at(0, -w * 0.5), at(0.9, -w * 0.62), at(0.9, w * 0.62), at(0, w * 0.5)];
  C.raw(`<path d="${D(shank, true)}" fill="#3a3634" stroke="#0c0806" stroke-width="2.4" stroke-linejoin="round"/><path d="${D([at(0.02, 0), at(0.9, 0), at(0.9, w * 0.62), at(0.02, w * 0.5)], true)}" fill="#1a1716" opacity="0.7"/><path d="${D([at(0.04, -w * 0.3), at(0.88, -w * 0.4)])}" stroke="#9a948c" stroke-width="1.8" fill="none"/>`);
  for (const t of [0.3, 0.52, 0.71]) C.raw(`<path d="${D([at(t, -w * 0.5), at(t + 0.02, -w * 0.1)])}" stroke="#141010" stroke-width="1.4" opacity="0.7"/>`);
  // the head: a thick rounded disc seen from a little above
  const hc = at(0.95, 0), hr = w * 1.7;
  C.raw(`<ellipse cx="${g(hc[0])}" cy="${g(hc[1] + 3)}" rx="${g(hr)}" ry="${g(hr * 0.42)}" fill="#2a2624" stroke="#0c0806" stroke-width="2.2"/><ellipse cx="${g(hc[0])}" cy="${g(hc[1] - 2)}" rx="${g(hr)}" ry="${g(hr * 0.42)}" fill="#55504a" stroke="#0c0806" stroke-width="2.2"/><path d="M${g(hc[0] - hr * 0.7)},${g(hc[1] - 4)}Q${g(hc[0])},${g(hc[1] - hr * 0.5)} ${g(hc[0] + hr * 0.5)},${g(hc[1] - 5)}" fill="none" stroke="#bdb6aa" stroke-width="1.6"/>`);
  return { head: [hc[0], hc[1] - 2], shank: t => at(t, 0) }; }
module.exports.spike = spike;

// ---- a wet stroke of red ink laid along pts by a pen or brush (card points, in the order it was drawn): a dry-brush
// body that tapers at its start, a darker wet edge along its lower side, a thin glossy highlight on its upper side, and
// ink pooled at its end (where the nib still is) with one small run. w its width
function inkStroke(C, pts, w = 6, { col = '#a3161a', dark = '#4e0608', lite = '#f2a8a0', pool = true } = {}) { const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), n = Pp.length;
  C.raw(CK.drybrush(C.r, pts, w, col, { dry: 0.35, op: 0.95, bodyLen: 0.9, bristles: 5, profile: t => Math.min(1, 0.35 + t * 2.2) }));
  const side = (k, a, b) => D(Pp.slice(a, b).map((q, i) => { const j = i + a, nn = N[j][1] > 0 ? N[j] : [-N[j][0], -N[j][1]]; return [q[0] + nn[0] * w * k, q[1] + nn[1] * w * k]; }));
  C.raw(`<path d="${side(0.42, Math.round(n * 0.12), n)}" fill="none" stroke="${dark}" stroke-width="${g(Math.max(1, w * 0.22))}" opacity="0.8" stroke-linecap="round"/><path d="${side(-0.18, Math.round(n * 0.3), n - 2)}" fill="none" stroke="${lite}" stroke-width="${g(Math.max(0.8, w * 0.14))}" opacity="0.7" stroke-linecap="round" stroke-dasharray="${g(w * 5)} ${g(w * 2)}"/>`);
  if (pool) { const e = Pp[n - 1], r = w * 0.85; C.raw(`<path d="${D(CK.blob(C.r, e, r, 9, 0.3, 0.8), true)}" fill="${col}" stroke="${dark}" stroke-width="1"/><circle cx="${g(e[0] - r * 0.3)}" cy="${g(e[1] - r * 0.3)}" r="${g(r * 0.28)}" fill="#fff" opacity="0.75"/>`);
    C.raw(`<path d="M${g(e[0] + r * 0.2)},${g(e[1] + r * 0.6)}q1,${g(w * 1.4)} 0,${g(w * 2.2)}" stroke="${col}" stroke-width="${g(w * 0.5)}" stroke-linecap="round" fill="none"/><circle cx="${g(e[0] + r * 0.2)}" cy="${g(e[1] + r * 0.6 + w * 2.4)}" r="${g(w * 0.38)}" fill="${col}"/>`); }
  return Pp; }
module.exports.inkStroke = inkStroke;

// the middle of a foe's cleaver edge (hy.foe draws the edge from hand + u*36 + n*37 to hand + u*109 + n*41, local units)
function edgeOf(m) { const u = norm([m.hand[0] - m.elbow[0], m.hand[1] - m.elbow[1]]), fl = m.facing > 0 ? -1 : 1, n = [-u[1] * fl, u[0] * fl]; return [m.hand[0] + (u[0] * 72 + n[0] * 39) * m.s, m.hand[1] + (u[1] * 72 + n[1] * 39) * m.s]; }
// ---- a foe standing at `at` (feet, height h) whose weapon arm is solved (o.edge: so the middle of its cleaver's edge,
// not its point, lands on target) so its blade point lands on target: its
// elbow stays where the pose puts it (or o.elbow, local), and the forearm's angle and length are searched (length kept
// within the drawn arm's range). Returns the hy.foe result drawn there (o.measure: only measured)
function foeBladeAt(C, pose, at, h, target, o = {}) { const hy = require('./hy'), Q = hy.FOE_POSES || {}, base = (Q[pose] && Q[pose].F) || [[-110, -450], [-200, -420]];
  const el = o.elbow || base[0]; let best = null;
  for (let a = -180; a <= 180; a += 3) for (let L = 70; L <= 130; L += 10) { const r = a * Math.PI / 180, hand = [el[0] + Math.cos(r) * L, el[1] + Math.sin(r) * L], m = hy.foe(C, pose, { at, h, F: [el, hand], measure: true, flip: !!o.flip }); if (!m.blade) continue;
    const q = o.edge ? edgeOf(m) : m.blade, d = Math.hypot(q[0] - target[0], q[1] - target[1]); if (!best || d < best.d) best = { d, F: [el, hand] }; }
  return o.measure ? Object.assign(hy.foe(C, pose, { at, h, F: best.F, measure: true, flip: !!o.flip }), { F: best.F, miss: best.d }) : Object.assign(hy.foe(C, pose, { at, h, F: best.F, flip: !!o.flip }), { F: best.F, miss: best.d }); }
module.exports.foeBladeAt = foeBladeAt; module.exports.edgeOf = edgeOf;

// ---- one filter for a lit prop drawn after a rig: the figure filter (halo, ink edge) and the scene light in a single
// pass over a region in card units (copied from parts_hx.js litDef). Nesting K.lit round a 'fig' group clips the halo to
// the prop's image rectangle in Chrome (a pale box round it) once a rig has been drawn.
function litDefOr(C) { if (C._orlit) return 'orlit'; C._orlit = 1; const G = process.env.RD_STYLE === 'grit', light = C.pal[3], out = G ? 2.8 : 3.2, halo = G ? 11 : 13, hop = G ? 0.36 : 0.55;
  C.def(`<filter id="orlit" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1520" height="1012" color-interpolation-filters="sRGB">`
    + `<feMorphology in="SourceAlpha" operator="dilate" radius="${halo}" result="hd"/><feGaussianBlur in="hd" stdDeviation="${halo * 0.7}" result="hb"/><feFlood flood-color="${light}" flood-opacity="${hop}"/><feComposite in2="hb" operator="in" result="halo"/>`
    + `<feMorphology in="SourceAlpha" operator="dilate" radius="${out}" result="od"/><feFlood flood-color="#120906"/><feComposite in2="od" operator="in" result="line"/>`
    + `<feMerge result="F"><feMergeNode in="halo"/><feMergeNode in="line"/><feMergeNode in="SourceGraphic"/></feMerge>`
    + `<feColorMatrix in="F" type="saturate" values="0.78" result="s"/><feComponentTransfer in="s" result="d"><feFuncR type="linear" slope="0.84"/><feFuncG type="linear" slope="0.82"/><feFuncB type="linear" slope="0.8"/></feComponentTransfer>`
    + `<feOffset in="F" dx="-7" dy="5" result="o"/><feComposite in="F" in2="o" operator="out" result="rimA"/><feGaussianBlur in="rimA" stdDeviation="1.2" result="rimB"/><feFlood flood-color="${light}" flood-opacity="0.75"/><feComposite in2="rimB" operator="in" result="rimC"/>`
    + `<feMerge><feMergeNode in="d"/><feMergeNode in="rimC"/></feMerge></filter>`); return 'orlit'; }
const drawLit = (C, H, o = {}) => { C.raw(`<g filter="url(#${litDefOr(C)})">`); const r = pin(C, H.id, H.ip, H.cp, H.a, H.s, Object.assign({ flip: H.flip }, o, { filter: null, lit: false })); C.raw('</g>'); return r; };
module.exports.drawLit = drawLit;

// ---- turns of a cord or wire round a rig's limb (surf.js wind, with a colour): each turn from one drawn edge of the
// bone to the other, slanting, tucked just past both edges. Returns each turn's { c, p0, p1, m }
function windCol(C, R, bone, ja, jb, { turns = 5, t0 = 0.14, t1 = 0.9, w = 6, slant = 0.5, col, half: hw } = {}) { if (typeof col === 'string') col = { col };   // S.rope takes an options object; a bare colour used to be dropped
  const S = require('./surf'), A = R.J(ja), B = R.J(jb), L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-u[1], u[0]];
  const pts = R.pts(bone), half = hw || Math.max(...pts.map(q => Math.abs((q[0] - A[0]) * n[0] + (q[1] - A[1]) * n[1]))) * 0.92, out = [];   // half: the limb's half-width where the turns go (a sleeve's flare would make it too wide)
  for (let i = 0; i < turns; i++) { const t = t0 + (t1 - t0) * i / (turns - 1), c = [A[0] + u[0] * L * t, A[1] + u[1] * L * t], sl = w * slant * 1.6;
    const p0 = [c[0] - n[0] * (half + 2) - u[0] * sl, c[1] - n[1] * (half + 2) - u[1] * sl], p1 = [c[0] + n[0] * (half + 2) + u[0] * sl, c[1] + n[1] * (half + 2) + u[1] * sl], m = [c[0] + u[0] * w * 0.7, c[1] + u[1] * w * 0.7];
    S.rope(C, [p0, [(p0[0] + m[0]) / 2 + u[0] * w * 0.3, (p0[1] + m[1]) / 2 + u[1] * w * 0.3], m, [(p1[0] + m[0]) / 2 + u[0] * w * 0.2, (p1[1] + m[1]) / 2 + u[1] * w * 0.2], p1], w, col); out.push({ c, p0, p1, m, n, u }); }
  return out; }
module.exports.windCol = windCol;

// ---- a dressed stone wall seen face-on, from the top of the card down to its foot yb, lit by a lamp at Lp (card
// point, may be off the card) in front of it. Courses of ashlar of one height with staggered joints; each block its own
// tint, its face a little cushioned (a lit lip along the edges that face the lamp, a shaded lip along the edges turned
// away), a few pits and hairline cracks; mortar joints recessed and dark. The light falls off with distance from the
// lamp's foot on the wall (lf), so the far side and the top sink into the dark. A plinth course and the floor line at yb.
function wall(C, yb, Lp, { lf, rows = 6, bw = [150, 260], col = '#8c8274', lr = 900, dark = 0.86, warm = 0.25 } = {}) { C._wall = true; const r = C.r, ch = yb / rows, cid = 'wl' + C.id_(), gid = 'wg' + C.id_();
  lf = lf || [Math.max(-200, Lp[0]), Lp[1]];
  const L = norm([lf[0] - 560, lf[1] - yb / 2]);   // the side of each block that faces the lamp
  C.def(`<clipPath id="${cid}"><rect x="-10" y="-10" width="1140" height="${g(yb + 10)}"/></clipPath><radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${g(lf[0])}" cy="${g(lf[1])}" r="${g(lr)}"><stop offset="0" stop-color="#0c0608" stop-opacity="0"/><stop offset="0.35" stop-color="#0c0608" stop-opacity="0.12"/><stop offset="0.75" stop-color="#0c0608" stop-opacity="${g(dark * 0.75)}"/><stop offset="1" stop-color="#0c0608" stop-opacity="${g(dark)}"/></radialGradient>`);
  let s = `<rect x="-10" y="-10" width="1140" height="${g(yb + 10)}" fill="#2a221e"/>`;
  for (let i = 0; i < rows; i++) { const y0 = i * ch, y1 = (i + 1) * ch; let x = -40 - r() * 80;
    while (x < 1140) { const w = bw[0] + r() * (bw[1] - bw[0]), x1 = x + w, j = () => (r() - 0.5) * 3, k = (r() - 0.5) * 0.18, m = 3.2;
      const q = [[x + m + j(), y0 + m + j()], [x1 - m + j(), y0 + m + j()], [x1 - m + j(), y1 - m + j()], [x + m + j(), y1 - m + j()]];
      const tint = k > 0 ? `#fff4e4` : `#140c08`;
      s += `<path d="${D(q, true)}" fill="${col}"/><path d="${D(q, true)}" fill="${tint}" opacity="${g(Math.abs(k) * 1.8)}"/>`;
      // the cushion: lit lip on the edges facing the lamp, shaded lip on the others
      const top = [q[0], q[1]], bot = [q[3], q[2]], lef = [q[0], q[3]], rig = [q[1], q[2]];
      const lit = [], sh = []; (L[1] < 0 ? lit : sh).push(top); (L[1] < 0 ? sh : lit).push(bot); (L[0] < 0 ? lit : sh).push(lef); (L[0] < 0 ? sh : lit).push(rig);
      const cc = cen(q), ins = (a, b, d) => { const m2 = lerp(a, b, 0.5), v = norm([cc[0] - m2[0], cc[1] - m2[1]]); return [[a[0] + v[0] * d, a[1] + v[1] * d], [b[0] + v[0] * d, b[1] + v[1] * d]]; };
      for (const [a, b] of lit) s += `<path d="${D(ins(a, b, 2.6))}" stroke="#f4e2c4" stroke-width="2.6" opacity="0.42" fill="none" stroke-linecap="round"/>`;
      for (const [a, b] of sh) s += `<path d="${D(ins(a, b, 3.2))}" stroke="#1a120e" stroke-width="4.5" opacity="0.4" fill="none" stroke-linecap="round"/>`;
      // tooling and wear: a few pits, now and then a hairline crack across the face
      for (let p = 0; p < 3; p++) { const c = [x + 14 + r() * (w - 28), y0 + 10 + r() * (ch - 20)], z = 1.2 + r() * 2.2; s += `<ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(z)}" ry="${g(z * 0.7)}" fill="#2a1e18" opacity="0.55"/><path d="M${g(c[0] - z)},${g(c[1] + z)}l${g(z * 1.6)},0" stroke="#f0dcc0" stroke-width="0.9" opacity="0.4"/>`; }
      if (r() < 0.22) { const c = [x + 20 + r() * (w - 40), y0 + 6]; s += `<path d="M${g(c[0])},${g(c[1])}l${g((r() - 0.5) * 14)},${g(ch * 0.35)}l${g((r() - 0.5) * 16)},${g(ch * 0.3)}" stroke="#1e1612" stroke-width="1.3" opacity="0.6" fill="none"/>`; }
      x = x1; } }
  // the plinth: a deeper course standing a little proud at the foot, its lit top edge
  s += `<rect x="-10" y="${g(yb - 16)}" width="1140" height="18" fill="#5a5248"/><path d="M-10,${g(yb - 16)}L1130,${g(yb - 16)}" stroke="#d8c8ac" stroke-width="2" opacity="0.5"/><path d="M-10,${g(yb)}L1130,${g(yb)}" stroke="#120c0a" stroke-width="3"/>`;
  s += `<rect x="-10" y="-10" width="1140" height="${g(yb + 10)}" fill="url(#${gid})"/>`;
  // the lamp's warmth on the stone nearest it
  const wid = 'ww' + C.id_(); C.def(`<radialGradient id="${wid}" gradientUnits="userSpaceOnUse" cx="${g(lf[0])}" cy="${g(lf[1])}" r="${g(lr * 0.7)}"><stop offset="0" stop-color="#ffc878" stop-opacity="${g(warm)}"/><stop offset="1" stop-color="#ffc878" stop-opacity="0"/></radialGradient>`);
  s += `<rect x="-10" y="-10" width="1140" height="${g(yb + 10)}" fill="url(#${wid})"/>`;
  C.raw(`<g clip-path="url(#${cid})">${s}</g>`);
  return { cid, ch }; }
// ---- a foe's shadow thrown upright onto a wall by a lamp at Lp: the foe's own drawing (hy.foe, pose and options o)
// enlarged k about the lamp, flat dark, a soft edge, clipped to the wall (clip). Returns map (a point of the foe to the
// same point of its shadow) and the shadow's measured foe (F, card points of the shadow).
function wallShadow(C, pose, o, Lp, k, { clip, op = 0.88 } = {}) { const hy = require('./hy'), m = [k, 0, 0, k, Lp[0] * (1 - k), Lp[1] * (1 - k)];
  const fid = 'ws' + C.id_(); C.def(`<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.04  0 0 0 1 0"/><feGaussianBlur stdDeviation="2.2"/></filter>`);
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}><g opacity="${op}" filter="url(#${fid})"><g transform="matrix(${m.map(g).join(',')})">`);
  hy.foe(C, pose, o);
  C.raw('</g></g></g>');
  const map = q => [Lp[0] + (q[0] - Lp[0]) * k, Lp[1] + (q[1] - Lp[1]) * k];
  return { map, unmap: q => [Lp[0] + (q[0] - Lp[0]) / k, Lp[1] + (q[1] - Lp[1]) / k] }; }
Object.assign(module.exports, { wall, wallShadow });

// ---- small gut, fourth make (Entrails, 2026-12-11): ONE narrow coil along pts, w wide (about 9-12 px). Pink-grey,
// its width breathing a little, the belly (side away from the light) dusky red, a crisp wet highlight streak broken
// along the lit side with a white glint or two; a thin dark ink line. Many of these packed together make the heap.
function coil(C, pts, w = 10, { col = '#c09a98', belly = '#7a3a44', lite = '#fff4f0', ink = '#2a0a10', res = 8, Ld = [-0.45, -0.89] } = {}) { const r = C.r, Pp = CK.catmull(pts, res), N = CK.normals(Pp), n = Pp.length;
  let acc = 0; const sA = Pp.map((q, i) => (acc += i ? Math.hypot(q[0] - Pp[i - 1][0], q[1] - Pp[i - 1][1]) : 0)), ph = r() * 6;
  const W = sA.map(s => w * (0.88 + 0.12 * Math.sin(s / (w * 1.3) + ph)));
  const up = i => (N[i][0] * Ld[0] + N[i][1] * Ld[1] >= 0 ? N[i] : [-N[i][0], -N[i][1]]);
  const off = (k, a = 0, b = n - 1) => { const o = []; for (let i = a; i <= b; i++) { const u = up(i); o.push([Pp[i][0] + u[0] * W[i] * k, Pp[i][1] + u[1] * W[i] * k]); } return o; };
  const A = Pp.map((q, i) => [q[0] + N[i][0] * W[i] / 2, q[1] + N[i][1] * W[i] / 2]), B = Pp.map((q, i) => [q[0] - N[i][0] * W[i] / 2, q[1] - N[i][1] * W[i] / 2]);
  const body = D(A.concat(B.slice().reverse()), true), cid = 'co' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  let s = `<path d="${body}" fill="${col}"/><path d="${D(off(-0.36))}" fill="none" stroke="${belly}" stroke-width="${g(w * 0.5)}" opacity="0.8" stroke-linejoin="round"/>`;
  let i = 1 + Math.floor(r() * 3); while (i < n - 2) { const L = 4 + Math.floor(r() * 7), j = Math.min(n - 2, i + L); s += `<path d="${D(off(0.2, i, j))}" fill="none" stroke="${lite}" stroke-width="${g(Math.max(1.1, w * 0.2))}" stroke-linecap="round" opacity="${g(0.7 + 0.25 * r())}"/>`; if (r() < 0.12) { const q = off(0.22, i, i)[0]; s += `<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(w * 0.13)}" fill="#fff"/>`; } i = j + 5 + Math.floor(r() * 8); }
  C.raw(`<g clip-path="url(#${cid})">${s}</g><path d="${body}" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`);
  return { Pp, W }; }
// ---- a heap of small gut lying in a bowl of blood: many narrow coils packed tight, folded back and forth in short
// U-turns, laid in rows from the back of the heap to the front, each row resting on the dome of the heap (centre c on
// the blood's surface, half-width rw, height hh above the surface). The heap's body under the coils is dark red, so the
// gaps between coils read as creases; its foot sits in the blood (a wet dark meniscus, the lowest coils reddened).
// rows: how many rows; w: coil width. Returns { top(x): the heap's top y at x, foot }
function gutHeap(C, c, rw, hh, { rows = 7, w = 10, depth = 0.42, col } = {}) { const r = C.r, dome = (x, v) => { const t = Math.max(0, 1 - (x * x) / (rw * rw) - v * v * 0.9); return hh * Math.pow(t, 0.7); };
  // the heap's body: its outline from the dome's silhouette (front row) down to the surface
  const sil = []; for (let k = 0; k <= 40; k++) { const x = -rw + 2 * rw * k / 40; let top = 0; for (let v = -1; v <= 1; v += 0.1) top = Math.max(top, dome(x, v) - v * hh * depth); sil.push([c[0] + x, c[1] - top]); }
  const base = sil.concat([[c[0] + rw, c[1] + hh * 0.16], [c[0], c[1] + hh * 0.26], [c[0] - rw, c[1] + hh * 0.16]]), hid = 'gh' + C.id_();
  C.def(`<clipPath id="${hid}"><path d="${D(base, true)}"/></clipPath>`);
  C.raw(`<path d="${D(base, true)}" fill="#3a0c12" stroke="#1a0408" stroke-width="2"/>`);
  const fid = 'gf' + C.id_(); C.def(`<clipPath id="${fid}"><rect x="-10" y="-10" width="1140" height="${g(c[1] + hh * 0.18 + 10)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${fid})">`);
  for (let j = 0; j < rows; j++) { const v = -0.85 + 1.75 * j / (rows - 1), yv = c[1] + v * hh * depth;   // the row's depth line on the surface
    const half = rw * Math.sqrt(Math.max(0.05, 1 - v * v * 0.8)); let x = -half - w * 1.5;
    while (x < half) { const runs = 3 + Math.floor(r() * 3), sp = w * 1.08, len = w * (1.6 + r() * 1.4), rot = (r() - 0.5) * 2.2, cs = Math.cos(rot), sn = Math.sin(rot), pts = [];
      // a meander: parallel runs a coil's width apart joined by tight round U-turns (the way gut folds), the whole fold
      // turned a little, laid on the dome at this row
      for (let k = 0; k < runs; k++) { const xk = k * sp + (r() - 0.5) * w * 0.25, down = k % 2 === 0, lk = len * (0.7 + r() * 0.6), y0 = down ? -lk / 2 : lk / 2, y1 = -y0, bow = (r() - 0.5) * w * 0.7;
        if (k === 0) pts.push([xk, y0]);
        pts.push([xk + bow, y0 * 0.5 + y1 * 0.5]);
        if (k < runs - 1) for (let m = 0; m <= 4; m++) { const th = Math.PI * m / 4, cx = xk + sp / 2; pts.push([cx - Math.cos(th) * sp / 2, y1 + (down ? 1 : -1) * Math.sin(th) * sp * 0.55]); }
        else pts.push([xk, y1]); }
      const mx = x + (runs - 1) * sp / 2, pp = pts.map(q => { const qx = q[0] - (runs - 1) * sp / 2, qy = q[1] * 0.62, X = qx * cs - qy * sn, Y = qx * sn + qy * cs, xx = mx + X; return [c[0] + xx, yv - dome(xx, v) + Y]; });
      coil(C, pp, w * (0.92 + r() * 0.16), col || {}); x += (runs - 1) * sp + w * (0.9 + r() * 0.8); } }
  // the foot in the blood: the lowest coils reddened, a dark wet line where they meet the surface
  const rid = 'gr' + C.id_(); C.def(`<linearGradient id="${rid}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(c[1] - hh * 0.5)}" x2="0" y2="${g(c[1] + hh * 0.2)}"><stop offset="0" stop-color="#7a0a10" stop-opacity="0"/><stop offset="0.7" stop-color="#7a0a10" stop-opacity="0.55"/><stop offset="1" stop-color="#4a0408" stop-opacity="0.85"/></linearGradient>`);
  C.raw(`</g><g clip-path="url(#${hid})"><rect x="${g(c[0] - rw - 10)}" y="${g(c[1] - hh)}" width="${g(rw * 2 + 20)}" height="${g(hh * 1.5)}" fill="url(#${rid})"/></g>`);
  return { top: x => { let t = 0; for (let v = -1; v <= 1; v += 0.1) t = Math.max(t, dome(x - c[0], v) - v * hh * depth); return c[1] - t; }, sil }; }
Object.assign(module.exports, { coil, gutHeap });

// ---- batch 5 helpers
// anything drawn by fn, in the single-pass lit filter (halo, ink line, the card light's rim): for props drawn as paths
const litG = (C, fn) => { C.raw(`<g filter="url(#${litDefOr(C)})">`); fn(); C.raw('</g>'); };
module.exports.litG = litG;
// a woollen weave pattern (fine crossing hatch) to lay over a cloth's fill, clipped to it; returns its fill url
function weave(C, col = '#000', op = 0.16, s = 5) { const id = 'wv' + C.id_();
  C.def(`<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0,0L${s},0M0,${s / 2}L${s},${s / 2}" stroke="${col}" stroke-width="0.9" opacity="${op}"/><path d="M0,0L0,${s}" stroke="${col}" stroke-width="0.6" opacity="${op * 0.6}"/></pattern>`); return `url(#${id})`; }
module.exports.weave = weave;

// ---- batch 6 helpers
// a drop spindle hanging from top (the hook, where the thread is hitched), its shaft running down along unit vector dn
// for L px: a turned wooden shaft (thickest just above the whorl, tapering to both ends), a stone whorl seen a little
// from above (its lit top face, its darker rim, the shaft through its hole, incised ring), a cop of red yarn wound in a
// cone that sits on the whorl (strands following the cone's round), and the yarn's last turns spiralling up the bare
// shaft to the half-hitch at the hook. Returns { top, whorl: { c, rx, ry, t }, copTop, bot }.
function spindle(C, top, L = 220, { dn = [0, 1], wAt = 0.8, wr = 34, copH = 0.42, copW = 0.62, yarn = { col: '#a3221c', dark: '#4e0a0a', lite: '#ea8a78' } } = {}) {
  const a = Math.atan2(dn[1], dn[0]) * 180 / Math.PI - 90, wy = L * wAt, ry = wr * 0.34, th = wr * 0.36, out = {};
  P.at(C, top, a, 1, C2 => {
    // shaft: a long slender spindle of wood, widest (r 5.5) a little above the whorl
    const sh = []; for (let k = 0; k <= 20; k++) { const y = L * k / 20, t = y / L, r = t < 0.72 ? 1.8 + 3.7 * Math.pow(t / 0.72, 0.8) : 5.5 - 4 * Math.pow((t - 0.72) / 0.28, 1.2); sh.push([r, y]); }
    const shaftD = 'M' + sh.map(q => `${g(-q[0])},${g(q[1])}`).join('L') + 'L' + sh.slice().reverse().map(q => `${g(q[0])},${g(q[1])}`).join('L') + 'Z';
    C2.cel(shaftD, '#a47a48', { w: 2.6, shadow: `M0,-4L9,-4L9,${g(L + 4)}L0,${g(L + 4)}Z`, light: `M-6,-4L-2,-4L-2,${g(L + 4)}L-6,${g(L + 4)}Z`, li: 'rgba(255,236,200,0.5)', hatch: 0.1, tone: 0.1 });
    // the whorl: rim band (its side), then the lit top face with the shaft's hole and an incised ring
    const ell = (cy, rx2, ry2) => `M${g(-rx2)},${g(cy)}A${g(rx2)},${g(ry2)} 0 0 0 ${g(rx2)},${g(cy)}A${g(rx2)},${g(ry2)} 0 0 0 ${g(-rx2)},${g(cy)}Z`;
    const side = `M${g(-wr)},${g(wy)}L${g(-wr)},${g(wy + th)}A${g(wr)},${g(ry)} 0 0 0 ${g(wr)},${g(wy + th)}L${g(wr)},${g(wy)}Z`;
    C2.cel(side, '#5e564c', { w: 3, shadow: `M0,${g(wy - 4)}L${g(wr + 4)},${g(wy - 4)}L${g(wr + 4)},${g(wy + th + ry + 4)}L0,${g(wy + th + ry + 4)}Z`, light: `M${g(-wr - 2)},${g(wy)}L${g(-wr * 0.55)},${g(wy)}L${g(-wr * 0.55)},${g(wy + th + ry)}L${g(-wr - 2)},${g(wy + th + ry)}Z`, hatch: 0.25 });
    C2.cel(ell(wy, wr, ry), '#9a9284', { w: 3, shadow: `M0,${g(wy - ry)}L${g(wr + 2)},${g(wy - ry)}L${g(wr + 2)},${g(wy + ry)}L0,${g(wy + ry)}Z`, sh: 'rgba(20,8,4,0.22)', light: ell(wy - ry * 0.25, wr * 0.7, ry * 0.55), li: 'rgba(255,244,220,0.35)', hatch: 0 });
    C2.raw(`<path d="${ell(wy, wr * 0.74, ry * 0.74)}" fill="none" stroke="#3a342c" stroke-width="1.6" opacity="0.7"/>`);
    for (let k = 0; k < 10; k++) { const t = (k + 0.5) / 10 * Math.PI * 2; C2.raw(`<circle cx="${g(Math.cos(t) * wr * 0.87)}" cy="${g(wy + Math.sin(t) * ry * 0.87)}" r="1.6" fill="#2e2a24" opacity="${Math.sin(t) > -0.2 ? 0.75 : 0.45}"/>`); }
    // the cop: red yarn wound on the shaft above the whorl in a long double cone (widest at its middle, tapering to the bare shaft
    // at both ends), its wraps crossing on the slant both ways as yarn is laid on, lit on the left, shaded on the right
    const cb = wy - 3, ct = wy - L * copH, cw = wr * copW, side2 = []; for (let k = 0; k <= 16; k++) { const t = k / 16, y = cb - (cb - ct) * t, w = 4.5 + (cw - 4.5) * Math.pow(Math.sin(Math.PI * t), 0.85); side2.push([w, y]); }
    const copD = smooth([...side2.map(q => [-q[0], q[1]]), ...side2.slice().reverse().map(q => [q[0], q[1]])], true, 0.6);
    const cid = 'cop' + C.id_(); C2.def(`<clipPath id="${cid}"><path d="${copD}"/></clipPath>`);
    C2.raw(`<path d="${copD}" fill="${yarn.col}"/><g clip-path="url(#${cid})">`);
    for (const dir of [1, -1]) for (let k = -8; k < 30; k++) { const y = ct + (cb - ct) * k / 22, dy = dir * cw * 0.55;
      C2.raw(`<path d="M${g(-cw - 4)},${g(y - dy)}Q0,${g(y + 3)} ${g(cw + 4)},${g(y + dy)}" fill="none" stroke="${yarn.dark}" stroke-width="2.2" opacity="0.55"/><path d="M${g(-cw - 4)},${g(y - dy - 1.6)}Q0,${g(y + 1.4)} ${g(cw + 4)},${g(y + dy - 1.6)}" fill="none" stroke="${yarn.lite}" stroke-width="1.1" opacity="0.5"/>`); }
    C2.raw(`<path d="M${g(cw * 0.12)},${g(ct)}L${g(cw * 1.3)},${g(ct)}L${g(cw * 1.3)},${g(cb + 4)}L${g(cw * 0.22)},${g(cb + 4)}Z" fill="#200404" opacity="0.34"/><path d="M${g(-cw * 0.55)},${g(cb - (cb - ct) * 0.12)}Q${g(-cw * 0.62)},${g(cb - (cb - ct) * 0.4)} ${g(-6)},${g(ct + 10)}" fill="none" stroke="#ffd0c0" stroke-width="3" opacity="0.4"/></g>`);
    C2.raw(`<path d="${copD}" fill="none" stroke="#160404" stroke-width="2.6"/>`);
    // the yarn's last turns up the bare shaft to the half-hitch at the hook
    const sp = []; for (let k = 0; k <= 40; k++) { const t = k / 40, y = ct + 2 - (ct - 6) * t, r = 4.2 - 1.6 * t; sp.push([Math.sin(t * Math.PI * 2 * 3.2) * r, y]); }
    C2.raw(`<path d="${D(sp)}" fill="none" stroke="#1a0606" stroke-width="3.4" stroke-linecap="round"/><path d="${D(sp)}" fill="none" stroke="${yarn.col}" stroke-width="1.9" stroke-linecap="round"/>`);
    C2.raw(`<path d="M-3,9C-8,4 -6,-2 0,-1C5,0 6,6 2,10" fill="none" stroke="#1a0606" stroke-width="3.6"/><path d="M-3,9C-8,4 -6,-2 0,-1C5,0 6,6 2,10" fill="none" stroke="${yarn.col}" stroke-width="2"/>`);
  });
  const T2 = q => { const r = a * Math.PI / 180; return [top[0] + q[0] * Math.cos(r) - q[1] * Math.sin(r), top[1] + q[0] * Math.sin(r) + q[1] * Math.cos(r)]; };
  return { top, whorl: { c: T2([0, wy]), rx: wr, ry, t: th }, copTop: T2([0, wy - L * copH]), bot: T2([0, L]), at: T2 };
}
module.exports.spindle = spindle;

// a distaff: a turned stick from foot to head (card points) with a bundle of combed raw wool bound on its upper part
// by a crossing linen ribbon. The wool is a long soft hank wider than the stick, fibres running along it (fine
// strokes), wisps sagging at its foot, its lit side toward the light; the stick's carved knob shows above it (so it
// never reads as a torch). Returns { head (the knob), foot, draft: the point at the wool's foot where fibre is drawn,
// wool: its outline }.
function distaff(C, foot, head, { at = 0.55, len = 0.38, wd = 58, col = '#a82c24', dark = '#4a0c08', lite = '#f09080', rib = '#d8c8a0' } = {}) {
  const v = [head[0] - foot[0], head[1] - foot[1]], Ls = Math.hypot(v[0], v[1]), u = [v[0] / Ls, v[1] / Ls], n = [-u[1], u[0]];
  P.haft(C, foot, head, { r: 6, col: '#7a5634' });
  C.raw(`<circle cx="${g(head[0] + u[0] * 4)}" cy="${g(head[1] + u[1] * 4)}" r="9" fill="#7a5634" stroke="#1a0e06" stroke-width="3.4"/><circle cx="${g(head[0] + u[0] * 4 - 3)}" cy="${g(head[1] + u[1] * 4 - 3)}" r="3" fill="#e0c090" opacity="0.6"/>`);
  const t0 = at, t1 = at + len, Lw = Ls * len, pt = (t, s) => [foot[0] + v[0] * t + n[0] * s, foot[1] + v[1] * t + n[1] * s];
  // its outline: swelling from the foot (wide, sagging) and narrowing to the top, lumpy
  const prof = t => wd * (0.55 + 0.6 * Math.sin(Math.PI * Math.pow(t, 0.8))) * (1 - 0.25 * t);
  // its edge is a run of soft rounded lobes (fleece), not a straight-sided shape
  const R = [], Lf = []; for (let k = 0; k <= 28; k++) { const t = k / 28, lb = 1 + 0.12 * Math.abs(Math.sin(k * 1.9 + 0.7)), lb2 = 1 + 0.12 * Math.abs(Math.sin(k * 2.3 + 2.1)); R.push(pt(t0 + len * t, prof(t) * lb)); Lf.push(pt(t0 + len * t, -prof(t) * lb2)); }
  const ol = [...R, pt(t1 + 0.02, 0), ...Lf.reverse(), pt(t0 - 0.03, 0)], d = smooth(ol, true, 0.7);
  const cid = 'wl' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${col}"/><g clip-path="url(#${cid})">`);
  // fibres along the hank: long fine strokes, dark between, light on the lit side
  for (let k = 0; k < 70; k++) { const s = (C.r() * 2 - 1) * wd * 1.2, ta = t0 - 0.05 + C.r() * len * 0.5, tb = ta + len * (0.3 + C.r() * 0.4), bow = (C.r() - 0.5) * 14, lit = s * (n[0] * -0.7 + n[1] * -0.7) > 0;
    const p0 = pt(ta, s), p1 = pt(tb, s * 0.8), m = pt((ta + tb) / 2, s * 0.9 + bow);
    C.raw(`<path d="M${g(p0[0])},${g(p0[1])}Q${g(m[0])},${g(m[1])} ${g(p1[0])},${g(p1[1])}" fill="none" stroke="${C.r() < 0.45 ? dark : lit ? lite : '#d0645a'}" stroke-width="${g(0.9 + C.r() * 1.4)}" opacity="${g(0.35 + C.r() * 0.4)}"/>`); }
  // the fleece's crimp: many small curls over the hank
  for (let k = 0; k < 110; k++) { const s = (C.r() * 2 - 1) * wd, t = t0 + C.r() * len, p = pt(t, s), r = 3 + C.r() * 4, a0 = C.r() * 6.28, lit = s * (n[0] * -0.7 + n[1] * -0.7) > 0;
    C.raw(`<path d="M${g(p[0] + Math.cos(a0) * r)},${g(p[1] + Math.sin(a0) * r)}A${g(r)},${g(r)} 0 1 1 ${g(p[0] + Math.cos(a0 + 3.6) * r)},${g(p[1] + Math.sin(a0 + 3.6) * r)}" fill="none" stroke="${C.r() < 0.4 ? dark : lit ? lite : '#e08070'}" stroke-width="${g(0.9 + C.r())}" opacity="${g(0.4 + C.r() * 0.35)}"/>`); }
  // shade on the side away from the light, a soft lit side
  { const sd = n[0] * 0.7 + n[1] * 0.7 > 0 ? 1 : -1, a0 = pt(t0 - 0.1, sd * wd * 0.15), a1 = pt(t1 + 0.1, sd * wd * 0.15), b0 = pt(t0 - 0.1, sd * wd * 2), b1 = pt(t1 + 0.1, sd * wd * 2);
    C.raw(`<path d="${D([a0, a1, b1, b0], true)}" fill="#1e0404" opacity="0.38" filter="url(#soft)"/>`);
    const c0 = pt(t0, -sd * wd * 0.35), c1 = pt(t1 - 0.04, -sd * wd * 0.25), cm = pt((t0 + t1) / 2, -sd * wd * 0.6); C.raw(`<path d="M${g(c0[0])},${g(c0[1])}Q${g(cm[0])},${g(cm[1])} ${g(c1[0])},${g(c1[1])}" fill="none" stroke="#ffd8cc" stroke-width="7" opacity="0.32" stroke-linecap="round"/>`); }
  C.raw('</g>');
  C.raw(`<path d="${d}" fill="none" stroke="#1e0606" stroke-width="3.2" stroke-linejoin="round" filter="url(#rough)"/>`);
  // loose fibres standing off the hank's edge all round (it is fleece, not cloth)
  const olP = CK.catmull([...ol, ol[0]], 4); for (let i = 0; i < olP.length - 1; i += 2) { const q = olP[i], q2 = olP[i + 1], tn = [q2[0] - q[0], q2[1] - q[1]], l = Math.hypot(tn[0], tn[1]) || 1, nn = [tn[1] / l, -tn[0] / l], c = [(q[0] + ol[0][0]) / 2, 0];
    const L2 = 5 + C.r() * 9, e = [q[0] + nn[0] * L2 + tn[0] / l * (C.r() - 0.5) * 8, q[1] + nn[1] * L2 + tn[1] / l * (C.r() - 0.5) * 8];
    C.raw(`<path d="M${g(q[0])},${g(q[1])}Q${g((q[0] + e[0]) / 2 + (C.r() - 0.5) * 5)},${g((q[1] + e[1]) / 2 + (C.r() - 0.5) * 5)} ${g(e[0])},${g(e[1])}" fill="none" stroke="${C.r() < 0.5 ? lite : col}" stroke-width="${g(0.8 + C.r() * 0.9)}" opacity="0.75"/>`); }
  // the linen ribbon wound crosswise over the hank, tucked under at its edges
  for (const [ta, tb, sa] of [[0.18, 0.5, 1], [0.5, 0.82, -1], [0.32, 0.66, -1]]) { const w0 = prof(ta) * 0.98, w1 = prof(tb) * 0.98, p0 = pt(t0 + len * ta, sa * w0), p1 = pt(t0 + len * tb, -sa * w1), m = pt(t0 + len * (ta + tb) / 2, 0); const pp = [p0, [m[0] + u[0] * 3, m[1] + u[1] * 3], p1];
    C.raw(`<path d="${D(pp)}" fill="none" stroke="#2a1c10" stroke-width="7.5" stroke-linecap="round"/><path d="${D(pp)}" fill="none" stroke="${rib}" stroke-width="4.6" stroke-linecap="round"/>`); }
  // wisps sagging from its foot
  for (let k = 0; k < 7; k++) { const s = (k / 6 - 0.5) * wd * 1.1, p0 = pt(t0 + 0.01, s), p1 = [p0[0] + (C.r() - 0.5) * 10, p0[1] + 14 + C.r() * 16];
    C.raw(`<path d="M${g(p0[0])},${g(p0[1])}Q${g(p0[0] + s * 0.1)},${g(p0[1] + 8)} ${g(p1[0])},${g(p1[1])}" fill="none" stroke="${k % 2 ? col : lite}" stroke-width="${g(1.2 + C.r())}" opacity="0.7"/>`); }
  return { head, foot, draft: pt(t0 + 0.02, wd * 0.2), wool: ol, pt }; }
module.exports.distaff = distaff;

// a still candle flame at p (the wick's tip): a tall calm teardrop (no flicker), blue at its root, a pale core, an
// orange body, a soft glow round it; k its scale. glow: the glow's radius (0 for none)
function flame(C, p, k = 1, { glow = 90 } = {}) {
  if (glow) C.raw(`<circle cx="${g(p[0])}" cy="${g(p[1] - 14 * k)}" r="${g(glow)}" fill="${C.rad('rgba(255,200,120,0.42)', 'rgba(255,160,60,0)', 0.5, 0.5, 0.5)}"/>`);
  const tear = (h, w, dy = 0) => `M${g(p[0])},${g(p[1] - h * k + dy)}C${g(p[0] + w * 0.5 * k)},${g(p[1] - h * 0.55 * k + dy)} ${g(p[0] + w * k)},${g(p[1] - 2 * k + dy)} ${g(p[0])},${g(p[1] + 4 * k + dy)}C${g(p[0] - w * k)},${g(p[1] - 2 * k + dy)} ${g(p[0] - w * 0.5 * k)},${g(p[1] - h * 0.55 * k + dy)} ${g(p[0])},${g(p[1] - h * k + dy)}Z`;
  C.raw(`<path d="${tear(34, 9)}" fill="#e8822a" stroke="#5a2a08" stroke-width="1.4"/><path d="${tear(24, 6, -1)}" fill="#ffd27a"/><path d="${tear(15, 3.6, -2)}" fill="#fff6dc"/><ellipse cx="${g(p[0])}" cy="${g(p[1] + 1 * k)}" rx="${g(4 * k)}" ry="${g(3 * k)}" fill="#4a6ad0" opacity="0.75"/>`); }
module.exports.flame = flame;
// a wax candle standing on a surface at base (its foot's centre), h tall and w wide, leaning lean degrees: the round
// wax body lit on the left and shaded on the right, a melted cup at its top with a raised rim, drips of wax running down
// from the rim and a little pool of wax spread round its foot, a black wick; lit: its still flame. Returns the wick's tip.
function candle(C, base, h, w, { lean = 0, lit = true, col = '#e6dcc4', glow = 90, drips = 3, pool = 1 } = {}) { let wick;
  if (pool) C.raw(`<ellipse cx="${g(base[0])}" cy="${g(base[1])}" rx="${g(w * 0.9 * pool)}" ry="${g(w * 0.22 * pool)}" fill="${col}" stroke="#2a2016" stroke-width="2.2"/><ellipse cx="${g(base[0] - w * 0.2)}" cy="${g(base[1] - 1.5)}" rx="${g(w * 0.4 * pool)}" ry="${g(w * 0.08 * pool)}" fill="#fff8e8" opacity="0.55"/>`);
  P.at(C, base, lean, 1, C2 => { const r = w / 2, e = r * 0.3, top = -h;
    const body = `M${g(-r)},${g(-e * 0.2)}L${g(-r)},${g(top)}A${g(r)},${g(e)} 0 0 0 ${g(r)},${g(top)}L${g(r)},${g(-e * 0.2)}A${g(r)},${g(e)} 0 0 1 ${g(-r)},${g(-e * 0.2)}Z`;
    C2.cel(body, col, { w: 2.8, shadow: `M${g(r * 0.25)},${g(top - 10)}L${g(r + 4)},${g(top - 10)}L${g(r + 4)},4L${g(r * 0.25)},4Z`, sh: 'rgba(60,40,20,0.35)', light: `M${g(-r * 0.75)},${g(top)}L${g(-r * 0.4)},${g(top)}L${g(-r * 0.4)},0L${g(-r * 0.75)},0Z`, li: 'rgba(255,252,240,0.6)', hatch: 0.08, tone: 0.1 });
    // the melted cup: a dished top, its rim raised and uneven
    C2.raw(`<ellipse cx="0" cy="${g(top)}" rx="${g(r - 1)}" ry="${g(e)}" fill="#f6eedc" stroke="#2a2016" stroke-width="2"/><ellipse cx="${g(r * 0.1)}" cy="${g(top + e * 0.2)}" rx="${g(r * 0.62)}" ry="${g(e * 0.55)}" fill="#cfc2a2"/>`);
    for (let k = 0; k < drips; k++) { const x = -r * 0.7 + (k + 0.4) * (1.4 * r / drips) + (C.r() - 0.5) * 4, L = h * (0.15 + C.r() * 0.35), dw = 3 + C.r() * 2;
      C2.raw(`<path d="M${g(x - dw)},${g(top + e * 0.6)}L${g(x - dw * 0.8)},${g(top + L)}A${g(dw)},${g(dw * 1.1)} 0 0 0 ${g(x + dw * 0.8)},${g(top + L)}L${g(x + dw)},${g(top + e * 0.6)}Z" fill="#f4ecd8" stroke="#3a2c1a" stroke-width="1.4"/><path d="M${g(x - dw * 0.4)},${g(top + e)}L${g(x - dw * 0.4)},${g(top + L - 2)}" stroke="#fffaf0" stroke-width="1.2" opacity="0.7"/>`); }
    C2.raw(`<path d="M0,${g(top + e * 0.1)}Q1.5,${g(top - 6)} -0.5,${g(top - 12)}" fill="none" stroke="#120a06" stroke-width="2.4" stroke-linecap="round"/>`);
    wick = [0, top - 12]; });
  const a = lean * Math.PI / 180; wick = [base[0] + wick[0] * Math.cos(a) - wick[1] * Math.sin(a), base[1] + wick[0] * Math.sin(a) + wick[1] * Math.cos(a)];
  if (lit) flame(C, wick, Math.max(0.8, w / 26), { glow });
  return wick; }
module.exports.candle = candle;

// ---- batch 7 helpers
// hy.foe's own frame as functions, so a foe can be redrawn bent (Collapse): T(p) maps a body point of the foe's local
// frame (feet at 0, 600 tall) to the card, Hd(p) a hood point (the head turn applied). Same maths as hy.foe (4-decimal
// scale), checked against its measured outline by the caller.
function foeMap(pose, at, h, flip = false) { const Q = hy.FOE_POSES[pose], s = h / 600, th = -Q.lean * Math.PI / 180, hip = [0, -200], sq = Q.kneel ? 0.72 : Q.squash || 1, neck = [0, -470], ht = -Q.head * Math.PI / 180;
  const rot = (p, t, o) => { const d = [p[0] - o[0], p[1] - o[1]]; return [o[0] + d[0] * Math.cos(t) - d[1] * Math.sin(t), o[1] + d[0] * Math.sin(t) + d[1] * Math.cos(t)]; };
  const Tl = p => { const k = Math.max(0, Math.min(1, -p[1] / 200)); const q = rot(p, th * k, hip); return [q[0], q[1] * sq]; };
  const card = p => [at[0] + p[0] * s * (flip ? -1 : 1), at[1] + p[1] * s];
  return { Q, s, T: p => card(Tl(p)), Hd: p => card(Tl(rot(p, ht, neck))) }; }
// a tapered tube's outline (card points) through a polyline with radii r[i]: for redrawing a foe's arm as points that
// can be warped
function tube(pts, r, n = 10) { const L = [], Rr = [], k = pts.length;
  for (let i = 0; i < k; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(k - 1, i + 1)], u = norm([b[0] - a[0], b[1] - a[1]]), nn = [-u[1], u[0]]; L.push([pts[i][0] + nn[0] * r[i], pts[i][1] + nn[1] * r[i]]); Rr.push([pts[i][0] - nn[0] * r[i], pts[i][1] - nn[1] * r[i]]); }
  const cap = (c, u, rr, sgn) => { const out = []; const a0 = Math.atan2(u[1], u[0]); for (let j = 1; j < n; j++) { const a = a0 + sgn * (Math.PI / 2 - Math.PI * j / n); out.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); } return out; };
  const uE = norm([pts[k - 1][0] - pts[k - 2][0], pts[k - 1][1] - pts[k - 2][1]]), uS = norm([pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]]);
  return [...L, ...cap(pts[k - 1], uE, r[k - 1], 1), ...Rr.reverse(), ...cap(pts[0], uS, r[0], 1)]; }
module.exports.foeMap = foeMap; module.exports.tube = tube;
// ---- a crow in flight at p, heading along a degrees (screen), k its size (about 90 px wingspan at k = 1), flap -1..1
// (wings down .. up). Built as a bird, not a glyph: a body with a lit back, a head and heavy beak, a wedge tail, and two
// wings with fingered primaries; the far wing drawn behind the body and darker, the near wing over it. Its own ink line
// and a thin rim of the card's light along its upper edges.
function crow(C, p, a = 0, k = 1, flap = 0.6, { col = '#1a161c', lite } = {}) { const L = lite || C.pal[3], fl = Math.abs(a) > 90 && Math.abs(a) < 270;
  // flying leftward: mirror the bird vertically in its frame so its back stays up
  P.at(C, p, a, k, C2 => { const sy = fl ? -1 : 1;
    C2.raw(`<g transform="scale(1,${sy})">`);
    const wing = (up, s) => { const y = v => v * up * s; return [[9, -3], [4, y(-16)], [-1, y(-34)], [-6, y(-50)], [-9, y(-58)], [-13, y(-53)], [-16, y(-60)], [-20, y(-52)], [-24, y(-56)], [-27, y(-47)], [-30, y(-49)], [-31, y(-39)], [-24, y(-26)], [-16, y(-12)], [-10, -2]]; };
    const far = wing(flap >= 0 ? 1 : -1, 0.72 * Math.max(0.35, Math.abs(flap))).map(q => [q[0] + 4, q[1] - 3]), near = wing(flap >= 0 ? 1 : -1, Math.max(0.35, Math.abs(flap)));
    const body = [[-22, -3], [-8, -8], [8, -8], [18, -7], [24, -9], [30, -7], [42, -4], [31, -1], [26, 2], [14, 6], [-4, 6], [-20, 3]];
    const tail = [[-18, -3], [-40, -9], [-46, -1], [-41, 6], [-18, 3]];
    C2.raw(`<path d="${smooth(far, true, 0.35)}" fill="#0e0b10" stroke="#060408" stroke-width="2.4" stroke-linejoin="round"/>`);
    C2.raw(`<path d="${D(tail, true)}" fill="${col}" stroke="#060408" stroke-width="2.4" stroke-linejoin="round"/><path d="${smooth(body, true, 0.4)}" fill="${col}" stroke="#060408" stroke-width="2.4" stroke-linejoin="round"/>`);
    C2.raw(`<path d="M31,-6 L43,-4 L31,-2 Z" fill="#3a3436" stroke="#060408" stroke-width="1.2"/><circle cx="25" cy="-5" r="1.6" fill="${L}" opacity="0.9"/>`);
    C2.raw(`<path d="${smooth(near, true, 0.35)}" fill="${col}" stroke="#060408" stroke-width="2.4" stroke-linejoin="round"/>`);
    // the light along the leading edge of the near wing and the back, a few feather lines on the wing
    C2.raw(`<path d="${smooth(near.slice(0, 5), false, 0.4)}" fill="none" stroke="${L}" stroke-width="1.6" opacity="0.55"/><path d="M-6,-7 Q8,-11 24,-10" fill="none" stroke="${L}" stroke-width="1.4" opacity="0.4"/>`);
    for (const t of [0.35, 0.55, 0.75]) { const i = Math.round(t * 8) + 3, q = near[i], r0 = [(near[0][0] + near[14][0]) / 2, (near[0][1] + near[14][1]) / 2]; C2.raw(`<path d="M${g(r0[0] + (q[0] - r0[0]) * 0.45)},${g(r0[1] + (q[1] - r0[1]) * 0.45)}L${g(q[0] - (q[0] - r0[0]) * 0.08)},${g(q[1] - (q[1] - r0[1]) * 0.08)}" stroke="#3c3640" stroke-width="1.3"/>`); }
    C2.raw('</g>'); }); }
module.exports.crow = crow;

// ---- batch 8 helpers
// a round metal rod from a to b, w thick: ink outline, base tone, the shadow side (lower-left, away from the card's
// light) and a lit streak on the upper-right side, a few dents of wear. col/dark/lite: the metal's tones
function rod(C, a, b, w = 8, { col = '#a8823a', dark = '#5a3e14', lite = '#f6e0a0', ink = '#160d04' } = {}) {
  const u = norm([b[0] - a[0], b[1] - a[1]]); let n = [-u[1], u[0]]; if (n[0] - n[1] < 0) n = [-n[0], -n[1]];   // n: toward the light (upper right)
  const o = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k], h = w / 2;
  C.raw(`<path d="${D([o(a, h), o(b, h), o(b, -h), o(a, -h)], true)}" fill="${col}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="${D([o(a, -h * 0.55), o(b, -h * 0.55)])}" stroke="${dark}" stroke-width="${g(w * 0.42)}" opacity="0.8"/>`
    + `<path d="${D([o(a, h * 0.38), o(b, h * 0.38)])}" stroke="${lite}" stroke-width="${g(Math.max(1.2, w * 0.2))}" opacity="0.85"/>`); }
module.exports.rod = rod;
// a clock's dial seen face on at c, radius r: a brass bezel (inked, lit along its upper right, shaded lower left, a
// bevel line), a cream enamel plate darkening to its rim, an incised chapter ring with twelve hour strokes (the quarters
// doubled) and no numerals, the two blued-steel hands (spade-ended hour, long minute) at the given angles (degrees,
// screen: -90 is twelve), a centre boss. Returns { c, r, plate } (plate: the enamel's radius)
function dial(C, c, r, { hour = 140, minute = 32, col = '#b8913f' } = {}) {
  const [x, y] = c, pl = r * 0.84, gid = 'dl' + C.id_(), P2 = (a, k) => [x + Math.cos(a * Math.PI / 180) * k, y + Math.sin(a * Math.PI / 180) * k];
  C.def(`<radialGradient id="${gid}" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="#efe4c4"/><stop offset="0.75" stop-color="#d4c39a"/><stop offset="1" stop-color="#9c8a62"/></radialGradient>`);
  let s = `<circle cx="${g(x)}" cy="${g(y)}" r="${g(r)}" fill="${col}" stroke="#160d04" stroke-width="3.5"/>`
    + `<path d="M${g(x - r * 0.97 * Math.cos(0.7))},${g(y + r * 0.97 * Math.sin(0.7))} A${g(r * 0.97)},${g(r * 0.97)} 0 0 1 ${g(x + r * 0.97 * Math.cos(0.7))},${g(y + r * 0.97 * Math.sin(0.7))}" fill="none" stroke="#5a3e14" stroke-width="${g(r * 0.07)}" opacity="0.7"/>`
    + `<path d="M${g(x - r * 0.95)},${g(y - r * 0.1)} A${g(r * 0.95)},${g(r * 0.95)} 0 0 1 ${g(x + r * 0.5)},${g(y - r * 0.82)}" fill="none" stroke="#fbe8a8" stroke-width="${g(r * 0.035)}" opacity="0.75"/>`
    + `<circle cx="${g(x)}" cy="${g(y)}" r="${g(pl + 3)}" fill="none" stroke="#3a2808" stroke-width="2.4"/>`
    + `<circle cx="${g(x)}" cy="${g(y)}" r="${g(pl)}" fill="url(#${gid})" stroke="#160d04" stroke-width="2"/>`
    + `<circle cx="${g(x)}" cy="${g(y)}" r="${g(pl * 0.9)}" fill="none" stroke="#5a4a2c" stroke-width="1.4" opacity="0.8"/><circle cx="${g(x)}" cy="${g(y)}" r="${g(pl * 0.68)}" fill="none" stroke="#5a4a2c" stroke-width="1.4" opacity="0.8"/>`;
  for (let h = 0; h < 12; h++) { const a = h * 30 - 90, q = h % 3 === 0 ? [-2.2, 2.2] : [0];
    for (const d of q) { const a2 = a + d, p0 = P2(a2, pl * 0.7), p1 = P2(a2, pl * 0.88); s += `<path d="${D([p0, p1])}" stroke="#2a1c0c" stroke-width="${g(r * 0.028)}" stroke-linecap="round"/><path d="${D([P2(a2 + 0.6, pl * 0.7), P2(a2 + 0.6, pl * 0.88)])}" stroke="#fff6e0" stroke-width="1" opacity="0.6"/>`; } }
  for (let m = 0; m < 60; m++) if (m % 5) { const a = m * 6 - 90; s += `<path d="${D([P2(a, pl * 0.84), P2(a, pl * 0.88)])}" stroke="#3a2c14" stroke-width="1.3" opacity="0.75"/>`; }
  // the hands: a long tapering minute hand, a shorter hour hand with a pierced spade near its tip
  const hand = (a, L, w, spade) => { const u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], n = [-u[1], u[0]], q = (k, o) => [x + u[0] * k + n[0] * o, y + u[1] * k + n[1] * o];
    let out = `<path d="${D([q(-L * 0.18, -w * 0.5), q(L * 0.6, -w * 0.45), spade ? q(L * 0.66, -w * 1.5) : q(L * 0.8, -w * 0.3), q(L, 0), spade ? q(L * 0.66, w * 1.5) : q(L * 0.8, w * 0.3), q(L * 0.6, w * 0.45), q(-L * 0.18, w * 0.5)], true)}" fill="#1c2232" stroke="#06080c" stroke-width="1.6" stroke-linejoin="round"/>`;
    if (spade) out += `<circle cx="${g(q(L * 0.72, 0)[0])}" cy="${g(q(L * 0.72, 0)[1])}" r="${g(w * 0.55)}" fill="#d8c8a0"/>`;
    return out + `<path d="${D([q(0, -w * 0.3), q(L * 0.9, -w * 0.12)])}" stroke="#8a9ab8" stroke-width="1.2" opacity="0.8"/>`; };
  s += hand(hour, pl * 0.56, r * 0.05, true) + hand(minute, pl * 0.82, r * 0.035, false)
    + `<circle cx="${g(x)}" cy="${g(y)}" r="${g(r * 0.06)}" fill="${col}" stroke="#160d04" stroke-width="1.6"/><circle cx="${g(x - r * 0.015)}" cy="${g(y - r * 0.02)}" r="${g(r * 0.02)}" fill="#fff0c0"/>`;
  C.raw(s); return { c, r, plate: pl }; }
module.exports.dial = dial;
// a whip's lash along pts (from the handle's top to the tip, card points): a plaited leather tube tapering from w0 to
// w1, inked, its shaded underside and a lit streak along its upper side, the plait shown as short slanted strokes that
// alternate across it; at the tip a pale frayed cracker (a few loose threads) whipping on past the end
function lash(C, pts, w0 = 9, w1 = 2.4, { col = '#6a4426', dark = '#2e1a0c', lite = '#d8aa78', ink = '#140a04' } = {}) {
  const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), n = Pp.length, W = i => (w0 + (w1 - w0) * Math.pow(i / (n - 1), 0.8)) / 2;
  const L = Pp.map((q, i) => [q[0] + N[i][0] * W(i), q[1] + N[i][1] * W(i)]), Rr = Pp.map((q, i) => [q[0] - N[i][0] * W(i), q[1] - N[i][1] * W(i)]);
  const up = i => (N[i][1] < 0 ? 1 : -1);   // which normal side faces up (toward the light)
  let s = `<path d="${D([...L, ...Rr.reverse()], true)}" fill="${col}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
  s += `<path d="${D(Pp.map((q, i) => [q[0] - N[i][0] * W(i) * 0.5 * up(i), q[1] - N[i][1] * W(i) * 0.5 * up(i)]))}" fill="none" stroke="${dark}" stroke-width="${g(w0 * 0.3)}" opacity="0.7"/>`;
  s += `<path d="${D(Pp.map((q, i) => [q[0] + N[i][0] * W(i) * 0.45 * up(i), q[1] + N[i][1] * W(i) * 0.45 * up(i)]))}" fill="none" stroke="${lite}" stroke-width="1.3" opacity="0.75"/>`;
  let acc = 0; for (let i = 1; i < n - 1; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); if (acc < 8) continue; acc = 0;
    const w = W(i) * 0.9, t = [Pp[i + 1][0] - Pp[i - 1][0], Pp[i + 1][1] - Pp[i - 1][1]], tl = Math.hypot(t[0], t[1]) || 1, u = [t[0] / tl, t[1] / tl], k = (i % 2 ? 1 : -1) * w * 0.7;
    s += `<path d="M${g(Pp[i][0] + N[i][0] * w - u[0] * k)},${g(Pp[i][1] + N[i][1] * w - u[1] * k)}L${g(Pp[i][0] - N[i][0] * w + u[0] * k)},${g(Pp[i][1] - N[i][1] * w + u[1] * k)}" stroke="${dark}" stroke-width="1.2" opacity="0.65"/>`; }
  const e = Pp[n - 1], d = [Pp[n - 1][0] - Pp[n - 3][0], Pp[n - 1][1] - Pp[n - 3][1]], dl = Math.hypot(d[0], d[1]) || 1, u = [d[0] / dl, d[1] / dl], nn = [-u[1], u[0]];
  for (const [k, b, Ln] of [[-1, -0.5, 26], [0, 0.4, 32], [1, 0.9, 22], [0.5, -0.9, 18]]) { const q1 = [e[0] + u[0] * Ln * 0.5 + nn[0] * k * 5, e[1] + u[1] * Ln * 0.5 + nn[1] * k * 5], q2 = [e[0] + u[0] * Ln + nn[0] * (k * 7 + b * 6), e[1] + u[1] * Ln + nn[1] * (k * 7 + b * 6)];
    s += `<path d="M${g(e[0])},${g(e[1])}Q${g(q1[0])},${g(q1[1])} ${g(q2[0])},${g(q2[1])}" fill="none" stroke="#e8dcc0" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>`; }
  C.raw(s); return Pp; }
module.exports.lash = lash;

// ---- batch 9 helpers
// a large black flight feather with its point at P, the shaft running along unit vector u (point -> tip), bowing a little
// toward the trailing side. cal: the bare quill's length; L: the vane's length; w: the broad vane's width (the leading
// vane is about half as wide). The bare quill is pale, translucent horn; the vanes are made of separate barbs (each a
// slightly curved stroke from the shaft out to the edge, angled toward the tip), with two splits where the barbs have
// parted and a fringe of downy afterfeather at the vane's foot; a cool sheen along the lit barbs. blood: 0..1, how far up
// the shaft (as a fraction of cal + L) blood has climbed (red inside the hollow quill, staining the barbs near the
// shaft and fading). Returns { P, u, n, at(s) (a point on the shaft s px from the point), calTop, tip }.
function quillFeather(C, P, u, { cal = 110, L = 330, w = 70, blood = 0, side = 1, seed = 1 } = {}) {
  const r = C.r, n = [-u[1] * side, u[0] * side], T = cal + L, bow = 0.06 * L;
  const at = s => { const k = Math.max(0, (s - cal) / L), b = Math.sin(Math.PI * k) * bow; return [P[0] + u[0] * s + n[0] * b, P[1] + u[1] * s + n[1] * b]; };
  const tan = s => { const a = at(Math.max(0, s - 2)), b = at(Math.min(T, s + 2)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // vane half-widths along the vane: k 0 at its foot .. 1 at the tip; the broad vane on +n (trailing), the narrow on -n
  const wb = k => w * (k < 0.12 ? 0.55 + 3.75 * k : 1) * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, k - 0.5) / 0.5, 2)), 0.5);
  const wn = k => wb(k) * 0.46;
  const kb = Math.max(0, (blood * T - cal) / L);   // how far up the vane the blood has come (0..1)
  const NB = 64, splits = [0.36 + r() * 0.05, 0.64 + r() * 0.05];
  // each barb: from the shaft out and toward the tip (about 40 degrees), its length varied a little (a ragged edge)
  const barbs = (sgn, fw) => { const out = []; for (let i = 0; i <= NB; i++) { const k = i / NB, sp = cal + k * L, p = at(sp), t = tan(sp), m = [-t[1] * side, t[0] * side], ww = fw(k) * (0.92 + r() * 0.12), sw = ww * 0.85;
    out.push({ k, p, e: [p[0] + m[0] * ww * sgn + t[0] * sw, p[1] + m[1] * ww * sgn + t[1] * sw], c: [p[0] + m[0] * ww * 0.6 * sgn + t[0] * sw * 0.25, p[1] + m[1] * ww * 0.6 * sgn + t[1] * sw * 0.25], ww }); } return out; };
  const BB = barbs(1, wb), BN = barbs(-1, wn), shaft = Array.from({ length: 41 }, (_, i) => at(cal + i * L / 40));
  let s = '';
  // the vane bodies: dark, the outline through the barb ends (ragged), the broad vane's outline broken at the splits
  for (const Bs of [BB, BN]) s += `<path d="${D([...shaft, ...Bs.map(b => b.e).reverse()], true)}" fill="#18181e" stroke="#050506" stroke-width="2.4" stroke-linejoin="round"/>`;
  // blood soaking up the barbs beside the shaft (higher near the shaft, lower at the edges)
  // the barbs themselves: alternate lit and dark strokes; the lit vane lighter
  for (const [Bs, sgn] of [[BB, 1], [BN, -1]]) Bs.forEach((b, i) => { if (b.ww < 3) return; const k = b.k; let gap = false; for (const q of splits) if (sgn > 0 && Math.abs(k - q) < 0.014) gap = true;
    if (gap) { s += `<path d="M${g(b.p[0])},${g(b.p[1])} Q${g(b.c[0])},${g(b.c[1])} ${g(b.e[0])},${g(b.e[1])}" fill="none" stroke="#c8beb0" stroke-width="3.2" opacity="0.5"/>`; return; }
    const lite = sgn > 0 ? (i % 2 ? '#5a6278' : '#2a2e3a') : (i % 2 ? '#40465a' : '#22242e');
    s += `<path d="M${g(b.p[0])},${g(b.p[1])} Q${g(b.c[0])},${g(b.c[1])} ${g(b.e[0])},${g(b.e[1])}" fill="none" stroke="${lite}" stroke-width="${i % 2 ? 2 : 1.4}" opacity="0.9"/>`;
    const fr = Math.max(0, Math.min(1, (kb + 0.22 - k) / 0.22));   // the share of this barb (from the shaft) the blood has reached
    if (fr > 0.02) { const e2 = [b.p[0] + (b.e[0] - b.p[0]) * fr, b.p[1] + (b.e[1] - b.p[1]) * fr], c2 = [b.p[0] + (b.c[0] - b.p[0]) * fr, b.p[1] + (b.c[1] - b.p[1]) * fr];
      s += `<path d="M${g(b.p[0])},${g(b.p[1])} Q${g(c2[0])},${g(c2[1])} ${g(e2[0])},${g(e2[1])}" fill="none" stroke="${i % 2 ? '#c0281c' : '#7a0e0a'}" stroke-width="${i % 2 ? 2.4 : 1.8}" opacity="0.95"/>`; } });
  // a cool sheen across the broad vane
  { const a = at(cal + L * 0.3), b = at(cal + L * 0.66); s += `<path d="M${g(a[0] + n[0] * w * 0.5)},${g(a[1] + n[1] * w * 0.5)} L${g(b[0] + n[0] * w * 0.5)},${g(b[1] + n[1] * w * 0.5)}" stroke="#b4c0dc" stroke-width="${g(w * 0.26)}" stroke-linecap="round" opacity="0.12"/>`; }
  // the downy afterfeather at the vane's foot: soft grey wisps off both sides of the shaft
  for (let i = 0; i < 16; i++) { const sp = cal + (r() * 0.07 - 0.03) * L, p = at(sp), t = tan(sp), m = [-t[1] * side, t[0] * side], sg = i % 2 ? 1 : -1, l = 14 + r() * 20;
    const e = [p[0] + m[0] * l * sg - t[0] * l * 0.35, p[1] + m[1] * l * sg - t[1] * l * 0.35];
    s += `<path d="M${g(p[0])},${g(p[1])} Q${g((p[0] + e[0]) / 2 + t[0] * 6)},${g((p[1] + e[1]) / 2 + t[1] * 6)} ${g(e[0])},${g(e[1])}" fill="none" stroke="${kb > 0 && i % 3 ? '#8a3a30' : '#9a96a0'}" stroke-width="1.3" opacity="0.8"/>`; }
  // the shaft (rachis) over the vanes: pale, tapering to the tip, red inside it as far as the blood has climbed
  const rach = Array.from({ length: 21 }, (_, i) => at(cal * 0.9 + i * (T - cal * 0.9) / 20));
  s += `<path d="${D(rach)}" fill="none" stroke="#060608" stroke-width="7" stroke-linecap="round"/><path d="${D(rach)}" fill="none" stroke="#d8d0c0" stroke-width="4.2" stroke-linecap="round"/>`;
  if (kb > 0) { const rr = Array.from({ length: 11 }, (_, i) => at(cal * 0.9 + i * (Math.min(T, blood * T + L * 0.1) - cal * 0.9) / 10)); s += `<path d="${D(rr)}" fill="none" stroke="#b01c14" stroke-width="2.6" stroke-linecap="round"/>`; }
  // the bare quill: translucent horn, widest at the vane's foot, the point cut; blood inside it up to its height
  const q0 = at(0), q1 = at(cal), m0 = [-u[1], u[0]], qw = 10.5;
  const qa = at(Math.min(cal * 0.5, 26)), quill = [[q0[0] + m0[0] * 1.6, q0[1] + m0[1] * 1.6], [qa[0] + m0[0] * qw * 0.7, qa[1] + m0[1] * qw * 0.7], [q1[0] + m0[0] * qw, q1[1] + m0[1] * qw], [q1[0] - m0[0] * qw, q1[1] - m0[1] * qw], [qa[0] - m0[0] * qw * 0.7, qa[1] - m0[1] * qw * 0.7], [q0[0] - m0[0] * 1.6, q0[1] - m0[1] * 1.6]];
  s += `<path d="${D(quill, true)}" fill="#e6dcc4" stroke="#140c04" stroke-width="2.2" stroke-linejoin="round"/>`;
  if (blood > 0) { const bh = Math.min(cal, blood * T), b1 = at(bh), wq = qw * 0.32; s += `<path d="M${g(q0[0])},${g(q0[1])} L${g(b1[0])},${g(b1[1])}" stroke="#a0140e" stroke-width="${g(wq * 2)}" stroke-linecap="round" opacity="0.88"/>`; }
  s += `<path d="M${g(q0[0] - m0[0] * 1)},${g(q0[1] - m0[1] * 1)} L${g(q1[0] - m0[0] * qw * 0.55)},${g(q1[1] - m0[1] * qw * 0.55)}" stroke="#fffaf0" stroke-width="1.4" opacity="0.85"/>`;
  C.raw(s);
  return { P, u, n, at, calTop: q1, tip: at(T) }; }
module.exports.quillFeather = quillFeather;
// a knot tied in a cord at p, the cord running along a degrees, w the cord's width: an overhand knot seen from the side, a
// lump only a little thicker than the cord (never a bead): its body, the strand that crosses it diagonally (with a
// shaded edge), the tail of the bight just showing on its upper side; lit along its top. kind 2: a double knot (two
// lumps touching). lit: being read (a pale glow round it, the cord's colour warmed)
function cordKnot(C, p, a, w, { col = '#3e2c40', dark = '#140a16', lite = '#9a7aa0', kind = 1, lit = false } = {}) {
  const ink = '#08040a', one = (dx) => { const L = w * 1.55, Hh = w * 0.98;
    return `<path d="M${g(dx - L)},0 C${g(dx - L)},${g(-Hh * 1.1)} ${g(dx + L)},${g(-Hh * 1.15)} ${g(dx + L)},0 C${g(dx + L)},${g(Hh * 1.05)} ${g(dx - L)},${g(Hh * 1.1)} ${g(dx - L)},0Z" fill="${col}" stroke="${ink}" stroke-width="2"/>`
      + `<path d="M${g(dx - L * 0.7)},${g(-Hh * 0.75)} C${g(dx - L * 0.1)},${g(-Hh * 0.4)} ${g(dx + L * 0.1)},${g(Hh * 0.4)} ${g(dx + L * 0.6)},${g(Hh * 0.8)}" fill="none" stroke="${ink}" stroke-width="2.2"/>`
      + `<path d="M${g(dx - L * 0.62)},${g(-Hh * 0.88)} C${g(dx - L * 0.05)},${g(-Hh * 0.55)} ${g(dx + L * 0.15)},${g(Hh * 0.25)} ${g(dx + L * 0.66)},${g(Hh * 0.62)}" fill="none" stroke="${lite}" stroke-width="1.4" opacity="0.8"/>`
      + `<path d="M${g(dx + L * 0.15)},${g(-Hh * 0.95)} q${g(L * 0.35)},${g(-Hh * 0.5)} ${g(L * 0.7)},${g(-Hh * 0.1)}" fill="none" stroke="${ink}" stroke-width="1.8"/>`
      + `<path d="M${g(dx - L * 0.8)},${g(Hh * 0.35)} Q${g(dx)},${g(Hh * 0.95)} ${g(dx + L * 0.5)},${g(Hh * 0.55)}" fill="none" stroke="${dark}" stroke-width="${g(w * 0.35)}" opacity="0.7"/>`; };
  let s = lit ? `<circle cx="0" cy="0" r="${g(w * 3.6)}" fill="#fff0c8" opacity="0.55" filter="url(#soft)"/>` : '';
  s += kind === 2 ? one(-w * 1.25) + one(w * 1.25) : one(0);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})">${s}</g>`); }
module.exports.cordKnot = cordKnot;

// ---- batch 10 helpers
// a heavy board table seen a little from above: the top (planks running its length, their seams dark with a lit lip,
// the grain in thin wavering strokes, a knot or two), a thick lit front edge and the dark front below it running off
// the frame (bottom). Returns { at(u, t): the top surface at u 0 left .. 1 right and t 0 far .. 1 near, yFar, yNear }.
function boardTable(C, x0, x1, yFar, yNear, { thick = 24, bottom = 650, col = '#6e4c2e', inset = 46, planks = 4 } = {}) { const r = C.r;
  const at = (u, t) => { const xa = x0 + inset * (1 - t), xb = x1 - inset * (1 - t); return [xa + (xb - xa) * u, yFar + (yNear - yFar) * t]; };
  const top = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)];
  C.cel(D(top, true), col, { w: 5, shadow: D([at(0, 0), at(1, 0), at(1, 0.22), at(0, 0.3)], true), sh: 'rgba(18,8,2,0.4)', hatch: 0.12, tone: 0.2 });
  let s = '';
  // the grain: thin wavering strokes along each plank
  for (let k = 0; k < planks; k++) for (let j = 0; j < 4; j++) { const t = (k + 0.15 + j * 0.2 + r() * 0.08) / planks, u0 = r() * 0.3, u1 = 0.55 + r() * 0.45, pts = [];
    for (let m = 0; m <= 10; m++) { const u = u0 + (u1 - u0) * m / 10, p = at(u, t); pts.push([p[0], p[1] + Math.sin(m * 1.3 + k * 2 + j) * 1.4]); }
    s += `<path d="${D(pts)}" fill="none" stroke="#2a1608" stroke-width="1.1" opacity="${g(0.28 + r() * 0.2)}"/>`; }
  // the seams between planks: dark, with the lit lip of the next plank's edge just nearer
  for (let k = 1; k < planks; k++) { const t = k / planks, a = at(0, t), b = at(1, t), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (r() - 0.5) * 2];
    s += `<path d="M${g(a[0])},${g(a[1])} Q${g(m[0])},${g(m[1])} ${g(b[0])},${g(b[1])}" fill="none" stroke="#1a0c04" stroke-width="2.6"/><path d="M${g(a[0])},${g(a[1] + 2.6)} Q${g(m[0])},${g(m[1] + 2.6)} ${g(b[0])},${g(b[1] + 2.6)}" fill="none" stroke="#c89a68" stroke-width="1.2" opacity="0.55"/>`; }
  // knots: a dark eye with the grain rings round it
  for (let k = 0; k < 2; k++) { const p = at(0.2 + 0.55 * k + r() * 0.1, (k + 0.5) / planks + 0.05), rx = 9 + r() * 4, ry = rx * 0.32;
    s += `<ellipse cx="${g(p[0])}" cy="${g(p[1])}" rx="${g(rx)}" ry="${g(ry)}" fill="#2a1608" opacity="0.7"/><ellipse cx="${g(p[0])}" cy="${g(p[1])}" rx="${g(rx * 2)}" ry="${g(ry * 1.9)}" fill="none" stroke="#2a1608" stroke-width="1" opacity="0.4"/>`; }
  // nail heads at the plank ends
  for (let k = 0; k < planks; k++) for (const u of [0.03, 0.97]) { const p = at(u, (k + 0.5) / planks); s += `<circle cx="${g(p[0])}" cy="${g(p[1])}" r="2.6" fill="#1a1410"/><circle cx="${g(p[0] - 0.8)}" cy="${g(p[1] - 0.8)}" r="1" fill="#a89880"/>`; }
  C.raw(s);
  // the thick front edge: a lit corner, then the front board in shade, then the dark under it to the frame's foot
  const n0 = at(0, 1), n1 = at(1, 1), fe = [n0, n1, [n1[0], n1[1] + thick], [n0[0], n0[1] + thick]];
  C.cel(D(fe, true), col, { w: 5, shadow: D(fe, true), sh: 'rgba(18,8,2,0.45)', hatch: 0.25, tone: 0.15 });
  C.raw(`<path d="M${g(n0[0] + 4)},${g(n0[1] + 1.5)} L${g(n1[0] - 4)},${g(n1[1] + 1.5)}" stroke="#e2bc8a" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>`);
  if (bottom > n0[1] + thick + 2) C.cel(D([[n0[0] + 14, n0[1] + thick], [n1[0] - 14, n1[1] + thick], [n1[0] - 14, bottom], [n0[0] + 14, bottom]], true), '#3a2616', { w: 4, shadow: D([[n0[0], n0[1] + thick], [n1[0], n1[1] + thick], [n1[0], n1[1] + thick + 26], [n0[0], n0[1] + thick + 26]], true), sh: 'rgba(8,4,0,0.6)', hatch: 0.3, tone: 0.1 });
  return { at, yFar, yNear, x0, x1 }; }
module.exports.boardTable = boardTable;

// ---- a great hourglass standing at base (the middle of its foot), H tall, W wide at the caps: two turned walnut caps
// (lit top face, shaded front, a bead moulding), three turned posts (the far one darker, drawn behind the glass), and the
// glass: two bulbs and a neck, see-through (whatever was drawn behind shows), an inked edge with the glass's thickness
// as a darker band inside it, a long sheen down the lit side of each bulb and a catch-light. sand: { up: fill level of
// the upper bulb 0..1, low: heap height of the lower bulb 0..1, fall: how far the falling stream has got 0..1 (frozen
// there: the stream ends in loose grains hanging in the air), col }. Returns { neck, top: the upper bulb's outline,
// low: the lower bulb's outline, prof(t, side): a point on the glass's edge, t 0 top .. 1 bottom }.
function hourglass(C, base, H, W, { sand = { up: 0.6, low: 0.25, fall: 0.6 }, wood = '#5a3a22', front } = {}) { const r = C.r, cap = H * 0.075, x0 = base[0], y0 = base[1];
  const yT = y0 - H + cap, yB = y0 - cap, yM = (yT + yB) / 2, hb = (yB - yT) / 2, Wg = W * 0.42, rc = W * 0.2, rn = W * 0.035;
  // one bulb's right edge from the collar (u 0) to the neck (u 1)
  const bulb = u => { const s = Math.sin(Math.PI * Math.min(1, u * 1.15)); return rc + (rn - rc) * Math.pow(u, 1.4) + (Wg - rc) * Math.pow(Math.max(0, s), 0.75) * (1 - u * 0.25); };
  const prof = (t, side = 1) => { const u = t < 0.5 ? t * 2 : (1 - t) * 2; return [x0 + side * bulb(u), yT + (yB - yT) * t]; };
  const N = 40, right = [], left = []; for (let i = 0; i <= N; i++) { right.push(prof(i / N, 1)); left.push(prof(i / N, -1)); }
  const outline = right.concat(left.slice().reverse()), upP = right.slice(0, N / 2 + 1).concat(left.slice(0, N / 2 + 1).reverse()), loP = right.slice(N / 2).concat(left.slice(N / 2).reverse());
  const capF = (yc, top) => { const q = [[x0 - W / 2, yc], [x0 + W / 2, yc], [x0 + W / 2, yc + cap], [x0 - W / 2, yc + cap]], ry = cap * 0.45;
    C.cel(`M${g(x0 - W / 2)},${g(yc)} A${g(W / 2)},${g(ry)} 0 0 0 ${g(x0 + W / 2)},${g(yc)} L${g(x0 + W / 2)},${g(yc + cap)} A${g(W / 2)},${g(ry)} 0 0 1 ${g(x0 - W / 2)},${g(yc + cap)} Z`, wood, { w: 4.5, shadow: D([[x0 + W * 0.1, yc], [x0 + W / 2 + 4, yc], [x0 + W / 2 + 4, yc + cap + ry + 4], [x0 + W * 0.1, yc + cap + ry + 4]], true), sh: 'rgba(14,6,2,0.45)', hatch: 0.18, tone: 0.2 });
    if (top) C.raw(`<ellipse cx="${g(x0)}" cy="${g(yc)}" rx="${g(W / 2 - 2)}" ry="${g(ry - 1)}" fill="#7a5434" stroke="#120804" stroke-width="2.5"/><ellipse cx="${g(x0 - W * 0.06)}" cy="${g(yc - 1)}" rx="${g(W * 0.3)}" ry="${g(ry * 0.45)}" fill="#c89868" opacity="0.35"/>`);
    // a bead moulding round the middle of the cap's front, lit along its top
    const yb2 = yc + cap * 0.5; C.raw(`<path d="M${g(x0 - W / 2 + 3)},${g(yb2)} A${g(W / 2)},${g(ry)} 0 0 0 ${g(x0 + W / 2 - 3)},${g(yb2)}" stroke="#120804" stroke-width="3" fill="none"/><path d="M${g(x0 - W / 2 + 6)},${g(yb2 - 2)} A${g(W / 2)},${g(ry)} 0 0 0 ${g(x0 + W / 2 - 6)},${g(yb2 - 2)}" stroke="#d8a874" stroke-width="1.6" fill="none" opacity="0.6"/>`);
    for (let k = 0; k < 6; k++) { const xx = x0 - W * 0.4 + r() * W * 0.8; C.raw(`<path d="M${g(xx)},${g(yc + cap * 0.2)} q${g(4 + r() * 6)},${g(cap * 0.3)} ${g(-2 + r() * 4)},${g(cap * 0.6)}" stroke="#2a1608" stroke-width="1" fill="none" opacity="0.4"/>`); } };
  // a turned post from y yT2 to yB2 at x: beads near each end, a long swelling shaft
  const post = (x, rr, dark) => { const ya = yT - 2, yb = yB + 2, L = yb - ya, pr = t => rr * (t < 0.07 || t > 0.93 ? 1.5 : t < 0.12 || t > 0.88 ? 0.8 : t < 0.16 || t > 0.84 ? 1.25 : 0.8 + 0.35 * Math.sin(Math.PI * (t - 0.16) / 0.68));
    const R2 = [], L2 = []; for (let i = 0; i <= 30; i++) { const t = i / 30; R2.push([x + pr(t), ya + L * t]); L2.push([x - pr(t), ya + L * t]); }
    C.cel(D(R2.concat(L2.reverse()), true), dark ? '#3e2816' : wood, { w: 3.5, shadow: D(R2.map(p => [p[0], p[1]]).concat(R2.slice().reverse().map(p => [p[0] - rr * 0.9, p[1]])), true), sh: 'rgba(10,4,0,0.5)', hatch: 0.2, tone: 0.2 });
    C.raw(`<path d="${D(L2.slice(4, 27).map(p => [p[0] + rr * 0.45, p[1]]))}" stroke="#e0b07c" stroke-width="1.8" fill="none" opacity="${dark ? 0.25 : 0.55}"/>`); };
  capF(y0 - cap, false);
  post(x0 + W * 0.06, W * 0.028, true);
  // the glass, see-through: a faint cool tint, the thickness band inside its edge, the sand
  const gid = 'hg' + C.id_(); C.def(`<clipPath id="${gid}"><path d="${D(outline, true)}"/></clipPath>`);
  C.raw(`<path d="${D(outline, true)}" fill="#cfe2ea" opacity="0.13"/>`);
  const sd = sand, sc = sd.col || '#d8b070', scD = '#8a6430', scL = '#f6dca0';
  let neck = [x0, yM], fallEnd = null;
  if (sd.up > 0) { const yl = yM - hb * sd.up, crater = hb * 0.12; const pts = upP.filter(p => p[1] >= yl - 0.5); const L0 = pts[0], Ln = pts[pts.length - 1];
    // the surface sags to a funnel over the neck
    const surf = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = Ln[0] + (L0[0] - Ln[0]) * t; surf.push([x, yl + crater * Math.pow(Math.cos((t - 0.5) * Math.PI), 3)]); }
    const sp = right.filter(p => p[1] >= yl && p[1] <= yM).concat(left.filter(p => p[1] >= yl && p[1] <= yM).reverse()).concat(surf);
    C.raw(`<g clip-path="url(#${gid})"><path d="${D(sp, true)}" fill="${sc}"/>`
      + `<path d="${D(surf)}" stroke="${scL}" stroke-width="2.4" fill="none" opacity="0.8"/><path d="${D(right.filter(p => p[1] >= yl && p[1] <= yM).map(p => [p[0] - 6, p[1]]))}" stroke="${scD}" stroke-width="8" fill="none" opacity="0.45"/></g>`); }
  if (sd.low > 0) { const hh = hb * sd.low, yb3 = yB - 2, pk = [x0, yb3 - hh];
    const lf = [x0 - Wg - 10, yb3 - hh * 0.22], rf = [x0 + Wg + 10, yb3 - hh * 0.22];
    C.raw(`<g clip-path="url(#${gid})"><path d="M${g(lf[0])},${g(lf[1])} Q${g(x0 - bulb(0.12) * 0.4)},${g(pk[1] + hh * 0.08)} ${g(pk[0])},${g(pk[1])} Q${g(x0 + bulb(0.12) * 0.4)},${g(pk[1] + hh * 0.08)} ${g(rf[0])},${g(rf[1])} L${g(rf[0])},${g(yB + 4)} L${g(lf[0])},${g(yB + 4)} Z" fill="${sc}"/><path d="M${g(lf[0])},${g(lf[1])} Q${g(x0 - bulb(0.12) * 0.4)},${g(pk[1] + hh * 0.08)} ${g(pk[0])},${g(pk[1])}" stroke="${scL}" stroke-width="2.2" fill="none" opacity="0.8"/><path d="M${g(pk[0])},${g(pk[1])} Q${g(x0 + bulb(0.12) * 0.4)},${g(pk[1] + hh * 0.08)} ${g(rf[0])},${g(rf[1])}" stroke="${scD}" stroke-width="3" fill="none" opacity="0.6"/></g>`);
    fallEnd = pk; }
  if (sd.fall > 0) { const ye = yM + ((fallEnd ? fallEnd[1] : yB) - yM) * sd.fall; let s = `<path d="M${g(x0)},${g(yM - 4)} L${g(x0)},${g(ye - 24)}" stroke="${scD}" stroke-width="4.6" stroke-linecap="round"/><path d="M${g(x0)},${g(yM - 4)} L${g(x0)},${g(ye - 24)}" stroke="${sc}" stroke-width="2.8" stroke-linecap="round"/>`;
    // the stream's end broken into grains hanging in the air, thinning out downward
    for (let i = 0; i < 18; i++) { const t = r(), y = ye - 26 + t * 46, sp = 1 + t * 5; s += `<circle cx="${g(x0 + (r() - 0.5) * sp * 2)}" cy="${g(y)}" r="${g(1.6 - t * 0.7)}" fill="${r() < 0.5 ? sc : scD}"/>`; }
    C.raw(s); }
  // the glass's edge: ink, the thickness band, the sheens
  C.raw(`<g clip-path="url(#${gid})"><path d="${D(outline, true)}" fill="none" stroke="#9ab0b8" stroke-width="9" opacity="0.35"/></g><path d="${D(outline, true)}" fill="none" stroke="#0e1416" stroke-width="3"/>`);
  for (const [a, b] of [[0.06, 0.4], [0.6, 0.94]]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = a + (b - a) * i / 12, p = prof(t, -1); pts.push([p[0] + (x0 - p[0]) * 0.28, p[1]]); }
    C.raw(`<path d="${D(pts)}" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.32" stroke-linecap="round"/><path d="${D(pts.slice(3, 8).map(p => [p[0] + 3, p[1]]))}" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.8" stroke-linecap="round"/>`);
    const q = prof((a + b) / 2 + 0.06, 1); C.raw(`<path d="M${g(q[0] - 10)},${g(q[1] - 18)} q6,10 2,26" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.4"/>`); }
  // the brass collars where the glass meets the caps
  for (const yc of [yT, yB]) C.raw(`<rect x="${g(x0 - rc - 5)}" y="${g(yc - (yc === yT ? 2 : 6))}" width="${g(2 * rc + 10)}" height="8" rx="3" fill="#a07a3a" stroke="#120804" stroke-width="2"/>`);
  post(x0 - W * 0.4, W * 0.034, false); post(x0 + W * 0.4, W * 0.034, false);
  capF(y0 - H, true);
  return { neck: [x0, yM], top: upP, low: loP, prof, yT, yB, cap, outline }; }
module.exports.hourglass = hourglass;

// ---- a stick of green wood along pts (card points), tapering from w0 to w1: a filled outline with ink, bark in its
// base tone, the shaded side (lower-left, away from the card's light) darker, a lit streak on the other side, now and
// then a node (a little swelling with a bud scar) and fine bark lines along it. Returns the smoothed points.
function twig(C, pts, w0 = 9, w1 = 4, { col = '#7a5a38', dark = '#3e2a16', lite = '#d8b888', ink = '#140a04', nodes = 3 } = {}) { const r = C.r, Pp = CK.catmull(pts, 8), N = CK.normals(Pp), n = Pp.length;
  const wd = i => (w0 + (w1 - w0) * i / (n - 1)) / 2, side = s => Pp.map((p, i) => [p[0] + N[i][0] * wd(i) * s, p[1] + N[i][1] * wd(i) * s]);
  const A = side(1), B = side(-1), out = A.concat(B.reverse());
  // which side faces the light (up-right): the normal with the larger up-right component
  const mid = Math.floor(n / 2), lit = (N[mid][0] - N[mid][1]) > 0 ? 1 : -1;
  C.raw(`<path d="${D(out, true)}" fill="${col}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D(Pp.map((p, i) => [p[0] - N[i][0] * wd(i) * 0.45 * lit, p[1] - N[i][1] * wd(i) * 0.45 * lit]))}" stroke="${dark}" stroke-width="${g(Math.max(1.2, (w0 + w1) * 0.22))}" fill="none" opacity="0.7"/><path d="${D(Pp.map((p, i) => [p[0] + N[i][0] * wd(i) * 0.5 * lit, p[1] + N[i][1] * wd(i) * 0.5 * lit]))}" stroke="${lite}" stroke-width="1.3" fill="none" opacity="0.75"/>`);
  for (let k = 0; k < nodes; k++) { const i = Math.floor((0.2 + 0.6 * (k + r() * 0.5) / nodes) * (n - 1)), p = Pp[i], w = wd(i);
    C.raw(`<ellipse cx="${g(p[0])}" cy="${g(p[1])}" rx="${g(w * 1.25)}" ry="${g(w * 0.7)}" transform="rotate(${g(Math.atan2(N[i][1], N[i][0]) * 180 / Math.PI)} ${g(p[0])} ${g(p[1])})" fill="${col}" stroke="${ink}" stroke-width="1.6"/><circle cx="${g(p[0] + N[i][0] * w * 0.6 * lit)}" cy="${g(p[1] + N[i][1] * w * 0.6 * lit)}" r="1.4" fill="${dark}"/>`); }
  return Pp; }
module.exports.twig = twig;
