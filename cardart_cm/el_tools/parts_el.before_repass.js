'use strict';
// Elementalist batch helpers (el). The elementalist's hands, the six inks, sigils drawn as brush ink, wet ink blots,
// and parts of a library cut-out. Nothing here draws a body part: hands come from the hero rig.
const K = require('./r2kit'), P = require('./r2parts'), CK = require('../card_kit'), { hy, f, smooth, poly, INK } = K;

// the six inks, from the game's element colours (element_fx COL): body, lit (its core), dark edge; glow for light
const FXC = require('../element_fx').COL;
const INKC = {};
for (const [k, g] of Object.entries({ fire: '#ff8a3a', frost: '#cfeeff', lightning: '#ffe890', water: '#6aa8e0', toxin: '#b8e060', void: '#a070e0' })) INKC[k] = { body: FXC[k].body, lit: FXC[k].core, dark: FXC[k].dark, glow: g };
INKC.void.dark = '#140a1e'; INKC.frost.body = '#bcd6e2'; INKC.lightning.body = '#d8c060'; INKC.water.body = '#2a62a4'; INKC.fire.body = '#d0602a';
// the near arm let fall: hanging at the side, the hand at the hip (so no idle hand floats by the face)
const HANG = { upperarm_n: 10, forearm_n: 100, hand_n: 20 };

// the elementalist, posed and lit; the course sign over the palm hidden unless asked for
function hero(C, pose, at, scale, o = {}) {
  const hide = o.hide || ['sign'], key = o.key || 'elementalist';
  const R = hy.heroProbe(C, key, pose, Object.assign({ at, scale, hand: o.hand || 'hand_n' }, o, { hide }));
  R.put = () => K.lit(C, () => R.draw(), o.lit || {});
  // draw only some bones again, on top of a prop held in front of the body, so the fist closes over its grip
  R.over = (bones = ['hand_f']) => K.lit(C, () => require('./rig').rigFig(C, key, pose, { at, scale, rot: o.rot != null ? o.rot : C.tilt, hide, only: bones, filter: 'url(#fig)' }), o.lit || {});
  // the far hand's fist: the point a held shaft passes through, and the shaft's line through it (thumb side first)
  const pf = R.h.J.hand_f.pivot;
  R.grip = (dx = 0, dy = 0) => R.P('hand_f', [pf[0] + 27 + dx, pf[1] - 8 + dy]);
  R.gripAxis = (lean = 0) => { const k = lean * Math.PI / 180, a = R.P('hand_f', [pf[0] + 27 + Math.sin(k) * 30, pf[1] - 8 - Math.cos(k) * 30]), b = R.P('hand_f', [pf[0] + 27 - Math.sin(k) * 30, pf[1] - 8 + Math.cos(k) * 30]), l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; };
  // the far arm's pose search: the hand_f angle that turns the held shaft's thumb end to point along angle ang (deg)
  R.aim = null;
  // the near hand's fingertips (cupped open hand, inked tips): thumb green, index red, middle pale blue, ring yellow,
  // little blue
  const pn = R.h.J.hand_n.pivot, TIPS = { thumb: [-14, -26], index: [15, -32], middle: [25, -25], ring: [30, -16], little: [33, -5] };
  R.tipOf = k => R.P('hand_n', [pn[0] + TIPS[k][0], pn[1] + TIPS[k][1]]);
  R.palm = () => R.P('hand_n', [pn[0] + 8, pn[1] - 8]);
  // the near hand's pinch: between thumb and index, where a pen rests; and the line a pen held there runs along
  R.pinch = () => R.P('hand_n', [pn[0] + 2, pn[1] - 22]);
  return R;
}

// the hand_f angle (added to the pose) that turns a shaft held in the far fist so its thumb end points along ang
// (degrees on the card), the shaft leaning lean degrees off square in the hand
function aimFar(C, pose, at, scale, ang, o = {}, lean = 25) { let best;
  for (let h = o.hmin ?? -90; h <= (o.hmax ?? 90); h += 2) { const p = Object.assign({}, pose, { hand_f: h }), R = hero(C, p, at, scale, o), ax = R.gripAxis(lean), d = Math.abs(((Math.atan2(ax[1], ax[0]) * 180 / Math.PI - ang) % 360 + 540) % 360 - 180); if (!best || d < best.d) best = { d, h }; }
  return Object.assign({}, pose, { hand_f: best.h }); }
