'use strict';
// Vessel calling, batch vs: this batch's own helpers. The Vessel rig with closed or turned hands, the arm solvers, the
// lit bands and the house materials come from parts_ey (required, never edited); what is added here is only what these
// cards need and parts_ey lacks. Nothing here draws a body part: hands, arms and heads are the rigs' own.
const fs = require('fs');
const K = require('./r2kit'), P = require('./r2parts'), S = require('./surf'), CK = require('../card_kit'), Kit = require('./kit');
const Y = require('./parts_ey');
const { rigFig } = require('./rig');
const { f } = K;
const D = S.D, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const CM = '/home/claude/cardart_cm';
// this batch's traces carry its prefix (trace/vs__<id>.json)
const feats = id => JSON.parse(fs.readFileSync(`${CM}/trace/vs__${id}.json`, 'utf8'));
const HIDE_STACKS = ['stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'];
// hand presets for the Vessel (kit_vessel.hand6 options): a fist closed round a bar or handle, and a hand half closed
const FIST = { view: 'back', sq: 0.72, curls: [1.0, 1.05, 1.1, 1.1], spread: 0, thumb: [0.3, 0.7], cdir: 1 };
// another hero drawn lit (rig.rigFig under the scene light); returns the measured figure
function hero(C, cls, pose, o) { let R; K.lit(C, () => { R = rigFig(C, cls, pose, Object.assign({ filter: 'url(#fig)' }, o)); }); return R; }
const heroProbe = (cls, pose, o) => rigFig(Y.blank(), cls, pose, o);
// a soft light pool (screen blended) at p
function light(C, p, r, col, op = 0.5) { C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="${col}" opacity="${op}" filter="url(#eyb14)" style="mix-blend-mode:screen"/>`); }
// the card-space outline of a set of a rig's bones (their drawn polygons' convex hull), for clipping light to a figure
function hull(pts) { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
// ---- fire drawn off something toward a sink (an in-breath, a draught): one tongue of flame along pts, widest at the
// source (pts[0]) and thinning to a thread where it is taken in (the last point); its edge licks trail back toward the
// source (the flame is being pulled forward), a hot core runs down it, and its last part breaks into two or three
// separate licks and a few sparks. Fire colours are the game's own (elem RAW.fire), embers in the house orange.
const FC = { ink: '#2a0e04', outer: '#b8401a', mid: '#e07a26', core: '#ffd98a', hot: '#fff6dc' };
function sampleP(pts, step = 6) { const q = CK.catmull(pts, 10), L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const tot = L[L.length - 1], m = Math.max(4, Math.round(tot / step)), out = []; let j = 0;
  for (let i = 0; i <= m; i++) { const s = tot * i / m; while (j < L.length - 2 && L[j + 1] < s) j++; const u = (s - L[j]) / ((L[j + 1] - L[j]) || 1), p = lerp(q[j], q[j + 1], u), dx = q[j + 1][0] - q[j][0], dy = q[j + 1][1] - q[j][1], dl = Math.hypot(dx, dy) || 1, d = [dx / dl, dy / dl];
    let n = [d[1], -d[0]]; if (n[1] > 0) n = [-n[0], -n[1]]; out.push({ p, d, n, t: i / m }); }
  out.total = tot; return out; }
const rib = (S2, wu, wd) => S2.map(s => [s.p[0] + s.n[0] * wu(s.t), s.p[1] + s.n[1] * wu(s.t)]).concat(S2.slice().reverse().map(s => [s.p[0] - s.n[0] * wd(s.t), s.p[1] - s.n[1] * wd(s.t)]));
function drawnFire(C, pts, w = 30, { seed = 3, cut = 0.8 } = {}) { const r = Kit.rng(seed * 811 + 5), S2 = sampleP(pts), W = t => w * Math.pow(1 - t, 0.85) + 1.2;
  const body = S2.filter(s => s.t <= cut), wob = body.map(() => 0.85 + r() * 0.3);
  // the glow it throws, along its length
  for (let i = 0; i < body.length; i += 4) { const s = body[i]; C.raw(`<circle cx="${f(s.p[0])}" cy="${f(s.p[1])}" r="${f(W(s.t) * 2.2 + 10)}" fill="#ff8a30" opacity="0.22" filter="url(#eyb14)"/>`); }
  // licks off both edges, trailing back toward the source: few, long, curling
  const lick = (s, side, h, wd) => { const b = [s.p[0] + s.n[0] * side * W(s.t) * 0.6, s.p[1] + s.n[1] * side * W(s.t) * 0.6], tip = [b[0] - s.d[0] * h + s.n[0] * side * h * 0.55, b[1] - s.d[1] * h + s.n[1] * side * h * 0.55], m = [b[0] - s.d[0] * h * 0.3 + s.n[0] * side * h * 0.45, b[1] - s.d[1] * h * 0.3 + s.n[1] * side * h * 0.45];
    const a0 = [b[0] - s.d[0] * wd, b[1] - s.d[1] * wd], a1 = [b[0] + s.d[0] * wd, b[1] + s.d[1] * wd]; const d = D(CK.catmull([a0, [m[0] - s.d[0] * wd * 0.5, m[1] - s.d[1] * wd * 0.5], tip, [m[0] + s.d[0] * wd * 0.6, m[1] + s.d[1] * wd * 0.6], a1], 6), true);
    C.raw(`<path d="${d}" fill="${FC.outer}" stroke="${FC.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="${D([b, m])}" stroke="${FC.mid}" stroke-width="${f(wd * 0.6)}" stroke-linecap="round" fill="none"/>`); };
  for (let i = 3; i < body.length - 4; i += 5 + Math.floor(r() * 3)) { const s = body[i], side = (i / 5) % 2 < 1 ? 1 : -1; lick(s, side, W(s.t) * (1.0 + r() * 0.7), W(s.t) * 0.35); }
  const bd = D(CK.catmull(rib(body, t => W(t) * wob[Math.min(wob.length - 1, Math.round(t / cut * (wob.length - 1)))], t => W(t) * 0.8), 2), true);
  C.raw(`<path d="${bd}" fill="${FC.outer}" stroke="${FC.ink}" stroke-width="3.2" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D(CK.catmull(rib(body, t => W(t) * 0.62, t => W(t) * 0.48), 2), true)}" fill="${FC.mid}"/><path d="${D(CK.catmull(rib(body, t => W(t) * 0.28, t => W(t) * 0.2), 2), true)}" fill="${FC.core}"/><path d="${D(body.map(s => s.p))}" stroke="${FC.hot}" stroke-width="${f(Math.max(1.5, w * 0.08))}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  // the broken end: separate licks along the rest of the path, then the thread into the sink
  const tail = S2.filter(s => s.t > cut);
  for (let k = 0; k < tail.length - 2; k += 3) { const s = tail[k], e = tail[Math.min(tail.length - 1, k + 2)], hw = W(s.t) * 0.9 + 1.5;
    const pg = [[s.p[0] + s.n[0] * hw, s.p[1] + s.n[1] * hw], [e.p[0], e.p[1]], [s.p[0] - s.n[0] * hw * 0.8, s.p[1] - s.n[1] * hw * 0.8], [s.p[0] - s.d[0] * hw * 1.6, s.p[1] - s.d[1] * hw * 1.6]];
    C.raw(`<path d="${D(CK.catmull(pg.concat([pg[0]]), 5), true)}" fill="${FC.mid}" stroke="${FC.ink}" stroke-width="1.8"/><path d="${D([s.p, e.p])}" stroke="${FC.core}" stroke-width="${f(hw * 0.6)}" stroke-linecap="round"/>`); }
  // sparks shed along it, carried forward
  for (let k = 0; k < 7; k++) { const s = S2[Math.floor((0.2 + r() * 0.75) * (S2.length - 1))], off = (r() - 0.5) * 2 * (W(s.t) * 1.6 + 12), q = [s.p[0] + s.n[0] * off, s.p[1] + s.n[1] * off];
    Y.spark(C, q, [s.d[0] * (8 + r() * 8), s.d[1] * (8 + r() * 8)], 1.6 + r()); }
  return { end: S2[S2.length - 1].p, S: S2 }; }
// ---- a fire in a draught: the game's own flame (fx_real.fire) standing on base but leaning hard toward a sink (the
// flame's "up" turned lean of the way from straight up to the sink's direction), and the flame being drawn off it:
// licks torn from its crest that travel to the sink along a bowed path, shrinking as they go, the last one entering
// the sink, with sparks carried with them. Returns { crest, path }.
function draught(C, base, sink, W = 80, H = 110, { lean = 0.7, licks = 4, bow = -40, seed = 4 } = {}) { const r = Kit.rng(seed * 577 + 11), FR = require('../fx_real');
  const ang = Math.atan2(sink[1] - base[1], sink[0] - base[0]) * 180 / Math.PI, rot = (ang + 90) * lean;   // degrees to turn "up"
  const ra = (rot - 90) * Math.PI / 180, up = [Math.cos(ra), Math.sin(ra)], crest = [base[0] + up[0] * H * 0.95, base[1] + up[1] * H * 0.95];
  C.raw(`<g class="ef" transform="rotate(${rot.toFixed(2)} ${f(base[0])} ${f(base[1])})">${FR.fire(C.r, base, W, H, { smoke: 0, n: 4, drift: -0.15 })}</g>`);
  // the path the drawn flame takes: off the crest, bowed, into the sink
  const m = lerp(crest, sink, 0.5), d = [sink[0] - crest[0], sink[1] - crest[1]], L = Math.hypot(d[0], d[1]), nn = [-d[1] / L, d[0] / L], path = [crest, [m[0] + nn[0] * bow, m[1] + nn[1] * bow], sink];
  const S2 = sampleP(path, 4);
  for (let k = 0; k < licks; k++) { const t = (k + 0.6) / (licks + 0.2), i = Math.min(S2.length - 2, Math.round(t * (S2.length - 1))), s = S2[i], h = H * 0.62 * Math.pow(1 - t, 0.9) + 14, w = W * 0.4 * Math.pow(1 - t, 0.9) + 8;
    const a2 = Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI + 90, b = [s.p[0] - s.d[0] * h * 0.45, s.p[1] - s.d[1] * h * 0.45];
    C.raw(`<g class="ef" transform="rotate(${a2.toFixed(2)} ${f(b[0])} ${f(b[1])})">${FR.fire(C.r, b, w, h, { smoke: 0, n: 2, drift: 0, bare: k > 0 })}</g>`); }
  // the last of it: a thread of flame from the last lick into the sink, thinning to nothing
  { const t0 = (licks - 0.4) / (licks + 0.2), seg = S2.filter(s => s.t >= t0), w0 = W * 0.12 + 3, wf = t => w0 * (1 - (t - t0) / (1 - t0)) + 0.6;
    if (seg.length > 2) { const d2 = D(CK.catmull(rib(seg, wf, wf), 2), true); C.raw(`<path d="${d2}" fill="${FC.mid}" stroke="${FC.ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="${D(seg.map(s => s.p))}" stroke="${FC.core}" stroke-width="${f(w0 * 0.7)}" fill="none" stroke-linecap="round"/>`); } }
  for (let k = 0; k < 8; k++) { const s = S2[Math.floor((0.1 + r() * 0.85) * (S2.length - 1))], off = (r() - 0.5) * 70, q = [s.p[0] + s.n[0] * off, s.p[1] + s.n[1] * off]; Y.spark(C, q, [s.d[0] * (8 + r() * 10), s.d[1] * (8 + r() * 10)], 1.6 + r() * 0.8); }
  return { crest, path, S: S2 }; }
// a mask that is exactly a figure's drawn silhouette (fn draws the figure, or some of its bones, on C; what it drew is
// taken back out of the card and turned white inside a <mask>), for laying char, light, frost or snow on a figure
// without spilling past its edge; returns the mask's id
function figMask(C, fn) { const n0 = C.body.length; fn(); const s2 = C.body.splice(n0).join(''), id = 'fm' + C.id_();
  C.def(`<filter id="${id}w" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1520" height="1012"><g filter="url(#${id}w)">${s2}</g></mask>`); return id; }
// ---- fire travelling along a path and being drawn into a sink at its end (a spat flame bent into a palm): the game's
// own flame (fx_real.fire) as a run of licks along pts, each turned so its tip points the way the fire goes, largest at
// the start and shrinking toward the sink, then a thinning thread of flame into the sink and sparks carried with it.
// No even-width body anywhere (a striped ribbon reads as a tube). Returns the sampled path.
function fireAlong(C, pts, { n = 6, W = 56, H = 84, seed = 4, w0 } = {}) { const r = Kit.rng(seed * 577 + 11), FR = require('../fx_real'), S2 = sampleP(pts, 4);
  for (let k = 0; k < n; k++) { const t = (k + 0.3) / (n + 0.2), i = Math.min(S2.length - 2, Math.round(t * (S2.length - 1))), s = S2[i], q = Math.pow(1 - t, 0.8), h = H * q + 14, w = W * q + 8;
    const a2 = Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI + 90, b = [s.p[0] - s.d[0] * h * 0.45, s.p[1] - s.d[1] * h * 0.45];
    C.raw(`<g class="ef" transform="rotate(${a2.toFixed(2)} ${f(b[0])} ${f(b[1])})">${FR.fire(C.r, b, w, h, { smoke: 0, n: 2, drift: 0, bare: k > 0 })}</g>`); }
  { const t0 = (n - 0.6) / (n + 0.2), seg = S2.filter(s => s.t >= t0), a = w0 || W * 0.12 + 3, wf = t => a * (1 - (t - t0) / (1 - t0)) + 0.6;
    if (seg.length > 2) C.raw(`<path d="${D(CK.catmull(rib(seg, wf, wf), 2), true)}" fill="${FC.mid}" stroke="${FC.ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="${D(seg.map(s => s.p))}" stroke="${FC.core}" stroke-width="${f(a * 0.7)}" fill="none" stroke-linecap="round"/>`); }
  for (let k = 0; k < 8; k++) { const s = S2[Math.floor((0.05 + r() * 0.9) * (S2.length - 1))], off = (r() - 0.5) * 60, q = [s.p[0] + s.n[0] * off, s.p[1] + s.n[1] * off]; Y.spark(C, q, [s.d[0] * (8 + r() * 10), s.d[1] * (8 + r() * 10)], 1.6 + r() * 0.8); }
  return S2; }
// ---- a hand balance hanging from a ring: ring (held) -> S-hook -> the shears (a stirrup round the pivot) with the
// tongue standing up in it -> the beam -> a cord-hung pan at each end. top = the ring's centre (card). Built from its
// own measured points: every part hangs from the one above it. tilt (degrees, + = right end down) tips the beam and
// the pans hang plumb from its ends. fill(C, pan, side) draws what lies in a pan (between its far rim and its front).
// Returns { ring, pivot, ends: [L, R], pans: [{ c, rx, ry, dep }] }
const BRONZE = { lit: '#c89a62', mid: '#86603a', dark: '#4a3218', ink: '#1a0e06', hi: '#f2d6a6' };
function balance(C, top, { beam = 300, drop = 70, hang = 150, rx = 62, tilt = 0, fill } = {}) { const B = BRONZE, ink = B.ink;
  const ringR = 15, hookTop = [top[0], top[1] + ringR], pivot = [top[0], top[1] + drop], a = tilt * Math.PI / 180, u = [Math.cos(a), Math.sin(a)];
  const E = [[pivot[0] - u[0] * beam / 2, pivot[1] - u[1] * beam / 2], [pivot[0] + u[0] * beam / 2, pivot[1] + u[1] * beam / 2]];
  const pans = E.map(e => { const c = [e[0], e[1] + hang], ry = rx * 0.34; return { c, rx, ry, dep: rx * 0.5 }; });
  const strokeLit = (d, w, col, lit) => `<path d="${d}" stroke="${ink}" stroke-width="${f(w + 3.4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + (lit ? `<path d="${d}" stroke="${B.hi}" stroke-width="${f(Math.max(1, w * 0.3))}" fill="none" stroke-linecap="round" opacity="0.7" transform="translate(${f(-w * 0.18)},${f(-w * 0.22)})"/>` : '');
  // the cords: three to each pan (its left and right rim, and one to its near rim, in front), behind the pan's far rim
  const cord = (p, q) => C.raw(strokeLit(`M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}`, 3, '#b49a72', false));
  pans.forEach((pn, i) => { const e = E[i]; cord(e, [pn.c[0] - pn.rx + 3, pn.c[1]]); cord(e, [pn.c[0] + pn.rx - 3, pn.c[1]]); });
  // the pans: far half of the mouth (the inside, dark), what lies in it, then the bowl's front and its rim
  pans.forEach((pn, i) => { const { c, rx: X, ry: Yr, dep } = pn, k = 'M' + f(c[0] - X) + ',' + f(c[1]);
    C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(X)}" ry="${f(Yr)}" fill="${B.dark}" stroke="${ink}" stroke-width="3"/><ellipse cx="${f(c[0] + X * 0.12)}" cy="${f(c[1] + Yr * 0.1)}" rx="${f(X * 0.8)}" ry="${f(Yr * 0.62)}" fill="#2a1a0c"/>`);
    if (fill) fill(C, pn, i);
    const body = `${k}A${f(X)},${f(Yr)} 0 0 0 ${f(c[0] + X)},${f(c[1])}C${f(c[0] + X)},${f(c[1] + dep * 0.9)} ${f(c[0] + X * 0.42)},${f(c[1] + dep)} ${f(c[0])},${f(c[1] + dep)}C${f(c[0] - X * 0.42)},${f(c[1] + dep)} ${f(c[0] - X)},${f(c[1] + dep * 0.9)} ${f(c[0] - X)},${f(c[1])}Z`;
    C.cel(body, B.mid, { w: 3.4, shadow: `M${f(c[0] - X * 0.1)},${f(c[1])}L${f(c[0] + X + 4)},${f(c[1])}L${f(c[0] + X + 4)},${f(c[1] + dep + 4)}L${f(c[0] - X * 0.3)},${f(c[1] + dep + 4)}Z`, sh: 'rgba(20,10,4,0.5)', hatch: 0.25, tone: 0.1 });
    C.raw(`<path d="M${f(c[0] - X * 0.86)},${f(c[1] + Yr * 0.7)}Q${f(c[0] - X * 0.6)},${f(c[1] + dep * 0.92)} ${f(c[0] - X * 0.05)},${f(c[1] + dep * 0.94)}" stroke="${B.hi}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.6"/>`);
    // the near rim's rolled lip, lit along its top
    C.raw(`<path d="${k}A${f(X)},${f(Yr)} 0 0 0 ${f(c[0] + X)},${f(c[1])}" stroke="${ink}" stroke-width="7" fill="none"/><path d="${k}A${f(X)},${f(Yr)} 0 0 0 ${f(c[0] + X)},${f(c[1])}" stroke="${B.lit}" stroke-width="3.4" fill="none"/><path d="M${f(c[0] - X * 0.8)},${f(c[1] + Yr * 0.55)}A${f(X)},${f(Yr)} 0 0 0 ${f(c[0] + X * 0.1)},${f(c[1] + Yr * 1.02)}" stroke="${B.hi}" stroke-width="1.4" fill="none" opacity="0.8"/>`);
    // the third cord, in front, to the near rim
    cord(E[i], [c[0] + X * 0.06, c[1] + Yr]); });
  // the beam: thickest at the pivot, a knob at each end with the cords' ring
  { const n = [-u[1], u[0]], th = t => 12 - 5 * Math.abs(t), q = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1, p = [pivot[0] + u[0] * t * beam / 2, pivot[1] + u[1] * t * beam / 2]; q.push([p[0] - n[0] * th(t), p[1] - n[1] * th(t)]); } for (let i = 16; i >= 0; i--) { const t = i / 8 - 1, p = [pivot[0] + u[0] * t * beam / 2, pivot[1] + u[1] * t * beam / 2]; q.push([p[0] + n[0] * th(t), p[1] + n[1] * th(t)]); }
    C.cel(D(q, true), B.mid, { w: 3.2, shadow: D(q.slice(0, 17).map((p, i) => [p[0] + n[0] * th(i / 8 - 1), p[1] + n[1] * th(i / 8 - 1)]).concat(q.slice(17)), true), sh: 'rgba(20,10,4,0.45)', hatch: 0, tone: 0.1 });
    C.raw(`<path d="${D(q.slice(1, 16).map((p, i) => [p[0] + n[0] * 2.2, p[1] + n[1] * 2.2]))}" stroke="${B.hi}" stroke-width="1.8" fill="none" opacity="0.7"/>`);
    for (const e of E) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="10.5" fill="${B.mid}" stroke="${ink}" stroke-width="3"/><circle cx="${f(e[0] - 2)}" cy="${f(e[1] - 2.5)}" r="3" fill="${B.hi}" opacity="0.7"/><ellipse cx="${f(e[0])}" cy="${f(e[1] + 9)}" rx="4" ry="6" fill="none" stroke="${ink}" stroke-width="4.4"/><ellipse cx="${f(e[0])}" cy="${f(e[1] + 9)}" rx="4" ry="6" fill="none" stroke="${B.lit}" stroke-width="1.8"/>`); }
  // the shears: a stirrup over the pivot, the tongue standing in it (upright when the beam is level), the pin through
  { const sw = 13, sTop = pivot[1] - 46, sh = `M${f(pivot[0] - sw)},${f(pivot[1] + 6)}L${f(pivot[0] - sw)},${f(sTop + 8)}Q${f(pivot[0] - sw)},${f(sTop)} ${f(pivot[0])},${f(sTop)}Q${f(pivot[0] + sw)},${f(sTop)} ${f(pivot[0] + sw)},${f(sTop + 8)}L${f(pivot[0] + sw)},${f(pivot[1] + 6)}`;
    const tg = [pivot[0] + Math.sin(a) * 40, pivot[1] - Math.cos(a) * 40], n2 = [Math.cos(a), Math.sin(a)];
    C.raw(`<path d="M${f(pivot[0] - n2[0] * 5)},${f(pivot[1] - n2[1] * 5)}L${f(tg[0])},${f(tg[1])}L${f(pivot[0] + n2[0] * 5)},${f(pivot[1] + n2[1] * 5)}Z" fill="${B.lit}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`);
    C.raw(strokeLit(sh, 4.4, B.mid, true));
    C.raw(`<circle cx="${f(pivot[0])}" cy="${f(pivot[1])}" r="5" fill="${B.dark}" stroke="${ink}" stroke-width="2"/><circle cx="${f(pivot[0] - 1.4)}" cy="${f(pivot[1] - 1.6)}" r="1.6" fill="${B.hi}"/>`);
    // the S-hook from the stirrup's crown up to the ring
    const hk = `M${f(pivot[0])},${f(sTop)}C${f(pivot[0] + 14)},${f(sTop - 8)} ${f(pivot[0] + 12)},${f((sTop + hookTop[1]) / 2 + 4)} ${f(pivot[0])},${f((sTop + hookTop[1]) / 2)}C${f(pivot[0] - 12)},${f((sTop + hookTop[1]) / 2 - 4)} ${f(pivot[0] - 14)},${f(hookTop[1] + 8)} ${f(hookTop[0])},${f(hookTop[1])}`;
    C.raw(strokeLit(hk, 4, B.mid, true)); }
  // the ring the hand holds
  C.raw(`<circle cx="${f(top[0])}" cy="${f(top[1])}" r="${ringR}" fill="none" stroke="${ink}" stroke-width="9"/><circle cx="${f(top[0])}" cy="${f(top[1])}" r="${ringR}" fill="none" stroke="${B.mid}" stroke-width="5"/><path d="M${f(top[0] - ringR * 0.8)},${f(top[1] - ringR * 0.5)}A${ringR},${ringR} 0 0 1 ${f(top[0] + ringR * 0.3)},${f(top[1] - ringR * 0.95)}" stroke="${B.hi}" stroke-width="1.8" fill="none"/>`);
  return { ring: top, pivot, ends: E, pans }; }
