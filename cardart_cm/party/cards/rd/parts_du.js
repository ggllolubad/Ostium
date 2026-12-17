'use strict';
// Duelist batch helpers (du). Only what the shared parts lack: holding a library object in the duelist rig's fist along
// the hand's own axis, a twisted rope or cord, steel-on-steel sparks, a motion smear for a quick step.
const K = require('./r2kit'), P = require('./r2parts'), CK = require('../card_kit');
const { f, smooth, poly, INK } = K;
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

// the fist of a duelist probe: the grip point and the axis a straight held thing runs along (the rig's own rapier for the
// near hand, its dagger for the far hand), so a pinned object leaves the fist the way the rig's own weapon does
function grip(R, side = 'n') { const w = side === 'n' ? 'rapier' : 'dagger', g = R.J(w), t = R.tip(w), u = norm([t[0] - g[0], t[1] - g[1]]); return { g, u, ang: deg(u) }; }
// pin a library object with image point gI on card point g and image point eI along angle ang, L px away (flip-safe)
function pinAlong(C, id, gI, eI, g, ang, L, { flip = false, filter = 'url(#fig)', clip, op } = {}) {
  const v = [(eI[0] - gI[0]) * (flip ? -1 : 1), eI[1] - gI[1]], li = Math.hypot(v[0], v[1]), a = ang - deg(v), s = L / li;
  pin(C, id, gI, g, a, s, { flip, filter, clip, op }); return { a, s, at: q => P.pinAt(gI, g, a, s, q, flip) };
}
// P.pin with the scale written to four places (P.pin rounds it to one, which shrinks a small prop by up to a quarter)
function pin(C, id, ip, cp, a = 0, s = 1, { flip = false, filter, clip, op = 1 } = {}) {
  C._pins = C._pins || {}; const ref = 'pin_' + id;
  if (!C._pins[id]) { C._pins[id] = 1; const fs = require('fs'), b = fs.readFileSync('/home/claude/ostium/build/emblem2/_objcut/' + id + '.png'), w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    C.def(`<image id="${ref}" href="data:image/png;base64,${b.toString('base64')}" x="0" y="0" width="${w}" height="${h}"/>`); }
  const sc = (flip ? -s : s).toFixed(4), s4 = s.toFixed(4);
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}${op < 1 ? ` opacity="${op}"` : ''}><g transform="translate(${f(cp[0])},${f(cp[1])}) rotate(${a.toFixed(2)}) scale(${sc},${s4}) translate(${f(-ip[0])},${f(-ip[1])})"${filter ? ` filter="${filter}"` : ''}><use href="#${ref}"/></g></g>`);
}
// draw in a pinned image's own pixel frame, at full precision
function inImg(C, ip, cp, a, s, fn, flip = false) { C.g(`translate(${f(cp[0])},${f(cp[1])}) rotate(${a.toFixed(2)}) scale(${(flip ? -s : s).toFixed(4)},${s.toFixed(4)}) translate(${f(-ip[0])},${f(-ip[1])})`, fn); }
// hold a library object in the fist: grip gI in the fist, eI (its point, head or far end) along the hand's axis turned
// by off degrees. Draw it before the hero so the fingers close over the grip.
function hold(C, R, side, id, gI, eI, L, o = {}) { const G = grip(R, side); return pinAlong(C, id, gI, eI, o.at || G.g, G.ang + (o.off || 0), L, o); }

// a rope or cord along pts: inked edge, a base, a shaded underside, a lit strand, and the lay of its twist
function rope(C, pts, w = 12, { col = '#b8955e', dark = '#5a4024', lite = '#ecd6a4', res = 12, taut = false } = {}) {
  const Pp = CK.catmull(pts, res), N = CK.normals(Pp), d = 'M' + Pp.map(q => `${f(q[0])},${f(q[1])}`).join('L');
  C.line(d, { w: w + 5, col: INK }); C.line(d, { w, col });
  C.line('M' + Pp.map((q, i) => `${f(q[0] + N[i][0] * w * 0.22)},${f(q[1] + N[i][1] * w * 0.22)}`).join('L'), { w: w * 0.42, col: dark, op: 0.7 });
  C.line('M' + Pp.map((q, i) => `${f(q[0] - N[i][0] * w * 0.22)},${f(q[1] - N[i][1] * w * 0.22)}`).join('L'), { w: Math.max(1.2, w * 0.16), col: lite, op: 0.8 });
  // the lay: short diagonal strokes at an even spacing along the length
  let acc = 0, step = w * 0.85;
  for (let i = 1; i < Pp.length; i++) { const a = Pp[i - 1], b = Pp[i], seg = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!seg) continue; const t = [(b[0] - a[0]) / seg, (b[1] - a[1]) / seg], n = N[i];
    for (acc += seg; acc >= step; acc -= step) { const k = 1 - acc / seg, q = [a[0] + (b[0] - a[0]) * Math.max(0, k), a[1] + (b[1] - a[1]) * Math.max(0, k)];
      C.line(`M${f(q[0] + n[0] * w * 0.5 - t[0] * w * 0.35)},${f(q[1] + n[1] * w * 0.5 - t[1] * w * 0.35)}L${f(q[0] - n[0] * w * 0.5 + t[0] * w * 0.35)},${f(q[1] - n[1] * w * 0.5 + t[1] * w * 0.35)}`, { w: Math.max(1.2, w * 0.14), col: INK, op: 0.75 }); } }
  return Pp;
}
// sparks thrown off a contact: many short white-hot streaks of uneven length flying out along dir (spread radians),
// each tapering to its tail and bending a little as it falls, orange at the tail; loose motes; a star of a flash at the
// contact. Drawn raw so the grit pass does not dull them.
function sparks(C, p, dir, { n = 26, R = 110, spread = 1.0, w = 3 } = {}) {
  // thin white-hot streaks, each a tapered hair of light with a small bright head, an orange glow under it; never a
  // wedge (wedges read as darts)
  const a0 = Math.atan2(dir[1], dir[0]);
  C.glow(p[0], p[1], R * 0.5, '#ffb860', 0.8);
  for (let i = 0; i < n; i++) { const a = a0 + (C.r() + C.r() - 1) * spread, k = Math.pow(C.r(), 1.3), d0 = 6 + k * R * 0.9, len = R * (0.1 + C.r() * 0.26) * (1 - k * 0.5), g = 0.0016 * R;
    const tail = [p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0 + g * d0 * 0.3], mid = [p[0] + Math.cos(a) * (d0 + len * 0.5), p[1] + Math.sin(a) * (d0 + len * 0.5) + g * (d0 + len * 0.5) * 0.4], head = [p[0] + Math.cos(a) * (d0 + len), p[1] + Math.sin(a) * (d0 + len) + g * (d0 + len) * 0.6], ww = w * (0.28 + C.r() * 0.3);
    const d = `M${f(tail[0])},${f(tail[1])}Q${f(mid[0])},${f(mid[1])} ${f(head[0])},${f(head[1])}`;
    C.raw(`<path d="${d}" fill="none" stroke="#ff9a30" stroke-width="${f(ww * 2.6)}" stroke-linecap="round" opacity="0.35"/><path d="${d}" fill="none" stroke="#fff2c0" stroke-width="${f(ww)}" stroke-linecap="round"/><circle cx="${f(head[0])}" cy="${f(head[1])}" r="${f(ww * 0.9)}" fill="#fffbe8"/>`); }
  for (let i = 0; i < 10; i++) { const a = a0 + (C.r() - 0.5) * spread * 2.6, d = R * (0.3 + C.r() * 1.0); C.raw(`<circle cx="${f(p[0] + Math.cos(a) * d)}" cy="${f(p[1] + Math.sin(a) * d)}" r="${f(0.8 + C.r() * 1.4)}" fill="#ffe2a0" opacity="${f(0.6 + C.r() * 0.4)}"/>`); }
  C.raw(`<path d="M${f(p[0] - 16)},${f(p[1])}Q${f(p[0])},${f(p[1] - 2.4)} ${f(p[0] + 16)},${f(p[1])}Q${f(p[0])},${f(p[1] + 2.4)} ${f(p[0] - 16)},${f(p[1])}Z" fill="#fff8e0"/><path d="M${f(p[0])},${f(p[1] - 12)}Q${f(p[0] + 2.2)},${f(p[1])} ${f(p[0])},${f(p[1] + 12)}Q${f(p[0] - 2.2)},${f(p[1])} ${f(p[0])},${f(p[1] - 12)}Z" fill="#fff8e0"/>`);
}
// dust kicked up off the floor at p by a foot pushing off toward dir: low ragged puffs and a few grit flecks
function dust(C, p, dir = [-1, 0], { w = 60, h = 70, col = '#b8a890', shade = '#4a3e30' } = {}) {
  P.puffs(C, p, h, { w, n: 4, drift: dir[0] * 0.8, col, shade, op: 0.6 });
  for (let i = 0; i < 8; i++) { const a = Math.atan2(-0.6, dir[0]) + (C.r() - 0.5) * 1.2, d = 20 + C.r() * w * 1.2; P.chip(C, [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d * 0.6], C.r() * 360, 0.25 + C.r() * 0.25, '#8a7a62'); }
}
module.exports = { grip, pinAlong, pin, inImg, hold, rope, sparks, dust, deg, norm };
// put a foe so that a point of it (pick(m) on a foe measured at h 500, feet at the origin) lands on target, its feet on
// the floor at y feet: the foe's height is solved for that, so the foe meets the act rather than the act the foe
function foeTo(C, pose, pick, target, { feet = 612, o = {} } = {}) { const hy = require('./hy');
  const m = hy.foe(C, pose, Object.assign({}, o, { at: [0, 0], h: 500, measure: true })), q = pick(m), h = Math.round((target[1] - feet) * 500 / q[1]);
  return hy.foe(C, pose, Object.assign({}, o, { h, at: [target[0] - q[0] * h / 500, feet] })); }
module.exports.foeTo = foeTo;
// the cross-section of a rig bone at fraction t along it (from its joint toward the next): the axis point, the unit
// axis, the normal, and how far the drawn limb reaches either side of the axis there (read off the rig's own polygons)
function section(R, bone, next, t, { band = 10 } = {}) {
  const a = R.J(bone), b = R.J(next), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], c = [a[0] + u[0] * L * t, a[1] + u[1] * L * t];
  let lo = 0, hi = 0; for (const q of R.pts(bone)) { const d = [q[0] - c[0], q[1] - c[1]], al = d[0] * u[0] + d[1] * u[1], nn = d[0] * n[0] + d[1] * n[1]; if (Math.abs(al) < band) { lo = Math.min(lo, nn); hi = Math.max(hi, nn); } }
  return { c, u, n, lo, hi, L };
}
// a linen band bound tight round a limb at a section: a strip across it from edge to edge, bowed a little round the
// limb's curve, shaded on its under side, the bound edges creased; returns the band's ends and middle
function band(C, S, w = 20, { col = '#d8ccb0', bow = 5, over = 3 } = {}) {
  const { c, u, n } = S, lo = S.lo - over, hi = S.hi + over, P2 = (al, nn) => [c[0] + u[0] * al + n[0] * nn, c[1] + u[1] * al + n[1] * nn];
  const side = k => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, nn = lo + (hi - lo) * t, al = k * w / 2 + Math.sin(Math.PI * t) * bow; pts.push(P2(al, nn)); } return pts; };
  const A = side(-1), B = side(1), d = poly([...A, ...B.reverse()]);
  const shade = poly([...side(-1).slice(5), ...side(1).slice(5).reverse()]);
  C.cel(d, col, { w: 3.5, shadow: shade, hatch: 0.15, light: poly([...side(-1).slice(0, 3), ...side(1).slice(0, 3).reverse()]) });
  for (let i = 1; i < 4; i++) { const t = i / 4, nn = lo + (hi - lo) * t; C.line(`M${f(P2(-w / 2 + 2 + Math.sin(Math.PI * t) * bow, nn)[0])},${f(P2(-w / 2 + 2 + Math.sin(Math.PI * t) * bow, nn)[1])}L${f(P2(w / 2 - 2 + Math.sin(Math.PI * t) * bow, nn + 3)[0])},${f(P2(w / 2 - 2 + Math.sin(Math.PI * t) * bow, nn + 3)[1])}`, { w: 1.4, col: INK, op: 0.4 }); }
  return { P2, lo, hi, mid: P2(bow, (lo + hi) / 2) };
}
module.exports.section = section; module.exports.band = band;
// a run of blood along a path (where it follows a limb or a surface): wet and tapering, dark rim, a lit streak down its
// middle, a bead swelling at its end with a catch-light (the same make as P.blood's runs)
function bloodRun(C, pts, w0 = 7, w1 = 4, { bead = true, fill = '#6a0a06', edge = '#240302', lite = '#e0604a', glint = '#f4d8d0' } = {}) {
  const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (0.85 + 0.3 * Math.sin(t * 11)); A.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); });
  C.raw(`<path d="${CK.pathD([...A, ...B.reverse()], true)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/><path d="M${Pp.map(q => `${f(q[0] - 1)},${f(q[1] - 1)}`).join('L')}" fill="none" stroke="${lite}" stroke-width="${f(w1 * 0.5)}" opacity="0.8"/>`);
  const e = Pp[Pp.length - 1], r = w1 * 1.1;
  if (bead) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1] + r * 0.6)}" r="${f(r)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/><circle cx="${f(e[0] - r * 0.35)}" cy="${f(e[1] + r * 0.3)}" r="${f(r * 0.35)}" fill="${glint}" opacity="0.8"/>`);
  return Pp;
}
module.exports.bloodRun = bloodRun;
// draw only some bones of a rig again, over what has been drawn since (a fist closing over a stick laid on the body):
// the same pose and placement as the probe, the same figure filter
function only(C, cls, pose, { at, scale = 1, rot, hide = [] }, bones) { const { rigFig } = require('./rig'), hy = require('./hy'); if (rot == null) rot = { attack: 4, skill: -3, power: 0 }[hy.typeOf(C.cardId)] || 0; return rigFig(C, cls, pose, { at, scale, rot, hide, only: bones, filter: 'url(#fig)' }); }
module.exports.only = only;
// the outline of a pinned library object on the card (from edges.json: top, right, bottom, left in turn), for a pin
// returned by pinAlong / hold
function outline(id, pin, { inset = 3 } = {}) { const M = K.meta(id), s = pin.s, c = pin.at([M.w / 2, M.h / 2]), h = M.h * s;
  return [...P.edge(id, c, h, pin.a, 'top', 0, 1, { inset }), ...P.edge(id, c, h, pin.a, 'right', 0, 1, { inset }), ...P.edge(id, c, h, pin.a, 'bottom', 0, 1, { inset }).reverse(), ...P.edge(id, c, h, pin.a, 'left', 0, 1, { inset }).reverse()]; }
// a polygon cut by a level line: the part below y (liquid settling in a vessel lies flat)
function below(poly0, y) { const out = []; for (let i = 0; i < poly0.length; i++) { const a = poly0[i], b = poly0[(i + 1) % poly0.length], ia = a[1] >= y, ib = b[1] >= y;
  if (ia) out.push(a); if (ia !== ib) { const t = (y - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, y]); } } return out; }
module.exports.outline = outline; module.exports.below = below;
// is point p inside polygon pg
function inside(p, pg) { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const a = pg[i], b = pg[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
// a fresh cut opened along a path: a lit slash, not a red stroke: pale ragged lips catching the light, a dark wet
// gape between them, blood welling at its low end with a glossy bead
function gash(C, pts, w = 10, { well = true } = {}) { const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = [], A2 = [], B2 = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), j = 0.8 + 0.4 * C.r(), ww = (w * Math.sin(Math.PI * t) + 1.5) * j; A.push([q[0] + N[i][0] * (ww / 2 + 2.5), q[1] + N[i][1] * (ww / 2 + 2.5)]); B.push([q[0] - N[i][0] * (ww / 2 + 2.5), q[1] - N[i][1] * (ww / 2 + 2.5)]); A2.push([q[0] + N[i][0] * ww * 0.35, q[1] + N[i][1] * ww * 0.35]); B2.push([q[0] - N[i][0] * ww * 0.35, q[1] - N[i][1] * ww * 0.35]); });
  C.raw(`<path d="${CK.pathD([...A, ...B.slice().reverse()], true)}" fill="#d8a890" stroke="#1a0302" stroke-width="1.6"/><path d="${CK.pathD([...A2, ...B2.slice().reverse()], true)}" fill="#3a0604"/><path d="M${A.slice(1, -1).map(q => `${f(q[0])},${f(q[1])}`).join('L')}" fill="none" stroke="#f8e4d4" stroke-width="1.6" opacity="0.9"/>`);
  if (well) { const lo = Pp.reduce((m, q) => q[1] > m[1] ? q : m, Pp[0]); P.blood(C, [lo[0], lo[1] + 2], Math.max(4, w * 0.45), { runs: 1, run: w * 3, fleck: 0 }); }
  return Pp; }
// the surface of a liquid filling a vessel's mouth (an ellipse in the frame it is drawn in): a darker shadowed band under
// the near rim, a meniscus highlight along the far edge, and a broken ripple or two; a drip can be added over the lip
function surface(C2, cx, cy, rx, ry, { fill = '#7a0c08', deep = '#3a0402', lite = '#f0b8a8', rot = 0 } = {}) { const r = C2.r;
  C2.raw(`<g transform="rotate(${rot} ${f(cx)} ${f(cy)})"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"/>` +
    `<path d="M${f(cx - rx)},${f(cy)}A${f(rx)},${f(ry)} 0 0,0 ${f(cx + rx)},${f(cy)}A${f(rx * 0.96)},${f(ry * 0.7)} 0 0,1 ${f(cx - rx)},${f(cy)}Z" fill="${deep}" opacity="0.7"/>` +
    `<path d="M${f(cx - rx * 0.86)},${f(cy - ry * 0.42)}A${f(rx * 0.9)},${f(ry * 0.88)} 0 0,1 ${f(cx + rx * 0.7)},${f(cy - ry * 0.62)}" fill="none" stroke="${lite}" stroke-width="${f(Math.max(3, ry * 0.08))}" stroke-linecap="round" opacity="0.75"/>` +
    `<path d="M${f(cx - rx * 0.3)},${f(cy + ry * 0.1)}q${f(rx * 0.12)},${f(-ry * 0.12)} ${f(rx * 0.26)},${f(-ry * 0.02)}M${f(cx + rx * 0.12)},${f(cy + ry * 0.28)}q${f(rx * 0.1)},${f(-ry * 0.1)} ${f(rx * 0.2)},0" fill="none" stroke="${lite}" stroke-width="${f(Math.max(2, ry * 0.05))}" stroke-linecap="round" opacity="0.5"/></g>`); }