// the courses' runes: hand-cut angular marks, a stave and its branches (no letters, no icons). fire: a stave with a
// licking hook; frost: the icicle stave (a chevron hanging at each end); lightning: the sun-bolt zigzag; water: the lake stave with its
// falling branch; toxin: the thorn; void: the closed diamond; ward: the elk-sedge, branches raised to fend.
const RUNES = {
  fire: [[[0, 50], [0, -50]], [[0, -50], [24, -26]], [[0, -8], [24, -30], [30, -6]]],
  frost: [[[0, -50], [0, 50]], [[-24, -48], [0, -22], [24, -48]], [[-24, 48], [0, 22], [24, 48]]],
  lightning: [[[16, -50], [-16, -10], [16, 10], [-16, 50]]],
  water: [[[-10, 50], [-10, -50], [22, -22]]],
  toxin: [[[-12, -50], [-12, 50]], [[-12, -26], [18, 0], [-12, 26]]],
  void: [[[0, -48], [26, 0], [0, 48], [-26, 0], [0, -48]], [[-12, 24], [-30, 48]], [[12, 24], [30, 48]]],
  ward: [[[0, 50], [0, -50]], [[-28, -36], [0, -6], [28, -36]]],
};
// a rune's strokes placed on the card: centre c, about s tall, turned a, squashed sx/sy (to lie on a tilted face)
function runePts(course, c, s, { a = 0, sx = 1, sy = 1 } = {}) { const k = s / 100, r = a * Math.PI / 180;
  return RUNES[course].map(st => st.map(q => { const x = q[0] * k * sx, y = q[1] * k * sy; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; })); }
// a rune cut into stone, metal or wax: a dark groove whose width wanders, its upper wall in shadow, a lit lower lip, the
// edges broken by small chips, never a clean even line
function runeCut(C, course, c, s, { a = 0, sx = 1, sy = 1, w, groove = '#1c1208', lip = '#f2dca0', wall = '#5a4220', light = [0.5, 0.86] } = {}) {
  const lw = w || Math.max(4, s * 0.09);
  for (const st of runePts(course, c, s, { a, sx, sy })) for (let i = 0; i < st.length - 1; i++) { const p0 = st[i], p1 = st[i + 1], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L], n = [-u[1], u[0]], m = Math.max(3, Math.round(L / 5));
    const A = [], B = []; for (let j = 0; j <= m; j++) { const t = j / m, q = [p0[0] + u[0] * L * t, p0[1] + u[1] * L * t], ww = lw * (0.55 + 0.45 * Math.sin(Math.PI * (0.08 + t * 0.84))) * (0.8 + C.r() * 0.4); A.push([q[0] + n[0] * ww / 2, q[1] + n[1] * ww / 2]); B.push([q[0] - n[0] * ww / 2, q[1] - n[1] * ww / 2]); }
    const lipSide = n[0] * light[0] + n[1] * light[1] > 0 ? A : B, wallSide = lipSide === A ? B : A;
    C.raw(`<path d="${poly([...A, ...B.slice().reverse()])}" fill="${groove}" opacity="0.9"/>`);
    C.raw(`<path d="${CK.pathD(wallSide, false)}" fill="none" stroke="${wall}" stroke-width="${f(lw * 0.3)}" opacity="0.8"/>`);
    // the lit lip on the side away from the light's source, broken into lengths
    let k = 0; while (k < lipSide.length - 1) { const e = Math.min(lipSide.length - 1, k + 2 + Math.floor(C.r() * 3)); const seg = lipSide.slice(k, e + 1).map(q => [q[0] + light[0] * 1.6, q[1] + light[1] * 1.6]); C.raw(`<path d="${CK.pathD(seg, false)}" fill="none" stroke="${lip}" stroke-width="${f(Math.max(1.4, lw * 0.22))}" stroke-linecap="round" opacity="0.85"/>`); k = e + (C.r() < 0.35 ? 1 : 0); }
    // chips knocked out of the edges
    for (let j = 0; j < Math.max(1, Math.round(L / 30)); j++) { const t = 0.15 + C.r() * 0.7, sd = C.r() < 0.5 ? 1 : -1, q = [p0[0] + u[0] * L * t + n[0] * sd * lw * 0.5, p0[1] + u[1] * L * t + n[1] * sd * lw * 0.5], z = lw * (0.4 + C.r() * 0.4);
      C.raw(`<path d="${poly([[q[0] - u[0] * z, q[1] - u[1] * z], [q[0] + n[0] * sd * z * 0.9, q[1] + n[1] * sd * z * 0.9], [q[0] + u[0] * z, q[1] + u[1] * z]])}" fill="${groove}" opacity="0.85"/>`); } }
}
// a rune painted with a brush: each stroke its own tapered ink stroke
function runePaint(C, course, c, s, { a = 0, sx = 1, sy = 1, ink, w } = {}) { for (const st of runePts(course, c, s, { a, sx, sy })) inkStroke(C, st.length === 2 ? [st[0], [(st[0][0] + st[1][0]) / 2, (st[0][1] + st[1][1]) / 2], st[1]] : st, w || s * 0.13, ink || course, { drips: 1, pool: true }); }