// ---- the Vessel's ink laid wet on something: a pressed blot (ragged, a dark wet rim, a lighter body, a gloss), the
// ink squeezed out in a few short tongues round its edge, and runs going down from its lower edge under gravity, each
// thinning to a bead. clip = a clip-path id to keep it on the thing it is on. Colours: vermilion by default.
const VERM = { fill: '#b8361a', edge: '#3e0c04', lite: '#ee7a4c', glint: '#ffe0c8' }, VIOLET = { fill: '#5a2c86', edge: '#16061e', lite: '#a274dc', glint: '#efe0ff' };
function inkBlot(C, c, R = 40, { col = VERM, runs = 3, runL = 90, clip, seed = 5 } = {}) { const r = Kit.rng(seed * 313 + 1), bl = CK.blob(r, c, R, 16, 0.42, 0.9), q = CK.catmull(bl.concat([bl[0]]), 4);
  C.raw(clip ? `<g clip-path="url(#${clip})">` : '<g>');
  // tongues squeezed out round the edge
  for (let k = 0; k < 6; k++) { const a = r() * Math.PI * 2, L = R * (0.4 + r() * 0.5), b = [c[0] + Math.cos(a) * R * 0.85, c[1] + Math.sin(a) * R * 0.85], t = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L], n = [-Math.sin(a), Math.cos(a)], w = R * (0.14 + r() * 0.1);
    C.raw(`<path d="${D(CK.catmull([[b[0] + n[0] * w, b[1] + n[1] * w], [(b[0] + t[0]) / 2 + n[0] * w * 0.5, (b[1] + t[1]) / 2 + n[1] * w * 0.5], t, [(b[0] + t[0]) / 2 - n[0] * w * 0.5, (b[1] + t[1]) / 2 - n[1] * w * 0.5], [b[0] - n[0] * w, b[1] - n[1] * w]], 4), true)}" fill="${col.fill}" stroke="${col.edge}" stroke-width="1.6"/><circle cx="${f(t[0])}" cy="${f(t[1])}" r="${f(w * 0.7)}" fill="${col.fill}" stroke="${col.edge}" stroke-width="1.4"/>`); }
  C.raw(`<path d="${D(q, true)}" fill="${col.fill}" stroke="${col.edge}" stroke-width="2.4"/><path d="${D(q.map(p => [c[0] + (p[0] - c[0]) * 0.72, c[1] + (p[1] - c[1]) * 0.72]), true)}" fill="${col.lite}" opacity="0.35"/><path d="M${f(c[0] - R * 0.5)},${f(c[1] - R * 0.35)}Q${f(c[0] - R * 0.1)},${f(c[1] - R * 0.62)} ${f(c[0] + R * 0.35)},${f(c[1] - R * 0.45)}" stroke="${col.glint}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.7"/>`);
  // runs from the lower edge
  const low = q.filter(p => p[1] > c[1] + R * 0.3).sort((a, b) => a[0] - b[0]);
  for (let k = 0; k < runs && low.length; k++) { const p0 = low[Math.floor((k + 0.5) / runs * low.length)], L = runL * (0.5 + r() * 0.7), pts = [p0, [p0[0] + (r() - 0.5) * 6, p0[1] + L * 0.4], [p0[0] + (r() - 0.5) * 8, p0[1] + L * 0.75], [p0[0] + (r() - 0.5) * 6, p0[1] + L]];
    Y.HX.bloodRun(C, pts, R * 0.22, R * 0.1, col); }
  C.raw('</g>'); return { c, R, outline: q }; }