module.exports.inside = inside; module.exports.gash = gash; module.exports.surface = surface;
// a drop of blood in flight along v: P.bloodDrop turned so its tail trails back along its path
function flyDrop(C, p, v, r) { const th = Math.atan2(-v[0], v[1]) * 180 / Math.PI; P.at(C, p, th, 1, C2 => P.bloodDrop(C2, [0, 0], r)); }
// a thrown spray of blood: from the source along a fan of rising and falling paths to each landing point, a mist of
// soft red puffs near the source thinning out along the fan, and droplets of many sizes strung along each path,
// fewer and finer toward its end; lands: [[x, y, weight], ...]
function spray(C, src, lands, { lift = 60, mist = true } = {}) {
  // per landing point: a slung ribbon of blood running out from the source and thinning, 3 to 5 droplets of varied size
  // flying ahead and beside it, and a soft red mist near the source
  const path = (b, t, l) => [src[0] + (b[0] - src[0]) * t, src[1] + (b[1] - src[1]) * t - Math.sin(Math.PI * t) * l];
  if (mist) for (const [x, y, k] of lands) for (const t of [0.08, 0.2, 0.34]) { const q = path([x, y], t, lift); P.puffs(C, [q[0], q[1] + 16], 24, { w: 40 * (1 - t) * (0.6 + k * 0.4), n: 3, drift: 0.3, col: '#b4402e', shade: '#3a0806', op: 0.45 * (1 - t) }); }
  for (const [x, y, k] of lands) { const l = lift * (0.8 + 0.4 * C.r()), pts = []; for (let i = 0; i <= 10; i++) pts.push(path([x, y], 0.03 + 0.8 * i / 10, l));
    pour(C, pts, 9 * k + 3, 2.5, { drops: 2 });
    const nd = 3 + Math.floor(C.r() * 3); for (let i = 0; i < nd; i++) { const t = 0.55 + 0.4 * (i + C.r()) / nd, q = path([x, y], t, l), q2 = path([x, y], t + 0.02, l), r = (3 + C.r() * 5) * (0.6 + 0.4 * k);
      flyDrop(C, [q[0] + (C.r() - 0.5) * 26, q[1] + (C.r() - 0.5) * 26], [q2[0] - q[0], q2[1] - q[1]], r); } }
}
module.exports.flyDrop = flyDrop; module.exports.spray = spray;
// the duelist rig mirrored (facing left): a probe for placing things and draw() to put it on the card lit by the
// figure filter; the rig's own joints, bones and tips come back already mirrored
function mirrored(C, cls, pose, { at, scale = 1, hide = [] } = {}) { const { rigFig } = require('./rig'), { Card } = require('./kit');
  const R = rigFig(new Card('x', { back: false }), cls, pose, { at, scale, hide, mirror: true });
  R.draw = () => K.lit(C, () => rigFig(C, cls, pose, { at, scale, hide, mirror: true, filter: 'url(#fig)' })); return R; }