// a brush stroke of wet ink laid along pts on a surface: a loaded head, the body swelling and thinning to a split dry
// tail; a wet darker edge, a glossy highlight running along one side, drybrush streaks in the body, the ink pooled
// where the brush stopped and a drip or two run down from the lower edge under their own weight
function inkStroke(C, pts, w, course, { op = 1, tail = true, drips = 1, pool = true, gloss = true } = {}) { const ic = INKC[course];
  const Pp = CK.catmull(pts, 10), N = CK.normals(Pp), A = [], B = [], n = Pp.length, W = [];
  Pp.forEach((q, i) => { const t = i / (n - 1), ww = w * (0.3 + 0.7 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.92)), 0.55)) * (0.9 + 0.2 * C.r()) * (tail ? 1 - 0.3 * t : 1); W.push(ww);
    A.push([q[0] + N[i][0] * ww / 2, q[1] + N[i][1] * ww / 2]); B.push([q[0] - N[i][0] * ww / 2, q[1] - N[i][1] * ww / 2]); });
  P.inkDefs(C); const d = CK.pathD([...A, ...B.slice().reverse()], true), cid = 'is' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<g opacity="${op}"><path d="${d}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.4" stroke-linejoin="round" filter="url(#kRag)"/>`);
  // inside the stroke: the wet darker band along its lower side, drybrush streaks of the bristles, the gloss along the upper
  const lowSide = (N[Math.floor(n / 2)][1] > 0) ? A : B, highSide = lowSide === A ? B : A;
  C.raw(`<g clip-path="url(#${cid})"><path d="${CK.pathD(lowSide, false)}" fill="none" stroke="${ic.dark}" stroke-width="${f(w * 0.34)}" opacity="0.5"/>`);
  C.raw(CK.drybrush(C.r, Pp, w * 0.95, ic.dark, { dry: 1, op: 0.25, body: false, bristles: 7 })); C.raw(CK.drybrush(C.r, Pp.map(q => [q[0], q[1] - w * 0.1]), w * 0.6, ic.lit, { dry: 1, op: 0.3, body: false, bristles: 4 }));
  if (gloss) C.raw(`<path d="${CK.pathD(highSide.map((q, i) => [q[0] * 0.55 + Pp[i][0] * 0.45, q[1] * 0.55 + Pp[i][1] * 0.45]).slice(1, Math.floor(n * 0.8)), false)}" fill="none" stroke="#ffffff" stroke-width="${f(Math.max(1.6, w * 0.1))}" stroke-linecap="round" stroke-dasharray="${f(w * 2)} ${f(w * 0.6)}" opacity="0.4"/>`);
  C.raw('</g></g>');
  // the dry split tail past the end
  if (tail) { const k = Math.floor(n * 0.75), e = Pp[n - 1], e0 = Pp[n - 2]; P.dry(C, Pp.slice(k).concat([[e[0] + (e[0] - e0[0]) * 5, e[1] + (e[1] - e0[1]) * 5]]), w * 0.7, ic.body, { dry: 1, op: 0.9 * op, body: false, bristles: 6 }); }
  // the ink pooled where the brush was laid down (the head), a darker swelling with its own catch-light
  if (pool) { const q = Pp[2], r = W[2] * 0.5, ang = Math.atan2(Pp[3][1] - Pp[1][1], Pp[3][0] - Pp[1][0]) * 180 / Math.PI;
    C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(r * 1.5)}" ry="${f(r * 0.9)}" transform="rotate(${f(ang)} ${f(q[0])} ${f(q[1])})" fill="${ic.dark}" opacity="${0.35 * op}"/>`); }
  // drips: from the lowest points of the lower edge, running straight down, a bead at the foot
  const low = [...A, ...B].map((q, i) => [q, i]).sort((x, y) => y[0][1] - x[0][1]);
  for (let k2 = 0; k2 < drips; k2++) { const q = low[Math.min(low.length - 1, k2 * 5 + 2)][0], L = w * (0.9 + C.r() * 1.6), dw = Math.max(2.2, w * 0.16);
    C.raw(`<path d="M${f(q[0] - dw)},${f(q[1] - 2)}C${f(q[0] - dw * 0.7)},${f(q[1] + L * 0.6)} ${f(q[0] - dw * 0.6)},${f(q[1] + L * 0.8)} ${f(q[0] - dw * 1.1)},${f(q[1] + L)}A${f(dw * 1.2)},${f(dw * 1.2)} 0 1,0 ${f(q[0] + dw * 1.1)},${f(q[1] + L)}C${f(q[0] + dw * 0.6)},${f(q[1] + L * 0.8)} ${f(q[0] + dw * 0.7)},${f(q[1] + L * 0.6)} ${f(q[0] + dw)},${f(q[1] - 2)}Z" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.5" opacity="${op}"/><ellipse cx="${f(q[0] - dw * 0.4)}" cy="${f(q[1] + L - dw * 0.3)}" rx="${f(dw * 0.4)}" ry="${f(dw * 0.3)}" fill="#ffffff" opacity="${0.7 * op}"/>`); }
}
// a splat of wet ink on a surface: a ragged pool with a few short splash arms, its middle wetter and darker, a hard
// streak of catch-light, and drips run down from its lower edge
function inkBlot(C, p, r, course, { runs = 1, a = -20 } = {}) { const ic = INKC[course]; P.inkDefs(C);
  const arms = []; for (let i = 0; i < 4; i++) { const t = (a + i * 90 + C.r() * 50) * Math.PI / 180, L = r * (1.3 + C.r() * 0.6), w = r * 0.22; arms.push(`M${f(p[0] + Math.cos(t + 1.57) * w)},${f(p[1] + Math.sin(t + 1.57) * w)}Q${f(p[0] + Math.cos(t) * L * 0.7)},${f(p[1] + Math.sin(t) * L * 0.7)} ${f(p[0] + Math.cos(t) * L)},${f(p[1] + Math.sin(t) * L)}Q${f(p[0] + Math.cos(t) * L * 0.7)},${f(p[1] + Math.sin(t) * L * 0.7)} ${f(p[0] - Math.cos(t + 1.57) * w)},${f(p[1] - Math.sin(t + 1.57) * w)}Z`); }
  const body = CK.pathD(CK.blob(C.r, p, r, 13, 0.5), true), mid = CK.pathD(CK.blob(C.r, [p[0] + r * 0.1, p[1] + r * 0.12], r * 0.55, 10, 0.4), true);
  C.raw(`<g filter="url(#kRag)"><path d="${arms.join('')}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.4"/><path d="${body}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.8"/></g><path d="${mid}" fill="${ic.dark}" opacity="0.35"/>`);
  C.raw(`<path d="M${f(p[0] - r * 0.55)},${f(p[1] - r * 0.2)}Q${f(p[0] - r * 0.3)},${f(p[1] - r * 0.62)} ${f(p[0] + r * 0.2)},${f(p[1] - r * 0.6)}" fill="none" stroke="${ic.lit}" stroke-width="${f(Math.max(1.6, r * 0.14))}" stroke-linecap="round" opacity="0.85"/>`);
  for (let k = 0; k < runs; k++) { const x = p[0] + (k ? 1 : -1) * r * (0.2 + C.r() * 0.4), y = p[1] + r * 0.6, L = r * (1.2 + C.r() * 1.6), w = Math.max(2.2, r * 0.18);
    C.raw(`<path d="M${f(x - w)},${f(y)}C${f(x - w * 0.7)},${f(y + L * 0.6)} ${f(x - w * 0.6)},${f(y + L * 0.8)} ${f(x - w * 1.1)},${f(y + L)}A${f(w * 1.2)},${f(w * 1.2)} 0 1,0 ${f(x + w * 1.1)},${f(y + L)}C${f(x + w * 0.6)},${f(y + L * 0.8)} ${f(x + w * 0.7)},${f(y + L * 0.6)} ${f(x + w)},${f(y)}Z" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.4"/><path d="M${f(x - w * 0.3)},${f(y + 2)}L${f(x - w * 0.3)},${f(y + L * 0.8)}" stroke="${ic.lit}" stroke-width="${f(w * 0.4)}" opacity="0.6"/>`); }
}