// ---- a turned (lathe) form drawn in its own frame: prof = [[y, r, ring?], ...] top to bottom; filled with a gradient
// across it (shadow on the left, lit on the right, a hot line near the right edge: the set's light), inked, with the
// front arc of an ellipse at every ring (where the profile breaks) so it reads as round. ell = how much of the top we
// see (rx * ell = ry). Returns its silhouette.
function lathe(C2, C, prof, T, { ell = 0.2, w = 2.6 } = {}) { const gid = 'la' + C.id_();
  C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.dark}"/><stop offset="0.3" stop-color="${T.mid}"/><stop offset="0.62" stop-color="${T.lit}"/><stop offset="0.76" stop-color="${T.hi}"/><stop offset="0.86" stop-color="${T.lit}"/><stop offset="1" stop-color="${T.mid}"/></linearGradient>`);
  const R2 = prof.map(([y, r]) => [r, y]), L2 = prof.slice().reverse().map(([y, r]) => [-r, y]), sil = R2.concat(L2);
  C2.raw(`<path d="${D(sil, true)}" fill="url(#${gid})" stroke="${T.line}" stroke-width="${w}" stroke-linejoin="round"/>`);
  for (const [y, r, ring] of prof) if (ring && r > 3) { const ry = r * ell; C2.raw(`<path d="M${f(-r)},${f(y)}A${f(r)},${f(ry)} 0 0 0 ${f(r)},${f(y)}" fill="none" stroke="${T.line}" stroke-width="1.8"/><path d="M${f(-r * 0.6)},${f(y + ry * 0.8 + 1.6)}A${f(r)},${f(ry)} 0 0 0 ${f(r * 0.9)},${f(y + ry * 0.45 + 1.6)}" fill="none" stroke="${T.hi}" stroke-width="1.2" opacity="0.6"/>`); }
  return sil; }