// a chain along pts: oval links, every other one seen edge on, iron with an ink edge and a lit side
function chain(C, pts, { r = 11 } = {}) { const Pp = CK.catmull(pts, 16); let acc = 0, k = 0;
  for (let i = 1; i < Pp.length; i++) { const a = Pp[i - 1], b = Pp[i], seg = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += seg; if (acc < r * 1.5) continue; acc = 0; k++;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    P.at(C, b, ang, 1, C2 => { if (k % 2) C2.raw(`<ellipse cx="0" cy="0" rx="${r}" ry="${r * 0.55}" fill="none" stroke="${INK}" stroke-width="${r * 0.7}"/><ellipse cx="0" cy="0" rx="${r}" ry="${r * 0.55}" fill="none" stroke="#8a8e94" stroke-width="${r * 0.36}"/><path d="M${-r * 0.6},${-r * 0.45}A${r},${r * 0.55} 0 0,1 ${r * 0.6},${-r * 0.45}" fill="none" stroke="#d8dce0" stroke-width="1.6"/>`);
      else C2.raw(`<rect x="${-r}" y="-3" width="${2 * r}" height="6" rx="3" fill="#6e7278" stroke="${INK}" stroke-width="2.5"/>`); }); } }
module.exports.mirrored = mirrored; module.exports.chain = chain;
// a poured or flung stream of liquid (never a tube): it thins and swells unevenly along its fall, twists (its one lit
// edge changing sides), its leading end ragged, breaking into a few drawn-out drops before the last of it lands;
// cols: fill, edge (a fine darker line, not an ink pipe), lite
function pour(C, pts, w0, w1, { fill = '#7a0c08', edge = '#3a0402', lite = '#d8604a', brk = 0.82, drops = 3 } = {}) {
  const Pp = CK.catmull(pts, 14), N = CK.normals(Pp), n = Pp.length, cut = Math.floor(n * brk), A = [], B = [];
  const nz = []; let v = 0; for (let i = 0; i < n; i++) { v = v * 0.7 + (C.r() - 0.5) * 0.6; nz.push(v); }
  for (let i = 0; i < cut; i++) { const t = i / (n - 1), w = Math.max(1.2, (w0 + (w1 - w0) * t) * (0.8 + nz[i] + 0.25 * Math.sin(t * 17))), sk = 0.25 * Math.sin(t * 9 + 1) * w;
    A.push([Pp[i][0] + N[i][0] * (w / 2 + sk), Pp[i][1] + N[i][1] * (w / 2 + sk)]); B.push([Pp[i][0] - N[i][0] * (w / 2 - sk), Pp[i][1] - N[i][1] * (w / 2 - sk)]); }
  // the ragged leading end: the body pinches to a tongue
  const e = Pp[cut], d = CK.pathD([...A, e, ...B.reverse()], true);
  C.raw(`<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="1.2" stroke-linejoin="round"/>`);
  // the lit edge, on one side then the other as the stream twists, in broken lengths
  for (let k = 0; k < 3; k++) { const i0 = Math.floor(cut * (0.05 + k * 0.3)), i1 = Math.floor(cut * (0.22 + k * 0.3)), sg = k % 2 ? -1 : 1, q = [];
    for (let i = i0; i < i1; i++) { const t = i / (n - 1), w = (w0 + (w1 - w0) * t) * 0.28; q.push([Pp[i][0] + N[i][0] * w * sg, Pp[i][1] + N[i][1] * w * sg]); }
    if (q.length > 1) C.raw(`<path d="M${q.map(p => `${f(p[0])},${f(p[1])}`).join('L')}" fill="none" stroke="${lite}" stroke-width="${f(Math.max(1.2, w1 * 0.35))}" stroke-linecap="round" opacity="0.8"/>`); }
  // the break: drawn-out drops strung after the tongue, smaller as they go, then the last landing
  for (let k = 0; k < drops; k++) { const i = Math.min(n - 1, cut + Math.round((n - 1 - cut) * (k + 0.6) / drops)), q = Pp[i], i2 = Math.max(0, i - 1), u = [q[0] - Pp[i2][0], q[1] - Pp[i2][1]], r = Math.max(2.2, w1 * (0.55 - k * 0.1));
    const th = Math.atan2(u[1], u[0]) * 180 / Math.PI; P.at(C, q, th, 1, C2 => C2.raw(`<path d="M${f(-r * 2.4)},0C${f(-r)},${f(-r * 0.7)} ${f(r)},${f(-r)} ${f(r)},0C${f(r)},${f(r)} ${f(-r)},${f(r * 0.7)} ${f(-r * 2.4)},0Z" fill="${fill}" stroke="${edge}" stroke-width="1"/><circle cx="${f(r * 0.2)}" cy="${f(-r * 0.35)}" r="${f(r * 0.3)}" fill="${lite}" opacity="0.8"/>`)); }
  return Pp;
}
// where a stream lands in a pool: a broken crown of a few drops jumping up and a ragged dark dent, not rings
function landing(C, p, { fill = '#7a0c08', edge = '#3a0402', lite = '#e08070', w = 30 } = {}) {
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, p, w * 0.5, 9, 0.5, 0.35), true)}" fill="${edge}" opacity="0.55"/>`);
  for (const [dx, h, r] of [[-w * 0.5, w * 0.7, 3.2], [-w * 0.1, w * 1.1, 2.6], [w * 0.35, w * 0.8, 3.6], [w * 0.7, w * 0.45, 2.2]]) { const q = [p[0] + dx, p[1] - h];
    C.raw(`<path d="M${f(p[0] + dx * 0.4)},${f(p[1] - 2)}Q${f(q[0])},${f(q[1] + h * 0.4)} ${f(q[0])},${f(q[1] + r)}" stroke="${fill}" stroke-width="${f(r * 0.8)}" fill="none" stroke-linecap="round"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${fill}" stroke="${edge}" stroke-width="1"/><circle cx="${f(q[0] - r * 0.3)}" cy="${f(q[1] - r * 0.3)}" r="${f(r * 0.3)}" fill="${lite}"/>`); }
}
module.exports.pour = pour; module.exports.landing = landing;