// P.pin and P.inImg write their scale through f(), which keeps one decimal (0.546 becomes 0.5), so a pinned image lands
// up to 10% off the points P.pinAt computes for it. These do the same with the scale kept exact.
const g4 = v => (Math.round(v * 10000) / 10000).toString();
const OBJ = '/home/claude/ostium/build/emblem2/_objcut/';
function pin(C, id, ip, cp, a = 0, s = 1, { flip = false, filter, clip, op = 1 } = {}) {
  C._pins = C._pins || {}; const ref = 'pin_' + id;
  if (!C._pins[id]) { C._pins[id] = 1; const fs = require('fs'), b = fs.readFileSync(OBJ + id + '.png'), w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    C.def(`<image id="${ref}" href="data:image/png;base64,${b.toString('base64')}" x="0" y="0" width="${w}" height="${h}"/>`); }
  // a clear margin round the image inside the filtered group, so the halo is not cut square by the filter's region
  const W = C._pinWH = C._pinWH || {}; if (!W[id]) { const b = require('fs').readFileSync(OBJ + id + '.png'); W[id] = [b.readUInt32BE(16), b.readUInt32BE(20)]; } const [iw, ih] = W[id], m = Math.max(iw, ih) * 0.25;
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}${op < 1 ? ` opacity="${op}"` : ''}><g transform="translate(${g4(cp[0])},${g4(cp[1])}) rotate(${g4(a)}) scale(${g4(flip ? -s : s)},${g4(s)}) translate(${g4(-ip[0])},${g4(-ip[1])})"${filter ? ` filter="${filter}"` : ''}><rect x="${-m}" y="${-m}" width="${iw + 2 * m}" height="${ih + 2 * m}" fill="none"/><use href="#${ref}"/></g></g>`);
}
// a library object like K.obj (centred at at, h tall, turned rot), lit, with its halo uncut
function obj(C, id, { at, h, rot = 0, flip = false, lit = {} } = {}) { const M = K.meta(id), s = h / M.h; K.lit(C, () => pin(C, id, [M.w / 2, M.h / 2], at, rot, s, { flip, filter: 'url(#fig)' }), lit);
  return q => P.pinAt([M.w / 2, M.h / 2], at, rot, s, q, flip); }
function inImg(C, ip, cp, a, s, fn, flip = false) { C.g(`translate(${g4(cp[0])},${g4(cp[1])}) rotate(${g4(a)}) scale(${g4(flip ? -s : s)},${g4(s)}) translate(${g4(-ip[0])},${g4(-ip[1])})`, fn); }
// pin a cut-out so its point gI lands on g and its point eI lies along angle ang (deg) from g, L px away (P.pinAlong, exact)
function pinAlong(C, id, gI, eI, g, ang, L, o = {}) { const v = [eI[0] - gI[0], eI[1] - gI[1]], li = Math.hypot(v[0], v[1]), a = ang - Math.atan2(v[1], v[0]) * 180 / Math.PI, s = L / li;
  pin(C, id, gI, g, a, s, Object.assign({ filter: 'url(#fig)' }, o)); return { a, s, at: q => P.pinAt(gI, g, a, s, q, o.flip) }; }
// a library cut-out placed like P.pin but only the part inside a polygon given in the image's own pixels
function pinPart(C, id, ip, cp, a, s, partPoly, o = {}) {
  const cid = 'pp' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(partPoly.map(q => P.pinAt(ip, cp, a, s, q, o.flip)))}"/></clipPath>`);
  pin(C, id, ip, cp, a, s, Object.assign({ filter: 'url(#fig)' }, o, { clip: cid }));
}
// a soft glow of a course's light
function glow(C, p, r, course, op = 0.7) { C.glow(p[0], p[1], r, INKC[course].glow, op); }
// a spark in flight: a bright head with a hot trail along the points behind it (pts from the source to the head)
function spark(C, pts, { col = '#ffe2a0', w = 7 } = {}) {
  P.dry(C, pts, w * 1.6, '#c85a1a', { dry: 0.9, body: false, op: 0.55, bristles: 3, profile: t => 0.2 + t * 0.8 });
  P.dry(C, pts, w * 0.7, col, { dry: 0.8, body: false, op: 0.9, bristles: 2, profile: t => 0.2 + t * 0.8 });
  const h = pts[pts.length - 1]; C.glow(h[0], h[1], w * 7, '#ffb050', 0.9);
  C.raw(`<circle cx="${f(h[0])}" cy="${f(h[1])}" r="${f(w * 0.9)}" fill="#fff6d8" stroke="#8a3a10" stroke-width="1.5"/>`);
  for (let i = 0; i < 4; i++) { const a = C.r() * 6.28, L = w * (1.4 + C.r() * 1.4); C.line(`M${f(h[0] + Math.cos(a) * w)},${f(h[1] + Math.sin(a) * w)}l${f(Math.cos(a) * L)},${f(Math.sin(a) * L)}`, { w: 2, col: '#fff0c0', op: 0.9 }); }
}
// the same pin, named for what it does differently from P.pin (a padded filter region)
const pinPad = pin;
// a thrown or poured liquid as one shaped body: inked edge, a lit core, no shed beads; where it lands, a low crown of
// splash and at most a few droplets of different sizes
function liquid(C, pts, w0, w1, { body = '#2e5c8e', core = '#a8cce4', shade = '#0e1e34', splash = true, drops = 4 } = {}) {
  P.inkDefs(C); const Pp = CK.catmull(pts, 12), N = CK.normals(Pp), A = [], B = [], Ci = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (0.82 + 0.22 * Math.sin(t * 7 + 1) + 0.14 * Math.sin(t * 17 + 2.3)) * (1 - 0.25 * Math.sin(Math.PI * t)); A.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); Ci.push([q[0] - N[i][0] * w * 0.12, q[1] - N[i][1] * w * 0.12]); });
  const d = CK.pathD([...A, ...B.slice().reverse()], true);
  C.raw(`<path d="${d}" fill="${body}"/><path d="${CK.pathD([...Pp.map((q, i) => [q[0] + N[i][0] * 3, q[1] + N[i][1] * 3]), ...B.slice().reverse()], true)}" fill="${shade}" opacity="0.5"/>`);
  C.cel(d, 'none', { w: 4, tone: 0 });
  C.raw(CK.drybrush(C.r, Ci, Math.max(4, w0 * 0.14), core, { dry: 0.5, body: false, op: 0.8, bristles: 3 }));
  if (splash) { const e = Pp[Pp.length - 1], a0 = Pp[Pp.length - 2], l = Math.hypot(e[0] - a0[0], e[1] - a0[1]), u = [(e[0] - a0[0]) / l, (e[1] - a0[1]) / l];
    for (let k = 0; k < 5; k++) { const a = Math.atan2(-u[1], -u[0]) + (k / 4 - 0.5) * 2.2, L = w1 * (0.5 + C.r() * 0.6), m = [e[0] + Math.cos(a) * L * 0.5, e[1] + Math.sin(a) * L * 0.5], q = [e[0] + Math.cos(a) * L, e[1] + Math.sin(a) * L];
      C.cel(CK.pathD([[e[0] + Math.cos(a + 1.57) * 5, e[1] + Math.sin(a + 1.57) * 5], m, q, [e[0] - Math.cos(a + 1.57) * 5, e[1] - Math.sin(a + 1.57) * 5]], true), body, { w: 2.5, tone: 0, rough: false }); }
    for (let k = 0; k < drops; k++) { const a = Math.atan2(-u[1], -u[0]) + (C.r() - 0.5) * 2.4, L = w1 * (1.2 + C.r() * 1.2), q = [e[0] + Math.cos(a) * L, e[1] + Math.sin(a) * L], r = [7, 4.5, 3, 5.5, 2.5][k % 5];
      C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${body}" stroke="${INK}" stroke-width="1.8"/><circle cx="${f(q[0] - r * 0.3)}" cy="${f(q[1] - r * 0.3)}" r="${f(r * 0.35)}" fill="${core}"/>`); } }
  return Pp;
}
// a live ember: a lump with a dark crust, split by glowing cracks, a hot core showing through, its own glow
function ember(C, p, r) { C.glow(p[0], p[1], r * 3, '#ff7a2a', 0.6);
  const body = CK.pathD(CK.blob(C.r, p, r, 10, 0.4, 0.72), true), cid = 'em' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  // the hot body: orange going to yellow at its heart
  C.raw(`<path d="${body}" fill="#e2581a" stroke="#1a0804" stroke-width="2"/><g clip-path="url(#${cid})"><ellipse cx="${f(p[0])}" cy="${f(p[1] + r * 0.1)}" rx="${f(r * 0.6)}" ry="${f(r * 0.35)}" fill="#ffc050" opacity="0.8"/>`);
  // plates of black crust over it, with the glowing cracks showing between them
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + C.r() * 0.6, q = [p[0] + Math.cos(a) * r * 0.5, p[1] + Math.sin(a) * r * 0.36 - r * 0.08];
    C.raw(`<path d="${CK.pathD(CK.blob(C.r, q, r * (0.42 + C.r() * 0.12), 8, 0.4, 0.7), true)}" fill="#2a1208" opacity="0.92"/>`); }
  C.raw(`</g><path d="${body}" fill="none" stroke="#8a4a20" stroke-width="1.4" opacity="0.6" transform="translate(-1,-1.5)"/>`); }