// ---- a tower reliquary (an ostensory): a crystal cylinder held between a gilt cup and a gilt cap with a little spire,
// on a stem with a knop and a flared foot; in the crystal, the relic (a finger bone) giving light. Drawn in its own
// frame (the grip on the stem at the origin, the axis up = -y), set at card point grip, turned ang degrees, scale s.
// Gold: it is a holy thing. Returns card points: grip, crystal (the light's centre), top, foot, and to().
function ostensory(C, grip, ang = 0, s = 1, { glow = 1 } = {}) { const G = Y.GOLD, a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), to = q => [grip[0] + (q[0] * ca - q[1] * sa) * s, grip[1] + (q[0] * sa + q[1] * ca) * s];
  P.at(C, grip, ang, s, C2 => {
    // foot and stem with its knop (behind the hand's grip at the origin)
    lathe(C2, C, [[-58, 7], [60, 7, 1], [70, 12], [80, 34, 1], [88, 38], [92, 36]], G);
    C2.raw(`<ellipse cx="0" cy="22" rx="15" ry="12" fill="${G.mid}" stroke="${G.line}" stroke-width="2.4"/><ellipse cx="4" cy="18" rx="6" ry="4" fill="${G.hi}" opacity="0.7"/><circle cx="-6" cy="24" r="3" fill="#7a1a20" stroke="${G.line}" stroke-width="1"/>`);
    // the lower cup
    lathe(C2, C, [[-98, 31, 1], [-90, 35, 1], [-80, 26], [-68, 14, 1], [-58, 8]], G);
    // the crystal's far wall and the relic in it, its light; then the glass's near face
    C2.raw(`<rect x="-26" y="-186" width="52" height="88" fill="#1e1c22" opacity="0.8"/><ellipse cx="0" cy="-138" rx="22" ry="40" fill="#fff4c8" opacity="${f(0.7 * glow)}" filter="url(#eyb6)"/>`);
    // the relic: a finger bone standing in a little gilt cradle, lit
    C2.raw(`<path d="M-5,-110L-6,-160Q-9,-166 -6,-172Q0,-178 6,-172Q9,-166 6,-160L5,-110Q8,-104 4,-100L-4,-100Q-8,-104 -5,-110Z" fill="#e8dcc0" stroke="#2a1e10" stroke-width="2"/><path d="M3,-112L3,-158" stroke="#fffaf0" stroke-width="2" opacity="0.8"/><path d="M-4,-140Q0,-137 4,-140" stroke="#8a7a5a" stroke-width="1.2" fill="none"/><path d="M-14,-100Q0,-92 14,-100L10,-106L-10,-106Z" fill="${G.mid}" stroke="${G.line}" stroke-width="1.6"/>`);
    C2.raw(`<rect x="-26" y="-186" width="52" height="88" fill="#d8eaf2" opacity="0.14"/><path d="M-26,-186L-26,-98M26,-186L26,-98" stroke="${G.line}" stroke-width="3"/><path d="M-23,-184L-23,-100" stroke="#cfe4ee" stroke-width="1.6" opacity="0.6"/><path d="M14,-182L14,-102" stroke="#ffffff" stroke-width="3" opacity="0.55"/><path d="M19,-180L19,-104" stroke="#ffffff" stroke-width="1.2" opacity="0.5"/><path d="M-20,-180L-20,-104" stroke="#ffffff" stroke-width="1" opacity="0.25"/>`);
    // the cap and its spire, the finial
    lathe(C2, C, [[-196, 28], [-192, 34, 1], [-184, 33, 1], [-180, 30]], G);
    lathe(C2, C, [[-252, 3], [-236, 9], [-218, 17], [-202, 26, 1], [-196, 28]], G, { ell: 0.15 });
    C2.raw(`<path d="M0,-250L0,-200M-10,-232L-14,-204M10,-232L14,-204" stroke="${G.line}" stroke-width="1.2" opacity="0.6"/><circle cx="0" cy="-260" r="9" fill="${G.mid}" stroke="${G.line}" stroke-width="2.2"/><circle cx="2.5" cy="-262.5" r="3.4" fill="${G.hi}"/>`);
  });
  return { grip, crystal: to([0, -142]), top: to([0, -268]), foot: to([0, 92]), to }; }