// ---- re-pass helpers (2026-12-11, the measured method): everything laid on a foe or a cut-out is placed from the
// foe's own drawn outline or the cut-out's traced features, never from an offset
const CMDIR = '/home/claude/cardart_cm';
// the foe's silhouette as hy.foe draws it (kit.smooth through F.outline at tension 0.75), as a dense polygon
function foePoly(F, n = 8) { const pts = F.outline, m = pts.length, t = 0.75, out = [], Pn = i => pts[(i + m) % m];
  for (let i = 0; i < m; i++) { const p0 = Pn(i - 1), p1 = Pn(i), p2 = Pn(i + 1), p3 = Pn(i + 2), c1 = [p1[0] + (p2[0] - p0[0]) / 6 * t, p1[1] + (p2[1] - p0[1]) / 6 * t], c2 = [p2[0] - (p3[0] - p1[0]) / 6 * t, p2[1] - (p3[1] - p1[1]) / 6 * t];
    for (let k = 0; k < n; k++) { const u = k / n, v = 1 - u; out.push([v * v * v * p1[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p2[0], v * v * v * p1[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p2[1]]); } }
  return out; }
// where a level line at y crosses a polygon: [xmin, xmax] (null if it misses)
function spanAt(pg, y) { const xs = []; for (let i = 0; i < pg.length; i++) { const a = pg[i], b = pg[(i + 1) % pg.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return xs.length ? [Math.min(...xs), Math.max(...xs)] : null; }
// a point ON a foe's body at height y: t = 0 on the edge that faces the heroes, 1 on its back edge
function onFoe(F, y, t = 0.5) { const sp = spanAt(F._poly || (F._poly = foePoly(F)), y); if (!sp) return null; const [a, b] = F.facing < 0 ? sp : [sp[1], sp[0]]; return [a + (b - a) * t, y]; }
// the foe's near arm as drawn (hy.foe's capsules: radius 24 at the elbow, 18 at the wrist, in foe units): its axis,
// its upward normal, and points on its axis, its top edge and its under edge at fraction t from elbow to wrist
function foeArm(F) { const e = F.elbow, w = F.hand, L = Math.hypot(w[0] - e[0], w[1] - e[1]), u = [(w[0] - e[0]) / L, (w[1] - e[1]) / L]; let n = [-u[1], u[0]]; if (n[1] > 0) n = [-n[0], -n[1]];
  const r = t => (24 + (18 - 24) * t) * F.s, c = t => [e[0] + u[0] * L * t, e[1] + u[1] * L * t];
  return { e, w, u, n, L, r, c, top: (t, k = 1) => { const q = c(t); return [q[0] + n[0] * r(t) * k, q[1] + n[1] * r(t) * k]; }, bot: (t, k = 1) => { const q = c(t); return [q[0] - n[0] * r(t) * k, q[1] - n[1] * r(t) * k]; } }; }
// a traced feature of a cut-out (trace/<id>.json), in image pixels
const feats = id => require(`${CMDIR}/trace/${id}.json`);
// a floor pool of blood seen from the side: wide and low, ragged, dark rim, wet middle, a long catch-light
function pool(C, p, rx = 40, ry = 9) { const pts = [], n = 18; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 0.82 + 0.3 * C.r(); pts.push([p[0] + Math.cos(a) * rx * k, p[1] + Math.sin(a) * ry * k]); }
  const d = smooth(pts, true, 0.9), d2 = smooth(pts.map(q => [p[0] + (q[0] - p[0]) * 0.72 - rx * 0.04, p[1] + (q[1] - p[1]) * 0.6 - ry * 0.12]), true, 0.9);
  C.raw(`<path d="${d}" fill="#4e0604" stroke="#240302" stroke-width="1.8"/><path d="${d2}" fill="#8e140c" opacity="0.9"/><path d="M${f(p[0] - rx * 0.55)},${f(p[1] - ry * 0.3)}Q${f(p[0] - rx * 0.2)},${f(p[1] - ry * 0.62)} ${f(p[0] + rx * 0.15)},${f(p[1] - ry * 0.42)}" fill="none" stroke="#f4d0c6" stroke-width="${f(Math.max(1.6, ry * 0.22))}" stroke-linecap="round" opacity="0.8"/>`); }
// a glint of light caught on a point: a soft bloom, one long thin ray and one short one across it (a drawn catch-light)
function glint(C, p, R = 22, a = -20) { C.glow(p[0], p[1], R * 1.3, '#fff0c8', 0.7);
  P.at(C, p, a, 1, C2 => C2.raw(`<path d="M${-R},0Q0,-2.2 ${R},0Q0,2.2 ${-R},0Z" fill="#fff8e6"/><path d="M0,${-R * 0.55}Q1.8,0 0,${R * 0.55}Q-1.8,0 0,${-R * 0.55}Z" fill="#fff8e6"/><circle cx="0" cy="0" r="2.6" fill="#ffffff"/>`)); }
module.exports.foePoly = foePoly; module.exports.spanAt = spanAt; module.exports.onFoe = onFoe; module.exports.foeArm = foeArm; module.exports.feats = feats; module.exports.pool = pool; module.exports.glint = glint;
// a gorged leech along pts (sucker end first): a fat soft body, narrow at the neck behind a round sucker, fattest
// two thirds of the way down, a blunt tail; dark olive-black and wet: a paler olive belly along one side, fine rings
// across it, a long glossy highlight down its back with a second short one, a thin pale edge so it stands off dark
// blood. W = its greatest width. Returns its edges and centre path.
function leech(C, pts, W = 16, { tailIn = false } = {}) { const Pp = CK.catmull(pts, 12), N = CK.normals(Pp), n = Pp.length, A = [], B = [], M = [];
  const wOf = t => W * (0.34 + 0.66 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, 0.1 + t * 0.94), 1.45)), 0.75)) * (t > 0.92 ? Math.sqrt(Math.max(0.08, (1 - t) / 0.08)) : 1);
  Pp.forEach((q, i) => { const t = i / (n - 1), w = wOf(t) / 2; A.push([q[0] + N[i][0] * w, q[1] + N[i][1] * w]); B.push([q[0] - N[i][0] * w, q[1] - N[i][1] * w]); M.push([q[0] - N[i][0] * w * 0.5, q[1] - N[i][1] * w * 0.5]); });
  const d = CK.pathD([...A, ...B.slice().reverse()], true), cid = 'lc' + C.id_(), off = (k, a, b) => A.slice(a, b).map((q, i) => { const j = a + i, w = wOf(j / (n - 1)); return `${f(q[0] - N[j][0] * w * k)},${f(q[1] - N[j][1] * w * k)}`; }).join('L');
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  let s = `<path d="${d}" fill="none" stroke="#cdbf9a" stroke-width="5.4" stroke-linejoin="round" opacity="0.5"/><path d="${d}" fill="#1e2114" stroke="#0c0a06" stroke-width="2.8" stroke-linejoin="round"/><g clip-path="url(#${cid})">`;
  s += `<path d="${CK.pathD([...M, ...B.slice().reverse()], true)}" fill="#4a4c2c" opacity="0.9"/>`;
  let acc = 0; for (let i = 2; i < n - 2; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); if (acc < Math.max(4, W * 0.2)) continue; acc = 0; const w = wOf(i / (n - 1)) / 2, u = [-N[i][1], N[i][0]];
    s += `<path d="M${f(A[i][0])},${f(A[i][1])}Q${f(Pp[i][0] + u[0] * w * 0.4)},${f(Pp[i][1] + u[1] * w * 0.4)} ${f(B[i][0])},${f(B[i][1])}" fill="none" stroke="#0c0a06" stroke-width="${f(Math.max(1, W * 0.045))}" opacity="0.55"/>`; }
  s += `<path d="M${off(0.2, Math.round(n * 0.2), Math.round(n * 0.78))}" fill="none" stroke="#dfe6bc" stroke-width="${f(Math.max(1.8, W * 0.12))}" stroke-linecap="round" opacity="0.85"/><path d="M${off(0.36, Math.round(n * 0.5), Math.round(n * 0.66))}" fill="none" stroke="#ffffff" stroke-width="${f(Math.max(1.2, W * 0.06))}" stroke-linecap="round" opacity="0.7"/>`;
  s += '</g>';
  // the sucker: a round disc at the head end, a paler ring on it
  const h = Pp[0], hr = Math.max(wOf(0) * 0.66, W * 0.26); s += `<ellipse cx="${f(h[0])}" cy="${f(h[1])}" rx="${f(hr)}" ry="${f(hr * 0.86)}" fill="#3a3a26" stroke="#0c0a06" stroke-width="2.2"/><ellipse cx="${f(h[0])}" cy="${f(h[1])}" rx="${f(hr * 0.5)}" ry="${f(hr * 0.42)}" fill="none" stroke="#8c8a5c" stroke-width="1.4" opacity="0.9"/>`;
  C.raw(s);
  // its tail gone into a liquid: a broken ripple round where it enters
  if (tailIn) { const e = Pp[n - 1], rw = W * 0.8; C.raw(`<path d="M${f(e[0] - rw)},${f(e[1] - 1)}Q${f(e[0])},${f(e[1] - rw * 0.42)} ${f(e[0] + rw)},${f(e[1] - 1)}" fill="none" stroke="#e8a898" stroke-width="2" stroke-linecap="round" opacity="0.7"/><path d="M${f(e[0] - rw * 1.1)},${f(e[1] + 2)}Q${f(e[0])},${f(e[1] + rw * 0.5)} ${f(e[0] + rw * 1.1)},${f(e[1] + 2)}Q${f(e[0])},${f(e[1] + rw * 0.2)} ${f(e[0] - rw * 1.1)},${f(e[1] + 2)}Z" fill="#7a0c08"/><path d="M${f(e[0] - rw * 1.3)},${f(e[1] + 3)}Q${f(e[0])},${f(e[1] + rw * 0.62)} ${f(e[0] + rw * 1.3)},${f(e[1] + 3)}" fill="none" stroke="#3a0402" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`); }
  return { A, B, Pp }; }