// a wax seal: a domed body of wax squeezed out into a ragged skirt, a raised pressed rim, the rune stamped in relief
// inside it, lit from the upper left (sq squashes it to lie on a tilted face)
function waxSeal(C, c, r, { col = '#8a1a12', dark = '#3a0604', lit = '#d8604a', rune = 'frost', sq = 1, a = 0 } = {}) {
  P.at(C, c, a, 1, C2 => C2.g(`scale(1,${sq})`, C3 => {
    C3.cel(CK.pathD(CK.blob(C.r, [0, 0], r * 1.18, 14, 0.3), true), col, { w: 3.5, tone: 0.35, shadow: `M${-r * 2},${r * 0.1}L${r * 2},${-r * 0.3}L${r * 2},${r * 2}L${-r * 2},${r * 2}Z`, sh: 'rgba(20,0,0,0.45)', hatch: 0.12 });
    const gid = 'ws' + C.id_(); C.def(`<radialGradient id="${gid}" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="${lit}"/><stop offset="0.55" stop-color="${col}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`);
    C3.raw(`<circle cx="0" cy="0" r="${f(r * 0.9)}" fill="url(#${gid})" stroke="#140604" stroke-width="2.5"/>`);
    C3.raw(`<circle cx="0" cy="0" r="${f(r * 0.72)}" fill="none" stroke="${dark}" stroke-width="${f(r * 0.08)}" opacity="0.8"/><path d="M${f(-r * 0.5)},${f(-r * 0.6)}A${f(r * 0.78)},${f(r * 0.78)} 0 0,1 ${f(r * 0.66)},${f(-r * 0.42)}" fill="none" stroke="${lit}" stroke-width="${f(r * 0.06)}" opacity="0.9"/>`);
    C3.raw(`<ellipse cx="${f(-r * 0.35)}" cy="${f(-r * 0.5)}" rx="${f(r * 0.22)}" ry="${f(r * 0.1)}" fill="#ffffff" opacity="0.55" transform="rotate(-30 ${f(-r * 0.35)} ${f(-r * 0.5)})"/>`); }));
  // the stamped rune in relief: cut with the wax's own colours (a dark groove, a lit lip)
  runeCut(C, rune, c, r * 1.0, { a, sy: sq, groove: dark, lip: lit, wall: '#1a0402', w: r * 0.1 });
}
// a scallop shell, inside up, held as an ink dish: ribs fanning from the hinge to a fluted lip, two ears at the hinge,
// cel shaded; returns where the ink pools (the bowl's low curve above the hinge). Local: hinge at c, lip toward angle a.
function scallop(C, c, s, a = -90) { const r = a * Math.PI / 180, u = [Math.cos(r), Math.sin(r)], n = [-u[1], u[0]];
  const at = (x, y) => [c[0] + u[0] * x + n[0] * y, c[1] + u[1] * x + n[1] * y], NR = 11, lip = [];
  // the lip: a near-round fan from the hinge, fluted where each rib ends
  for (let i = 0; i <= NR * 4; i++) { const t = -1 + i / (NR * 2), th = t * 1.2, rr = s * (0.86 + 0.14 * Math.cos(t * 1.4)) * (1 + 0.035 * Math.cos(i * Math.PI / 2)); lip.push(at(Math.cos(th) * rr * 0.95 + s * 0.06, Math.sin(th) * rr * 0.92)); }
  const outline = [at(s * 0.04, -s * 0.16), ...lip, at(s * 0.04, s * 0.16)];
  C.cel(smooth(outline, true, 0.4), '#dcc8a6', { w: 4, tone: 0.3, hatch: 0 });
  const cid = 'sc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(outline, true, 0.4)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  // the ribs: alternate wedges in shade, so the fan reads ridged, and a rib line between each
  for (let i = 0; i < NR * 2; i++) { const t0 = -1 + i / NR, t1 = -1 + (i + 1) / NR, p0 = at(Math.cos(t0 * 1.2) * s * 1.2, Math.sin(t0 * 1.2) * s * 1.2), p1 = at(Math.cos(t1 * 1.2) * s * 1.2, Math.sin(t1 * 1.2) * s * 1.2);
    if (i % 2) C.raw(`<path d="${poly([at(s * 0.05, 0), p0, p1])}" fill="#7a5a36" opacity="0.28"/>`);
    C.line(`M${f(at(s * 0.06, 0)[0])},${f(at(s * 0.06, 0)[1])}L${f(p0[0])},${f(p0[1])}`, { w: 1.6, col: '#6a4a2a', op: 0.55 }); }
  // growth lines across the ribs, and the shadowed lower half
  for (const k of [0.45, 0.65, 0.82]) { const g = []; for (let i = 0; i <= 12; i++) { const th = (-1 + i / 6) * 1.2; g.push(at(Math.cos(th) * s * k + s * 0.05, Math.sin(th) * s * k)); } C.line(CK.pathD(g, false), { w: 1.4, col: '#8a6a48', op: 0.45 }); }
  C.raw(`<path d="${poly([at(0, 0), at(s * 1.3, 0), at(s * 1.3, s * 1.3), at(0, s * 1.3)])}" fill="rgba(60,30,10,0.28)"/></g>`);
  C.cel(smooth(outline, true, 0.4), 'none', { w: 4, tone: 0 });
  // the hinge and its two ears
  C.cel(poly([at(-s * 0.06, -s * 0.24), at(s * 0.14, -s * 0.2), at(s * 0.16, s * 0.2), at(-s * 0.06, s * 0.24)]), '#c8b08a', { w: 3.5, tone: 0.25, shadow: poly([at(-s, 0), at(s, 0), at(s, s), at(-s, s)]), hatch: 0.2 });
  for (let i = -2; i <= 2; i++) C.line(`M${f(at(-s * 0.04, i * s * 0.09)[0])},${f(at(-s * 0.04, i * s * 0.09)[1])}L${f(at(s * 0.13, i * s * 0.08)[0])},${f(at(s * 0.13, i * s * 0.08)[1])}`, { w: 1.2, col: '#6a4a2a', op: 0.5 });
  return at(s * 0.4, 0);
}
// a twisted cord along pts (to carry a cut-out's rope on to where it must go): inked edge, tan body, the lay of the
// twist as slanted strokes along it, a shadow along its lower side
function cord(C, pts, w = 8, { col = '#b89a6a', dark = '#5a4428' } = {}) { const Pp = CK.catmull(pts, 12), N = CK.normals(Pp), d = CK.pathD(Pp, false);
  C.raw(`<path d="${d}" fill="none" stroke="#140a06" stroke-width="${f(w + 4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  C.raw(`<path d="${CK.pathD(Pp.map((q, i) => [q[0] + N[i][0] * w * 0.25, q[1] + N[i][1] * w * 0.25]), false)}" fill="none" stroke="${dark}" stroke-width="${f(w * 0.35)}" opacity="0.6"/>`);
  let acc = 0; for (let i = 1; i < Pp.length; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); if (acc > w * 0.9) { acc = 0; const q = Pp[i], n = N[i], u = [-n[1], n[0]];
    C.raw(`<path d="M${f(q[0] + n[0] * w * 0.45 - u[0] * w * 0.25)},${f(q[1] + n[1] * w * 0.45 - u[1] * w * 0.25)}L${f(q[0] - n[0] * w * 0.45 + u[0] * w * 0.25)},${f(q[1] - n[1] * w * 0.45 + u[1] * w * 0.25)}" stroke="${dark}" stroke-width="1.3" opacity="0.8"/>`); } } }
// another hero (ally) drawn with the rig, optionally mirrored to face left: J for joints, put(only) to draw
function ally(C, cls, pose, at, scale, { mirror = false, hide = [] } = {}) { const { rigFig } = require('./rig'), Kit = require('./kit');
  const A0 = rigFig(new Kit.Card('x', { back: false }), cls, pose, { at, scale, mirror, hide });
  return { J: b => A0.J(b), tip: b => A0.tip(b), most: (b, d) => A0.most(b, d), put: only => K.lit(C, () => rigFig(C, cls, pose, { at, scale, mirror, hide, only, filter: 'url(#fig)' })) }; }
module.exports = { cord, HANG, RUNES, runePts, runeCut, runePaint, pinPad, liquid, ember, waxSeal, scallop, ally, aimFar, obj, pin, inImg, pinAlong, INKC, hero, inkBlot, inkStroke, pinPart, glow, spark };