// ---- an arrow stopped with its head sunk in something (a light, a shield of it): tip = where the head ends, dir =
// the way it was flying (unit or not). Shaft of turned wood (inked, shaded, lit), a red binding, grey fletching; the
// head steel, its back half showing.
function arrowIn(C, tip, dir, L = 150, { sink = 16 } = {}) { const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l], an = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  P.at(C, tip, an + 180, 1, C2 => {   // local +x runs back along the shaft from the tip
    C2.raw(`<path d="M${sink},-6L${sink + 18},-5L${sink + 18},5L${sink},6Z" fill="#8a8e92" stroke="#141414" stroke-width="2"/><path d="M${sink + 2},-3L${sink + 16},-3" stroke="#d8dce0" stroke-width="1.4"/>`);
    C2.cel(`M${sink + 18},-3.6L${L},-3.2L${L},3.2L${sink + 18},3.6Z`, '#a8824e', { w: 3, shadow: `M${sink + 18},1L${L},1L${L},5L${sink + 18},5Z`, hatch: 0, tone: 0.12, rough: false });
    C2.raw(`<path d="M${sink + 22},-1.8L${L - 6},-1.6" stroke="#f0dcb0" stroke-width="1.1" opacity="0.7"/><rect x="${L - 52}" y="-4" width="7" height="8" fill="#8a2a1a" stroke="#141414" stroke-width="1.4"/>`);
    for (const sg of [-1, 1]) C2.cel(`M${L - 44},${sg * 3}C${L - 34},${sg * 13} ${L - 14},${sg * 15} ${L - 4},${sg * 14}L${L - 8},${sg * 3}Z`, '#cfc6b4', { w: 2.4, tone: 0.1, rough: false, shadow: sg > 0 ? `M${L - 44},3L${L},3L${L},16L${L - 44},16Z` : undefined, hatch: 0 });
    C2.raw(`<path d="M${L},-3.2L${L + 4},-3.6L${L + 4},3.6L${L},3.2Z" fill="#6a4a2a" stroke="#141414" stroke-width="1.4"/>`); });
  return { tail: [tip[0] - u[0] * L, tip[1] - u[1] * L] }; }