module.exports.leech = leech;
// blood standing in a vessel: poly is the liquid's real outline on the card (a traced face). Dark where the near wall
// shades it, a lighter wet middle, a meniscus glint along the far edge, a broken ripple; inked edge
function bloodFace(C, poly0, { ripple = true } = {}) { const q = CK.catmull(poly0.concat([poly0[0]]), 3).slice(0, -1), c = q.reduce((s2, p) => [s2[0] + p[0] / q.length, s2[1] + p[1] / q.length], [0, 0]);
  const xs = q.map(p => p[0]), ys = q.map(p => p[1]), W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys), dd = pp => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
  const cid = 'bf' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${dd(q)}"/></clipPath>`);
  const inner = (k, dx, dy) => q.map(p => [c[0] + (p[0] - c[0]) * k + dx, c[1] + (p[1] - c[1]) * k + dy]);
  let s = `<path d="${dd(q)}" fill="#4a0604"/><path d="${dd(inner(0.9, -W * 0.02, -H * 0.1))}" fill="#7a0c08"/><path d="${dd(inner(0.52, -W * 0.1, -H * 0.12))}" fill="#96180e" opacity="0.7"/>`;
  s += `<path d="M${f(c[0] - W * 0.36)},${f(c[1] - H * 0.2)}Q${f(c[0] - W * 0.1)},${f(c[1] - H * 0.42)} ${f(c[0] + W * 0.2)},${f(c[1] - H * 0.36)}" fill="none" stroke="#f0b8a8" stroke-width="${f(Math.max(2, H * 0.07))}" stroke-linecap="round" opacity="0.75"/>`;
  if (ripple) s += `<path d="M${f(c[0] - W * 0.16)},${f(c[1] + H * 0.14)}q${f(W * 0.07)},${f(-H * 0.1)} ${f(W * 0.15)},${f(-H * 0.02)}M${f(c[0] + W * 0.08)},${f(c[1] + H * 0.26)}q${f(W * 0.06)},${f(-H * 0.08)} ${f(W * 0.12)},0" fill="none" stroke="#e09080" stroke-width="${f(Math.max(1.4, H * 0.045))}" stroke-linecap="round" opacity="0.55"/>`;
  C.raw(`<g clip-path="url(#${cid})">${s}</g><path d="${dd(q)}" fill="none" stroke="#240302" stroke-width="2"/>`); return { c, W, H }; }
