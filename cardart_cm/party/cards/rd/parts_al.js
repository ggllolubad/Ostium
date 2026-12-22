'use strict';
// Helpers for the Alchemist batch (al). Nothing here draws a body part: hands and arms are the rig's.
//   hero(C, pose, o)        the alchemist rig posed and probed, with put() (drawn lit) and over(bones) (those bones drawn
//                           again on top, so an object can pass in front of the body yet stay inside the fist)
//   reach(C, target, ...)   search the far or near arm's angles for the pose whose fist lands nearest a card point
//   shard(...)              a piece of a library cut-out, clipped by a polygon in the image's own pixels, with the
//                           fired body showing along its broken edge (for pots and jars that burst)
//   jagLine(...)            a ragged break line between two image points
const K = require('./r2kit'), P = require('./r2parts'), { hy, f, poly, smooth, INK } = K;
const { rigFig } = require('./rig');
const fs = require('fs');
const OBJ = '/home/claude/ostium/build/emblem2/_objcut/';
const META = require(OBJ + 'meta.json');

// exact numbers for transforms (kit.f rounds to 0.1, which turns a scale of 0.165 into 0.2)
const g = v => (Math.round(v * 10000) / 10000).toString();
const T = (ip, cp, a, s, flip) => `translate(${g(cp[0])},${g(cp[1])}) rotate(${g(a)}) scale(${g(flip ? -s : s)},${g(s)}) translate(${g(-ip[0])},${g(-ip[1])})`;
// a library cut-out placed with image point ip on card point cp, turned a, scaled s (as r2parts.pin, with exact scale)
function pin(C, id, ip, cp, a = 0, s = 1, { flip = false, filter = 'url(#fig)', op = 1, lit = true } = {}) { const ref = def(C, id);
  const draw = () => C.raw(`<g${op < 1 ? ` opacity="${op}"` : ''}><g transform="${T(ip, cp, a, s, flip)}"${filter ? ` filter="${filter}"` : ''}><use href="#${ref}"/></g></g>`);
  if (lit) K.lit(C, draw); else draw(); }
// draw in a pinned image's own pixel frame (as r2parts.inImg, with exact scale)
function inImg(C, ip, cp, a, s, fn, flip = false) { C.raw(`<g transform="${T(ip, cp, a, s, flip)}">`); fn(C); C.raw('</g>'); }
// hold: pin a cut-out so its image point gI sits at card point grip and its point eI lies along angle ang, L px away
function hold(C, id, gI, eI, grip, ang, L, o = {}) { const v = [(eI[0] - gI[0]) * (o.flip ? -1 : 1), eI[1] - gI[1]], li = Math.hypot(v[0], v[1]), a = ang - Math.atan2(v[1], v[0]) * 180 / Math.PI, s = L / li;
  if (!o.skip) pin(C, id, gI, grip, a, s, o); return { a, s, ip: gI, cp: grip, flip: !!o.flip, at: q => P.pinAt(gI, grip, a, s, q, o.flip) }; }
const cen = pts => [pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length];
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;

// the alchemist (or another rig via o.cls), probed; R.fist(s) the centre of the fist ('n' or 'f'), R.fa(s) the
// forearm's angle (elbow to wrist, degrees), R.put() draws it lit, R.over(bones) draws those bones again on top
function hero(C, pose, o = {}) {
  const cls = o.cls || 'alchemist', opts = Object.assign({}, o); delete opts.cls;
  // hy.hero does not pass `mirror` on to the rig, so a mirrored figure is probed and drawn here with the same calls
  const R = opts.mirror ? heroM(C, cls, pose, opts) : hy.heroProbe(C, cls, pose, opts);
  R.fist = s => cen(R.pts('hand_' + s));
  R.fa = s => ang(R.J('forearm_' + s), R.J('hand_' + s));
  if (cls === 'alchemist') { R.nose = () => R.P('head', [354, 228]); R.mouth = () => R.P('head', [344, 246]); R.eye = () => R.P('head', [324, 218]); }   // the face, in the rig's own head frame
  R.put = () => K.lit(C, () => R.draw());
  R.over = bones => K.lit(C, () => rigFig(C, cls, pose, { at: o.at, scale: o.scale, rot: o.rot ?? C.tilt, hide: o.hide || [], only: bones, mirror: !!o.mirror }));
  return R;
}
// a mirrored rig (facing left), probed: the same calls as hy.heroProbe (J, P, pts, bbox, tip, draw), drawn with the
// card's tilt and the figure halo
function heroM(C, cls, pose, o = {}) { const Kit = require('./kit'), oo = { at: o.at, scale: o.scale ?? 1.1, rot: o.rot ?? C.tilt ?? 0, hide: o.hide || [], mirror: true };
  const R = rigFig(new Kit.Card('x', { back: false }), cls, pose, oo); R.draw = () => rigFig(C, cls, pose, Object.assign({ filter: 'url(#fig)' }, oo)); return R; }
// search arm angles so that the fist of side s lands as near as can be to target; base is the rest of the pose.
// Results are kept in out/al/reach_cache.json (the search is ~4000 rig probes; a re-render then costs nothing).
const RC_FILE = '/home/claude/cardart_cm/out/al/reach_cache.json';
let RC = null;
function reach(C, base, s, target, o = {}, { ua = [-180, 180, 10], fa = [-150, 150, 10], score } = {}) {
  if (!RC) { try { RC = JSON.parse(fs.readFileSync(RC_FILE, 'utf8')); } catch (e) { RC = {}; } }
  const key = JSON.stringify([C.cardId || C.id, C.tilt, base, s, target.map(v => Math.round(v * 10) / 10), o, ua, fa, score ? score.toString() : 0]);
  if (RC[key]) return RC[key];
  let best = null;
  for (let u = ua[0]; u <= ua[1]; u += ua[2]) for (let a = fa[0]; a <= fa[1]; a += fa[2]) {
    const pose = Object.assign({}, base, { ['upperarm_' + s]: u, ['forearm_' + s]: a });
    const R = o.mirror ? heroM(C, o.cls || 'alchemist', pose, o) : hy.heroProbe(C, o.cls || 'alchemist', pose, Object.assign({}, o, { cls: undefined }));
    const q = cen(R.pts('hand_' + s)); let d = Math.hypot(q[0] - target[0], q[1] - target[1]);
    // keep the elbow within a body's bend (flexing forward only, never folded flat): -150..0 degrees
    const sh = R.J('upperarm_' + s), el = R.J('forearm_' + s), wr = R.J('hand_' + s), bend = ((ang(el, wr) - ang(sh, el)) % 360 + 540) % 360 - 180;
    if (bend < (o.bend || [-145, 0])[0] || bend > (o.bend || [-145, 0])[1]) d += 1000;
    // and the shoulder within its swing (hy's anatomy rule: -75..190 from the line of the body, here kept inside it)
    const down = ang(R.J('head'), R.J('torso')), shd = -(((ang(sh, el) - down) % 360 + 540) % 360 - 180);
    if (shd < -60 || shd > 175) d += 1000;
    if (score) d += score(R, pose);
    if (!best || d < best.d) best = { d, pose, q };
  }
  RC[key] = best; try { fs.writeFileSync(RC_FILE, JSON.stringify(RC)); } catch (e) {}
  return best;
}
// register a cut-out in the card's defs once (shared with r2parts.pin, same id)
function def(C, id) { C._pins = C._pins || {}; if (!C._pins[id]) { C._pins[id] = 1; const b = fs.readFileSync(OBJ + id + '.png'), w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  C.def(`<image id="pin_${id}" href="data:image/png;base64,${b.toString('base64')}" x="0" y="0" width="${w}" height="${h}"/>`); } return 'pin_' + id; }
// a piece of a cut-out: the image clipped by polygon pts (image px), placed as P.pin places it (ip -> cp, a degrees,
// scale s). Along the clip's edges that cross the painting, a band of the fired body (clay, or the jar's raw inside)
// with a dark inner line, so the piece reads as a broken sherd with thickness, not a cut-out.
function shard(C, id, pts, ip, cp, a, s, { flip = false, body = '#b07850', band = 16, filter = 'url(#fig)', inside } = {}) {
  const ref = def(C, id), cid = 'shc' + C.id_(), mid = 'shm' + C.id_(), d = poly(pts);
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath><filter id="${mid}w" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter><mask id="${mid}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><use href="#${ref}" filter="url(#${mid}w)"/></mask>`);
  K.lit(C, () => {
    C.raw(`<g transform="${T(ip, cp, a, s, flip)}"${filter ? ` filter="${filter}"` : ''}><g clip-path="url(#${cid})">`
      + `<use href="#${ref}"/>`
      + (inside ? `<path d="${inside}" fill="#1a0e08" opacity="0.85" mask="url(#${mid})"/>` : '')
      + `<g mask="url(#${mid})"><path d="${d}" fill="none" stroke="${body}" stroke-width="${f(band * 2)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#3a2214" stroke-width="${f(band * 0.5)}" stroke-linejoin="round" opacity="0.6" transform="translate(0,0)"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(6)}" stroke-linejoin="round"/></g>`
      + `</g></g>`);
  });
}
// a ragged break between image points a and b: n steps, side-to-side amplitude amp, from the card's random
function jagLine(C, a, b, n = 7, amp = 30) { const pts = [a]; const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), nn = [-d[1] / L, d[0] / L];
  for (let i = 1; i < n; i++) { const t = i / n, o = (C.r() - 0.5) * 2 * amp * (i % 2 ? 1 : 0.6); pts.push([a[0] + d[0] * t + nn[0] * o, a[1] + d[1] * t + nn[1] * o]); } pts.push(b); return pts; }
// where image point q lands for a pin (ip -> cp, a, s)
const at = (ip, cp, a, s, flip) => q => P.pinAt(ip, cp, a, s, q, flip);
// speed lines behind a moving thing: dry-brush strokes trailing back from p against dir
function trail(C, p, dir, { n = 5, len = 170, spread = 90, w = 6, op = 0.5, col } = {}) { const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l], nn = [-u[1], u[0]];
  for (let i = 0; i < n; i++) { const o = (i / (n - 1) - 0.5) * spread, L = len * (0.6 + C.r() * 0.5), s0 = [p[0] + nn[0] * o - u[0] * 30, p[1] + nn[1] * o - u[1] * 30];
    P.dry(C, [s0, [s0[0] - u[0] * L * 0.5, s0[1] - u[1] * L * 0.5], [s0[0] - u[0] * L, s0[1] - u[1] * L]], w, col || C.pal[3], { dry: 1, body: false, op: op * (0.7 + C.r() * 0.3), bristles: 3 }); } }
const FXR = require('../fx_real');
// real fire (fx_real.fire) at base, W wide and H high
const fire = (C, base, W, H, o = {}) => C.raw(require('./hy').keepFire(C, FXR.fire(C.r, base, W, H, o)));
// a thin pour of liquid along pts (one continuous ribbon, w0 at the source to w1 at the end): inked edge, a dark
// shade side, a lit core streak, no beads (for a stream poured or drunk; P.liquid is for thrown sheets)
function ribbon(C, pts, w0, w1, { body = '#7a1420', core = '#e88a8a', shade = '#2a0406' } = {}) { const KK = require('../card_kit'), Pp = KK.catmull(pts, 10), N = KK.normals(Pp), L = [], Rr = [], M = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (1 + 0.2 * Math.sin(t * 17 + 1) * Math.min(1, t * 4)); L.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); Rr.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); M.push([q[0] - N[i][0] * w * 0.15, q[1] - N[i][1] * w * 0.15]); });
  const d = KK.pathD([...L, ...Rr.slice().reverse()], true);
  C.raw(`<path d="${d}" fill="${body}" fill-opacity="0.88" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="${KK.pathD([...Pp, ...Rr.slice().reverse()], true)}" fill="${shade}" opacity="0.45"/><path d="${KK.pathD(M.slice(1, -2), false)}" fill="none" stroke="${core}" stroke-width="${g(Math.max(1.5, w0 * 0.22))}" stroke-linecap="round" opacity="0.85"/>`); return Pp; }
// a thrown sheet of liquid (r2parts.liquid's sheet: inked edge, shade side, lit core), but with only 3-5 droplets of varied
// size slung off its edges, and no crown of beads unless asked (crown: n spikes, each ending in one droplet)
function liquid(C, pts, w0, w1, { body = '#5f8fb8', core = '#e4f0f6', shade = '#2a4a68', drops = 4, crown = 0 } = {}) {
  P.inkDefs(C); const KK = require('../card_kit'), Pp = KK.catmull(pts, 12), N = KK.normals(Pp), Aa = [], B = [], Ci = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (0.9 + 0.2 * Math.sin(t * 9 + 1)); Aa.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); Ci.push([q[0] - N[i][0] * w * 0.12, q[1] - N[i][1] * w * 0.12]); });
  const d = KK.pathD([...Aa, ...B.slice().reverse()], true);
  C.raw(`<path d="${d}" fill="${body}"/><path d="${KK.pathD([...Pp.map((q, i) => [q[0] + N[i][0] * 3, q[1] + N[i][1] * 3]), ...B.slice().reverse()], true)}" fill="${shade}" opacity="0.5"/>`);
  C.cel(d, 'none', { w: 4, tone: 0 });
  P.dry(C, Ci, Math.max(4, w0 * 0.14), core, { dry: 0.5, body: false, op: 0.8, bristles: 3 });
  const sizes = [1, 0.55, 0.8, 0.4, 0.7];
  for (let k = 0; k < drops; k++) { const i = Math.round((0.25 + 0.6 * k / Math.max(1, drops - 1)) * (Pp.length - 1)), sg = k % 2 ? 1 : -1, e = sg > 0 ? Aa[i] : B[i], off = 10 + C.r() * 18, q = [e[0] + N[i][0] * sg * off, e[1] + N[i][1] * sg * off + 6], r = (w0 * 0.12 + 2) * sizes[k % 5];
    const u = [Pp[Math.min(i + 1, Pp.length - 1)][0] - Pp[i][0], Pp[Math.min(i + 1, Pp.length - 1)][1] - Pp[i][1]], l = Math.hypot(u[0], u[1]) || 1;
    C.drops([[q[0], q[1], r / 10]], body, { r: 10, dir: [u[0] / l, u[1] / l] }); }
  if (crown) { const e = Pp[Pp.length - 1], a0 = Pp[Pp.length - 2], l = Math.hypot(e[0] - a0[0], e[1] - a0[1]), u = [(e[0] - a0[0]) / l, (e[1] - a0[1]) / l];
    for (let k = 0; k < crown; k++) { const a = Math.atan2(-u[1], -u[0]) + (k / Math.max(1, crown - 1) - 0.5) * 2.2, L = w1 * (0.8 + C.r() * 0.8), q = [e[0] + Math.cos(a) * L, e[1] + Math.sin(a) * L], m = [e[0] + Math.cos(a) * L * 0.5, e[1] + Math.sin(a) * L * 0.5];
      C.cel(KK.pathD([[e[0] + Math.cos(a + 1.57) * 5, e[1] + Math.sin(a + 1.57) * 5], m, q, [m[0] + Math.cos(a - 1.57) * 3, m[1] + Math.sin(a - 1.57) * 3], [e[0] - Math.cos(a + 1.57) * 5, e[1] - Math.sin(a + 1.57) * 5]], true), body, { w: 2.5, tone: 0, rough: false }); } }
  return Pp;
}
// a flat strip of cloth along pts, w wide: it shows its face where it lies flat and narrows to an edge where it twists
// (twists at fractions tw), an inked edge, a weave hatch and a shadowed underside
function strip(C, pts, w, { body = '#ece6d6', under = '#b0a490', tw = [0.5] } = {}) { const KK = require('../card_kit'), Pp = KK.catmull(pts, 12), N = KK.normals(Pp), L = [], Rr = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), k = Math.min(...tw.map(x => Math.abs(t - x))), ww = w * Math.max(0.12, Math.min(1, k * 7)); L.push([q[0] + N[i][0] * ww / 2, q[1] + N[i][1] * ww / 2]); Rr.push([q[0] - N[i][0] * ww / 2, q[1] - N[i][1] * ww / 2]); });
  const d = KK.pathD([...L, ...Rr.slice().reverse()], true);
  C.cel(d, body, { w: 3, hatch: 0, tone: 0.1, shadow: KK.pathD([...Pp, ...Rr.slice().reverse()], true), sh: 'rgba(60,40,20,0.25)' });
  C.raw(`<path d="${KK.pathD(Pp, false)}" stroke="${under}" stroke-width="${g(w * 0.12)}" fill="none" stroke-dasharray="3 5" opacity="0.6"/>`); return Pp; }
// a poured or thrown body of liquid along pts (never a tube): its width swells and pinches as it twists, the lit side
// carries a broken highlight and only a thin broken ink line, the shade side a darker band and a firm line; near its end
// it frays into two or three tongues of uneven length, one blob has broken off ahead, and 3-5 drops of varied size fly
// from the leading edge. w0 at the source, w1 near the end. Returns the sampled centre line.
function pour(C, pts, w0, w1, { body = '#5f8fb8', core = '#e8f2f8', shade = '#1e3a58', drops = 4, tongues = 3, end = 0.84, op = 0.95, twist = [0.45] } = {}) {
  const KK = require('../card_kit'), Pp = KK.catmull(pts, 14), N = KK.normals(Pp), n = Pp.length, ph = C.r() * 6;
  const W = t => (w0 + (w1 - w0) * t) * (0.82 + 0.22 * Math.sin(t * 13 + ph)) * Math.max(0.42, Math.min(1, ...twist.map(x => Math.abs(t - x) * 6 + 0.42)));
  const ie = Math.round(end * (n - 1)), A = [], B = [];
  for (let i = 0; i <= ie; i++) { const t = i / (n - 1), w = W(t) * (i > ie - 4 ? 0.85 : 1); A.push([Pp[i][0] + N[i][0] * w / 2, Pp[i][1] + N[i][1] * w / 2]); B.push([Pp[i][0] - N[i][0] * w / 2, Pp[i][1] - N[i][1] * w / 2]); }
  // the frayed end: tongues fanning off the end of the body, each tapering to a point
  const tg = []; for (let k = 0; k < tongues; k++) { const off = (k / Math.max(1, tongues - 1) - 0.5) * 0.8, len = (n - 1 - ie) * (0.6 + C.r() * 0.9), pts2 = [];
    for (let j = 0; j <= 6; j++) { const i = Math.min(n - 1, ie + Math.round(len * j / 6)), t = i / (n - 1), w = W(t) * (1 - j / 6) * 0.5, c = [Pp[i][0] + N[i][0] * W(t) * off * (0.6 + j * 0.15), Pp[i][1] + N[i][1] * W(t) * off * (0.6 + j * 0.15)]; pts2.push([c, w, N[i]]); }
    tg.push(KK.pathD([...pts2.map(([c, w, nn]) => [c[0] + nn[0] * w, c[1] + nn[1] * w]), ...pts2.slice().reverse().map(([c, w, nn]) => [c[0] - nn[0] * w, c[1] - nn[1] * w])], true)); }
  const d = KK.pathD([...A, ...B.slice().reverse()], true), sh = KK.pathD([...Pp.slice(0, ie + 1).map((q, i) => [q[0] - N[i][0] * W(i / (n - 1)) * 0.05, q[1] - N[i][1] * W(i / (n - 1)) * 0.05]), ...B.slice().reverse()], true);
  C.raw(`<g opacity="${op}"><path d="${d}" fill="${body}"/>${tg.map(t => `<path d="${t}" fill="${body}"/>`).join('')}<path d="${sh}" fill="${shade}" opacity="0.42"/>`
    + `<path d="${KK.pathD(B, false)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>${tg.map(t => `<path d="${t}" fill="none" stroke="${INK}" stroke-width="1.6" opacity="0.8"/>`).join('')}`
    + `<path d="${KK.pathD(A, false)}" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.6" stroke-dasharray="${g(18 + w0)} ${g(10 + w0 * 0.4)}"/></g>`);
  // the highlight along the lit side, broken
  const H = A.map((q, i) => [q[0] - N[i][0] * W(i / (n - 1)) * 0.22, q[1] - N[i][1] * W(i / (n - 1)) * 0.22]).slice(1, -2);
  C.raw(`<path d="${KK.pathD(H, false)}" fill="none" stroke="${core}" stroke-width="${g(Math.max(2, w0 * 0.12))}" stroke-linecap="round" stroke-dasharray="${g(26 + w0)} ${g(9)} ${g(8)} ${g(12)}" opacity="0.9"/>`);
  // a blob broken off ahead, and the drops flung from the leading edge
  const e = Pp[n - 1], u = (() => { const a = Pp[n - 3], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; return [(e[0] - a[0]) / l, (e[1] - a[1]) / l]; })();
  const sz = [0.95, 0.5, 0.75, 0.38, 0.62];
  for (let k = 0; k < drops; k++) { const sp = (k / Math.max(1, drops - 1) - 0.5) * 1.3, a0 = Math.atan2(u[1], u[0]) + sp, dd = w1 * (0.9 + C.r() * 1.4) + 8, q = [e[0] + Math.cos(a0) * dd, e[1] + Math.sin(a0) * dd];
    C.drops([[q[0], q[1], (w1 * 0.05 + 0.25) * sz[k % 5]]], body, { r: 10, dir: [Math.cos(a0), Math.sin(a0)] }); }
  return Pp;
}
// a soft-shaded volume: a radial fall-off from the lit side, the ink line, hatch in the shade and a catch-light
function vol(C, d, base, dark, { light = [0.35, 0.3], w = 3.5, hatch = 0.25, shadow, catchLight } = {}) {
  const fill = C.rad(base, dark, light[0], light[1], 0.85);
  C.cel(d, fill, { w, shadow, hatch, tone: 0.1 });
  if (catchLight) C.raw(`<path d="${catchLight}" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`);
}
// a small glass vial drawn in its own frame (mouth at p, turned a degrees, scale k): glass you see the contents through,
// a darker band where the glass bends the light, a catch-light down one side, a rolled lip; liquid to level lv (0 empty,
// 1 full) in colour liq, or crystals; cork: 'in' or none
function vial(C, p, a, k, { liq = '#3a2210', lv = 0.5, crystals = false, cork } = {}) { inImg(C, [0, 0], p, a, k, C2 => {
  const body = smooth([[-9, 2], [-10, 14], [-22, 30], [-24, 70], [-20, 96], [0, 102], [20, 96], [24, 70], [22, 30], [10, 14], [9, 2]], true, 0.6);
  const cid = 'vl' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  C2.raw(`<path d="${body}" fill="#cfe0dc" fill-opacity="0.32"/>`);
  if (lv > 0) { const y = 100 - lv * 84; C2.raw(`<g clip-path="url(#${cid})"><rect x="-30" y="${g(y)}" width="60" height="110" fill="${liq}" opacity="0.92"/><ellipse cx="0" cy="${g(y)}" rx="24" ry="3" fill="#ffffff" opacity="0.35"/></g>`); }
  C2.raw(`<path d="M18,30C24,50 24,80 16,96" fill="none" stroke="#5a7a78" stroke-width="5" opacity="0.5"/><path d="M-16,36C-20,52 -20,72 -16,86" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.9"/>`);
  C2.raw(`<path d="${body}" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="2" rx="10" ry="3.5" fill="#cfe0dc" stroke="${INK}" stroke-width="2.6"/>`);
  if (cork === 'in') C2.cel(poly([[-8, 4], [-10, -14], [10, -14], [8, 4]]), '#a8804e', { w: 2.5, tone: 0.2, hatch: 0 });
}); }
// bark plates grown over a rig bone (forearm or upperarm): overlapping ridged plates along the bone, as wide as the bone's
// own drawing and a little proud of it, each with ridges running along the arm and a lit upper edge
function barkOn(C, R, bone, from, to, n = 0, { grow = 1.05 } = {}) { const a = R.J(from), b = R.J(to), d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], nn = [-u[1], u[0]];
  const half = Math.max(...R.pts(bone).map(q => Math.abs((q[0] - a[0]) * nn[0] + (q[1] - a[1]) * nn[1]))) * grow;
  n = n || Math.max(2, Math.round(L / 26));
  // scales of bark laid like shingles from the wrist end back, each a rounded lobe with a split down it and ridges
  for (let i = n - 1; i >= 0; i--) { const t0 = 0.02 + i * 0.94 / n, t1 = t0 + 0.94 / n * 1.35, c0 = [a[0] + d[0] * t0, a[1] + d[1] * t0], c1 = [a[0] + d[0] * Math.min(1, t1), a[1] + d[1] * Math.min(1, t1)];
    for (const side of [-1, 1]) { const w = half * (0.9 + C.r() * 0.2), P2 = (c, s2, k) => [c[0] + nn[0] * w * s2 + u[0] * k, c[1] + nn[1] * w * s2 + u[1] * k];
      const lobe = smooth(side < 0 ? [P2(c0, -1.02, 2), P2(c0, -0.5, -4), P2(c0, 0.06, 0), P2(c1, 0.04, -3), P2(c1, -0.55, 3), P2(c1, -1.0, -2)] : [P2(c0, 1.02, 2), P2(c0, 0.5, -2), P2(c0, 0.0, 2), P2(c1, 0.02, 0), P2(c1, 0.6, 4), P2(c1, 1.0, -1)], true, 0.7);
      C.cel(lobe, side < 0 ? '#5a4632' : '#3e2e20', { w: 2.6, hatch: side < 0 ? 0 : 0.35, shadow: side < 0 ? undefined : lobe, sh: 'rgba(20,8,2,0.3)', tone: 0.15 });
      for (const s2 of side < 0 ? [-0.75, -0.4] : [0.35, 0.7]) { const p0 = P2(c0, s2, 4), p1 = P2(c1, s2 + (C.r() - 0.5) * 0.15, -4); C.raw(`<path d="M${g(p0[0])},${g(p0[1])}L${g(p1[0])},${g(p1[1])}" stroke="#24120a" stroke-width="1.8" opacity="0.7"/>`); }
      if (side < 0) { const p0 = P2(c0, -0.9, 6), p1 = P2(c1, -0.85, -6); C.raw(`<path d="M${g(p0[0])},${g(p0[1])}L${g(p1[0])},${g(p1[1])}" stroke="#d8b080" stroke-width="2" opacity="0.6"/>`); } } }
  return { a, b, u, nn, half }; }
const KK2 = () => require('../card_kit');
// a splash crown thrown up where a body of liquid strikes: a sheet rising from base (w wide) to a ragged rim of spikes,
// each spike ending in a drop, lit on one side, inked; dir is the way the splash leans (radians off straight up)
function crown(C, base, w, h, { body = '#5f8fb8', core = '#e8f2f8', shade = '#1e3a58', lean = 0, n = 6 } = {}) {
  const KK = require('../card_kit'), up = [Math.sin(lean), -Math.cos(lean)], rt = [Math.cos(lean), Math.sin(lean)], P2 = (x, y) => [base[0] + rt[0] * x + up[0] * y, base[1] + rt[1] * x + up[1] * y];
  const pts = [P2(-w * 0.5, 0)], tips = [];
  for (let i = 0; i < n; i++) { const t = (i + 0.3 + C.r() * 0.4) / n, x = -w * 0.9 + t * w * 1.8, hh = h * (0.35 + C.r() * 0.75), xo = x * (1.0 + C.r() * 0.25), splay = x * 0.35, bw = w * (0.14 + C.r() * 0.08), tx = xo + splay * 0.5;
    pts.push(P2(x * 0.9 - bw, hh * 0.3), P2(tx - bw * 0.45, hh * 0.9), P2(tx, hh * 1.02), P2(tx + bw * 0.4, hh * 0.9), P2(x * 0.9 + bw, hh * 0.35)); tips.push([P2((xo + splay * 0.5) * 1.12, hh + 12 + C.r() * 22), 0.3 + C.r() * 0.4]); }
  pts.push(P2(w * 0.5, 0));
  const d = smooth(pts, true, 0.55);
  C.raw(`<path d="${d}" fill="${body}" opacity="0.95"/><path d="${KK.pathD([P2(0, 0), ...pts.slice(Math.floor(pts.length / 2)), P2(w * 0.5, 0)], true)}" fill="${shade}" opacity="0.35"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
  C.raw(`<path d="${KK.pathD([P2(-w * 0.3, 4), P2(-w * 0.55, h * 0.4), P2(-w * 0.75, h * 0.7)], false)}" stroke="${core}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  for (const [q, r] of tips) C.drops([[q[0], q[1], r]], body, { r: 10, dir: up.map(v => -v) });
}
// a puddle lying on the floor: a ragged flat blob (wider than deep), dark at its heart and lighter toward the far edge
// where it catches the light, a broken bright rim on the far side, a reflection streak, a thin ink edge
function puddle(C, c, rx, ry, { body = '#1a2c40', lit = '#5a7a96', glint = '#c8dce8' } = {}) { const KK = require('../card_kit');
  const pts = KK.blob(C.r, [0, 0], 1, 14, 0.35, 0.9).map(q => [c[0] + q[0] * rx, c[1] + q[1] * ry]);
  const gid = C.lin(lit, body, 90, [[0, lit], [0.55, body], [1, body]]);
  C.raw(`<path d="${smooth(pts, true, 0.8)}" fill="${gid}" stroke="${INK}" stroke-width="1.6" opacity="0.92"/>`);
  C.raw(`<path d="M${g(c[0] - rx * 0.7)},${g(c[1] - ry * 0.45)}Q${g(c[0])},${g(c[1] - ry * 0.85)} ${g(c[0] + rx * 0.6)},${g(c[1] - ry * 0.5)}" stroke="${glint}" stroke-width="2.6" fill="none" opacity="0.8" stroke-dasharray="${g(rx * 0.4)} ${g(rx * 0.15)} ${g(rx * 0.2)} ${g(rx * 0.3)}"/>`);
  C.raw(`<path d="M${g(c[0] + rx * 0.1)},${g(c[1] - ry * 0.4)}L${g(c[0] + rx * 0.05)},${g(c[1] + ry * 0.5)}" stroke="#000" stroke-width="${g(rx * 0.25)}" opacity="0.25"/>`);
}

// ================================================================== liquids, second pass (method: ART_METHOD rule 4)
// Liquid is never a tube: a thrown body swells, tears into tongues of uneven length that neck and bead, and sheds a few
// drops of varied size; a poured stream necks below the lip, twists (its highlight crossing from side to side) and
// breaks into beads before it lands. Every piece gets the ink line, a shade side, a lit side and a hard glint.
const CKL = require('../card_kit');
const WATER = { body: '#5f93bf', core: '#eaf4fa', shade: '#1c3854', foam: '#cfe4f0' };
const lumpsL = (r, n, every = 5) => { const k = []; for (let i = 0; i <= Math.ceil(n / every) + 1; i++) k.push(r()); return Array.from({ length: n }, (_, i) => { const t = i / every, a = Math.floor(t), u = t - a, sm = (1 - Math.cos(u * Math.PI)) / 2; return k[a] * (1 - sm) + k[a + 1] * sm; }); };
const sstep = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const DL = (pp, close) => 'M' + pp.map(q => g(q[0]) + ',' + g(q[1])).join('L') + (close ? 'Z' : '');
// one tongue of liquid: rooted at p (w wide), flung along angle a (radians) for len, sagging droop px by its end; it
// necks to a thread and swells into a bead at its tip. Returns { d, tip, u } (u = its direction at the tip)
function tongue(p, a, len, w, { droop = 0, bead = 0.62, bend = 0, n = 12 } = {}) {
  const u0 = [Math.cos(a), Math.sin(a)], n0 = [-u0[1], u0[0]], c = t => [p[0] + u0[0] * len * t + n0[0] * bend * len * Math.sin(Math.PI * t), p[1] + u0[1] * len * t + n0[1] * bend * len * Math.sin(Math.PI * t) + droop * t * t];
  const L = [], Rr = []; let tip, u;
  for (let i = 0; i <= n; i++) { const t = i / n, q = c(t), q2 = c(Math.min(1, t + 0.02)), q1 = c(Math.max(0, t - 0.02)), d = [q2[0] - q1[0], q2[1] - q1[1]], l = Math.hypot(d[0], d[1]) || 1, nn = [-d[1] / l, d[0] / l];
    const sx = (t - 0.6) / 0.4, prof = t < 0.6 ? 1 - 0.74 * sstep(0, 0.6, t) : 0.26 * (1 - sx) + bead * Math.pow(Math.sin(Math.PI * Math.min(1, sx)), 0.7), hw = w / 2 * prof;
    L.push([q[0] + nn[0] * hw, q[1] + nn[1] * hw]); Rr.push([q[0] - nn[0] * hw, q[1] - nn[1] * hw]); if (i === n) { tip = q; u = [d[0] / l, d[1] / l]; } }
  return { d: CKL.pathD([...L, ...Rr.slice(0, -1).reverse()], true), tip, u, mid: c(0.5) };
}
// a free drop in flight at p, r its radius, moving along dir: a teardrop with its tail behind it, shade and glint
function bead(C, p, r, dir = [0, 1], { body = WATER.body, core = WATER.core, shade = WATER.shade } = {}) { const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], nn = [-u[1], u[0]], T = (x, y) => [p[0] + u[0] * x * r + nn[0] * y * r, p[1] + u[1] * x * r + nn[1] * y * r];
  const d = smooth([T(-2.6, 0), T(-1.0, 0.62), T(0.1, 1.0), T(0.95, 0.55), T(1.05, -0.3), T(0.3, -0.98), T(-0.9, -0.66)], true, 0.9);
  C.raw(`<path d="${d}" fill="${body}" stroke="${INK}" stroke-width="${g(Math.max(1.4, r * 0.3))}" stroke-linejoin="round"/><path d="${smooth([T(-0.6, 0.5), T(0.2, 0.9), T(0.95, 0.4), T(0.6, 0.1), T(0, 0.4)], true, 0.9)}" fill="${shade}" opacity="0.5"/><ellipse cx="${g(T(0.15, -0.45)[0])}" cy="${g(T(0.15, -0.45)[1])}" rx="${g(r * 0.34)}" ry="${g(r * 0.2)}" fill="${core}" opacity="0.95" transform="rotate(${g(Math.atan2(u[1], u[0]) * 180 / Math.PI)} ${g(T(0.15, -0.45)[0])} ${g(T(0.15, -0.45)[1])})"/>`); }
// paint a set of liquid shapes as ONE body: ink round the union, the fill, then (clipped to the union) whatever fn adds
function liquidBody(C, shapes, col, fn, { lw = 2.6, op = 1 } = {}) { const cid = 'lq' + C.id_(); C.def(`<clipPath id="${cid}">${shapes.map(d => `<path d="${d}"/>`).join('')}</clipPath>`);
  C.raw(`<g${op < 1 ? ` opacity="${op}"` : ''}>${shapes.map(d => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${g(lw * 2)}" stroke-linejoin="round"/>`).join('')}${shapes.map(d => `<path d="${d}" fill="${col.body}"/>`).join('')}<g clip-path="url(#${cid})">`); fn(); C.raw('</g></g>'); }
// a thrown body of liquid along pts (source first): a thin strand where it left the vessel, swelling to its bulk about
// `head` of the way, its edges lumpy and unlike each other, then torn into `fingers` tongues that fan and sag, with
// drops off some of their tips. w = its greatest width. Returns { Pp, end, tips }
function slosh(C, pts, w, o = {}) { const { head = 0.6, fingers = 4, drops = 3, start = 0.14, fan = 1.1, flen = 1.3, sag = 0.3, tear = 2, endT = 0.84 } = o, col = Object.assign({}, WATER, o.col || {}), r = C.r;
  const Pp = CKL.catmull(pts, 14), N = CKL.normals(Pp), n = Pp.length, ie = Math.round(endT * (n - 1)), la = lumpsL(r, n, 6), lb = lumpsL(r, n, 5);
  const Wd = t => w * (start + (1 - start) * sstep(0, head, t)) * (t > 0.9 * endT ? 0.92 : 1), A = [], B = [];
  for (let i = 0; i <= ie; i++) { const t = i / (n - 1), hw = Wd(t) / 2; A.push([Pp[i][0] + N[i][0] * hw * (0.72 + 0.6 * la[i]), Pp[i][1] + N[i][1] * hw * (0.72 + 0.6 * la[i])]); B.push([Pp[i][0] - N[i][0] * hw * (0.72 + 0.6 * lb[i]), Pp[i][1] - N[i][1] * hw * (0.72 + 0.6 * lb[i])]); }
  const shapes = [CKL.pathD([...A, ...B.slice().reverse()], true)], e = Pp[ie], e0 = Pp[Math.max(0, ie - 3)], ua = Math.atan2(e[1] - e0[1], e[0] - e0[0]), we = Wd(endT), tips = [];
  for (let k = 0; k < fingers; k++) { const f0 = fingers === 1 ? 0 : k / (fingers - 1) - 0.5, off = f0 * we * 0.72, root = [e[0] - Math.cos(ua) * we * 0.12 + N[ie][0] * off, e[1] - Math.sin(ua) * we * 0.12 + N[ie][1] * off];
    const len = we * flen * (0.55 + r() * 0.9), tg = tongue(root, ua + f0 * fan + (r() - 0.5) * 0.25, len, we / fingers * (1.25 + r() * 0.5), { droop: len * sag, bead: 0.5 + r() * 0.35, bend: (r() - 0.5) * 0.2 }); shapes.push(tg.d); tips.push(tg); }
  // spray torn off the lit edge behind the head, lagging back
  for (let k = 0; k < tear; k++) { const i = Math.round((0.38 + 0.3 * k / Math.max(1, tear - 1) + r() * 0.06) * ie), sd = k % 2 ? -1 : 1, root = sd > 0 ? A[i] : B[i], a = Math.atan2(N[i][1] * sd, N[i][0] * sd) - sd * (0.5 + r() * 0.4) * 1, len = w * (0.35 + r() * 0.35);
    const tg = tongue([root[0] - N[i][0] * sd * 3, root[1] - N[i][1] * sd * 3], a, len, w * 0.2, { droop: len * 0.25, bead: 0.6 }); shapes.push(tg.d); tips.push(tg); }
  liquidBody(C, shapes, col, () => {
    // shade along the under side, lit band and broken glints along the upper side, foam where it tears
    C.raw(`<path d="${CKL.pathD([...Pp.slice(0, ie + 1).map((q, i) => [q[0] - N[i][0] * Wd(i / (n - 1)) * 0.08, q[1] - N[i][1] * Wd(i / (n - 1)) * 0.08]), ...B.slice().reverse().map((q, j) => { const i = ie - j; return [q[0] - N[i][0] * 30, q[1] - N[i][1] * 30]; })], true)}" fill="${col.shade}" opacity="0.46"/>`);
    C.raw(`<circle cx="${g(e[0])}" cy="${g(e[1])}" r="${g(we * 0.55)}" fill="${col.foam}" opacity="0.5" filter="url(#soft)"/>`);
    const H1 = A.map((q, i) => [q[0] - N[i][0] * Wd(i / (n - 1)) * 0.16, q[1] - N[i][1] * Wd(i / (n - 1)) * 0.16]), H2 = A.map((q, i) => [q[0] - N[i][0] * Wd(i / (n - 1)) * 0.36, q[1] - N[i][1] * Wd(i / (n - 1)) * 0.36]);
    const seg = (H, t0, t1, sw, op) => { const i0 = Math.round(t0 * ie), i1 = Math.max(i0 + 2, Math.round(t1 * ie)); C.raw(`<path d="${CKL.pathD(H.slice(i0, i1 + 1), false)}" fill="none" stroke="${col.core}" stroke-width="${g(sw)}" stroke-linecap="round" opacity="${op}"/>`); };
    seg(H1, 0.1, 0.5, Math.max(2.2, w * 0.075), 0.92); seg(H1, 0.58, 0.72, Math.max(2, w * 0.06), 0.85); seg(H1, 0.8, 0.86, Math.max(2, w * 0.06), 0.8); seg(H2, 0.42, 0.6, Math.max(1.4, w * 0.035), 0.55);
    for (const tg of tips) C.raw(`<circle cx="${g(tg.tip[0] - tg.u[0] * 5 - 2)}" cy="${g(tg.tip[1] - tg.u[1] * 5 - 2)}" r="${g(Math.max(1.2, w * 0.03))}" fill="${col.core}" opacity="0.9"/><path d="M${g(tg.mid[0] - 1.5)},${g(tg.mid[1] - 1.5)}l${g(tg.u[0] * 6)},${g(tg.u[1] * 6)}" stroke="${col.core}" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`);
  });
  // drops thrown clear of the longest tongues, each a different size
  const sz = [1, 0.55, 0.78, 0.42, 0.66], order = tips.slice(0, fingers).map((t, k) => k).sort(() => r() - 0.5);
  for (let k = 0; k < Math.min(drops, fingers); k++) { const tg = tips[order[k]], dd = 10 + r() * w * 0.45, q = [tg.tip[0] + tg.u[0] * dd, tg.tip[1] + tg.u[1] * dd + dd * 0.12]; bead(C, q, Math.max(2.4, w * 0.075) * sz[k % 5], [tg.u[0], tg.u[1] + 0.25], col); }
  return { Pp, end: e, tips };
}
// a poured stream from the lip (pts[0]) to where it lands: it necks below the lip, twists `twists` times (its width
// pinching at each crossing and the glint changing sides), and past `breakAt` of its length it has broken into beads.
// w0 = width at the lip, w1 = width low down. thick: a heavy, slow liquid (pitch, honey) that stretches instead of twisting
function stream(C, pts, w0, w1, o = {}) { const { twists = 3, breakAt = 1, thick = false, beads = 3, lw = 2.2 } = o, col = Object.assign({}, WATER, o.col || {}), r = C.r;
  const Pp = CKL.catmull(pts, 16), N = CKL.normals(Pp), n = Pp.length, ie = Math.round(breakAt * (n - 1)), ph = o.phase ?? r();
  const tw = t => thick ? 1 : 0.42 + 0.58 * Math.pow(Math.abs(Math.cos(Math.PI * (t * twists + ph))), 0.8);
  const Wd = t => (thick ? w0 * (1 - 0.55 * sstep(0, 0.5, t)) + (w1 - w0 * 0.45) * sstep(0.5, 1, t) * 0 + (w1 - w0 * 0.45) * sstep(0.6, 1, t) : (w0 + (w1 - w0) * sstep(0, 0.35, t)) * tw(t)) * (breakAt < 1 ? 1 - 0.75 * sstep(breakAt - 0.12, breakAt, t) : 1);
  const A = [], B = []; for (let i = 0; i <= ie; i++) { const hw = Math.max(0.6, Wd(i / (n - 1)) / 2); A.push([Pp[i][0] + N[i][0] * hw, Pp[i][1] + N[i][1] * hw]); B.push([Pp[i][0] - N[i][0] * hw, Pp[i][1] - N[i][1] * hw]); }
  const shapes = [CKL.pathD([...A, ...B.slice().reverse()], true)];
  liquidBody(C, shapes, col, () => {
    C.raw(`<path d="${CKL.pathD([...Pp.slice(0, ie + 1).map((q, i) => [q[0] - N[i][0] * Wd(i / (n - 1)) * 0.1, q[1] - N[i][1] * Wd(i / (n - 1)) * 0.1]), ...B.slice().reverse().map((q, j) => { const i = ie - j; return [q[0] - N[i][0] * 20, q[1] - N[i][1] * 20]; })], true)}" fill="${col.shade}" opacity="0.5"/>`);
    // the glint: one bright thread that crosses from one side to the other at every twist
    const Hh = Pp.slice(0, ie + 1).map((q, i) => { const t = i / (n - 1), k = thick ? 0.26 : 0.3 * Math.cos(Math.PI * (t * twists + ph)) * Math.sign(Math.cos(Math.PI * (t * twists + ph)) || 1) * (Math.floor(t * twists + ph + 0.5) % 2 ? -1 : 1); return [q[0] + N[i][0] * Wd(t) * k, q[1] + N[i][1] * Wd(t) * k]; });
    C.raw(`<path d="${CKL.pathD(Hh.slice(1, -1), false)}" fill="none" stroke="${col.core}" stroke-width="${g(Math.max(1.3, w0 * (thick ? 0.14 : 0.2)))}" stroke-linecap="round" stroke-dasharray="${thick ? `${g(w0 * 3)} ${g(w0 * 0.8)} ${g(w0 * 1.2)} ${g(w0)}` : `${g(w0 * 2.2)} ${g(w0 * 0.7)}`}" opacity="0.92"/>`);
  }, { lw });
  // broken into beads below the break: long ones first, then rounder and smaller
  if (breakAt < 1) for (let k = 0; k < beads; k++) { const t = breakAt + (1 - breakAt) * (0.22 + 0.72 * k / Math.max(1, beads - 1)) * 0.98, i = Math.min(n - 1, Math.round(t * (n - 1))), q = Pp[i], q0 = Pp[Math.max(0, i - 1)]; bead(C, [q[0] + (r() - 0.5) * 2, q[1]], Math.max(2, w1 * (0.62 - 0.1 * k)), [q[0] - q0[0], q[1] - q0[1]], col); }
  return { Pp, A, B };
}
// where a body of liquid strikes: a crown thrown out from p, tongues of uneven length over a fan `spread` wide about
// direction dir (radians; -PI/2 is straight up), each curving over under its own weight and beading, a churned white
// heart, and a few drops flung clear. R = reach of the longest tongue.
function burst(C, p, R, o = {}) { const { dir = -Math.PI / 2, spread = 3.4, n = 7, drops = 4, heart = 0.2, sag = 0.5, wk = 1, lk = 1 } = o, col = Object.assign({}, WATER, o.col || {}), r = C.r, shapes = [], tips = [];
  shapes.push(CKL.pathD(CKL.blob(r, p, R * heart, 11, 0.5, 0.9), true));
  const lens = [0.95, 0.5, 0.72, 0.38, 1.0, 0.58, 0.82, 0.45, 0.66];
  for (let k = 0; k < n; k++) { const a = dir + (k / (n - 1) - 0.5) * spread + (r() - 0.5) * 0.3, len = R * lk * lens[(k + (o.shift || 0)) % 9] * (0.9 + r() * 0.2), w = R * wk * (0.13 + r() * 0.1) * (0.7 + 0.5 * len / R);
    const tg = tongue([p[0] + Math.cos(a) * R * heart * 0.25, p[1] + Math.sin(a) * R * heart * 0.25], a, len, w, { droop: len * sag * (0.5 + Math.abs(Math.cos(a)) * 0.9), bead: 0.34 + r() * 0.3, bend: (r() - 0.5) * 0.22 }); shapes.push(tg.d); tips.push(tg); }
  const gid = 'bg' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${g(p[0])}" cy="${g(p[1])}" r="${g(R * 0.6)}"><stop offset="0" stop-color="${col.core}"/><stop offset="0.35" stop-color="${col.foam}" stop-opacity="0.8"/><stop offset="1" stop-color="${col.body}" stop-opacity="0"/></radialGradient>`);
  liquidBody(C, shapes, col, () => { C.raw(`<circle cx="${g(p[0])}" cy="${g(p[1])}" r="${g(R * 0.6)}" fill="url(#${gid})"/><circle cx="${g(p[0] + R * 0.08)}" cy="${g(p[1] + R * 0.1)}" r="${g(R * heart * 0.8)}" fill="${col.shade}" opacity="0.25" filter="url(#soft)"/>`);
    for (const tg of tips) C.raw(`<path d="M${g(tg.mid[0] - 2)},${g(tg.mid[1] - 2)}l${g(tg.u[0] * 12)},${g(tg.u[1] * 12)}" stroke="${col.core}" stroke-width="2" stroke-linecap="round" opacity="0.8"/><circle cx="${g(tg.tip[0] - tg.u[0] * 4 - 1.5)}" cy="${g(tg.tip[1] - tg.u[1] * 4 - 1.5)}" r="${g(Math.max(1.2, R * 0.018))}" fill="${col.core}"/>`); });
  const sz = [1, 0.5, 0.75, 0.4, 0.62, 0.9];
  for (let k = 0; k < drops; k++) { const tg = tips[(k * 2 + 1) % tips.length], dd = 12 + r() * R * 0.3, q = [tg.tip[0] + tg.u[0] * dd, tg.tip[1] + tg.u[1] * dd + dd * 0.15]; bead(C, q, Math.max(2.4, R * 0.045) * sz[k % 6], [tg.u[0], tg.u[1] + 0.3], col); }
  return { tips };
}
// ---- on a foe: everything here is clipped to the foe's own outline, so it lies ON the cloak and stops at its edge
function foeClip(C, F) { if (!F._clip) { F._clip = 'fc' + C.id_(); C.def(`<clipPath id="${F._clip}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`); } return F._clip; }
function onFoe(C, F, fn) { C.raw(`<g clip-path="url(#${foeClip(C, F)})">`); fn(); C.raw('</g>'); }
// a run of liquid down a surface from p: narrow, wavering a little, ending in a hanging bead; len its length
function run(C, p, len, w, col) { const r = C.r, w1 = (r() - 0.5) * w * 2.4, w2 = w1 + (r() - 0.5) * w * 2, b = [p[0] + w2, p[1] + len], hw = t => w * (0.9 - 0.5 * sstep(0, 0.3, t) + 0.25 * Math.sin(t * 9 + w1)), L = [], Rr = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = p[0] + w1 * Math.sin(Math.PI * t) * 0.8 + w2 * t * t, y = p[1] + len * t; L.push([x - hw(t), y]); Rr.push([x + hw(t), y]); }
  const d = smooth([...L, [b[0] - w * 0.75, b[1] + w * 0.5], [b[0], b[1] + w * 1.5], [b[0] + w * 0.75, b[1] + w * 0.5], ...Rr.reverse()], true, 0.8);
  C.raw(`<path d="${d}" fill="${col.body}" stroke="${INK}" stroke-width="1.5"/><path d="${smooth(L.slice(1, 8).map(q => [q[0] + w * 0.5, q[1]]), false, 0.8)}" stroke="${col.core}" stroke-width="${g(Math.max(1, w * 0.32))}" fill="none" stroke-linecap="round" opacity="0.75"/><circle cx="${g(b[0] - w * 0.25)}" cy="${g(b[1] + w * 0.3)}" r="${g(Math.max(0.9, w * 0.26))}" fill="#ffffff" opacity="0.85"/>`); }
// a foe drenched from a point on its outline downward: a wet sheet lying over its hood and shoulders (clipped to its
// outline, thicker and brighter at the crown), runs of uneven length down the cloak below the sheet, a wet shine on the
// rim of the hood, and drips falling from its hem. at = the point the liquid struck; depth = how far down the sheet lies
function drench(C, F, at, depth = 150, o = {}) { const col = Object.assign({}, WATER, o.col || {}), r = C.r, { runs = 5, wide = 1, drips = 2, film = 0.34 } = o, xs = F.outline.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), Wf = (x1 - x0) * wide, cx = at[0];
  const gid = 'dr' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(at[1])}" x2="0" y2="${g(at[1] + depth * 1.15)}">${require('./hy').CLOAK() && !C.ghost ? `<stop offset="0" stop-color="${col.body}" stop-opacity="0"/><stop offset="0.35" stop-color="${col.foam}" stop-opacity="${g(film * 0.34)}"/><stop offset="0.6" stop-color="${col.body}" stop-opacity="${g(film * 0.3)}"/>` : `<stop offset="0" stop-color="${col.foam}" stop-opacity="${g(film * 1.4)}"/><stop offset="0.45" stop-color="${col.body}" stop-opacity="${film}"/>`}<stop offset="1" stop-color="${col.body}" stop-opacity="0"/></linearGradient>`);
  onFoe(C, F, () => {
    C.raw(`<rect x="${g(cx - Wf)}" y="${g(at[1] - 60)}" width="${g(Wf * 2)}" height="${g(depth * 1.2 + 60)}" fill="url(#${gid})"/>`);
    // runs of uneven length and width down the cloak, starting at uneven heights inside the wet
    for (let k = 0; k < runs; k++) { const u = (k + 0.2 + r() * 0.6) / runs, x = cx - Wf * 0.5 + Wf * u; run(C, [x, at[1] + depth * (0.35 + r() * 0.5)], depth * (0.4 + r() * 1.0), 2.6 + r() * 3.4, col); }
    // the wet shine: the hood's own outline over the crown, lit, showing only inside it
    C.raw(`<path d="${smooth(F.outline.slice(5, 10), false, 0.75)}" fill="none" stroke="${col.core}" stroke-width="6" opacity="0.4" stroke-linecap="round"/>`);
  });
  foeEyes(C, F);
  // drips let go of the hood's edge: one off the front of the hood, one off the back of it, outside the cloak
  const fr = F.outline[5], bk = F.outline[10];
  for (let k = 0; k < drips; k++) { const q = k % 2 ? [bk[0] + 7 + r() * 5, bk[1] + 30 + r() * 50] : [fr[0] - 7 - r() * 5, fr[1] + 34 + r() * 60]; bead(C, q, 3 + r() * 2.2, [0, 1], col); }
}
// a foe's eyes again, on top of whatever was laid over its hood (foe eyes stay visible): placed from the foe's own
// measured head and crown points (hy.foe draws them at (-20,-532) and (8,-534) in its frame; head is (0,-530), crown (0,-600))
function foeEyes(C, F, op = 0.95) { if (C.foe2) return;   /* the foe2 figure has its own eyes */
  const k = Math.hypot(F.top[0] - F.head[0], F.top[1] - F.head[1]) / 70, up = [(F.top[0] - F.head[0]) / 70, (F.top[1] - F.head[1]) / 70], rt = [-up[1], up[0]], sg = F.facing < 0 ? 1 : -1;
  for (const [x, y, rr] of [[-20, 2, 7.5], [8, 4, 6.5]]) { const q = [F.head[0] + rt[0] * x * sg + up[0] * y, F.head[1] + rt[1] * x * sg + up[1] * y]; C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(rr * k)}" fill="${C.pal[3]}" opacity="${op}"/>`); } }
// a potsherd in flight at p, turned a degrees, scale k: a curved piece of a thrown pot seen on its glazed outer face,
// with the raw fired body showing where it broke (the thickness of the wall along two edges) and the dark inside past it;
// v picks one of three shapes so no two sherds in a picture match
function sherd(C, p, a, k, { glaze = '#6f8a58', clay = '#c9a178', band = '#8a3a22', v = 0 } = {}) { P.at(C, p, a, k, C2 => {
  const S = [[[-30, -6], [-8, -20], [24, -12], [34, 8], [2, 12], [-22, 16]], [[-34, 2], [-12, -16], [30, -18], [14, 0], [26, 18], [-16, 12]], [[-20, -16], [16, -20], [36, 4], [8, 6], [-8, 20], [-30, 2]]][v % 3];
  // the wall's thickness, seen along the two broken edges that face us: a thin raw band
  C2.raw(`<path d="${poly([...S.slice(2, 5), ...S.slice(2, 5).reverse().map(q => [q[0] + 2.5, q[1] + 4])])}" fill="${clay}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
  C2.cel(poly(S), glaze, { w: 2.4, shadow: poly([[-44, 6], [44, -4], [44, 30], [-44, 30]]), hatch: 0.2, light: smooth([[S[0][0] + 3, S[0][1] + 2], [S[1][0] + 2, S[1][1] + 3], [S[2][0] - 4, S[2][1] + 3], [0, -8]], true, 0.6), li: 'rgba(255,255,240,0.3)', tone: 0.2, rough: false });
  C2.raw(`<path d="M${g(S[0][0] + 5)},${g(S[0][1] + 7)}Q0,${g(-3 + v * 2)} ${g(S[3][0] - 6)},${g(S[3][1] - 3)}" stroke="${band}" stroke-width="2.4" fill="none" opacity="0.85"/><path d="M${g(S[1][0] + 3)},${g(S[1][1] + 5)}l12,-1" stroke="#f4f2e0" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`); }); }
// points along a thrown arc from p to b, rising h above the straight line between them
const arc = (p, b, h, n = 6) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t - Math.sin(Math.PI * t) * h]); } return pts; };
const lerp2 = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// a traced region or line of a cut-out (trace/<id>.json), as card points under a pin (ip -> cp, a, s, flip)
const TRACE = '/home/claude/cardart_cm/trace/';
const traced = (id, name) => { const r = require(TRACE + 'al__' + id + '.json').regions[name]; if (!r) throw new Error('no traced region ' + name + ' in trace/al__' + id + '.json'); return r; };   // this batch's traces (trace/t_al_vessels.py)
const tracedAt = (id, name, H) => traced(id, name).map(q => H.at(q));
const TAR = { body: '#1d140f', core: '#e8a45c', shade: '#000000', foam: '#6a4426' };
const GOLD = { body: '#f2a22e', core: '#fff6c8', shade: '#9a4410', foam: '#ffd974' };
const FEN = { body: '#5c8a7c', core: '#e2f0e4', shade: '#1c3a34', foam: '#b9d6c4' };
const WINE = { body: '#7c1620', core: '#f2a8a0', shade: '#2a0408', foam: '#b84a50' };
// linen wound round a limb of the posed rig between joints ja and jb: `turns` flat bands, each crossing the limb from
// its one real edge to the other on a slant, bowed toward jb so it reads as going round the arm, each lapping the one
// before; half = the limb's half-width measured from its own drawn polygons. Returns { bands (path strings), c (centres),
// u, n, half } for stains and for the tail to start from.
function bandage(C, R, bone, ja, jb, { turns = 4, t0 = 0.25, t1 = 0.75, w = 30, slant = 0.35, body = '#ece6d6', bow = 9, grow = 1.0 } = {}) { const a = R.J(ja), b = R.J(jb), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
  const half = Math.max(...R.pts(bone).map(q => Math.abs((q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]))) * grow, bands = [], cs = [];
  for (let i = 0; i < turns; i++) { const t = t0 + (t1 - t0) * i / Math.max(1, turns - 1), c = [a[0] + u[0] * L * t, a[1] + u[1] * L * t], sl = w * slant, wi = w * (0.92 + 0.16 * C.r()), Pq = (k, along) => [c[0] + n[0] * half * k + u[0] * (along + sl * k), c[1] + n[1] * half * k + u[1] * (along + sl * k)];
    // the band narrows a little as it goes round each edge of the arm (it is turning away from us there)
    const top = [], bot = []; for (let j = 0; j <= 10; j++) { const k = -1 + 2 * j / 10, bw = bow * (1 - k * k), nar = wi * 0.5 * (1 - 0.3 * k * k * k * k); top.push(Pq(k, -nar + bw)); bot.push(Pq(k, nar + bw)); }
    const d = smooth([...top, Pq(1.03, bow * 0), ...bot.reverse(), Pq(-1.03, 0)], true, 0.5); bands.push(d); cs.push(c);
    C.cel(d, body, { w: 2.6, shadow: DL([Pq(0.3, -w), Pq(1.2, -w), Pq(1.2, w * 1.5), Pq(0.3, w * 1.5)], true), sh: 'rgba(70,50,30,0.34)', hatch: 0.1, tone: 0.14, rough: false });
    for (const k of [-0.22, 0.12]) C.raw(`<path d="${DL(top.slice(1, -1).map((q, j) => [q[0] + u[0] * wi * (0.5 + k), q[1] + u[1] * wi * (0.5 + k)]))}" fill="none" stroke="#b4a88e" stroke-width="1" opacity="0.5"/>`);
    C.raw(`<path d="${DL(top.slice(1, 7).map(q => [q[0] + u[0] * 2.5, q[1] + u[1] * 2.5]))}" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.7" stroke-linecap="round"/>`); }
  return { bands, c: cs, u, n, half, a, b, L }; }
// blood soaked into cloth at p (radius r): a stain, not a blot. It has wicked out along the weave (longer one way than
// the other, a feathered uneven edge), dark and wet at its heart, drying to a brown rim; clipped to the cloth (clip =
// the cloth's own shapes), so it stops where the cloth stops and shows its edges.
function stain(C, p, r, clipShapes, { ang = 0, long = 1.5 } = {}) { const rr = C.r, cid = 'st' + C.id_(), fid = 'sf' + C.id_();
  C.def(`<clipPath id="${cid}">${clipShapes.map(d => `<path d="${d}"/>`).join('')}</clipPath><filter id="${fid}" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="${Math.floor(rr() * 90)}"/><feDisplacementMap in="SourceGraphic" scale="${g(r * 0.5)}"/><feGaussianBlur stdDeviation="${g(r * 0.05)}"/></filter>`);
  const bl = (k, j) => CKL.pathD(CKL.blob(rr, [0, 0], r * k, 13, j, 1 / long), true);
  C.raw(`<g clip-path="url(#${cid})"><g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(ang)})" style="mix-blend-mode:multiply"><g filter="url(#${fid})"><path d="${bl(1.18, 0.5)}" fill="#a8603c" opacity="0.6"/><path d="${bl(1.0, 0.45)}" fill="#8e1c12" opacity="0.92"/><path d="${bl(0.62, 0.4)}" fill="#5c0a06" opacity="0.9"/></g></g>`
    + `<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(ang)})"><path d="${bl(0.3, 0.4)}" fill="#3a0403" opacity="0.7"/><ellipse cx="${g(-r * 0.12)}" cy="${g(-r * 0.1)}" rx="${g(r * 0.16)}" ry="${g(r * 0.07)}" fill="#f0b8a8" opacity="0.7"/></g></g>`); }
// water lying on the floor round c: an uneven flat pool seen low (rx across, ry deep), dark, the far side taking the
// light, a broken bright rim, the glow of whatever burns above it lying in it (glow = colour or null), one ripple ring
// where each of `rings` drips has landed (points), a thin ink edge
function pool(C, c, rx, ry, { glow = null, rings = [], body = '#16283a', lit = '#58809e' } = {}) { const r = C.r, pts = CKL.blob(r, [0, 0], 1, 16, 0.3, 1).map(q => [c[0] + q[0] * rx, c[1] + q[1] * ry]), d = smooth(pts, true, 0.8), cid = 'pl' + C.id_();
  const gid = C.lin(lit, body, 90, [[0, lit], [0.5, body], [1, '#0c1620']]); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${gid}" stroke="${INK}" stroke-width="1.8"/><g clip-path="url(#${cid})">`);
  if (glow) C.raw(`<ellipse cx="${g(c[0] - rx * 0.12)}" cy="${g(c[1])}" rx="${g(rx * 0.3)}" ry="${g(ry * 1.2)}" fill="${glow}" opacity="0.5" filter="url(#soft)"/><path d="M${g(c[0] - rx * 0.2)},${g(c[1] - ry * 0.5)}l${g(rx * 0.05)},${g(ry * 1.1)}M${g(c[0] - rx * 0.06)},${g(c[1] - ry * 0.6)}l${g(-rx * 0.04)},${g(ry * 1.2)}" stroke="#ffd890" stroke-width="3" opacity="0.5" stroke-linecap="round"/>`);
  C.raw(`<path d="${smooth(pts.slice(9, 15).map(q => [q[0], q[1] + ry * 0.2]), false, 0.8)}" fill="none" stroke="#c8dce8" stroke-width="2.4" opacity="0.75" stroke-dasharray="${g(rx * 0.35)} ${g(rx * 0.12)} ${g(rx * 0.1)} ${g(rx * 0.2)}"/>`);
  for (const [x, y, k] of rings) C.raw(`<ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(14 * k)}" ry="${g(4.2 * k)}" fill="none" stroke="#c8dce8" stroke-width="1.6" opacity="0.8" stroke-dasharray="${g(20 * k)} ${g(7 * k)}"/>`);
  C.raw('</g>'); }
// a small blown-glass vial (mouth at p, its body running away from the mouth along angle a + 90, scale k; 100 units
// long): thin glass you see through, darker where the wall turns away at both sides, a hard catch-light down one side and
// a glint on the shoulder, a rolled lip. What is in it lies level in the CARD (not in the vial): liquid `liq` up to the
// card height `level` (a y in card px), or `crystals` heaped in its low end. fn(C2) draws extra contents in its frame.
function phial(C, p, a, k, { liq, level, crystals = false, tint = '#cfe0dc', fn } = {}) { const body = smooth([[-9, 2], [-10, 14], [-22, 30], [-25, 70], [-21, 95], [0, 102], [21, 95], [25, 70], [22, 30], [10, 14], [9, 2]], true, 0.6), cid = 'ph' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  inImg(C, [0, 0], p, a, k, C2 => {
    C2.raw(`<path d="${body}" fill="${tint}" fill-opacity="0.3"/><g clip-path="url(#${cid})">`);
    if (liq) { const yl = (level - p[1]) / k; C2.raw(`<g transform="rotate(${g(-a)})"><rect x="-400" y="${g(yl)}" width="800" height="600" fill="${liq}" opacity="0.9"/><rect x="-400" y="${g(yl)}" width="800" height="3.2" fill="#ffffff" opacity="0.55"/></g>`); }
    if (crystals) { C2.raw(`<path d="${smooth([[-23, 54], [-13, 44], [-3, 50], [8, 42], [21, 52], [23, 92], [0, 100], [-22, 92]], true, 0.7)}" fill="#f2efe6"/>`);
      for (const [x, y, r] of [[-12, 58, 5], [4, 54, 6], [14, 66, 4], [-6, 74, 5], [10, 82, 4], [-14, 86, 4]]) C2.raw(`<path d="${poly([[x - r, y], [x - r * 0.3, y - r], [x + r, y - r * 0.4], [x + r * 0.6, y + r * 0.8], [x - r * 0.5, y + r * 0.7]])}" fill="#ffffff" stroke="#9a9890" stroke-width="1.1"/>`); }
    if (fn) fn(C2);
    C2.raw(`<path d="M19,30C26,50 26,80 17,96" fill="none" stroke="#3e5c5a" stroke-width="6" opacity="0.5"/><path d="M-21,32C-25,52 -24,76 -19,92" fill="none" stroke="#3e5c5a" stroke-width="3" opacity="0.35"/></g>`);
    C2.raw(`<path d="M-15,36C-19,52 -19,72 -15,86" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity="0.92"/><path d="M-12,22C-9,18 -7,14 -7,8" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/><ellipse cx="10" cy="40" rx="3" ry="6" fill="#ffffff" opacity="0.5"/>`);
    C2.raw(`<path d="${body}" fill="none" stroke="${INK}" stroke-width="2.8"/><ellipse cx="0" cy="2" rx="10.5" ry="3.6" fill="${tint}" fill-opacity="0.8" stroke="${INK}" stroke-width="2.4"/>`);
  });
  const r = a * Math.PI / 180; return { at: q => [p[0] + (q[0] * Math.cos(r) - q[1] * Math.sin(r)) * k, p[1] + (q[0] * Math.sin(r) + q[1] * Math.cos(r)) * k] }; }
// quicksilver: mirror metal. QS is its palette for the liquid tools; qsFill(C) a mirror gradient (bands of light and
// dark as the room lies in it); qbead a bead of it at (x, y), radius r, squash el: a sphere with the dark of the room
// across its belly, a pale foot, a hard white light, an ink line
const QS = { body: '#b4bcc4', core: '#ffffff', shade: '#161b20', foam: '#eef2f5' };
const qsFill = C => C.lin('#fff', '#000', 0, [[0, '#0e1318'], [0.1, '#59636d'], [0.2, '#dfe7ed'], [0.3, '#ffffff'], [0.4, '#e6edf2'], [0.5, '#7d8892'], [0.6, '#232a31'], [0.74, '#0d1116'], [0.86, '#6e7984'], [0.94, '#e9eff3'], [1, '#aab4bd']]);
function qbead(C, x, y, r, el = 1) { const gid = C.rad('#ffffff', '#6a747e', 0.36, 0.3, 0.72);
  C.raw(`<ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(r)}" ry="${g(r * el)}" fill="${gid}" stroke="${INK}" stroke-width="${g(Math.max(1.6, r * 0.16))}"/><path d="M${g(x - r * 0.86)},${g(y + r * 0.12 * el)}C${g(x - r * 0.4)},${g(y + r * 0.62 * el)} ${g(x + r * 0.4)},${g(y + r * 0.62 * el)} ${g(x + r * 0.86)},${g(y + r * 0.12 * el)}C${g(x + r * 0.5)},${g(y + r * 0.3 * el)} ${g(x - r * 0.5)},${g(y + r * 0.3 * el)} ${g(x - r * 0.86)},${g(y + r * 0.12 * el)}Z" fill="#12171c" opacity="0.82"/><path d="M${g(x - r * 0.5)},${g(y + r * 0.78 * el)}Q${g(x)},${g(y + r * 0.96 * el)} ${g(x + r * 0.5)},${g(y + r * 0.78 * el)}" stroke="#dfe6ec" stroke-width="${g(Math.max(1, r * 0.1))}" fill="none" opacity="0.8" stroke-linecap="round"/><ellipse cx="${g(x - r * 0.34)}" cy="${g(y - r * 0.42 * el)}" rx="${g(r * 0.26)}" ry="${g(r * 0.17)}" fill="#ffffff" transform="rotate(-28 ${g(x - r * 0.34)} ${g(y - r * 0.42 * el)})"/>`); }
// bark grown over a limb of the posed rig between joints ja and jb: one rough sleeve of it, a little wider than the
// limb's own drawing (measured), its outline lumpy; split by long wandering furrows into plates that run WITH the limb,
// each plate lit along one lip and dark along the other, short cross-cracks, and the cold glint of iron on the high
// ridges. Returns { a, b, u, n, half }.
function bark(C, R, bone, ja, jb, { grow = 1.14, over = 0.06, col = '#5a5046', rows = 3 } = {}) { const r = C.r, a0 = R.J(ja), b0 = R.J(jb), L0 = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), u = [(b0[0] - a0[0]) / L0, (b0[1] - a0[1]) / L0], n = [-u[1], u[0]];
  const half = Math.max(...R.pts(bone).map(q => Math.abs((q[0] - a0[0]) * n[0] + (q[1] - a0[1]) * n[1]))) * grow, a = [a0[0] - u[0] * L0 * over, a0[1] - u[1] * L0 * over], L = L0 * (1 + 2 * over), Pq = (t, k) => [a[0] + u[0] * L * t + n[0] * half * k, a[1] + u[1] * L * t + n[1] * half * k];
  // the sleeve of bark: its outline lumpy where plates stand proud; underneath, the dark of the furrows
  const m = 14, la = lumpsL(r, m + 1, 2), lb = lumpsL(r, m + 1, 2), top = [], bot = []; for (let i = 0; i <= m; i++) { const t = i / m; top.push(Pq(t, -(0.86 + 0.3 * la[i]))); bot.push(Pq(t, 0.86 + 0.3 * lb[i])); }
  const d = smooth([...top, Pq(1.03, 0), ...bot.reverse(), Pq(-0.03, 0)], true, 0.5), cid = 'bk' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="#140e09" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><g clip-path="url(#${cid})">`);
  // the plates: blocky ridges of unequal length, laid in staggered courses along the limb, a furrow's width apart; each
  // lit along its upper lip, dark under, cracked across; the cold grey of iron on the ones that stand highest
  const pw = 2.3 / rows, cols = Math.max(3, Math.round(L / (half * 2.3 / rows * 2.1)));
  for (let j = 0; j < rows; j++) { let t = -0.05 - r() * 0.08; while (t < 1.02) { const len = (1.3 + r() * 1.5) / cols, k0 = -1.15 + pw * j + pw * 0.08 + (r() - 0.5) * 0.1, k1 = k0 + pw * (0.8 + r() * 0.14), t1 = t + len, jt = () => (r() - 0.5) * 0.012;
      const pl = [Pq(t + 0.006 + jt(), k0 + 0.03), Pq((t + t1) / 2, k0 - 0.03 + r() * 0.05), Pq(t1 - 0.006 + jt(), k0 + 0.03), Pq(t1 + jt(), (k0 + k1) / 2), Pq(t1 - 0.008 + jt(), k1 - 0.03), Pq((t + t1) / 2, k1 + 0.02 - r() * 0.05), Pq(t + 0.008 + jt(), k1 - 0.03), Pq(t + jt(), (k0 + k1) / 2)];
      const iron = r() < 0.16, c = iron ? '#7e8286' : ['#5e4c3a', '#4c3e30', '#6a563e'][Math.floor(r() * 3)], dp = smooth(pl, true, 0.45);
      C.raw(`<path d="${dp}" fill="${c}"/><path d="${DL([pl[7], pl[4], pl[5], pl[6]], true)}" fill="#0c0805" opacity="0.4"/><path d="${DL([pl[0], pl[1], pl[2]])}" fill="none" stroke="${iron ? '#d6dde2' : '#b3a48c'}" stroke-width="1.7" stroke-linecap="round" opacity="0.85"/>`);
      if (len * cols > 1.7) { const tc = t + len * (0.35 + r() * 0.3); C.raw(`<path d="${DL([Pq(tc, k0 + 0.06), Pq(tc + 0.01, (k0 + k1) / 2), Pq(tc - 0.006, k1 - 0.06)])}" fill="none" stroke="#140e09" stroke-width="1.5" opacity="0.9"/>`); }
      t = t1 + 0.012; } }
  C.raw(`</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" filter="url(#roughG)"/>`);
  return { a: a0, b: b0, u, n, half }; }
// a tied bunch of broad-leaved garden herb (sage) drawn in its own frame: the binding at the origin, stems running out
// along +x for `len`, leaves in pairs up each stem, bigger and more crowded toward the end; k scales it
function herbBunch(C, p, a, k, { len = 150 } = {}) { inImg(C, [0, 0], p, a, k, C2 => { const r = C.r;
  for (const [bend, l0] of [[-30, 0.9], [-10, 1.0], [12, 0.96], [32, 0.86]]) { const ln = len * l0; C2.raw(`<path d="M-34,${g(bend * 0.08)}Q${g(ln * 0.5)},${g(bend * 0.3)} ${g(ln)},${g(bend)}" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M-34,${g(bend * 0.08)}Q${g(ln * 0.5)},${g(bend * 0.3)} ${g(ln)},${g(bend)}" stroke="#5b6a34" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    for (const t of [0.3, 0.46, 0.62, 0.78, 0.92, 1]) for (const sg of t < 1 ? [-1, 1] : [0]) { const q = [ln * t, bend * t * t], an = (sg * (58 - t * 20) + (bend > 0 ? 8 : -8)) * Math.PI / 180, L2 = (20 + t * 22) * (0.85 + r() * 0.3), tip = [q[0] + Math.cos(an) * L2, q[1] + Math.sin(an) * L2], nm = [-Math.sin(an) * L2 * 0.3, Math.cos(an) * L2 * 0.3], md = [q[0] + Math.cos(an) * L2 * 0.5, q[1] + Math.sin(an) * L2 * 0.5];
      const leaf = smooth([q, [md[0] + nm[0], md[1] + nm[1]], tip, [md[0] - nm[0], md[1] - nm[1]]], true, 0.85);
      C2.cel(leaf, r() < 0.5 ? '#6a9150' : '#5a8046', { w: 2.2, tone: 0.2, hatch: 0, shadow: smooth([q, md, tip, [md[0] - nm[0], md[1] - nm[1]]], true, 0.85), sh: 'rgba(20,40,10,0.3)', rough: false });
      C2.raw(`<path d="M${g(q[0])},${g(q[1])}L${g(tip[0] - Math.cos(an) * 3)},${g(tip[1] - Math.sin(an) * 3)}" stroke="#32441e" stroke-width="1.2"/><path d="M${g(md[0])},${g(md[1])}l${g(nm[0] * 0.7)},${g(nm[1] * 0.7)}M${g(md[0])},${g(md[1])}l${g(-nm[0] * 0.7)},${g(-nm[1] * 0.7)}" stroke="#32441e" stroke-width="0.8" opacity="0.7"/>`); } }
  // the twine binding the stems, three turns
  for (const x of [-10, -3, 4]) C2.raw(`<path d="M${x},-12L${x - 2},12" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x},-12L${x - 2},12" stroke="#c8a870" stroke-width="2.4" stroke-linecap="round"/>`); }); }
// the convex hull of a set of points (a rig bone's drawn polygons -> the limb's own outline)
function hull(pts) { const P2 = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of P2) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of P2.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
// bark sheathing a limb of the posed rig: its outline is the limb's OWN drawn polygon (the hull of the bone's points),
// grown out a little and made lumpy; inside it, long ridged plates run with the limb (ja -> jb), unequal in width,
// their edges wandering, broken across into lengths, with deep dark furrows between; each plate lit along one lip and
// grained; lichen flecks. Returns { u, n, kmin, kmax, a, b, out } (out = the outline's points).
function barkSheath(C, R, bone, ja, jb, { grow = 7, over = 0.08, lichen = 6 } = {}) { const r = C.r, a0 = R.J(ja), b0 = R.J(jb), L0 = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), u = [(b0[0] - a0[0]) / L0, (b0[1] - a0[1]) / L0], n = [-u[1], u[0]];
  const H = hull(R.pts(bone)), c = cen(H), per = []; for (let i = 0; i < H.length; i++) { const p = H[i], q = H[(i + 1) % H.length], m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 13)); for (let j = 0; j < m; j++) per.push(lerp2(p, q, j / m)); }
  const lm = lumpsL(r, per.length + 1, 3), out = per.map((q, i) => { const d = [q[0] - c[0], q[1] - c[1]], l = Math.hypot(d[0], d[1]) || 1, e = grow * (0.5 + 1.2 * lm[i]); return [q[0] + d[0] / l * e, q[1] + d[1] / l * e]; });
  const d = smooth(out, true, 0.6), cid = 'bs' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  const pr = out.map(q => [(q[0] - a0[0]) * u[0] + (q[1] - a0[1]) * u[1], (q[0] - a0[0]) * n[0] + (q[1] - a0[1]) * n[1]]), t0 = Math.min(...pr.map(q => q[0])), t1 = Math.max(...pr.map(q => q[0])), kmin = Math.min(...pr.map(q => q[1])), kmax = Math.max(...pr.map(q => q[1]));
  const Pq = (t, k) => [a0[0] + u[0] * (t0 + (t1 - t0) * t) + n[0] * k, a0[1] + u[1] * (t0 + (t1 - t0) * t) + n[1] * k];
  C.raw(`<path d="${d}" fill="#120c08" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><g clip-path="url(#${cid})">`);
  // plate boundaries: N+1 wandering lines across the limb's width, unequal spacing
  const N = Math.max(3, Math.round((kmax - kmin) / 15)), cuts = [0]; for (let j = 1; j < N; j++) cuts.push(j / N + (r() - 0.5) * 0.5 / N); cuts.push(1);
  const M = 12, wob = cuts.map(() => lumpsL(r, M + 1, 3)), K = (j, i) => kmin + (kmax - kmin) * cuts[j] + (j === 0 || j === N ? 0 : (wob[j][i] - 0.5) * (kmax - kmin) / N * 0.9), lit = n[0] + n[1] < 0 ? 1 : -1;
  const cols = ['#5c4b3a', '#4a3d31', '#6b5842', '#54463a'];
  for (let j = 0; j < N; j++) { const brk = [0, 0.2 + r() * 0.25, 0.55 + r() * 0.3, 1].filter((v, k2, arr) => k2 === 0 || v - arr[k2 - 1] > 0.16);
    for (let b = 0; b < brk.length - 1; b++) { const i0 = Math.round(brk[b] * M), i1 = Math.round(brk[b + 1] * M), A1 = [], B1 = [], gp = 2.6;
      for (let i = i0; i <= i1; i++) { const e = (i === i0 || i === i1) ? 0.014 * (i === i0 ? 1 : -1) : 0; A1.push(Pq(i / M + e, K(j, i) + gp)); B1.push(Pq(i / M + e, K(j + 1, i) - gp)); }
      const col = cols[Math.floor(r() * 4)], hi = lit > 0 ? B1 : A1, lo2 = lit > 0 ? A1 : B1, mid = A1.map((q, k2) => lerp2(q, B1[k2], 0.5));
      C.raw(`<path d="${smooth([...A1, ...B1.slice().reverse()], true, 0.5)}" fill="${col}"/><path d="${smooth([...mid, ...lo2.slice().reverse()], true, 0.5)}" fill="#0c0805" opacity="0.38"/><path d="${smooth(hi.slice(1, -1).map((q, k2) => lerp2(q, mid[k2 + 1], 0.22)), false, 0.6)}" fill="none" stroke="#c9b898" stroke-width="1.8" stroke-linecap="round" opacity="0.8" stroke-dasharray="${g(14 + r() * 30)} ${g(5 + r() * 8)}"/><path d="${smooth(mid.slice(1, -1).map(q => [q[0] + (r() - 0.5) * 2, q[1] + (r() - 0.5) * 2]), false, 0.6)}" fill="none" stroke="#1a120c" stroke-width="1" opacity="0.6" stroke-dasharray="${g(8 + r() * 16)} ${g(6 + r() * 10)}"/>`); } }
  // lichen: a few pale grey-green flecks, each a small ragged patch, lying on the plates
  for (let i = 0; i < lichen; i++) { const q = Pq(0.1 + r() * 0.8, kmin + (kmax - kmin) * (0.12 + r() * 0.76)), rr = 3 + r() * 4.5; C.raw(`<path d="${CKL.pathD(CKL.blob(r, q, rr, 8, 0.7, 0.8), true)}" fill="${r() < 0.5 ? '#a3ad8a' : '#8f9c7c'}" stroke="#3c4430" stroke-width="0.8" opacity="0.92"/><circle cx="${g(q[0] - rr * 0.2)}" cy="${g(q[1] - rr * 0.2)}" r="${g(rr * 0.25)}" fill="#d4dcc0" opacity="0.8"/>`); }
  C.raw(`</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
  return { u, n, kmin, kmax, a: a0, b: b0, out, Pq }; }
// a cloud of dry powder bursting at c (reach R): a lumpy lit body, not a blur: rounded lobes of uneven size crowding
// out from the middle, each lit on top and shaded under with a soft inked curl on its shadow side; lean = drift (px)
function dustBurst(C, c, R, { n = 9, col = '#f4f1e8', shade = '#8f897c', lean = [0, 0] } = {}) { const r = C.r, lobes = [];
  for (let i = 0; i < n; i++) { const a = -Math.PI * 0.05 - Math.PI * 1.1 * i / (n - 1) + (r() - 0.5) * 0.3, d = R * (i % 3 === 0 ? 0.2 : 0.42 + r() * 0.3); lobes.push([c[0] + Math.cos(a) * d + lean[0] * d / R, c[1] + Math.sin(a) * d * 0.8 + lean[1] * d / R, R * (0.28 + r() * 0.26)]); }
  lobes.push([c[0], c[1], R * 0.5]); lobes.sort((p, q) => p[1] - q[1]);
  const shapes = lobes.map(([x, y, rr]) => CKL.pathD(CKL.blob(r, [x, y], rr, 11, 0.22, 0.9), true));
  C.raw(shapes.map(d => `<path d="${d}" fill="${shade}" stroke="#5c574c" stroke-width="3.4" stroke-linejoin="round" opacity="0.9"/>`).join(''));
  lobes.forEach(([x, y, rr], i) => C.raw(`<path d="${shapes[i]}" fill="${col}"/><path d="${CKL.pathD(CKL.blob(r, [x + rr * 0.12, y + rr * 0.3], rr * 0.74, 9, 0.2, 0.7), true)}" fill="${shade}" opacity="0.42"/><path d="M${g(x - rr * 0.62)},${g(y - rr * 0.2)}Q${g(x - rr * 0.3)},${g(y - rr * 0.8)} ${g(x + rr * 0.3)},${g(y - rr * 0.66)}" fill="none" stroke="#ffffff" stroke-width="${g(Math.max(1.4, rr * 0.09))}" stroke-linecap="round" opacity="0.9"/><path d="M${g(x + rr * 0.1)},${g(y + rr * 0.56)}q${g(rr * 0.36)},${g(rr * 0.06)} ${g(rr * 0.5)},${g(-rr * 0.3)}" fill="none" stroke="#5c574c" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>`)); }
module.exports = { GOLD, FEN, hull, barkSheath, dustBurst, herbBunch, QS, qsFill, qbead, bark, phial, bandage, stain, pool, arc, lerp2, traced, tracedAt, TAR, WINE, sherd, foeEyes, WATER, tongue, bead, liquidBody, slosh, stream, burst, foeClip, onFoe, run, drench, lumpsL, sstep, DL, puddle, crown, vial, barkOn, pour, vol, strip, liquid, ribbon, pin, inImg, hold, T, g, hero, reach, shard, jagLine, at, trail, fire, def, cen, ang, META, FXR };

// ================================================================== second helper (2026-12-11): pitch, orange fire
// real fire (fx_real.fire) in the house colours: embers orange, never red (the deep red tips and contour of fx_real
// are taken to burnt orange and brown)
const FIRE_O = [['#fffdf0', '#ffe8a8'], ['#ffffff', '#fff2c0'], ['#fff6d8', '#ffeab0'], ['#5a1206', '#6e3008'], ['#b8360e', '#c8661c'], ['#a02a0c', '#c0601a'], ['#6a1808', '#7a3a0c'], ['#e2561a', '#ec8a2c'], ['#c0400f', '#cc6a1e'], ['#5a1606', '#5a2a08']];
const fireO = (C, base, W, H, o = {}) => { let s = FXR.fire(C.r, base, W, H, o); for (const [a, b] of FIRE_O) s = s.split(a).join(b); C.raw(require('./hy').keepFire(C, s)); };
// pitch flung in one heavy body along pts (the lip it left first, the foe it struck last). It is thick and glossy: it
// leaves the lip as a heavy sheet, turns once in the air (narrowing where it shows its edge), opens broad again, and
// past `tear` of the way it has thinned and torn into ropes that run on, stretched, along the flight: the leading rope
// reaches the end point (where it struck), the others are shorter, sag, and end in gobs, two gobs have let go below,
// and pendants hang from the sheet's under edge. Black, so it carries a pale lit rim along its upper edge (its own fire
// lights it), a warm sheen on its upper face and hard glossy highlights. Returns { Pp, U, Lo, N, ie, hu, hl, tips }.
function pitchSheet(C, pts, wMax, o = {}) { const { tear = 0.62, col = TAR, ropes = 3, drips = 2, gobs = 2, w0 = 0.6, twistAt = 0.38 } = o, r = C.r;
  const Pp = CKL.catmull(pts, 22), n = Pp.length; let N = CKL.normals(Pp); if (N.reduce((s2, q) => s2 + q[1], 0) > 0) N = N.map(q => [-q[0], -q[1]]);
  const ie = Math.round(tear * (n - 1)), la = lumpsL(r, n, 6), lb = lumpsL(r, n, 4);
  // a sheet in flight ripples: its centre line waves across the flight, dying out toward the ropes
  if (o.wave) for (let i = 0; i < n; i++) { const t = i / (n - 1), u = t / tear, a2 = o.wave * Math.sin(2 * Math.PI * (o.waves || 1.3) * u) * sstep(0, 0.25, u) * (1 - sstep(0.85, 1.3, u)); Pp[i] = [Pp[i][0] + N[i][0] * a2, Pp[i][1] + N[i][1] * a2]; }
  if (o.wave) { N = CKL.normals(Pp); if (N.reduce((s2, q) => s2 + q[1], 0) > 0) N = N.map(q => [-q[0], -q[1]]); }
  const Wd = t => { const u = t / tear, tw = 0.3 + 0.7 * Math.min(1, Math.abs(u - twistAt) * 3.2); return wMax * (w0 + (1 - w0) * sstep(0, 0.85, u)) * tw; };
  const U = [], Lo = [], hu = [], hl = [];
  for (let i = 0; i <= ie; i++) { const t = i / (n - 1), w = Wd(t), a = w * 0.42 * (0.84 + 0.32 * la[i]), b = w * 0.58 * (0.8 + 0.4 * lb[i]); hu.push(a); hl.push(b); U.push([Pp[i][0] + N[i][0] * a, Pp[i][1] + N[i][1] * a]); Lo.push([Pp[i][0] - N[i][0] * b, Pp[i][1] - N[i][1] * b]); }
  const shapes = [CKL.pathD([...U, ...Lo.slice().reverse()], true)], tips = [], ropeC = [], we = hu[ie] + hl[ie];
  // the ropes: each its own centre line, offset across the torn front and drifting a little apart, the lower ones
  // sagging more; it necks to a thread and (all but the leading one) ends in a gob
  const ends = o.ends || [1, 0.9, 0.82, 0.94], offs = ropes === 1 ? [0] : Array.from({ length: ropes }, (_, k) => 0.3 - 0.75 * k / (ropes - 1));
  for (let k = 0; k < ropes; k++) { const tEnd = ends[k % 4], m = 16, Lr = [], Rr = [], cl = [];
    for (let j = 0; j <= m; j++) { const t = tear - 0.03 + (tEnd - tear + 0.03) * j / m, i = Math.min(n - 1, Math.round(t * (n - 1))), v = j / m, off = offs[k] * we * (1 - (o.converge ?? 0) * v) * (k === 0 ? 1 - v : 1), sag = k === 0 ? 0 : (o.sag ?? 9) * (k + 1) * v * v;
      const c = [Pp[i][0] + N[i][0] * off, Pp[i][1] + N[i][1] * off + sag], rw = (o.ropeWs || [1, 0.5, 0.8, 0.35])[k % 4], prof = k === 0 ? (1 - 0.74 * sstep(0, 0.55, v)) + 0.5 * sstep(0.72, 1, v) : ((1 - 0.78 * sstep(0, 0.5, v)) + (k === 1 ? 0.7 * Math.exp(-Math.pow((v - 0.55) / 0.1, 2)) : 0)) * (1 - sstep(0.8, 1, v)), hw = (we / ropes) * (o.ropeW ?? 0.55) * rw * prof + (k === 0 ? 1.6 : 0.8 * (1 - v));
      cl.push(c); Lr.push([c[0] + N[i][0] * hw, c[1] + N[i][1] * hw]); Rr.push([c[0] - N[i][0] * hw, c[1] - N[i][1] * hw]); }
    const tip = cl[m], u = [cl[m][0] - cl[m - 2][0], cl[m][1] - cl[m - 2][1]], ul = Math.hypot(u[0], u[1]) || 1;
    shapes.push(smooth([...Lr, [tip[0] + u[0] / ul * 6, tip[1] + u[1] / ul * 6], ...Rr.slice().reverse()], true, 0.6)); ropeC.push(cl); if (k) tips.push({ tip, u: [u[0] / ul, u[1] / ul], mid: cl[Math.round(m * 0.85)] }); }
  // pendants hanging from the under edge, trailing back against the flight
  for (let k = 0; k < drips; k++) { const i = Math.round((0.22 + 0.5 * k / Math.max(1, drips - 1)) * ie), root = [Lo[i][0] + N[i][0] * 6, Lo[i][1] + N[i][1] * 6], len = 24 + r() * 18, tg = tongue(root, Math.PI / 2 + 0.5 + (r() - 0.5) * 0.2, len, 16 + r() * 5, { droop: 3, bead: 0.55 }); shapes.push(tg.d); tips.push(tg); }
  liquidBody(C, shapes, col, () => {
    // the warm sheen of its own fire on the upper face; the under side darkest; the pale lit rim just inside the upper
    // edge; hard glossy highlights along the sheet and each rope, a tick on each gob
    C.raw(`<path d="${CKL.pathD(U.map((q, i) => [q[0] - N[i][0] * hu[i] * 0.5, q[1] - N[i][1] * hu[i] * 0.5]).slice(1), false)}" fill="none" stroke="#b8682a" stroke-width="${g(wMax * 0.34)}" stroke-linecap="round" opacity="${o.sheen ?? 0.55}" filter="url(#soft)"/><path d="${CKL.pathD(U.map((q, i) => [q[0] - N[i][0] * hu[i] * 0.38, q[1] - N[i][1] * hu[i] * 0.38]).slice(2, -2), false)}" fill="none" stroke="#f0a050" stroke-width="${g(wMax * 0.1)}" stroke-linecap="round" opacity="${(o.sheen ?? 0.55) * 0.6}" filter="url(#soft)"/>`);
    C.raw(`<path d="${CKL.pathD(Lo.map((q, i) => [q[0] + N[i][0] * hl[i] * 0.3, q[1] + N[i][1] * hl[i] * 0.3]), false)}" fill="none" stroke="#000" stroke-width="${g(wMax * 0.22)}" opacity="0.6"/>`);
    C.raw(`<path d="${CKL.pathD(U.map((q, i) => [q[0] - N[i][0] * 2.6, q[1] - N[i][1] * 2.6]), false)}" fill="none" stroke="#ffd9a0" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="${g(90 + r() * 40)} 8 ${g(40 + r() * 20)} 6" opacity="0.95"/>`);
    const hi = (k0, t0, t1, sw, op) => { const i0 = Math.max(0, Math.round(t0 * ie)), i1 = Math.min(ie, Math.round(t1 * ie)); if (i1 - i0 < 2) return; C.raw(`<path d="${CKL.pathD(U.slice(i0, i1 + 1).map((q, j) => { const i = i0 + j; return [q[0] - N[i][0] * hu[i] * k0, q[1] - N[i][1] * hu[i] * k0]; }), false)}" fill="none" stroke="#fff8ea" stroke-width="${g(sw)}" stroke-linecap="round" opacity="${op}"/>`); };
    const ta = twistAt > 0 ? twistAt : 0.42; hi(0.5, 0.06, ta * 0.8, Math.max(4, wMax * 0.06), 0.92); hi(0.55, ta + 0.14, 0.86, Math.max(4, wMax * 0.06), 0.9); hi(1.4, 0.6, 0.8, 2.4, 0.5);
    for (const cl of ropeC) C.raw(`<path d="${CKL.pathD(cl.slice(2, -3).map(q => [q[0] - 2, q[1] - 3]), false)}" fill="none" stroke="#ffe2b4" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="26 10 12 8" opacity="0.85"/>`);
    for (const tg of tips) C.raw(`<circle cx="${g(tg.tip[0] - tg.u[0] * 5 - 2)}" cy="${g(tg.tip[1] - tg.u[1] * 5 - 2)}" r="2.6" fill="#fff6e4"/>`);
  }, { lw: 2.4 });
  // gobs that have let go: below the torn ropes, falling, each its own size
  const sz = [1, 0.66, 0.82], rt = tips.slice(0, Math.max(1, ropes - 1));
  for (let k = 0; k < gobs; k++) { const tg = rt[k % rt.length], dd = 26 + r() * 22, q = [tg.tip[0] + tg.u[0] * 12 - k * 22, tg.tip[1] + dd + 6]; bead(C, q, (7.5 + r() * 2.5) * sz[k % 3], [0.4, 1], Object.assign({}, col, { core: '#ffe2b4' })); }
  // gobs flying on ahead of the torn ropes, along the flight: elongated along it, each its own size, a glint on each
  const fly = []; for (const [t, k, off] of o.flying || []) { const i = Math.min(n - 2, Math.round(t * (n - 1))), d = [Pp[i + 1][0] - Pp[i][0], Pp[i + 1][1] - Pp[i][1]], q = [Pp[i][0] + N[i][0] * off * wMax, Pp[i][1] + N[i][1] * off * wMax]; bead(C, q, k, d, Object.assign({}, col, { core: '#ffe2b4' })); fly.push(q); }
  return { Pp, U, Lo, N, ie, hu, hl, tips, ropeC, fly };
}
// a gob of pitch that has slapped onto a foe at p (R its reach): a flattened splat spread across the cloak with short
// fingers out from it, sideways and down, longest on the side it came from; the runs it sends down the cloak (clipped
// to the foe); a pale lit rim along its upper edges and gloss, so black reads on the dark cloak. from = the direction it
// travelled (radians). Returns { body (points), top (upper points) }
function tarSplat(C, F, p, R, { from = 0, runs = 4, col = TAR } = {}) { const r = C.r, shapes = [], tips = [];
  const body = CKL.blob(r, p, R * 0.5, 14, 0.4, 0.7); shapes.push(CKL.pathD(body, true));
  const fan = [[-2.9, 0.95], [-2.3, 0.6], [-1.0, 0.45], [0.1, 0.62], [0.9, 0.85], [1.55, 1.0], [2.2, 0.8]];
  for (const [a0, k] of fan) { const a = a0 + (r() - 0.5) * 0.25, len = R * k * (0.55 + r() * 0.3), tg = tongue([p[0] + Math.cos(a) * R * 0.32, p[1] + Math.sin(a) * R * 0.22], a, len, R * 0.36, { droop: len * 0.2, bead: 0.5 + r() * 0.2, bend: (r() - 0.5) * 0.3 }); shapes.push(tg.d); tips.push(tg); }
  onFoe(C, F, () => { for (let k = 0; k < runs; k++) { const x = p[0] - R * 0.45 + R * 0.9 * (k + 0.3 + r() * 0.4) / runs; run(C, [x, p[1] + R * 0.12], R * (0.9 + r() * 1.3), 4.2 + r() * 3.6, Object.assign({}, col, { core: '#ffd9a8' })); } });
  liquidBody(C, shapes, col, () => {
    C.raw(`<ellipse cx="${g(p[0] - R * 0.05)}" cy="${g(p[1] - R * 0.15)}" rx="${g(R * 0.66)}" ry="${g(R * 0.3)}" fill="#b8682a" opacity="0.85" filter="url(#soft)"/><ellipse cx="${g(p[0] - R * 0.12)}" cy="${g(p[1] - R * 0.2)}" rx="${g(R * 0.34)}" ry="${g(R * 0.12)}" fill="#f0a050" opacity="0.5" filter="url(#soft)"/>`);
    C.raw(`<path d="${smooth(body.filter(q => q[1] < p[1]).sort((a, b) => a[0] - b[0]).map(q => [q[0], q[1] + 2.5]), false, 0.8)}" fill="none" stroke="#ffd9a0" stroke-width="4.2" stroke-linecap="round" opacity="0.95"/>`);
    C.raw(`<path d="M${g(p[0] - R * 0.3)},${g(p[1] - R * 0.08)}q${g(R * 0.2)},${g(-R * 0.12)} ${g(R * 0.45)},${g(-R * 0.05)}" fill="none" stroke="#fff6e4" stroke-width="3.4" stroke-linecap="round"/><circle cx="${g(p[0] + R * 0.24)}" cy="${g(p[1] + R * 0.02)}" r="2.6" fill="#fff6e4"/>`);
    for (const tg of tips) C.raw(`<path d="M${g(tg.mid[0])},${g(tg.mid[1] - 2)}l${g(tg.u[0] * 7)},${g(tg.u[1] * 7)}" stroke="#ffe2b4" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/><circle cx="${g(tg.tip[0] - tg.u[0] * 4 - 1.5)}" cy="${g(tg.tip[1] - tg.u[1] * 4 - 1.5)}" r="1.8" fill="#fff6e4"/>`);
  }, { lw: 2.2 });
  return { body, tips }; }
module.exports = Object.assign(module.exports, { fireO, pitchSheet, tarSplat });
// a tapered limb of horn along pts (local units), w0 wide at its root to w1 at its tip, the tip rounded: the outline
// polygon's two sides and the sampled centre line
function hornTube(pts, w0, w1) { const Pp = CKL.catmull(pts, 10), N = CKL.normals(Pp), n = Pp.length, L = [], Rr = [];
  Pp.forEach((q, i) => { const t = i / (n - 1), w = (w0 + (w1 - w0) * Math.pow(t, 0.8)) / 2; L.push([q[0] + N[i][0] * w, q[1] + N[i][1] * w]); Rr.push([q[0] - N[i][0] * w, q[1] - N[i][1] * w]); });
  const e = Pp[n - 1], u = [e[0] - Pp[n - 2][0], e[1] - Pp[n - 2][1]], ul = Math.hypot(u[0], u[1]) || 1, tip = [e[0] + u[0] / ul * w1 * 0.6, e[1] + u[1] / ul * w1 * 0.6];
  return { d: smooth([...L, tip, ...Rr.slice().reverse()], true, 0.55), L, Rr, Pp, N }; }
// a red deer's antler, drawn in its own frame and placed with its grip point (local [2,-16], just above the burr) on
// card point p, turned a degrees (local up runs along a - 90), scale k. A curving main beam with a brow, bez and trez
// tine off its front and a two-pointed crown; the burr (a knobbled ring) at its base and the sawn pedicle below it
// showing its porous cut face; the horn grooved along its length, pearled near the base, shaded on its far side, lit
// along its near edge, its points worn pale. Returns { at(q) } mapping local points to the card, and its parts.
function antler(C, p, a, k, o = {}) { const r = C.r, parts = [
    { pts: [[0, 0], [2, -34], [10, -74], [14, -116], [7, -156], [-8, -194], [-24, -222]], w0: 30, w1: 17 },      // beam
    { pts: [[3, -26], [26, -36], [48, -54], [60, -80]], w0: 17, w1: 5 },                                       // brow tine
    { pts: [[10, -66], [32, -78], [48, -102]], w0: 15, w1: 4.5 },                                              // bez tine
    { pts: [[12, -134], [36, -150], [46, -178]], w0: 14, w1: 4.5 },                                           // trez tine
    { pts: [[-20, -216], [-22, -248], [-14, -276]], w0: 15, w1: 4.5 },                                        // crown, near point
    { pts: [[-24, -220], [-46, -238], [-64, -258]], w0: 14, w1: 4.5 }];                                        // crown, far point
  const T = parts.map(q => hornTube(q.pts, q.w0, q.w1)), cid = 'an' + C.id_();
  C.def(`<clipPath id="${cid}">${T.map(t => `<path d="${t.d}"/>`).join('')}</clipPath>`);
  const gp = o.grip || [2, -16];
  inImg(C, gp, p, a, k, C2 => {
    // the sawn pedicle under the burr: a short stub, its cut face pale and porous
    C2.raw(`<path d="M-13,4L-14,22L14,24L14,4Z" fill="#7e6240" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="0" cy="23" rx="14.5" ry="5" fill="#e6d6b4" stroke="${INK}" stroke-width="2.2"/>`);
    for (const [x, y] of [[-6, 23], [2, 22], [7, 24], [-1, 24.5], [4, 21.5]]) C2.raw(`<circle cx="${x}" cy="${y}" r="0.9" fill="#8a6a44"/>`);
    // the horn: ink round the whole, the bone-brown body, then (clipped) the far side's shade, the grain, the pale points
    C2.raw(T.map(t => `<path d="${t.d}" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`).join('') + T.map(t => `<path d="${t.d}" fill="#a4865c"/>`).join(''));
    C2.raw(`<g clip-path="url(#${cid})">`);
    T.forEach((t, j) => { const w0 = parts[j].w0, sh = t.Rr.map((q, i) => [q[0] + t.N[i][0] * w0 * 0.25, q[1] + t.N[i][1] * w0 * 0.25]);
      C2.raw(`<path d="${CKL.pathD([...t.Pp.map((q, i) => [q[0] - t.N[i][0] * w0 * 0.08, q[1] - t.N[i][1] * w0 * 0.08]), ...t.Rr.slice().reverse()], true)}" fill="#5c4226" opacity="0.55"/>`);
      C2.raw(`<path d="${CKL.pathD(t.L.slice(1, -2).map((q, i) => [q[0] - t.N[i + 1][0] * 2.2, q[1] - t.N[i + 1][1] * 2.2]), false)}" fill="none" stroke="#ecd9ae" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>`);
      // grooves running along the horn: broken dark lines at a few offsets across it, each wandering a little
      for (const kk of [-0.28, 0.05, 0.32]) C2.raw(`<path d="${CKL.pathD(t.Pp.slice(0, -2).map((q, i) => [q[0] + t.N[i][0] * w0 * kk * (1 - i / t.Pp.length * 0.5) + (r() - 0.5) * 0.8, q[1] + t.N[i][1] * w0 * kk * (1 - i / t.Pp.length * 0.5)]), false)}" fill="none" stroke="#3e2a16" stroke-width="1.1" opacity="0.65" stroke-dasharray="${g(6 + r() * 10)} ${g(3 + r() * 4)} ${g(10 + r() * 12)} ${g(4)}"/>`);
      // the worn pale point
      const m = t.Pp.length, i0 = Math.round(m * (j ? 0.74 : 0.9)); C2.raw(`<path d="${smooth([...t.L.slice(i0), ...t.Rr.slice(i0).reverse()], true, 0.6)}" fill="#efe4c8" opacity="0.8"/>`); });
    // pearling: small knobs crowding the lower beam
    const B = T[0]; for (let i = 1; i < Math.round(B.Pp.length * 0.4); i++) for (const sd of [-1, 1]) { if (r() < 0.35) continue; const q = [B.Pp[i][0] + B.N[i][0] * sd * (6 + r() * 7), B.Pp[i][1] + B.N[i][1] * sd * (6 + r() * 7)]; C2.raw(`<ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(1.6 + r())}" ry="${g(1.2 + r() * 0.8)}" fill="#7a5e3a" stroke="#3e2a16" stroke-width="0.7"/><circle cx="${g(q[0] - 0.6)}" cy="${g(q[1] - 0.6)}" r="0.7" fill="#f2e2bc"/>`); }
    C2.raw('</g>');
    // the burr: a knobbled ring round the base, wider than the beam, darker, each knob lit on top
    const ring = []; for (let i = 0; i < 18; i++) { const th = i / 18 * 6.283, rr = 1 + (r() - 0.5) * 0.25; ring.push([Math.cos(th) * 23 * rr, 2 + Math.sin(th) * 8 * rr]); }
    C2.raw(`<path d="${smooth(ring, true, 0.8)}" fill="#6e5232" stroke="${INK}" stroke-width="2.4"/>`);
    for (let i = 0; i < 12; i++) { const x = -20 + i * 3.6 + (r() - 0.5), y = 2 + Math.sin(i * 1.7) * 3 - 1; C2.raw(`<circle cx="${g(x)}" cy="${g(y)}" r="${g(2 + r() * 1.2)}" fill="#8a6a44" stroke="#2a1a0c" stroke-width="0.9"/><circle cx="${g(x - 0.7)}" cy="${g(y - 0.9)}" r="0.8" fill="#e8d4a8"/>`); }
  });
  const rr2 = a * Math.PI / 180, at2 = q => { const x = q[0] - gp[0], y = q[1] - gp[1]; return [p[0] + (x * Math.cos(rr2) - y * Math.sin(rr2)) * k, p[1] + (x * Math.sin(rr2) + y * Math.cos(rr2)) * k]; };
  return { at: at2, parts }; }
// a thin curl of horn shaved off a blade, falling: a little spiral ribbon at p, turned a, size k, pale with a dark edge
function shaving(C, p, a, k) { const L = [], Rr = [], n = 14;
  for (let i = 0; i <= n; i++) { const t = i / n, th = t * Math.PI * 1.55, rad = 10 * (1 - 0.55 * t), c = [Math.cos(th) * rad, Math.sin(th) * rad * 0.8], nn = [Math.cos(th), Math.sin(th)], w = 3.4 * (1 - 0.6 * t) + 0.6; L.push([c[0] + nn[0] * w, c[1] + nn[1] * w]); Rr.push([c[0] - nn[0] * w, c[1] - nn[1] * w]); }
  const d = smooth([...L, ...Rr.slice().reverse()], true, 0.6);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)},${g(k * 0.85)})"><path d="${d}" fill="#eadcb8" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><path d="${smooth(L.slice(1, 8), false, 0.7)}" fill="none" stroke="#fffaf0" stroke-width="1.2" stroke-linecap="round"/><path d="${smooth(Rr.slice(3, 10), false, 0.7)}" fill="none" stroke="#8a6c44" stroke-width="1" opacity="0.8"/></g>`); }
module.exports = Object.assign(module.exports, { antler, shaving, hornTube, heroM });
// a toadstool growing from p along angle a (degrees, -90 = straight up), h tall, its cap w across: a pale stalk that
// thickens to a bulb at its foot, with a torn ring of skirt under the cap; the cap a red dome shaded to its far side and
// lit on its crown, its rim turned under to show the cream gills, and white warts of uneven size scattered over it
function toadstool(C, p, a, h, w, { cap = '#b2321c', dark = '#5a120a' } = {}) { const r = C.r;
  inImg(C, [0, 0], p, a + 90, 1, C2 => {
    const bend = (r() - 0.5) * h * 0.18, st = [[0, 0], [bend * 0.4, -h * 0.4], [bend, -h * 0.8], [bend * 0.8, -h]], sw = w * 0.14;
    const T = hornTube(st, sw * 1.5, sw * 0.9);
    C2.raw(`<path d="${T.d}" fill="#e8dcc0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="${CKL.pathD(T.Rr.slice(0, -1), false)}" fill="none" stroke="#a8987a" stroke-width="${g(sw * 0.5)}" opacity="0.7"/><path d="${CKL.pathD(T.L.slice(1, -2).map(q => [q[0] + 1.5, q[1]]), false)}" fill="none" stroke="#fffaf0" stroke-width="1.4" opacity="0.8"/>`);
    // the torn skirt under the cap
    const sk = -h * 0.82; C2.raw(`<path d="M${g(bend - sw * 1.4)},${g(sk)}Q${g(bend)},${g(sk + 6)} ${g(bend + sw * 1.4)},${g(sk)}L${g(bend + sw * 1.2)},${g(sk + 8)}L${g(bend + sw * 0.4)},${g(sk + 5)}L${g(bend - sw * 0.3)},${g(sk + 9)}L${g(bend - sw * 1.2)},${g(sk + 6)}Z" fill="#efe6d0" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
    // the cap: gills under, dome over
    const cx = bend * 0.8, cy = -h, gl = smooth([[cx - w / 2, cy], [cx, cy + w * 0.12], [cx + w / 2, cy]], false, 0.8);
    C2.raw(`<path d="M${g(cx - w / 2)},${g(cy)}Q${g(cx)},${g(cy + w * 0.2)} ${g(cx + w / 2)},${g(cy)}Z" fill="#e6d4a8" stroke="${INK}" stroke-width="2"/>`);
    for (let i = 1; i < 9; i++) { const x = cx - w / 2 + w * i / 9; C2.raw(`<path d="M${g(x)},${g(cy + 1)}L${g(cx + (x - cx) * 0.3)},${g(cy + w * 0.1)}" stroke="#9a8460" stroke-width="1" opacity="0.8"/>`); }
    const dome = smooth([[cx - w / 2 - 2, cy + 2], [cx - w * 0.44, cy - w * 0.22], [cx - w * 0.2, cy - w * 0.4], [cx + w * 0.1, cy - w * 0.42], [cx + w * 0.38, cy - w * 0.28], [cx + w / 2 + 2, cy + 2]], true, 0.8);
    C2.cel(dome, cap, { w: 2.6, shadow: smooth([[cx + w * 0.05, cy - w * 0.45], [cx + w * 0.55, cy - w * 0.2], [cx + w * 0.55, cy + 4], [cx + w * 0.1, cy + 4]], true, 0.8), sh: 'rgba(40,6,2,0.45)', hatch: 0.15, tone: 0.1, rough: false });
    C2.raw(`<path d="M${g(cx - w * 0.36)},${g(cy - w * 0.2)}Q${g(cx - w * 0.2)},${g(cy - w * 0.36)} ${g(cx + w * 0.04)},${g(cy - w * 0.36)}" fill="none" stroke="#f2a08a" stroke-width="${g(Math.max(1.6, w * 0.05))}" stroke-linecap="round" opacity="0.85"/>`);
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7 - 0.5, x = cx + u * w * 0.8 + (r() - 0.5) * 4, y = cy - w * 0.36 * Math.cos(u * 2.4) + w * (0.06 + r() * 0.08), rr = w * (0.03 + r() * 0.035); C2.raw(`<path d="${CKL.pathD(CKL.blob(r, [x, y], rr, 6, 0.5, 0.7), true)}" fill="#f6f0e2" stroke="#4a2a1a" stroke-width="0.9"/>`); }
  }); }
module.exports = Object.assign(module.exports, { toadstool });
// a brown rat drawn in its own frame (nose at +x), placed at p turned a degrees, scale k (about 120 units nose to rump):
// a sleek body shaded under and lit along the back, fur ticks, a pointed head with a pink nose, a round pink-lined ear,
// a wet black eye with a glint, pink feet splayed (as leaping: fore feet reaching, hind feet trailing), a long pink
// tail that tapers
function rat(C, p, a, k, { flip = false, leap = true } = {}) { const r = C.r; C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(flip ? -k : k)},${g(k)})">`);
  const tail = [[-58, 4], [-90, 14], [-122, 6], [-150, 18], [-170, 10]], TT = hornTube(tail, 9, 2);
  C.raw(`<path d="${TT.d}" fill="#d88e8a" stroke="${INK}" stroke-width="2"/>`);
  const feet = leap ? [[[30, 18], [52, 30]], [[18, 20], [38, 34]], [[-38, 20], [-66, 30]], [[-46, 16], [-72, 22]]] : [[[30, 20], [34, 34]], [[-40, 20], [-44, 34]]];
  for (const [a2, b2] of feet) C.raw(`<path d="M${a2[0]},${a2[1]}L${b2[0]},${b2[1]}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${a2[0]},${a2[1]}L${b2[0]},${b2[1]}" stroke="#d88e8a" stroke-width="3.2" stroke-linecap="round"/>`);
  const body = smooth([[64, 6], [50, -10], [30, -20], [0, -24], [-34, -22], [-58, -10], [-64, 6], [-50, 20], [-10, 24], [30, 20], [52, 16]], true, 0.8);
  C.cel(body, '#5a4a3c', { w: 3, shadow: smooth([[-60, 4], [60, 6], [50, 18], [0, 26], [-52, 20]], true, 0.8), sh: 'rgba(16,8,4,0.5)', hatch: 0.25, tone: 0.15 });
  C.raw(`<path d="M-48,-14Q-10,-26 36,-16" fill="none" stroke="#a8927a" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`);
  let s = ''; for (let i = 0; i < 14; i++) { const x = -50 + r() * 96, y = -14 + r() * 26; s += `M${g(x)},${g(y)}l${g(-4 - r() * 3)},${g(-1 + r() * 2)}`; } C.raw(`<path d="${s}" stroke="#2a2018" stroke-width="1.1" opacity="0.6" fill="none"/>`);
  const head = smooth([[46, -14], [70, -12], [90, -2], [96, 4], [88, 10], [64, 16], [44, 12]], true, 0.8);
  C.cel(head, '#5e4e40', { w: 2.6, shadow: smooth([[44, 8], [96, 4], [70, 18]], true, 0.8), sh: 'rgba(16,8,4,0.45)', hatch: 0, tone: 0.1, rough: false });
  C.raw(`<ellipse cx="96" cy="4" rx="4" ry="3.4" fill="#e89a98" stroke="${INK}" stroke-width="1.4"/><ellipse cx="54" cy="-20" rx="11" ry="12" fill="#5e4e40" stroke="${INK}" stroke-width="2.2"/><ellipse cx="55" cy="-19" rx="6.5" ry="7.5" fill="#e0a0a0"/><circle cx="74" cy="-3" r="3.6" fill="#0c0806"/><circle cx="73" cy="-4.4" r="1.2" fill="#ffffff"/>`);
  C.raw(`<path d="M92,4l14,-5M92,6l15,2M91,8l12,7" stroke="#d8ccb8" stroke-width="0.9" opacity="0.8"/>`);
  C.raw('</g>'); }
module.exports = Object.assign(module.exports, { rat });
// a blowfly drawn in its own frame (head at +x), at p turned a, scale k (about 40 units long): a fat metallic
// green-black body (thorax and a rounded abdomen with a sheen), big dark-red eyes, two smoky see-through wings held
// back in a V and veined, thin legs tucked under; blur = wings in motion (a soft ghost of each wing a little ahead)
function fly(C, p, a, k, { blur = true } = {}) { C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})">`);
  for (const sd of [-1, 1]) C.raw(`<path d="M-2,2L-6,${10 * sd + 4}M4,2L6,${10 * sd + 5}" stroke="#14100c" stroke-width="1.6" fill="none"/>`);
  const ab = smooth([[-4, -7], [-16, -8], [-24, -3], [-25, 3], [-17, 8], [-4, 7]], true, 0.8);
  C.raw(`<path d="${ab}" fill="#1e3424" stroke="${INK}" stroke-width="2"/><path d="M-20,-4Q-12,-8 -5,-5" stroke="#7aa890" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  C.raw(`<ellipse cx="2" cy="0" rx="8" ry="7.5" fill="#24301e" stroke="${INK}" stroke-width="2"/><path d="M-2,-5Q2,-7 6,-5" stroke="#8ab49a" stroke-width="1.6" fill="none" opacity="0.8"/>`);
  C.raw(`<circle cx="12" cy="0" r="5.5" fill="#3a1410" stroke="${INK}" stroke-width="1.8"/><circle cx="13.5" cy="-2" r="1.4" fill="#f0c0b0"/>`);
  for (const [sd, op] of [[-1, 0.55], [1, 0.45]]) { const w = smooth([[0, -2 * sd], [-12, -14 * sd], [-26, -16 * sd], [-30, -10 * sd], [-16, -3 * sd]], true, 0.8);
    if (blur) C.raw(`<path d="${w}" fill="#dfe6ea" opacity="0.18" transform="rotate(${-18 * sd})"/>`);
    C.raw(`<path d="${w}" fill="#cfd8de" fill-opacity="${op}" stroke="#2a2e30" stroke-width="1.2"/><path d="M-2,${-3 * sd}L-24,${-13 * sd}M-10,${-9 * sd}L-18,${-4 * sd}" stroke="#4a5054" stroke-width="0.8" opacity="0.7"/>`); }
  C.raw('</g>'); }
module.exports = Object.assign(module.exports, { fly });
// a flake of gold leaf at p (size k, turned a): a crumpled scrap with a bright face and a darker fold across it, inked
function goldFlake(C, p, a, k) { const r = C.r, b = CKL.blob(r, [0, 0], 1, 6, 0.7, 0.6);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})"><path d="${CKL.pathD(b, true)}" fill="#f2c040" stroke="#4a2c08" stroke-width="${g(0.9 / k + 0.15)}"/><path d="M${g(b[0][0])},${g(b[0][1])}L${g(b[3][0])},${g(b[3][1])}L${g(b[4][0])},${g(b[4][1])}Z" fill="#a8701a" opacity="0.8"/><circle cx="${g(b[1][0] * 0.4)}" cy="${g(b[1][1] * 0.4)}" r="0.28" fill="#fffbe0"/></g>`); }
// a little book of gold leaf held open, in its own frame (spine at the origin, the pages opening upward along -y, about
// 90 units across): leather covers, cream interleaf pages fanned, the top leaf of gold lifting off the page at its edge
function leafBook(C, p, a, k) { inImg(C, [0, 0], p, a, k, C2 => {
  C2.cel(smooth([[-48, -6], [-44, -24], [0, -4], [44, -24], [48, -6], [0, 12]], true, 0.4), '#6a2a1c', { w: 2.6, tone: 0.2, hatch: 0.2, rough: false });
  for (const [dy, c] of [[0, '#d8ccb0'], [-3, '#e6dcc4'], [-6, '#f0e8d4']]) C2.raw(`<path d="M-42,${-18 + dy}Q-22,${-6 + dy} 0,${-2 + dy}Q22,${-6 + dy} 42,${-18 + dy}L40,${-12 + dy}Q20,${0 + dy} 0,${4 + dy}Q-20,${0 + dy} -40,${-12 + dy}Z" fill="${c}" stroke="${INK}" stroke-width="1.4"/>`);
  C2.raw(`<path d="M2,-9Q20,-14 34,-26Q40,-34 46,-38L42,-24Q26,-10 4,-4Z" fill="#f2c040" stroke="#4a2c08" stroke-width="1.6"/><path d="M10,-10Q24,-16 36,-28" stroke="#fff4c0" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-36,-16Q-18,-8 -2,-6" stroke="#d8a838" stroke-width="3" fill="none" opacity="0.8"/>`); }); }
module.exports = Object.assign(module.exports, { goldFlake, leafBook });
// a library cut-out pinned as pin() does, but only the part inside clip (a polygon in the image's own pixels): for a
// bottle drawn with its cork drawn out, and the like
function pinClip(C, id, clip, ip, cp, a = 0, s = 1, { flip = false } = {}) { const ref = def(C, id), cid = 'pc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(clip)}"/></clipPath>`);
  K.lit(C, () => C.raw(`<g transform="${T(ip, cp, a, s, flip)}" filter="url(#fig)"><g clip-path="url(#${cid})"><use href="#${ref}"/></g></g>`)); }
// a round iron buckler facing us at c (radius R, squashed sq across, turned a): its rim a darker band riveted at uneven
// spacing, the face dished (lit upper left, shadow lower right), a domed boss with a hard highlight; returns the face's
// outline points and a clip id for marks laid on it
function buckler(C, c, R, { sq = 0.9, a = 0 } = {}) { const r = C.r, cid = 'bk' + C.id_(), ring = (k, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.283; return [c[0] + Math.cos(t) * R * k * sq, c[1] + Math.sin(t) * R * k]; });
  const out = ring(1), face = ring(0.84); C.def(`<clipPath id="${cid}"><path d="${smooth(out, true, 0.8)}"/></clipPath>`);
  C.raw(`<path d="${smooth(out, true, 0.8)}" fill="#4a4e52" stroke="${INK}" stroke-width="3.4"/>`);
  C.cel(smooth(face, true, 0.8), C.rad('#a6acb0', '#3e4246', 0.35, 0.3, 0.85), { w: 2.2, hatch: 0.2, tone: 0.1, rough: false, shadow: smooth(ring(0.84).map(q => [q[0] + R * 0.18, q[1] + R * 0.18]), true, 0.8), sh: 'rgba(10,12,14,0.35)' });
  for (let i = 0; i < 9; i++) { const t = (i + r() * 0.4) / 9 * 6.283, q = [c[0] + Math.cos(t) * R * 0.92 * sq, c[1] + Math.sin(t) * R * 0.92]; C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(R * 0.045)}" fill="#8a9094" stroke="${INK}" stroke-width="1.2"/>`); }
  C.raw(`<ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(R * 0.26 * sq)}" ry="${g(R * 0.26)}" fill="${C.rad('#d4d8da', '#4a4e52', 0.35, 0.3, 0.8)}" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${g(c[0] - R * 0.08)}" cy="${g(c[1] - R * 0.09)}" rx="${g(R * 0.07)}" ry="${g(R * 0.045)}" fill="#ffffff" opacity="0.9"/>`);
  C.raw(`<path d="${smooth(ring(0.93).slice(15, 24), false, 0.8)}" fill="none" stroke="#d8dee2" stroke-width="2" opacity="0.7"/>`);
  return { out, face, cid }; }
module.exports = Object.assign(module.exports, { pinClip, buckler });
// a glass retort in its own frame (the bulb's centre at the origin, radius 60; the neck rising from its upper right and
// bending over into a long beak that runs out to the right and down to its tip at about (330,-24)), at p, scale k,
// turned a. Thin glass: a faint tint, the wall darker where it turns away, hard catch-lights; liquid `liq` lying level
// in the bulb (to `lv` of its height), boiling (bubbles of uneven size rising, a churned surface), its vapour in the neck.
// Returns { tip, at(q) }: the beak's tip on the card.
function retort(C, p, k, { a = 0, liq = '#d0602a', lv = 0.48 } = {}) { const r = C.r, cid = 'rt' + C.id_();
  const bulb = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 6.283; return [Math.cos(t) * 60, Math.sin(t) * 58]; });
  const beak = hornTube([[30, -50], [52, -82], [86, -100], [140, -96], [210, -74], [280, -48], [332, -26]], 34, 9);
  C.def(`<clipPath id="${cid}"><path d="${smooth(bulb, true, 0.8)}"/></clipPath>`);
  inImg(C, [0, 0], p, a, k, C2 => {
    C2.raw(`<path d="${beak.d}" fill="#cfe0dc" fill-opacity="0.35" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="${smooth(bulb, true, 0.8)}" fill="#cfe0dc" fill-opacity="0.3"/>`);
    const y0 = 58 - lv * 116; C2.raw(`<g clip-path="url(#${cid})"><rect x="-70" y="${g(y0)}" width="140" height="140" fill="${liq}" opacity="0.92"/><path d="${smooth(Array.from({ length: 9 }, (_, i) => [-62 + i * 15.5, y0 + (i % 2 ? -3 : 3) * (0.6 + r())]), false, 0.8)}" fill="none" stroke="#ffd8a8" stroke-width="3" opacity="0.8"/>`);
    for (let i = 0; i < 9; i++) { const x = -44 + r() * 88, y = y0 + 10 + r() * (58 - y0 - 14), rr = 2 + r() * 5; C2.raw(`<circle cx="${g(x)}" cy="${g(y)}" r="${g(rr)}" fill="#ffe2b8" fill-opacity="0.4" stroke="#fff0d8" stroke-width="1.1"/>`); }
    C2.raw(`<path d="M44,-6C50,20 40,44 20,54" fill="none" stroke="#3e5c5a" stroke-width="8" opacity="0.35"/></g>`);
    // vapour clouding the neck and beak
    C2.raw(`<path d="${CKL.pathD(beak.Pp.slice(0, Math.round(beak.Pp.length * 0.7)), false)}" fill="none" stroke="#f4f0e8" stroke-width="12" opacity="0.35" stroke-linecap="round"/>`);
    C2.raw(`<path d="${smooth(bulb, true, 0.8)}" fill="none" stroke="${INK}" stroke-width="3"/><path d="M-40,-30C-48,-10 -46,10 -38,26" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.9"/><ellipse cx="-18" cy="-40" rx="9" ry="4.5" fill="#ffffff" opacity="0.8" transform="rotate(-24 -18 -40)"/><path d="${CKL.pathD(beak.L.slice(2, -3).map(q => [q[0] - 2, q[1] + 3]), false)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`);
  });
  const rr2 = a * Math.PI / 180, at2 = q => [p[0] + (q[0] * Math.cos(rr2) - q[1] * Math.sin(rr2)) * k, p[1] + (q[0] * Math.sin(rr2) + q[1] * Math.cos(rr2)) * k];
  return { tip: at2([336, -24]), at: at2 }; }
// an iron ring stand (tripod) seen a little from above: a ring at c (rx across) on three splayed legs down to the floor
function tripod(C, c, rx, floorY) { const ry = rx * 0.28, legs = [[-0.95, 0.2], [0.95, 0.2], [0.15, 1]];
  for (const [u, v] of legs) { const top = [c[0] + u * rx, c[1] + v * ry], foot = [c[0] + u * rx * 1.5, floorY - (v > 0.5 ? 0 : 8)]; C.raw(`<path d="M${g(top[0])},${g(top[1])}L${g(foot[0])},${g(foot[1])}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${g(top[0])},${g(top[1])}L${g(foot[0])},${g(foot[1])}" stroke="#5a5e62" stroke-width="5" stroke-linecap="round"/><path d="M${g(top[0] - 1.5)},${g(top[1] + 4)}L${g(foot[0] - 1.5)},${g(foot[1] - 4)}" stroke="#a8aeb2" stroke-width="1.4" opacity="0.8"/>`); }
  C.raw(`<ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(rx)}" ry="${g(ry)}" fill="none" stroke="${INK}" stroke-width="10"/><ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(rx)}" ry="${g(ry)}" fill="none" stroke="#5a5e62" stroke-width="5.5"/><path d="M${g(c[0] - rx * 0.9)},${g(c[1] - ry * 0.3)}Q${g(c[0])},${g(c[1] - ry * 1.15)} ${g(c[0] + rx * 0.7)},${g(c[1] - ry * 0.6)}" fill="none" stroke="#b8bec2" stroke-width="1.6" opacity="0.8"/>`); }
// a small brass spirit lamp standing on the floor at foot (w wide): a squat round font, a collar and the wick tube,
// returns the wick's top
function spiritLamp(C, foot, w) { const h = w * 0.62, c = [foot[0], foot[1] - h * 0.45];
  C.cel(smooth([[c[0] - w / 2, foot[1] - 2], [c[0] - w / 2 - 2, c[1]], [c[0] - w * 0.3, c[1] - h * 0.42], [c[0] + w * 0.3, c[1] - h * 0.42], [c[0] + w / 2 + 2, c[1]], [c[0] + w / 2, foot[1] - 2]], true, 0.7), C.rad('#e8c070', '#6a4a18', 0.3, 0.3, 0.85), { w: 2.8, tone: 0.15, hatch: 0.15, rough: false });
  const t = [c[0], c[1] - h * 0.42 - 16]; C.raw(`<rect x="${g(c[0] - 7)}" y="${g(t[1])}" width="14" height="18" fill="#a8803a" stroke="${INK}" stroke-width="2"/><path d="M${g(c[0] - 2)},${g(t[1])}l1,-6l2,6" fill="#3a2a1a" stroke="${INK}" stroke-width="1.2"/><path d="M${g(c[0] - w * 0.3)},${g(c[1] - h * 0.2)}Q${g(c[0] - w * 0.1)},${g(c[1] - h * 0.36)} ${g(c[0] + w * 0.1)},${g(c[1] - h * 0.3)}" stroke="#fff0c0" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  return [t[0], t[1] - 5]; }
module.exports = Object.assign(module.exports, { retort, tripod, spiritLamp });
// ================================================================== third helper (2026-12-11, batch 2)
// a curling billow of fume: one rounded, lumpy lobe at c (radius rr) with a shade side under it, a lit crown, and an
// inked hook of a curl turning in on its shadow side (spin +1 clockwise, -1 counter), so a cloud built of them reads as
// rolling gas, not a blur. col = { body, shade, lit, ink }
const FUME = { body: '#8e9a3c', shade: '#3c4a1a', lit: '#d4dc86', ink: '#26300e' };
function billowLobe(C, c, rr, { col = FUME, spin = 1, op = 0.9, curl = true } = {}) { const r = C.r, b = CKL.blob(r, c, rr, 12, 0.16, 0.95), d = CKL.pathD(b, true), cid = 'bl' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  // a soft body (gas has no hard edge), the shade pooled under it, a lit crown; the ink only as a broken line along
  // the shadow side, where the roll turns under
  C.raw(`<g opacity="${op}"><path d="${d}" fill="${col.body}" filter="url(#soft)"/><g clip-path="url(#${cid})"><path d="${CKL.pathD(CKL.blob(r, [c[0] + rr * 0.2, c[1] + rr * 0.5], rr * 0.85, 10, 0.2, 0.9), true)}" fill="${col.shade}" opacity="0.55" filter="url(#soft)"/><path d="${CKL.pathD(CKL.blob(r, [c[0] - rr * 0.25, c[1] - rr * 0.42], rr * 0.5, 9, 0.2, 0.7), true)}" fill="${col.lit}" opacity="0.5" filter="url(#soft)"/></g>`);
  const lo = b.filter(q => q[1] > c[1] + rr * 0.1).sort((p, q) => p[0] - q[0]);
  if (lo.length > 2) C.raw(`<path d="${DL(CKL.catmull(lo, 3), false)}" fill="none" stroke="${col.ink}" stroke-width="${g(Math.max(1.4, rr * 0.04))}" stroke-linecap="round" stroke-dasharray="${g(rr * 0.5)} ${g(rr * 0.18)}" opacity="0.55"/>`);
  if (curl) { // where the roll turns under: one inked crescent inside the lower edge (no spiral, no letter shape), and the
    // lit lip of the roll along the crown
    const arc = (cx, cy, rad, a0, a1, sq = 0.75) => { const q = []; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; q.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * sq]); } return DL(CKL.catmull(q, 3), false); };
    const sk = spin > 0 ? 0 : Math.PI * 0.12;
    C.raw(`<path d="${arc(c[0] + rr * 0.12 * spin, c[1] + rr * 0.02, rr * 0.62, Math.PI * 0.18 + sk, Math.PI * 0.86 + sk)}" fill="none" stroke="${col.ink}" stroke-width="${g(Math.max(1.3, rr * 0.05))}" stroke-linecap="round" opacity="0.5"/><path d="${arc(c[0] - rr * 0.05, c[1] + rr * 0.05, rr * 0.8, Math.PI * 1.15, Math.PI * 1.6, 0.8)}" fill="none" stroke="${col.lit}" stroke-width="${g(Math.max(1.4, rr * 0.06))}" stroke-linecap="round" opacity="0.7"/>`); }
  C.raw('</g>'); }
// a body of fume rolling along pts: lobes from r0 to r1 in size, crowded, each with its own curl, the later ones drawn
// first (they are further off), a few small torn wisps off its edges; returns the lobes [x, y, r]
function billows(C, pts, r0, r1, { n = 8, col = FUME, op = 0.88, jit = 0.5, wisps = 3 } = {}) { const r = C.r, Pp = CKL.catmull(pts, 10), N = CKL.normals(Pp), lobes = [];
  for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i / (n - 1), j = Math.round(t * (Pp.length - 1)), rr = (r0 + (r1 - r0) * Math.sqrt(t)) * (0.8 + r() * 0.4), o = (r() - 0.5) * 2 * rr * jit; lobes.push([Pp[j][0] + N[j][0] * o, Pp[j][1] + N[j][1] * o, rr, i % 2 ? 1 : -1]); }
  for (let k = 0; k < wisps; k++) { const j = Math.round((0.3 + 0.6 * r()) * (Pp.length - 1)), sd = k % 2 ? 1 : -1, rr = r0 + (r1 - r0) * j / Pp.length, q = [Pp[j][0] + N[j][0] * sd * rr * 1.1, Pp[j][1] + N[j][1] * sd * rr * 1.1];
    P.dry(C, [q, [q[0] + N[j][0] * sd * rr * 0.5 + 20, q[1] + N[j][1] * sd * rr * 0.5 - 10], [q[0] + N[j][0] * sd * rr * 0.9 + 46, q[1] + N[j][1] * sd * rr * 0.9 - 30]], Math.max(3, rr * 0.12), col.body, { dry: 0.6, body: false, op: op * 0.6, bristles: 3 }); }
  for (const L of lobes.slice().reverse()) billowLobe(C, [L[0], L[1]], L[2], { col, spin: L[3], op });
  return lobes; }
// a pair of hand bellows drawn on the card from three points: the nose N (where the two boards meet, behind the
// nozzle), and the two grips gU, gL (the ends of the upper and lower handles, in the fists). The boards hinge at the
// nose: each runs from N back toward its own grip, and its handle runs on from the board's wide end to the grip. Seen a
// little from above: the upper board shows its teardrop face (wood, grain, lit along its edge), the pleated leather
// hangs between the two boards' near edges (accordion folds, light and dark, nailed along both edges with brass), the
// lower board shows its thick edge, a brass nose plate and a tapered brass nozzle run out along the lower board's line.
// Returns { tip } (the nozzle's mouth).
function bellows(C, N, gU, gL, { nozzle = 92, board = 0.66, face = 0.5, wood = '#7a4a26', leather = '#4a2e1c' } = {}) { const r = C.r;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]), nrm = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
  const dU = sub(gU, N), dL = sub(gL, N), LU = len(dU), LL = len(dL), uU = nrm(dU), uL = nrm(dL);
  const BU = [N[0] + uU[0] * LU * board, N[1] + uU[1] * LU * board], BL = [N[0] + uL[0] * LL * board, N[1] + uL[1] * LL * board];
  // the nozzle runs forward along the bisector of the two boards (out of the nose)
  const fw = nrm([-(uU[0] + uL[0]), -(uU[1] + uL[1])]), fn = [-fw[1], fw[0]], tip = [N[0] + fw[0] * nozzle, N[1] + fw[1] * nozzle];
  // a board's outline from the nose (t=0) to its wide back end (t=1): its centre line, its half-width profile (a teardrop)
  const prof = t => t < 0.72 ? 0.2 + 0.8 * Math.sin(t / 0.72 * Math.PI * 0.5) : Math.sqrt(Math.max(0.02, 1 - Math.pow((t - 0.72) / 0.3, 2)));   // a teardrop: narrow at the nose, round at the back
  const W = LU * board * 0.36, nU = [uU[1], -uU[0]].map(v => v * (uU[0] < 0 ? 1 : -1));   // the upper board's "up" side
  const up = nrm([-(uU[1]), uU[0]]); const upS = (up[1] < 0) ? up : [-up[0], -up[1]];
  const edgeU = [], faceU = [], edgeL = [];
  for (let i = 0; i <= 18; i++) { const t = i / 18, c = [N[0] + uU[0] * LU * board * t, N[1] + uU[1] * LU * board * t], w = W * prof(t); edgeU.push(c); faceU.push([c[0] + upS[0] * w * face * 2, c[1] + upS[1] * w * face * 2]); }
  // the back end of the upper face is rounded: close it with a curve from the last face point to the last edge point
  const endU = edgeU[18], endF = faceU[18], capU = [lerp2(endF, endU, 0.5).map((v, k) => v + uU[k] * W * 0.42)];
  for (let i = 0; i <= 18; i++) { const t = i / 18; edgeL.push([N[0] + uL[0] * LL * board * t, N[1] + uL[1] * LL * board * t]); }
  // the leather between the near edges: it bulges a little outward (down, toward us) between the boards
  const mid = i => lerp2(edgeU[i], edgeL[i], 0.5), bul = i => { const t = i / 18; return Math.sin(t * Math.PI * 0.5) * 14; };
  const leathOut = [...edgeU, ...edgeL.slice().reverse()];
  // handles (behind the fists): turned wood from each board's back end to just past its grip, a knob on the end
  const handle = (B, gp, u) => { const e = [gp[0] + u[0] * 22, gp[1] + u[1] * 22], n2 = [-u[1], u[0]], hw = 7.5, q = [[B[0] + n2[0] * hw, B[1] + n2[1] * hw], [e[0] + n2[0] * hw * 0.8, e[1] + n2[1] * hw * 0.8], [e[0] - n2[0] * hw * 0.8, e[1] - n2[1] * hw * 0.8], [B[0] - n2[0] * hw, B[1] - n2[1] * hw]];
    C.cel(poly(q), wood, { w: 2.6, tone: 0.15, hatch: 0, rough: false, shadow: poly([q[0].map((v, k) => (v + q[3][k]) / 2), q[1].map((v, k) => (v + q[2][k]) / 2), q[2], q[3]]), sh: 'rgba(30,12,4,0.45)' });
    C.raw(`<path d="M${g(q[0][0] * 0.7 + q[3][0] * 0.3)},${g(q[0][1] * 0.7 + q[3][1] * 0.3)}L${g(q[1][0] * 0.7 + q[2][0] * 0.3)},${g(q[1][1] * 0.7 + q[2][1] * 0.3)}" stroke="#e0b47c" stroke-width="2" opacity="0.7"/>`);
    for (const k of [0.3, 0.62]) { const p = lerp2(B, e, k); C.raw(`<path d="M${g(p[0] + n2[0] * hw)},${g(p[1] + n2[1] * hw)}L${g(p[0] - n2[0] * hw)},${g(p[1] - n2[1] * hw)}" stroke="${INK}" stroke-width="1.6" opacity="0.7"/>`); }
    C.raw(`<circle cx="${g(e[0] + u[0] * 7)}" cy="${g(e[1] + u[1] * 7)}" r="10" fill="${wood}" stroke="${INK}" stroke-width="2.4"/><circle cx="${g(e[0] + u[0] * 5 - 3)}" cy="${g(e[1] + u[1] * 5 - 3)}" r="3" fill="#e0b47c" opacity="0.7"/>`); };
  handle(BL, gL, uL); handle(BU, gU, uU);
  // the lower board's thick edge under the leather
  const edgeL2 = edgeL.map((q, i) => [q[0] + 0, q[1] + 9 * prof(i / 18) + 3]);
  C.cel(poly([...edgeL, ...edgeL2.slice().reverse()]), '#5a3418', { w: 2.6, tone: 0.1, hatch: 0.3, rough: false });
  // the leather: accordion folds radiating from the nose, each a lit half and a dark half, bulging toward us
  const nf = 7, cid = 'lt' + C.id_();
  const leath = smooth([...edgeU, ...edgeL.slice().reverse().map((q, j) => { const i = 18 - j; return [q[0] + fn[0] * 0, q[1] + bul(i) * 0.3]; })], true, 0.3);
  C.def(`<clipPath id="${cid}"><path d="${leath}"/></clipPath>`);
  C.raw(`<path d="${leath}" fill="${leather}"/>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  for (let k = 0; k < nf; k++) { const i0 = Math.round(4 + (14 * k) / nf), i1 = Math.round(4 + (14 * (k + 1)) / nf), im = Math.round((i0 + i1) / 2);
    const a0 = edgeU[i0], b0 = edgeL[i0], a1 = edgeU[i1], b1 = edgeL[i1], am = edgeU[im], bm = edgeL[im], mm = lerp2(am, bm, 0.5).map((v, kk) => v + fw[kk] * -6);
    C.raw(`<path d="${poly([a0, am, mm, bm, b0])}" fill="#7a5034" opacity="0.85"/><path d="${poly([am, a1, b1, bm, mm])}" fill="#2a180c" opacity="0.7"/><path d="M${g(am[0])},${g(am[1])}Q${g(mm[0])},${g(mm[1])} ${g(bm[0])},${g(bm[1])}" fill="none" stroke="#b08060" stroke-width="2" opacity="0.8"/><path d="M${g(a1[0])},${g(a1[1])}L${g(b1[0])},${g(b1[1])}" fill="none" stroke="${INK}" stroke-width="1.6" opacity="0.8"/>`); }
  // the gathered, creased leather near the nose
  for (let k = 0; k < 4; k++) { const i = 1 + k, a = edgeU[i], b = edgeL[i]; C.raw(`<path d="M${g(a[0])},${g(a[1])}L${g(b[0])},${g(b[1])}" stroke="#1a0e06" stroke-width="1.2" opacity="0.6"/>`); }
  C.raw('</g>');
  C.raw(`<path d="${leath}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
  // brass nails along the lower board's edge
  for (let i = 3; i <= 17; i += 2) { const q = edgeL[i]; C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1] + 1)}" r="2.6" fill="#d8b050" stroke="${INK}" stroke-width="1.1"/>`); }
  // the upper board: its face (lit wood, grain following the teardrop), its thick near edge, nails along it
  const faceD = smooth([...edgeU, capU[0], ...faceU.slice().reverse()], true, 0.45);
  const fg = C.lin('#b07844', '#6a3c1c', 90);
  C.cel(faceD, fg, { w: 3, tone: 0.1, hatch: 0, rough: false });
  for (const k of [0.25, 0.5, 0.75]) { const pts2 = edgeU.slice(2).map((q, i) => lerp2(q, faceU[i + 2], k)).map((q, i) => [q[0] + (r() - 0.5) * 1.5, q[1] + (r() - 0.5) * 1.5]); C.raw(`<path d="${DL(CKL.catmull(pts2, 3), false)}" fill="none" stroke="#3a1c08" stroke-width="1.5" opacity="0.75"/>`); }
  // a carved rosette (the air valve's cover) on the board's wide end, and a dark knot in the grain
  { const q = lerp2(edgeU[13], faceU[13], 0.5); C.raw(`<ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(W * 0.32)}" ry="${g(W * 0.32 * face)}" fill="#5a3014" stroke="${INK}" stroke-width="2"/><ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(W * 0.16)}" ry="${g(W * 0.16 * face)}" fill="#c89a5c" stroke="${INK}" stroke-width="1.4"/><path d="M${g(q[0] - W * 0.28)},${g(q[1] - W * 0.12 * face)}q${g(W * 0.2)},${g(-W * 0.2 * face)} ${g(W * 0.4)},${g(-W * 0.12 * face)}" stroke="#f0c890" stroke-width="1.6" fill="none" opacity="0.7"/>`); }
  C.raw(`<path d="${DL(faceU.slice(3, 16).map(q => [q[0] - upS[0] * 4, q[1] - upS[1] * 4]), false)}" fill="none" stroke="#f0c890" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>`);
  const edgeU2 = edgeU.map((q, i) => [q[0] - upS[0] * 7 * prof(i / 18), q[1] - upS[1] * 7 * prof(i / 18)]);
  C.cel(poly([...edgeU2, ...edgeU.slice().reverse()]), '#5a3418', { w: 2.2, tone: 0.1, hatch: 0, rough: false });
  for (let i = 3; i <= 17; i += 2) { const q = edgeU[i]; C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="2.6" fill="#d8b050" stroke="${INK}" stroke-width="1.1"/>`); }
  // the brass nose plate over the meeting of the boards, and the nozzle: a tapered tube with a ring and a lit side
  const P2 = (x, y) => [N[0] + fw[0] * x + fn[0] * y, N[1] + fw[1] * x + fn[1] * y];
  C.cel(smooth([P2(-34, -16), P2(4, -13), P2(10, 0), P2(4, 13), P2(-34, 16), P2(-40, 0)], true, 0.6), C.lin('#f0d080', '#8a6420', 90), { w: 2.6, tone: 0.1, hatch: 0, rough: false });
  C.cel(poly([P2(4, -10), P2(nozzle, -4), P2(nozzle, 4), P2(4, 10)]), C.lin('#f4dc90', '#7a5a1a', 90), { w: 2.4, tone: 0.1, hatch: 0, rough: false });
  C.raw(`<path d="M${g(P2(8, -6)[0])},${g(P2(8, -6)[1])}L${g(P2(nozzle - 6, -2.5)[0])},${g(P2(nozzle - 6, -2.5)[1])}" stroke="#fff4c8" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>`);
  for (const x of [16, nozzle - 3]) C.cel(poly([P2(x - 4, -(10 - x * 0.07) - 2), P2(x + 4, -(10 - x * 0.07) - 2), P2(x + 4, (10 - x * 0.07) + 2), P2(x - 4, (10 - x * 0.07) + 2)]), '#b08a30', { w: 2, tone: 0.1, hatch: 0, rough: false });
  C.raw(`<ellipse cx="${g(tip[0])}" cy="${g(tip[1])}" rx="2.6" ry="4.6" transform="rotate(${g(Math.atan2(fw[1], fw[0]) * 180 / Math.PI)} ${g(tip[0])} ${g(tip[1])})" fill="#140c04"/>`);
  return { tip, fw, BU, BL };
}
module.exports = Object.assign(module.exports, { FUME, billowLobe, billows, bellows });
// a cloth sack hanging from its tied neck, drawn in its own frame (the tie at the origin, the sack hanging down +y,
// about 140 units across its belly and 220 long), placed at p turned a (0 = hanging straight down), scale k. Burlap:
// a woven texture, the cloth gathered into the tie in pleats that run down from it and die out on the belly, its
// weight sagging into a fat bottom where the load lies in lumps; lit on the right (the card's light), shaded left and
// under; the tie a cord wound twice with a loose end; split = a burst seam low on the right, frayed, dark inside.
// Returns { at(q), split (the burst's centre on the card), splitL, splitR, bottom }.
function sack(C, p, a, k, { col = '#a8875a', dark = '#4e3820', lit = '#d8bd8a', split = true, lumps = [[-6, 186, 50], [-46, 120, 20]] } = {}) { const r = C.r, rr = a * Math.PI / 180;
  const at = q => [p[0] + (q[0] * Math.cos(rr) - q[1] * Math.sin(rr)) * k, p[1] + (q[0] * Math.sin(rr) + q[1] * Math.cos(rr)) * k];
  const outl = [[10, 4], [20, 22], [40, 52], [58, 96], [70, 140], [74, 178], [66, 204], [46, 220], [18, 226], [-10, 224], [-38, 222], [-62, 208], [-74, 182], [-72, 144], [-60, 98], [-40, 54], [-20, 22], [-10, 4]];
  const body = smooth(outl, true, 0.7), cid = 'sk' + C.id_(), pid = 'skw' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath><pattern id="${pid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(${g(-6)})"><path d="M0,1H6M0,4H6" stroke="#3a2610" stroke-width="1.1" opacity="0.18"/><path d="M1.5,0V6M4.5,0V6" stroke="#2a1c0c" stroke-width="0.9" opacity="0.14"/><path d="M0,2.5H6" stroke="#f0dcb0" stroke-width="0.7" opacity="0.2"/></pattern>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})">`);
  // the cloth gathered above the tie (mostly hidden in the fist)
  // the cloth gathered above the tie and standing up out of the fist in a frilled ruff, its pleats bunched
  { const ruff = [[-10, 6], [-14, -20], [-26, -44], [-30, -60], [-18, -56], [-12, -68], [-2, -58], [6, -70], [14, -56], [26, -62], [28, -44], [14, -20], [10, 6]];
    C.cel(smooth(ruff, true, 0.45), col, { w: 2.6, tone: 0.15, hatch: 0.15, rough: false, shadow: smooth([[-10, 6], [-14, -20], [-26, -44], [-30, -60], [-18, -56], [-6, -20], [0, 6]], true, 0.5), sh: 'rgba(40,24,8,0.4)' });
    C.raw(`<path d="M-6,-6L-16,-52M2,-8L-2,-58M8,-6L18,-54" stroke="${INK}" stroke-width="1.5" opacity="0.6" fill="none"/><path d="M4,-10L10,-56" stroke="${lit}" stroke-width="2.4" opacity="0.6"/>`); }
  C.raw(`<path d="${body}" fill="${col}"/><g clip-path="url(#${cid})">`);
  // shade on the left and under the belly, light on the right
  C.raw(`<path d="${smooth([[-80, 20], [-30, 40], [-18, 120], [-30, 200], [10, 232], [-80, 240]], true, 0.7)}" fill="${dark}" opacity="0.55"/><path d="${smooth([[-70, 196], [-20, 200], [40, 204], [80, 200], [80, 240], [-80, 240]], true, 0.7)}" fill="${dark}" opacity="0.5"/><path d="${smooth([[30, 40], [64, 100], [70, 150], [52, 160], [40, 110], [24, 60]], true, 0.7)}" fill="${lit}" opacity="0.55"/>`);
  // the load: lumps pressing out of the cloth, each lit on top and shadowed under, so the weight shows
  for (const [x, y, s2] of lumps) C.raw(`<ellipse cx="${g(x + s2 * 0.15)}" cy="${g(y + s2 * 0.4)}" rx="${g(s2 * 0.9)}" ry="${g(s2 * 0.45)}" fill="${dark}" opacity="0.5" filter="url(#soft)"/><ellipse cx="${g(x - s2 * 0.2)}" cy="${g(y - s2 * 0.25)}" rx="${g(s2 * 0.6)}" ry="${g(s2 * 0.32)}" fill="${lit}" opacity="0.45" filter="url(#soft)"/>`);
  // the weave over everything
  C.raw(`<path d="${body}" fill="url(#${pid})"/>`);
  { let d = ''; for (let i = 0; i < 16; i++) { const y = 20 + r() * 200, x = -70 + r() * 110; d += `M${g(x)},${g(y)}l${g(14 + r() * 22)},${g(-1 + r() * 2)}`; } C.raw(`<path d="${d}" stroke="#5a4024" stroke-width="1.6" opacity="0.35" fill="none" stroke-linecap="round"/>`); }
  // pleats pulled down from the tie: each a dark crease with a lit ridge beside it, dying out on the belly
  for (const [x0, x1, y1] of [[-8, -46, 120], [-3, -18, 96], [2, 10, 110], [6, 38, 130], [9, 58, 92]]) { const m = [(x0 + x1) / 2 + (r() - 0.5) * 8, y1 * 0.45], dd = `M${x0},8Q${g(m[0])},${g(m[1])} ${x1},${y1}`;
    C.raw(`<path d="${dd}" stroke="${dark}" stroke-width="9" fill="none" opacity="0.32" stroke-linecap="round" filter="url(#soft)"/><path d="${dd}" stroke="${INK}" stroke-width="1.5" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M${x0 + 4},10Q${g(m[0] + 6)},${g(m[1])} ${x1 + 6},${g(y1 * 0.8)}" stroke="${lit}" stroke-width="3.5" fill="none" opacity="0.5" stroke-linecap="round"/>`); }
  // a few loose fibres standing off the cloth
  for (let i = 0; i < 6; i++) { const q = outl[2 + Math.floor(r() * 13)]; C.raw(`<path d="M${g(q[0])},${g(q[1])}l${g((q[0] > 0 ? 1 : -1) * (3 + r() * 4))},${g(-2 + r() * 4)}" stroke="#7a6040" stroke-width="1" opacity="0.8"/>`); }
  C.raw(`</g><path d="${body}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  // the burst seam low on the right: a ragged dark mouth with frayed threads across it
  let sp = null;
  if (split) { const rim = [[52, 176], [64, 168], [74, 178], [74, 198], [66, 212], [56, 206], [54, 192]], rimD = smooth(rim, true, 0.5);
    C.raw(`<path d="${rimD}" fill="#140c06" stroke="${INK}" stroke-width="2.4"/>`);
    for (let i = 0; i < 4; i++) { const y = 176 + i * 9; C.raw(`<path d="M55,${y}q${g(8 + r() * 3)},${g(1 + r() * 3)} ${g(16 + r() * 3)},${g(-1 + r() * 3)}" stroke="#c8a878" stroke-width="1.2" fill="none" opacity="0.85"/>`); }
    C.raw(`<path d="M52,174l-6,-5M66,166l4,-7M68,212l5,5M56,208l-5,5" stroke="#7a6040" stroke-width="1.4"/>`); sp = { c: at([66, 190]), l: at([60, 172]), rr: at([66, 208]) }; }
  // the tie: a cord wound twice round the gathered neck and its loose end hanging
  C.raw(`</g>`);
  const S = require('./surf');
  S.rope(C, [at([-14, 2]), at([0, 6]), at([14, 2])], 5 * k + 2.5); S.rope(C, [at([-13, 10]), at([0, 14]), at([13, 10])], 5 * k + 2.5);
  S.rope(C, [at([12, 12]), at([22, 28]), at([18, 50]), at([26, 66])], 4 * k + 2); S.knot(C, at([12, 11]), 5 * k + 3, a);
  return { at, outline: outl.map(at), split: sp && sp.c, splitL: sp && sp.l, splitR: sp && sp.rr, bottom: at([0, 226]) };
}
module.exports = Object.assign(module.exports, { sack });
// linen wound round a limb of a posed rig (bone, between joints ja and jb), in turns that spiral along it: each turn
// a band crossing the limb's front from its one measured edge to the other on a slant, bowed toward jb (it goes round a
// cylinder), and running on a little past each edge where it turns away behind; each turn laps over the one before it
// and casts a thin shadow on it. The linen is shaded as a cylinder (dark at both edges, lit toward the light side),
// woven (threads along the band and across it), and its edges fray a little. half = the limb's half-width at that
// point, measured from the bone's own drawn polygons. Returns { bands (closed path strings), c, u, n, half, ends }:
// ends[k] = [left end, right end] of turn k on the card.
function wrapLinen(C, R, bone, ja, jb, { turns = 4, t0 = 0.12, t1 = 0.82, w = 26, slant = 0.55, bow = 0.3, past = 4, body = '#efe8d8', shade = '#9a8c74', lit = '#ffffff', grow = 1.06, lightSide = -1 } = {}) {
  const r = C.r, a = R.J(ja), b = R.J(jb), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], pts = R.pts(bone);
  // the limb's half-width at a station along it: the widest of the drawn points near that station
  const halfAt = t => { const s = L * t, near = pts.filter(q => Math.abs((q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1] - s) < 14); const src = near.length > 2 ? near : pts; return Math.max(...src.map(q => Math.abs((q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]))) * grow; };
  const bands = [], cs = [], ends = [];
  const gid = 'wl' + C.id_();
  const e0 = [a[0] - n[0] * 60, a[1] - n[1] * 60], e1 = [a[0] + n[0] * 60, a[1] + n[1] * 60];
  for (let i = 0; i < turns; i++) { const t = t0 + (t1 - t0) * i / Math.max(1, turns - 1), c = [a[0] + u[0] * L * t, a[1] + u[1] * L * t], hw = halfAt(t), sl = w * slant;
    const Pq = (k, along) => [c[0] + n[0] * hw * k + u[0] * (along + sl * k * 0.5 + bow * w * (1 - k * k)), c[1] + n[1] * hw * k + u[1] * (along + sl * k * 0.5 + bow * w * (1 - k * k))];
    const top = [], bot = []; const ks = []; for (let j = 0; j <= 12; j++) ks.push(-1 - past / hw + (2 + 2 * past / hw) * j / 12);
    for (const k of ks) { const kk = Math.max(-1, Math.min(1, k)), nar = w * 0.5 * (1 - 0.35 * Math.pow(Math.abs(kk), 6)); top.push(Pq(k, -nar + (r() - 0.5) * 1.2)); bot.push(Pq(k, nar + (r() - 0.5) * 1.2)); }
    const d = smooth([...top, ...bot.slice().reverse()], true, 0.4); bands.push(d); cs.push(c); ends.push([lerp2(top[0], bot[0]), lerp2(top[12], bot[12])]);
    // the cylinder's shading across the limb: a gradient laid along n, from edge to edge
    const g1 = 'wg' + C.id_(), pA = [c[0] - n[0] * hw * 1.1, c[1] - n[1] * hw * 1.1], pB = [c[0] + n[0] * hw * 1.1, c[1] + n[1] * hw * 1.1], Ls = lightSide < 0 ? [0.32, 0.55] : [0.45, 0.68];
    C.def(`<linearGradient id="${g1}" gradientUnits="userSpaceOnUse" x1="${g(pA[0])}" y1="${g(pA[1])}" x2="${g(pB[0])}" y2="${g(pB[1])}"><stop offset="0" stop-color="${shade}"/><stop offset="${Ls[0]}" stop-color="${body}"/><stop offset="${(Ls[0] + Ls[1]) / 2}" stop-color="${lit}"/><stop offset="${Ls[1]}" stop-color="${body}"/><stop offset="1" stop-color="${shade}"/></linearGradient>`);
    // the shadow this turn casts on what lies under its trailing edge (the turn before, or the pad and skin)
    C.raw(`<path d="${smooth([...top.map(q => [q[0] - u[0] * 4, q[1] - u[1] * 4]), ...top.slice().reverse().map(q => [q[0] + u[0] * 3, q[1] + u[1] * 3])], true, 0.4)}" fill="#2a1a0c" opacity="0.35"/>`);
    C.raw(`<path d="${d}" fill="url(#${g1})" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
    // weave: threads along the band (following its bow) and a few across; a fold crease near the lower edge
    const cid = 'wc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
    let wv = ''; for (let m = 1; m < 6; m++) { const f0 = m / 6; wv += 'M' + top.map((q, j) => { const p2 = lerp2(q, bot[j], f0); return g(p2[0]) + ',' + g(p2[1]); }).join('L'); }
    let cr = ''; for (let j = 1; j < 12; j += 1) { const p1 = top[j], p2 = bot[j]; cr += `M${g(p1[0])},${g(p1[1])}L${g(p2[0])},${g(p2[1])}`; }
    C.raw(`<g clip-path="url(#${cid})"><path d="${wv}" stroke="#8a7a60" stroke-width="0.8" fill="none" opacity="0.45"/><path d="${cr}" stroke="#8a7a60" stroke-width="0.6" fill="none" opacity="0.25"/><path d="M${top.slice(2, 11).map(q => g(q[0] + u[0] * 3) + ',' + g(q[1] + u[1] * 3)).join('L')}" stroke="${lit}" stroke-width="1.6" fill="none" opacity="0.8"/></g>`);
    // frayed threads at the band's edges, here and there
    for (let k = 0; k < 2; k++) { const j = 2 + Math.floor(r() * 9), q = bot[j]; C.raw(`<path d="M${g(q[0])},${g(q[1])}q${g(u[0] * 4 + n[0] * 2)},${g(u[1] * 4 + n[1] * 2)} ${g(u[0] * 6 - n[0] * 2)},${g(u[1] * 6 - n[1] * 2)}" stroke="#d8ccb0" stroke-width="1" fill="none"/>`); }
  }
  return { bands, c: cs, u, n, half: halfAt(0.5), ends, a, b, L };
}
module.exports = Object.assign(module.exports, { wrapLinen });
// a flung sheet of heavy liquid along pts (lip first) that fans out as it flies: a thin strand at the lip, widening
// steadily to w at its far end, pinched once where it twists edge-on (at `twist`), its two edges lumpy and unlike each
// other; the far end is a ragged torn edge (it is coming apart there). A shade band under, a lit rim on its upper edge,
// broken glints. Returns { Pp, N, A (upper edge), B (lower edge), end (the torn edge's points, upper to lower), u }.
function fanSheet(C, pts, w, { twist = 0.32, pinch = 0.42, w0 = 0.08, col = TAR, lit = '#f2c890', n = 40 } = {}) { const r = C.r, Pp = CKL.catmull(pts, 14), N = CKL.normals(Pp), m = Pp.length, la = lumpsL(r, m, 5), lb = lumpsL(r, m, 7);
  const W = t => w * (w0 + (1 - w0) * Math.pow(t, 0.8)) * (1 - (1 - pinch) * Math.exp(-Math.pow((t - twist) / 0.07, 2)));
  const Au = [], Bl = []; for (let i = 0; i < m; i++) { const t = i / (m - 1), hw = W(t) / 2, s = N[i][1] < 0 ? 1 : -1; Au.push([Pp[i][0] + N[i][0] * s * hw * (0.8 + 0.4 * la[i]), Pp[i][1] + N[i][1] * s * hw * (0.8 + 0.4 * la[i])]); Bl.push([Pp[i][0] - N[i][0] * s * hw * (0.8 + 0.4 * lb[i]), Pp[i][1] - N[i][1] * s * hw * (0.8 + 0.4 * lb[i])]); }
  // the torn far edge: a zigzag across from the upper to the lower edge, bulging forward in tongues
  const e0 = Au[m - 1], e1 = Bl[m - 1], u = (() => { const a = Pp[m - 3], b = Pp[m - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })(), end = [];
  for (let k = 0; k <= 8; k++) { const t = k / 8, q = lerp2(e0, e1, t), fwd = (k % 2 ? 14 + r() * 14 : -4 - r() * 6); end.push([q[0] + u[0] * fwd, q[1] + u[1] * fwd]); }
  const d = CKL.pathD([...Au, ...end.slice(1, -1), ...Bl.slice().reverse()], true), cid = 'fs' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${col.body}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><g clip-path="url(#${cid})"><path d="${CKL.pathD([...Pp.map((q, i) => lerp2(q, Bl[i], 0.15)), ...Bl.slice().reverse()].concat(), true)}" fill="#000000" opacity="0.5"/>`
    + `<path d="${DL(Au.map((q, i) => lerp2(q, Pp[i], 0.18)).slice(2), false)}" fill="none" stroke="${lit}" stroke-width="3" stroke-linecap="round" opacity="0.75" stroke-dasharray="70 10 30 14"/>`
    + `<path d="${CKL.pathD([...Au.slice(Math.round(m * 0.42)).map((q, i) => lerp2(q, Pp[i + Math.round(m * 0.42)], 0.15)), ...Pp.slice(Math.round(m * 0.42)).map((q, i) => lerp2(q, Au[i + Math.round(m * 0.42)], 0.1)).reverse()], true)}" fill="#8a5430" opacity="0.55" filter="url(#soft)"/>`
    + `<path d="${DL(Pp.map((q, i) => lerp2(q, Au[i], 0.3)).slice(Math.round(m * 0.45), Math.round(m * 0.8)), false)}" fill="none" stroke="${lit}" stroke-width="2" stroke-linecap="round" opacity="0.5"/></g>`);
  return { Pp, N, A: Au, B: Bl, end, u };
}
module.exports = Object.assign(module.exports, { fanSheet });
// a leech along pts (card points, its head first): a soft tapered body, narrow at the head with a small mouth-sucker,
// swelling toward the rear to a broad round sucker; ringed across with fine segments, two thin rust-orange stripes
// down its back (the medicinal leech's markings), dark olive-black, a wet highlight along its upper side. gorged: it
// is swollen with what it drew, fatter and darker, its skin stretched glossy.
function leech(C, pts, w, { gorged = false } = {}) { const Pp = CKL.catmull(pts, 8), N = CKL.normals(Pp), m = Pp.length;
  const prof = t => (gorged ? 0.4 : 0.3) + (gorged ? 0.6 : 0.62) * Math.sin(Math.min(1, t / 0.78) * Math.PI * 0.5) * (t > 0.88 ? Math.sqrt(Math.max(0.05, 1 - (t - 0.88) / 0.14)) : 1);
  const Lf = [], Rt = []; for (let i = 0; i < m; i++) { const t = i / (m - 1), hw = w * prof(t) / 2; Lf.push([Pp[i][0] + N[i][0] * hw, Pp[i][1] + N[i][1] * hw]); Rt.push([Pp[i][0] - N[i][0] * hw, Pp[i][1] - N[i][1] * hw]); }
  const tail = Pp[m - 1], u = [(Pp[m - 1][0] - Pp[m - 2][0]), (Pp[m - 1][1] - Pp[m - 2][1])], ul = Math.hypot(u[0], u[1]) || 1, cap = [tail[0] + u[0] / ul * w * 0.25, tail[1] + u[1] / ul * w * 0.25];
  const d = smooth([...Lf, cap, ...Rt.slice().reverse()], true, 0.6), cid = 'lc' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  const base = gorged ? '#1a1612' : '#1c2016', up = Lf[Math.round(m / 2)][1] < Rt[Math.round(m / 2)][1] ? Lf : Rt, dn = up === Lf ? Rt : Lf;
  C.raw(`<path d="${d}" fill="${base}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><g clip-path="url(#${cid})">`);
  C.raw(`<path d="${DL([...Pp, ...dn.slice().reverse()], true)}" fill="#000" opacity="0.35"/>`);
  // rings across the body
  let rg = ''; for (let i = 2; i < m - 1; i += 1) { const a = Lf[i], b = Rt[i]; rg += `M${g(a[0])},${g(a[1])}L${g(b[0])},${g(b[1])}`; } C.raw(`<path d="${rg}" stroke="#000000" stroke-width="0.8" opacity="0.3"/>`);
  // the two stripes down its back
  for (const k of [0.32, 0.58]) C.raw(`<path d="${DL(Pp.map((q, i) => lerp2(q, up[i], k)).slice(1, -1), false)}" stroke="${gorged ? '#8a4a26' : '#9a6a2a'}" stroke-width="${g(Math.max(1.2, w * 0.05))}" fill="none" opacity="0.7" stroke-dasharray="${g(w * 0.5)} ${g(w * 0.12)}"/>`);
  C.raw(`<path d="${DL(Pp.map((q, i) => lerp2(q, up[i], 0.72)).slice(Math.round(m * 0.45), Math.round(m * 0.8)), false)}" stroke="#e8eee0" stroke-width="${g(Math.max(1.2, w * 0.05))}" fill="none" stroke-linecap="round" opacity="0.55"/><circle cx="${g(lerp2(Pp[Math.round(m * 0.62)], up[Math.round(m * 0.62)], 0.6)[0])}" cy="${g(lerp2(Pp[Math.round(m * 0.62)], up[Math.round(m * 0.62)], 0.6)[1])}" r="${g(Math.max(1.2, w * 0.05))}" fill="#ffffff" opacity="0.85"/>`);
  C.raw('</g>');
  // the head's small sucker, and the broad round sucker at the rear
  const h0 = Pp[0]; C.raw(`<circle cx="${g(h0[0])}" cy="${g(h0[1])}" r="${g(w * 0.16)}" fill="#1a140c" stroke="${INK}" stroke-width="1.4"/>`);
  C.raw(`<ellipse cx="${g(cap[0])}" cy="${g(cap[1])}" rx="${g(w * 0.2)}" ry="${g(w * 0.36)}" transform="rotate(${g(Math.atan2(u[1], u[0]) * 180 / Math.PI)} ${g(cap[0])} ${g(cap[1])})" fill="${base}" stroke="${INK}" stroke-width="1.6"/>`);
  return { head: h0, tail: cap };
}
// a wide-mouthed glass jar in its own frame: mouth at the origin, its body running down +y (H long, W across), placed
// at p turned a, scale 1; thin glass (a faint green tint, darker where the wall turns away, hard catch-lights), a
// thick rolled lip, a heavy base; what is in it is drawn by fn(C2) in the jar's frame, clipped to the inside
function jarGlass(C, p, a, { W = 74, H = 110, fn } = {}) { const cid = 'jg' + C.id_();
  const body = smooth([[-W * 0.42, 0], [-W * 0.42, 8], [-W * 0.5, 22], [-W * 0.5, H - 12], [-W * 0.42, H], [W * 0.42, H], [W * 0.5, H - 12], [W * 0.5, 22], [W * 0.42, 8], [W * 0.42, 0]], true, 0.4);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})">`);
  C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  C.raw(`<path d="${body}" fill="#cfe4d8" fill-opacity="0.22"/><g clip-path="url(#${cid})">`); if (fn) fn(C); C.raw('</g>');
  C.raw(`<path d="M${g(W * 0.42)},24L${g(W * 0.42)},${g(H - 14)}" stroke="#5a7a6a" stroke-width="6" opacity="0.45"/><path d="M${g(-W * 0.36)},28L${g(-W * 0.36)},${g(H - 20)}" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/><path d="M${g(-W * 0.22)},34L${g(-W * 0.22)},${g(H * 0.5)}" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`);
  C.raw(`<path d="${body}" fill="none" stroke="${INK}" stroke-width="2.8"/><rect x="${g(-W * 0.5)}" y="${g(H - 8)}" width="${g(W)}" height="9" rx="4" fill="#a8c4b4" fill-opacity="0.5" stroke="${INK}" stroke-width="2"/>`);
  C.raw(`<ellipse cx="0" cy="0" rx="${g(W * 0.48)}" ry="${g(W * 0.13)}" fill="#1a2a22" fill-opacity="0.6" stroke="${INK}" stroke-width="2.8"/><ellipse cx="0" cy="0" rx="${g(W * 0.48)}" ry="${g(W * 0.13)}" fill="none" stroke="#e8f4ee" stroke-width="1.6" opacity="0.7" transform="translate(0,-2)"/>`);
  C.raw('</g>'); }
module.exports = Object.assign(module.exports, { leech, jarGlass });
// a tied bunch of wormwood in its own frame: the twine binding at the origin, the stems running out along +x for
// `len` and fanning a little; on each stem silvery grey-green leaves cut deep into blunt lobes (feathery, pale on top,
// darker grey-green under), and at the tips drooping sprays of tiny round yellow-grey flower heads; placed at p turned
// a, scale k. wet: the leaves glisten and a drop hangs at each tip. Returns { tips } (card points of the stem tips).
function wormwoodBunch(C, p, a, k, { len = 150, wet = true, binding = true } = {}) { const r = C.r, rr = a * Math.PI / 180, at = q => [p[0] + (q[0] * Math.cos(rr) - q[1] * Math.sin(rr)) * k, p[1] + (q[0] * Math.sin(rr) + q[1] * Math.cos(rr)) * k], tips = [];
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})">`);
  const stems = [[-0.26, 0.9], [-0.12, 1.0], [0.02, 0.95], [0.14, 1.05], [0.28, 0.85]];
  // stems behind, the cut ends standing out below the binding
  for (const [ang, l] of stems) { const e = [Math.cos(ang) * len * l, Math.sin(ang) * len * l]; C.raw(`<path d="M${g(binding ? -26 : -4)},${g(ang * 6)}Q${g(e[0] * 0.45)},${g(e[1] * 0.3 - 6)} ${g(e[0])},${g(e[1])}" stroke="#4a5a3a" stroke-width="3.4" fill="none"/>`); }
  const leaf = (c, ang, s) => { // a leaf cut into lobes: a short midrib with 2-3 blunt lobes each side and one at the end
    const u = [Math.cos(ang), Math.sin(ang)], n = [-u[1], u[0]], lobes = [[0.25, 1], [0.25, -1], [0.55, 1], [0.55, -1], [0.85, 0.5], [0.85, -0.5], [1.05, 0]];
    let d = ''; const lobeD = (x, sd) => { const b = [c[0] + u[0] * s * x, c[1] + u[1] * s * x], dir = sd === 0 ? u : [u[0] * 0.5 + n[0] * sd, u[1] * 0.5 + n[1] * sd], L = s * (sd === 0 ? 0.35 : 0.42), t = [b[0] + dir[0] * L, b[1] + dir[1] * L], w = s * 0.12, nn = [-dir[1], dir[0]];
      return `M${g(b[0] + nn[0] * w)},${g(b[1] + nn[1] * w)}Q${g(t[0] + nn[0] * w * 1.6)},${g(t[1] + nn[1] * w * 1.6)} ${g(t[0] + dir[0] * w)},${g(t[1] + dir[1] * w)}Q${g(t[0] - nn[0] * w * 1.6)},${g(t[1] - nn[1] * w * 1.6)} ${g(b[0] - nn[0] * w)},${g(b[1] - nn[1] * w)}Z`; };
    for (const [x, sd] of lobes) d += lobeD(x, sd);
    C.raw(`<path d="${d}" fill="#8a9a84" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${g(c[0])},${g(c[1])}L${g(c[0] + u[0] * s)},${g(c[1] + u[1] * s)}" stroke="#d8e2d0" stroke-width="1.4" opacity="0.8"/>`);
    C.raw(`<path d="${lobeD(0.25, -1)}${lobeD(0.55, -1)}" fill="#5a6a54" opacity="0.6"/>`); };
  for (const [ang, l] of stems) { const e = [Math.cos(ang) * len * l, Math.sin(ang) * len * l];
    for (let i = 0; i < 5; i++) { const t = 0.12 + 0.19 * i, q = [e[0] * t, e[1] * t], sd = i % 2 ? 1 : -1; leaf(q, ang + sd * (0.6 + r() * 0.35), 20 + i * 2 + r() * 6); }
    // the flower spray at the tip: a drooping thin stalk set with tiny round heads
    // a short branched panicle: a drooping stalk with side twigs, each twig ending in a small cluster of heads
    const d0 = ang + 0.45, sp = [0, 0.5, 1].map(t => [e[0] + Math.cos(d0) * 26 * t, e[1] + Math.sin(d0) * 26 * t + 8 * t * t]);
    C.raw(`<path d="M${sp.map(q => g(q[0]) + ',' + g(q[1])).join('L')}" stroke="#5a6a44" stroke-width="1.6" fill="none"/>`);
    for (const [j, sd] of [[1, 1], [1, -1], [2, 1]]) { const b = sp[j], tw = [b[0] + Math.cos(d0 + sd * 0.9) * 9, b[1] + Math.sin(d0 + sd * 0.9) * 9 + 3];
      C.raw(`<path d="M${g(b[0])},${g(b[1])}L${g(tw[0])},${g(tw[1])}" stroke="#5a6a44" stroke-width="1.2"/>`);
      for (let h = 0; h < 3; h++) C.raw(`<circle cx="${g(tw[0] + (r() - 0.5) * 7)}" cy="${g(tw[1] + (r() - 0.3) * 6)}" r="${g(2.2 + r() * 1.6)}" fill="#c4b868" stroke="${INK}" stroke-width="0.9"/>`); }
    tips.push(at(sp[sp.length - 1])); }
  // the binding: twine wound round the stems, the cut stem ends below it
  if (binding) C.raw(`<path d="M-44,-8L-26,-8L-26,8L-44,8Z" fill="#6a7a4a" stroke="${INK}" stroke-width="1.8"/>`);
  if (binding) for (const x of [-22, -16, -10]) C.raw(`<path d="M${x},-12Q${x + 3},0 ${x},12" stroke="#c8a878" stroke-width="4" fill="none"/><path d="M${x},-12Q${x + 3},0 ${x},12" stroke="${INK}" stroke-width="1" fill="none" opacity="0.6"/>`);
  if (wet) for (const [ang, l] of stems) { const e = [Math.cos(ang) * len * l * 0.7, Math.sin(ang) * len * l * 0.7]; C.raw(`<circle cx="${g(e[0])}" cy="${g(e[1] - 4)}" r="2" fill="#ffffff" opacity="0.85"/>`); }
  C.raw('</g>'); return { tips, at };
}
module.exports = Object.assign(module.exports, { wormwoodBunch });
// ================================================================== batch 3 (leech redo and after)
// a medicinal leech along pts (card points, the narrow head end first): a FLAT animal, not a tube. Its outline tapers
// at both ends (the head to a blunt point, the rear less), and at the rear it ends in a broad round sucker disc, wider
// than the neck before it. Its back is olive-black with one faint broken ochre stripe and a wet gloss along the lit
// side; fine rings cross it close together, bowed toward the tail so they read round the flattened body. Where it
// twists (twist: list of t in 0..1) the body narrows to its thin edge and the other face shows: the belly, paler
// yellow-olive and mottled black. belly0: start on the belly side. disc: how much of the rear disc's face shows
// (0 edge-on .. 1 face-on); discOn: a card direction the disc is pressed flat against (latched), drawn splayed.
// mouth: 'bite' draws the head's small sucker cupped onto a surface. rim: a lit rim of colour on the lit edge, so it
// stands off a dark foe. Returns { head, tail, disc, Pp }.
function leechF(C, pts, w, { twist = [], belly0 = false, disc = 0.45, discOn = null, rim = null, mouth = null, light = [-0.6, -0.8] } = {}) {
  const Pp = CKL.catmull(pts, 12), N = CKL.normals(Pp), m = Pp.length, r = C.r;
  const prof = t => Math.sin(Math.PI * (0.06 + 0.8 * t)) ** 0.45 * (0.5 + 0.5 * Math.min(1, t / 0.66));
  const tw = t => { let k = 1; for (const c of twist) k = Math.min(k, Math.max(0.2, Math.abs(t - c) / 0.09)); return k; };
  const side = t => { let s = belly0 ? 1 : 0; for (const c of twist) if (t > c) s ^= 1; return s; };   // 1 = belly showing
  const Lf = [], Rt = [], hw = [];
  for (let i = 0; i < m; i++) { const t = i / (m - 1), h = w * prof(t) * tw(t) / 2; hw.push(h); Lf.push([Pp[i][0] + N[i][0] * h, Pp[i][1] + N[i][1] * h]); Rt.push([Pp[i][0] - N[i][0] * h, Pp[i][1] - N[i][1] * h]); }
  const tail = Pp[m - 1], u = [Pp[m - 1][0] - Pp[m - 3][0], Pp[m - 1][1] - Pp[m - 3][1]], ul = Math.hypot(u[0], u[1]) || 1, uu = [u[0] / ul, u[1] / ul], nn = [-uu[1], uu[0]];
  const hu = [Pp[0][0] - Pp[2][0], Pp[0][1] - Pp[2][1]], hl = Math.hypot(hu[0], hu[1]) || 1, hd = [hu[0] / hl, hu[1] / hl];
  const tip = [Pp[0][0] + hd[0] * w * 0.08, Pp[0][1] + hd[1] * w * 0.08];
  const outline = [tip, ...Lf, ...Rt.slice().reverse()], d = smooth(outline, true, 0.55), cid = 'lf' + C.id_();
  // the lit edge: of the two, the one facing the light
  const litL = (N[Math.round(m / 2)][0] * light[0] + N[Math.round(m / 2)][1] * light[1]) > 0, litE = litL ? Lf : Rt, dkE = litL ? Rt : Lf, sg = litL ? 1 : -1;
  // the rear disc: centred past the end of the body, its long axis across the body
  const dW = w * 0.74, dc = [tail[0] + uu[0] * w * 0.04, tail[1] + uu[1] * w * 0.04];
  const discD = () => { if (discOn) { const s = discOn, sl = Math.hypot(s[0], s[1]), su = [s[0] / sl, s[1] / sl], sn = [-su[1], su[0]], c = [dc[0] + su[0] * w * 0.12, dc[1] + su[1] * w * 0.12];
      return { c, d: smooth(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [c[0] + sn[0] * Math.cos(a) * dW * 0.62 + su[0] * Math.sin(a) * w * 0.13, c[1] + sn[1] * Math.cos(a) * dW * 0.62 + su[1] * Math.sin(a) * w * 0.13]; }), true, 0.9), ax: sn, th: su }; }
    const ry = Math.max(0.12, disc) * dW * 0.5; return { c: dc, d: smooth(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [dc[0] + nn[0] * Math.cos(a) * dW * 0.5 + uu[0] * Math.sin(a) * ry, dc[1] + nn[1] * Math.cos(a) * dW * 0.5 + uu[1] * Math.sin(a) * ry]; }), true, 0.9), ax: nn, th: uu, ry }; };
  const D = discD();
  const BACK = '#23261a', BACKL = '#55593a', BELLY = '#626236', BELLYL = '#a09a5c';
  if (!discOn && disc <= 0.6) freeDisc();
  if (rim) C.raw(`<path d="${d}" fill="none" stroke="${rim}" stroke-width="5" stroke-opacity="0.55"/>`);
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${BACK}"/><g clip-path="url(#${cid})">`);
  // the belly where it shows: the segments between twists
  let seg = []; const flush = () => { if (seg.length > 1) { const a = seg[0], b = seg[seg.length - 1]; C.raw(`<path d="${DL([...Lf.slice(a, b + 1), ...Rt.slice(a, b + 1).reverse()].map((q, i, A) => q), true)}" fill="${BELLY}"/>`);
      for (let i = a + 1; i < b; i += 2) { const q = lerp2(Lf[i], Rt[i], 0.2 + r() * 0.6); C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(Math.max(0.8, hw[i] * (0.08 + r() * 0.1)))}" fill="#1e1c0c" opacity="0.8"/>`); }
      C.raw(`<path d="${DL(Lf.slice(a, b + 1).map((q, k) => lerp2(Pp[a + k], litL ? q : Rt[a + k], 0.55)), false)}" stroke="${BELLYL}" stroke-width="${g(Math.max(1.2, w * 0.1))}" fill="none" opacity="0.7" stroke-linecap="round"/>`); } seg = []; };
  for (let i = 0; i < m; i++) { if (side(i / (m - 1))) seg.push(i); else flush(); } flush();
  // the back's lit side: a broad olive band along the lit edge, and the dark side's shadow
  C.raw(`<path d="${DL([...Pp, ...litE.slice().reverse()], true)}" fill="${BACKL}" opacity="0.55"/><path d="${DL([...Pp.map((q, i) => lerp2(q, dkE[i], 0.4)), ...dkE.slice().reverse()], true)}" fill="#000" opacity="0.4"/>`);
  // the rings: close, fine, bowed toward the tail; a light line under each for the relief of the segment
  let rg = '', rl = ''; const step = 1;
  for (let i = 2; i < m - 1; i += step) { const a = Lf[i], b = Rt[i], mid = [Pp[i][0] + (Pp[Math.min(m - 1, i + 1)][0] - Pp[i][0]) * 0.8, Pp[i][1] + (Pp[Math.min(m - 1, i + 1)][1] - Pp[i][1]) * 0.8];
    rg += `M${g(a[0])},${g(a[1])}Q${g(mid[0])},${g(mid[1])} ${g(b[0])},${g(b[1])}`; const a2 = Lf[Math.min(m - 1, i + 1)], b2 = Rt[Math.min(m - 1, i + 1)]; rl += `M${g(lerp2(a2, b2, 0.15)[0])},${g(lerp2(a2, b2, 0.15)[1])}L${g(lerp2(a2, b2, 0.5)[0])},${g(lerp2(a2, b2, 0.5)[1])}`; }
  C.raw(`<path d="${rg}" stroke="#000" stroke-width="${g(Math.max(0.6, w * 0.025))}" fill="none" opacity="0.32"/><path d="${rl}" stroke="#c8c898" stroke-width="${g(Math.max(0.4, w * 0.016))}" fill="none" opacity="0.14"/>`);
  // the faint broken stripe down the middle of its back (only on the back faces)
  let st = []; const sflush = () => { if (st.length > 2) C.raw(`<path d="${DL(st, false)}" stroke="#a87a3a" stroke-width="${g(Math.max(1, w * 0.06))}" fill="none" opacity="0.55" stroke-dasharray="${g(w * 0.42)} ${g(w * 0.14)}" stroke-linecap="round"/>`); st = []; };
  for (let i = 1; i < m - 1; i++) { const t = i / (m - 1); if (!side(t) && tw(t) > 0.6) st.push(lerp2(Pp[i], litE[i], 0.12)); else sflush(); } sflush();
  // the wet gloss: a long broken highlight along the lit side, and one hard glint
  const gl = []; for (let i = Math.round(m * 0.18); i < Math.round(m * 0.8); i++) gl.push(lerp2(Pp[i], litE[i], 0.62));
  const half = Math.round(gl.length * 0.55);
  C.raw(`<path d="${DL(gl.slice(0, half), false)}" stroke="#f0f2dc" stroke-width="${g(Math.max(1.2, w * 0.07))}" fill="none" stroke-linecap="round" opacity="0.75"/><path d="${DL(gl.slice(half + 2), false)}" stroke="#f0f2dc" stroke-width="${g(Math.max(1, w * 0.05))}" fill="none" stroke-linecap="round" opacity="0.5"/>`);
  { const q = gl[Math.round(gl.length * 0.3)]; if (q) C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(Math.max(1.3, w * 0.07))}" fill="#ffffff"/>`); }
  C.raw('</g>');
  C.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${g(Math.max(1.4, w * 0.075))}" stroke-linejoin="round"/>`);
  // the free disc: a round sucker capping the broad rear end; edge-on it peeks out behind the body's end as a rounded
  // pad with a lit lip, face-on it is drawn over the end with its shallow cup
  function freeDisc() { const cc = [D.c[0] + uu[0] * D.ry * 0.3, D.c[1] + uu[1] * D.ry * 0.3], ring = (k, ky, c0 = cc) => smooth(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [c0[0] + D.ax[0] * Math.cos(a) * dW * 0.5 * k + uu[0] * Math.sin(a) * D.ry * ky, c0[1] + D.ax[1] * Math.cos(a) * dW * 0.5 * k + uu[1] * Math.sin(a) * D.ry * ky]; }), true, 0.9);
    C.raw(`<path d="${ring(1, 1)}" fill="#3a3d26" stroke="${INK}" stroke-width="${g(Math.max(1.3, w * 0.06))}"/>`);
    if (disc > 0.6) C.raw(`<path d="${ring(0.62, 0.58, [cc[0] + uu[0] * D.ry * 0.1, cc[1] + uu[1] * D.ry * 0.1])}" fill="#2a2c1a" stroke="#1a1a0e" stroke-width="0.8" opacity="0.8"/>`);
    C.raw(`<path d="M${g(cc[0] + D.ax[0] * dW * 0.4 * sg - uu[0] * D.ry * 0.5)},${g(cc[1] + D.ax[1] * dW * 0.4 * sg - uu[1] * D.ry * 0.5)}Q${g(cc[0] + D.ax[0] * dW * 0.5 * sg)},${g(cc[1] + D.ax[1] * dW * 0.5 * sg)} ${g(cc[0] + D.ax[0] * dW * 0.36 * sg + uu[0] * D.ry * 0.6)},${g(cc[1] + D.ax[1] * dW * 0.36 * sg + uu[1] * D.ry * 0.6)}" stroke="#e8ecd0" stroke-width="${g(Math.max(1, w * 0.045))}" fill="none" opacity="0.7" stroke-linecap="round"/>`); }
  if (!discOn && disc > 0.6) freeDisc();
  // the disc pressed flat on a surface: drawn over the body's end, splayed, with a wet dark ring where it seals
  if (discOn) C.raw(`<path d="${D.d}" fill="${BACKL}" stroke="${INK}" stroke-width="2"/><path d="${DL([[D.c[0] - D.ax[0] * dW * 0.58, D.c[1] - D.ax[1] * dW * 0.58], [D.c[0] + D.ax[0] * dW * 0.58, D.c[1] + D.ax[1] * dW * 0.58]], false)}" stroke="#0a0a06" stroke-width="${g(w * 0.08)}" opacity="0.8"/>`);
  // the head: a small cupped sucker; biting, a wet dark spot spreads round it
  if (mouth === 'bite') C.raw(`<ellipse cx="${g(tip[0])}" cy="${g(tip[1])}" rx="${g(w * 0.2)}" ry="${g(w * 0.11)}" transform="rotate(${g(Math.atan2(hd[1], hd[0]) * 180 / Math.PI + 90)} ${g(tip[0])} ${g(tip[1])})" fill="#3a0a08" opacity="0.85"/>`);
  else C.raw(`<path d="M${g(tip[0] - N[0][0] * w * 0.07)},${g(tip[1] - N[0][1] * w * 0.07)}L${g(tip[0] + N[0][0] * w * 0.07)},${g(tip[1] + N[0][1] * w * 0.07)}" stroke="#0a0a06" stroke-width="${g(Math.max(1, w * 0.05))}" stroke-linecap="round"/>`);
  return { head: tip, tail: dc, disc: D, Pp };
}
module.exports = Object.assign(module.exports, { leechF });
// the foe's DRAWN outline (hy.foe draws smooth(outline, true, 0.75)): the same cubic curves sampled k steps each, so
// things set on its edge sit on the line the card shows, not on the polygon behind it
function edgePts(outline, t = 0.75, k = 16) { const n = outline.length, Pq = i => outline[(i + n) % n], out = [];
  for (let i = 0; i < n; i++) { const p0 = Pq(i - 1), p1 = Pq(i), p2 = Pq(i + 1), p3 = Pq(i + 2), c1 = [p1[0] + (p2[0] - p0[0]) / 6 * t, p1[1] + (p2[1] - p0[1]) / 6 * t], c2 = [p2[0] - (p3[0] - p1[0]) / 6 * t, p2[1] - (p3[1] - p1[1]) / 6 * t];
    for (let j = 0; j < k; j++) { const s = j / k, a = (1 - s) ** 3, b = 3 * (1 - s) ** 2 * s, c = 3 * (1 - s) * s * s, d = s ** 3; out.push([a * p1[0] + b * c1[0] + c * c2[0] + d * p2[0], a * p1[1] + b * c1[1] + c * c2[1] + d * p2[1]]); } }
  return out; }
// the point of a foe's drawn FRONT edge (the side facing the heroes) at card height y, with its outward normal
function frontAt(F, y, back = false) { const E = edgePts(F.outline), fr = (F.facing < 0 ? -1 : 1) * (back ? -1 : 1); let best = null;
  for (let i = 0; i < E.length; i++) { const a = E[i], b = E[(i + 1) % E.length]; if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue; const s = (y - a[1]) / (b[1] - a[1]), q = [a[0] + (b[0] - a[0]) * s, y];
    if (!best || q[0] * fr > best.p[0] * fr) { const tg = [b[0] - a[0], b[1] - a[1]], tl = Math.hypot(tg[0], tg[1]); let nn = [-tg[1] / tl, tg[0] / tl]; if (nn[0] * fr < 0) nn = [-nn[0], -nn[1]]; best = { p: q, n: nn }; } }
  return best; }
module.exports = Object.assign(module.exports, { edgePts, frontAt });
// a lidded wicker hamper standing on the floor, seen from a little above and to its left: bl = the front face's
// bottom-left corner on the floor, W its front width, H its height, dv the depth (the side face recedes along it).
// Woven, not flat: upright stakes, and weavers that pass over and under them (each cell a lit rounded bump with a dark
// under edge, alternate rows offset), the front face lit, the side face in shade, a thick wrapped rim, a dark inside
// seen through the open top with straw in it; the lid stands open on its back hinge, leaning back.
// Returns { mouth (the opening's 4 corners: front-left, front-right, back-right, back-left), front, side, lid, rim(t) }.
// drawInside(C) draws what stands in it (clipped to the opening, before the front rim); drawn in two calls:
//   const Hm = hamper(C, ...); ... Hm.inside(fn); Hm.front();  so things can be put in it between the back and the front
function hamper(C, bl, W, H, dv, { lidH = 0.7, col = '#b08a52', dark = '#5a4020', lit = '#dcc08a' } = {}) { const r = C.r;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const BL = bl, BR = [bl[0] + W, bl[1] - W * 0.03], TL = [bl[0] - W * 0.04, bl[1] - H], TR = [BR[0] + W * 0.04, BR[1] - H], TL2 = add(TL, dv), TR2 = add(TR, dv), BR2 = add(BR, dv);
  const mouth = [TL, TR, TR2, TL2], front = [BL, BR, TR, TL], side = [BR, BR2, TR2, TR];
  const lidUp = [dv[0] * 0.55, -H * lidH], lid = [TL2, TR2, add(TR2, lidUp), add(TL2, lidUp)];
  // weave on a face given by its four corners (bottom-left, bottom-right, top-right, top-left): stakes and weavers
  const weave = (Q, base, hi, lo, rows, cols) => { const at = (u, v) => { const b = [Q[0][0] + (Q[1][0] - Q[0][0]) * u, Q[0][1] + (Q[1][1] - Q[0][1]) * u], t = [Q[3][0] + (Q[2][0] - Q[3][0]) * u, Q[3][1] + (Q[2][1] - Q[3][1]) * u]; return [b[0] + (t[0] - b[0]) * v, b[1] + (t[1] - b[1]) * v]; };
    const cid = 'hw' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(Q)}"/></clipPath>`);
    C.raw(`<path d="${poly(Q)}" fill="${base}"/><g clip-path="url(#${cid})">`);
    for (let i = 0; i < rows; i++) for (let j = -1; j < cols + 1; j++) { if ((i + j) % 2) continue; const u0 = (j + (i % 2 ? 0.5 : 0)) / cols, u1 = u0 + 1.1 / cols, v0 = i / rows, v1 = (i + 1) / rows;
      const cell = [at(u0, v0 + 0.08 / rows), at(u1, v0 + 0.08 / rows), at(u1, v1 - 0.06 / rows), at(u0, v1 - 0.06 / rows)];
      C.raw(`<path d="${smooth(cell, true, 0.5)}" fill="${hi}" stroke="${lo}" stroke-width="1.2"/><path d="M${g(at(u0 + 0.15 / cols, v1 - 0.25 / rows)[0])},${g(at(u0 + 0.15 / cols, v1 - 0.25 / rows)[1])}L${g(at(u1 - 0.15 / cols, v1 - 0.25 / rows)[0])},${g(at(u1 - 0.15 / cols, v1 - 0.25 / rows)[1])}" stroke="#fff4d8" stroke-width="1.4" opacity="0.45"/>`); }
    for (let j = 0; j <= cols; j++) { const a = at(j / cols, 0), b = at(j / cols, 1); C.raw(`<path d="M${g(a[0])},${g(a[1])}L${g(b[0])},${g(b[1])}" stroke="${lo}" stroke-width="2" opacity="0.6"/>`); }
    C.raw('</g>'); C.raw(`<path d="${poly(Q)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`); };
  // a wrapped rim along a, b: a thick cane with slanted wraps
  const rimLine = (a, b, w = 11) => { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
    C.raw(`<path d="M${g(a[0])},${g(a[1])}L${g(b[0])},${g(b[1])}" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="M${g(a[0])},${g(a[1])}L${g(b[0])},${g(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${g(a[0] - n[0] * w * 0.22)},${g(a[1] - n[1] * w * 0.22)}L${g(b[0] - n[0] * w * 0.22)},${g(b[1] - n[1] * w * 0.22)}" stroke="${lit}" stroke-width="${w * 0.3}" stroke-linecap="round" opacity="0.8"/>`);
    let s = ''; for (let k = 8; k < L - 4; k += 9) { const p = [a[0] + u[0] * k, a[1] + u[1] * k]; s += `M${g(p[0] - n[0] * w / 2 - u[0] * 3)},${g(p[1] - n[1] * w / 2 - u[1] * 3)}L${g(p[0] + n[0] * w / 2 + u[0] * 3)},${g(p[1] + n[1] * w / 2 + u[1] * 3)}`; }
    C.raw(`<path d="${s}" stroke="${dark}" stroke-width="1.4" opacity="0.7"/>`); };
  const back = () => {
    // the lid, standing open behind: its inside face toward us (darker), woven, a rim round it
    weave([TL2, TR2, lid[2], lid[3]], '#6e5430', '#8a6a3e', '#3a2a14', 7, 14);
    C.raw(`<path d="${poly(lid)}" fill="#000" opacity="0.18"/>`);
    rimLine(lid[3], lid[2], 9); rimLine(lid[2], TR2, 8); rimLine(lid[3], TL2, 8);
    // the inside: the back wall dark, the straw bedding
    C.raw(`<path d="${poly(mouth)}" fill="#241a0e" stroke="${INK}" stroke-width="2.5"/>`);
    const cid = 'hm' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(mouth)}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`);
    let st = ''; for (let i = 0; i < 46; i++) { const u = r(), v = 0.15 + r() * 0.85, p0 = [TL[0] + (TR[0] - TL[0]) * u + dv[0] * (1 - v), TL[1] + (TR[1] - TL[1]) * u + dv[1] * (1 - v) + 4], a = (r() - 0.5) * 1.6, L = 14 + r() * 26; st += `M${g(p0[0])},${g(p0[1])}l${g(Math.cos(a) * L)},${g(Math.sin(a) * L * 0.4)}`; }
    C.raw(`<path d="${st}" stroke="#c8a860" stroke-width="2" opacity="0.8" stroke-linecap="round"/></g>`);
    rimLine(TL2, TR2, 10); };
  const frontF = () => { weave(side, '#6a4e2a', '#8a6838', '#2e200e', 10, 5); weave(front, col, lit, '#5a4020', 10, 14);
    // shade turning round the near corner, so the front face rounds into the side
    const gid = C.lin('rgba(0,0,0,0)', 'rgba(20,10,0,0.35)', 0); C.raw(`<path d="${poly(front)}" fill="${gid}"/>`);
    rimLine(TL, TR, 12); rimLine(TR, TR2, 11); rimLine(TL, TL2, 10);
    C.raw(`<path d="M${g(BL[0] - 6)},${g(BL[1] + 3)}L${g(BR2[0] + 10)},${g(BR2[1] + 2)}" stroke="#000" stroke-width="10" opacity="0.35" filter="url(#soft)"/>`); };
  return { mouth, front, side, lid, BL, BR, TL, TR, TL2, TR2, back, frontF };
}
// a corked glass flask, upright, its mouth at p (k = scale; about 110 tall at k = 1): a round body and a neck, liquid
// liq to card height `level`, cork in (cork: true) or out; a run of the liquid down its side when wet
function flask(C, p, k, { liq = '#8a2a1e', level, cork = true, wet = false, tint = '#cfe0dc', a = 0 } = {}) {
  const body = [[-7, 0], [-7, 34], [-26, 52], [-32, 76], [-26, 100], [0, 108], [26, 100], [32, 76], [26, 52], [7, 34], [7, 0]].map(([x, y]) => [x * k, y * k]);
  const rr = a * Math.PI / 180, T2 = q => [p[0] + q[0] * Math.cos(rr) - q[1] * Math.sin(rr), p[1] + q[0] * Math.sin(rr) + q[1] * Math.cos(rr)];
  const bd = body.map(T2), d = smooth(bd, true, 0.55), cid = 'fk' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${tint}" fill-opacity="0.25"/><g clip-path="url(#${cid})">`);
  if (level != null) { C.raw(`<rect x="${g(p[0] - 60 * k)}" y="${g(level)}" width="${g(120 * k)}" height="${g(140 * k)}" fill="${liq}" opacity="0.92"/><rect x="${g(p[0] - 60 * k)}" y="${g(level)}" width="${g(120 * k)}" height="${g(3)}" fill="#ffffff" opacity="0.35"/>`);
    C.raw(`<ellipse cx="${g(T2([-10 * k, 80 * k])[0])}" cy="${g(T2([-10 * k, 80 * k])[1])}" rx="${g(12 * k)}" ry="${g(16 * k)}" fill="#ffffff" opacity="0.18"/>`); }
  C.raw(`<path d="${smooth([[24, 56], [30, 76], [24, 98]].map(([x, y]) => T2([x * k, y * k])), false, 0.6)}" stroke="#2a3a34" stroke-width="${g(5 * k)}" fill="none" opacity="0.35"/></g>`);
  C.raw(`<path d="${smooth([[-22, 58], [-27, 76], [-22, 94]].map(([x, y]) => T2([x * k, y * k])), false, 0.6)}" stroke="#ffffff" stroke-width="${g(3.4 * k)}" fill="none" stroke-linecap="round" opacity="0.85"/><path d="M${g(T2([-4 * k, 6 * k])[0])},${g(T2([-4 * k, 6 * k])[1])}L${g(T2([-4 * k, 30 * k])[0])},${g(T2([-4 * k, 30 * k])[1])}" stroke="#ffffff" stroke-width="${g(1.8 * k)}" opacity="0.7"/>`);
  C.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${g(2.4 * Math.max(0.8, k))}"/>`);
  // the rolled lip and the cork
  const l0 = T2([-9 * k, 0]), l1 = T2([9 * k, 0]); C.raw(`<path d="M${g(l0[0])},${g(l0[1])}L${g(l1[0])},${g(l1[1])}" stroke="${INK}" stroke-width="${g(6 * k)}" stroke-linecap="round"/><path d="M${g(l0[0])},${g(l0[1])}L${g(l1[0])},${g(l1[1])}" stroke="#d8e6e0" stroke-width="${g(3 * k)}" stroke-linecap="round"/>`);
  if (cork) { const ck = [[-6, 2], [-7.5, -12], [7.5, -12], [6, 2]].map(([x, y]) => T2([x * k, y * k])); C.raw(`<path d="${poly(ck)}" fill="#a87a4a" stroke="${INK}" stroke-width="${g(1.8 * k)}"/><path d="M${g(ck[1][0])},${g(ck[1][1])}L${g(ck[2][0])},${g(ck[2][1])}" stroke="#d8b080" stroke-width="${g(2 * k)}"/>`); }
  if (wet) { const s0 = T2([18 * k, 44 * k]); run(C, s0, 40 * k, 2.6 * k, { body: liq, core: '#e8a090', shade: '#3a0a06' }); }
  return { body: bd, neck: [T2([0, 6 * k]), T2([0, 30 * k])], foot: T2([0, 108 * k]) };
}
module.exports = Object.assign(module.exports, { hamper, flask });

// ---- batch 4: drawn vessels (the library cut-outs of these have flat half-and-half facets, so they are drawn here)
// colour helpers: hex <-> rgb, a mix of two colours
const hx2 = c => { const s = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
const rgb2 = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixC = (a, b, t) => { const A2 = hx2(a), B2 = hx2(b); return rgb2(A2.map((v, i) => v + (B2[i] - v) * t)); };
// the shade of a lit surface: lambert from the key light, a specular sheen, a warm bounce from below (a fire), mapped
// dark -> col -> lite; n = the surface normal (x right, y up, z toward us)
function shadeAt(n, { lx = -1, col, dark, lite, spec = null, sp = 18, ks = 0.7, bounce = null, kb = 0.5, amb = 0.12, Lv = null }) {
  const L = Lv ? [Lv[0] * lx, Lv[1], Lv[2]] : [0.62 * lx, 0.55, 0.56], Ll = Math.hypot(...L), l = L.map(v => v / Ll);
  let t = amb + (1 - amb) * Math.max(0, n[0] * l[0] + n[1] * l[1] + n[2] * l[2]);
  let c = t < 0.5 ? mixC(dark, col, t * 2) : mixC(col, lite, (t - 0.5) * 2);
  if (bounce) { const b = Math.max(0, -n[1] * 0.8 + n[2] * 0.2 - 0.1); if (b > 0) c = mixC(c, bounce, Math.min(0.75, b * kb)); }
  if (spec) { const hv = [l[0], l[1], l[2] + 1], hl = Math.hypot(...hv), s = Math.max(0, (n[0] * hv[0] + n[1] * hv[1] + n[2] * hv[2]) / hl) ** sp; if (s > 0.02) c = mixC(c, spec, Math.min(1, s * ks)); }
  return c;
}
// a body of revolution (pot, dome, jar, furnace, cauldron) seen a little from above, shaded ring by ring so the shading
// follows its curve (never a split down the middle): base = card point at the middle of its bottom; prof = [[h, r], ...]
// from the bottom up (h above base, r the half-width there); e = how far we look down on it (a ring at height h is an
// ellipse r wide and r*e deep); lx = the light's side (-1 left, 1 right). top: 'open' shows the mouth (the inside dark),
// 'flat' a lid face. Returns { at(h, u) (a point on the near surface, u -1..1 across), back(h, u), rAt(h), ring(h, u0, u1)
// (the near arc as points), d (outline), clip (a clip-path url of the body), top (the top ring {c, rx, ry}) }.
function lathe(C, base, prof, o = {}) {
  const { e = 0.22, lx = -1, col = '#b8693a', dark = '#3a1a0c', lite = '#f0b484', spec = '#fff2d8', ink = INK, w = 3.5, top = 'none', inside = '#140a06', bounce = null, kb = 0.5, rimLit = null, sp = 18, ks = 0.7, n = 90, rough = true, draw = true, amb = 0.12, Lv = null } = o;
  const PR = CKL.catmull(prof.map(([h, r]) => [r, h]), 10).map(([r, h]) => [h, Math.max(0, r)]);
  const H = PR[PR.length - 1][0], rAt = h => { if (h <= PR[0][0]) return PR[0][1]; for (let i = 1; i < PR.length; i++) if (PR[i][0] >= h) { const a = PR[i - 1], b = PR[i], t = (h - a[0]) / Math.max(1e-6, b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return PR[PR.length - 1][1]; };
  const at = (h, u) => { const r = rAt(h); return [base[0] + r * u, base[1] - h + r * e * Math.sqrt(Math.max(0, 1 - u * u))]; };
  const back = (h, u) => { const r = rAt(h); return [base[0] + r * u, base[1] - h - r * e * Math.sqrt(Math.max(0, 1 - u * u))]; };
  const ring = (h, u0 = -1, u1 = 1, k = 24) => Array.from({ length: k + 1 }, (_, i) => at(h, u0 + (u1 - u0) * i / k));
  // the outline: per column, the lowest near point and the highest far point of every ring wide enough to reach it
  const hs = Array.from({ length: 160 }, (_, i) => H * i / 159), Rm = Math.max(...hs.map(rAt)), cols = 120, lo = [], hi = [];
  for (let j = 0; j <= cols; j++) { const x = -Rm + 2 * Rm * j / cols; let yl = -Infinity, yh = Infinity;
    for (const h of hs) { const r = rAt(h); if (r < Math.abs(x) - 1e-6 || r <= 0) continue; const q = r * e * Math.sqrt(Math.max(0, 1 - (x / r) ** 2)); yl = Math.max(yl, -h + q); yh = Math.min(yh, -h - q); }
    if (yl > -Infinity) { lo.push([base[0] + x, base[1] + yl]); hi.push([base[0] + x, base[1] + yh]); } }
  // the top: for an open or flat top, the outline runs round the far half of the top ring
  const outline = [...lo, ...hi.slice().reverse()], d = DL(outline, true), cid = 'lt' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  const topR = { c: [base[0], base[1] - H], rx: rAt(H), ry: rAt(H) * e };
  const ret = { at, back, rAt, ring, d, clip: `url(#${cid})`, cid, top: topR, H, outline, lo, hi };
  if (!draw) return ret;
  C.raw(`<path d="${d}" fill="${col}"/><g clip-path="url(#${cid})">`);
  // ring by ring, bottom to top: each near arc stroked with its own gradient across (lambert on the true normal)
  const NR = n, dh = H / NR;
  for (let i = 0; i <= NR; i++) { const h = Math.min(H, i * dh), r = rAt(h); if (r < 0.5) continue;
    const dr = (rAt(Math.min(H, h + dh)) - rAt(Math.max(0, h - dh))) / (Math.min(H, h + dh) - Math.max(0, h - dh) || 1), al = Math.atan(-dr), ca = Math.cos(al), sa = Math.sin(al);
    const st = []; for (let k = 0; k <= 10; k++) { const u = -1 + 2 * k / 10, z = Math.sqrt(Math.max(0, 1 - u * u)); st.push([k / 10, shadeAt([u * ca, sa, z * ca], { lx, col, dark, lite, spec, bounce, kb, sp, ks, amb, Lv })]); }
    const gid = 'lg' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${g(base[0] - r)}" y1="0" x2="${g(base[0] + r)}" y2="0">${st.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</linearGradient>`);
    C.raw(`<path d="${DL(ring(h, -1, 1, 28), false)}" fill="none" stroke="url(#${gid})" stroke-width="${g(dh * 2.6 + 1)}"/>`); }
  // the top face (flat) or the mouth (open): the top ring's ellipse, lit or dark inside
  if (top === 'flat') { const st = []; for (let k = 0; k <= 10; k++) st.push([k / 10, shadeAt([(-1 + k / 5) * 0.15, 0.97, 0.2], { lx, col, dark, lite, spec: null })]);
    const gid = 'lg' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${g(topR.c[0] - topR.rx)}" y1="0" x2="${g(topR.c[0] + topR.rx)}" y2="0">${st.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</linearGradient>`);
    C.raw(`<ellipse cx="${g(topR.c[0])}" cy="${g(topR.c[1])}" rx="${g(topR.rx)}" ry="${g(topR.ry)}" fill="url(#${gid})"/>`); }
  if (top === 'open') C.raw(`<ellipse cx="${g(topR.c[0])}" cy="${g(topR.c[1])}" rx="${g(topR.rx * 0.94)}" ry="${g(topR.ry * 0.9)}" fill="${inside}" stroke="${mixC(col, dark, 0.5)}" stroke-width="2"/>`);
  // the lit rim: the light catching the edge that faces it
  if (rimLit) C.raw(`<path d="${d}" fill="none" stroke="${rimLit}" stroke-width="5" opacity="0.75" transform="translate(${g(-lx * 3)},2.5)"/>`);
  C.raw('</g>');
  if (top === 'open' || top === 'flat') C.raw(`<ellipse cx="${g(topR.c[0])}" cy="${g(topR.c[1])}" rx="${g(topR.rx)}" ry="${g(topR.ry)}" fill="none" stroke="${ink}" stroke-width="${g(w * 0.7)}"/>`);
  if (w) C.raw(`<path d="${d}" fill="none" stroke="${ink}" stroke-width="${g(w)}" stroke-linejoin="round"${rough ? ' filter="url(#rough)"' : ''}/>`);
  return ret;
}
// a seam round a lathe body at height h: a dark groove with a lit lip under it, and rivets along it (nr of them across
// the visible half), each a little dome lit on the light's side and foreshortened toward the edges
function seam(C, L, h, { nr = 9, rr = 4.5, lx = -1, groove = '#2a1206', lip = '#ffd2a0', u0 = -0.97, u1 = 0.97, col = '#c07a48' } = {}) {
  const P1 = L.ring(h, u0, u1, 40), P2 = P1.map(q => [q[0], q[1] + 2.5]);
  C.raw(`<path d="${DL(P1, false)}" fill="none" stroke="${groove}" stroke-width="2.4" opacity="0.85"/><path d="${DL(P2, false)}" fill="none" stroke="${lip}" stroke-width="1.4" opacity="0.5"/>`);
  for (let i = 0; i < nr; i++) { const u = u0 + (u1 - u0) * (i + 0.5) / nr, q = L.at(h, u), k = Math.sqrt(Math.max(0.05, 1 - u * u)), lit = (u * lx) > -0.2;
    C.raw(`<ellipse cx="${g(q[0])}" cy="${g(q[1] + 1)}" rx="${g(rr * (0.35 + 0.65 * k))}" ry="${g(rr * 0.9)}" fill="${mixC(col, '#2a1206', lit ? 0.15 : 0.5)}" stroke="#1a0a04" stroke-width="1.1"/><circle cx="${g(q[0] + lx * rr * 0.3 * k)}" cy="${g(q[1] - rr * 0.25)}" r="${g(rr * 0.32)}" fill="${lip}" opacity="${lit ? 0.9 : 0.35}"/>`); }
}
// a tube along pts (a beak, a pipe, a handle, a rod), w0 wide at the start to w1 at the end, shaded across its round
// section band by band (so it reads as a cylinder, lit on the light's side), a specular line, an inked edge
function tube(C, pts, w0, w1, { lx = -1, col = '#b8693a', dark = '#3a1a0c', lite = '#f0b484', spec = '#fff2d8', ink = INK, w = 2.6, bands = 14, cap = 'round', bounce = null, open = false, inside = '#140a06', amb = 0.12, Lv = null, sp = 18, ks = 0.7 } = {}) {
  const Pp = CKL.catmull(pts, 12), N = CKL.normals(Pp), m = Pp.length, W = i => w0 + (w1 - w0) * i / (m - 1);
  const off = (u) => Pp.map((q, i) => [q[0] + N[i][0] * u * W(i) / 2, q[1] + N[i][1] * u * W(i) / 2]);
  const Lf = off(1), Rt = off(-1), outline = [...Lf, ...Rt.slice().reverse()], d = DL(outline, true);
  // the normal of the band across: its 2D direction on the card (N, y down) turned into a 3D normal (y up)
  const nm = N[Math.round(m / 2)], n2 = [nm[0], -nm[1]];
  C.raw(`<path d="${d}" fill="${col}"/>`);
  for (let b = 0; b < bands; b++) { const ua = -1 + 2 * b / bands, ub = -1 + 2 * (b + 1) / bands, u = (ua + ub) / 2, z = Math.sqrt(Math.max(0, 1 - u * u));
    const c = shadeAt([n2[0] * u, n2[1] * u, z], { lx, col, dark, lite, spec, bounce, amb, Lv, sp, ks });
    const A1 = off(ua - 0.02), B1 = off(ub + 0.02); C.raw(`<path d="${DL([...A1, ...B1.slice().reverse()], true)}" fill="${c}"/>`); }
  C.raw(`<path d="${d}" fill="none" stroke="${ink}" stroke-width="${g(w)}" stroke-linejoin="round"/>`);
  if (open) { const e0 = Pp[m - 1], ww = W(m - 1) / 2, u = [Pp[m - 1][0] - Pp[m - 2][0], Pp[m - 1][1] - Pp[m - 2][1]], an = Math.atan2(u[1], u[0]) * 180 / Math.PI;
    C.raw(`<ellipse cx="${g(e0[0])}" cy="${g(e0[1])}" rx="${g(ww * 0.4)}" ry="${g(ww)}" transform="rotate(${g(an)} ${g(e0[0])} ${g(e0[1])})" fill="${inside}" stroke="${ink}" stroke-width="${g(w * 0.8)}"/>`); }
  return { Pp, N, Lf, Rt, d, W };
}
// a soft blur filter of a given size (defined once per card)
function blurF(C, s) { C._bl = C._bl || {}; const id = 'bl' + String(s).replace('.', '_'); if (!C._bl[id]) { C._bl[id] = 1; C.def(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`); } return `url(#${id})`; }
module.exports = Object.assign(module.exports, { lathe, seam, tube, shadeAt, mixC, blurF });
// a leech gorged dark red with blood, flat and ringed: pts its centre line from the head (narrow, a small oral sucker)
// to the tail (broad, ending in the round rear disc). The body is drawn ring by ring, each ring shaded from its own
// normal (lit on the light's side), a dark crease between rings, a wet gloss along the lit side, an inked edge.
// headOn / tailOn: the outward normal of the surface that end is fastened to: the sucker is then a flattened pad
// pressed on that surface (with a wet dark seal), otherwise a free end. rim: a lit rim colour so it reads on a dark foe.
// Returns { head, tail, Pp, W } (W(t) the half-width at t).
function leechR(C, pts, w, { lx = 1, col = '#741018', dark = '#1c0306', lite = '#d0505a', spec = '#ffe8e8', headOn = null, tailOn = null, rim = null, rings = null, Lv = [0.7, 0.55, 0.45], head0 = 0.42, creaseOp = 0.35, scallop = 0.02, disc = true } = {}) {
  const Pp = CKL.catmull(pts, 16), m = Pp.length, N = CKL.normals(Pp);
  // gorged: narrow only toward the head (never to a point), swollen through the back two thirds, the tail end blunt
  const prof = t => (head0 + (1 - head0) * sstep(0, 0.55, t)) * (t > 0.9 ? 1 - 0.3 * ((t - 0.9) / 0.1) ** 2 : 1) * (t < 0.04 ? 0.8 + 0.2 * t / 0.04 : 1);
  let arc0 = 0; const S0 = Pp.map((q, i) => (i ? (arc0 += Math.hypot(q[0] - Pp[i - 1][0], q[1] - Pp[i - 1][1])) : 0));
  // the annuli show on the edge as a fine scallop (soft, not ridges)
  const hw = i => w * prof(i / (m - 1)) / 2 * (1 + scallop * Math.sin(S0[i] / (w * 0.16) * Math.PI * 2));
  const side = k => Pp.map((q, i) => [q[0] + N[i][0] * k * hw(i), q[1] + N[i][1] * k * hw(i)]);
  const Lf = side(1), Rt = side(-1), head = Pp[0], tail = Pp[m - 1];
  const tu = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
  const hU = tu(Pp[2], Pp[0]), tU = tu(Pp[m - 3], Pp[m - 1]);
  const capH = [head[0] + hU[0] * hw(0) * 0.9, head[1] + hU[1] * hw(0) * 0.9], capT = [tail[0] + tU[0] * hw(m - 1) * 0.8, tail[1] + tU[1] * hw(m - 1) * 0.8];
  const outline = [capH, ...Lf, capT, ...Rt.slice().reverse()], d = smooth(outline, true, 0.5), cid = 'lr' + C.id_();
  const pad = (p, n, rx, ry, seal) => { const a = Math.atan2(n[1], n[0]) * 180 / Math.PI + 90, c = [p[0] - n[0] * ry * 0.3, p[1] - n[1] * ry * 0.3];
    C.raw(`<ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(rx * 1.25)}" ry="${g(ry * 1.6)}" transform="rotate(${g(a)} ${g(c[0])} ${g(c[1])})" fill="#2a0204" opacity="${seal}" filter="url(#soft)"/>`);
    C.raw(`<ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(rx)}" ry="${g(ry)}" transform="rotate(${g(a)} ${g(c[0])} ${g(c[1])})" fill="${mixC(col, dark, 0.35)}" stroke="${INK}" stroke-width="2"/><path d="M${g(c[0] - Math.cos(a * Math.PI / 180) * rx * 0.7 + n[0] * ry * 0.3)},${g(c[1] - Math.sin(a * Math.PI / 180) * rx * 0.7 + n[1] * ry * 0.3)}L${g(c[0] + Math.cos(a * Math.PI / 180) * rx * 0.7 + n[0] * ry * 0.3)},${g(c[1] + Math.sin(a * Math.PI / 180) * rx * 0.7 + n[1] * ry * 0.3)}" stroke="${lite}" stroke-width="1.6" opacity="0.6"/>`); };
  if (tailOn) pad(capT, tailOn, hw(m - 1) * 1.4, hw(m - 1) * 0.42, 0.7);
  if (headOn) pad(capH, headOn, hw(0) * 1.7, hw(0) * 0.5, 0.8);
  if (rim) C.raw(`<path d="${d}" fill="none" stroke="${rim}" stroke-width="6" stroke-opacity="0.6" stroke-linejoin="round"/>`);
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${col}"/><g clip-path="url(#${cid})">`);
  // ring by ring: each ring a band across the body, split into strips across, each strip shaded from its normal
  let arc = 0; for (let i = 1; i < m; i++) arc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]);
  const nr = rings || Math.max(10, Math.round(arc / (w * 0.13))), st = Array.from({ length: nr + 1 }, (_, k) => Math.round(k * (m - 1) / nr));
  const NB = 9; let crease = '', lip = '';
  for (let k = 0; k < nr; k++) { const i0 = st[k], i1 = Math.max(i0 + 1, st[k + 1]), im = Math.round((i0 + i1) / 2), n2 = [N[im][0], -N[im][1]];
    for (let b = 0; b < NB; b++) { const ua = -1 + 2 * b / NB, ub = -1 + 2 * (b + 1) / NB, u = (ua + ub) / 2, z = Math.sqrt(Math.max(0, 1 - u * u)) * 0.8;
      // a ring is fuller in its middle: the front of each ring a touch lighter than its back
      const c = shadeAt([n2[0] * u, n2[1] * u, z], { lx, col, dark, lite, spec, sp: 26, ks: 0.9, amb: 0.08, Lv });
      const q = [];
      for (let i = i0; i <= i1; i++) q.push([Pp[i][0] + N[i][0] * (ua - 0.03) * hw(i), Pp[i][1] + N[i][1] * (ua - 0.03) * hw(i)]);
      for (let i = i1; i >= i0; i--) q.push([Pp[i][0] + N[i][0] * (ub + 0.03) * hw(i), Pp[i][1] + N[i][1] * (ub + 0.03) * hw(i)]);
      C.raw(`<path d="${DL(q, true)}" fill="${c}"/>`); }
    if (k > 0) { const a = Lf[i0], b2 = Rt[i0], bow = [Pp[Math.min(m - 1, i0 + 2)][0] - Pp[i0][0], Pp[Math.min(m - 1, i0 + 2)][1] - Pp[i0][1]];
      crease += `M${g(a[0])},${g(a[1])}Q${g(Pp[i0][0] + bow[0] * 0.8)},${g(Pp[i0][1] + bow[1] * 0.8)} ${g(b2[0])},${g(b2[1])}`;
      const i2 = Math.min(m - 1, i0 + 1), a2 = Lf[i2], b3 = Rt[i2]; lip += `M${g(a2[0])},${g(a2[1])}Q${g(Pp[i2][0] + bow[0] * 0.8)},${g(Pp[i2][1] + bow[1] * 0.8)} ${g(b3[0])},${g(b3[1])}`; } }
  C.raw(`<path d="${crease}" stroke="#120002" stroke-width="${g(Math.max(0.8, w * 0.035))}" fill="none" opacity="${creaseOp}"/><path d="${lip}" stroke="${lite}" stroke-width="${g(Math.max(0.6, w * 0.02))}" fill="none" opacity="${g(creaseOp * 0.6)}"/>`);
  // the wet gloss: a long broken highlight along the lit side, and one hard glint
  const ls = (N[Math.round(m / 2)][0] * lx + N[Math.round(m / 2)][1] * -0.8) > 0 ? 1 : -1, gl = Pp.map((q, i) => [q[0] + N[i][0] * ls * hw(i) * 0.5, q[1] + N[i][1] * ls * hw(i) * 0.5]).slice(Math.round(m * 0.2), Math.round(m * 0.82)), hf = Math.round(gl.length * 0.55);
  C.raw(`<path d="${DL(gl.slice(0, hf), false)}" stroke="${spec}" stroke-width="${g(Math.max(1.2, w * 0.08))}" fill="none" stroke-linecap="round" opacity="0.75"/><path d="${DL(gl.slice(hf + 3), false)}" stroke="${spec}" stroke-width="${g(Math.max(1, w * 0.05))}" fill="none" stroke-linecap="round" opacity="0.5"/>`);
  { const q = gl[Math.round(gl.length * 0.35)]; if (q) C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(Math.max(1.3, w * 0.07))}" fill="#ffffff"/>`); }
  C.raw('</g>');
  C.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${g(Math.max(1.6, w * 0.075))}" stroke-linejoin="round"/>`);
  // a free rear disc: a round sucker capping the broad end, its rim lit
  if (!tailOn && disc) { const a = Math.atan2(tU[1], tU[0]) * 180 / Math.PI, c = [capT[0] - tU[0] * hw(m - 1) * 0.2, capT[1] - tU[1] * hw(m - 1) * 0.2];
    C.raw(`<ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(hw(m - 1) * 0.36)}" ry="${g(hw(m - 1) * 1.08)}" transform="rotate(${g(a)} ${g(c[0])} ${g(c[1])})" fill="${mixC(col, dark, 0.3)}" stroke="${INK}" stroke-width="2"/><ellipse cx="${g(c[0] + tU[0] * 2)}" cy="${g(c[1] + tU[1] * 2)}" rx="${g(hw(m - 1) * 0.18)}" ry="${g(hw(m - 1) * 0.7)}" transform="rotate(${g(a)} ${g(c[0] + tU[0] * 2)} ${g(c[1] + tU[1] * 2)})" fill="${dark}" opacity="0.7"/>`); }
  return { head: capH, tail: capT, Pp, W: hw, N };
}
// a leech fastened by both ends to a surface and arched off it between them (the way a leech holds on as it moves):
// a = where its head is fastened, b = its tail disc, n = the surface's outward normal there, h = how high it arches
function leechArch(C, a, b, n, h, w, o = {}) { const ab = [b[0] - a[0], b[1] - a[1]], lift = (t, k) => [a[0] + ab[0] * t + n[0] * h * k, a[1] + ab[1] * t + n[1] * h * k];
  // a low hump: it rises from each sucker, the swollen back half sagging a little toward the surface
  return leechR(C, [a, lift(0.06, 0.55), lift(0.24, 1), lift(0.46, 0.96), lift(0.72, 0.7), lift(0.93, 0.36), b], w, Object.assign({ headOn: n, tailOn: n }, o)); }
module.exports = Object.assign(module.exports, { leechR, leechArch });
// furrowed bark (ironbark) over a limb or log, in a frame F(t, k) (t along, k across from kmin to kmax), between t0 and
// t1, clipped to the closed path clipD: a near-black base, and corky ridges running along it that wander, pinch and
// merge with their neighbours (the net of deep furrows real ironbark has), each ridge lit along the light's side and
// shaded on the other, with cross-checks; lx: the light's side across (k sign)
function furrowBark(C, F, clipD, t0, t1, kmin, kmax, { n = 7, lit = -1, base = '#1c1510', ridge = '#5e5040', hi = '#a8987c', lo = '#0e0a06' } = {}) { const r = C.r, cid = 'fb' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${clipD}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})"><path d="${clipD}" fill="${base}"/>`);
  const M = 18, W = (kmax - kmin) / n;
  for (let j = -1; j <= n; j++) { const amp = W * (0.12 + r() * 0.12), wl = lumpsL(r, M + 1, 3 + Math.floor(r() * 3)), hl = lumpsL(r, M + 1, 2), A1 = [], B1 = [], mid = [];
    for (let i = 0; i <= M; i++) { const t = t0 + (t1 - t0) * i / M, wob = (wl[i] - 0.5) * 2 * amp, k = kmin + W * (j + 0.5) + wob, hw = W * (0.28 + 0.26 * hl[i]);
      A1.push(F(t, k - hw)); B1.push(F(t, k + hw)); mid.push(F(t, k + lit * hw * 0.45)); }
    C.raw(`<path d="${smooth([...A1, ...B1.slice().reverse()], true, 0.5)}" fill="${ridge}" stroke="${lo}" stroke-width="2"/>`);
    C.raw(`<path d="${smooth(mid, false, 0.6)}" stroke="${hi}" stroke-width="${g(Math.max(1.4, W * 0.14))}" fill="none" opacity="0.8" stroke-linecap="round"/>`);
    // cross-checks: short dark breaks across the ridge
    let ck = ''; for (let i = 2; i < M - 1; i += 2 + Math.floor(r() * 3)) ck += `M${g(A1[i][0])},${g(A1[i][1])}L${g(B1[i + 1][0])},${g(B1[i + 1][1])}`;
    C.raw(`<path d="${ck}" stroke="${lo}" stroke-width="1.8" fill="none" opacity="0.85"/>`); }
  C.raw('</g>'); }
module.exports = Object.assign(module.exports, { furrowBark });
// ---- batch 5
// ironbark grown over a round limb, drawn in the limb's own frame F(t, k) (t along it, k across, k > 0 the upper,
// lit edge): long hard ridges running along the limb, spaced evenly in ANGLE round it (so they crowd together toward
// its edges, which makes it read round); each ridge wanders, swells and pinches along its length and breaks off into
// lengths where it pinches out; near-black furrows show between them; each ridge is toned by the limb's normal (lit
// above, dark below), lit along its upper lip, with rough grain and a few cross-checks. kU(t), kL(t): the limb's upper
// and lower half-widths at t. Clip it yourself.
function ironbark(C, F, t0, t1, kU, kL, { rows = 9, base = '#120c08', col = '#6a5c4a', dark = '#1e1610', lite = '#c8b89c' } = {}) {
  const r = C.r, kAt = (t, th) => { const c = (kU(t) - kL(t)) / 2, R = (kU(t) + kL(t)) / 2; return c + R * Math.sin(th); };
  { const P1 = [], P2 = []; for (let i = 0; i <= 30; i++) { const t = t0 + (t1 - t0) * i / 30; P1.push(F(t, kU(t) + 6)); P2.push(F(t, -kL(t) - 6)); }
    C.raw(`<path d="${smooth([...P1, ...P2.reverse()], true, 0.5)}" fill="${base}"/>`); }
  const M = 60, dth = Math.PI / rows;
  for (let j = 0; j < rows; j++) {
    const thc = -Math.PI / 2 + dth * (j + 0.5), nz = Math.cos(thc), ny = Math.sin(thc);
    const tone = mixC(dark, col, Math.max(0, Math.min(1, 0.3 + 0.7 * (0.5 + 0.5 * (ny * 0.85 + nz * 0.4))))), lip = mixC(col, lite, Math.max(0.1, Math.min(1, 0.35 + 0.65 * ny)));
    const wl = lumpsL(r, M + 1, 4 + Math.floor(r() * 4)), cl = lumpsL(r, M + 1, 3);
    // where the ridge breaks: a few points along it where its width pinches to nothing
    const brk = []; for (let tt = r() * 0.15; tt < 1; tt += 0.14 + r() * 0.22) brk.push(tt);
    const W = s => { let w = 0.22 + 0.32 * wl[Math.round(s * M)]; for (const b of brk) w *= Math.min(1, Math.abs(s - b) / 0.025); return w; };
    // walk the ridge, cutting it into pieces at the breaks
    let piece = [];
    const flush = () => { if (piece.length < 3) { piece = []; return; }
      const A1 = piece.map(p => F(p.t, kAt(p.t, p.c + p.w * dth))), B1 = piece.map(p => F(p.t, kAt(p.t, p.c - p.w * dth)));
      C.raw(`<path d="${smooth([...A1, ...B1.slice().reverse()], true, 0.5)}" fill="${tone}"/>`);
      C.raw(`<path d="${smooth(A1, false, 0.5)}" stroke="${lip}" stroke-width="${g(Math.max(1.2, 2.6 * (ny + 1) / 2))}" fill="none" opacity="0.75" stroke-linecap="round"/>`);
      C.raw(`<path d="${smooth(B1, false, 0.5)}" stroke="#070403" stroke-width="2" fill="none" opacity="0.7"/>`);
      // rough grain along the ridge
      const gm = piece.map(p => F(p.t, kAt(p.t, p.c + p.w * dth * (r() * 0.5 - 0.1))));
      if (gm.length > 4) C.raw(`<path d="${smooth(gm.slice(1, -1), false, 0.5)}" stroke="${mixC(tone, '#000000', 0.5)}" stroke-width="1.1" fill="none" opacity="0.7"/>`);
      piece = []; };
    for (let i = 0; i <= M; i++) { const s = i / M, t = t0 + (t1 - t0) * s, w = W(s), c = thc + (cl[i] - 0.5) * dth * 0.7;
      if (w < 0.05) { flush(); continue; } piece.push({ t, w, c }); }
    flush();
  }
  // a few cross-checks: short dark breaks across ridges
  let ck = ''; for (let i = 0; i < Math.round(rows * 3); i++) { const t = t0 + (t1 - t0) * r(), th = -Math.PI / 2 + Math.PI * (0.15 + 0.7 * r()), a = F(t, kAt(t, th - dth * 0.4)), b = F(t + 0.006, kAt(t, th + dth * 0.4)); ck += `M${g(a[0])},${g(a[1])}L${g(b[0])},${g(b[1])}`; }
  C.raw(`<path d="${ck}" stroke="#070403" stroke-width="2.2" fill="none" opacity="0.85"/>`);
}
module.exports = Object.assign(module.exports, { ironbark });
// ---- batch 6
// a mask of a posed rig's own drawing (white wherever the rig drew the bones in fo.only, or the whole figure): for
// laying a material (bark, wet, frost) exactly on a limb's real silhouette. Copied from parts_el figMask. fo = the
// options the rig was drawn with ({ cls, at, scale, hide, mirror, rot }); rot defaults to the card's tilt as hero() does.
function limbMask(C, pose, fo) { const n0 = C.body.length, cls = fo.cls || 'alchemist';
  rigFig(C, cls, pose, { at: fo.at, scale: fo.scale, rot: fo.rot ?? C.tilt, hide: fo.hide || [], only: fo.only, mirror: !!fo.mirror });
  const s = C.body.splice(n0).join(''), fid = 'lw' + C.id_(), mid = 'lm' + C.id_();
  C.def(`<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter>`);
  C.def(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1920" height="1412"><g filter="url(#${fid})">${s}</g></mask>`); return mid; }
module.exports = Object.assign(module.exports, { limbMask });
// ---- batch 7
// clear water poured or flung along pts (source first), drawn for a dark ground: a translucent pale body with no ink on
// its lit (upper) edge, a firm dark line only on its shade edge, a broken white core; a thread at the lip (w0) that
// swells to wMax, pinches where it twists, and past breakAt has broken into a string of beads, long ones first.
// Returns { Pp, end } (end = the last bead's centre).
function glassStream(C, pts, w0, wMax, { breakAt = 0.74, nb = 4, twists = 2, ph = 0.2, col = { body: '#c4d4e0', core: '#ffffff', shade: '#6f8698', edge: '#20303e' } } = {}) {
  const Pp = CKL.catmull(pts, 18), N = CKL.normals(Pp), n = Pp.length, ie = Math.round(breakAt * (n - 1));
  const W = t => (w0 + (wMax - w0) * sstep(0, 0.6, t)) * (0.55 + 0.45 * Math.pow(Math.abs(Math.cos(Math.PI * (t * twists + ph))), 0.7)) * (1 - 0.6 * sstep(breakAt - 0.1, breakAt, t));
  const A = [], B = []; for (let i = 0; i <= ie; i++) { const hw = Math.max(0.8, W(i / (n - 1)) / 2); A.push([Pp[i][0] + N[i][0] * hw, Pp[i][1] + N[i][1] * hw]); B.push([Pp[i][0] - N[i][0] * hw, Pp[i][1] - N[i][1] * hw]); }
  // which side is the lower (shade) side: the one whose offset points down on average
  const dn = N.slice(0, ie + 1).reduce((a, q) => a + q[1], 0) > 0 ? A : B, up = dn === A ? B : A;
  const body = CKL.pathD([...A, ...B.slice().reverse()], true), gl = blurF(C, 3);
  C.raw(`<path d="${body}" fill="#ffffff" opacity="0.18" filter="${gl}" transform="translate(0,0)"/><path d="${body}" fill="${col.body}" opacity="0.88"/>`);
  C.raw(`<path d="${CKL.pathD([...dn, ...dn.map((q, i) => [q[0] + (up[i][0] - q[0]) * 0.38, q[1] + (up[i][1] - q[1]) * 0.38]).reverse()], true)}" fill="${col.shade}" opacity="0.55"/>`);
  C.raw(`<path d="${CKL.pathD(dn, false)}" stroke="${col.edge}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="${CKL.pathD(up, false)}" stroke="${col.shade}" stroke-width="0.9" fill="none" opacity="0.7"/>`);
  const core = up.map((q, i) => [q[0] + (dn[i][0] - q[0]) * 0.28, q[1] + (dn[i][1] - q[1]) * 0.28]);
  C.raw(`<path d="${CKL.pathD(core.slice(2, -2), false)}" stroke="${col.core}" stroke-width="${g(Math.max(1.2, wMax * 0.14))}" fill="none" stroke-linecap="round" stroke-dasharray="${g(wMax * 2.4)} ${g(wMax * 0.6)} ${g(wMax * 1.1)} ${g(wMax * 0.5)}"/>`);
  // beads past the break: elongated along the path first, rounder and smaller toward the end
  let end = Pp[n - 1];
  for (let k = 0; k < nb; k++) { const t = breakAt + (1 - breakAt) * (0.12 + 0.86 * k / Math.max(1, nb - 1)), i = Math.min(n - 1, Math.round(t * (n - 1))), q = Pp[i], q0 = Pp[Math.max(0, i - 2)], u = [q[0] - q0[0], q[1] - q0[1]];
    const rr = Math.max(2.2, wMax * (0.42 - 0.06 * k)); clearBead(C, q, rr, u, { long: 1.9 - 0.25 * k, col }); end = q; }
  return { Pp, end };
}
// one clear drop at p (radius r) moving along dir: a pale body, its shade along its trailing underside, a firm edge on
// the shade side only, a hard white catch-light and a soft glow, so it catches the light on a dark ground; long = how
// drawn out it is along its flight
function clearBead(C, p, r, dir = [0, 1], { long = 1.4, col = { body: '#c4d4e0', core: '#ffffff', shade: '#6f8698', edge: '#20303e' }, glow = 0.35 } = {}) {
  const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], nn = [-u[1], u[0]], T = (x, y) => [p[0] + u[0] * x * r + nn[0] * y * r, p[1] + u[1] * x * r + nn[1] * y * r];
  const d = smooth([T(-1.4 * long, 0), T(-0.6, 0.72), T(0.3, 1.0), T(1.0, 0.5), T(1.05, -0.35), T(0.3, -0.98), T(-0.6, -0.72)], true, 0.9);
  C.raw(`<circle cx="${g(p[0])}" cy="${g(p[1])}" r="${g(r * 2.2)}" fill="#ffffff" opacity="${glow * 0.5}" filter="${blurF(C, 3)}"/><path d="${d}" fill="${col.body}" opacity="0.92"/>`);
  C.raw(`<path d="${smooth([T(-0.4, 0.75), T(0.4, 0.98), T(1.0, 0.45), T(0.55, 0.3), T(-0.2, 0.45)], true, 0.9)}" fill="${col.shade}" opacity="0.6"/><path d="${smooth([T(-1.2 * long, 0.05), T(-0.5, 0.74), T(0.3, 1.0), T(1.0, 0.5), T(1.05, -0.1)], false, 0.9)}" stroke="${col.edge}" stroke-width="${g(Math.max(1, r * 0.22))}" fill="none" stroke-linecap="round"/>`);
  C.raw(`<ellipse cx="${g(T(0.35, -0.42)[0])}" cy="${g(T(0.35, -0.42)[1])}" rx="${g(Math.max(1, r * 0.34))}" ry="${g(Math.max(0.8, r * 0.24))}" fill="${col.core}"/>`);
}
// water striking a surface: a low pale sheet thrown up and out from p (lean radians off straight up), its rim
// breaking into a few short fingers that each end in a clear drop, and a spray of drops of many sizes flung clear
// (reach R); no dark fill anywhere, so it reads as bright water on a dark cloak
function splashUp(C, p, R, { lean = 0.3, fingers = 6, spray = 9, spread = 2.4, lk = 1, heart = 0.26, col = { body: '#c8d6e2', core: '#ffffff', shade: '#71889a', edge: '#1c2a36' } } = {}) {
  const r = C.r, a0 = -Math.PI / 2 + lean, lens = [0.95, 0.55, 0.8, 0.42, 1.0, 0.62, 0.74], shapes = [], tg = [];
  // a low heaped sheet where it struck, then tongues thrown out of it that neck and swell into a drop at each tip,
  // sagging under their weight (rounded ends: pointed ones read as shards of glass)
  shapes.push(CKL.pathD(CKL.blob(r, [p[0], p[1] - R * 0.06], R * heart, 11, 0.45, 0.6), true));
  for (let k = 0; k < fingers; k++) { const a = a0 + (k / (fingers - 1) - 0.5) * spread + (r() - 0.5) * 0.25, len = R * lk * lens[k % 7] * (0.85 + r() * 0.3), w = R * (0.16 + r() * 0.07);
    const t = tongue([p[0] + Math.cos(a) * R * 0.1, p[1] + Math.sin(a) * R * 0.1], a, len, w, { droop: len * 0.45 * (0.4 + Math.abs(Math.cos(a))), bead: 0.5 + r() * 0.3, bend: (r() - 0.5) * 0.3 }); shapes.push(t.d); tg.push(t); }
  const cid = 'sp' + C.id_(); C.def(`<clipPath id="${cid}">${shapes.map(d => `<path d="${d}"/>`).join('')}</clipPath>`);
  C.raw(`<g filter="${blurF(C, 4)}" opacity="0.3">${shapes.map(d => `<path d="${d}" fill="#ffffff" stroke="#ffffff" stroke-width="6"/>`).join('')}</g>`);
  C.raw(`<g>${shapes.map(d => `<path d="${d}" fill="${col.edge}" stroke="${col.edge}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}${shapes.map(d => `<path d="${d}" fill="${col.body}"/>`).join('')}<g clip-path="url(#${cid})"><ellipse cx="${g(p[0] + R * 0.1)}" cy="${g(p[1] + R * 0.12)}" rx="${g(R * 0.7)}" ry="${g(R * 0.3)}" fill="${col.shade}" opacity="0.5"/><circle cx="${g(p[0])}" cy="${g(p[1] - R * 0.1)}" r="${g(R * 0.22)}" fill="${col.core}" opacity="0.8"/></g></g>`);
  for (const t of tg) C.raw(`<path d="M${g(t.mid[0])},${g(t.mid[1])}l${g(t.u[0] * 9)},${g(t.u[1] * 9)}" stroke="${col.core}" stroke-width="2" stroke-linecap="round" opacity="0.9"/><circle cx="${g(t.tip[0] - t.u[0] * 3 - 1.2)}" cy="${g(t.tip[1] - t.u[1] * 3 - 1.4)}" r="${g(Math.max(1.3, R * 0.03))}" fill="${col.core}"/>`);
  for (let k = 0; k < spray; k++) { const a = a0 + (r() - 0.5) * spread * 1.1, dd = R * (0.95 + r() * 0.7), q = [p[0] + Math.cos(a) * dd, p[1] + Math.sin(a) * dd + dd * 0.15], rr = 1.6 + r() * 3.2; clearBead(C, q, rr, [Math.cos(a), Math.sin(a) + 0.5], { long: 1 + r() * 0.6, col, glow: 0.5 }); }
}
module.exports = Object.assign(module.exports, { glassStream, clearBead, splashUp });
// a falling drop of burning liquid at p moving along dir: a white-hot core in an orange teardrop with a dark crust at its
// trailing edge, a soft orange glow, and the streak of its fall behind it (len px), orange fading to nothing
function fireDrop(C, p, r, dir = [0, 1], len = 40) {
  const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], nn = [-u[1], u[0]], T = (x, y) => [p[0] + u[0] * x * r + nn[0] * y * r, p[1] + u[1] * x * r + nn[1] * y * r];
  const gid = 'fd' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${g(p[0] - u[0] * len)}" y1="${g(p[1] - u[1] * len)}" x2="${g(p[0])}" y2="${g(p[1])}"><stop offset="0" stop-color="#b2561a" stop-opacity="0"/><stop offset="1" stop-color="#f0a040" stop-opacity="0.9"/></linearGradient>`);
  C.raw(`<path d="M${g(p[0] - u[0] * len)},${g(p[1] - u[1] * len)}L${g(p[0])},${g(p[1])}" stroke="url(#${gid})" stroke-width="${g(r * 0.9)}" stroke-linecap="round"/><circle cx="${g(p[0])}" cy="${g(p[1])}" r="${g(r * 2.6)}" fill="#e88a2a" opacity="0.4" filter="${blurF(C, 3)}"/>`);
  C.raw(`<path d="${smooth([T(-2.2, 0), T(-0.6, 0.75), T(0.3, 1.0), T(1.0, 0.5), T(1.05, -0.35), T(0.3, -0.98), T(-0.6, -0.75)], true, 0.9)}" fill="#e07a22" stroke="#4a1c08" stroke-width="${g(Math.max(0.9, r * 0.2))}"/><ellipse cx="${g(T(0.3, 0)[0])}" cy="${g(T(0.3, 0)[1])}" rx="${g(r * 0.5)}" ry="${g(r * 0.42)}" fill="#fff0b0"/>`);
}
// a falling drop of water with the streak of its fall behind it (clearBead plus a fading pale streak)
function rainDrop(C, p, r, dir = [0, 1], len = 40, col) {
  const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], gid = 'rd' + C.id_();
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${g(p[0] - u[0] * len)}" y1="${g(p[1] - u[1] * len)}" x2="${g(p[0])}" y2="${g(p[1])}"><stop offset="0" stop-color="#cfe0ec" stop-opacity="0"/><stop offset="1" stop-color="#e8f2f8" stop-opacity="0.75"/></linearGradient>`);
  C.raw(`<path d="M${g(p[0] - u[0] * len)},${g(p[1] - u[1] * len)}L${g(p[0])},${g(p[1])}" stroke="url(#${gid})" stroke-width="${g(r * 0.7)}" stroke-linecap="round"/>`);
  clearBead(C, p, r, u, { long: 1.6, col: col || undefined, glow: 0.3 });
}
module.exports = Object.assign(module.exports, { fireDrop, rainDrop });
// a bubo swollen on a foe's cloak at p (radius r, squash sq for the curve of the body it sits on): an inflamed dark-red
// ring soaking out into the cloth, a tight glossy dome (pale yellow-green crown, olive sides, dark at its foot), red
// veins running out from it, a yellow head of pus near its top and a hard white highlight on the lit side (lx).
// ripe: 0..1, how near to bursting (the head bigger and paler, a split across it at 1). Returns { top, head }.
function bubo(C, p, r, { sq = 0.9, lx = -1, ripe = 0.4, a = 0 } = {}) {
  const gid = 'bb' + C.id_(), hx = 0.5 + lx * 0.18;
  C.def(`<radialGradient id="${gid}" cx="${hx}" cy="0.34" r="0.75"><stop offset="0" stop-color="#f2ec9a"/><stop offset="0.3" stop-color="#b8b452"/><stop offset="0.68" stop-color="#6a6a26"/><stop offset="1" stop-color="#3a2410"/></radialGradient>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})">`);
  C.raw(`<ellipse cx="0" cy="${g(r * 0.1)}" rx="${g(r * 1.6)}" ry="${g(r * 1.45 * sq)}" fill="#7a1a14" opacity="0.65" filter="${blurF(C, r * 0.22)}"/>`);
  let vv = ''; for (let k = 0; k < 7; k++) { const an = k / 7 * Math.PI * 2 + C.r() * 0.5, r0 = r * 0.95, r1 = r * (1.5 + C.r() * 0.5); vv += `M${g(Math.cos(an) * r0)},${g(Math.sin(an) * r0 * sq)}Q${g(Math.cos(an + 0.2) * (r0 + r1) / 2)},${g(Math.sin(an + 0.2) * (r0 + r1) / 2 * sq)} ${g(Math.cos(an + 0.05) * r1)},${g(Math.sin(an + 0.05) * r1 * sq)}`; }
  C.raw(`<path d="${vv}" stroke="#4a0a08" stroke-width="${g(Math.max(1.2, r * 0.07))}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  const dome = smooth([[-r, r * 0.25 * sq], [-r * 0.92, -r * 0.45 * sq], [-r * 0.4, -r * 0.92 * sq], [r * 0.3, -r * 0.95 * sq], [r * 0.9, -r * 0.5 * sq], [r, r * 0.25 * sq], [r * 0.5, r * 0.62 * sq], [-r * 0.5, r * 0.62 * sq]], true, 0.6);
  C.raw(`<path d="${dome}" fill="url(#${gid})" stroke="${INK}" stroke-width="${g(Math.max(1.8, r * 0.09))}"/><path d="M${g(-r * 0.85)},${g(r * 0.32 * sq)}Q0,${g(r * 0.72 * sq)} ${g(r * 0.85)},${g(r * 0.32 * sq)}" stroke="#1e1008" stroke-width="${g(r * 0.12)}" fill="none" opacity="0.6"/>`);
  const hd = [r * 0.12, -r * 0.42 * sq], hr = r * (0.18 + ripe * 0.16);
  if (ripe < 1) C.raw(`<ellipse cx="${g(hd[0])}" cy="${g(hd[1])}" rx="${g(hr * 1.2)}" ry="${g(hr)}" fill="${ripe > 0.7 ? '#fff4b0' : '#e8d060'}" stroke="#8a6a10" stroke-width="1.2"/>`);
  else { // split: a ragged gash across the crown, the skin's torn lips curled back, yellow matter welling out of it
    const gp = [], k = 9; for (let i = 0; i <= k; i++) { const t = i / k, x = hd[0] + (t - 0.5) * hr * 3.4; gp.push([x, hd[1] - Math.sin(Math.PI * t) * hr * (0.5 + C.r() * 0.3)]); }
    for (let i = k; i >= 0; i--) { const t = i / k, x = hd[0] + (t - 0.5) * hr * 3.4; gp.push([x, hd[1] + Math.sin(Math.PI * t) * hr * (0.35 + C.r() * 0.3)]); }
    C.raw(`<path d="${poly(gp)}" fill="#2a1806" stroke="#1a0e04" stroke-width="1.4" stroke-linejoin="round"/><path d="${smooth([[hd[0] - hr * 0.9, hd[1] + 1], [hd[0] - hr * 0.2, hd[1] - hr * 0.42], [hd[0] + hr * 0.9, hd[1] - hr * 0.1], [hd[0] + hr * 0.4, hd[1] + hr * 0.3], [hd[0] - hr * 0.5, hd[1] + hr * 0.3]], true, 0.8)}" fill="#e0c040"/><path d="M${g(hd[0] - hr * 0.5)},${g(hd[1] - hr * 0.12)}q${g(hr * 0.4)},${g(-hr * 0.3)} ${g(hr * 0.9)},${g(-hr * 0.05)}" stroke="#fff8c8" stroke-width="1.6" fill="none"/>`); }
  C.raw(`<ellipse cx="${g(lx * r * 0.42)}" cy="${g(-r * 0.55 * sq)}" rx="${g(r * 0.16)}" ry="${g(r * 0.09)}" fill="#ffffff" transform="rotate(${g(lx * 35)} ${g(lx * r * 0.42)} ${g(-r * 0.55 * sq)})"/>`);
  C.raw('</g>');
  const rr = a * Math.PI / 180, T2 = q => [p[0] + q[0] * Math.cos(rr) - q[1] * Math.sin(rr), p[1] + q[0] * Math.sin(rr) + q[1] * Math.cos(rr)];
  return { top: T2([0, -r * 0.95 * sq]), head: T2(hd) };
}
module.exports = Object.assign(module.exports, { bubo });
// a lump of brimstone (native sulphur) at p, size k, turned a: an irregular crystalline lump, its faces lit pale
// lemon on the light's side (lx) and ochre-brown in shade, a few sharp facet edges, inked; returns { top }
function brimstone(C, p, k, a = 0, { lx = -1 } = {}) {
  // a rough crusted rock (bumpy outline, no regular facets: a fan of facets read as a cut gem), lemon yellow lit from
  // the upper left and ochre in its shade, pitted, with a few small sharp crystal faces glinting on its crust
  const r = C.r, n = 15, out = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, rr = (0.78 + r() * 0.3 + (i % 3 === 0 ? 0.12 : 0)) * 20; out.push([Math.cos(an) * rr, Math.sin(an) * rr * 0.8]); }
  const gid = 'bs' + C.id_(); C.def(`<radialGradient id="${gid}" cx="${0.5 + lx * 0.16}" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff6a8"/><stop offset="0.35" stop-color="#ecd040"/><stop offset="0.75" stop-color="#b08818"/><stop offset="1" stop-color="#5a420c"/></radialGradient>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})"><path d="${smooth(out, true, 0.5)}" fill="url(#${gid})" stroke="${INK}" stroke-width="${g(2.4 / k)}" stroke-linejoin="round"/>`);
  // crust: a few darker ochre seams across it (round pits read as cheese)
  C.raw(`<path d="M-14,6q8,-3 14,3t12,-2M-4,-14q4,6 2,12M8,10q4,-4 9,-3" stroke="#7a5a10" stroke-width="${g(1.6 / k)}" fill="none" stroke-linecap="round"/>`);
  for (const [x, y, s2, an] of [[-7, -8, 5, -20], [2, -12, 4, 30], [-12, -2, 3.4, 10]]) C.raw(`<path d="${poly([[x - s2, y + s2 * 0.4], [x, y - s2], [x + s2 * 0.8, y + s2 * 0.2], [x, y + s2 * 0.6]])}" fill="#fffbd0" stroke="#8a6a10" stroke-width="${g(0.8 / k)}" transform="rotate(${an} ${x} ${y})"/>`);
  C.raw('</g>');
  return { top: [p[0], p[1] - 16 * k] };
}
// brimstone's flame: the stock fire (fx_real) recoloured blue (sulphur burns blue), white at its root
const FIRE_B = [['#fffdf0', '#f2f8ff'], ['#fff6d8', '#e4f0ff'], ['#fff4c0', '#dcecff'], ['#fff0c0', '#d0e4ff'], ['#ffe9a8', '#b8d4ff'], ['#ffe08a', '#a8c8ff'], ['#ffd27a', '#98bcff'], ['#ffd468', '#88b0ff'], ['#ffb050', '#6a98f8'], ['#ffb040', '#6a98f8'], ['#ffa238', '#5a88f0'], ['#ff9a40', '#5a88f0'], ['#ff8a30', '#4a78e8'], ['#ee7a28', '#3e6ae0'], ['#e2561a', '#3458d0'], ['#c0400f', '#2a48b8'], ['#b8360e', '#2a44b0'], ['#a02a0c', '#22389a'], ['#6a1808', '#141e60'], ['#5a1606', '#101850'], ['#5a1206', '#101850']];
const blueFire = (C, base, W, H, o = {}) => { let s = FXR.fire(C.r, base, W, H, o); for (const [a, b] of FIRE_B) s = s.split(a).join(b); C.raw(require('./hy').keepFire(C, s)); };
// a tongue of brimstone's flame from base (w wide, h tall, leaning lean px at its tip): blue, white-blue at the root,
// darker and see-through toward its ragged tip, a soft blue glow round it
function blueFlame(C, base, w, h, { lean = 0, op = 0.95, n = 3 } = {}) {
  const r = C.r, x = base[0], y = base[1], gid = 'bfl' + C.id_();
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${g(x)}" y1="${g(y)}" x2="${g(x + lean)}" y2="${g(y - h)}"><stop offset="0" stop-color="#e8f4ff"/><stop offset="0.22" stop-color="#7aa8ff"/><stop offset="0.65" stop-color="#3458d0" stop-opacity="0.85"/><stop offset="1" stop-color="#2a3aa8" stop-opacity="0.1"/></linearGradient>`);
  C.raw(`<ellipse cx="${g(x)}" cy="${g(y - h * 0.25)}" rx="${g(w * 0.9)}" ry="${g(h * 0.5)}" fill="#4a7aff" opacity="0.3" filter="${blurF(C, Math.max(3, w * 0.3))}"/>`);
  // a few tongues of uneven height rising from one root, curling as they go (one flame, not a row of spikes)
  for (let k = 0; k < n; k++) { const t = n === 1 ? 0.5 : k / (n - 1), bx = x + (t - 0.5) * w * 0.5, hh = h * [1, 0.62, 0.78, 0.5][k % 4] * (0.9 + r() * 0.2), ww = w * (k === 0 ? 0.7 : 0.45), ln = lean * hh / h + (t - 0.5) * w * 0.5, cu = (r() - 0.5) * ww * 0.6;
    const d = smooth([[bx - ww * 0.5, y], [bx - ww * 0.42 + cu * 0.3, y - hh * 0.32], [bx - ww * 0.12 + ln * 0.45 + cu, y - hh * 0.66], [bx + ln, y - hh], [bx + ww * 0.1 + ln * 0.5 + cu, y - hh * 0.55], [bx + ww * 0.42, y - hh * 0.22], [bx + ww * 0.5, y], [bx, y + ww * 0.1]], true, 0.8);
    C.raw(`<path d="${d}" fill="url(#${gid})" opacity="${op}"/>`); }
  C.raw(`<ellipse cx="${g(x)}" cy="${g(y - h * 0.08)}" rx="${g(w * 0.24)}" ry="${g(h * 0.12)}" fill="#ffffff" opacity="0.75" filter="${blurF(C, 2)}"/>`);
}
// a marsh light: the stock fire recoloured the pale cold green-white of a will-o'-the-wisp
const FIRE_W = FIRE_B.map(([a, b]) => [a, ({ '#f2f8ff': '#f4fff6', '#e4f0ff': '#e8fff0', '#dcecff': '#dcffe8', '#d0e4ff': '#ccf8dc', '#b8d4ff': '#b0f0c8', '#a8c8ff': '#9ae8b8', '#98bcff': '#88e0ac', '#88b0ff': '#78d8a0', '#6a98f8': '#5ac88a', '#5a88f0': '#4ab87c', '#4a78e8': '#3aa870', '#3e6ae0': '#309a66', '#3458d0': '#288a5a', '#2a48b8': '#1e7a4e', '#2a44b0': '#1c7048', '#22389a': '#165a3a', '#141e60': '#0c3020', '#101850': '#0a2818' })[b] || b]);
const wispFire = (C, base, W, H, o = {}) => { C.raw(`<ellipse cx="${g(base[0])}" cy="${g(base[1] - H * 0.4)}" rx="${g(W * 1.1)}" ry="${g(H * 0.75)}" fill="#a8ffcc" opacity="0.28" filter="${blurF(C, Math.max(3, W * 0.4))}"/>`); let s = FXR.fire(C.r, base, W, H, o); for (const [a, b] of FIRE_W) s = s.split(a).join(b); C.raw(require('./hy').keepFire(C, s)); };
module.exports = Object.assign(module.exports, { brimstone, blueFlame, blueFire, wispFire });

// ---- batch 10 (flasks): a drawn glass vessel, whole or broken, and the shards of one
// glassVessel: a lathe-profiled bottle (prof = [[h, r], ...], base at the origin, the neck up) drawn in its own frame at
// p turned a degrees (a = 0: upright). Glass: a tint over a dark far wall, the contents drawn by o.inside(C2, L) clipped to
// the body, a darker band where the wall turns away, catch-lights down the lit side, the ink line. o.brk = { h, amp, n }:
// broken across at height h (jagged, amp px): only the part above stays, and the fracture shows as a bright glass edge
// with the wall's thickness. Returns { L, T (local -> card), brk (the break's points on the card), mouth (card) }.
function glassVessel(C, p, a, prof, o = {}) {
  const { tint = '#c8841e', far = '#3a1c06', rimDark = '#2a1404', lite = '#fff4d8', ink = INK, w = 3.2, brk = null, cork = null, e = 0.2 } = o;
  const r = a * Math.PI / 180, T = q => [p[0] + q[0] * Math.cos(r) - q[1] * Math.sin(r), p[1] + q[0] * Math.sin(r) + q[1] * Math.cos(r)];
  let jag = null;
  const H = prof[prof.length - 1][0];
  const out = { T, mouth: T([0, -H]) };
  C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})`, C2 => {
    const L = A_lathe(C2, [0, 0], prof, { draw: false, e });
    out.L = L;
    let clipD = L.d, keepId = null;
    if (brk) { const R0 = Math.max(...prof.map(q => q[1])) + 10, n = brk.n || 9; jag = [];
      for (let i = 0; i <= n; i++) { const t = i / n, x = -R0 + 2 * R0 * t; jag.push([x, -brk.h + (i % 2 ? -1 : 1) * brk.amp * (0.4 + C.r() * 0.6) + (i === 0 || i === n ? 0 : 0)]); }
      keepId = 'gk' + C.id_(); C2.def(`<clipPath id="${keepId}"><path d="${poly([[-R0, -H - 60], [R0, -H - 60], ...jag.slice().reverse()])}"/></clipPath>`); }
    const open = keepId ? `<g clip-path="url(#${keepId})">` : '<g>';
    C2.raw(open + `<path d="${L.d}" fill="${far}"/>`);
    C2.raw(`<g clip-path="${L.clip}">`);
    if (o.inside) o.inside(C2, L);
    C2.raw(`<path d="${L.d}" fill="${tint}" opacity="0.28"/><path d="${L.d}" fill="none" stroke="${rimDark}" stroke-width="${g(Math.max(10, H * 0.12))}" opacity="0.5"/>`);
    C2.raw(`</g>`);
    // catch-lights: a long one down the lit (left) side of the belly, a short one on the neck
    const Rb = prof.reduce((m, q) => q[1] > m[1] ? q : m, prof[0]);
    C2.raw(`<path d="${smooth([L.at(Rb[0] * 0.55, -0.8), L.at(Rb[0], -0.86), L.at(Rb[0] * 1.5, -0.78)], false, 0.6)}" stroke="${lite}" stroke-width="${g(Math.max(3, H * 0.035))}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
    C2.raw(`<path d="${smooth([L.at(H * 0.8, -0.45), L.at(H * 0.93, -0.45)], false, 0.6)}" stroke="${lite}" stroke-width="${g(Math.max(2.4, H * 0.025))}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    C2.raw(`<path d="${L.d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`);
    // the rolled lip
    const top = L.top; C2.raw(`<ellipse cx="${g(top.c[0])}" cy="${g(top.c[1])}" rx="${g(top.rx)}" ry="${g(Math.max(2, top.ry))}" fill="${far}" stroke="${ink}" stroke-width="${g(w * 0.9)}"/><ellipse cx="${g(top.c[0])}" cy="${g(top.c[1])}" rx="${g(top.rx * 0.9)}" ry="${g(Math.max(1.5, top.ry * 0.8))}" fill="none" stroke="${lite}" stroke-width="1.6" opacity="0.8"/>`);
    if (cork) C2.cel(poly([[-top.rx * 0.8, top.c[1] + 2], [-top.rx * 0.9, top.c[1] - top.rx * 1.6], [top.rx * 0.9, top.c[1] - top.rx * 1.6], [top.rx * 0.8, top.c[1] + 2]]), cork, { w: 2.2, hatch: 0, tone: 0.25 });
    C2.raw('</g>');
    // the fracture: the wall's thickness as a pale band along the break where it crosses the glass, ink either side
    if (jag) { const bd = poly(jag).replace(/Z$/, '');
      C2.raw(`<g clip-path="${L.clip}"><path d="${bd}" fill="none" stroke="${ink}" stroke-width="${g(w * 1.6)}" stroke-linejoin="round"/><path d="${bd}" fill="none" stroke="${lite}" stroke-width="${g(w * 0.7)}" stroke-linejoin="round" opacity="0.85"/></g>`); }
  });
  out.brk = jag ? jag.map(T) : null;
  return out;
}
// a shard of glass in flight at p, turned ang, about L long: an irregular curved piece (v picks its shape), the glass's
// tint with a darker band along its thick edge, a hard white glint down one edge and the ink line
function glassShard(C, p, ang, L, { tint = '#d8902a', dark = '#5a2a06', glint = '#ffffff', v = 0, op = 0.9 } = {}) {
  const SH = [[[-1, 0.1], [-0.2, -0.45], [1, -0.15], [0.35, 0.35]], [[-1, -0.2], [0.1, -0.5], [0.8, 0.05], [0.2, 0.45], [-0.5, 0.3]], [[-0.9, 0.3], [-0.3, -0.4], [1, -0.3], [0.4, 0.15]]][v % 3];
  const pts = SH.map(([x, y]) => [x * L, y * L]);
  C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(ang)})`, C2 => {
    C2.raw(`<path d="${poly(pts)}" fill="${tint}" fill-opacity="${op}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
    C2.raw(`<path d="M${g(pts[pts.length - 1][0])},${g(pts[pts.length - 1][1])}L${g(pts[0][0])},${g(pts[0][1])}" stroke="${dark}" stroke-width="${g(L * 0.12)}" opacity="0.6"/>`);
    C2.raw(`<path d="M${g(pts[0][0] * 0.8)},${g(pts[0][1] * 0.8 - 1)}L${g(pts[1][0] * 0.9)},${g(pts[1][1] * 0.9 + 1.5)}L${g(pts[2][0] * 0.85)},${g(pts[2][1] * 0.85 + 1)}" stroke="${glint}" stroke-width="${g(Math.max(1.6, L * 0.07))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  });
}
function A_lathe(...args) { return module.exports.lathe(...args); }
module.exports = Object.assign(module.exports, { glassVessel, glassShard });
// ===================== repairs, 2026-12-21 =====================
// fig: the Alchemist (o.cls for another rig) posed with exact two-bone arms: no search. o: { at, scale, rot (0), mirror, hide, cls },
// base: the pose without the arms, n / f: card points for the near / far fist's centre (null leaves the arm to base),
// flip: 'n' | 'f' | 'nf' bends that elbow the other way. Returns hero()'s R with .pose, .dn, .df (px by which a fist falls short).
function fig(C, base, o, { n, f: ff, flip = '' } = {}) {
  o = Object.assign({ rot: 0 }, o); const pose = Object.assign({ newRest: true }, base), cls = o.cls || 'alchemist', res = {};
  for (const [s, t] of [['f', ff], ['n', n]]) { if (!t) continue;
    const U = 'upperarm_' + s, F = 'forearm_' + s, H = 'hand_' + s, pr = p => { const R = rigFig(new (require('./kit').Card)('x', { back: false }), cls, p, { at: o.at, scale: o.scale, rot: o.rot, hide: o.hide || [], mirror: !!o.mirror }); return { sh: R.J(U), el: R.J(F), h: cen(R.pts(H)) }; };
    const p0 = Object.assign({}, pose, { [U]: 0, [F]: 0 }), a = pr(p0), b = pr(Object.assign({}, p0, { [U]: 10 })), w = v => ((v % 360) + 540) % 360 - 180, sg = Math.sign(w(ang(b.sh, b.el) - ang(a.sh, a.el))) || 1;
    const L1 = Math.hypot(a.el[0] - a.sh[0], a.el[1] - a.sh[1]), L2 = Math.hypot(a.h[0] - a.el[0], a.h[1] - a.el[1]), D0 = Math.hypot(t[0] - a.sh[0], t[1] - a.sh[1]), D = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 0.5, D0));
    const th = ang(a.sh, t), al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))) * 180 / Math.PI, sd = (o.mirror ? -1 : 1) * (flip.includes(s) ? -1 : 1);
    const au = th + al * sd, e = [a.sh[0] + Math.cos(au * Math.PI / 180) * L1, a.sh[1] + Math.sin(au * Math.PI / 180) * L1], q = [a.sh[0] + Math.cos(th * Math.PI / 180) * D, a.sh[1] + Math.sin(th * Math.PI / 180) * D];
    const du = w(au - ang(a.sh, a.el)), df = w(ang(e, q) - ang(a.el, a.h) - du); pose[U] = du * sg; pose[F] = df * sg; res['d' + s] = Math.abs(D - D0); }
  const R = hero(C, pose, o); R.top = bones => rigFig(C, cls, pose, { at: o.at, scale: o.scale, rot: o.rot, hide: o.hide || [], only: bones, mirror: !!o.mirror }); return Object.assign(R, res, { pose, o }); }   // R.top(bones): those bones again on top, without the light's pale arc
Object.assign(module.exports, { fig });
const PVr = () => require('./parts_pv');
// shelf: a plank shelf on brackets with jars, bottles and crocks standing on it: y its top, x0..x1; lx the light's side
function shelf(C, x0, x1, y, { seed = 3, lx = -1, k = 1, warm = 1, gap = 14 } = {}) { const A = PVr(), r = A.rng11(seed), tints = [['#6a8a78', '#16241e'], ['#8a7a4a', '#241c0c'], ['#7a5a48', '#20120c'], ['#6a7a90', '#141c28'], ['#8a4a34', '#240e08']];
  C.raw(`<rect x="${x0}" y="${y - 118 * k}" width="${x1 - x0}" height="${118 * k}" fill="#000" opacity="0.28" filter="url(#soft)"/>`);
  let x = x0 + 12; while (x < x1 - 40 * k) { const w = (17 + r() * 13) * k, h = (46 + r() * 52) * k, t = r(), c = tints[Math.floor(r() * tints.length)], bx = [x + w, y + 1], o = { e: 0.16, lx, n: 34, w: 3, rough: false, ks: 0.5 };
    if (x + 2 * w > x1 - 8) break;
    if (t < 0.42) lathe(C, bx, [[0, w * 0.86], [h * 0.12, w], [h * 0.6, w * 0.94], [h * 0.78, w * 0.44], [h * 0.95, w * 0.42], [h, w * 0.54]], Object.assign({ col: c[0], dark: c[1], lite: mixC(c[0], '#fff0d0', 0.6), top: 'flat' }, o));
    else if (t < 0.75) { lathe(C, bx, [[0, w * 0.8], [h * 0.3, w], [h * 0.75, w * 0.96], [h * 0.9, w * 0.72], [h, w * 0.78]], Object.assign({ col: '#8a6a4a', dark: '#1e130a', lite: '#d8b890', top: 'none' }, o)); lathe(C, [bx[0], bx[1] - h], [[0, w * 0.86], [6 * k, w * 0.9], [9 * k, w * 0.3], [18 * k, w * 0.26]], Object.assign({ col: '#c8b088', dark: '#3a2a18', lite: '#f0e0c0' }, o)); }
    else { const j = lathe(C, bx, [[0, w], [h * 0.7, w], [h * 0.8, w * 0.8], [h * 0.86, w * 0.9]], Object.assign({ col: '#7c8a80', dark: '#121816', lite: '#dfe8dc', top: 'flat' }, o)); C.raw(`<g clip-path="${j.clip}"><rect x="${bx[0] - w}" y="${bx[1] - h * 0.46}" width="${2 * w}" height="${h}" fill="${c[1]}" opacity="0.65"/><rect x="${bx[0] - w * 0.5}" y="${bx[1] - h * 0.5}" width="${w * 0.95}" height="${h * 0.24}" fill="#cdb88c" opacity="0.8"/></g>`); }
    x += 2 * w + gap * (0.5 + r()) * k; }
  A.fbar(C, [[x0 - 8, y + 9 * k], [x1 + 8, y + 9 * k]], 17 * k, { pal: { base: '#5a4430', dark: '#1a1009', lite: '#8a6c4c', edge: '#d8b888' }, t: 6, grain: 6, seed: seed + 9 }); C.raw(`<rect x="${x0}" y="${y + 18 * k}" width="${x1 - x0}" height="${26 * k}" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  for (const q of [x0 + 30, x1 - 30]) C.raw(`<path d="M${q},${y + 18 * k}v${34 * k}M${q},${y + 48 * k}l${22 * k},${-28 * k}" stroke="#120c08" stroke-width="${8 * k}" stroke-linecap="round"/>`); }
// workshop: his cellar workroom: limewashed wall stained by smoke, a beam, shelves [x0, x1, y] of jars, a bench along the front (its top's
// far edge at by, near edge at bf). L: the fire that lights it. bench: null leaves it out.
function workshop(C, { L = [280, 420], R = 760, shelves = [[470, 1090, 150]], by = 470, bf = 540, seed = 5, wall = '#6a5238', dark = '#0e0a07', hot = '#e0a060', bench = true } = {}) { const A = PVr(), r = A.rng11(seed), id = 'wk' + C.id_();
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="${R}"><stop offset="0" stop-color="${mixC(wall, hot, 0.55)}"/><stop offset="0.35" stop-color="${wall}"/><stop offset="0.75" stop-color="${mixC(wall, dark, 0.6)}"/><stop offset="1" stop-color="${mixC(wall, dark, 0.85)}"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`);
  for (let i = 0; i < 46; i++) C.raw(`<ellipse cx="${g(r() * 1120)}" cy="${g(r() * 500)}" rx="${g(20 + r() * 90)}" ry="${g(10 + r() * 40)}" fill="${r() < 0.6 ? '#0e0906' : '#e8c898'}" opacity="${g(0.05 + r() * 0.07)}" filter="url(#soft)"/>`);
  for (let i = 0; i < 9; i++) { let p = [r() * 1120, 60 + r() * 380], d = `M${p.map(g)}`; for (let j = 0; j < 5; j++) d += `l${g((r() - 0.5) * 44)},${g(8 + r() * 22)}`; C.raw(`<path d="${d}" stroke="#120b06" stroke-width="2" fill="none" opacity="0.45"/>`); }
  for (const [x0, x1, y, k] of shelves) shelf(C, x0, x1, y, { seed: seed + y, lx: L[0] < (x0 + x1) / 2 ? -1 : 1, k: k || 1 });
  A.fbar(C, [[-20, 20], [1140, 14]], 48, { pal: { base: '#3c2c1e', dark: '#120b06', lite: '#6a5038', edge: '#b89468' }, t: 9, grain: 9, seed: 4 });
  if (bench) { const t = 'wb' + C.id_(); C.def(`<radialGradient id="${t}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}" gradientTransform="translate(${L[0]},${by}) scale(1,0.3)"><stop offset="0" stop-color="#b07a48"/><stop offset="0.5" stop-color="#6a4a2e"/><stop offset="1" stop-color="#2a1c12"/></radialGradient>`); C.raw(`<rect x="-10" y="${by - 26}" width="1140" height="40" fill="#000" opacity="0.55" filter="url(#soft)"/><rect x="-10" y="${by}" width="1140" height="${bf - by}" fill="url(#${t})"/>`); let d = ''; for (const q of [0.3, 0.66]) d += `M-10,${g(by + (bf - by) * q)}H1130`; for (let i = 0; i < 26; i++) d += `M${g(r() * 1100)},${g(by + 5 + r() * (bf - by - 8))}h${g(20 + r() * 90)}`; C.raw(`<path d="${d}" stroke="#1a0f07" stroke-width="2.2" fill="none" opacity="0.5"/><path d="M-10,${by + 2}H1130" stroke="#f0c890" stroke-width="2" opacity="0.25"/>`);
    A.fbar(C, [[-20, (bf + 640) / 2 - 2], [1140, (bf + 640) / 2 - 2]], 640 - bf, { pal: { base: '#4a3422', dark: '#140c06', lite: '#7a5a3c', edge: '#e0b880' }, t: 12, grain: 12, seed: 8 }); } }
// firebox: a small brick furnace standing at [cx, y] (its foot), w wide, h high, seen from the front and a little above, its arched mouth full
// of fire. Returns the top's centre [cx, y - h].
function firebox(C, [cx, y], w, h, { seed = 4, d = 46, mouth = 0.44 } = {}) { const A = PVr(), r = A.rng11(seed), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z', hw = w / 2, id = 'fb' + C.id_();
  C.raw(`<ellipse cx="${cx}" cy="${y + 4}" rx="${w * 0.62}" ry="16" fill="#000" opacity="0.7" filter="url(#soft)"/><path d="${D([[cx - hw, y], [cx - hw, y - h], [cx + hw, y - h], [cx + hw, y]])}" fill="#1c0f0a"/>`);
  const bh = h / 6; for (let q = 0; q < 6; q++) { let x = cx - hw - (q % 2) * 26; while (x < cx + hw) { const a = Math.max(cx - hw, x) + 1.5, b = Math.min(cx + hw, x + 52) - 1.5, v = 0.55 + r() * 0.4; if (b - a > 6) { const c = mixC('#1c0c08', '#a8563a', v), y0 = y - (q + 1) * bh + 1.5; C.raw(`<path d="${smooth([[a, y0], [b, y0 + r() * 2], [b, y0 + bh - 3], [a, y0 + bh - 3]], true, 0.12)}" fill="${c}"/><path d="M${g(a + 2)},${g(y0 + 2)}H${g(b - 2)}" stroke="#f0b088" stroke-width="1.8" opacity="0.4"/>`); } x += 54; } }
  C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.1"/><stop offset="0.6" stop-color="#000" stop-opacity="0.1"/><stop offset="1" stop-color="#000" stop-opacity="0.62"/></linearGradient>`); C.raw(`<path d="${D([[cx - hw, y], [cx - hw, y - h], [cx + hw, y - h], [cx + hw, y]])}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/>`);
  const top = [[cx - hw - 8, y - h + 5], [cx - hw + 26, y - h - d], [cx + hw - 26, y - h - d], [cx + hw + 8, y - h + 5]]; C.raw(`<path d="${D(top)}" fill="#6a4232" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${D([top[0], top[3], [cx + hw + 8, y - h + 19], [cx - hw - 8, y - h + 19]])}" fill="#8a5a44" stroke="${INK}" stroke-width="3.5"/><path d="M${cx - hw - 6},${y - h + 7}H${cx + hw + 6}" stroke="#ffd8b0" stroke-width="2" opacity="0.55"/>`);
  const mw = w * mouth / 2, mh = h * 0.56, arch = e => { const q = [[cx - mw - e, y - 8 + (e ? 8 : 0)]]; for (let i = 0; i <= 14; i++) { const t = Math.PI * (1 - i / 14); q.push([cx + Math.cos(t) * (mw + e), y - 8 - mh * 0.55 - Math.sin(t) * (mh * 0.45 + e)]); } q.push([cx + mw + e, y - 8 + (e ? 8 : 0)]); return q; }, o = arch(20), n = arch(0);
  C.raw(`<path d="${D(o)}" fill="#74402c" stroke="${INK}" stroke-width="3.5"/>`); for (let i = 2; i < 15; i += 2) C.raw(`<path d="M${n[i].map(g)}L${o[i].map(g)}" stroke="#1c0c08" stroke-width="3"/>`); const mi = 'fm' + C.id_(); C.def(`<clipPath id="${mi}"><path d="${D(n)}"/></clipPath><radialGradient id="${mi}g" cx="0.5" cy="0.9" r="0.9"><stop offset="0" stop-color="#ffcf70"/><stop offset="0.45" stop-color="#e07a24"/><stop offset="1" stop-color="#3a1206"/></radialGradient>`);
  C.raw(`<path d="${D(n)}" fill="url(#${mi}g)"/><g clip-path="url(#${mi})">`); for (let i = 0; i < 4; i++) C.raw(`<path d="M${g(cx - mw + r() * 10)},${g(y - 14 - i * 6)}L${g(cx + mw - r() * 10)},${g(y - 20 + (r() - 0.5) * 18)}" stroke="#1a0c06" stroke-width="${g(9 + r() * 5)}" stroke-linecap="round"/>`); A.blaze(C, [cx, y - 12], mh * 1.05, mw * 0.8, 9, { char: false, seed }); C.raw(`</g><path d="${D(n)}" fill="none" stroke="${INK}" stroke-width="4"/><path d="M${n.slice(0, 9).map(p => p.map(g).join(',')).join('L')}" stroke="#ffd080" stroke-width="2.4" fill="none" opacity="0.8"/>`); A.halo(C, [cx, y - mh * 0.4], w * 0.9, 0.5); return [cx, y - h - d * 0.4]; }
Object.assign(module.exports, { shelf, workshop, firebox });
// clipTo: draw fn inside an outline (cloakAt's outline, smoothed as the cloak draws it)
function clipTo(C, outline, fn, t = 0.7) { const id = 'cl' + C.id_(); C.def(`<clipPath id="${id}"><path d="${smooth(outline, true, t)}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); fn(); C.raw('</g>'); }
// rotPatch: mould grown into cloth round p: lobed dull-green mats with a furred pale rim and dark pits. Clip it to the cloth.
function rotPatch(C, list, { seed = 4, col = '#59664a', lite = '#a3ad86', dark = '#23291c', op = 0.95, stalks = 0.5 } = {}) { const r = PVr().rng11(seed), id = 'rp' + C.id_(), el = (x, y, a, b, c, o) => `<ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(a)}" ry="${g(b)}" fill="${c}" opacity="${g(o)}"/>`; C.def(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.3"/></filter>`);
  let a = '', b = '', c = '', h = '', s = ''; for (const [x, y, R] of list) { const n = 5; for (let i = 0; i < n; i++) { const t = r() * 6.28, k = R * 0.45 * r(), e = R * (0.6 + r() * 0.4), q = [x + Math.cos(t) * k, y + Math.sin(t) * k * 1.3]; a += el(q[0], q[1], e * 1.12, e * 1.2, dark, 0.85); b += el(q[0], q[1], e * 0.94, e, col, 0.9); c += el(q[0] - e * 0.15, q[1] - e * 0.2, e * 0.7, e * 0.6, lite, 0.3); }
    for (let i = 0; i < R * 4; i++) { const t = r() * 6.28, k = R * 1.05 * Math.sqrt(r()), p = [x + Math.cos(t) * k, y + Math.sin(t) * k * 1.2], l = 1.5 + r() * 3, v = -1.57 + (r() - 0.5) * 2.6; h += `M${p.map(g)}l${g(Math.cos(v) * l)},${g(Math.sin(v) * l - 1)}`; }
    for (let i = 0; i < 3; i++) if (r() < stalks) { const p = [x + (r() - 0.5) * R * 1.3, y - R * 0.5 * r()], l = 8 + r() * 10, e = [p[0] + (r() - 0.5) * 7, p[1] - l]; s += `<path d="M${p.map(g)}Q${g(p[0])},${g(p[1] - l * 0.6)} ${e.map(g)}" stroke="${lite}" stroke-width="1.5" fill="none"/><circle cx="${g(e[0])}" cy="${g(e[1])}" r="2.3" fill="${dark}" stroke="${lite}" stroke-width="1"/>`; } }
  C.raw(`<g opacity="${op}"><g filter="url(#${id})">${a}${b}${c}</g><path d="${h}" stroke="${lite}" stroke-width="1.1" opacity="0.42" stroke-linecap="round"/>${s}</g>`); }
// meltRopes: a thing running down as thick liquid: each { p, L, w, dx }: a rope from p, L long, thick at its root, necking, ending in a
// heavy bead, with some drops let go under it; col its body, rim its wet light.
function meltRopes(C, list, { col = '#0c0807', rim = '#b8c8d4', lite = '#eef6fa', seed = 5, lx = -1, drops = true, join = null, lw = 2.6, kw = 1, mask = null } = {}) { const A = PVr(), bodies = join ? [join] : [], gl = [], dr = [], ss = t => t * t * (3 - 2 * t), PT = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z';
  const tear = (c, R) => PT(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.2832, y = -Math.cos(a), up = Math.max(0, -y); return [c[0] + Math.sin(a) * R * kw * (1 - 0.55 * up * up), c[1] + y * R * kw * (1 + up * 0.75)]; }));
  list.forEach(({ p, L: L0, w, dx = 0 }, k) => { const r = A.rng11(seed * 7 + k * 13 + 3), L = L0 * (0.72 + r() * 0.42), th = Math.max(1.6, w * (0.05 + r() * 0.05)), R = Math.max(3.4, Math.min(12, w * (0.12 + r() * 0.1) + 1.5)), rl = Math.min(L * 0.55, w * (0.7 + r() * 0.5)), ph = r() * 6, sw = 1.5 + r() * 2.5, n = 46, l = [], rr = [], c = [];
    for (let i = 0; i <= n; i++) { const y = L * i / n, t = i / n, x = p[0] + dx * t + Math.sin(t * 3.4 + ph) * sw * t; let h = y < rl ? th + (w / 2 - th) * Math.pow(1 - y / rl, 2.3) : th; const b0 = L - R * 3.8, b1 = L - R; if (y > b0) { const e = y < b1 ? th * 0.8 + (R - th * 0.8) * ss((y - b0) / (b1 - b0)) : Math.sqrt(Math.max(0, R * R - (y - b1) * (y - b1))); h = Math.max(y < b1 ? Math.min(h, th) : 0, e); } h *= kw; l.push([x - h, p[1] + y]); rr.unshift([x + h, p[1] + y]); c.push([x, p[1] + y]); }
    bodies.push(PT([...l, ...rr])); const e = c[n], sd = lx < 0 ? l : rr.slice().reverse(); gl.push(`<path d="M${sd.slice(Math.round(n * 0.12), Math.round(n * 0.7)).map(q => g(q[0] - lx * 1.6) + ',' + g(q[1])).join('L')}" stroke="${lite}" stroke-width="${g(Math.max(1.2, th * 0.55))}" fill="none" opacity="0.6" stroke-linecap="round"/><ellipse cx="${g(e[0] + lx * R * 0.34)}" cy="${g(e[1] - R * 1.2)}" rx="${g(R * 0.2)}" ry="${g(R * 0.36)}" fill="${lite}" opacity="0.85"/>`);
    const m = r() < 0.45 ? 1 : r() < 0.4 ? 2 : 0; let y = e[1] + R * 2.4 + r() * 18; for (let i = 0; i < m; i++) { const q = R * (0.42 + r() * 0.3); dr.push(tear([e[0], y], q)); y += q * 4 + 10 + r() * 26; } });
  const all = drops ? bodies.concat(dr) : bodies; C.raw((mask ? `<g mask="url(#${mask})">` : '') + (rim ? all.map(d => `<path d="${d}" fill="${col}" stroke="${rim}" stroke-width="${lw * 2}" stroke-opacity="0.8" stroke-linejoin="round"/>`).join('') : '') + (mask ? '</g>' : '') + all.map(d => `<path d="${d}" fill="${col}"/>`).join('') + (lite === 'none' ? '' : gl.join(''))); }
// slagOn: cloth set hard: cracked plates over region d-polygon `box` (x0,y0,x1,y1) with fire in the seams; call inside clipTo. from: [x,y] hottest point
function slagOn(C, [x0, y0, x1, y1], { seed = 6, s = 46, from, hot = 1, base = ['#463c36', '#2c2420', '#5a4c42'] } = {}) { const A = PVr(), r = A.rng11(seed), P0 = {}, at = (i, j) => { const k = i + '_' + j; if (!P0[k]) P0[k] = [x0 + (i + (j % 2) * 0.5) * s + (r() - 0.5) * s * 0.8, y0 + j * s * 0.86 + (r() - 0.5) * s * 0.7]; return P0[k]; }, c = from || [(x0 + x1) / 2, (y0 + y1) / 2], R = Math.hypot(x1 - x0, y1 - y0) * 0.6;
  C.raw(`<rect x="${x0 - s}" y="${y0 - s}" width="${x1 - x0 + 2 * s}" height="${y1 - y0 + 2 * s}" fill="#7a2c0a"/>`); const id = 'sl' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${c[0]}" cy="${c[1]}" r="${g(R)}"><stop offset="0" stop-color="#ffd070"/><stop offset="0.35" stop-color="#f08a2c"/><stop offset="1" stop-color="#6a2408"/></radialGradient>`); C.raw(`<rect x="${x0 - s}" y="${y0 - s}" width="${x1 - x0 + 2 * s}" height="${y1 - y0 + 2 * s}" fill="url(#${id})" opacity="${hot}"/>`);
  const nx = Math.ceil((x1 - x0) / s) + 1, ny = Math.ceil((y1 - y0) / (s * 0.86)) + 1; for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const o = j % 2 ? 1 : 0, T = [[at(i, j), at(i + 1, j), at(i + o, j + 1)], [at(i + 1, j), at(i + 1 + o, j + 1), at(i + o, j + 1)]]; const quad = r() < 0.85 ? [[at(i, j), at(i + 1, j), at(i + 1 + o, j + 1), at(i + o, j + 1)]] : T;
    for (const t of quad) { const m = [t.reduce((a, q) => a + q[0], 0) / t.length, t.reduce((a, q) => a + q[1], 0) / t.length], n = 1 - Math.min(1, Math.hypot(m[0] - c[0], m[1] - c[1]) / R), sh = 0.955 - 0.1 * n - r() * 0.05, q = t.flatMap((p, z) => { const e = t[(z + 1) % t.length], u = [m[0] + (p[0] - m[0]) * sh, m[1] + (p[1] - m[1]) * sh], v = [m[0] + (e[0] - m[0]) * sh, m[1] + (e[1] - m[1]) * sh]; return [u, [(u[0] + v[0]) / 2 + (r() - 0.5) * 5, (u[1] + v[1]) / 2 + (r() - 0.5) * 5]]; }), d = 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z';
      C.raw(`<path d="${d}" fill="${base[Math.floor(r() * 3)]}" stroke="#0e0806" stroke-width="2.4" stroke-linejoin="round"/><path d="${d}" fill="#0a0605" opacity="${g(0.1 + r() * 0.4)}"/><path d="M${q[0].map(g)}L${q[1].map(g)}L${q[2].map(g)}" stroke="#d8c0a0" stroke-width="2" fill="none" opacity="0.35"/><ellipse cx="${g(m[0] + 4)}" cy="${g(m[1] + 6)}" rx="${g(s * 0.24)}" ry="${g(s * 0.16)}" fill="#000" opacity="0.28"/>`); } } }
Object.assign(module.exports, { clipTo, rotPatch, meltRopes, slagOn });
// fireAlong: one fire running along pts (cloth burning along a line): n roots strewn about the line, tongues up from each, the tall ones behind;
// cols a list of palettes from the line's start to its end, blended by position. H tallest, W the strewn width.
function fireAlong(C, pts, H, W, n = 30, { seed = 3, lean = 8, cols, grow = 1 } = {}) { const A = PVr(), r = A.rng11(seed), c = A.curve(pts, 80), L = cols.map(() => []); const q = Array.from({ length: n }, (_, i) => { const t = (i + r()) / n, b = c[Math.min(80, Math.floor(t * 80))], o = (r() - 0.5) * 2, k = (0.35 + 0.65 * r()) * (1 - 0.45 * Math.abs(o)) * (1 + (grow - 1) * t); return { t, b: [b[0] + o * W, b[1] + (r() - 0.3) * W * 0.6], a: -90 + lean + o * 14 + (r() - 0.5) * 16, L: H * k, w: W * (0.42 + 0.5 * k), s: (r() - 0.5) * W * 0.8, ph: r() * 6 }; }).sort((a, b) => a.b[1] - b.b[1]);
  for (const e of q) L[Math.max(0, Math.min(cols.length - 1, Math.floor(e.t * cols.length + (r() - 0.5) * 0.8)))].push(e); L.forEach((l, i) => l.length && A.flames(C, l, { cols: cols[i], glow: 0.35 })); }
Object.assign(module.exports, { fireAlong });

// sulphur: a big raw lump of brimstone, R across: broken, crusted, granular; lemon where lit, ochre and grey-brown in the shade, pitted, with crumbs.
function sulphur(C, p, R, a = 0, { seed = 4, lx = -1 } = {}) { const A = PVr(), r = A.rng11(seed), n = 22, id = 'su' + C.id_(), o = Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, k = R * (0.86 + 0.1 * Math.sin(t * 2 + 1) + (r() - 0.5) * 0.2); return [Math.cos(t) * k, Math.sin(t) * k * 0.86]; }), d = smooth(o, true, 0.35);
  C.def(`<radialGradient id="${id}" cx="${0.5 + lx * 0.18}" cy="0.25" r="0.85"><stop offset="0" stop-color="#fbf8cc"/><stop offset="0.35" stop-color="#e6dc86"/><stop offset="0.7" stop-color="#a0985a"/><stop offset="1" stop-color="#4e4a2c"/></radialGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})"><path d="${d}" fill="url(#${id})"/><g clip-path="url(#${id}c)">`);
  for (let i = 0; i < 26; i++) { const t = r() * 6.28, k = R * Math.sqrt(r()) * 0.9, c = [Math.cos(t) * k, Math.sin(t) * k * 0.86], e = R * (0.1 + r() * 0.16), q = Array.from({ length: 6 }, (_, j) => { const z = j / 6 * 6.28 + r(); return [c[0] + Math.cos(z) * e * (0.7 + r() * 0.5), c[1] + Math.sin(z) * e * (0.5 + r() * 0.5)]; }), up = c[1] < 0 && c[0] * lx > -R * 0.3; C.raw(`<path d="${smooth(q, true, 0.3)}" fill="${up ? (r() < 0.6 ? '#ffffe4' : '#c8c078') : (r() < 0.6 ? '#6e6a40' : '#d8d088')}" opacity="${g(0.3 + r() * 0.35)}"/><path d="M${q[0].map(g)}L${q[1].map(g)}L${q[2].map(g)}" stroke="#2e2008" stroke-width="1.8" fill="none" opacity="0.6"/>`); }
  for (let i = 0; i < 70; i++) { const t = r() * 6.28, k = R * Math.sqrt(r()); C.raw(`<circle cx="${g(Math.cos(t) * k)}" cy="${g(Math.sin(t) * k * 0.86)}" r="${g(0.8 + r() * 2.2)}" fill="${r() < 0.55 ? '#4a4628' : '#fff6c0'}" opacity="${g(0.4 + r() * 0.4)}"/>`); }
  let c = ''; for (let i = 0; i < 4; i++) { let q = [(r() - 0.5) * R * 1.4, -R * 0.7 + r() * R * 0.4]; c += `M${q.map(g)}`; for (let j = 0; j < 4; j++) c += `l${g((r() - 0.5) * R * 0.4)},${g(R * (0.1 + r() * 0.2))}`; } C.raw(`<path d="${c}" stroke="#2a1c06" stroke-width="2.6" fill="none" opacity="0.7"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`); }
Object.assign(module.exports, { meltRopes, sulphur });
// molten: liquid metal lying on something: join, its body (closed path), and ropes as meltRopes takes them; a dark crusting skin at the edge,
// orange, a white-hot heart. moltenPour: the falling stream of it along pts, w0 at the lip.
function molten(C, join, ropes, { seed = 5 } = {}) { const lay = (col, k, o, fl, rim) => { C.raw(`<g opacity="${o}"${fl ? ' filter="url(#soft)"' : ''}>`); meltRopes(C, ropes, { col, rim, lite: 'none', seed, kw: k, join: k > 0.9 ? join : null, lw: 3 }); C.raw('</g>'); }, id = 'mj' + C.id_();
  lay('#ff8a20', 1.3, 0.55, true, null); lay('#e8761c', 1, 1, false, '#3a1206'); lay('#ffb03c', 0.66, 1, false, null); lay('#fff0b0', 0.32, 0.95, false, null);
  C.def(`<clipPath id="${id}"><path d="${join}"/></clipPath><radialGradient id="${id}g" cx="0.5" cy="0.35" r="0.6"><stop offset="0" stop-color="#fffbe0"/><stop offset="0.45" stop-color="#ffc850"/><stop offset="1" stop-color="#f08a24" stop-opacity="0"/></radialGradient>`); C.raw(`<path d="${join}" fill="url(#${id}g)"/>`); }
function moltenPour(C, pts, w0, w1) { const A = PVr(), q = A.curve(pts, 36), mk = k => { const U = [], V = []; q.forEach((p, i) => { const t = i / 36, a = q[Math.max(0, i - 1)], b = q[Math.min(36, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], z = (w1 + (w0 - w1) * Math.pow(1 - t, 3.2)) * 0.5 * k * (1 + 0.2 * Math.sin(t * 11) * t); U.push([p[0] + n[0] * z, p[1] + n[1] * z]); V.unshift([p[0] - n[0] * z, p[1] - n[1] * z]); }); return smooth([...U, ...V], true, 0.8); };
  C.raw(`<path d="${mk(2.6)}" fill="#ff9a30" opacity="0.5" filter="url(#soft)"/><path d="${mk(1)}" fill="#e8761c" stroke="#3a1206" stroke-width="3"/><path d="${mk(0.72)}" fill="#ffb03c"/><path d="${mk(0.36)}" fill="#fff6cc"/>`); }
// foundry: a casting shed: sooty brick, a great furnace with an arched iron-bound mouth at `mouth` (its middle), white hot, a hood and flue over
// it, chains and ladles hung on the wall, sand floor with moulds.
function foundry(C, { mouth = [900, 360], seed = 6, fy = 500 } = {}) { const A = PVr(), r = A.rng11(seed), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z', [mx, my] = mouth; A.stoneRoom(C, { floorY: null, L: [mx, my], R: 760, warm: '#a8582c', cold: '#120b08', bw: 58, bh: 28, seed });
  const id = 'fd' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a3c22"/><stop offset="0.5" stop-color="#4a2618"/><stop offset="1" stop-color="#1c0e0a"/></linearGradient><radialGradient id="${id}g" cx="0.5" cy="0.7" r="0.7"><stop offset="0" stop-color="#fff8d8"/><stop offset="0.4" stop-color="#ffc85a"/><stop offset="1" stop-color="#d8581a"/></radialGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3c20"/><stop offset="1" stop-color="#1e120c"/></linearGradient>`);
  C.raw(`<rect x="-10" y="${fy}" width="1140" height="160" fill="url(#${id}f)"/><rect x="-10" y="${fy - 14}" width="1140" height="34" fill="#000" opacity="0.6" filter="url(#soft)"/>`); for (let i = 0; i < 90; i++) C.raw(`<ellipse cx="${g(r() * 1120)}" cy="${g(fy + 12 + r() * 110)}" rx="${g(3 + r() * 22)}" ry="${g(1 + r() * 3)}" fill="${r() < 0.5 ? '#120a06' : '#e89a58'}" opacity="${g(0.12 + r() * 0.2)}"/>`);
  C.raw(`<path d="${D([[mx - 190, fy + 20], [mx - 176, 190], [mx - 90, 96], [mx - 74, -10], [mx + 74, -10], [mx + 90, 96], [mx + 176, 190], [mx + 190, fy + 20]])}" fill="url(#${id})" stroke="${INK}" stroke-width="5"/>`); for (let y = fy; y > 110; y -= 27) { const e = y > 190 ? 180 : 180 - (190 - y) * 0.9; let d = `M${mx - e},${y}H${mx + e}`; for (let x = mx - e + r() * 40; x < mx + e; x += 52) d += `M${g(x)},${y}v-27`; C.raw(`<path d="${d}" stroke="#160a06" stroke-width="2.6" opacity="0.6"/>`); }
  const ar = e => { const q = [[mx - 88 - e, my + 96 + e * 0.4]]; for (let i = 0; i <= 16; i++) { const t = Math.PI * (1 - i / 16); q.push([mx + Math.cos(t) * (88 + e), my - 6 - Math.sin(t) * (80 + e)]); } q.push([mx + 88 + e, my + 96 + e * 0.4]); return q; }; C.raw(`<path d="${D(ar(30))}" fill="#38332f" stroke="${INK}" stroke-width="5"/><path d="${D(ar(24))}" fill="none" stroke="#c89058" stroke-width="2" opacity="0.5"/>`); for (const q of ar(16)) C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="5" fill="#8a6a50" stroke="#0e0806" stroke-width="2"/>`);
  A.halo(C, [mx, my + 20], 330, 0.8, '#ff9a3a'); C.raw(`<path d="${D(ar(0))}" fill="url(#${id}g)" stroke="${INK}" stroke-width="4"/>`); const cid = id + 'c'; C.def(`<clipPath id="${cid}"><path d="${D(ar(0))}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`); A.blaze(C, [mx, my + 104], 170, 78, 16, { char: false, seed: 5 }); C.raw('</g>');
  C.raw(`<path d="${D([[mx - 86, fy + 12], [mx + 86, fy + 12], [mx + 180, 640], [mx - 220, 640]])}" fill="#ffb050" opacity="0.32" filter="url(#soft)"/>`);
  // on the wall: ladles and a chain hoist
  for (const [x, l, s] of [[mx - 262, 150, 1], [mx - 322, 186, 0.8], [mx - 384, 132, 0.9]]) { C.raw(`<path d="M${x},120v${l}" stroke="${INK}" stroke-width="10"/><path d="M${x},120v${l}" stroke="#5a4a3e" stroke-width="5"/><path d="M${x + 1.6},122v${l - 4}" stroke="#ffb878" stroke-width="1.6" opacity="0.7"/>`); lathe(C, [x, 120 + l + 40 * s], [[0, 12 * s], [10 * s, 26 * s], [34 * s, 32 * s]], { col: '#4a3c34', dark: '#120c0a', lite: '#e8a068', lx: 1, top: 'open', inside: '#0c0806', n: 30, w: 3 }); }
  A.fbar(C, [[mx - 420, 116], [mx - 226, 116]], 13, { seed: 4 }); }
Object.assign(module.exports, { molten, moltenPour, foundry });
// skull: a man's skull seen from the side, facing right (flip: left), jaw dropped by `gape`; p the middle of the cranium, k size (about 150 wide at 1)
function skull(C, p, k = 1, { a = 0, flip = false, gape = 16, col = '#d8c8a0', dark = '#5a4628', lite = '#fbf2d4', jaw = true, seed = 3, w = 3.4, detail = true } = {}) { const r = PVr().rng11(seed), id = 'sk' + C.id_(), T = q => smooth(q, true, 0.85); C.def(`<radialGradient id="${id}" cx="0.36" cy="0.22" r="0.85"><stop offset="0" stop-color="${lite}"/><stop offset="0.45" stop-color="${col}"/><stop offset="0.85" stop-color="${mixC(col, dark, 0.7)}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(flip ? -k : k)},${g(k)})">`); const sw = w / k, P1 = (d, fill, o = '') => C.raw(`<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${g(sw)}" stroke-linejoin="round" ${o}/>`);
  if (jaw) { C.raw(`<g transform="rotate(${gape} -16 34)">`); P1(T([[-24, 26], [-12, 24], [-6, 50], [6, 64], [30, 64], [54, 60], [62, 64], [62, 76], [50, 86], [22, 86], [-4, 80], [-18, 62]]), `url(#${id})`); for (let i = 0; i < 6; i++) P1(T([[18 + i * 7.6, 64], [18 + i * 7.6, 55 - (i > 3 ? 2 : 0)], [24 + i * 7.6, 55 - (i > 3 ? 2 : 0)], [24.6 + i * 7.6, 64]]), mixC(lite, col, 0.3), 'style="stroke-width:1.6"'); C.raw('</g>'); }
  P1(T([[-72, -6], [-66, -44], [-34, -70], [6, -74], [40, -60], [58, -32], [60, -12], [64, 0], [66, 12], [74, 22], [70, 34], [72, 46], [56, 50], [30, 50], [14, 44], [6, 34], [-12, 38], [-34, 34], [-58, 24]]), `url(#${id})`);
  P1(T([[24, -14], [40, -20], [55, -12], [57, 6], [46, 14], [30, 12], [22, 0]]), '#0c0608'); P1(T([[62, 10], [68, 22], [66, 30], [57, 28], [58, 16]]), '#0c0608'); C.raw(`<path d="M20,-20Q38,-30 58,-18" stroke="${dark}" stroke-width="5" fill="none" opacity="0.7"/><path d="M22,-24Q40,-33 57,-22" stroke="${lite}" stroke-width="3" fill="none" opacity="0.8"/><path d="M28,16Q12,14 -8,20" stroke="${lite}" stroke-width="5" fill="none"/><path d="M30,22Q12,20 -10,28" stroke="${dark}" stroke-width="4" fill="none" opacity="0.8"/><path d="${T([[-4, 22], [8, 26], [22, 24], [20, 36], [4, 34]])}" fill="${dark}" opacity="0.75"/>`);
  for (let i = 0; i < 6; i++) P1(T([[27 + i * 7.6, 48], [26 + i * 7.6, 60 - (i === 5 ? 1 : 0)], [32.6 + i * 7.6, 60], [33.6 + i * 7.6, 48]]), mixC(lite, col, 0.15), 'style="stroke-width:1.6"');
  if (detail) C.raw(`<path d="M-20,-70q6,10 -2,16t6,14t-8,12t2,12M-54,-20q14,2 18,14" stroke="${dark}" stroke-width="2" fill="none" opacity="0.8"/><path d="M10,-66q7,7 5,14q-1,5 4,9" stroke="#2a1c0c" stroke-width="2.4" fill="none"/>`); for (let i = 0; i < (detail ? 12 : 0); i++) C.raw(`<ellipse cx="${g(-60 + r() * 100)}" cy="${g(-50 + r() * 70)}" rx="${g(3 + r() * 9)}" ry="${g(2 + r() * 5)}" fill="${dark}" opacity="0.13"/>`); C.raw('</g>'); }
// ossuary: a charnel vault: courses of long-bone ends and rows of skulls between them, a stone arch over, candles on a ledge; L the light
function ossuary(C, { L = [330, 230], seed = 5, fy = 520 } = {}) { const A = PVr(), r = A.rng11(seed), near = (x, y) => Math.max(0, 1 - Math.hypot(x - L[0], (y - L[1]) * 1.1) / 760), shade = (c, x, y) => mixC('#0c080a', c, 0.14 + 0.62 * Math.pow(near(x, y), 1.1)); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0c080a"/>');
  let y = fy - 4, row = 0; while (y > 40) { const sk = row % 3 === 1; if (sk) { for (let x = -30 + r() * 20; x < 1150; x += 72 + r() * 10) { const c = '#a89878'; A.halo; skull(C, [x, y - 34], 0.5, { flip: r() < 0.5, a: (r() - 0.5) * 14, jaw: false, detail: false, w: 2.6, seed: Math.floor(x), col: shade('#b8a680', x, y), dark: shade('#4a3a28', x, y), lite: shade('#f0e2bc', x, y) }); } y -= 66; } else { for (let q = 0; q < 3; q++) { for (let x = -20 + r() * 16; x < 1140; x += 23 + r() * 6) { const c = shade(r() < 0.5 ? '#a8946c' : '#8a7654', x, y - 12), R = 10.5 + r() * 2.5; C.raw(`<ellipse cx="${g(x - 4)}" cy="${g(y - 12 + (r() - 0.5) * 4)}" rx="${g(R * 0.72)}" ry="${g(R)}" fill="${c}" stroke="#0a0608" stroke-width="2.6"/><ellipse cx="${g(x + 5)}" cy="${g(y - 11 + (r() - 0.5) * 4)}" rx="${g(R * 0.7)}" ry="${g(R * 0.9)}" fill="${c}" stroke="#0a0608" stroke-width="2.6"/><path d="M${g(x - 9)},${g(y - 17)}q4,-4 8,-1" stroke="${shade('#fff0c8', x, y)}" stroke-width="2" fill="none" opacity="0.8"/>`); } y -= 21; } } row++; }
  // the arch and floor
  const id = 'os' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="780"><stop offset="0" stop-color="#8a7866"/><stop offset="0.5" stop-color="#40363a"/><stop offset="1" stop-color="#100c10"/></radialGradient>`); C.raw(`<path d="M-20,-20H1140V640H1098V230Q1060,60 560,44Q60,60 22,230V640H-20Z" fill="url(#${id})" stroke="${INK}" stroke-width="6"/><path d="M26,300V230Q64,64 560,48Q1056,64 1094,230V300" fill="none" stroke="#d8c0a8" stroke-width="3" opacity="0.4"/>`); for (let i = 1; i < 16; i++) { const t = Math.PI * i / 16, a = [560 - Math.cos(t) * 536, 236 - Math.sin(t) * 190], b = [560 - Math.cos(t) * 700, 236 - Math.sin(t) * 330]; C.raw(`<path d="M${a.map(g)}L${b.map(g)}" stroke="#0a0608" stroke-width="4" opacity="0.7"/>`); }
  A.flagFloor(C, { floorY: fy, L: [L[0], 300], R: 780, floorWarm: '#6a5a50', floorCold: '#0e0a0e', joint: '#060406' }); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="#0c0612" opacity="0.28"/>`); A.halo(C, L, 300, 0.45, '#e8b070'); }
// voidBreath: a rolling torn breath of black and violet along pts, w0 to w1 wide: churned lobes, dark at the heart, lit violet along the torn edge
function voidBreath(C, pts, w0, w1, { seed = 5, op = 1 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'vb' + C.id_(), n = 70, q = A.curve(pts, n), N = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, W = t => w0 + (w1 - w0) * Math.pow(t, 0.9);
  C.def(`<filter id="${id}" x="-30%" y="-40%" width="160%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="4" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${g(20 + w1 * 0.5)}" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="${id}s" x="-30%" y="-40%" width="160%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="4" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${g(20 + w1 * 0.5)}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="6"/></filter>`);
  const body = k => { const U = [], V = []; for (let i = 0; i <= n; i += 2) { const t = i / n, e = N(i), z = W(t) * k * (1 + 0.16 * Math.sin(t * 13 + seed)) * (t > 0.8 ? 1 - (t - 0.8) * 1.6 : 1); U.push([q[i][0] + e[0] * z, q[i][1] + e[1] * z]); V.unshift([q[i][0] - e[0] * z, q[i][1] - e[1] * z]); } return smooth([...U, ...V], true, 0.8); };
  const st = (o, col, w, op2) => { let d = ''; for (let j = 0; j < o; j++) { const a = Math.floor(r() * n * 0.5), b = Math.min(n, a + 16 + Math.floor(r() * 34)), of = (r() - 0.5) * 1.7, p = []; for (let i = a; i <= b; i += 4) { const e = N(i), z = W(i / n) * (of + 0.18 * Math.sin(i * 0.3 + j)); p.push([q[i][0] + e[0] * z, q[i][1] + e[1] * z]); } if (p.length > 2) d += smooth(p, false); } C.raw(`<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op2}"/>`); };
  C.raw(`<g opacity="${op}"><g filter="url(#${id}s)"><path d="${body(1.22)}" fill="#9a5ad0" opacity="0.55"/></g><g filter="url(#${id})"><path d="${body(1)}" fill="#5a2e80" opacity="0.92"/></g><g filter="url(#${id}s)"><path d="${body(0.84)}" fill="#1a0a2a"/><path d="${body(0.6)}" fill="#050208"/>`); st(9, '#7a48a8', 13, 0.42); st(6, '#c89af0', 6, 0.34); C.raw('</g></g>'); }
Object.assign(module.exports, { rotPatch, skull, ossuary, voidBreath });
// seaSheet: a flung sheet of water along pts, w0 -> w1 wide: a thin clear body, darker where it doubles, ropes of white along its length, its
// long edges torn into short fingers with drops off them (no even outline). breakOn: water breaking on a surface at p: a flattened burst of
// torn lobes and streaks thrown out all round, white at the heart; R its reach.
function seaSheet(C, pts, w0, w1, { seed = 5, body = '#7fb2be', deep = '#2c5c6a', lite = '#effcfc', op = 0.66, edge = 9, dropCol = null } = {}) { const A = PVr(), r = A.rng11(seed), n = 60, q = A.curve(pts, n), N = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, W = t => w0 + (w1 - w0) * Math.pow(t, 0.8), at = (t, o) => { const i = Math.max(0, Math.min(n, Math.round(t * n))), e = N(i), z = W(t) * o; return [q[i][0] + e[0] * z, q[i][1] + e[1] * z]; };
  const U = [], V = []; for (let i = 0; i <= 20; i++) { const t = i / 20; U.push(at(t, 1 + 0.07 * Math.sin(i * 1.1 + seed) * t)); V.unshift(at(t, -1 - 0.07 * Math.sin(i * 1.4 + 2) * t)); } const d = smooth([...U, ...V], true, 0.8), id = 'ss' + C.id_(); C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="${body}" opacity="${op}"/><g clip-path="url(#${id})">`); for (let j = 0; j < 5; j++) { const o = -0.8 + 0.4 * j + r() * 0.2, w = 0.1 + r() * 0.16, a = [], b = []; for (let k = 0; k <= 10; k++) { const t = 0.04 + 0.96 * k / 10, z = o + 0.14 * Math.sin(k * 0.8 + j * 2), h = w * Math.sin((0.1 + 0.9 * k / 10) * Math.PI * 0.9); a.push(at(t, z - h)); b.unshift(at(t, z + h)); } C.raw(`<path d="${smooth([...a, ...b], true, 0.8)}" fill="${j % 2 ? lite : deep}" opacity="${j % 2 ? 0.34 : 0.3}"/>`); }
  for (let j = 0; j < 26; j++) { const o = (r() * 2 - 1) * 0.98, t0 = r() * 0.6, t1 = Math.min(1, t0 + 0.2 + r() * 0.5), p = []; for (let k = 0; k <= 8; k++) { const t = t0 + (t1 - t0) * k / 8; p.push(at(t, o + 0.08 * Math.sin(k * 0.9 + j))); } C.raw(`<path d="${smooth(p, false)}" stroke="${r() < 0.7 ? lite : deep}" stroke-width="${g(1.2 + r() * 2.6)}" fill="none" stroke-linecap="round" opacity="${g(0.35 + r() * 0.4)}"/>`); }
  C.raw(`</g><path d="${smooth(U, false)}" stroke="${lite}" stroke-width="2" fill="none" opacity="0.7"/><path d="${smooth(V, false)}" stroke="${lite}" stroke-width="2.4" fill="none" opacity="0.8"/>`);
  const L = []; for (let i = 0; i < edge; i++) { const t = 0.2 + 0.75 * (i + r() * 0.6) / edge, sd = i % 2 ? 1 : -1, j = Math.round(t * n), a = q[Math.max(0, j - 1)], b = q[Math.min(n, j + 1)], dg = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; L.push([at(t, sd * 0.94), dg + sd * (14 + r() * 16), W(t) * (0.6 + r() * 0.5), W(t) * 0.26, 0]); } spurts(C, L, { seed: seed + 1, body, lite, deep, op, drops: 3, dropCol }); }
function breakOn(C, p, R, { seed = 5, body = '#7ab4c0', deep = '#2c5c6a', lite = '#f4ffff', from = 0, n = 17, angs = null, foam = [0.85, 1.15], core: cr = 1, grains = 130, g0 = 0.075, beads = null, fling = 34, ew = 6, op = 0.94, spoke = 1 } = {}) { if (angs) n = angs.length; const A = PVr(), r = A.rng11(seed), L = []; for (let i = 0; i < n; i++) { const t = angs ? angs[i][0] : from + 180 + (i / (n - 1) - 0.5) * 300 + (r() - 0.5) * 16, up = -Math.sin(t * Math.PI / 180), l = angs ? R * angs[i][1] : R * (0.55 + 0.5 * r()) * (1 + 0.15 * up), w = angs ? R * angs[i][2] : R * (0.2 + r() * 0.16), a = t * Math.PI / 180, U = [], V = [], m = 9; let c = angs && angs[i][3] ? [p[0] + angs[i][3][0] * R, p[1] + angs[i][3][1] * R] : [p[0] - Math.cos(a) * R * 0.1, p[1] - Math.sin(a) * R * 0.1], v = [Math.cos(a), Math.sin(a)]; const st = l * 1.1 / m; let e; for (let j = 0; j <= m; j++) { const z = j / m, h = w * 0.5 * (z < 0.72 ? 1 - z * 1.02 : 0.266 + 0.24 * Math.sin((z - 0.72) / 0.28 * Math.PI)) , nn = [-v[1], v[0]]; U.push([c[0] + nn[0] * h, c[1] + nn[1] * h]); V.unshift([c[0] - nn[0] * h, c[1] - nn[1] * h]); e = c; c = [c[0] + v[0] * st, c[1] + v[1] * st]; v[1] += g0 + 0.03 * r(); const q = Math.hypot(...v); v = [v[0] / q, v[1] / q]; } L.push({ d: smooth([...U, [e[0] + v[0] * w * 0.12, e[1] + v[1] * w * 0.12], ...V], true, 0.8), mid: U.map((u, j) => [(u[0] * 0.7 + V[m - j][0] * 0.3), (u[1] * 0.7 + V[m - j][1] * 0.3)]), e, v }); }
  const core = smooth(Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.2832, k = R * (0.36 + r() * 0.12) * cr; return [p[0] + Math.cos(t) * k * foam[0] * 1.06, p[1] + Math.sin(t) * k * foam[1]]; }), true, 0.9), all = [core, ...L.map(q => q.d)];
  C.raw(`<g opacity="${op}">` + all.map(d => `<path d="${d}" fill="${body}" stroke="${deep}" stroke-width="${ew}" stroke-opacity="${ew < 5 ? 0.45 : 1}" stroke-linejoin="round"/>`).join('') + all.map(d => `<path d="${d}" fill="${body}"/>`).join('') + L.map(q => `<path d="${smooth(q.mid.slice(1, 9), false)}" stroke="${lite}" stroke-width="${g(2 + r() * 5)}" fill="none" stroke-linecap="round" opacity="${g((0.45 + r() * 0.45) * spoke)}"/>`).join('') + '</g>');
  let s0 = '', s1 = ''; for (let i = 0; i < grains; i++) { const t = r() * 6.2832, k = R * 0.62 * Math.pow(r(), 0.7), z = R * (0.008 + Math.pow(r(), 2.4) * 0.05); s0 += `<circle cx="${g(p[0] + Math.cos(t) * k * foam[0])}" cy="${g(p[1] + Math.sin(t) * k * foam[1])}" r="${g(z)}"/>`; if (r() < 0.6) s1 += `<circle cx="${g(p[0] + Math.cos(t) * k * foam[0] - z * 0.3)}" cy="${g(p[1] + Math.sin(t) * k * foam[1] - z * 0.3)}" r="${g(z * 0.6)}"/>`; } C.raw(`<g fill="${mixC(body, lite, 0.6)}" opacity="0.9">${s0}</g><g fill="${lite}" opacity="0.9">${s1}</g>`);
  for (const q of L) for (let i = 0; i < (fling > 40 ? 4 : 2); i++) { const k = 12 + r() * fling, bp = [q.e[0] + q.v[0] * k + (r() - 0.5) * 16, q.e[1] + q.v[1] * k + (r() - 0.5) * 16]; if (beads) bead(C, bp, 2.6 + r() * 4.4, q.v, beads); else A.bead(C, bp, 2.6 + r() * 5.4, q.v); } }
Object.assign(module.exports, { seaSheet, breakOn });
// barrel: a cask lying on its side, its head toward us: c the head's centre, R its radius; staves running back up and away
function caskEnd(C, c, R, { seed = 3, lit = '#ffc888', k = 1, lx = -1 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'ce' + C.id_(), m = v => mixC('#140c07', v, k); C.def(`<radialGradient id="${id}" cx="${0.5 + lx * 0.2}" cy="0.25" r="0.9"><stop offset="0" stop-color="${m('#a87a4c')}"/><stop offset="0.55" stop-color="${m('#6a4a2c')}"/><stop offset="1" stop-color="${m('#24160c')}"/></radialGradient><clipPath id="${id}c"><circle cx="${c[0]}" cy="${c[1]}" r="${R * 0.84}"/></clipPath>`);
  C.raw(`<ellipse cx="${c[0]}" cy="${c[1] - R * 0.05}" rx="${R * 1.09}" ry="${R * 1.07}" fill="${m('#3a2818')}" stroke="${INK}" stroke-width="4"/><circle cx="${c[0]}" cy="${c[1]}" r="${R}" fill="${m('#4a4642')}" stroke="${INK}" stroke-width="4"/><path d="M${c[0] - R * 0.93},${c[1]}A${R * 0.93},${R * 0.93} 0 0 1 ${c[0] + R * 0.6},${c[1] - R * 0.71}" stroke="${lit}" stroke-width="3" fill="none" opacity="${0.6 * k}"/><circle cx="${c[0]}" cy="${c[1]}" r="${R * 0.84}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/><g clip-path="url(#${id}c)">`);
  let x = c[0] - R; while (x < c[0] + R) { x += R * (0.22 + r() * 0.12); C.raw(`<path d="M${g(x)},${c[1] - R}v${2 * R}" stroke="#120a05" stroke-width="3.4"/><path d="M${g(x + 3)},${c[1] - R}v${2 * R}" stroke="${lit}" stroke-width="1.4" opacity="${0.28 * k}"/>`); } for (let i = 0; i < 22; i++) C.raw(`<path d="M${g(c[0] - R + r() * 2 * R)},${g(c[1] - R + r() * 1.6 * R)}q3,${g(R * 0.1)} 0,${g(R * (0.1 + r() * 0.3))}" stroke="#120a05" stroke-width="1.6" fill="none" opacity="0.5"/>`);
  C.raw(`<rect x="${c[0] - R}" y="${c[1] - R * 0.12}" width="${2 * R}" height="${R * 0.24}" fill="${m('#7a5634')}" stroke="${INK}" stroke-width="3"/></g>`); lathe(C, [c[0], c[1] + R * 0.52], [[0, R * 0.07], [R * 0.16, R * 0.08]], { col: m('#9a7a4c'), dark: '#1a1008', lite: m('#e8c890'), n: 14, w: 2.6, rough: false }); }
// tavern: a low cellar taproom: vault of plastered stone, two rows of casks on a stillage, a lamp hung from a beam
function tavern(C, { L = [600, 70], seed = 4, row = 474 } = {}) { const A = PVr(); A.stoneRoom(C, { floorY: 556, L, R: 820, warm: '#8a6038', cold: '#140d09', bw: 110, bh: 54, seed, floorWarm: '#6a4628', floorCold: '#130c08' }); let i = 0; for (const x of [44, 214, 384, 554, 724, 894, 1064]) { const k = Math.max(0.3, 1 - Math.abs(x - L[0]) / 900); caskEnd(C, [x + 84, row - 150], 78, { seed: 7 + i, k: k * 0.8 }); i++; } for (const x of [44, 214, 384, 554, 724, 894, 1064]) { const k = Math.max(0.3, 1 - Math.abs(x - L[0]) / 900); caskEnd(C, [x, row], 82, { seed: 17 + i, k: k * 0.86 }); i++; }
  A.fbar(C, [[-20, row + 92], [1140, row + 92]], 26, { pal: { base: '#4a3422', dark: '#140c06', lite: '#7a5a3c', edge: '#d8a870' }, t: 8, grain: 8, seed: 3 }); A.fbar(C, [[-20, 26], [1140, 22]], 54, { pal: { base: '#3c2a1c', dark: '#110a06', lite: '#6a4c34', edge: '#c89a64' }, t: 10, grain: 9, seed: 6 }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0c0704" opacity="0.26"/>'); A.halo(C, L, 360, 0.5, '#ffb050'); A.cageLantern(C, [L[0], 40], 0.62, 0, { glow: 200 }); }
Object.assign(module.exports, { caskEnd, tavern });
function blazeAlong(C, pts, H, W, { n = 26, seed = 3, lean = 8, spread = 30, stops = [[0, '#1c2c8a', '#3a6ae0', '#9cc8ff', '#f0f8ff'], [0.5, '#26348c', '#4a72e0', '#a8ccff', '#f0f8ff'], [0.68, '#7a3a50', '#c8763c', '#ffc890', '#fff3e0'], [1, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc']], grow = 1 } = {}) { const A = PVr(), r = A.rng11(seed), c = A.curve(pts, 80), id = 'ba' + C.id_(), a0 = c[0], a1 = c[80];
  [1, 2, 3, 4].forEach(k => C.def(`<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="${g(a0[0])}" y1="${g(a0[1])}" x2="${g(a1[0])}" y2="${g(a1[1])}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[k]}"/>`).join('')}</linearGradient>`));
  const T = Array.from({ length: n }, (_, i) => { const t = (i + r()) / n, b = c[Math.min(80, Math.floor(t * 80))], tall = r() < 0.4; return { b: [b[0] + (r() - 0.5) * W * 0.9, b[1] + (r() - 0.2) * W * 0.3], a: -90 + lean + (r() - 0.5) * spread, L: H * (tall ? 0.7 + r() * 0.35 : 0.28 + r() * 0.3) * (1 + (grow - 1) * t), w: W * (tall ? 0.75 + r() * 0.3 : 0.5 + r() * 0.3), s: (r() - 0.5) * 1.1, ph: r() * 6 }; });
  const tg = (q, k, kl) => { let v = q.a * Math.PI / 180, p = [q.b[0], q.b[1]]; const l = [], e = [], m = 12, st = q.L * kl / m; for (let j = 0; j <= m; j++) { const z = j / m, h = q.w * k * 0.5 * Math.pow(1 - z, 0.95) * (1 + 0.22 * Math.sin(z * 5 + q.ph)), nn = [-Math.sin(v), Math.cos(v)]; l.push([p[0] + nn[0] * h, p[1] + nn[1] * h]); e.unshift([p[0] - nn[0] * h, p[1] - nn[1] * h]); p = [p[0] + Math.cos(v) * st, p[1] + Math.sin(v) * st]; v += q.s * 0.16 * Math.sin(z * 4.5 + q.ph); } return smooth([...l, ...e], true, 0.8); };
  const base = k => { const U = [], V = []; for (let i = 0; i <= 80; i += 5) { const h = W * 0.5 * k * (0.75 + 0.5 * r()) * Math.min(1, Math.min(i, 80 - i) / 10 + 0.3), a = c[Math.max(0, i - 1)], b = c[Math.min(80, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; U.push([c[i][0] - (b[1] - a[1]) / l * h, c[i][1] + (b[0] - a[0]) / l * h]); V.unshift([c[i][0] + (b[1] - a[1]) / l * h, c[i][1] - (b[0] - a[0]) / l * h]); } return smooth([...U, ...V], true, 0.8); };
  const lay = (i, k, kl, o, fl) => C.raw(`<g fill="url(#${id}${i})" opacity="${o}"${fl ? ' filter="url(#soft)"' : ''}><path d="${base(k)}"/>${T.map(q => `<path d="${tg(q, k, kl)}"/>`).join('')}</g>`); lay(2, 1.7, 1.08, 0.4, true); lay(1, 1, 1, 0.92); lay(2, 0.76, 0.84, 0.96); lay(3, 0.46, 0.6, 0.92); lay(4, 0.22, 0.4, 0.9); }
Object.assign(module.exports, { blazeAlong });
function handPaths(C, fn) { const X = new (require('./kit').Card)('x', { back: false }); X.pal = C.pal; const n = X.body.length; fn(X); return X.body.slice(n).join('').match(/<path [^>]*>/g).filter(t => !/fill="none"/.test(t)).map(t => / d="([^"]+)"/.exec(t)[1]); }
Object.assign(module.exports, { handPaths });
function froth(C, a, b, H, n = 220, { seed = 3, op = 1, lite = '#ffffff', mid = '#cfe4ea' } = {}) { const r = PVr().rng11(seed), L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(3, Math.round(L / 24)), K0 = Array.from({ length: m }, () => [r(), r() * 0.7, 0.4 + r() * 1.1]); let s = '', q = '', o = ''; const G = () => (r() + r() + r() - 1.5) / 1.5;
  for (const [t, u, k] of K0) s += `<ellipse cx="${g(a[0] + (b[0] - a[0]) * t)}" cy="${g(a[1] + (b[1] - a[1]) * t - u * H * 0.5)}" rx="${g(15 * k + 5)}" ry="${g(H * 0.42 * k)}"/>`;
  for (let i = 0; i < n; i++) { const [t, u, k] = K0[Math.floor(r() * m)], x = a[0] + (b[0] - a[0]) * t + G() * 30 * k, y = a[1] + (b[1] - a[1]) * t - u * H * 0.5 + G() * H * 0.8 * k, z = 0.7 + Math.pow(r(), 3) * 3; if (r() < 0.025) o += `<circle cx="${g(x)}" cy="${g(y)}" r="${g(4 + r() * 4)}" fill="#e8f6fa" fill-opacity="0.25" stroke="${lite}" stroke-width="1.6"/>`; else q += `<circle cx="${g(x)}" cy="${g(y)}" r="${g(z)}" fill="${r() < 0.7 ? lite : mid}"/>`; } C.raw(`<g opacity="${op}"><g fill="${mid}" opacity="0.62" filter="url(#soft)">${s}</g><g opacity="0.88">${q}</g>${o}</g>`); }
Object.assign(module.exports, { froth });
function spurts(C, list, { seed = 4, body = '#86bcc8', lite = '#f2feff', deep = '#2f5f6e', op = 0.72, g0 = 0.055, drops = 4, dropCol = null } = {}) { const A = PVr(), r = A.rng11(seed), S = list.map(([p, deg, l, w, curl = 0]) => { let v = deg * Math.PI / 180, vx = Math.cos(v), vy = Math.sin(v), c = p.slice(); const m = 16, st = l / m, U = [], V = [], cc = [], ph = r() * 6; for (let j = 0; j <= m; j++) { const z = j / m, h = w * 0.5 * Math.pow(1 - z, 1.25) * (1 + 0.24 * Math.sin(z * 8 + ph) * z) + 0.5, q = Math.hypot(vx, vy); U.push([c[0] - vy / q * h, c[1] + vx / q * h]); V.unshift([c[0] + vy / q * h, c[1] - vx / q * h]); cc.push(c); c = [c[0] + vx / q * st, c[1] + vy / q * st]; vx = vx / q - vy / q * curl * 0.06; vy = vy / q + g0; } return { d: smooth([...U, ...V], true, 0.8), cc, U, V, v: [vx, vy], c, w }; });
  C.raw(`<g opacity="${op}">${S.map(s => `<path d="${s.d}" fill="${body}"/>`).join('')}</g>`); for (const s of S) { C.raw(`<path d="${smooth(s.U.slice(1, 15), false)}" stroke="${lite}" stroke-width="${g(1.2 + s.w * 0.04)}" fill="none" stroke-linecap="round" opacity="0.75"/><path d="${smooth(s.V.slice(3, 16), false)}" stroke="${deep}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.5"/>`); if (s.w > 18) C.raw(`<path d="${smooth(s.cc.slice(2, 11), false)}" stroke="${lite}" stroke-width="${g(s.w * 0.1)}" fill="none" stroke-linecap="round" opacity="0.4"/>`);
    let k = 7; const q = Math.hypot(...s.v), u = [s.v[0] / q, s.v[1] / q]; for (let i = 0; i < drops; i++) { k += 6 + r() * 17; const z = (2.2 + r() * 2.8) * (1 - i * 0.13), bp = [s.c[0] + u[0] * k + (r() - 0.5) * 9, s.c[1] + u[1] * k + (r() - 0.5) * 9 + i * i * 0.8]; if (dropCol) bead(C, bp, z, u, dropCol); else A.bead(C, bp, z, u); } } }
Object.assign(module.exports, { spurts });
function inkBreath(C, pts, w0, w1, { seed = 5, licks = 16, body = '#3a1c58', core = '#090310', edge = '#a874dc', lite = '#e6ccff', ink = '#0d0514' } = {}) { const A = PVr(), r = A.rng11(seed), n = 60, q = A.curve(pts, n), N = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, W = t => w0 + (w1 - w0) * Math.pow(t, 0.85);
  const main = k => { const U = [], V = []; for (let i = 0; i <= n; i += 3) { const t = i / n, e = N(i), z = W(t) * k * (0.9 + 0.16 * Math.sin(t * 15 + seed)) * (t > 0.86 ? 1 - (t - 0.86) * 3.4 : 1); U.push([q[i][0] + e[0] * z, q[i][1] + e[1] * z]); V.unshift([q[i][0] - e[0] * z, q[i][1] - e[1] * z]); } return smooth([...U, ...V], true, 0.85); };
  const LK = Array.from({ length: licks }, (_, j) => { const t = 0.12 + 0.86 * (j + r() * 0.7) / licks, i = Math.min(n - 1, Math.round(t * n)), sd = j % 2 ? 1 : -1, e = N(i), f0 = [e[1], -e[0]], z = W(t); let c = [q[i][0] + e[0] * z * 0.5 * sd, q[i][1] + e[1] * z * 0.5 * sd], v = Math.atan2(f0[1] * 0.86 + e[1] * 0.5 * sd, f0[0] * 0.86 + e[0] * 0.5 * sd); const big = r(), L = z * (1.1 + big * 1.9), m = 18, curl = sd * (0.02 + r() * r() * 0.2), U = [], V = [], cc = []; for (let a = 0; a <= m; a++) { const s = a / m, h = z * (0.24 + 0.24 * big) * Math.pow(1 - s, 0.85) + 0.6; U.push([c[0] - Math.sin(v) * h, c[1] + Math.cos(v) * h]); V.unshift([c[0] + Math.sin(v) * h, c[1] - Math.cos(v) * h]); cc.push([c[0] - Math.sin(v) * h * 0.45 * sd, c[1] + Math.cos(v) * h * 0.45 * sd]); c = [c[0] + Math.cos(v) * L / m, c[1] + Math.sin(v) * L / m]; v += curl * (0.3 + 1.7 * s); } return { d: smooth([...U, ...V], true, 0.8), cc }; });
  const all = [main(1), ...LK.map(l => l.d)]; C.raw(`<path d="${main(1.35)}" fill="${edge}" opacity="0.35" filter="url(#soft)"/>` + all.map(d => `<path d="${d}" fill="${body}" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>`).join('') + all.map(d => `<path d="${d}" fill="${body}" stroke="${edge}" stroke-width="4.4" stroke-linejoin="round"/>`).join('') + all.map(d => `<path d="${d}" fill="${body}"/>`).join('') + `<path d="${main(0.74)}" fill="${core}" filter="url(#soft)"/>` + LK.map(l => `<path d="${smooth(l.cc.slice(1, 14), false)}" stroke="${core}" stroke-width="6" fill="none" opacity="0.6" stroke-linecap="round"/><path d="${smooth(l.cc.slice(4, 18), false)}" stroke="${lite}" stroke-width="1.8" fill="none" opacity="0.6" stroke-linecap="round"/>`).join('')); 
  for (let j = 0; j < 9; j++) { const a = Math.floor(r() * n * 0.6), b = Math.min(n, a + 12 + Math.floor(r() * 20)), of = (r() - 0.5) * 1.1, p = []; for (let i = a; i <= b; i += 3) { const e = N(i), z = W(i / n) * (of + 0.14 * Math.sin(i * 0.34 + j)); p.push([q[i][0] + e[0] * z, q[i][1] + e[1] * z]); } if (p.length > 2) C.raw(`<path d="${smooth(p, false)}" stroke="${edge}" stroke-width="2.4" fill="none" opacity="0.5" stroke-linecap="round"/>`); } }
Object.assign(module.exports, { inkBreath });
function bottleShard(C, p, a, L, { v = 0, tint = '#4f8246', dark = '#142a12', lite = '#e8ffd8' } = {}) { const SH = [[[-0.5, 0.1], [-0.3, -0.26], [0.12, -0.36], [0.52, -0.2], [0.34, 0.02], [0.44, 0.24], [0.02, 0.16], [-0.16, 0.34]], [[-0.42, -0.2], [0.06, -0.32], [0.5, -0.1], [0.2, 0.06], [0.1, 0.42], [-0.12, 0.12]], [[-0.55, 0], [-0.1, -0.2], [0.5, -0.24], [0.3, 0.1], [-0.2, 0.16]], [[-0.3, -0.34], [0.2, -0.28], [0.36, 0.06], [0.2, 0.44], [0.02, 0.16], [-0.34, 0.2]]][v % 4].map(q => [q[0] * L, q[1] * L]), n = SH.length, half = Math.ceil(n / 2), d = `M${SH[0].map(g)}Q${g((SH[0][0] + SH[1][0]) / 2 - L * 0.05)},${g((SH[0][1] + SH[1][1]) / 2 - L * 0.08)} ${SH[1].map(g)}Q${g((SH[1][0] + SH[2][0]) / 2)},${g((SH[1][1] + SH[2][1]) / 2 - L * 0.09)} ${SH[2].map(g)}L${SH.slice(3).map(q => q.map(g).join(',')).join('L')}Z`;
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})"><path d="${d}" fill="${dark}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="translate(${g(L * 0.05)},${g(L * 0.08)})"/><path d="${d}" fill="${tint}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" opacity="0.92"/><path d="M${SH.slice(half - 1).map(q => q.map(e => g(e * 0.86)).join(',')).join('L')}" stroke="${lite}" stroke-width="1.8" fill="none" opacity="0.8"/><path d="M${g(-L * 0.24)},${g(-L * 0.14)}q${g(L * 0.2)},${g(-L * 0.1)} ${g(L * 0.42)},${g(-L * 0.03)}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.7"/></g>`); }
Object.assign(module.exports, { bottleShard });
function bottleFoot(C, p, a, R, { tint = '#4f8246', dark = '#142a12', lite = '#e8ffd8' } = {}) { const w = [[-1, 0], [-0.98, -0.5], [-0.7, -0.24], [-0.42, -0.72], [-0.1, -0.2], [0.24, -0.46], [0.5, -0.12], [0.8, -0.86], [1, -0.4], [1, 0]].map(q => [q[0] * R, q[1] * R]), e = R * 0.36; C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})"><ellipse cx="0" cy="0" rx="${R}" ry="${g(e)}" fill="${dark}" stroke="${INK}" stroke-width="3"/><path d="M${w.map(q => q.map(g).join(',')).join('L')}A${R},${g(e)} 0 0 1 ${-R},0Z" fill="${tint}" opacity="0.86" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${g(-R * 0.96)},${g(e * 0.34)}A${R},${g(e)} 0 0 0 ${g(R * 0.96)},${g(e * 0.34)}" stroke="${lite}" stroke-width="3" fill="none" opacity="0.8"/><path d="M${g(-R * 0.8)},-2v${g(-R * 0.26)}" stroke="#fff" stroke-width="3" opacity="0.7" stroke-linecap="round"/></g>`); }
Object.assign(module.exports, { bottleFoot });
function bezoar(C, p, R, { stain = null, seed = 4, a = 0 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'bz' + C.id_(), n = 20, o = Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, k = R * (1 + 0.05 * Math.sin(t * 3 + 1) + (r() - 0.5) * 0.08); return [Math.cos(t) * k * 0.92, Math.sin(t) * k * 1.12]; }), d = smooth(o, true, 0.9);
  C.def(`<radialGradient id="${id}" cx="0.62" cy="0.3" r="0.8"><stop offset="0" stop-color="#b0a088"/><stop offset="0.45" stop-color="#7a6a54"/><stop offset="1" stop-color="#241c14"/></radialGradient><clipPath id="${id}c"><path d="${d}"/></clipPath><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a9a28" stop-opacity="0.95"/><stop offset="0.4" stop-color="#4a7a24" stop-opacity="0.6"/><stop offset="0.75" stop-color="#4a7a24" stop-opacity="0"/></linearGradient>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${a})">`); let h0 = ''; for (let i = 0; i < 150; i++) { const t = r() * 6.2832, q = [Math.cos(t) * R * 0.88, Math.sin(t) * R * 1.07], v = t + (r() - 0.5) * 1.6, l = R * (0.1 + r() * 0.2); h0 += `M${q.map(g)}q${g(Math.cos(v) * l * 0.6)},${g(Math.sin(v) * l * 0.6)} ${g(Math.cos(v + 0.5) * l)},${g(Math.sin(v + 0.5) * l + 3)}`; } C.raw(`<path d="${h0}" stroke="#1a130d" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${h0}" stroke="#8a785e" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/><g clip-path="url(#${id}c)">`);
  // growth bands, uneven, dipping across it; a chipped face showing the rings
  for (let i = 0; i < 9; i++) { const y = -R * 1.05 + i * R * 0.26, q = Array.from({ length: 7 }, (_, j) => [-R * 1.05 + j * R * 0.35, y + Math.sin(j * 0.9 + 0.4) * R * 0.09 + (r() - 0.5) * R * 0.09 + (1 - Math.pow(j / 3 - 1, 2)) * R * 0.2]); C.raw(`<path d="${smooth(q, false)}" stroke="${i % 2 ? '#2e2418' : '#c4b498'}" stroke-width="${g(R * (0.05 + r() * 0.09))}" fill="none" opacity="${i % 2 ? 0.6 : 0.35}"/>`); }
  for (let k = 0; k < 5; k++) { const z = R * (0.44 - k * 0.085); C.raw(`<path d="${smooth(Array.from({ length: 9 }, (_, i) => { const t = i / 9 * 6.2832; return [R * 0.3 + Math.cos(t) * z * (0.9 + 0.12 * Math.sin(t * 2 + k)), R * 0.3 + Math.sin(t) * z * 0.86]; }), true, 0.9)}" fill="${['#2e2418', '#a08c6c', '#5a4a36', '#c4b08c', '#4a3a28'][k]}" stroke="#1c140c" stroke-width="1.4" opacity="0.9"/>`); }
  let h = ''; for (let i = 0; i < 240; i++) { const t = r() * 6.2832, k = Math.sqrt(r()) * R, q = [Math.cos(t) * k, Math.sin(t) * k * 1.1], l = R * (0.1 + r() * 0.18), v = 1.2 + (r() - 0.5) * 1.3; h += `M${q.map(g)}q${g(Math.cos(v) * l * 0.5 + 3)},${g(Math.sin(v) * l * 0.5)} ${g(Math.cos(v) * l)},${g(Math.sin(v) * l)}`; } C.raw(`<path d="${h}" stroke="#1c140c" stroke-width="2" fill="none" opacity="0.5" transform="translate(1.6,1.6)"/><path d="${h}" stroke="#cdbb9a" stroke-width="1.2" fill="none" opacity="0.5"/>`); if (stain) C.raw(`<rect x="${-R * 1.1}" y="${-R * 1.3}" width="${R * 2.2}" height="${R * 2.6}" fill="url(#${id}s)"${stain < 0 ? '' : ' transform="scale(-1,1)"'}/>`); C.raw('</g>');
  // the mount: a cap and four claws
  for (const [x, w] of [[-0.86, 0.1], [-0.3, 0.13], [0.34, 0.13], [0.86, 0.1]]) { const q = [[x * R * 0.3, -R * 1.16], [x * R * 0.9, -R * 0.86], [x * R * 1.06, -R * 0.3], [x * R * 0.98, R * 0.12]]; tube(C, q, R * w * 1.9, R * 0.05, { col: '#9a9484', dark: '#26231c', lite: '#f4f0dc', w: 2.6, bands: 8 }); } lathe(C, [0, -R * 1.02], [[0, R * 0.44], [R * 0.12, R * 0.4], [R * 0.2, R * 0.16]], { col: '#9a9484', dark: '#26231c', lite: '#f4f0dc', n: 20, w: 3, rough: false }); C.raw(`<circle cx="0" cy="${-R * 1.36}" r="${R * 0.13}" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="0" cy="${-R * 1.36}" r="${R * 0.13}" fill="none" stroke="#c4bea8" stroke-width="4.6"/></g>`);
  const t = a * Math.PI / 180; return [p[0] + R * 1.46 * Math.sin(t), p[1] - R * 1.46 * Math.cos(t)]; }
Object.assign(module.exports, { bezoar });
function cot(C, x0, x1, y, { k = 1, seed = 3, lit = '#f0ead0' } = {}) { const A = PVr(), w = { pal: { base: '#5a4a38', dark: '#1c140c', lite: '#8a7456', edge: '#d8c8a0' }, t: 5, grain: 5, seed }; C.raw(`<ellipse cx="${(x0 + x1) / 2}" cy="${y}" rx="${(x1 - x0) * 0.55}" ry="${12 * k}" fill="#000" opacity="0.5" filter="url(#soft)"/>`); A.fbar(C, [[x0, y - 128 * k], [x0, y]], 13 * k, w); A.fbar(C, [[x1, y - 96 * k], [x1, y]], 13 * k, w); A.fbar(C, [[x0, y - 118 * k], [x0 + 3, y - 80 * k]], 13 * k, w); A.fbar(C, [[x0, y - 44 * k], [x1, y - 44 * k]], 16 * k, w);
  C.cel(smooth([[x0 + 6, y - 50 * k], [x0 + 6, y - 76 * k], [x0 + 60 * k, y - 82 * k], [x1 - 50 * k, y - 80 * k], [x1 - 6, y - 74 * k], [x1 - 6, y - 50 * k]], true, 0.5), '#b0a88c', { w: 3, tone: 0.3, hatch: 0.1 }); C.cel(smooth([[x0 + 8, y - 78 * k], [x0 + 14 * k, y - 104 * k], [x0 + 60 * k, y - 106 * k], [x0 + 78 * k, y - 86 * k], [x0 + 60 * k, y - 76 * k]], true, 0.8), '#d0c8ac', { w: 3, tone: 0.3, hatch: 0 }); const m = x0 + (x1 - x0) * 0.42; C.cel(smooth([[m, y - 84 * k], [x1 - 4, y - 80 * k], [x1 + 2, y - 30 * k], [x1 - 30 * k, y - 22 * k], [m + 40 * k, y - 30 * k], [m + 8, y - 26 * k]], true, 0.5), '#6a5a48', { w: 3, tone: 0.35, hatch: 0.15 }); C.raw(`<path d="M${m + 3},${y - 82 * k}L${x1 - 6},${y - 78 * k}" stroke="${lit}" stroke-width="2.4" opacity="0.6"/>`); }
Object.assign(module.exports, { cot });
function tallWindow(C, x, w, y0, y1, { day = '#e8ecd8', spill = [-160, 230], stone = '#5a5648', bars = 3 } = {}) { const h = w / 2, arch = e => { const q = [[x - h - e, y1 + e]]; for (let i = 0; i <= 12; i++) { const t = Math.PI * (1 - i / 12); q.push([x + Math.cos(t) * (h + e), y0 + h - Math.sin(t) * (h + e)]); } q.push([x + h + e, y1 + e]); return 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z'; }, A = PVr(); A.halo(C, [x, (y0 + y1) / 2], (y1 - y0) * 0.9, 0.5, day); C.raw(`<path d="${arch(16)}" fill="${stone}" stroke="${INK}" stroke-width="4"/><path d="${arch(0)}" fill="${day}" stroke="${INK}" stroke-width="4"/>`); let d = `M${x},${y0}V${y1}`; for (let i = 1; i <= bars; i++) d += `M${x - h},${y0 + (y1 - y0) * i / (bars + 1)}H${x + h}`; C.raw(`<path d="${d}" stroke="#1c1a14" stroke-width="6"/>`);
  if (spill) { const id = 'tw' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y0}" x2="${x + spill[0]}" y2="${y1 + spill[1]}"><stop offset="0" stop-color="${day}" stop-opacity="0.4"/><stop offset="1" stop-color="${day}" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="M${x - h},${y0 + h}L${x + h},${y0 + 10}L${x + h + spill[0]},${y1 + spill[1]}H${x - h + spill[0] * 1.5}Z" fill="url(#${id})" filter="url(#soft)"/>`); } }
Object.assign(module.exports, { tallWindow });
function tunnel(C, { L = [250, 200], seed = 4, vp = [330, 300], lit = '#d0b478' } = {}) { const A = PVr(), r = A.rng11(seed), id = 'tn' + C.id_(), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z'; C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="820"><stop offset="0" stop-color="#8a7a54"/><stop offset="0.3" stop-color="#5a5038"/><stop offset="0.7" stop-color="#2a261e"/><stop offset="1" stop-color="#0e0d0b"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`);
  // broken rock: facets smaller toward the far end
  for (let i = 0; i < 150; i++) { const t = Math.pow(r(), 0.6), a = r() * 6.2832, p = [vp[0] + Math.cos(a) * t * 860, vp[1] + Math.sin(a) * t * 420], R = 12 + t * 62, q = Array.from({ length: 5 }, (_, j) => { const b = j / 5 * 6.28 + r(); return [p[0] + Math.cos(b) * R * (0.6 + r() * 0.5), p[1] + Math.sin(b) * R * (0.4 + r() * 0.4)]; }), up = r(); C.raw(`<path d="${D(q)}" fill="${up < 0.5 ? '#0c0a08' : lit}" opacity="${g(up < 0.5 ? 0.24 : 0.09)}"/><path d="M${q[0].map(g)}L${q[1].map(g)}L${q[2].map(g)}" stroke="#0a0806" stroke-width="${g(1.6 + t * 2)}" fill="none" opacity="0.6"/>`); }
  C.raw(`<ellipse cx="${vp[0]}" cy="${vp[1]}" rx="70" ry="84" fill="#080706" filter="url(#soft)" opacity="0.9"/>`); const at = (k, x, y) => [vp[0] + x * k, vp[1] + y * k]; for (const k of [0.22, 0.42, 0.85, 1.75]) { const w = 62 * k + 5, o = { pal: { base: '#5a4630', dark: '#17110b', lite: '#8a6e4a', edge: '#e0c088' }, t: 7 * k + 3, grain: 7, seed: Math.round(k * 50) }; for (const sx of [-1, 1]) A.fbar(C, [at(k, sx * 330, 340), at(k, sx * 300, -200)], w, o); A.fbar(C, [at(k, -390, -214), at(k, 390, -206)], w * 1.05, o); }
  const f2 = 'tf' + C.id_(); C.def(`<linearGradient id="${f2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4230"/><stop offset="1" stop-color="#17140f"/></linearGradient>`); C.raw(`<path d="${smooth([[-20, 520], [200, 470], [330, 410], [480, 466], [760, 510], [1140, 540], [1140, 650], [-20, 650]], true, 0.4)}" fill="url(#${f2})"/>`); for (let i = 0; i < 60; i++) { const x = r() * 1120, y = 520 + r() * 90, z = 3 + r() * 12; C.raw(`<ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(z)}" ry="${g(z * 0.5)}" fill="#6a604a" stroke="#0c0a08" stroke-width="2" opacity="0.8"/>`); } }
Object.assign(module.exports, { tunnel });
function yard(C, { seed = 5, sky = ['#4a5250', '#c8b888'], wall = [118, 104, 82], gy = 430 } = {}) { const A = PVr(), r = A.rng11(seed); A.nightSky(C, { moon: null, stars: 0, hor: gy, top: sky[0], low: sky[1], glow: '#f0e4b8', clouds: 9, seed, roofs: [[[-10, gy], [-10, 190], [120, 96], [250, 190], [250, gy]], [[870, gy], [870, 176], [1000, 70], [1130, 170], [1130, gy]]], tone: ['#4a4436'] }); C.raw('<path d="M-10,196L120,98L256,196M864,182L1000,72L1136,176" stroke="#1a140e" stroke-width="12" fill="none"/><rect x="940" y="214" width="58" height="70" fill="#1a150f" stroke="#0c0907" stroke-width="6"/><path d="M969,214v70M940,249h58" stroke="#4a3c2a" stroke-width="5"/>');
  A.slabWall(C, [[-30, gy - 122], [1160, gy - 128]], gy + 12, seed, { col: wall, end: 0, lit: '#ffeec0' }); const id = 'yd' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a5a40"/><stop offset="1" stop-color="#241d14"/></linearGradient>`); C.raw(`<rect x="-10" y="${gy + 6}" width="1140" height="220" fill="url(#${id})"/><rect x="-10" y="${gy - 6}" width="1140" height="26" fill="#000" opacity="0.5" filter="url(#soft)"/>`); for (let i = 0; i < 110; i++) { const t = r(), y = gy + 16 + t * 170, w = (6 + r() * 26) * (0.5 + t); C.raw(`<path d="M${g(r() * 1140)},${g(y)}q${g(w / 2)},${g(-3 - r() * 4)} ${g(w)},0" stroke="${r() < 0.5 ? '#1a130c' : '#b89c6c'}" stroke-width="${g(1.6 + t * 2)}" fill="none" opacity="0.4" stroke-linecap="round"/>`); } }
Object.assign(module.exports, { yard });
function well(C, p, k = 1, { seed = 6, lit = '#ffeec0' } = {}) { const A = PVr(), r = A.rng11(seed), o = { pal: { base: '#5a4630', dark: '#1a120a', lite: '#8a7050', edge: '#e0c898' }, t: 6, grain: 6, seed }; C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${120 * k}" ry="${22 * k}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); for (const x of [-1, 1]) A.fbar(C, [[p[0] + x * 74 * k, p[1] - 40 * k], [p[0] + x * 74 * k, p[1] - 262 * k]], 15 * k, o);
  A.fbar(C, [[p[0] - 96 * k, p[1] - 214 * k], [p[0] + 108 * k, p[1] - 214 * k]], 18 * k, o); C.raw(`<path d="M${p[0]},${p[1] - 206 * k}V${p[1] - 80 * k}" stroke="#1a120a" stroke-width="${7 * k}"/><path d="M${p[0]},${p[1] - 206 * k}V${p[1] - 80 * k}" stroke="#b8a070" stroke-width="${3.6 * k}"/>`); for (let i = 0; i < 6; i++) C.raw(`<path d="M${p[0] - 22 * k + i * 8 * k},${p[1] - 226 * k}l${4 * k},${24 * k}" stroke="#b8a070" stroke-width="${5 * k}"/>`);
  C.cel(`M${p[0] - 118 * k},${p[1] - 256 * k}L${p[0]},${p[1] - 322 * k}L${p[0] + 118 * k},${p[1] - 256 * k}L${p[0] + 104 * k},${p[1] - 244 * k}L${p[0] - 104 * k},${p[1] - 244 * k}Z`, '#5a4a36', { w: 4, tone: 0.3, hatch: 0.3 });
  const b = lathe(C, p, [[0, 96 * k], [84 * k, 94 * k]], { e: 0.24, col: '#8a7e66', dark: '#1e1a14', lite: '#e0d4b0', lx: -1, top: 'open', inside: '#0a0806', w: 4 }); let d = ''; for (let q = 0; q < 4; q++) { const h = q * 21 * k; d += 'M' + b.ring(h + 0.1, -1, 1, 20).map(e => e.map(g).join(',')).join('L'); for (let i = 0; i < 6; i++) { const u = -0.9 + (i + (q % 2) * 0.5) * 0.34; if (Math.abs(u) < 0.97) d += `M${b.at(h, u).map(g)}L${b.at(h + 21 * k, u).map(g)}`; } } C.raw(`<path d="${d}" stroke="#17130e" stroke-width="${3 * k}" fill="none" opacity="0.7"/>`); }
Object.assign(module.exports, { well });
function gobs(C, list, { body = '#6c6a2e', lite = '#d8d68c', deep = '#26260e', seed = 3 } = {}) { const r = PVr().rng11(seed); for (const [x, y, z, a = 0, L = 1.3] of list) { const n = 10, ca = Math.cos(a), sa = Math.sin(a), q = Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, u = Math.cos(t) * z * L * (0.88 + r() * 0.24) * (Math.cos(t) < -0.3 ? 1.25 : 1), v = Math.sin(t) * z * (0.8 + r() * 0.22) * (Math.cos(t) < -0.3 ? 0.6 : 1); return [x + u * ca - v * sa, y + u * sa + v * ca]; }), d = smooth(q, true, 0.95); C.raw(`<path d="${d}" fill="${body}" stroke="${deep}" stroke-width="${g(Math.min(3, 1.2 + z * 0.12))}"/>`); if (z > 4) C.raw(`<path d="M${g(x - z * 0.5)},${g(y - z * 0.32)}q${g(z * 0.45)},${g(-z * 0.34)} ${g(z * 0.95)},${g(z * 0.02)}" stroke="${lite}" stroke-width="${g(1.2 + z * 0.1)}" fill="none" stroke-linecap="round" opacity="0.85"/>`); } }
Object.assign(module.exports, { gobs });
function oozeThread(C, a, b, w, { body = '#5a8a26', lite = '#d0f088', deep = '#1c360a', seed = 3, amp = 14, glow = 0 } = {}) { const r = PVr().rng11(seed), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], ph = r() * 6, m = 24, U = [], V = [], c = []; for (let i = 0; i <= m; i++) { const t = i / m, o = amp * Math.sin(t * 5 + ph) * Math.sin(t * Math.PI) + amp * 0.4 * Math.sin(t * 13 + ph) * Math.sin(t * Math.PI), h = w * 0.5 * (0.25 + 0.75 * Math.pow(t, 1.3)) * (1 + 0.35 * Math.sin(t * 17 + ph)), p = [a[0] + (b[0] - a[0]) * t + n[0] * o, a[1] + (b[1] - a[1]) * t + n[1] * o]; U.push([p[0] + n[0] * h, p[1] + n[1] * h]); V.unshift([p[0] - n[0] * h, p[1] - n[1] * h]); c.push([p[0] + n[0] * h * 0.3, p[1] + n[1] * h * 0.3]); } const d = smooth([...U, ...V], true, 0.8);
  if (glow) C.raw(`<path d="${d}" fill="${lite}" stroke="${lite}" stroke-width="${w}" opacity="${glow}" filter="url(#soft)"/>`); C.raw(`<path d="${d}" fill="${body}" stroke="${deep}" stroke-width="2"/><path d="${smooth(c.slice(3, 23), false)}" stroke="${lite}" stroke-width="${g(Math.max(1, w * 0.17))}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
Object.assign(module.exports, { oozeThread });
function gasRoll(C, pts, w0, w1, { seed = 5, n = 34, body = '#a39c3c', shade = '#4c4a18', lite = '#f0ea8c', edge = '#2c2a0c', op = 0.86, fade = null, tear = 26 } = {}) { const A = PVr(), r = A.rng11(seed), q = A.curve(pts, 60), id = 'gr' + C.id_(), N = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  C.def(`<filter id="${id}" x="-20%" y="-30%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="4" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${tear * 2}" xChannelSelector="R" yChannelSelector="G"/></filter>`); if (fade) C.def(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${fade[0][0]}" y1="${fade[0][1]}" x2="${fade[1][0]}" y2="${fade[1][1]}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1320" height="820"><rect x="-100" y="-100" width="1320" height="820" fill="url(#${id}g)"/></mask>`);
  const L = Array.from({ length: n }, (_, i) => { const t = (i + r()) / n, j = Math.min(60, Math.round(t * 60)), e = N(j), W = w0 + (w1 - w0) * t, o = (r() * 2 - 1) * 0.72, R = W * (0.24 + 0.42 * Math.pow(r(), 1.4)); return { c: [q[j][0] + e[0] * W * o, q[j][1] + e[1] * W * o], R }; }), core = q.filter((_, i) => i % 4 === 0).map((p, i, z) => { const W = w0 + (w1 - w0) * i / (z.length - 1); return { c: p, R: W * 0.55 }; }), all = [...core, ...L], ci = (k, dx = 0, dy = 0) => all.map(l => `<ellipse cx="${g(l.c[0] + dx * l.R)}" cy="${g(l.c[1] + dy * l.R)}" rx="${g(l.R * k * 1.12)}" ry="${g(l.R * k)}"/>`).join('');
  C.raw(`<g opacity="${op}"${fade ? ` mask="url(#${id}m)"` : ''}><g fill="${lite}" opacity="0.35" filter="url(#soft)">${ci(1.25)}</g><g filter="url(#${id})"><g fill="${edge}" stroke="${edge}" stroke-width="7">${ci(1)}</g><g fill="${body}">${ci(1)}</g><g fill="${shade}" opacity="0.3">${L.map(l => `<ellipse cx="${g(l.c[0] + l.R * 0.12)}" cy="${g(l.c[1] + l.R * 0.36)}" rx="${g(l.R * 0.86)}" ry="${g(l.R * 0.6)}" filter="url(#soft)"/>`).join('')}</g>`);
  C.raw(L.map(l => { const a0 = -2.7 + r() * 0.9, a1 = a0 + 1.2 + r() * 1.3, R = l.R * 0.94, p = a => [l.c[0] + Math.cos(a) * R * 1.12, l.c[1] + Math.sin(a) * R]; const u = p(a0), v = p(a1); return `<path d="M${u.map(g)}A${g(R * 1.12)},${g(R)} 0 0 1 ${v.map(g)}" stroke="${r() < 0.62 ? lite : edge}" stroke-width="${g(1.6 + r() * 2.6)}" fill="none" stroke-linecap="round" opacity="${g(0.3 + r() * 0.4)}"/>`; }).join('')); C.raw('</g></g>'); }
Object.assign(module.exports, { gasRoll });
function siftFan(C, pts, w0, w1, { seed = 4, n = 900, cols = ['#c4c2ba', '#8c8a84', '#56544f', '#e8e6dc'], puff = '#a8a69e', op = 0.5, cinders = 0, big = 1, clump = 0.5 } = {}) { const A = PVr(), r = A.rng11(seed), q = A.curve(pts, 60), N = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, G = () => (r() + r() + r() - 1.5) / 1.5, W = t => w0 + (w1 - w0) * Math.pow(t, 0.9), at = (t, o) => { const i = Math.max(0, Math.min(60, Math.round(t * 60))), e = N(i), z = W(t) * o; return [q[i][0] + e[0] * z, q[i][1] + e[1] * z]; };
  const id = 'sf' + C.id_(); C.def(`<filter id="${id}" x="-20%" y="-30%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="3.4"/></filter>`); let s = ''; for (let i = 0; i < 26; i++) { const t = Math.pow((i + r()) / 26, 0.85), c = at(t, G() * 0.7), R = W(t) * (0.26 + r() * 0.36); s += `<ellipse cx="${g(c[0])}" cy="${g(c[1])}" rx="${g(R * 1.3)}" ry="${g(R)}" opacity="${g(0.75 - t * 0.35)}"/>`; } C.raw(`<g fill="${puff}" opacity="${op}" filter="url(#${id})">${s}</g>`);
  const cl = Array.from({ length: 22 }, () => [0.08 + r() * 0.9, G() * 0.8]); let L = {}; for (let i = 0; i < n; i++) { let t = Math.pow(r(), 0.8), o = G() * 1.05; if (r() < clump) { const k = cl[Math.floor(r() * 22)]; t = Math.max(0, Math.min(1, k[0] + G() * 0.08)); o = k[1] + G() * 0.22; } const p = at(t, o), z = (0.6 + Math.pow(r(), 4) * 4.6) * big, c = cols[Math.floor(r() * cols.length)]; (L[c] = L[c] || []).push(z > 2.4 ? `M${g(p[0] - z)},${g(p[1])}l${g(z * 0.6)},${g(-z * 0.9)}l${g(z)},${g(z * 0.2)}l${g(z * 0.4)},${g(z * 0.9)}l${g(-z * 1.1)},${g(z * 0.5)}Z` : `M${g(p[0] - z)},${g(p[1])}a${g(z)},${g(z)} 0 1 0 ${g(2 * z)},0a${g(z)},${g(z)} 0 1 0 ${g(-2 * z)},0`); }
  for (const [c, d] of Object.entries(L)) C.raw(`<path d="${d.join('')}" fill="${c}" opacity="0.9"/>`);
  for (let i = 0; i < cinders; i++) { const t = r(), p = at(t, G()), a = q[Math.max(0, Math.round(t * 60) - 2)], b = q[Math.min(60, Math.round(t * 60) + 2)]; A.fleck(C, p, 1.8 + r() * 3.4, [b[0] - a[0], b[1] - a[1]], 3 + r() * 4); } }
Object.assign(module.exports, { siftFan });
function blister(C, p, R, { a = 0, col = '#39401f', lite = '#8e9858', dark = '#10120a', split = 0, gloss = 0.4 } = {}) { const id = 'bi' + C.id_(); C.def(`<radialGradient id="${id}" cx="0.36" cy="0.28" r="0.85"><stop offset="0" stop-color="${lite}"/><stop offset="0.35" stop-color="${col}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`); C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${a})"><ellipse cx="0" cy="${g(R * 0.24)}" rx="${g(R * 1.3)}" ry="${g(R * 0.9)}" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="${smooth([[-R * 1.05, R * 0.3], [-R * 0.8, -R * 0.4], [-R * 0.1, -R * 0.82], [R * 0.7, -R * 0.5], [R * 1.05, R * 0.24], [R * 0.4, R * 0.56], [-R * 0.5, R * 0.6]], true, 0.95)}" fill="url(#${id})" stroke="${dark}" stroke-width="${g(1.4 + R * 0.05)}"/><path d="M${g(-R * 0.55)},${g(-R * 0.2)}q${g(R * 0.2)},${g(-R * 0.34)} ${g(R * 0.5)},${g(-R * 0.36)}" stroke="#fbffe0" stroke-width="${g(1 + R * 0.06)}" fill="none" stroke-linecap="round" opacity="${gloss}"/>${split ? `<path d="M${g(-R * 0.3)},${g(R * 0.02)}l${g(R * 0.2)},${g(-R * 0.14)}l${g(R * 0.14)},${g(R * 0.16)}l${g(R * 0.26)},${g(-R * 0.1)}" stroke="${dark}" stroke-width="${g(R * 0.16)}" fill="none"/>` : ''}</g>`); }
Object.assign(module.exports, { blister });
function hearth(C, x, w, fy, { h = 300, seed = 5, lit = '#ffc080', glow = 1 } = {}) { const A = PVr(), r = A.rng11(seed), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z', hw = w / 2, id = 'ht' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0706"/><stop offset="0.7" stop-color="#1c100a"/><stop offset="1" stop-color="#4a2412"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a7458"/><stop offset="1" stop-color="#4a3c2e"/></linearGradient>`);
  C.raw(`<path d="${D([[x - hw - 54, fy + 8], [x - hw - 54, fy - h], [x - hw - 20, fy - h - 40], [x - hw + 30, -10], [x + hw - 30, -10], [x + hw + 20, fy - h - 40], [x + hw + 54, fy - h], [x + hw + 54, fy + 8]])}" fill="url(#${id}s)" stroke="${INK}" stroke-width="5"/>`); for (const sx of [-1, 1]) for (let y = fy; y > fy - h; y -= 46) C.raw(`<path d="M${x + sx * hw},${y}h${sx * 54}M${x + sx * (hw + (Math.round((fy - y) / 46) % 2 ? 22 : 32))},${y}v-46" stroke="#17110b" stroke-width="3.4" opacity="0.7"/>`);
  const op = [[x - hw, fy + 4], [x - hw, fy - h * 0.66]]; for (let i = 1; i < 12; i++) { const t = Math.PI * (1 - i / 12); op.push([x + Math.cos(t) * hw, fy - h * 0.66 - Math.sin(t) * h * 0.26]); } op.push([x + hw, fy - h * 0.66], [x + hw, fy + 4]); const out = op.map(p => [x + (p[0] - x) * (1 + 26 / hw), p[1] - (p[1] < fy - h * 0.6 ? 28 : 0)]); C.raw(`<path d="${D(out)}" fill="#6a5844" stroke="${INK}" stroke-width="4"/>`); for (let i = 1; i < 13; i += 1) C.raw(`<path d="M${op[i].map(g)}L${out[i].map(g)}" stroke="#17110b" stroke-width="3.4"/>`); C.raw(`<path d="${D(op)}" fill="url(#${id})" stroke="${INK}" stroke-width="5"/>`);
  A.fbar(C, [[x - hw - 84, fy - h - 16], [x + hw + 84, fy - h - 16]], 34, { pal: { base: '#5a4028', dark: '#170e07', lite: '#8a6844', edge: lit }, t: 9, grain: 9, seed });
  // crane and a black pot, soot, a heap of ash with a dying heart
  C.raw(`<path d="M${x + hw - 16},${fy - h * 0.7}H${x - hw * 0.1}V${fy - h * 0.5}" stroke="#050403" stroke-width="13" fill="none"/><path d="M${x + hw - 16},${fy - h * 0.7}H${x - hw * 0.1}V${fy - h * 0.5}" stroke="#4a4038" stroke-width="6" fill="none"/>`); lathe(C, [x - hw * 0.1, fy - h * 0.2], [[0, 20], [14, 42], [44, 50], [68, 40], [76, 46]], { col: '#3a3430', dark: '#0a0807', lite: '#a88a6a', top: 'open', n: 40, w: 3.4, bounce: '#ff8a30' }); A.halo(C, [x, fy - 16], hw * 0.9, 0.5 * glow, '#ff8a30');
  const am = smooth([[x - hw + 8, fy + 2], [x - hw * 0.6, fy - 24], [x - hw * 0.2, fy - 44], [x + hw * 0.3, fy - 40], [x + hw * 0.7, fy - 20], [x + hw - 8, fy + 2]], true, 0.8), ai = id + 'a'; C.def(`<clipPath id="${ai}"><path d="${am}"/></clipPath>`); C.raw(`<path d="${am}" fill="#6a6862" stroke="${INK}" stroke-width="3"/><g clip-path="url(#${ai})">`); for (let i = 0; i < 200; i++) C.raw(`<circle cx="${g(x - hw + r() * w)}" cy="${g(fy - r() * 46)}" r="${g(0.8 + r() * 3)}" fill="${['#b8b6ae', '#3a3834', '#8a8880'][Math.floor(r() * 3)]}" opacity="0.7"/>`); for (let i = 0; i < 12; i++) A.halo(C, [x - hw * 0.4 + r() * hw * 0.9, fy - 8 - r() * 24], 9 + r() * 10, 0.9 * glow, '#ff7a20'); C.raw('</g>'); }
Object.assign(module.exports, { hearth });
function sludge(C, lobes, { seed = 3, col = '#6a5f4c', dark = '#241d14', lite = '#b8a888', streaks = ['#5a6e78', '#7a4a3c', '#6e7440', '#8a7440'] } = {}) { const r = PVr().rng11(seed); lobes.forEach(([x, y, a, b, t = 0], k) => { const n = 16, id = 'sd' + C.id_(), q = Array.from({ length: n }, (_, i) => { const v = i / n * 6.2832, z = 1 + 0.09 * Math.sin(v * 3 + k * 2) + (r() - 0.5) * 0.12; return [Math.cos(v) * a * z, Math.sin(v) * b * z * (Math.sin(v) > 0 ? 1.14 : 0.86)]; }), d = smooth(q, true, 0.9); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="${mixC(col, lite, 0.45)}"/><stop offset="0.4" stop-color="${col}"/><stop offset="1" stop-color="${mixC(col, dark, 0.75)}"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`);
    C.raw(`<g transform="translate(${g(x)},${g(y)}) rotate(${t})"><path d="${d}" fill="#000" opacity="0.4" transform="translate(0,${g(b * 0.18)})" filter="url(#soft)"/><path d="${d}" fill="url(#${id})" stroke="${dark}" stroke-width="3.6"/><g clip-path="url(#${id}c)">`); for (let j = 0; j < 4; j++) { const yy = -b * 0.5 + j * b * 0.36 + r() * 8, st = j === 1 || r() < 0.2; C.raw(`<path d="M${g(-a)},${g(yy + b * 0.2)}Q${g(-a * 0.2)},${g(yy + b * (0.5 + r() * 0.2))} ${g(a)},${g(yy)}" stroke="${st ? streaks[(k + j) % streaks.length] : r() < 0.5 ? dark : lite}" stroke-width="${g(st ? 7 + r() * 7 : 2.4)}" fill="none" opacity="${st ? 0.6 : 0.4}" stroke-linecap="round"/>`); } C.raw(`</g><path d="M${g(-a * 0.62)},${g(-b * 0.5)}Q${g(-a * 0.1)},${g(-b * 0.86)} ${g(a * 0.5)},${g(-b * 0.6)}" stroke="#efe4c8" stroke-width="${g(3 + b * 0.05)}" fill="none" stroke-linecap="round" opacity="0.6"/></g>`); }); }
Object.assign(module.exports, { sludge });
function cave(C, { L = [420, 420], seed = 6, lit = '#e09a58', fy = 500 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'cv' + C.id_(), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z'; C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="760"><stop offset="0" stop-color="#9a6a44"/><stop offset="0.35" stop-color="#4e3a2e"/><stop offset="0.75" stop-color="#201a18"/><stop offset="1" stop-color="#0c0a0b"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`);
  for (let i = 0; i < 130; i++) { const p = [r() * 1140, r() * fy], R = 20 + r() * 60, n = Math.max(0, 1 - Math.hypot(p[0] - L[0], p[1] - L[1]) / 700), q = Array.from({ length: 6 }, (_, j) => { const b = j / 6 * 6.28 + r() * 0.7; return [p[0] + Math.cos(b) * R * (0.7 + r() * 0.5), p[1] + Math.sin(b) * R * (0.5 + r() * 0.4)]; }), up = r() < 0.5; C.raw(`<path d="${D(q)}" fill="${up ? '#080606' : lit}" opacity="${g(up ? 0.24 : 0.05 + 0.13 * n)}"/><path d="M${q[1].map(g)}L${q[2].map(g)}L${q[3].map(g)}" stroke="#070505" stroke-width="3" fill="none" opacity="0.5"/>`); }
  for (const [x, w, h] of [[40, 90, 190], [140, 60, 110], [250, 46, 70], [560, 70, 96], [650, 44, 150], [960, 80, 130], [1060, 100, 220], [860, 40, 66]]) { const q = [[x - w / 2, -12], [x - w * 0.3, h * 0.4], [x - w * 0.1, h * 0.8], [x, h], [x + w * 0.12, h * 0.76], [x + w * 0.3, h * 0.36], [x + w / 2, -12]], s = L[0] > x ? 1 : -1; C.raw(`<path d="${smooth(q, true, 0.5)}" fill="#2c221e" stroke="${INK}" stroke-width="4"/><path d="M${g(x + s * w * 0.36)},${g(h * 0.1)}Q${g(x + s * w * 0.2)},${g(h * 0.5)} ${g(x + s * 3)},${g(h * 0.94)}" stroke="${lit}" stroke-width="4" fill="none" opacity="0.5"/>`); }
  const f2 = id + 'f'; C.def(`<radialGradient id="${f2}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="640" gradientTransform="translate(${L[0]},${fy + 60}) scale(1,0.3)"><stop offset="0" stop-color="#a06a3c"/><stop offset="0.5" stop-color="#4a3424"/><stop offset="1" stop-color="#120e0c"/></radialGradient>`); C.raw(`<path d="${smooth([[-20, fy + 6], [200, fy - 8], [460, fy + 4], [760, fy - 10], [1140, fy + 8], [1140, 660], [-20, 660]], true, 0.3)}" fill="url(#${f2})"/><rect x="-10" y="${fy - 18}" width="1140" height="36" fill="#050404" opacity="0.6" filter="url(#soft)"/>`); for (let i = 0; i < 46; i++) { const x = r() * 1120, y = fy + 14 + r() * 100, z = 4 + r() * 14; C.raw(`<ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(z)}" ry="${g(z * 0.45)}" fill="#4a382a" stroke="#0a0706" stroke-width="2.4" opacity="0.85"/>`); } }
Object.assign(module.exports, { cave });
function bracketFungus(C, p, a, w, { col = '#8a6a48', lite = '#e0c090', dark = '#2a1a10', under = '#d8c8a0' } = {}) { const id = 'bk' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="${dark}"/><stop offset="0.5" stop-color="${col}"/><stop offset="1" stop-color="${lite}"/></linearGradient>`); C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${a})${Math.cos(a / 57.3) < 0 ? ' scale(1,-1)' : ''}"><path d="M${g(-w * 0.12)},${g(-w * 0.34)}Q${g(w * 0.6)},${g(-w * 0.62)} ${g(w)},${g(-w * 0.1)}Q${g(w * 0.96)},${g(w * 0.14)} ${g(w * 0.72)},${g(w * 0.12)}Q${g(w * 0.3)},${g(w * 0.12)} ${g(-w * 0.12)},${g(w * 0.26)}Z" fill="${under}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${g(-w * 0.12)},${g(-w * 0.34)}Q${g(w * 0.6)},${g(-w * 0.62)} ${g(w)},${g(-w * 0.1)}Q${g(w * 0.98)},${g(w * 0.04)} ${g(w * 0.8)},${g(w * 0.02)}Q${g(w * 0.36)},${g(-w * 0.06)} ${g(-w * 0.12)},${g(w * 0.08)}Z" fill="url(#${id})" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>${[0.36, 0.56, 0.76].map((k, i) => `<path d="M${g(w * k * 0.7)},${g(-w * 0.44 + k * w * 0.06)}Q${g(w * k * 1.06)},${g(-w * 0.2)} ${g(w * k * 0.86)},${g(-w * 0.02)}" stroke="${i % 2 ? lite : dark}" stroke-width="${g(w * 0.05)}" fill="none" opacity="0.6"/>`).join('')}</g>`); }
Object.assign(module.exports, { bracketFungus });
function capFungus(C, p, a, h, w, { col = '#7a5a3a', lite = '#d8b888', dark = '#24160c', stem = '#c8b898', torn = 0, bell = 0.62, warts = 0, seed = 3 } = {}) { const r = PVr().rng11(seed), id = 'cf' + C.id_(), b = (r() - 0.5) * h * 0.4, T = [b, -h]; C.def(`<radialGradient id="${id}" cx="0.35" cy="0.25" r="0.9"><stop offset="0" stop-color="${lite}"/><stop offset="0.45" stop-color="${col}"/><stop offset="1" stop-color="${dark}"/></radialGradient><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${stem}"/><stop offset="1" stop-color="${mixC(stem, dark, 0.7)}"/></linearGradient>`); const sw = Math.max(5, w * 0.17), H = w * bell;
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${a})"><path d="M${g(-sw * 0.8)},4Q${g(-sw * 0.4)},${g(-h * 0.5)} ${g(T[0] - sw * 0.45)},${g(T[1])}L${g(T[0] + sw * 0.45)},${g(T[1])}Q${g(sw * 0.6)},${g(-h * 0.5)} ${g(sw * 0.9)},4Z" fill="url(#${id}s)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><g transform="translate(${g(T[0])},${g(T[1])}) rotate(${g(b * 0.7)})"><ellipse cx="0" cy="${g(w * 0.03)}" rx="${g(w * 0.5)}" ry="${g(w * 0.13)}" fill="${mixC(stem, dark, 0.45)}" stroke="${INK}" stroke-width="2.6"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${g((i - 4) * w * 0.03)},${g(w * 0.02)}L${g((i - 4) * w * 0.115)},${g(w * 0.12 - Math.abs(i - 4) * w * 0.018)}" stroke="${dark}" stroke-width="1.6" opacity="0.75"/>`).join('')}`);
  const n = 12, rim = Array.from({ length: n + 1 }, (_, i) => { const x = -0.5 + i / n; return [x * w, w * 0.05 + (torn ? (r() - 0.5) * w * 0.1 * torn : 0) + Math.sqrt(Math.max(0, 0.25 - x * x)) * w * 0.1]; }), top = [[w * 0.47, -H * 0.4], [w * 0.28, -H * 0.86], [0, -H], [-w * 0.28, -H * 0.88], [-w * 0.47, -H * 0.42]]; let d = 'M' + rim.map(q => q.map(g).join(',')).join('L') + `C${g(w * 0.52)},${g(-H * 0.6)} ${g(w * 0.24)},${g(-H)} 0,${g(-H)}C${g(-w * 0.24)},${g(-H)} ${g(-w * 0.52)},${g(-H * 0.6)} ${rim[0].map(g)}Z`; C.raw(`<path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${g(-w * 0.3)},${g(-H * 0.62)}Q${g(-w * 0.16)},${g(-H * 0.88)} ${g(w * 0.06)},${g(-H * 0.86)}" stroke="${lite}" stroke-width="${g(1.4 + w * 0.02)}" fill="none" stroke-linecap="round" opacity="0.45"/>`); { const ci = id + 'c'; C.def(`<clipPath id="${ci}"><path d="${d}"/></clipPath>`); let z = ''; for (let i = 0; i < 9; i++) z += `<ellipse cx="${g((r() - 0.5) * w)}" cy="${g(-H * r() * 0.9)}" rx="${g(w * (0.03 + r() * 0.09))}" ry="${g(w * (0.02 + r() * 0.06))}" fill="${r() < 0.7 ? dark : lite}" opacity="${g(0.25 + r() * 0.3)}"/>`; for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * w * 0.94; z += `<path d="M${g(x)},${g(w * 0.08)}Q${g(x * 0.9)},${g(-H * 0.3)} ${g(x * 0.6)},${g(-H * (0.4 + r() * 0.3))}" stroke="${dark}" stroke-width="1.6" fill="none" opacity="0.4"/>`; } C.raw(`<g clip-path="url(#${ci})">${z}</g>`); }
  for (let i = 0; i < warts; i++) C.raw(`<ellipse cx="${g((r() - 0.5) * w * 0.7)}" cy="${g(-H * (0.2 + r() * 0.5))}" rx="${g(w * 0.05)}" ry="${g(w * 0.035)}" fill="${lite}" opacity="0.7"/>`); if (torn) C.raw(`<path d="M${g(w * 0.2)},${g(w * 0.08)}L${g(w * 0.13)},${g(-H * 0.34)}L${g(w * 0.27)},${g(w * 0.06)}Z" fill="${dark}"/>`); C.raw('</g></g>'); }
Object.assign(module.exports, { capFungus });
function clothSplit(C, p, a, L, w = 12, { cloth = '#1d1714', rim = '#7a6c54' } = {}) { const r = PVr().rng11(Math.round(p[0] + p[1])); C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})"><path d="M${g(-L / 2)},0Q${g(-L * 0.1)},${g(-w)} ${g(L / 2)},${g(-w * 0.1)}Q${g(L * 0.1)},${g(w * 0.9)} ${g(-L / 2)},0Z" fill="#040202"/>`); for (const [x, s] of [[-0.27, -1], [0.16, -1], [-0.06, 1], [0.3, 1]]) { const b = L * (0.19 + r() * 0.08), h = w * (1.3 + r() * 0.9) * s, k = (r() - 0.5) * b; C.raw(`<path d="M${g(L * x - b)},${g(w * 0.35 * s)}C${g(L * x - b * 0.7)},${g(h * 0.7)} ${g(L * x - b * 0.4 + k)},${g(h)} ${g(L * x + k)},${g(h * 1.04)}C${g(L * x + b * 0.5 + k)},${g(h * 0.96)} ${g(L * x + b * 0.7)},${g(h * 0.6)} ${g(L * x + b)},${g(w * 0.35 * s)}Z" fill="${cloth}"/><path d="M${g(L * x - b * 0.7)},${g(h * 0.62)}Q${g(L * x - b * 0.3 + k)},${g(h * 1.05)} ${g(L * x + b * 0.4 + k)},${g(h * 0.95)}" stroke="${rim}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.75"/>`); } C.raw('</g>'); }
Object.assign(module.exports, { clothSplit });
function quarry(C, { seed = 4, lit = '#fff4d8', rock = [178, 166, 140] } = {}) { const A = PVr(), r = A.rng11(seed), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z', rgb = v => `rgb(${rock.map(z => Math.min(255, Math.round(z * v)))})`; A.nightSky(C, { moon: null, stars: 0, hor: 330, top: '#66747a', low: '#d8ccaa', glow: '#fff4d4', clouds: 10, seed, tone: ['#a09c86'] });
  const face = (x0, x1, y0, y1, v, s) => { const e = [[x0, y1], [x0, y0]]; for (let x = x0 + 40; x < x1; x += 50 + r() * 70) e.push([x, y0 + (r() - 0.5) * 16]); e.push([x1, y0], [x1, y1]); const id = 'qy' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(v)}"/><stop offset="1" stop-color="${rgb(v * 0.55)}"/></linearGradient>`); C.raw(`<path d="${D(e)}" fill="url(#${id})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${e.slice(1, -1).map(p => g(p[0]) + ',' + g(p[1] + 4)).join('L')}" stroke="${lit}" stroke-width="4" fill="none" opacity="0.6"/>`); for (let x = x0 + 14 + r() * 20; x < x1; x += 18 + r() * 32) { const a = y0 + 12 + r() * (y1 - y0) * 0.3; C.raw(`<path d="M${g(x)},${g(a)}l${g((r() - 0.5) * 5)},${g((y1 - y0) * (0.25 + r() * 0.5))}" stroke="${r() < 0.7 ? '#2c261c' : lit}" stroke-width="${g(1.6 + r() * 2.4)}" opacity="0.42" stroke-linecap="round"/>`); } for (let i = 0; i < (x1 - x0) / 70; i++) { let p = [x0 + r() * (x1 - x0), y0 + 10], d = `M${p.map(g)}`; for (let j = 0; j < 5; j++) d += `l${g((r() - 0.5) * 40)},${g((y1 - y0) * 0.2 * r() + 6)}`; C.raw(`<path d="${d}" stroke="#1c1812" stroke-width="3" fill="none" opacity="0.6"/>`); } };
  // one worked face, cut back in benches: runs the whole way across behind the kiln, dropping away to the right into the haze
  { const top = [[-30, 196], [60, 188], [130, 200], [214, 192], [262, 206], [270, 238], [360, 232], [430, 244], [506, 238], [520, 270], [620, 268], [700, 282], [712, 306], [820, 304], [930, 322], [1040, 330], [1150, 344]], id = 'qz' + C.id_(), bd = D([...top, [1150, 460], [-30, 460]]); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${rgb(0.86)}"/><stop offset="0.45" stop-color="${rgb(0.9)}"/><stop offset="1" stop-color="#d8ccaa"/></linearGradient><linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="0"><stop offset="0.35" stop-color="#fff"/><stop offset="0.95" stop-color="#fff" stop-opacity="0.04"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-40" y="100" width="1200" height="400"><rect x="-40" y="100" width="1200" height="400" fill="url(#${id}h)"/></mask><clipPath id="${id}c"><path d="${bd}"/></clipPath>`); C.raw(`<path d="${bd}" fill="url(#${id})"/><g mask="url(#${id}m)"><path d="M${top.map(p => p.map(g).join(',')).join('L')}" stroke="${INK}" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M${top.map(p => g(p[0]) + ',' + g(p[1] + 4)).join('L')}" stroke="${lit}" stroke-width="4" fill="none" opacity="0.7"/><g clip-path="url(#${id}c)">`);
    for (const [y0, sl] of [[262, 0.06], [312, 0.05], [366, 0.035]]) { const e = []; for (let x = -30; x < 1160; x += 36 + r() * 40) e.push([x, y0 + x * sl + (r() - 0.5) * 12]); C.raw(`<path d="M${e.map(p => p.map(g).join(',')).join('L')}L${e.slice().reverse().map(p => g(p[0]) + ',' + g(p[1] + 15 + r() * 8)).join('L')}Z" fill="#2c261c" opacity="0.42"/><path d="M${e.map(p => p.map(g).join(',')).join('L')}" stroke="${lit}" stroke-width="3" fill="none" opacity="0.6"/>`); for (let i = 0; i < 46; i++) { const x = -20 + r() * 1160; C.raw(`<path d="M${g(x)},${g(y0 + x * sl + 14)}l${g((r() - 0.5) * 7)},${g(14 + r() * 26)}" stroke="${r() < 0.7 ? '#2c261c' : lit}" stroke-width="${g(1.6 + r() * 2.6)}" opacity="0.45" stroke-linecap="round"/>`); } } for (let i = 0; i < 26; i++) { const x = r() * 1000, y = 210 + x * 0.08 + r() * 180, z = 20 + r() * 40; C.raw(`<path d="${D([[x, y], [x + z, y - 4], [x + z * 1.1, y + z * 0.6], [x + z * 0.1, y + z * 0.7]])}" fill="${r() < 0.5 ? '#1c1810' : lit}" opacity="0.12"/>`); } C.raw('</g></g>'); }
  // the kiln: a squat stone tower, its draw-hole glowing, white smoke
  A.steamJet(C, [[152, 176], [130, 110], [180, 50], [150, -20]], 26, 60, { op: 0.6, seed: 3, col: '#e8e4d8', cool: '#a8a498', hot: '#fff8e8' }); const k = lathe(C, [152, 436], [[0, 104], [130, 88], [246, 70], [256, 78], [264, 74]], { e: 0.18, col: '#8a7c66', dark: '#1e1a14', lite: '#f0e4c4', lx: 1, top: 'open', inside: '#140d08', w: 4 }); let d = ''; for (let q = 0; q < 9; q++) { const h = q * 28; d += 'M' + k.ring(h + 0.1, -1, 1, 18).map(e => e.map(g).join(',')).join('L'); for (let i = 0; i < 5; i++) { const u = -0.86 + (i + (q % 2) * 0.5) * 0.4; if (Math.abs(u) < 0.96) d += `M${k.at(h, u).map(g)}L${k.at(h + 28, u).map(g)}`; } } C.raw(`<path d="${d}" stroke="#1a1610" stroke-width="3" fill="none" opacity="0.6"/>`); const m = 'M118,446V400Q152,356 186,400V450Z'; C.raw(`<path d="${m}" fill="#ffb450" stroke="${INK}" stroke-width="7"/><path d="M130,446V408Q152,380 174,408V448Z" fill="#fff0b0"/>`); A.halo(C, [152, 420], 90, 0.8, '#ff9a3a');
  const f2 = 'qf' + C.id_(); C.def(`<linearGradient id="${f2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(0.86)}"/><stop offset="1" stop-color="${rgb(0.38)}"/></linearGradient>`); C.raw(`<path d="${smooth([[-20, 440], [240, 446], [520, 432], [1140, 440], [1140, 660], [-20, 660]], true, 0.3)}" fill="url(#${f2})"/>`); for (let i = 0; i < 90; i++) { const x = r() * 1120, t = r(), y = 450 + t * 160, z = (2 + r() * 12) * (0.4 + t); C.raw(`<path d="${smooth([[x - z, y], [x - z * 0.4, y - z * 0.7], [x + z * 0.6, y - z * 0.6], [x + z, y], [x + z * 0.2, y + z * 0.3]], true, 0.4)}" fill="${rgb(0.7 + r() * 0.3)}" stroke="#2c261c" stroke-width="2"/>`); }
  return { face }; }
Object.assign(module.exports, { quarry });
function sackDown(C, cN, cF, H, { seed = 4, col = '#a4865a', dark = '#3a2a16', lit = '#ecd4a0', lean = 0 } = {}) { const r = PVr().rng11(seed), id = 'sq' + C.id_(), W = cN[0] - cF[0], mx = (cN[0] + cF[0]) / 2, y0 = (cN[1] + cF[1]) / 2, sx = Math.abs(W) / 2, X = (x, y) => [mx + x * sx + lean * y, y0 + y * H], o = [X(-1.02, -0.02), X(-0.6, 0.1), X(0, 0.13), X(0.6, 0.09), X(1.02, -0.02), X(1.3, 0.22), X(1.44, 0.5), X(1.2, 0.76), X(0.74, 0.9), X(0.86, 1), X(0.3, 1.05), X(-0.3, 1.03), X(-0.84, 1.0), X(-0.72, 0.9), X(-1.2, 0.74), X(-1.44, 0.48), X(-1.28, 0.2)], d = smooth(o, true, 0.75);
  C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stop-color="${mixC(col, lit, 0.5)}"/><stop offset="0.45" stop-color="${col}"/><stop offset="1" stop-color="${dark}"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`); C.raw(`<path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><g clip-path="url(#${id}c)">`); let a = '', b = ''; for (let i = -3; i < 60; i++) { const y = y0 + i * 6; a += `M${g(mx - sx * 1.6)},${g(y)}q${g(sx * 1.6)},${g(12)} ${g(sx * 3.2)},0`; b += `M${g(mx - sx * 1.6 + i * 6)},${g(y0 - 10)}q${g((mx - sx * 1.6 + i * 6 - mx) * 0.3)},${g(H * 0.5)} 0,${g(H * 1.2)}`; } C.raw(`<path d="${a}" stroke="${dark}" stroke-width="1.4" fill="none" opacity="0.45"/><path d="${b}" stroke="${dark}" stroke-width="1.4" fill="none" opacity="0.4"/>`);
  for (const [q, w] of [[[X(-1, 0), X(-0.7, 0.24), X(-0.66, 0.52)], 9], [[X(1, 0), X(0.72, 0.22), X(0.5, 0.5)], 10], [[X(-0.9, 0.02), X(-0.3, 0.22), X(0.2, 0.24)], 7], [[X(0.92, 0.02), X(0.5, 0.2), X(0.1, 0.3)], 7], [[X(-0.7, 0.9), X(-0.5, 0.7), X(-0.6, 0.5)], 8], [[X(0.72, 0.9), X(0.56, 0.72), X(0.7, 0.54)], 8], [[X(0.1, 0.92), X(0.06, 0.74), X(0.16, 0.6)], 6]]) C.raw(`<path d="${smooth(q, false)}" stroke="${dark}" stroke-width="${w * 1.6}" fill="none" opacity="0.45" filter="url(#soft)"/><path d="${smooth(q, false)}" stroke="${dark}" stroke-width="${w * 0.4}" fill="none" opacity="0.85" stroke-linecap="round"/>`); C.raw('</g>');
  const m = [X(-0.8, 0.985), X(-0.3, 1.03), X(0.3, 1.05), X(0.82, 0.99), X(0.4, 1.1), X(-0.3, 1.09)]; C.raw(`<path d="${smooth(m, true, 0.8)}" fill="#e8e4d8" stroke="${INK}" stroke-width="3"/>`); for (let i = 0; i < 12; i++) { const q = X(-0.8 + i * 0.145, 1.0 + (r() - 0.3) * 0.03); C.raw(`<path d="M${q.map(g)}l${g((r() - 0.5) * 8)},${g(8 + r() * 10)}" stroke="${col}" stroke-width="2"/>`); } return X(0, 1.06); }
Object.assign(module.exports, { sackDown });
function sludgeMass(C, pts, folds, { seed = 3, col = '#665a46', dark = '#211a11', lite = '#c4b290', streaks = ['#62767e', '#84503e', '#747a44'], tongues = [], t = 0.85 } = {}) { const r = PVr().rng11(seed), d = smooth(pts, true, t), id = 'sm' + C.id_(), ys = pts.map(p => p[1]), xs = pts.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  C.def(`<linearGradient id="${id}" x1="0.75" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${mixC(col, lite, 0.4)}"/><stop offset="0.4" stop-color="${col}"/><stop offset="1" stop-color="${mixC(col, dark, 0.7)}"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`); if (tongues.length) meltRopes(C, tongues, { col: mixC(col, dark, 0.35), rim: dark, lite, seed, join: d, lw: 2 }); C.raw(`<path d="${d}" fill="url(#${id})" stroke="${dark}" stroke-width="4"/><g clip-path="url(#${id}c)">`);
  folds.forEach((q, k) => { const dd = smooth(q, false, 0.9); C.raw(`<path d="${dd}" stroke="${dark}" stroke-width="26" fill="none" opacity="0.42" filter="url(#soft)" transform="translate(0,12)"/><path d="${dd}" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/><path d="${dd}" stroke="${lite}" stroke-width="${g(3 + r() * 3)}" fill="none" stroke-linecap="round" opacity="0.5" transform="translate(${g(r() * 6)},-9)"/>`); if (k % 2 === 0) { const c = streaks[(k / 2) % streaks.length], m = q.map(p => [p[0] + (r() - 0.5) * 14, p[1] - 20 - r() * 14]); C.raw(`<path d="${smooth(m, false, 0.9)}" stroke="${c}" stroke-width="${g(8 + r() * 6)}" fill="none" stroke-linecap="round" opacity="0.62"/><path d="${smooth(m, false, 0.9)}" stroke="${mixC(c, '#ffffff', 0.35)}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5" transform="translate(3,-4)"/>`); } });
  for (let i = 0; i < 26; i++) { const p = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)], z = 2 + r() * 5; C.raw(`<ellipse cx="${g(p[0])}" cy="${g(p[1])}" rx="${g(z * 1.4)}" ry="${g(z)}" fill="${r() < 0.5 ? dark : lite}" opacity="0.4"/>`); } C.raw('</g>'); }
Object.assign(module.exports, { sludgeMass });
function limeOn(C, list, { seed = 4 } = {}) { const r = PVr().rng11(seed), id = 'lm' + C.id_(), G = () => (r() + r() + r() - 1.5) / 1.5; C.def(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>`); let a = '', b = '', c = '', d = ''; for (const [x, y, R, t = 0] of list) { const e = (dx, dy, u, v) => `<ellipse cx="${g(x + dx)}" cy="${g(y + dy)}" rx="${g(R * u)}" ry="${g(R * v)}" transform="rotate(${t} ${g(x)} ${g(y)})"/>`; a += e(0, R * 0.22, 1.5, 0.8); b += e(0, R * 0.12, 1.1, 0.46); c += e(0, -R * 0.04, 1, 0.34) + e(-R * 0.3, -R * 0.12, 0.6, 0.3); const ct = Math.cos(t / 57.3), st = Math.sin(t / 57.3); for (let i = 0; i < R * 4; i++) { const u = G() * R * 1.7, v = Math.abs(G()) * R * 0.9 - R * 0.2, z = 0.7 + Math.pow(r(), 3) * 2.8; d += `<circle cx="${g(x + u * ct - v * st)}" cy="${g(y + u * st + v * ct)}" r="${g(z)}" fill="${v > R * 0.35 && r() < 0.4 ? '#ff9a3a' : r() < 0.75 ? '#fbf8ee' : '#b0a896'}"/>`; } } C.raw(`<g fill="#ff6a18" opacity="0.75" filter="url(#soft)">${a}</g><g fill="#ff9430" filter="url(#${id})">${b}</g><g fill="#f0ece0" filter="url(#${id})">${c}</g>${d}`); }
Object.assign(module.exports, { limeOn });
function orchard(C, { seed = 6, sky = ['#6a6a58', '#e0c890'], gy = 420, lit = '#ffe8b0', trees = [[120, 440, 1.1], [960, 446, 1.2], [560, 424, 0.6], [760, 420, 0.5], [340, 420, 0.52]] } = {}) { const A = PVr(), r = A.rng11(seed); A.nightSky(C, { moon: null, stars: 0, hor: gy, top: sky[0], low: sky[1], glow: '#fff0c4', clouds: 8, seed, tone: ['#a08c64'], roofs: [[[-10, gy], [-10, gy - 60], [200, gy - 84], [480, gy - 50], [760, gy - 80], [1130, gy - 56], [1130, gy]]] }); A.turf(C, { gy: gy - 8, L: [560, 400], lit: '#c8b868', mid: '#4e5030', seed });
  for (const [x, y, k] of trees.slice().sort((a, b) => a[2] - b[2])) { const far = k < 0.8, bark = far ? '#4a4434' : '#4a3a2a', leaf = far ? ['#5a5e38', '#727040', '#464a2e'] : ['#3e4828', '#5e6434', '#2a321c']; C.raw(`<ellipse cx="${x}" cy="${y + 6}" rx="${120 * k}" ry="${14 * k}" fill="#000" opacity="0.4" filter="url(#soft)"/>`); const T = smooth([[x - 26 * k, y + 8], [x - 16 * k, y - 60 * k], [x - 20 * k, y - 130 * k], [x - 70 * k, y - 210 * k], [x - 54 * k, y - 216 * k], [x - 6 * k, y - 160 * k], [x + 6 * k, y - 230 * k], [x + 18 * k, y - 230 * k], [x + 18 * k, y - 160 * k], [x + 72 * k, y - 220 * k], [x + 84 * k, y - 208 * k], [x + 26 * k, y - 126 * k], [x + 20 * k, y - 60 * k], [x + 30 * k, y + 8]], true, 0.6); C.cel(T, bark, { w: far ? 2.4 : 4, tone: 0.4, hatch: 0.3 });
    const id = 'oc' + C.id_(); C.def(`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${g(0.05 / Math.sqrt(k))}" numOctaves="3" seed="${Math.round(x)}"/><feDisplacementMap in="SourceGraphic" scale="${g(44 * k)}" xChannelSelector="R" yChannelSelector="G"/></filter>`); const B = Array.from({ length: 12 }, () => [x + (r() - 0.5) * 270 * k, y - (190 + r() * 130) * k, (44 + r() * 40) * k]); C.raw(`<g filter="url(#${id})"><g fill="#12140c">${B.map(b => `<ellipse cx="${g(b[0])}" cy="${g(b[1] + 5 * k)}" rx="${g(b[2] * 1.26)}" ry="${g(b[2] * 0.9)}"/>`).join('')}</g>${B.map((b, i) => `<ellipse cx="${g(b[0])}" cy="${g(b[1])}" rx="${g(b[2] * 1.18)}" ry="${g(b[2] * 0.82)}" fill="${leaf[i % 3]}"/><ellipse cx="${g(b[0] - b[2] * 0.2)}" cy="${g(b[1] - b[2] * 0.34)}" rx="${g(b[2] * 0.6)}" ry="${g(b[2] * 0.3)}" fill="${lit}" opacity="0.16"/>`).join('')}</g>`);
    for (let i = 0; i < 9; i++) { const b = B[Math.floor(r() * 12)], q = [b[0] + (r() - 0.5) * b[2], b[1] + b[2] * (0.2 + r() * 0.6)], z = (6 + r() * 3) * Math.sqrt(k); C.raw(`<circle cx="${g(q[0])}" cy="${g(q[1])}" r="${g(z)}" fill="#a8522e" stroke="${INK}" stroke-width="${far ? 1.6 : 2.4}"/><circle cx="${g(q[0] - z * 0.3)}" cy="${g(q[1] - z * 0.35)}" r="${g(z * 0.28)}" fill="#ffe0a0" opacity="0.8"/>`); } } }
Object.assign(module.exports, { orchard });
function windfall(C, p, R, { rot = 0.4, seed = 3 } = {}) { const r = PVr().rng11(seed), id = 'wf' + C.id_(); C.def(`<radialGradient id="${id}" cx="0.36" cy="0.28" r="0.85"><stop offset="0" stop-color="#e8b060"/><stop offset="0.4" stop-color="#a04e28"/><stop offset="1" stop-color="#32140c"/></radialGradient>`); C.raw(`<ellipse cx="${p[0]}" cy="${p[1] + R * 0.85}" rx="${R * 1.3}" ry="${R * 0.3}" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="${smooth([[-1, 0.1], [-0.8, -0.7], [-0.15, -0.8], [0.2, -0.86], [0.86, -0.6], [1, 0.2], [0.5, 0.9], [-0.5, 0.92]].map(q => [p[0] + q[0] * R, p[1] + q[1] * R]), true, 0.95)}" fill="url(#${id})" stroke="${INK}" stroke-width="3"/><path d="M${p[0]},${p[1] - R * 0.76}q${R * 0.1},${-R * 0.4} ${R * 0.3},${-R * 0.5}" stroke="#2a1c10" stroke-width="3.4" fill="none"/>`); if (rot) C.raw(`<ellipse cx="${p[0] + R * 0.35}" cy="${p[1] + R * 0.2}" rx="${R * rot}" ry="${R * rot * 0.8}" fill="#2c1a0e" opacity="0.8"/>${[0, 1, 2].map(() => `<circle cx="${g(p[0] + R * (0.2 + r() * 0.35))}" cy="${g(p[1] + R * (r() * 0.4))}" r="${g(R * 0.07)}" fill="#c8c8a0"/>`).join('')}`); }
Object.assign(module.exports, { windfall });
function boil(C, p, R, n, { seed = 4, burst = true } = {}) { const r = PVr().rng11(seed), a = Math.atan2(n[1], n[0]) * 57.3 + 90, id = 'bl_' + C.id_(), arc = [[-1.42, 0.5], [-1.2, 0.16], [-1.02, -0.3], [-0.72, -0.76], [-0.1, -1.02], [0.6, -0.84], [1.0, -0.3], [1.18, 0.16], [1.42, 0.5]], sc = q => q.map(e => [e[0] * R, e[1] * R]), d = smooth(sc([...arc, [0.8, 0.72], [0, 0.8], [-0.8, 0.72]]), true, 0.95);
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${g(-R * 0.06)}" cy="${g(-R * 0.72)}" r="${g(R * 1.5)}"><stop offset="0" stop-color="#f6eea0"/><stop offset="0.16" stop-color="#d8c060"/><stop offset="0.36" stop-color="#a88450"/><stop offset="0.6" stop-color="#6e4a3a"/><stop offset="0.85" stop-color="#2c1a18"/><stop offset="1" stop-color="#120b0b"/></radialGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${g(a)})"><path d="${d}" fill="url(#${id})"/><g clip-path="url(#${id}c)"><ellipse cx="${g(R * 0.62)}" cy="${g(-R * 0.1)}" rx="${g(R * 0.5)}" ry="${g(R * 0.8)}" fill="#0c0606" opacity="0.4" filter="url(#soft)"/>`); for (const [x, y, dg, l, w] of [[-1.0, 0.5, -62, 0.95, 0.034], [-0.5, 0.7, -84, 1.0, 0.042], [0.12, 0.74, -96, 0.9, 0.032], [0.62, 0.66, -112, 1.0, 0.038], [1.06, 0.44, -138, 0.8, 0.03]]) veinTree(C, [x * R, y * R], dg, l * R, w * R, { seed: seed + Math.round(x * 9 + 20) }); C.raw('</g>');
  // drawn cloth at its foot: the robe torn open round it, its edge turned back
  for (let i = 0; i < 9; i++) { const x = (-1.3 + i * 0.32) * R, y = R * (0.56 + 0.12 * (1 - Math.pow(i / 4 - 1, 2))); C.raw(`<path d="M${g(x - R * 0.17)},${g(y + R * 0.2)}Q${g(x)},${g(y - R * (0.14 + r() * 0.16))} ${g(x + R * 0.19)},${g(y + R * 0.18)}Z" fill="#120d0b"/>`); }
  C.raw(`<path d="${smooth(sc(arc), false, 0.95)}" fill="none" stroke="${INK}" stroke-width="4.5"/><path d="${smooth(sc([[-0.86, -0.42], [-0.6, -0.76], [-0.2, -0.93]]), false)}" stroke="#fffbe0" stroke-width="${g(R * 0.055)}" fill="none" stroke-linecap="round" opacity="0.8"/>`); if (burst) C.raw(`<path d="${smooth(sc([[-0.34, -0.96], [-0.2, -0.74], [0.0, -0.6], [0.2, -0.72], [0.42, -0.9], [0.16, -1.02], [-0.08, -1.04]]), true, 0.6)}" fill="#3a1210" stroke="#f8f0a8" stroke-width="4" stroke-linejoin="round"/>`); C.raw('</g>'); }
Object.assign(module.exports, { boil });
function gobArc(C, p, deg, L, z0, { seed = 3, g0 = 0.05, body = '#b8a83c', lite = '#fdf6b8', deep = '#4a3e10', n = 7 } = {}) { const r = PVr().rng11(seed), m = 40; let c = p.slice(), vx = Math.cos(deg / 57.3), vy = Math.sin(deg / 57.3); const q = [c]; for (let i = 0; i < m; i++) { const l = Math.hypot(vx, vy); c = [c[0] + vx / l * L / m, c[1] + vy / l * L / m]; vx /= l; vy = vy / l + g0; q.push(c); }
  // a short thick root, thinning to a string that breaks; then gobs along the same way, uneven in size and spacing, small spray about them
  const st = 0.2 + r() * 0.16, U = [], V = []; const k = Math.round(m * st); for (let i = 0; i <= k; i++) { const t = i / k, a = q[Math.max(0, i - 1)], b = q[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = z0 * (1.05 * Math.pow(1 - t, 1.6) + 0.1) * (1 + 0.2 * Math.sin(t * 9 + seed)); U.push([q[i][0] - (b[1] - a[1]) / l * h, q[i][1] + (b[0] - a[0]) / l * h]); V.unshift([q[i][0] + (b[1] - a[1]) / l * h, q[i][1] - (b[0] - a[0]) / l * h]); } C.raw(`<path d="${smooth([...U, ...V], true, 0.8)}" fill="${body}" stroke="${deep}" stroke-width="2.6"/><path d="${smooth(U.slice(1, -1).map((u, i) => [(u[0] * 2 + q[i + 1][0]) / 3, (u[1] * 2 + q[i + 1][1]) / 3]), false)}" stroke="${lite}" stroke-width="${g(z0 * 0.2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  const G = []; let t = st + 0.02; for (let i = 0; i < n && t < 1; i++) { const j = Math.min(m, Math.round(t * m)), a = q[Math.max(0, j - 1)], b = q[Math.min(m, j + 1)], z = z0 * (0.35 + r() * 0.55) * (1 - 0.35 * t); G.push([q[j][0] + (r() - 0.5) * z0 * 0.8, q[j][1] + (r() - 0.5) * z0 * 0.8, z, Math.atan2(b[1] - a[1], b[0] - a[0]), 1.2 + r() * 0.7]); t += 0.05 + r() * 0.14; } for (let i = 0; i < 12; i++) { const j = Math.round((0.2 + r() * 0.8) * m); G.push([q[j][0] + (r() - 0.5) * z0 * 4, q[j][1] + (r() - 0.5) * z0 * 4, 1.4 + r() * 2.4, r() * 6, 1.1]); } gobs(C, G, { body, lite, deep, seed: seed + 3 }); }
Object.assign(module.exports, { gobArc });
function crescent(c, R, a0, a1, w, sq = 1) { const U = [], V = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = a0 + (a1 - a0) * t, h = w * Math.sin(Math.PI * Math.pow(t, 0.8)); U.push([c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R * sq]); V.unshift([c[0] + Math.cos(a) * (R - h), c[1] + Math.sin(a) * (R - h) * sq]); } return smooth([...U, ...V], true, 0.7); }
Object.assign(module.exports, { crescent });
function softGas(C, pts, w0, w1, { seed = 5, n = 22, body = '#a8a044', shade = '#5c5820', lite = '#f0ea98', ink = null, inkN = 0, curls = 7, op = 0.9, fade = null, tear = 30, blur = 5, core = null, wisps = 5 } = {}) { const A = PVr(), r = A.rng11(seed), q = A.curve(pts, 60), id = 'sg' + C.id_(), N = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const flt = (k, sc, b) => C.def(`<filter id="${id}${k}" x="-30%" y="-40%" width="160%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="${b}"/></filter>`); flt('a', tear * 2, blur); flt('b', tear * 2, blur * 2.4); flt('c', tear * 1.2, 0.9);
  if (fade) C.def(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${fade[0][0]}" y1="${fade[0][1]}" x2="${fade[1][0]}" y2="${fade[1][1]}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1320" height="820"><rect x="-100" y="-100" width="1320" height="820" fill="url(#${id}g)"/></mask>`);
  const L = Array.from({ length: n }, (_, i) => { const t = (i + r()) / n, j = Math.min(60, Math.round(t * 60)), e = N(j), W = w0 + (w1 - w0) * t, o = (r() * 2 - 1) * 0.62, R = W * (0.34 + 0.4 * r()); return { c: [q[j][0] + e[0] * W * o, q[j][1] + e[1] * W * o], R, o, t }; }), sp = q.filter((_, i) => i % 3 === 0).map((c, i, z) => ({ c, R: (w0 + (w1 - w0) * i / (z.length - 1)) * 0.6 }));
  const el = (l, k, dx = 0, dy = 0) => `<ellipse cx="${g(l.c[0] + dx * l.R)}" cy="${g(l.c[1] + dy * l.R)}" rx="${g(l.R * k * 1.14)}" ry="${g(l.R * k)}"/>`;
  let ws = ''; for (let i = 0; i < wisps; i++) { const j = Math.round((0.25 + 0.72 * (i + r()) / wisps) * 60), e = N(j), sd = i % 2 ? 1 : -1, W = w0 + (w1 - w0) * j / 60, a = [q[j][0] + e[0] * W * 0.7 * sd, q[j][1] + e[1] * W * 0.7 * sd], dv = [e[1], -e[0]], L2 = W * (0.9 + r() * 0.9), b = [a[0] + dv[0] * L2 * 0.6 + e[0] * sd * W * 0.35, a[1] + dv[1] * L2 * 0.6 + e[1] * sd * W * 0.35], c = [a[0] + dv[0] * L2 + e[0] * sd * W * 0.2, a[1] + dv[1] * L2 + e[1] * sd * W * 0.2], h = W * (0.1 + r() * 0.1); ws += `<path d="M${g(a[0] - dv[0] * h * 2)},${g(a[1] - dv[1] * h * 2)}Q${g(b[0] + e[0] * h)},${g(b[1] + e[1] * h)} ${c.map(g)}Q${g(b[0] - e[0] * h * 1.4)},${g(b[1] - e[1] * h * 1.4)} ${g(a[0] - dv[0] * h * 2)},${g(a[1] - dv[1] * h * 2)}Z"/>`; }
  C.raw(`<g opacity="${op}"${fade ? ` mask="url(#${id}m)"` : ''}><g fill="${body}" opacity="0.4" filter="url(#${id}b)">${[...sp, ...L].map(l => el(l, 1.2)).join('')}</g><g fill="${body}" opacity="0.85" filter="url(#${id}a)">${ws}${[...sp, ...L].map(l => el(l, 0.94)).join('')}</g><g fill="${shade}" opacity="0.42" filter="url(#${id}b)">${L.map(l => el(l, 0.66, 0.1, 0.42)).join('')}</g><g fill="${lite}" opacity="0.34" filter="url(#${id}b)">${L.filter(l => l.o < 0.25).map(l => el(l, 0.52, -0.16, -0.4)).join('')}</g>${core ? `<g fill="${core}" filter="url(#${id}b)">${sp.map(l => el(l, 0.95)).join('')}</g>` : ''}`);
  const pick = k => L.slice().sort((a, b) => ((a.R * 7.3) % 1) - ((b.R * 7.3) % 1)).slice(0, k); C.raw(`<g filter="url(#${id}c)">` + pick(curls).map(l => { const a = -2.9 + r() * 0.8; return `<path d="${crescent(l.c, l.R * 0.92, a, a + 1.5 + r() * 0.9, l.R * 0.13)}" fill="${lite}" opacity="${g(0.4 + r() * 0.3)}"/><path d="${crescent([l.c[0] + l.R * 0.2, l.c[1] - l.R * 0.1], l.R * 0.46, a + 1, a + 3.4, l.R * 0.08)}" fill="${lite}" opacity="0.3"/>`; }).join('') + (ink ? L.filter(l => Math.abs(l.o) > 0.28).slice(0, inkN).map(l => { const a = (l.o > 0 ? 1.57 : -1.57) + (r() - 0.5) * 0.8 - 0.8; return `<path d="${crescent(l.c, l.R * 1.02, a, a + 1.3 + r() * 0.7, l.R * 0.075)}" fill="${ink}" opacity="0.75"/>`; }).join('') : '') + '</g></g>'); }
Object.assign(module.exports, { softGas });
function slopSheet(C, pts, W, holes = [], { seed = 3, body = '#6c6a2e', lite = '#dcd994', deep = '#26260e', tongues = 5, op = 1, len = 1 } = {}) { const A = PVr(), r = A.rng11(seed), n = 48, q = A.curve(pts, n), N = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, w = t => { const x = t * (W.length - 1), i = Math.min(W.length - 2, Math.floor(x)); return W[i] + (W[i + 1] - W[i]) * (x - i); }, at = (t, o) => { const i = Math.max(0, Math.min(n, Math.round(t * n))), e = N(i), z = w(t) * o; return [q[i][0] + e[0] * z, q[i][1] + e[1] * z]; };
  const U = [], V = []; for (let i = 0; i <= 14; i++) { const t = i / 14; U.push(at(t, 1 + (i ? 0.13 * Math.sin(i * 2.1 + seed) + (r() - 0.5) * 0.12 : 0))); V.unshift(at(t, -1 - (i ? 0.13 * Math.sin(i * 1.7 + seed * 2) + (r() - 0.5) * 0.12 : 0))); } const e = q[n], b = q[n - 2], l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, u = [(e[0] - b[0]) / l, (e[1] - b[1]) / l], end = []; for (let i = 0; i < tongues; i++) { const o0 = 0.95 - 1.9 * i / tongues, o1 = o0 - 1.0 / tongues, z = w(1), L = z * (0.5 + r() * 1.1) * len, nn = N(n), p = (o, k) => [e[0] + nn[0] * z * o + u[0] * k, e[1] + nn[1] * z * o + u[1] * k]; end.push(p(o0, L * 0.6), p((o0 + o1) / 2 + 0.06, L), p(o1 + 0.02, L * 0.62)); if (i < tongues - 1) end.push(p(o1 - 0.42 / tongues, -z * (0.1 + r() * 0.35) * len)); }
  const id = 'sl' + C.id_(), hd = holes.map(([t, o, a, c], k) => smooth(Array.from({ length: 9 }, (_, i) => { const v = i / 9 * 6.2832, m = at(t, o), i0 = Math.round(t * n), nn = N(i0), uu = [nn[1], -nn[0]], z = 1 + 0.24 * Math.sin(v * 3 + k * 2) + (r() - 0.5) * 0.2, x = Math.cos(v) * a * z, y = Math.sin(v) * c * z; return [m[0] + uu[0] * x + nn[0] * y, m[1] + uu[1] * x + nn[1] * y]; }), true, 0.9)), d = smooth([...U, ...end, ...V], true, 0.75) + hd.join('');
  C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="${mixC(body, lite, 0.35)}"/><stop offset="0.45" stop-color="${body}"/><stop offset="1" stop-color="${mixC(body, deep, 0.6)}"/></linearGradient><clipPath id="${id}c"><path clip-rule="evenodd" d="${d}"/></clipPath>`); C.raw(`<g opacity="${op}"><path fill-rule="evenodd" d="${d}" fill="url(#${id})" stroke="${deep}" stroke-width="4.4" stroke-linejoin="round"/><g clip-path="url(#${id}c)">`);
  for (const [t0, t1, o, h, c, a] of [[0.05, 0.75, -0.62, 0.17, lite, 0.6], [0.3, 0.95, 0.5, 0.22, deep, 0.45], [0.12, 0.5, 0.05, 0.1, deep, 0.35], [0.5, 0.98, -0.1, 0.09, lite, 0.4]]) { const A1 = [], B1 = []; for (let i = 0; i <= 10; i++) { const t = t0 + (t1 - t0) * i / 10, k = h * Math.sin(Math.PI * i / 10), y = o + 0.12 * Math.sin(i * 0.7 + seed); A1.push(at(t, y - k)); B1.unshift(at(t, y + k)); } C.raw(`<path d="${smooth([...A1, ...B1], true, 0.8)}" fill="${c}" opacity="${a}"/>`); } C.raw('</g>' + hd.map(h => `<path d="${h}" fill="none" stroke="${lite}" stroke-width="1.8" opacity="0.5" transform="translate(1,3)"/>`).join('') + '</g>'); }
Object.assign(module.exports, { slopSheet });
function scorch(C, list, { seed = 4, char = '#4e3c2a', dark = '#060302', seep = '#7f9c3a', lite = '#cfe486' } = {}) { const r = PVr().rng11(seed), id = 'sx' + C.id_(), G = () => (r() + r() + r() - 1.5) / 1.5; C.def(`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter>`); const B = list.flatMap(([x, y, R]) => Array.from({ length: 5 }, () => [x + G() * R * 0.8, y + G() * R * 0.9, R * (0.4 + r() * 0.4)])), e = (k, dy = 0) => B.map(b => `<ellipse cx="${g(b[0])}" cy="${g(b[1] + dy * b[2])}" rx="${g(b[2] * k)}" ry="${g(b[2] * k * 1.15)}"/>`).join('');
  C.raw(`<g fill="${seep}" opacity="0.55" filter="url(#soft)">${e(1.4, 0.1)}</g><g filter="url(#${id})"><g fill="${seep}">${e(1.13, 0.05)}</g><g fill="${dark}">${e(1.02)}</g><g fill="${char}">${e(0.84, -0.04)}</g><g fill="${dark}" opacity="0.75">${B.filter((_, i) => i % 3 === 0).map(b => `<ellipse cx="${g(b[0])}" cy="${g(b[1])}" rx="${g(b[2] * 0.36)}" ry="${g(b[2] * 0.5)}"/>`).join('')}</g></g>`);
  for (const [x, y, R] of list) { let c = ''; for (let i = 0; i < 6; i++) { const p = [x + G() * R, y + G() * R]; c += `M${p.map(g)}q${g(G() * 9)},${g(5 + r() * 8)} ${g(G() * 16)},${g(8 + r() * 14)}`; } C.raw(`<path d="${c}" stroke="${dark}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.85"/>`); for (let i = 0; i < 6; i++) { const p = [x + G() * R * 1.1, y + G() * R * 1.1], z = 3 + r() * 6; C.raw(`<path d="${crescent(p, z, -3.3, 0.1, z * 0.55, 0.75)}" fill="#a08a68" opacity="0.8"/><path d="${crescent(p, z, 0.1, 3.2, z * 0.5, 0.75)}" fill="${dark}"/>`); }
    const p = [x + G() * R * 0.8, y + R * 0.9], l = R * (0.7 + r() * 0.9); C.raw(`<path d="M${g(p[0] - 3)},${g(p[1] - 8)}Q${g(p[0] + 2)},${g(p[1] + l * 0.6)} ${g(p[0])},${g(p[1] + l)}" stroke="${seep}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/><circle cx="${g(p[0])}" cy="${g(p[1] + l)}" r="3.6" fill="${seep}"/>`); } }
Object.assign(module.exports, { scorch });
function veinTree(C, p, deg, L, w, { seed = 3, cols = ['#6e1c2c', '#b4584e'], depth = 0, op = 0.8 } = {}) { const r = PVr().rng11(seed), m = 14, q = [p]; let a = deg / 57.3, c = p; const b = (r() - 0.5) * 0.12, br = []; for (let i = 1; i <= m; i++) { a += b * 1.5 + 0.2 * Math.sin(i * 0.62 + seed); c = [c[0] + Math.cos(a) * L / m, c[1] + Math.sin(a) * L / m]; q.push(c); if (depth < 2 && (i === 4 || i === 8 || (i === 11 && r() < 0.5))) br.push([c, a * 57.3 + (br.length % 2 ? -1 : 1) * (26 + r() * 18), L * (0.5 - i * 0.02), w * (1 - i / m) * 0.8]); }
  for (let i = 0; i < m; i += 1) { const t = i / m, z = Math.max(0.5, w * (1 - t)), d = `M${q[i].map(g)}L${q[i + 1].map(g)}`; C.raw(`<path d="${d}" stroke="${cols[0]}" stroke-width="${g(z)}" stroke-linecap="round" opacity="${g(op * (1 - t * 0.75))}"/><path d="${d}" stroke="${cols[1]}" stroke-width="${g(z * 0.3)}" stroke-linecap="round" opacity="${g(op * 0.6 * (1 - t))}"/>`); } br.forEach(([s, d, l, z], i) => veinTree(C, s, d, l, z, { seed: seed * 3 + i + 1, cols, depth: depth + 1, op: op * 0.8 })); }
Object.assign(module.exports, { veinTree });
function flameRoll(C, pts, w0, w1, { n = 30, seed = 4, cols = ['#a8561a', '#e2872c', '#ffd27a', '#fff3cc'], glow = null, fan = 34, smoke = null } = {}) { const A = PVr(), q = A.rng11(seed), c = A.curve(pts, 60), N = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, W = t => w0 + (w1 - w0) * Math.pow(t, 1.15);
  if (smoke) softGas(C, pts.map(p => [p[0], p[1] - w1 * 0.5]), w0 * 1.1, w1 * 1.1, Object.assign({ seed: seed + 2, n: 16, curls: 5, wisps: 5, op: 0.6 }, smoke)); if (glow) for (let i = 0; i <= 60; i += 8) A.halo(C, c[i], W(i / 60) * 2.2, 0.4, glow);
  const l = []; for (let i = 0; i < n; i++) { const t = Math.pow((i + q() * 0.9) / n, 0.85), j = Math.round(t * 60), u = N(j), o = (q() - 0.5) * W(t) * 1.05, p = [c[j][0] - u[1] * o, c[j][1] + u[0] * o], sd = o < 0 ? -1 : 1; l.push({ b: p, a: Math.atan2(u[1], u[0]) * 57.3 + sd * q() * (8 + fan * t) - 6 * t, L: W(t) * (1.3 + q() * 1.5), w: W(t) * (0.6 + q() * 0.55), s: (q() - 0.6) * W(t) * 0.8, ph: q() * 6 }); } l.sort((a, b) => b.L - a.L); A.flames(C, l, { cols, glow: 0.3 }); }
Object.assign(module.exports, { flameRoll });
function iceTongues(C, list) { const T = PVr().tongueD; for (const q of list) { const d = T(q.b, q.a, q.L, q.w, q.s || 0, 1, 1, q.ph || 0), id = 'it' + C.id_(), a = q.a / 57.3, e = [q.b[0] + Math.cos(a) * q.L, q.b[1] + Math.sin(a) * q.L], n = [-Math.sin(a), Math.cos(a)]; C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${g(q.b[0])}" y1="${g(q.b[1])}" x2="${g(e[0])}" y2="${g(e[1])}"><stop offset="0" stop-color="#3a78a8" stop-opacity="0.85"/><stop offset="0.5" stop-color="#86c4e8" stop-opacity="0.82"/><stop offset="1" stop-color="#eefaff" stop-opacity="0.96"/></linearGradient>`);
  C.raw(`<path d="${d}" fill="url(#${id})" stroke="#12304a" stroke-width="3" stroke-linejoin="round"/><path d="${T(q.b, q.a, q.L * 0.9, q.w * 0.42, q.s || 0, 1, 1, q.ph || 0)}" fill="#e8f8ff" opacity="0.5" transform="translate(${g(n[0] * q.w * 0.12)},${g(n[1] * q.w * 0.12)})"/><path d="M${g(q.b[0] + Math.cos(a) * q.L * 0.18 - n[0] * q.w * 0.26)},${g(q.b[1] + Math.sin(a) * q.L * 0.18 - n[1] * q.w * 0.26)}L${g(q.b[0] + Math.cos(a) * q.L * 0.52 - n[0] * q.w * 0.2)},${g(q.b[1] + Math.sin(a) * q.L * 0.52 - n[1] * q.w * 0.2)}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`); } }
Object.assign(module.exports, { iceTongues });
function rainfall(C, [x0, y0, x1, y1], n = 90, { seed = 4, col = '#b8ccd8', slant = -12, op = 0.5 } = {}) { const r = PVr().rng11(seed); let d = ''; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 22 + r() * 46; d += `M${g(x)},${g(y)}l${g(slant * l / 60)},${g(l)}`; } C.raw(`<path d="${d}" stroke="${col}" stroke-width="1.8" opacity="${op}" stroke-linecap="round"/>`); }
Object.assign(module.exports, { rainfall });
function stillShed(C, { seed = 5 } = {}) { const A = PVr(), r = A.rng11(seed), w = (b, s) => ({ pal: { base: b, dark: '#0e0906', lite: '#8a7050', edge: '#c8d890' }, t: 8, grain: 8, seed: s }); A.nightSky(C, { moon: null, stars: 0, hor: 420, top: '#0c131a', low: '#2c3c44', glow: '#7a909a', clouds: 9, seed, roofs: [[[-10, 440], [-10, 380], [400, 366], [760, 384], [1130, 360], [1130, 440]]] }); C.raw('<rect x="-10" y="430" width="1140" height="200" fill="#181410"/>'); rainfall(C, [560, -20, 1130, 470], 130, { seed, op: 0.42 });
  // plank wall leaning, its right part open to the rain between crooked posts
  for (let x = -40, i = 0; x < 620; x += 62, i++) { const q = [[x + 34, -20], [x + 92, -20], [x + 56, 520], [x - 4, 520]]; C.cel('M' + q.map(p => p.join(',')).join('L') + 'Z', `rgb(${[74, 58, 42].map(v => Math.round(v * (0.75 + r() * 0.4)))})`, { w: 3, tone: 0.25, hatch: 0.16 }); if (i % 3 === 1) C.raw(`<path d="M${x + 60},120l-14,210" stroke="#6a8894" stroke-width="4" opacity="0.6"/>`); } A.fbar(C, [[640, -20], [596, 540]], 40, w('#4a3826', 3)); A.fbar(C, [[1090, -20], [1040, 560]], 44, w('#3c2e20', 4)); A.fbar(C, [[-20, 52], [1140, 12]], 40, w('#4a3826', 5)); A.fbar(C, [[610, 210], [760, 30]], 26, w('#3c2e20', 6));
  const id = 'sh' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2c1e"/><stop offset="1" stop-color="#120c08"/></linearGradient>`); C.raw(`<rect x="-10" y="516" width="1140" height="120" fill="url(#${id})"/><rect x="-10" y="500" width="1140" height="34" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  // the still, squat and green with verdigris, its worm in a tub
  const L1 = lathe(C, [712, 522], [[0, 66], [30, 84], [74, 78], [104, 44], [126, 26], [150, 34], [176, 20]], { col: '#6a5a3a', dark: '#140e08', lite: '#c8b878', lx: -1, n: 50 }); C.raw(`<g clip-path="${L1.clip}"><path d="M640,440q30,30 20,70M740,410q20,40 34,90" stroke="#5a8a68" stroke-width="14" opacity="0.4" fill="none" filter="url(#soft)"/></g>`); tube(C, [[712, 350], [744, 326], [800, 346], [838, 402], [848, 446]], 22, 12, { col: '#6a5a3a', dark: '#140e08', lite: '#c8b878' }); lathe(C, [866, 528], [[0, 48], [74, 58]], { col: '#4a3826', dark: '#120b06', lite: '#9a7c54', top: 'open', inside: '#0c1210', n: 30 }); }
Object.assign(module.exports, { stillShed });
function quay(C, { seed = 5 } = {}) { const A = PVr(), r = A.rng11(seed), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z'; A.nightSky(C, { moon: null, stars: 0, hor: 360, top: '#3c4a54', low: '#c8c4ac', glow: '#fff4d8', clouds: 10, seed, tone: ['#8a9494'], roofs: [[[-10, 366], [-10, 330], [200, 318], [430, 336], [640, 326], [640, 366]]] }); const id = 'qs' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8aa0a0"/><stop offset="1" stop-color="#2a4048"/></linearGradient><linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5e40"/><stop offset="0.5" stop-color="#4e3a28"/><stop offset="1" stop-color="#1c1610"/></linearGradient><linearGradient id="${id}q" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8c8676"/><stop offset="1" stop-color="#37342c"/></linearGradient>`); C.raw(`<rect x="-10" y="358" width="1140" height="110" fill="url(#${id})"/>`); for (let i = 0; i < 40; i++) C.raw(`<path d="M${g(r() * 1120)},${g(364 + r() * 90)}h${g(20 + r() * 80)}" stroke="#e8f0e4" stroke-width="2" opacity="${g(0.15 + r() * 0.3)}" stroke-linecap="round"/>`);
  // the hull, moored bow on to the quay's far side: strakes, wale, a mast and shrouds going up out of the frame
  const top = [[470, 150], [560, 188], [700, 212], [880, 214], [1040, 196], [1150, 172]], bot = [[1150, 470], [900, 474], [700, 470], [590, 440], [520, 350]], hd = smooth([...top, ...bot], true, 0.4), cl = id + 'c'; C.def(`<clipPath id="${cl}"><path d="${hd}"/></clipPath>`); for (const [x, y] of [[760, 214], [1010, 204]]) { A.fbar(C, [[x, y], [x + 6, -20]], 26, { pal: { base: '#6a5238', dark: '#1c130a', lite: '#a08458', edge: '#fff0cc' }, t: 5, grain: 6, seed: x }); for (let i = 0; i < 6; i++) C.raw(`<path d="M${x - 90 + i * 36},${y}L${x + 4},-60" stroke="#2a2018" stroke-width="3"/>`); for (let j = 0; j < 6; j++) C.raw(`<path d="M${x - 80 + j * 15},${y - 26 - j * 34}h${170 - j * 26}" stroke="#2a2018" stroke-width="2.4"/>`); } C.raw(`<path d="M470,150L330,60M560,186L330,60M330,60L760,-20" stroke="#2a2018" stroke-width="4"/><path d="${hd}" fill="url(#${id}h)" stroke="${INK}" stroke-width="5"/><g clip-path="url(#${cl})">`); for (let i = 1; i < 9; i++) { const q = top.map((p, j) => [p[0] + i * (j === 0 ? 8 : j === 1 ? 4 : 0), p[1] + i * 31]); C.raw(`<path d="${smooth(q, false)}" stroke="#140d08" stroke-width="3.4" fill="none"/><path d="${smooth(q.map(p => [p[0], p[1] + 4]), false)}" stroke="#e8c898" stroke-width="1.6" fill="none" opacity="0.4"/>`); } C.raw(`<path d="${smooth(top.map(p => [p[0], p[1] + 40]), false)}" stroke="#1c130a" stroke-width="22" fill="none"/><path d="${smooth(top.map(p => [p[0], p[1] + 40]), false)}" stroke="#8a6a48" stroke-width="13" fill="none"/></g>`);
  C.raw(`<rect x="-10" y="462" width="1140" height="180" fill="url(#${id}q)"/><path d="M-10,464H1130" stroke="#f4ecd4" stroke-width="4" opacity="0.6"/>`); let y = 478, h = 22, k = 0; while (y < 620) { let d = `M-10,${g(y + h)}H1130`; for (let x = -40 + (k % 2) * 60; x < 1140; x += 110 + h) d += `M${g(x)},${g(y)}l${g((x - 560) * 0.05)},${g(h)}`; C.raw(`<path d="${d}" stroke="#1c1a14" stroke-width="3" opacity="0.6" fill="none"/>`); y += h; h *= 1.4; k++; } }
Object.assign(module.exports, { quay });
function bollard(C, p, k = 1) { C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${48 * k}" ry="${11 * k}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); lathe(C, p, [[0, 26 * k], [50 * k, 22 * k], [64 * k, 32 * k], [78 * k, 26 * k]], { col: '#4a4a48', dark: '#101010', lite: '#c8c8b8', n: 30 }); for (let i = 0; i < 3; i++) C.raw(`<path d="M${p[0] - 25 * k},${p[1] - (18 + i * 11) * k}q${25 * k},${9 * k} ${50 * k},0" stroke="${INK}" stroke-width="${12 * k}" fill="none"/><path d="M${p[0] - 25 * k},${p[1] - (18 + i * 11) * k}q${25 * k},${9 * k} ${50 * k},0" stroke="#b89c68" stroke-width="${7.4 * k}" fill="none" stroke-dasharray="${5 * k} 1.6"/>`); }
Object.assign(module.exports, { bollard });
function sewer(C, { L = [640, 330], vp = [600, 300], seed = 5 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'sw' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="640"><stop offset="0" stop-color="#a87a48"/><stop offset="0.35" stop-color="#5e4630"/><stop offset="0.8" stop-color="#211a14"/><stop offset="1" stop-color="#0c0a08"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`);
  const R = [96, 132, 178, 238, 316, 418, 552, 726]; R.forEach((q, i) => { if (!i) return; const p = R[i - 1], n = 22; for (let j = 0; j < n; j++) for (let s = 0; s < 3; s++) { const a0 = Math.PI * (1 + j / n) + (i + s) % 2 * 0.07, a1 = a0 + Math.PI / n, ra = p + (q - p) * s / 3, rb = p + (q - p) * (s + 1) / 3, P2 = (a, z) => [vp[0] + Math.cos(a) * z, vp[1] + Math.sin(a) * z * 0.84], c = r(); C.raw(`<path d="M${P2(a0, ra).map(g)}L${P2(a1, ra).map(g)}L${P2(a1, rb).map(g)}L${P2(a0, rb).map(g)}Z" fill="${c < 0.5 ? '#000' : '#ffc890'}" opacity="${g(c < 0.5 ? 0.08 + r() * 0.16 : 0.03 + r() * 0.07)}" stroke="#0c0704" stroke-width="${g(1 + i * 0.36)}" stroke-opacity="1"/>`); } });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y0 = vp[1] + i * 14 * 1.0; C.raw(`<path d="M${vp[0] + s * 96},${vp[1] + i * 9}L${vp[0] + s * 760},${vp[1] + i * 72}" stroke="#0c0704" stroke-width="2.6" opacity="0.55"/>`); } C.raw(`<path d="M${vp[0] - 96},${vp[1] + 60}V${vp[1]}A96,80 0 0 1 ${vp[0] + 96},${vp[1]}V${vp[1] + 60}Z" fill="#050403"/>`);
  const w = id + 'w'; C.def(`<linearGradient id="${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1c10"/><stop offset="1" stop-color="#3a3e20"/></linearGradient>`); C.raw(`<path d="M${vp[0] - 50},${vp[1] + 56}H${vp[0] + 50}L${vp[0] + 420},640H${vp[0] - 420}Z" fill="url(#${w})" stroke="#0a0806" stroke-width="5"/>`); for (let i = 0; i < 26; i++) { const t = r(), y = vp[1] + 70 + t * 250, x = vp[0] + (r() - 0.5) * (120 + t * 560); C.raw(`<path d="M${g(x)},${g(y)}h${g(14 + t * 60)}" stroke="#c8c478" stroke-width="${g(1.6 + t * 2)}" opacity="0.35" stroke-linecap="round"/>`); } for (const s of [-1, 1]) C.raw(`<path d="M${vp[0] + s * 50},${vp[1] + 56}L${vp[0] + s * 420},640" stroke="#c89a68" stroke-width="3" opacity="0.4"/>`); }
Object.assign(module.exports, { sewer });
function garth(C, { seed = 5, rail = 196 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'ga' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c4a48"/><stop offset="0.4" stop-color="#7a7060"/><stop offset="1" stop-color="#3a342c"/></linearGradient><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5434"/><stop offset="1" stop-color="#181c10"/></linearGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`);
  const row = (y0, y1, w, n0, dk) => { for (let x = n0; x < 1160; x += w) { const h = w * 0.36, q = `M${x - h},${y1}V${y0 + h}Q${x - h},${y0 + h * 0.2} ${x},${y0 - h * 0.1}Q${x + h},${y0 + h * 0.2} ${x + h},${y0 + h}V${y1}Z`; C.raw(`<path d="${q}" fill="${dk}" stroke="${INK}" stroke-width="4"/><path d="M${x - h},${y1}V${y0 + h}Q${x - h},${y0 + h * 0.2} ${x},${y0 - h * 0.1}" stroke="#e0d0a8" stroke-width="3" fill="none" opacity="0.4" transform="translate(-4,0)"/>`); lathe(C, [x + w / 2, y1], [[0, w * 0.13], [12, w * 0.09], [(y1 - y0) * 0.62, w * 0.08], [(y1 - y0) * 0.7, w * 0.15]], { col: '#8a7e68', dark: '#1c1812', lite: '#e0d2ac', n: 24, w: 3, rough: false, e: 0.12 }); } }; row(16, rail + 8, 150, 60, '#17130f'); C.raw(`<rect x="-10" y="${rail + 30}" width="1140" height="34" fill="#6a604e" stroke="${INK}" stroke-width="4"/>`); row(rail + 96, 452, 190, 10, '#0e0b08');
  C.raw(`<rect x="-10" y="446" width="1140" height="200" fill="url(#${id}t)"/><rect x="-10" y="434" width="1140" height="36" fill="#000" opacity="0.5" filter="url(#soft)"/>`); for (let i = 0; i < 90; i++) { const x = r() * 1120, y = 460 + r() * 150; C.raw(`<path d="M${g(x)},${g(y)}q2,-8 ${g(r() * 8 - 4)},${g(-8 - r() * 10)}" stroke="${r() < 0.5 ? '#8a9a58' : '#1c2010'}" stroke-width="2" fill="none"/>`); } return { rail: () => { const c = { pal: { base: '#8a7e68', dark: '#1c1812', lite: '#c8bc98', edge: '#f4e8c4' }, t: 7, grain: 2, seed: 4 }; for (let x = 20; x < 1130; x += 46) lathe(C, [x, rail + 42], [[0, 8], [14, 13], [30, 6], [42, 10]], { col: '#8a7e68', dark: '#1c1812', lite: '#e0d2ac', n: 14, w: 2.6, rough: false, e: 0.1 }); A.fbar(C, [[-20, rail - 2], [1140, rail - 2]], 22, c); A.fbar(C, [[-20, rail + 48], [1140, rail + 48]], 24, c); } }; }
Object.assign(module.exports, { garth });
function townGate(C, { cx = 760, seed = 5, gy = 430 } = {}) { const A = PVr(), r = A.rng11(seed), D = q => 'M' + q.map(p => p.map(g).join(',')).join('L') + 'Z'; A.nightSky(C, { moon: null, stars: 0, hor: gy, top: '#5a5a58', low: '#d8c08c', glow: '#ffecb8', clouds: 9, seed, tone: ['#a08c68'] }); const blk = (x0, x1, y0, y1, c) => { const id = 'tg' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mixC(c, '#fff0c8', 0.22)}"/><stop offset="1" stop-color="${mixC(c, '#100c08', 0.45)}"/></linearGradient>`); const m = [[x0, y1], [x0, y0]]; const n = Math.max(2, Math.round((x1 - x0) / 44)), w = (x1 - x0) / (2 * n - 1); for (let i = 0; i < 2 * n - 1; i++) { const h = i % 2 ? 24 : 0; m.push([x0 + i * w, y0 + h], [x0 + (i + 1) * w, y0 + h]); } m.push([x1, y1]); C.raw(`<path d="${D(m)}" fill="url(#${id})" stroke="${INK}" stroke-width="4.5"/>`); let d = ''; for (let y = y1, k = 0; y > y0 + 34; y -= 30, k++) { d += `M${x0},${y}H${x1}`; for (let x = x0 + (k % 2) * 28 + 20; x < x1; x += 54 + r() * 12) d += `M${g(x)},${y}v-30`; } C.raw(`<path d="${d}" stroke="#17120c" stroke-width="2.4" opacity="0.4" fill="none"/>`); };
  blk(-20, 1140, gy - 190, gy, '#7c6e56'); blk(cx - 170, cx + 170, gy - 330, gy, '#847660'); blk(cx - 250, cx - 118, gy - 390, gy, '#8c7e66'); blk(cx + 118, cx + 250, gy - 390, gy, '#75684f'); for (const s of [-184, 184]) C.raw(`<rect x="${cx + s - 6}" y="${gy - 280}" width="12" height="52" fill="#0c0907"/>`); const ar = e => `M${cx - 84 - e},${gy + 4}V${gy - 130}Q${cx - 84 - e},${gy - 224 - e} ${cx},${gy - 232 - e}Q${cx + 84 + e},${gy - 224 - e} ${cx + 84 + e},${gy - 130}V${gy + 4}Z`, id = 'tp' + C.id_(); C.raw(`<path d="${ar(20)}" fill="#a08e6c" stroke="${INK}" stroke-width="4"/>`); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dca8"/><stop offset="1" stop-color="#b89c68"/></linearGradient><clipPath id="${id}c"><path d="${ar(0)}"/></clipPath>`); C.raw(`<path d="${ar(0)}" fill="url(#${id})" stroke="${INK}" stroke-width="5"/><g clip-path="url(#${id}c)"><path d="M${cx - 90},${gy}V${gy - 70}l30,-34l34,30v-30l30,-24l34,26v32l40,-20V${gy}Z" fill="#8a7450" opacity="0.7"/>`); for (let x = cx - 72; x < cx + 84; x += 24) A.fbar(C, [[x, gy - 240], [x, gy - 150]], 8, { seed: x }); for (const y of [gy - 208, gy - 174]) A.fbar(C, [[cx - 88, y], [cx + 88, y]], 8, { seed: y }); for (let x = cx - 72; x < cx + 84; x += 24) C.raw(`<path d="M${x - 5},${gy - 150}h10l-5,16Z" fill="#2a2826"/>`); C.raw('</g>');
  const f2 = id + 'f'; C.def(`<linearGradient id="${f2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a08a60"/><stop offset="1" stop-color="#3a2e1e"/></linearGradient>`); C.raw(`<rect x="-10" y="${gy}" width="1140" height="220" fill="url(#${f2})"/><rect x="-10" y="${gy - 10}" width="${cx - 80}" height="26" fill="#000" opacity="0.4" filter="url(#soft)"/>`); for (let i = 0; i < 110; i++) { const t = r(), y = gy + 8 + t * 180, z = 3 + t * 12 * r(); C.raw(`<ellipse cx="${g(r() * 1130)}" cy="${g(y)}" rx="${g(z * 1.4)}" ry="${g(z * 0.55)}" fill="${r() < 0.5 ? '#6a5a3e' : '#c8b080'}" stroke="#1e160c" stroke-width="1.6" opacity="0.6"/>`); } }
Object.assign(module.exports, { townGate });
function innDoor(C, { seed = 5, x = 560 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'in' + C.id_(), w = (b, s, t = 9) => ({ pal: { base: b, dark: '#120b06', lite: '#8a6a48', edge: '#ffe0b0' }, t, grain: 8, seed: s }); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="300" r="640"><stop offset="0" stop-color="#8a6a48"/><stop offset="0.5" stop-color="#4a3626"/><stop offset="1" stop-color="#1c140e"/></radialGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a90a4"/><stop offset="0.5" stop-color="#f0c088"/><stop offset="0.75" stop-color="#ffe8b8"/><stop offset="1" stop-color="#b89868"/></linearGradient><clipPath id="${id}c"><rect x="${x - 128}" y="84" width="256" height="420"/></clipPath>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`); for (let i = 0; i < 40; i++) C.raw(`<ellipse cx="${g(r() * 1120)}" cy="${g(r() * 500)}" rx="${g(20 + r() * 80)}" ry="${g(10 + r() * 30)}" fill="${r() < 0.6 ? '#0e0906' : '#e8c898'}" opacity="0.07" filter="url(#soft)"/>`);
  A.halo(C, [x, 260], 420, 0.6, '#ffd8a0'); C.raw(`<g clip-path="url(#${id}c)"><rect x="${x - 130}" y="80" width="260" height="430" fill="url(#${id}s)"/><circle cx="${x + 30}" cy="306" r="30" fill="#fff8e0"/><path d="M${x - 130},352L${x - 60},322L${x + 20},346L${x + 130},312V510H${x - 130}Z" fill="#8a8478"/><path d="M${x - 130},384L${x - 20},362L${x + 130},378V510H${x - 130}Z" fill="#6a6048"/><path d="M${x - 40},510L${x - 6},380L${x + 14},380L${x + 60},510Z" fill="#c8a878"/><path d="M${x - 92},392V270M${x - 92},320l-30,-40M${x - 92},300l26,-36" stroke="#2a2018" stroke-width="7" fill="none"/></g>`);
  for (const s of [-1, 1]) A.fbar(C, [[x + s * 146, 70], [x + s * 146, 520]], 36, w('#5a4028', 4 + s)); A.fbar(C, [[x - 176, 70], [x + 176, 70]], 40, w('#5a4028', 7)); A.fbar(C, [[-20, 12], [1140, 8]], 46, w('#3c2a1a', 9)); for (const q of [90, 250, 870, 1030]) A.fbar(C, [[q, 30], [q + 3, 520]], 26, w('#46321f', q)); for (const [a, b] of [[[100, 330], [240, 40]], [[1020, 330], [880, 40]]]) A.fbar(C, [a, b], 22, w('#46321f', a[0]));
  // the leaf, swung in; floor boards with the dawn lying on them
  C.cel(`M${x + 164},92L${x + 226},70L${x + 226},546L${x + 164},510Z`, '#4a3422', { w: 4, tone: 0.3, hatch: 0.2 }); for (const y of [150, 430]) C.raw(`<path d="M${x + 164},${y}L${x + 226},${y - 6}" stroke="#17110c" stroke-width="12"/>`); const fl = id + 'f'; C.def(`<linearGradient id="${fl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4028"/><stop offset="1" stop-color="#1e140c"/></linearGradient>`); C.raw(`<path d="M-10,512H1130V640H-10Z" fill="url(#${fl})"/><rect x="-10" y="498" width="1140" height="28" fill="#000" opacity="0.5" filter="url(#soft)"/><path d="M${x - 128},508H${x + 128}L${x + 270},640H${x - 270}Z" fill="#ffd898" opacity="0.5" filter="url(#soft)"/>`); let d = ''; for (let i = -9; i <= 9; i++) d += `M${x + i * 56},512L${x + i * 96},640`; C.raw(`<path d="${d}" stroke="#120b06" stroke-width="3" opacity="0.6"/>`); }
Object.assign(module.exports, { innDoor });
function herbHang(C, p, k = 1, { col = '#6a7648', lite = '#b8c088', dark = '#1e2412', seed = 3, sway = 0 } = {}) { const r = PVr().rng11(seed); let a = '', b = '', c = ''; for (let i = 0; i < 26; i++) { const s = (r() - 0.5) * 2, L = (70 + r() * 60) * k, e = [p[0] + s * 34 * k + sway, p[1] + L]; a += `M${g(p[0] + s * 5 * k)},${g(p[1])}Q${g(p[0] + s * 20 * k)},${g(p[1] + L * 0.5)} ${e.map(g)}`; for (let j = 0; j < 4; j++) { const t = 0.35 + 0.62 * r(), q = [p[0] + (e[0] - p[0]) * t, p[1] + (e[1] - p[1]) * t], z = (5 + r() * 8) * k, v = 0.6 + r() * 2; const l = `M${q.map(g)}q${g(Math.cos(v) * z)},${g(Math.sin(v) * z * 0.4)} ${g(Math.cos(v) * z * 1.3)},${g(Math.sin(v) * z * 1.6)}q${g(-Math.cos(v) * z)},${g(-z * 0.3)} ${g(-Math.cos(v) * z * 1.3)},${g(-Math.sin(v) * z * 1.6)}Z`; if (r() < 0.6) b += l; else c += l; } } C.raw(`<path d="M${p[0]},${p[1] - 40 * k}V${p[1]}" stroke="#1a120a" stroke-width="${4 * k}"/><path d="${a}" stroke="${dark}" stroke-width="${3 * k}" fill="none"/><path d="${b}" fill="${col}" stroke="${dark}" stroke-width="1.6"/><path d="${c}" fill="${lite}" stroke="${dark}" stroke-width="1.6"/><path d="M${p[0] - 9 * k},${p[1] - 2 * k}h${18 * k}M${p[0] - 9 * k},${p[1] + 5 * k}h${18 * k}" stroke="#c8a468" stroke-width="${5 * k}"/>`); }
Object.assign(module.exports, { herbHang });
function dryLoft(C, { seed = 5 } = {}) { const A = PVr(); A.loft(C, { win: [70, 70, 190, 270], seed, wood: [112, 96, 74], day: '#f0ecd0' }); const k = [['#6a7648', '#b8c088'], ['#8a7a48', '#d8c88c'], ['#7a5a6a', '#c8a0b4'], ['#5a6e58', '#a8bc9c']]; for (const [y, x0, n, z, op] of [[60, 230, 9, 0.62, 0.7], [34, 40, 8, 0.95, 1]]) { A.fbar(C, [[-20, y - 22 * z], [1140, y - 24 * z]], 15 * z + 3, { pal: { base: '#5a442c', dark: '#160e07', lite: '#927248', edge: '#f0e0b0' }, t: 4, grain: 5, seed: y }); C.raw(`<g opacity="${op}">`); for (let i = 0; i < n; i++) herbHang(C, [x0 + i * (150 * z + 26), y + (i % 3) * 7], z, { col: k[(i * 3 + y) % 4][0], lite: k[(i * 3 + y) % 4][1], seed: i * 5 + y }); C.raw('</g>'); } }
Object.assign(module.exports, { dryLoft });
function shipDeck(C, { seed = 5 } = {}) { const A = PVr(), r = A.rng11(seed), w = (b, s) => ({ pal: { base: b, dark: '#140d07', lite: '#a88a60', edge: '#f8ecc8' }, t: 8, grain: 8, seed: s }); A.nightSky(C, { moon: null, stars: 0, hor: 300, top: '#56666e', low: '#c4ccbc', glow: '#fffbe4', clouds: 12, seed, tone: ['#8c9a9a'] }); const id = 'dk' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a8a8c"/><stop offset="1" stop-color="#284448"/></linearGradient><linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a08460"/><stop offset="1" stop-color="#46331f"/></linearGradient>`); C.raw(`<path d="M-10,296L1130,262V420H-10Z" fill="url(#${id})"/>`); for (let i = 0; i < 46; i++) { const x = r() * 1120, y = 280 + r() * 90; C.raw(`<path d="M${g(x)},${g(y)}q${g(14 + r() * 20)},${g(-6 - r() * 6)} ${g(40 + r() * 40)},0" stroke="#eef6ee" stroke-width="2.4" fill="none" opacity="${g(0.2 + r() * 0.4)}"/>`); }
  // mast, yard and shrouds; the rail; the deck running away
  A.fbar(C, [[214, 470], [240, -20]], 46, w('#7a6040', 3)); C.raw('<path d="M60,-20L-30,400M110,-20L40,400M160,-20L110,400M-10,60h140M-20,130h140M-30,200h140M-30,270h140" stroke="#1c150e" stroke-width="4" opacity="0.85"/><path d="M1130,20L880,-20M1130,90L700,-20" stroke="#1c150e" stroke-width="4"/>'); A.fbar(C, [[-20, 356], [1140, 330]], 26, w('#8a6c48', 4)); for (let x = 20; x < 1130; x += 88) lathe(C, [x, 432 - x * 0.01], [[0, 11], [20, 16], [44, 8], [66, 13]], { col: '#8a6c48', dark: '#1c130a', lite: '#e0c498', n: 16, w: 3, rough: false, e: 0.1 }); C.raw(`<path d="M-10,432L1130,416V640H-10Z" fill="url(#${id}d)"/>`); let d = ''; for (let i = -14; i <= 14; i++) d += `M${560 + i * 62},424L${560 + i * 118},640`; C.raw(`<path d="${d}" stroke="#1c130a" stroke-width="4" opacity="0.7"/><rect x="-10" y="414" width="1140" height="30" fill="#000" opacity="0.45" filter="url(#soft)"/>`); for (let i = 0; i < 60; i++) { const x = r() * 1120, y = 440 + r() * 170; C.raw(`<circle cx="${g(x)}" cy="${g(y)}" r="2" fill="#1c130a" opacity="0.7"/>`); } }
Object.assign(module.exports, { shipDeck });
function jarSherd(C, p, a, R, { v = 0, col = '#8a7a66', lite = '#e0d0b4', dark = '#2c231a', inner = '#4a3a2a' } = {}) { const S = [[[-1, -0.2], [-0.6, -0.8], [0.1, -0.96], [0.8, -0.7], [1, -0.1], [0.5, 0.1], [0.7, 0.5], [0.1, 0.3], [-0.3, 0.7], [-0.5, 0.16]], [[-0.9, 0.3], [-0.7, -0.5], [0, -0.8], [0.7, -0.4], [0.5, 0.2], [0.9, 0.6], [0.1, 0.5], [-0.3, 0.8]], [[-0.8, -0.5], [0, -0.72], [0.9, -0.5], [0.6, 0.1], [0.2, -0.1], [0, 0.6], [-0.4, 0.1]]][v % 3].map(q => [q[0] * R, q[1] * R]), id = 'js' + C.id_(), n = S.length, h = Math.ceil(n * 0.5), d = `M${S.slice(0, h).map((q, i) => i ? '' : q.map(g).join(',')).join('')}${smooth(S.slice(0, h), false, 0.9).replace(/^M[^CQL]*/, '')}L${S.slice(h).map(q => q.map(g).join(',')).join('L')}Z`; C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="${lite}"/><stop offset="0.35" stop-color="${col}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`);
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${a})"><path d="${d}" fill="${inner}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" transform="translate(${g(R * 0.07)},${g(R * 0.12)})"/><path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${S.slice(h - 1).map(q => q.map(e => g(e * 0.93)).join(',')).join('L')}" stroke="#d8b088" stroke-width="${g(1.2 + R * 0.055)}" fill="none" stroke-linejoin="round"/><path d="M${g(-R * 0.6)},${g(-R * 0.4)}Q${g(-R * 0.1)},${g(-R * 0.72)} ${g(R * 0.5)},${g(-R * 0.52)}" stroke="#fff6e0" stroke-width="${g(R * 0.06)}" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M${g(-R * 0.7)},${g(-R * 0.1)}Q${g(0)},${g(-R * 0.42)} ${g(R * 0.8)},${g(-R * 0.2)}" stroke="#4a5a72" stroke-width="${g(R * 0.08)}" fill="none" opacity="0.7"/></g>`); }
Object.assign(module.exports, { jarSherd });
function stoneBlock(C, p, a, w, h, d = 14, { col = [128, 118, 104], lit = '#e8dcc0', seed = 3 } = {}) { const r = PVr().rng11(seed), rgb = v => `rgb(${col.map(z => Math.round(z * v))})`, D = q => 'M' + q.map(e => e.map(g).join(',')).join('L') + 'Z', j = () => (r() - 0.5) * 5, F = [[-w / 2 + j(), -h / 2 + j()], [w / 2 + j(), -h / 2 + j()], [w / 2 + j(), h / 2 + j()], [-w / 2 + j(), h / 2 + j()]]; C.raw(`<g transform="translate(${g(p[0])},${g(p[1])}) rotate(${a})"><path d="${D([F[0], F[1], [F[1][0] + d, F[1][1] - d], [F[0][0] + d, F[0][1] - d]])}" fill="${rgb(1.25)}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="${D([F[1], F[2], [F[2][0] + d, F[2][1] - d], [F[1][0] + d, F[1][1] - d]])}" fill="${rgb(0.42)}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`); C.cel(D(F), rgb(0.85), { w: 3.6, tone: 0.3, hatch: 0.12 }); C.raw(`<path d="M${F[0].map(g)}L${F[1].map(g)}" stroke="${lit}" stroke-width="2.6" opacity="0.6"/></g>`); }
Object.assign(module.exports, { stoneBlock });
function seatLog(C, a, b, w = 54, { seed = 4, lit = '#ffc080' } = {}) { const A = PVr(), r = A.rng11(seed); C.raw(`<ellipse cx="${(a[0] + b[0]) / 2}" cy="${Math.max(a[1], b[1]) + w * 0.5}" rx="${Math.abs(b[0] - a[0]) * 0.56}" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>`); A.fbar(C, [a, b], w, { pal: { base: '#4a3826', dark: '#120b06', lite: '#7a6044', edge: lit }, t: 12, grain: 14, seed }); C.raw(`<ellipse cx="${a[0]}" cy="${a[1]}" rx="${w * 0.24}" ry="${w * 0.5}" fill="#a8845a" stroke="${INK}" stroke-width="4"/><ellipse cx="${a[0]}" cy="${a[1]}" rx="${w * 0.13}" ry="${w * 0.28}" fill="none" stroke="#4a3018" stroke-width="2.4"/>`); }
Object.assign(module.exports, { seatLog });
function turnBlaze(C, pts, H, W, seam, { n = 24, seed = 3, spread = 24, leanAt = 0.12, cx = 0 } = {}) { const A = PVr(), r = A.rng11(seed), c = A.curve(pts, 80), id = 'tb' + C.id_(); const T = Array.from({ length: n }, (_, i) => { const t = (i + r()) / n, b = c[Math.min(80, Math.floor(t * 80))], tall = r() < 0.45; return { b: [b[0] + (r() - 0.5) * W * 0.8, b[1] + (r() - 0.2) * W * 0.3], a: -90 + (b[0] - cx) * leanAt + (r() - 0.5) * spread, L: H * (tall ? 0.75 + r() * 0.35 : 0.34 + r() * 0.3), w: W * (tall ? 0.8 + r() * 0.3 : 0.55 + r() * 0.3), s: (r() - 0.5) * 1.2, ph: r() * 6 }; });
  const tg = (q, k, kl) => { let v = q.a * Math.PI / 180, p = q.b.slice(); const l = [], e = [], m = 12, st = q.L * kl / m; for (let j = 0; j <= m; j++) { const z = j / m, h = q.w * k * 0.5 * Math.pow(1 - z, 0.95) * (1 + 0.22 * Math.sin(z * 5 + q.ph)), nn = [-Math.sin(v), Math.cos(v)]; l.push([p[0] + nn[0] * h, p[1] + nn[1] * h]); e.unshift([p[0] - nn[0] * h, p[1] - nn[1] * h]); p = [p[0] + Math.cos(v) * st, p[1] + Math.sin(v) * st]; v += q.s * 0.16 * Math.sin(z * 4.5 + q.ph); } return smooth([...l, ...e], true, 0.8); };
  const br = Array.from({ length: 81 }, (_, i) => W * 0.42 * (0.8 + 0.3 * Math.sin(i * 0.7 + seed)) * Math.min(1, Math.min(i, 80 - i) / 10 + 0.3)), base = k => { const U = [], V = []; for (let i = 0; i <= 80; i += 5) { const h = br[i] * k, a = c[Math.max(0, i - 1)], b = c[Math.min(80, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; U.push([c[i][0] - (b[1] - a[1]) / l * h, c[i][1] + (b[0] - a[0]) / l * h]); V.unshift([c[i][0] + (b[1] - a[1]) / l * h, c[i][1] - (b[0] - a[0]) / l * h]); } return smooth([...U, ...V], true, 0.8); }, all = (k, kl) => [base(k), ...T.map(q => tg(q, k, kl))];
  const sm = 'M' + seam.map(p => p.map(g).join(',')).join('L'), s0 = seam[0], s1 = seam[seam.length - 1]; C.def(`<clipPath id="${id}f"><path d="${sm}L1300,${s1[1]}L1300,${s0[1]}Z"/></clipPath><clipPath id="${id}i"><path d="${sm}L-100,${s1[1]}L-100,${s0[1]}Z"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#e4f7ff"/><stop offset="0.45" stop-color="#8cccee"/><stop offset="1" stop-color="#3a7eb0"/></linearGradient>`);
  C.raw(`<g clip-path="url(#${id}f)">`); [['#e2872c', 1.6, 1.06, 0.4, 1], ['#a8561a', 1, 1, 0.94], ['#e2872c', 0.76, 0.84, 0.96], ['#ffd27a', 0.46, 0.6, 0.92], ['#fff3cc', 0.22, 0.4, 0.9]].forEach(([col, k, kl, o, fl]) => C.raw(`<g fill="${col}" opacity="${o}"${fl ? ' filter="url(#soft)"' : ''}>${all(k, kl).map(d => `<path d="${d}"/>`).join('')}</g>`)); C.raw('</g>');
  const P1 = all(1, 1); C.raw(`<g clip-path="url(#${id}i)"><g fill="#7ac8ff" opacity="0.4" filter="url(#soft)">${all(1.6, 1.06).map(d => `<path d="${d}"/>`).join('')}</g><g fill="#12304a" stroke="#12304a" stroke-width="7" stroke-linejoin="round">${P1.map(d => `<path d="${d}"/>`).join('')}</g><g opacity="0.95">${P1.map(d => `<path d="${d}" fill="url(#${id}g)"/>`).join('')}</g><g fill="#5aa4d4" opacity="0.5">${all(0.74, 0.86).map(d => `<path d="${d}"/>`).join('')}</g><g fill="#d4f0ff" opacity="0.6">${all(0.42, 0.68).map(d => `<path d="${d}"/>`).join('')}</g><g fill="#ffffff" opacity="0.7">${all(0.14, 0.5).map(d => `<path d="${d}"/>`).join('')}</g>`);
  for (const q of T) { const a = q.a / 57.3, nn = [-Math.sin(a), Math.cos(a)], p = t => [q.b[0] + Math.cos(a) * q.L * t - nn[0] * q.w * 0.3 * (1 - t), q.b[1] + Math.sin(a) * q.L * t - nn[1] * q.w * 0.3 * (1 - t)]; C.raw(`<path d="M${p(0.15).map(g)}L${p(0.55).map(g)}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`); } C.raw(`</g><path d="${sm}" stroke="#fff6d8" stroke-width="3" fill="none" opacity="0"/>`); }
Object.assign(module.exports, { turnBlaze });
function ribD(pts, W, n = 40, jit = 0, seed = 3) { const A = PVr(), r = A.rng11(seed), q = A.curve(pts, n), U = [], V = []; q.forEach((p, i) => { const t = i / n, x = t * (W.length - 1), k = Math.min(W.length - 2, Math.floor(x)), e = x - k, s = e * e * (3 - 2 * e), h = (W[k] + (W[k + 1] - W[k]) * s) * (1 + (r() - 0.5) * jit), a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; U.push([p[0] + m[0] * h, p[1] + m[1] * h]); V.unshift([p[0] - m[0] * h, p[1] - m[1] * h]); }); const e = q[n], b = q[n - 1], l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, h = W[W.length - 1]; return smooth([...U, [e[0] + (e[0] - b[0]) / l * h, e[1] + (e[1] - b[1]) / l * h], ...V], true, 0.8); }
Object.assign(module.exports, { ribD });
function runTo(C, pts, w0, w1, { col = '#8a9c24', rim = '#28300a', lite = '#ecf494', bead = 1.5, lw = 3, seed = 3 } = {}) { const A = PVr(), r = A.rng11(seed), W = [w0, w0 * 0.62 + w1 * 0.3, w1 * 0.8, w1 * 0.72, w1 * 0.9, w1 * bead], q = A.curve(pts, 30); C.raw(`<path d="${ribD(pts, W, 40, 0.16, seed)}" fill="${col}" stroke="${rim}" stroke-width="${lw}" stroke-linejoin="round"/><path d="${smooth(q.slice(2, 27).map((p, i) => [p[0] - w1 * 0.3 + Math.sin(i * 0.7 + seed) * 0.8, p[1]]), false)}" stroke="${lite}" stroke-width="${g(Math.max(1.4, w1 * 0.3))}" fill="none" stroke-linecap="round" opacity="0.75"/>`); }
// flung: a mass of liquid thrown: up / lo are its two long edges from the lip outward; its leading edge is torn. rag: water, a ragged edge going to spray;
// otherwise thick stuff: a few unequal ropes. No fingers of one length, no holes in pairs.
Object.assign(module.exports, { runTo });
function flung(C, up, lo, { seed = 4, body = '#7fb0bc', lite = '#f2fdfd', deep = '#204a58', rag = true, len = 50, m = rag ? 30 : 11, op = 0.86, drops = 60, dmax = 6, slits = 2, tear = rag ? 16 : 6, streaks = 7, reach = 1.6, ew = 3 } = {}) { const A = PVr(), r = A.rng11(seed), n = 26, a = A.curve(up, n), b = A.curve(lo, n), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], tan = q => { const l = Math.hypot(q[n][0] - q[n - 3][0], q[n][1] - q[n - 3][1]) || 1; return [(q[n][0] - q[n - 3][0]) / l, (q[n][1] - q[n - 3][1]) / l]; }, ta = tan(a), tb = tan(b), id = 'fg' + C.id_();
  const wob = (q, s) => q.map((p, i) => { const t = i / n, o = mix(a[i], b[i], 0.5), l = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1, k = t * (rag ? 9 : 6) * (Math.sin(i * 0.9 + s) + (r() - 0.5) * 1.4); return [p[0] + (p[0] - o[0]) / l * k, p[1] + (p[1] - o[1]) / l * k]; }), E = [], tips = []; let last = 0;
  for (let i = 1; i < m; i++) { const t = i / m, p = mix(a[n], b[n], t), d = mix(ta, tb, t), bow = Math.sin(t * Math.PI) * len * 0.35; let k = rag ? len * (Math.pow(r(), 3.2) * 1.3 - 0.18 + (i % 2 ? 0.12 : -0.1)) : (i % 2 ? len * (0.35 + Math.pow(r(), 1.7) * 1.5) : -len * (0.1 + r() * 0.5)); const q = [p[0] + d[0] * (k + bow), p[1] + d[1] * (k + bow) + (k > len * 0.5 ? k * 0.16 : 0)]; if (!rag && i % 2) { const w = Math.hypot(a[n][0] - b[n][0], a[n][1] - b[n][1]) / m * (0.28 + r() * 0.3), nn = [-d[1], d[0]], s = nn[0] * (b[n][0] - a[n][0]) + nn[1] * (b[n][1] - a[n][1]) > 0 ? 1 : -1; E.push([q[0] - nn[0] * w * s, q[1] - nn[1] * w * s], [q[0] + d[0] * w, q[1] + d[1] * w], [q[0] + nn[0] * w * s, q[1] + nn[1] * w * s]); } else E.push(q); if (k > len * 0.3) tips.push([q, d]); }
  const U = wob(a, seed), V = wob(b, seed * 2 + 1), SL = Array.from({ length: slits }, (_, k) => { const t = 0.55 + 0.36 * (k + r()) / Math.max(1, slits), v = 0.2 + 0.6 * ((k * 0.62 + r() * 0.3) % 1), i = Math.round(t * n), c = mix(a[i], b[i], v), c0 = mix(a[i - 2], b[i - 2], v), l = Math.hypot(c[0] - c0[0], c[1] - c0[1]) || 1, d = [(c[0] - c0[0]) / l, (c[1] - c0[1]) / l], L = 16 + r() * 34, w = 2 + r() * 3.4; return smooth([[c[0] - d[0] * L * 0.6, c[1] - d[1] * L * 0.6], [c[0] - d[1] * w, c[1] + d[0] * w], [c[0] + d[0] * L * 0.5, c[1] + d[1] * L * 0.5], [c[0] + d[1] * w * 0.7, c[1] - d[0] * w * 0.7]], true, 0.8); });
  const d = smooth([...U, ...E, ...V.slice().reverse()], true, 0.7) + SL.join(''); C.def(`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${rag ? 0.045 : 0.02}" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${tear}" xChannelSelector="R" yChannelSelector="G"/></filter><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${g(a[4][0])}" y1="${g(a[4][1])}" x2="${g(b[n][0])}" y2="${g(b[n][1])}"><stop offset="0" stop-color="${mixC(body, lite, 0.25)}"/><stop offset="0.5" stop-color="${body}"/><stop offset="1" stop-color="${mixC(body, deep, rag ? 0.2 : 0.45)}"/></linearGradient><clipPath id="${id}c"><path clip-rule="evenodd" d="${d}"/></clipPath>`);
  C.raw(`<g opacity="${op}" filter="url(#${id})"><path fill-rule="evenodd" d="${d}" fill="url(#${id}g)" stroke="${deep}" stroke-width="${ew}" stroke-linejoin="round"/><g clip-path="url(#${id}c)">`); for (let j = 0; j < streaks; j++) { const v0 = 0.08 + 0.84 * (j + r() * 0.8) / streaks, dv = (r() - 0.5) * 0.16, t0 = r() * 0.4, t1 = 0.6 + r() * 0.4, h = 0.012 + Math.pow(r(), 1.6) * 0.06, P1 = [], P2 = []; for (let i = 0; i <= 10; i++) { const t = t0 + (t1 - t0) * i / 10, x = Math.min(n, Math.round(t * n)), z = h * Math.sin(Math.PI * i / 10), v = v0 + dv * t; P1.push(mix(a[x], b[x], v - z)); P2.unshift(mix(a[x], b[x], v + z)); } C.raw(`<path d="${smooth([...P1, ...P2], true, 0.8)}" fill="${j % 3 === 1 ? deep : lite}" opacity="${g(j % 3 === 1 ? 0.32 : 0.36 + r() * 0.3)}"/>`); } C.raw('</g></g>');
  const D = []; for (let i = 0; i < drops; i++) { const t = r(), p = mix(a[n], b[n], t), dd = mix(ta, tb, t), k = len * (0.2 + Math.pow(r(), 1.8) * reach * 1.6), z = 0.9 + Math.pow(r(), 2.6) * dmax * (1 - k / (len * 6)); D.push([p[0] + dd[0] * k + (r() - 0.5) * 22, p[1] + dd[1] * k + (r() - 0.5) * 22 + k * k * 0.0012, z, Math.atan2(dd[1], dd[0]) + (r() - 0.5) * 0.7, 1.2 + r() * 0.5]); } gobs(C, D, { body, lite, deep, seed: seed + 3 }); return { d }; }
// foamEdge: broken water: a torn white band along pts, W its half widths, fine flecks thrown off it to side sd. Never round beads.
Object.assign(module.exports, { flung });
function foamEdge(C, pts, W, { seed = 4, n = 90, sd = 1, spread = 26, op = 0.92 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'fe' + C.id_(), q = A.curve(pts, 50); C.def(`<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="4" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter>`); C.raw(`<g opacity="${op}" filter="url(#${id})"><path d="${ribD(pts, W, 40, 0.9, seed)}" fill="#b9dbe2"/><path d="${ribD(pts, W.map(w => w * 0.6), 40, 1.2, seed + 1)}" fill="#ffffff"/></g>`); let d = ''; for (let i = 0; i < n; i++) { const j = Math.floor(r() * 50), a = q[j], b = q[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = sd * Math.pow(r(), 1.5) * spread * (r() < 0.8 ? 1 : -0.6), z = 0.6 + r() * r() * 2; d += `M${g(a[0] - (b[1] - a[1]) / l * k)},${g(a[1] + (b[0] - a[0]) / l * k)}l${g(z * 1.6)},${g(-z * 0.5)}l${g(z * 0.4)},${g(z * 1.1)}l${g(-z * 1.8)},${g(z * 0.3)}Z`; } C.raw(`<path d="${d}" fill="#f6ffff" opacity="0.9"/>`); }
// potPiece: a piece of a turned pot (prof as lathe): the wall between heights h and round from u0 to u1, broken edges, its clay thickness showing. B: where the
// whole pot's base stood; off: how far this piece has gone from its own place, a: how far it has turned. All pieces of one prof read as one pot.
Object.assign(module.exports, { foamEdge });
function potPiece(C, B, off, a, prof, [h0, h1], [u0, u1], { k = 1, seed = 3, col = '#9a5e3a', dark = '#2a130a', lite = '#eeb488', inner = '#3a1c10', clay = '#d89a6c', jag = 8, t = 8, side = 1, lx = -1, e = 0.24, bands = [], glow = null, n = 34, mouth = null } = {}) { const r = PVr().rng11(seed), H = prof[prof.length - 1][0], L = lathe(C, [0, 0], prof, { draw: false, e }), c0 = L.at((h0 + h1) / 2, (u0 + u1) / 2), whole = u0 <= -1 && u1 >= 1, wd = u1 - u0, brk = h => { const o = [0]; while (o[o.length - 1] < 1) o.push(o[o.length - 1] + (0.12 + r() * 0.24) / Math.max(0.7, wd)); const m = o[o.length - 1]; let y = 0; return o.map(v => { y = y * 0.35 + (r() - 0.5) * 2.6 * jag; return [Math.min(1, v / m), h + y]; }); }, pg = []; if (h0 > 0) for (const [v, h] of brk(h0)) pg.push(L.at(h, u0 + wd * v)); else for (let i = 0; i <= 12; i++) pg.push(L.at(0, u0 + wd * i / 12)); if (u1 < 1) for (let i = 1; i < 3; i++) { const h = h0 + (h1 - h0) * (i + (r() - 0.5) * 0.6) / 3; pg.push(L.at(h, u1 + (r() - 0.5) * 0.3)); } else for (let i = 1; i < 8; i++) pg.push(L.at(h0 + (h1 - h0) * i / 8, 1)); if (h1 >= H) for (let i = 0; i <= 12; i++) pg.push(L.back(H, u1 - wd * i / 12)); else for (const [v, h] of brk(h1)) pg.push(L.at(h, u1 - wd * v)); if (u0 <= -1) for (let i = 7; i > 0; i--) pg.push(L.at(h0 + (h1 - h0) * i / 8, -1)); else for (let i = 2; i > 0; i--) { const h = h0 + (h1 - h0) * (i + (r() - 0.5) * 0.6) / 3; pg.push(L.at(h, u0 + (r() - 0.5) * 0.3)); }
  const d = 'M' + pg.map(p => p.map(g).join(',')).join('L') + 'Z', id = 'pp' + C.id_(); C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C.raw(`<g transform="translate(${g(B[0] + c0[0] * k + off[0])},${g(B[1] + c0[1] * k + off[1])}) rotate(${a}) scale(${k}) translate(${g(-c0[0])},${g(-c0[1])})">`);
  if (whole && h1 < H) { const q = L.back(h1, 0), w = L.at(h1, 0), R = L.rAt(h1); C.raw(`<ellipse cx="0" cy="${g((q[1] + w[1]) / 2)}" rx="${g(R)}" ry="${g((w[1] - q[1]) / 2 + 3)}" fill="${glow || inner}" stroke="${INK}" stroke-width="4"/>`); } else if (!whole) C.raw(`<path d="${d}" fill="${inner}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" transform="translate(${side * t},${t * 0.7})"/>`);
  C.raw(`<g clip-path="url(#${id})">`); lathe(C, [0, 0], prof, { e, lx, col, dark, lite, n, w: 4, rough: false, top: h1 >= H ? 'open' : 'none', inside: mouth || inner }); for (const [h, c1, w1] of bands) if (h > h0 && h < h1) C.raw(`<path d="M${L.ring(h).map(p => p.map(g).join(',')).join('L')}" stroke="${c1}" stroke-width="${w1}" fill="none" opacity="0.85"/>`); C.raw(`<path d="${d}" fill="none" stroke="${clay}" stroke-width="${whole ? 7 : 9}" stroke-linejoin="round"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`); }
// hotSkin: glowing metal: shapes (paths) as one mass, a dull red skin at every edge, orange within, a yellow and white heart (eroded inward)
Object.assign(module.exports, { potPiece });
function hotSkin(C, paths, { r = [4, 10, 17] } = {}) { const id = 'hs' + C.id_(); C.def(`<filter id="${id}" filterUnits="userSpaceOnUse" x="-50" y="-50" width="1220" height="720"><feFlood flood-color="#7a200c" result="f0"/><feComposite in="f0" in2="SourceAlpha" operator="in" result="s0"/>${[['#dd5f1c', r[0], 1.6], ['#ffae3c', r[1], 3], ['#fff0b4', r[2], 4]].map(([c, q, b], i) => `<feMorphology in="SourceAlpha" operator="erode" radius="${q}" result="e${i}"/><feGaussianBlur in="e${i}" stdDeviation="${b}" result="b${i}"/><feFlood flood-color="${c}" result="c${i}"/><feComposite in="c${i}" in2="b${i}" operator="in" result="s${i + 1}"/>`).join('')}<feMerge><feMergeNode in="s0"/><feMergeNode in="s1"/><feMergeNode in="s2"/><feMergeNode in="s3"/></feMerge></filter>`); C.raw(`<g opacity="0.5" fill="#ff8a20" filter="url(#soft)">${paths.map(d => `<path d="${d}" stroke="#ff8a20" stroke-width="12"/>`).join('')}</g><g>${paths.map(d => `<path d="${d}" fill="#2a0c06" stroke="#2a0c06" stroke-width="5" stroke-linejoin="round"/>`).join('')}</g><g filter="url(#${id})">${paths.map(d => `<path d="${d}" fill="#000"/>`).join('')}</g>`); }
// fireTrail: fire running along a line: W its half widths along it (uneven), tongues given one by one [t, angle, length, width]; stops as blazeAlong
Object.assign(module.exports, { hotSkin });
function fireTrail(C, pts, W, tongues, stops, { seed = 4 } = {}) { const A = PVr(), c = A.curve(pts, 80), id = 'ft' + C.id_(), a0 = c[0], a1 = c[80]; [1, 2, 3, 4].forEach(k => C.def(`<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="${g(a0[0])}" y1="${g(a0[1])}" x2="${g(a1[0])}" y2="${g(a1[1])}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[k]}"/>`).join('')}</linearGradient>`)); const tg = ([t, deg, L, w], k, kl, i) => { let v = deg / 57.3, p = c[Math.round(t * 80)].slice(); p = [p[0] - Math.cos(v) * w * 0.3, p[1] - Math.sin(v) * w * 0.3]; const l = [], e = [], m = 12, st = L * kl / m; for (let j = 0; j <= m; j++) { const z = j / m, h = w * k * 0.5 * Math.pow(1 - z, 0.8) * (1 + 0.2 * Math.sin(z * 5 + i)); l.push([p[0] - Math.sin(v) * h, p[1] + Math.cos(v) * h]); e.unshift([p[0] + Math.sin(v) * h, p[1] - Math.cos(v) * h]); p = [p[0] + Math.cos(v) * st, p[1] + Math.sin(v) * st]; v += 0.13 * Math.sin(z * 4.6 + i * 2.1); } return smooth([...l, ...e], true, 0.8); }; const lay = (i, k, kl, o, fl) => C.raw(`<g fill="url(#${id}${i})" opacity="${o}"${fl ? ' filter="url(#soft)"' : ''}><path d="${ribD(pts, W.map(w => w * k), 40, 0.3, seed)}"/>${tongues.map((q, j) => `<path d="${tg(q, k, kl, j)}"/>`).join('')}</g>`); lay(2, 1.8, 1.08, 0.4, true); lay(1, 1, 1, 0.95); lay(2, 0.86, 0.92, 0.96); lay(3, 0.55, 0.66, 0.92); lay(4, 0.24, 0.42, 0.9); }
// burntCloth: flat scorched places in cloth, each burnt through in the middle to a paler cloth below, the hole's frayed edge still glowing. list [x, y, rx, ry, turn]
Object.assign(module.exports, { fireTrail });
function burntCloth(C, list, { seed = 4, under = '#4a3826' } = {}) { const r = PVr().rng11(seed), id = 'bc' + C.id_(); C.def(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter>`); for (const [x, y, rx, ry, a = 0] of list) { const q = k => smooth(Array.from({ length: 11 }, (_, i) => { const t = i / 11 * 6.2832, z = k * (0.84 + r() * 0.3); return [Math.cos(t) * rx * z, Math.sin(t) * ry * z]; }), true, 0.9), h = q(0.66), c = id + g(x).replace('.', ''); C.def(`<clipPath id="${c}"><path d="${h}"/></clipPath>`); C.raw(`<g transform="translate(${x},${y}) rotate(${a})"><path d="${q(1.5)}" fill="#6a4626" opacity="0.5" filter="url(#soft)"/><g filter="url(#${id})"><path d="${q(1.12)}" fill="#241308"/><path d="${h}" fill="#ff7a1e" stroke="#ff7a1e" stroke-width="9" opacity="0.6"/><path d="${h}" fill="${under}" stroke="#ffc060" stroke-width="3.6"/><g clip-path="url(#${c})">${Array.from({ length: 9 }, (_, i) => `<path d="M${-rx},${g(-ry + i * ry * 0.26)}L${rx},${g(-ry + i * ry * 0.26 + ry * 0.14)}" stroke="#2c1f13" stroke-width="2.4" opacity="0.6"/>`).join('')}<path d="${h}" fill="none" stroke="#120a05" stroke-width="13" opacity="0.5" transform="translate(3,6)"/></g></g></g>`); } }
// hairStone: a bezoar as it is: a round ball of matted hair grown into stone: wads of hair lying every way, dull stone showing between. No rings.
Object.assign(module.exports, { burntCloth });
function hairStone(C, p, R, { seed = 5, stain = -1 } = {}) { const A = PVr(), r = A.rng11(seed), id = 'hz' + C.id_(), d = smooth(Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 6.2832, k = R * (0.96 + r() * 0.08); return [Math.cos(t) * k, Math.sin(t) * k * 1.02]; }), true, 0.95); C.def(`<radialGradient id="${id}" cx="0.62" cy="0.26" r="0.86"><stop offset="0" stop-color="#a08e72"/><stop offset="0.45" stop-color="#6a5a44"/><stop offset="1" stop-color="#1c150e"/></radialGradient><clipPath id="${id}c"><path d="${d}"/></clipPath><radialGradient id="${id}s" cx="${stain < 0 ? 0.02 : 0.98}" cy="0.5" r="0.62"><stop offset="0" stop-color="#6fb52c" stop-opacity="0.95"/><stop offset="0.5" stop-color="#4c8420" stop-opacity="0.7"/><stop offset="1" stop-color="#3a6418" stop-opacity="0"/></radialGradient>`);
  const lock = (c, a, L, n, w) => { let s = ''; for (let i = 0; i < n; i++) { const o = (i - n / 2) * w, b = (r() - 0.5) * 0.5, x = c[0] - Math.sin(a) * o, y = c[1] + Math.cos(a) * o, l = L * (0.7 + r() * 0.5); s += `M${g(x)},${g(y)}q${g(Math.cos(a + b) * l * 0.5 - Math.sin(a) * 5)},${g(Math.sin(a + b) * l * 0.5 + Math.cos(a) * 5)} ${g(Math.cos(a + b * 1.6) * l)},${g(Math.sin(a + b * 1.6) * l)}`; } return s; };
  C.raw(`<g transform="translate(${g(p[0])},${g(p[1])})">`); let o = ''; for (let i = 0; i < 34; i++) { const t = r() * 6.2832; o += lock([Math.cos(t) * R * 0.9, Math.sin(t) * R * 0.92], t + (r() - 0.5) * 1.8, R * 0.26, 3, 3); } C.raw(`<path d="${o}" stroke="#1a130c" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="${o}" stroke="#7a684e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/><g clip-path="url(#${id}c)">`);
  for (const [x, y, k] of [[0.42, -0.34, 0.27], [0.1, 0.42, 0.23], [0.62, 0.3, 0.19], [-0.3, -0.42, 0.2]]) { const q = smooth(Array.from({ length: 7 }, (_, i) => { const t = i / 7 * 6.28, z = R * k * (0.75 + r() * 0.5); return [x * R + Math.cos(t) * z * 1.25, y * R + Math.sin(t) * z * 0.85]; }), true, 0.55); C.raw(`<path d="${q}" fill="#8f8a7c" stroke="#2a231a" stroke-width="3"/><path d="M${g(x * R - R * k * 0.7)},${g(y * R - R * k * 0.3)}l${g(R * k * 0.7)},${g(-R * k * 0.26)}l${g(R * k * 0.6)},${g(R * k * 0.1)}" stroke="#d8d2be" stroke-width="2.4" fill="none" opacity="0.6"/>`); }
  for (let i = 0; i < 46; i++) { const t = r() * 6.2832, k = Math.sqrt(r()) * R * 0.98, c = [Math.cos(t) * k, Math.sin(t) * k], a = (c[0] * 0.021 + c[1] * 0.013 + r() * 1.5) * 2.2, s = lock(c, a, R * 0.36, 6, 2.6); C.raw(`<path d="${s}" stroke="#1c140c" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.75"/><path d="${s}" stroke="${['#8a7656', '#b09a74', '#6a583e', '#c8b490'][i % 4]}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.85"/>`); }
  C.raw(`<rect x="${-R * 1.1}" y="${-R * 1.1}" width="${R * 2.2}" height="${R * 2.2}" fill="url(#${id}s)"/><ellipse cx="${g(-R * 0.1)}" cy="${g(R * 0.9)}" rx="${R}" ry="${g(R * 0.5)}" fill="#0c0805" opacity="0.5" filter="url(#soft)"/></g>`); const M = { col: '#6a5a34', dark: '#1a140a', lite: '#d8c890', w: 3, bands: 8 }; for (const [x0, x1, y1] of [[-0.3, -0.94, -0.12], [0.02, 0.1, -0.34], [0.32, 0.96, -0.16]]) tube(C, [[x0 * R, -R * 1.08], [(x0 * 0.4 + x1 * 0.72) * R, -R * 0.84], [x1 * R, y1 * R - R * 0.2], [x1 * R * 0.93, y1 * R + R * 0.1]], R * 0.17, R * 0.05, M); lathe(C, [0, -R * 0.98], [[0, R * 0.42], [R * 0.12, R * 0.38], [R * 0.2, R * 0.14]], Object.assign({}, M, { n: 18, rough: false })); C.raw(`<circle cx="0" cy="${g(-R * 1.3)}" r="${g(R * 0.12)}" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="0" cy="${g(-R * 1.3)}" r="${g(R * 0.12)}" fill="none" stroke="#c8b888" stroke-width="4.6"/></g>`); return [p[0], p[1] - R * 1.42]; }
// wormSpray: a stem of wormwood: feathery grey leaves cut into fine narrow lobes twice over, small nodding flower beads near the tip
Object.assign(module.exports, { hairStone });
function wormSpray(C, a, b, { seed = 3, w = 1 } = {}) { const r = PVr().rng11(seed), L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = PVr().curve([a, [(a[0] + b[0]) / 2 + (r() - 0.5) * L * 0.14, (a[1] + b[1]) / 2 + (r() - 0.5) * L * 0.14], b], 30); let st = '', lf = '', bd = ''; const leaf = (p, v, l) => { let s = `M${p.map(g)}l${g(Math.cos(v) * l)},${g(Math.sin(v) * l)}`; for (let j = 1; j < 6; j++) { const t = j / 6, c = [p[0] + Math.cos(v) * l * t, p[1] + Math.sin(v) * l * t]; for (const k of [-1, 1]) { const u = v + k * (0.62 + r() * 0.24), m = l * 0.42 * (1 - t * 0.6), e = [c[0] + Math.cos(u) * m, c[1] + Math.sin(u) * m]; s += `M${c.map(g)}L${e.map(g)}`; if (l > 20) for (const z of [-1, 1]) { const f0 = [c[0] + Math.cos(u) * m * 0.5, c[1] + Math.sin(u) * m * 0.5], x = u + z * 0.7; s += `M${f0.map(g)}l${g(Math.cos(x) * m * 0.42)},${g(Math.sin(x) * m * 0.42)}`; } } } return s; }; st = smooth(q, false); for (let i = 5; i < 30; i += 2) { const p = q[i], v = Math.atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0]), l = L * (0.3 - 0.17 * i / 30) * (0.8 + r() * 0.4); lf += leaf(p, v + (i % 4 === 1 ? 1 : -1) * (0.7 + r() * 0.35), l); } lf += leaf(q[29], Math.atan2(b[1] - q[26][1], b[0] - q[26][0]), L * 0.15); C.raw(`<path d="${st}" stroke="#262c20" stroke-width="${g(6 * w)}" fill="none" stroke-linecap="round"/><path d="${lf}" stroke="#262c20" stroke-width="${g(5.4 * w)}" fill="none" stroke-linecap="round"/><path d="${st}" stroke="#8a9880" stroke-width="${g(3 * w)}" fill="none"/><path d="${lf}" stroke="${['#a3b09c', '#b9c4b0', '#8f9d8a'][seed % 3]}" stroke-width="${g(2.6 * w)}" fill="none" stroke-linecap="round"/><path d="${lf}" stroke="#eef4e8" stroke-width="${g(0.9 * w)}" fill="none" stroke-linecap="round" opacity="0.5" transform="translate(-0.7,-0.9)"/>`); for (let i = 17; i < 30; i += 2) C.raw(`<ellipse cx="${g(q[i][0] + (r() - 0.5) * 12)}" cy="${g(q[i][1] + 5 + r() * 5)}" rx="2.8" ry="3.2" fill="#d8cc7c" stroke="#3a3818" stroke-width="1.2"/>`); }
// brokenString: a string of falling liquid from p to y1: thin, uneven, soon broken into long and round drops with gaps. kind 'w' | 'o' (burning oil)
Object.assign(module.exports, { wormSpray });
function brokenString(C, p, y1, w, kind, { seed = 3, at = 0.4, drift = 0 } = {}) { const r = PVr().rng11(seed), H = y1 - p[1], P1 = kind === 'o' ? { body: '#f0932c', lite: '#fff2b8', deep: '#8a3208' } : { body: '#86c0d6', lite: '#f4feff', deep: '#1e4a5c' }, X = t => p[0] + drift * t * t + Math.sin(t * 5 + seed) * 3.4; if (kind === 'o') PVr().halo(C, [X(at), p[1] + H * at], H * 0.34, 0.5, '#ff8a30'); const W = [w * 0.5, w * (0.5 + r() * 0.12), w * 0.42, w * (0.52 + r() * 0.2), w * 0.36, w * (0.42 + r() * 0.12), w * 0.2, 0.8], q = [0, 0.33, 0.66, 1].map(z => [X(at * z), p[1] + H * at * z]), G = []; C.raw(`<path d="${ribD(q, W, 30, 0.12, seed)}" fill="${P1.body}" stroke="${P1.deep}" stroke-width="2"/><path d="${smooth(q.map(z => [z[0] - w * 0.16, z[1] + 2]).slice(0, 3), false)}" stroke="${P1.lite}" stroke-width="${g(w * 0.3)}" fill="none" stroke-linecap="round" opacity="0.85"/>`); let t = at + 0.04 + r() * 0.05; while (t < 1) { const z = w * (0.28 + r() * 0.62), l = r() < 0.4 ? 2 + r() * 1.2 : 1.2; G.push([X(t) + (r() - 0.5) * 7, p[1] + H * t, z, 1.57, l]); t += (z * l * 1.3 + 6 + r() * 26) / H; } gobs(C, G, Object.assign({ seed }, P1)); return [X(1), y1]; }
Object.assign(module.exports, { brokenString });
// coat: thick wet stuff lying on something: its body and runs (closed paths) as one mass: no lines between them, lit from above, one or two glosses. No spots.
function coat(C, paths, gloss = [], { col = '#7e8c60', dark = '#1a2414', lite = '#e4ecb8', lw = 3.4, dy = 11 } = {}) { const id = 'ct' + C.id_(); C.def(`<clipPath id="${id}">${paths.map(d => `<path d="${d}"/>`).join('')}</clipPath>`); C.raw(paths.map(d => `<path d="${d}" fill="${dark}" stroke="${dark}" stroke-width="${lw * 2}" stroke-linejoin="round"/>`).join('') + paths.map(d => `<path d="${d}" fill="${mixC(col, dark, 0.38)}"/>`).join('') + `<g clip-path="url(#${id})"><g filter="url(#soft)" transform="translate(4,${-dy})">${paths.map(d => `<path d="${d}" fill="${col}"/>`).join('')}</g>${gloss.map(([q, w]) => `<path d="${smooth(q, false)}" stroke="${lite}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.62"/>`).join('')}</g>`); }
Object.assign(module.exports, { coat });