// ---- a chalice: a gilt cup on a stem with a knop and a round foot, drawn in its own frame (the grip on the stem at
// the origin, up = -y), set at card point grip, turned ang degrees (+ tips its mouth to the right), scale s. Its
// mouth's far half shows the wine in it. Returns card points: grip, rimL, rimR (the mouth's two ends), foot, and to().
function chalice(C, grip, ang = 0, s = 1, { wine = '#5a1620' } = {}) { const G = Y.GOLD, a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), to = q => [grip[0] + (q[0] * ca - q[1] * sa) * s, grip[1] + (q[0] * sa + q[1] * ca) * s];
  P.at(C, grip, ang, s, C2 => {
    lathe(C2, C, [[-14, 6], [26, 6, 1], [34, 12], [44, 30, 1], [50, 34], [54, 32]], G);
    C2.raw(`<ellipse cx="0" cy="6" rx="12" ry="9" fill="${G.mid}" stroke="${G.line}" stroke-width="2.2"/><ellipse cx="3" cy="3" rx="5" ry="3" fill="${G.hi}" opacity="0.7"/>`);
    // the bowl: its mouth seen a little from above, the wine in its far half, then the bowl's outside
    C2.raw(`<ellipse cx="0" cy="-74" rx="36" ry="9" fill="#2a1a0a" stroke="${G.line}" stroke-width="2.4"/><path d="M-32,-73A33,7 0 0 1 32,-73Q0,-70 -32,-73Z" fill="${wine}"/><path d="M-18,-76Q0,-79 16,-76" stroke="#e8a0a0" stroke-width="1.4" fill="none" opacity="0.7"/>`);
    lathe(C2, C, [[-74, 36], [-56, 33], [-38, 25], [-24, 14], [-16, 8, 1], [-12, 6]], G, { ell: 0.25 });
    C2.raw(`<path d="M-36,-74A36,9 0 0 0 36,-74" stroke="${G.line}" stroke-width="2.6" fill="none"/><path d="M-34,-72A36,9 0 0 0 30,-69" stroke="${G.hi}" stroke-width="1.6" fill="none" opacity="0.8"/>`);
  });
  return { grip, rimL: to([-36, -74]), rimR: to([36, -74]), mouth: to([0, -74]), foot: to([0, 54]), to }; }
module.exports = Object.assign({}, Y, { fireAlong, chalice, arrowIn, lathe, ostensory, inkBlot, VERM, VIOLET, balance, BRONZE, figMask, Y, feats, HIDE_STACKS, FIST, hero, heroProbe, light, hull, lerp, D, CM, drawnFire, draught, sampleP, rib, FC });