module.exports.bloodFace = bloodFace;
// place a foe so that its drawn front edge at height y lies at x (measured from its own outline first), feet on the floor
function foeEdgeAt(C, pose, x, y, { h = 480, feet = 612, o = {} } = {}) { const hy = require('./hy');
  const m = hy.foe(C, pose, Object.assign({}, o, { at: [0, feet], h, measure: true })), sp = spanAt(foePoly(m), y); return hy.foe(C, pose, Object.assign({}, o, { h, at: [x - sp[0], feet] })); }
module.exports.foeEdgeAt = foeEdgeAt;
// pin a cut-out clipped to a polygon of its own image (a traced region), the figure halo drawn round the clipped
// shape (the clip sits inside the filter, so the halo is not cut square)
function pinClip(C, id, ip, cp, a, s, polyI, { flip = false } = {}) { pin(C, id, [0, 0], [-9999, -9999], 0, 0.01); const cid = 'pc' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="M${polyI.map(q => `${f(q[0])},${f(q[1])}`).join('L')}Z"/></clipPath>`);
  C.raw(`<g filter="url(#fig)"><g transform="translate(${f(cp[0])},${f(cp[1])}) rotate(${(+a).toFixed(2)}) scale(${(flip ? -s : s).toFixed(4)},${(+s).toFixed(4)}) translate(${f(-ip[0])},${f(-ip[1])})"><g clip-path="url(#${cid})"><use href="#pin_${id}"/></g></g></g>`); }
module.exports.pinClip = pinClip;
// the convex outline of a set of points (a rig bone's drawn polygons), clockwise on the card from its topmost point
function hull(pts) { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const h = lo.slice(0, -1).concat(up.slice(0, -1)); let it = 0; h.forEach((q, i) => { if (q[1] < h[it][1]) it = i; }); const r = h.slice(it).concat(h.slice(0, it));
  // make it run clockwise on screen (y down): rightwards from the top
  return r.length > 2 && r[1][0] < r[0][0] ? [r[0]].concat(r.slice(1).reverse()) : r; }
// a path along a closed outline from its first point, dist px round it (dir +1 clockwise, -1 the other way), each
// point moved inset px toward the outline's centre
function along(outline, dist, dir = 1, inset = 4, step = 6) { const n = outline.length, c = outline.reduce((s2, q) => [s2[0] + q[0] / n, s2[1] + q[1] / n], [0, 0]), out = []; let i = 0, cur = outline[0], left = dist, acc = step;
  const push = q => { const d = [c[0] - q[0], c[1] - q[1]], l = Math.hypot(d[0], d[1]) || 1; out.push([q[0] + d[0] / l * inset, q[1] + d[1] / l * inset]); }; push(cur);
  for (let k = 0; k < n && left > 0; k++) { const j = ((i + dir) % n + n) % n, nx = outline[j], seg = Math.hypot(nx[0] - cur[0], nx[1] - cur[1]); let used = 0;
    while (used < seg && left > 0) { const st = Math.min(acc, seg - used, left); used += st; left -= st; acc -= st; if (acc <= 0 || left <= 0) { push([cur[0] + (nx[0] - cur[0]) * used / seg, cur[1] + (nx[1] - cur[1]) * used / seg]); acc = step; } }
    cur = nx; i = j; }
  return out; }
module.exports.hull = hull; module.exports.along = along;
// where an upright line at x crosses a polygon: the ys, top to bottom
function crossX(pg, x) { const ys = []; for (let i = 0; i < pg.length; i++) { const a = pg[i], b = pg[(i + 1) % pg.length]; if ((a[0] > x) !== (b[0] > x)) ys.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return ys.sort((p, q) => p - q); }
module.exports.crossX = crossX;
// a flung sheet of liquid leaving a vessel's mouth: it starts across the whole mouth (the chord A..B, measured), wide
// and heavy at the lip, and tears into one tongue per target, each thinning along its own arc toward its target and
// breaking into a few drops short of it. The tongues are drawn as one body (every edge stroked first, then every
// fill, so only the outline of the whole sheet shows), then shaded: a dark heavy belly near the lip, a lit streak
// down each tongue. hits: [{ p, lift }] ordered from A's side to B's side. Returns each tongue's centre path.
function sheet(C, A, B, axis, hits, { fill = '#7a0c08', edge = '#2a0302', deep = '#4a0604', lite = '#e06a52', reach = 0.8, drops = 3 } = {}) {
  const n = hits.length, r = C.r, out = [], polys = [], cores = [], W = Math.hypot(B[0] - A[0], B[1] - A[1]);
  hits.forEach((h, k) => { const a = [A[0] + (B[0] - A[0]) * k / n, A[1] + (B[1] - A[1]) * k / n], b = [A[0] + (B[0] - A[0]) * (k + 1) / n, A[1] + (B[1] - A[1]) * (k + 1) / n], o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const dist = Math.hypot(h.p[0] - o[0], h.p[1] - o[1]), c1 = [o[0] + axis[0] * dist * 0.42, o[1] + axis[1] * dist * 0.42 - h.lift * 0.35], c2 = [h.p[0] - (h.p[0] - o[0]) * 0.3, h.p[1] - h.lift * 0.9 - dist * 0.08];
    const N = 40, Pp = []; for (let i = 0; i <= N; i++) { const t = i / N, v = 1 - t; Pp.push([v * v * v * o[0] + 3 * v * v * t * c1[0] + 3 * v * t * t * c2[0] + t * t * t * h.p[0], v * v * v * o[1] + 3 * v * v * t * c1[1] + 3 * v * t * t * c2[1] + t * t * t * h.p[1]]); }
    const Nn = CK.normals(Pp), cut = Math.round(N * reach), w0 = W / n * 1.12, L = [], Rr = [], core = []; let nz = 0;
    // the chord's own direction, signed like the path's normal, so the tongue's root lies exactly along the lip
    const ch = norm([b[0] - a[0], b[1] - a[1]]), sg = ch[0] * Nn[0][0] + ch[1] * Nn[0][1] < 0 ? -1 : 1, cn = [ch[0] * sg, ch[1] * sg];
    for (let i = 0; i <= cut; i++) { const t = i / cut; nz = nz * 0.6 + (r() - 0.5) * 0.5; const w = Math.max(1.4, w0 * Math.pow(1 - t, 1.25) * (1 + (i > 2 ? nz : 0) + 0.12 * Math.sin(t * 15 + k)) + 1.5), mix = Math.min(1, t / 0.16), nn = [cn[0] * (1 - mix) + Nn[i][0] * mix, cn[1] * (1 - mix) + Nn[i][1] * mix], sk = 0.18 * Math.sin(t * 8 + k * 2) * w * mix;
      L.push([Pp[i][0] + nn[0] * (w / 2 + sk), Pp[i][1] + nn[1] * (w / 2 + sk)]); Rr.push([Pp[i][0] - nn[0] * (w / 2 - sk), Pp[i][1] - nn[1] * (w / 2 - sk)]); core.push([Pp[i][0] + nn[0] * w * 0.2, Pp[i][1] + nn[1] * w * 0.2, w]); }
    polys.push(CK.pathD([...L, ...Rr.reverse()], true)); cores.push(core); out.push({ Pp, cut, N }); });
  let s = ''; for (const d of polys) s += `<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>`; for (const d of polys) s += `<path d="${d}" fill="${fill}"/>`;
  // the heavy belly at the lip: darker along the under side of the whole root
  const root = []; for (let k = 0; k < n; k++) { const c = cores[k]; root.push(c[Math.round(c.length * 0.1)]); }
  s += `<path d="M${f(B[0])},${f(B[1])}L${cores[n - 1].slice(0, Math.round(cores[n - 1].length * 0.34)).map(q => `${f(q[0] - (q[0] - B[0]) * 0.0)},${f(q[1] + q[2] * 0.12)}`).join('L')}" fill="none" stroke="${deep}" stroke-width="${f(W / n * 0.42)}" stroke-linecap="round" opacity="0.6"/>`;
  cores.forEach((c, k) => { const i0 = Math.round(c.length * 0.06), i1 = Math.round(c.length * 0.62), i2 = Math.round(c.length * 0.7), i3 = Math.round(c.length * 0.9);
    s += `<path d="M${c.slice(i0, i1).map(q => `${f(q[0])},${f(q[1])}`).join('L')}" fill="none" stroke="${lite}" stroke-width="${f(Math.max(1.6, W / n * 0.1))}" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M${c.slice(i2, i3).map(q => `${f(q[0] - (q[2] * 0.3))},${f(q[1] - q[2] * 0.2)}`).join('L')}" fill="none" stroke="${lite}" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>`; });
  C.raw(s);
  // each tongue's ragged end breaks into drawn-out drops that carry on to its target
  out.forEach((o, k) => { for (let j = 0; j < drops; j++) { const i = Math.min(o.N, o.cut + 1 + Math.round((o.N - o.cut - 1) * (j + 0.5 + 0.3 * (r() - 0.5)) / drops)), q = o.Pp[i], q0 = o.Pp[i - 1], rr = (4.2 - j * 0.7) * (0.8 + 0.5 * r());
    flyDrop(C, [q[0] + (r() - 0.5) * 6, q[1] + (r() - 0.5) * 6], [q[0] - q0[0], q[1] - q0[1]], rr); }
    const m = o.Pp[Math.round(o.cut * 0.55)], m0 = o.Pp[Math.round(o.cut * 0.55) - 1], nrm = norm([-(m[1] - m0[1]), m[0] - m0[0]]), sd = k === 0 ? 1 : k === n - 1 ? -1 : (r() < 0.5 ? 1 : -1);
    flyDrop(C, [m[0] + nrm[0] * sd * (12 + r() * 10), m[1] + nrm[1] * sd * (12 + r() * 10)], [m[0] - m0[0] + nrm[0] * sd * 0.4, m[1] - m0[1] + nrm[1] * sd * 0.4], 2.6 + r() * 1.6); });
  return out; }
module.exports.sheet = sheet;
