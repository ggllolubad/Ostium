'use strict';
// Elementalist batch helpers (el). The elementalist's hands, the six inks, sigils drawn as brush ink, wet ink blots,
// and parts of a library cut-out. Nothing here draws a body part: hands come from the hero rig.
const K = require('./r2kit'), P = require('./r2parts'), CK = require('../card_kit'), { hy, f, smooth, poly, INK } = K;

// the six inks, from the game's element colours (element_fx COL): body, lit (its core), dark edge; glow for light
const FXC = require('../element_fx').COL;
const INKC = {};
for (const [k, g] of Object.entries({ fire: '#ff8a3a', frost: '#cfeeff', lightning: '#ffe890', water: '#6aa8e0', toxin: '#b8e060', void: '#a070e0' })) INKC[k] = { body: FXC[k].body, lit: FXC[k].core, dark: FXC[k].dark, glow: g };
INKC.gold = { body: '#d6a032', lit: '#fff2b8', dark: '#5a3a08', glow: '#ffd870' };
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
  // his eye (measured on a probe of the head drawn at scale 3.2: el_work/head.png), for a line of sight
  const ph = R.h.J.head.pivot; R.eye = () => R.P('head', [ph[0] + 21, ph[1] - 49]);
  return R;
}

// the hand_f angle (added to the pose) that turns a shaft held in the far fist so its thumb end points along ang
// (degrees on the card), the shaft leaning lean degrees off square in the hand
function aimFar(C, pose, at, scale, ang, o = {}, lean = 25) { let best;
  for (let h = o.hmin ?? -90; h <= (o.hmax ?? 90); h += 2) { const p = Object.assign({}, pose, { hand_f: h }), R = hero(C, p, at, scale, o), ax = R.gripAxis(lean), d = Math.abs(((Math.atan2(ax[1], ax[0]) * 180 / Math.PI - ang) % 360 + 540) % 360 - 180); if (!best || d < best.d) best = { d, h }; }
  return Object.assign({}, pose, { hand_f: best.h }); }
// the courses' marks: hand-cut angular signs of our own (2026-12-22). NO real runes: the old set had the sig, odal and life runes in it,
// which are used as hate symbols. fire: a peak with a flame in it; water: three waves, one over another (a turned-down triangle in red wax has loaded uses); frost: three
// hanging chevrons; lightning: three slanting strokes of unequal length falling from a bar; toxin: a drop with a stroke through it; void: a hollow lozenge in a lozenge;
// ward: a shield with a boss. (Not a gate: letter A. Not a portcullis of three bars and crossbars: close to a fascist prison-bar emblem. el_ward_sigil was drawn with the old gate: do not re-render it casually.) Never draw a single S-jag, a lozenge with feet, a stave with raised or fallen arms, a hooked cross or a wheel.
const RUNES = {
  fire: [[[-28, 44], [0, -48], [28, 44], [-28, 44]], [[0, 26], [-8, 8], [0, -12], [8, 8], [0, 26]]],
  water: [[[-32, -26], [-16, -42], [0, -26], [16, -42], [32, -26]], [[-32, 6], [-16, -10], [0, 6], [16, -10], [32, 6]], [[-32, 38], [-16, 22], [0, 38], [16, 22], [32, 38]]],
  frost: [[[-26, -46], [0, -24], [26, -46]], [[-26, -14], [0, 8], [26, -14]], [[-26, 18], [0, 46], [26, 18]]],
  lightning: [[[-30, -46], [30, -46]], [[-12, -26], [-26, 16]], [[8, -26], [-10, 48]], [[28, -26], [14, 16]]],
  toxin: [[[0, -48], [26, 12], [0, 44], [-26, 12], [0, -48]], [[-34, 28], [34, -8]]],
  void: [[[0, -48], [34, 0], [0, 48], [-34, 0], [0, -48]], [[0, -20], [14, 0], [0, 20], [-14, 0], [0, -20]]],
  ward: [[[-30, -44], [30, -44], [30, 4], [0, 50], [-30, 4], [-30, -44]], [[0, -22], [12, -14], [12, 0], [0, 8], [-12, 0], [-12, -14], [0, -22]]],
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
function ember(C, p, r, { crust = 4, hot = 0 } = {}) { C.glow(p[0], p[1], r * 3, '#ff7a2a', 0.6 + hot * 0.3);
  const body = CK.pathD(CK.blob(C.r, p, r, 10, 0.4, 0.72), true), cid = 'em' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${body}"/></clipPath>`);
  // the hot body: orange going to yellow at its heart
  C.raw(`<path d="${body}" fill="#e2581a" stroke="#1a0804" stroke-width="2"/><g clip-path="url(#${cid})"><ellipse cx="${f(p[0])}" cy="${f(p[1] + r * 0.1)}" rx="${f(r * (0.6 + hot * 0.2))}" ry="${f(r * (0.35 + hot * 0.15))}" fill="${hot ? '#ffe080' : '#ffc050'}" opacity="0.8"/>`);
  // plates of black crust over it, with the glowing cracks showing between them (fewer on a hotter coal)
  for (let i = 0; i < crust; i++) { const a = i * 1.57 + C.r() * 0.6, q = [p[0] + Math.cos(a) * r * 0.5, p[1] + Math.sin(a) * r * 0.36 - r * 0.08];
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
  const R = { J: b => A0.J(b), pts: b => A0.pts(b), tip: b => A0.tip(b), most: (b, d) => A0.most(b, d), P: (b, q) => A0.P(b, q), bbox: b => A0.bbox(b), put: only => K.lit(C, () => rigFig(C, cls, pose, { at, scale, mirror, hide, only, filter: 'url(#fig)' })) };
  // the elementalist drawn as an ally (so he can face left): the same measured grip, palm and eye as hero() gives
  if (A0.h && A0.h.J.hand_f) { const pf = A0.h.J.hand_f.pivot; R.grip = () => A0.P('hand_f', [pf[0] + 27, pf[1] - 8]);
    R.gripAxis = (lean = 0) => { const k = lean * Math.PI / 180, a = A0.P('hand_f', [pf[0] + 27 + Math.sin(k) * 30, pf[1] - 8 - Math.cos(k) * 30]), b = A0.P('hand_f', [pf[0] + 27 - Math.sin(k) * 30, pf[1] - 8 + Math.cos(k) * 30]), l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; }; }
  if (A0.h && A0.h.J.hand_n) { const pn = A0.h.J.hand_n.pivot, TIPS = { thumb: [-14, -26], index: [15, -32], middle: [25, -25], ring: [30, -16], little: [33, -5] }; R.palm = () => A0.P('hand_n', [pn[0] + 8, pn[1] - 8]); R.tipOf = k => A0.P('hand_n', [pn[0] + TIPS[k][0], pn[1] + TIPS[k][1]]); }
  if (A0.h && A0.h.J.head) { const ph = A0.h.J.head.pivot; R.eye = () => A0.P('head', [ph[0] + 21, ph[1] - 49]); }
  return R; }

// ---- measured foe geometry (re-pass 2026-12-11). Ink, blots, seals and runs that lie ON a foe are placed from the foe's
// own drawn silhouette, never from a guessed offset: foePoly samples the same smoothed curve hy.foe fills.
function foePoly(F) { if (F._poly) return F._poly; const pts = F.outline, n = pts.length, t = 0.75, o = [], Pq = i => pts[(i + n) % n];
  for (let i = 0; i < n; i++) { const p0 = Pq(i - 1), p1 = Pq(i), p2 = Pq(i + 1), p3 = Pq(i + 2), c1 = [p1[0] + (p2[0] - p0[0]) / 6 * t, p1[1] + (p2[1] - p0[1]) / 6 * t], c2 = [p2[0] - (p3[0] - p1[0]) / 6 * t, p2[1] - (p3[1] - p1[1]) / 6 * t];
    for (let k = 0; k < 10; k++) { const u = k / 10, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3; o.push([a * p1[0] + b * c1[0] + c * c2[0] + d * p2[0], a * p1[1] + b * c1[1] + c * c2[1] + d * p2[1]]); } }
  return (F._poly = o); }
// the silhouette's left and right edge at card height y: [xLeft, xRight], or null above the hood or below the feet
function foeSpan(F, y) { const q = foePoly(F), xs = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); }
  return xs.length < 2 ? null : [Math.min(...xs), Math.max(...xs)]; }
// a point ON the foe: v = height from its feet (0) to the top of its hood (1); u = across its body at that height, from
// the side that faces the heroes (0) to its back (1)
function onFoe(F, v, u = 0.5) { const q = foePoly(F), y0 = Math.max(...q.map(p => p[1])), y1 = Math.min(...q.map(p => p[1])), y = y0 + (y1 - y0) * v, sp = foeSpan(F, y) || foeSpan(F, y + (v > 0.5 ? 6 : -6));
  const front = F.facing < 0 ? sp[0] : sp[1], back = F.facing < 0 ? sp[1] : sp[0]; return [front + (back - front) * u, y]; }
// the foe's front edge (the side facing the heroes) between heights v0..v1, as card points top to bottom or as asked
function foeFront(F, v0, v1, n = 8, u = 0) { const o = []; for (let i = 0; i <= n; i++) o.push(onFoe(F, v0 + (v1 - v0) * i / n, u)); return o; }
// draw inside the foe's silhouette only: anything fn draws is clipped to the cloak, so ink on it cannot hang in the air
function inFoe(C, F, fn, grow = 0) { const id = 'fc' + C.id_(); C.def(`<clipPath id="${id}"><path d="${poly(foePoly(F))}"${grow ? ` stroke="#000" stroke-width="${grow * 2}"` : ''}/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); fn(); C.raw('</g>'); }
// how wide the foe is at height v (for sizing a mark to the body it lies on)
function foeWidth(F, v) { const a = onFoe(F, v, 0), b = onFoe(F, v, 1); return Math.abs(b[0] - a[0]); }

// ---- liquid that behaves like liquid (re-pass 2026-12-11: "liquid is never a tube"). A body of ink along a spine whose
// half-width W(t) is given along its whole length, so it swells, necks and turns edge-on; its two edges wander apart
// (never parallel); a shade side, broken lit streaks (not one line down the middle) and glints. Returns its geometry.
function ribbon(C, pts, W, course, { twist = [], res = 12, edge = 2.2, op = 1, seed = 1, shadeUp = false, streaks = 3, ends = 'taper' } = {}) { const ic = typeof course === 'string' ? INKC[course] : course; P.inkDefs(C);
  const Pp = CK.catmull(pts, res), N = CK.normals(Pp), n = Pp.length, A = [], B = [], ph = seed * 1.7;
  const tw = t => twist.reduce((k, x) => Math.min(k, 0.14 + 0.86 * Math.min(1, Math.abs(t - x) / 0.07) ** 1.5), 1);
  Pp.forEach((q, i) => { const t = i / (n - 1), e = ends === 'taper' ? Math.min(1, Math.min(t, 1 - t) / 0.05 + 0.15) : 1, w = Math.max(0.6, W(t) * tw(t) * e * (1 + 0.16 * Math.sin(t * 23 + ph) + 0.1 * Math.sin(t * 41 + ph * 2))), k = 0.2 * Math.sin(t * 7 + ph * 3);
    A.push([q[0] + N[i][0] * w * (1 + k), q[1] + N[i][1] * w * (1 + k)]); B.push([q[0] - N[i][0] * w * (1 - k), q[1] - N[i][1] * w * (1 - k)]); });
  const d = CK.pathD([...A, ...B.slice().reverse()], true), cid = 'rb' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  // which side is underneath (in shade): the one lower on the card, unless told otherwise
  const lowIsA = N[Math.floor(n / 2)][1] > 0, lo = (lowIsA !== shadeUp) ? A : B, hiS = lo === A ? B : A;
  let s = `<g opacity="${op}"><path d="${d}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="${edge}" stroke-linejoin="round"/><g clip-path="url(#${cid})">`;
  s += `<path d="${CK.pathD(lo, false)}" fill="none" stroke="${ic.dark}" stroke-width="${f(Math.max(3, W(0.5) * 0.9))}" opacity="0.5"/>`;
  // lit streaks: a few lengths of the upper side catching the light, each tapered, with gaps between
  for (let k = 0; k < streaks; k++) { const a = Math.floor(n * (0.06 + 0.9 * k / streaks + 0.04 * Math.sin(ph + k))), b = Math.min(n - 2, a + Math.floor(n * (0.14 + 0.1 * Math.abs(Math.sin(ph * 2 + k * 3))))), seg = []; for (let i = a; i <= b; i++) seg.push([hiS[i][0] * 0.42 + Pp[i][0] * 0.58, hiS[i][1] * 0.42 + Pp[i][1] * 0.58]);
    if (seg.length > 2) s += CK.drybrush(C.r, seg, Math.max(2.4, W((a + b) / 2 / n) * 0.42), ic.lit, { dry: 0.5, body: false, op: 0.85, bristles: 3, profile: t => Math.sin(Math.PI * t) }); }
  s += '</g>';
  // glints: small hard lights where the body is fattest
  for (let k = 0; k < 2; k++) { const i = Math.floor(n * (0.25 + 0.4 * k)), q = [hiS[i][0] * 0.6 + Pp[i][0] * 0.4, hiS[i][1] * 0.6 + Pp[i][1] * 0.4], w = W(i / n); if (w > 5) s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(Math.min(7, w * 0.32))}" ry="${f(Math.min(3, w * 0.14))}" fill="#ffffff" opacity="0.75" transform="rotate(${f(Math.atan2(Pp[i + 1][1] - Pp[i][1], Pp[i + 1][0] - Pp[i][0]) * 180 / Math.PI)} ${f(q[0])} ${f(q[1])})"/>`; }
  C.raw(s + '</g>'); return { Pp, N, A, B, at: t => Pp[Math.max(0, Math.min(n - 1, Math.round(t * (n - 1))))], dirAt: t => { const i = Math.max(0, Math.min(n - 2, Math.round(t * (n - 1)))), l = Math.hypot(Pp[i + 1][0] - Pp[i][0], Pp[i + 1][1] - Pp[i][1]) || 1; return [(Pp[i + 1][0] - Pp[i][0]) / l, (Pp[i + 1][1] - Pp[i][1]) / l]; } }; }
// one drop of ink in flight along dir: a head with a short tail behind it, lit; r its radius
function drop(C, p, r, course, dir = [0, 1]) { const ic = typeof course === 'string' ? INKC[course] : course, l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], nn = [-u[1], u[0]], tail = [p[0] - u[0] * r * 2.5, p[1] - u[1] * r * 2.5];
  C.raw(`<path d="M${f(tail[0])},${f(tail[1])}Q${f(p[0] + nn[0] * r * 1.15 - u[0] * r * 0.4)},${f(p[1] + nn[1] * r * 1.15 - u[1] * r * 0.4)} ${f(p[0] + u[0] * r)},${f(p[1] + u[1] * r)}Q${f(p[0] - nn[0] * r * 1.15 - u[0] * r * 0.4)},${f(p[1] - nn[1] * r * 1.15 - u[1] * r * 0.4)} ${f(tail[0])},${f(tail[1])}Z" fill="${ic.body}" stroke="${ic.dark}" stroke-width="${f(Math.max(1.2, r * 0.22))}"/><ellipse cx="${f(p[0] - r * 0.3)}" cy="${f(p[1] - r * 0.3)}" rx="${f(r * 0.36)}" ry="${f(r * 0.22)}" fill="${ic.lit}" opacity="0.9"/>`); }
// the path of something poured: it leaves the mouth along d0 and falls under its own weight to land (a true parabola:
// its control point lies on the mouth's tangent, half way across)
function fallPath(mouth, land, d0 = [1, 0], n = 9) { const dx = land[0] - mouth[0], c = Math.abs(d0[0]) < 0.05 ? [mouth[0] + dx * 0.5, mouth[1] + (land[1] - mouth[1]) * 0.25] : [mouth[0] + dx / 2, mouth[1] + d0[1] / d0[0] * dx / 2], o = [];
  for (let i = 0; i <= n; i++) { const t = i / n; o.push([(1 - t) ** 2 * mouth[0] + 2 * (1 - t) * t * c[0] + t * t * land[0], (1 - t) ** 2 * mouth[1] + 2 * (1 - t) * t * c[1] + t * t * land[1]]); } return o; }
// ink poured from a mouth onto a point: it leaves as wide as the lip, necks as it falls faster, wavers, sheds a few
// drops, and lands in a low crown (splash) whose lobes are thrown up and outward off the surface
function pour(C, mouth, land, w, course, { d0 = [1, 0], splash = true, drops = 3, seed = 1, neck = 0.42, up = [0, -1], twist = [0.46] } = {}) {
  const R = ribbon(C, fallPath(mouth, land, d0), t => w * (1 - (1 - neck) * Math.min(1, t / 0.4)) * (t > 0.86 ? 1 + (t - 0.86) * 4 : 1), course, { twist, seed, ends: 'none', streaks: 3 });
  for (let k = 0; k < drops; k++) { const t = 0.45 + 0.5 * (k + 0.5) / drops, q = R.at(t), dd = R.dirAt(t), nn = [-dd[1], dd[0]], sg = k % 2 ? 1 : -1, off = w * (0.9 + 0.5 * k); drop(C, [q[0] + nn[0] * sg * off, q[1] + nn[1] * sg * off + w * 0.4], [w * 0.2, w * 0.13, w * 0.27, w * 0.16][k % 4], course, [dd[0] * 0.5, dd[1] + 0.6]); }
  if (splash) crown(C, land, w * 1.5, course, up, seed);
  return R; }
// where ink strikes a surface: a low crown of a few thick lobes thrown off it, away from the surface (up = the
// surface's outward direction), each ending in a bead, and two or three droplets flung further, all different sizes
function crown(C, p, R, course, up = [0, -1], seed = 1) { const ic = typeof course === 'string' ? INKC[course] : course, a0 = Math.atan2(up[1], up[0]);
  // tongues of ink thrown off the surface: uneven in length and lean, each a tapered lick with a round tip (no beads)
  let s = ''; const n = 4; for (let k = 0; k < n; k++) { const a = a0 + (k / (n - 1) - 0.5) * 2.1 + 0.25 * Math.sin(seed * 3 + k * 2), L = R * [0.95, 0.5, 0.75, 0.4][(k + seed) % 4], w = R * [0.2, 0.15, 0.24, 0.13][(k + seed) % 4], e = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], bend = 0.35 * (k % 2 ? 1 : -1), m = [p[0] + Math.cos(a + bend) * L * 0.6, p[1] + Math.sin(a + bend) * L * 0.6], nx = Math.cos(a + 1.57), ny = Math.sin(a + 1.57);
    s += `<path d="M${f(p[0] + nx * w * 1.3)},${f(p[1] + ny * w * 1.3)}Q${f(m[0] + nx * w)},${f(m[1] + ny * w)} ${f(e[0] + nx * w * 0.4)},${f(e[1] + ny * w * 0.4)}Q${f(e[0] + Math.cos(a) * w * 0.5)},${f(e[1] + Math.sin(a) * w * 0.5)} ${f(e[0] - nx * w * 0.4)},${f(e[1] - ny * w * 0.4)}Q${f(m[0] - nx * w * 0.6)},${f(m[1] - ny * w * 0.6)} ${f(p[0] - nx * w * 1.3)},${f(p[1] - ny * w * 1.3)}Z" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.8" stroke-linejoin="round"/>`; }
  const body = CK.pathD(CK.blob(C.r, p, R * 0.42, 11, 0.45, 0.8, a0 + 1.57), true);
  s += `<path d="${body}" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.8"/><path d="M${f(p[0] - R * 0.24)},${f(p[1] - R * 0.05)}q${f(R * 0.14)},${f(-R * 0.16)} ${f(R * 0.36)},${f(-R * 0.1)}" fill="none" stroke="${ic.lit}" stroke-width="${f(Math.max(1.6, R * 0.07))}" stroke-linecap="round" opacity="0.9"/>`;
  C.raw(s);
  for (let k = 0; k < 3; k++) { const a = a0 + (k - 1) * 0.8 + 0.3 * Math.sin(seed * 5 + k), L = R * (1.25 + 0.45 * k); drop(C, [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], R * [0.15, 0.08, 0.19][k], course, [Math.cos(a), Math.sin(a) + 0.4]); } }
// ink flung or thrown from a source to where it strikes: a thin tail leaves the source, the body swells into a sheet
// that turns over once on the way, and its leading edge breaks into two or three fingers and a few drops; pts is the
// flight path (the caller's arc), w the sheet's greatest half-width
function sling(C, pts, w, course, { seed = 1, fingers = 3, twist = [0.38], tail = 0.22, head = true } = {}) { const ic = typeof course === 'string' ? INKC[course] : course;
  // the leading edge first (so the body's own outline covers the fingers' roots): rounded tongues of uneven length
  // reaching on past the sheet, the longest letting go of a drop
  if (head) { const Pp = CK.catmull(pts, 12), e = Pp[Pp.length - 1], e0 = Pp[Pp.length - 3], l = Math.hypot(e[0] - e0[0], e[1] - e0[1]) || 1, d = [(e[0] - e0[0]) / l, (e[1] - e0[1]) / l], a0 = Math.atan2(d[1], d[0]);
    for (let k = 0; k < fingers; k++) { const fr = fingers === 1 ? 0 : k / (fingers - 1) - 0.5, a = a0 + fr * 0.8 + 0.1 * Math.sin(seed * 3 + k), L = w * [1.5, 0.8, 1.15, 0.6][(k + seed) % 4], nn = [-Math.sin(a), Math.cos(a)], b = [e[0] - d[1] * fr * w * 1.2 - d[0] * w * 0.5, e[1] + d[0] * fr * w * 1.2 - d[1] * w * 0.5], tip = [b[0] + Math.cos(a) * (L + w * 0.5), b[1] + Math.sin(a) * (L + w * 0.5)], fw = w * [0.34, 0.26, 0.3, 0.22][(k + seed) % 4], m = [(b[0] + tip[0]) / 2, (b[1] + tip[1]) / 2];
      C.raw(`<path d="M${f(b[0] + nn[0] * fw * 1.3)},${f(b[1] + nn[1] * fw * 1.3)}Q${f(m[0] + nn[0] * fw)},${f(m[1] + nn[1] * fw)} ${f(tip[0] + nn[0] * fw * 0.5)},${f(tip[1] + nn[1] * fw * 0.5)}Q${f(tip[0] + Math.cos(a) * fw)},${f(tip[1] + Math.sin(a) * fw)} ${f(tip[0] - nn[0] * fw * 0.5)},${f(tip[1] - nn[1] * fw * 0.5)}Q${f(m[0] - nn[0] * fw * 0.7)},${f(m[1] - nn[1] * fw * 0.7)} ${f(b[0] - nn[0] * fw * 1.3)},${f(b[1] - nn[1] * fw * 1.3)}Z" fill="${ic.body}" stroke="${ic.dark}" stroke-width="2" stroke-linejoin="round"/><path d="M${f(m[0] - nn[0] * fw * 0.2)},${f(m[1] - nn[1] * fw * 0.2)}L${f(tip[0] - nn[0] * fw * 0.1 - Math.cos(a) * fw)},${f(tip[1] - nn[1] * fw * 0.1 - Math.sin(a) * fw)}" stroke="${ic.lit}" stroke-width="${f(Math.max(1.4, fw * 0.3))}" stroke-linecap="round" opacity="0.7"/>`);
      if (k % 2 === 0) drop(C, [tip[0] + Math.cos(a) * w * (0.7 + 0.25 * k), tip[1] + Math.sin(a) * w * (0.7 + 0.25 * k)], w * [0.2, 0.13, 0.26][k % 3], course, [Math.cos(a), Math.sin(a) + 0.2]); } }
  return ribbon(C, pts, t => w * (tail + (1 - tail) * Math.sin(Math.PI * Math.min(1, t * 0.6 + 0.03)) ** 1.3), course, { twist, seed, ends: 'none', streaks: 3 }); }

// ---- a body of moving water (or any ink) given by its outline: deep at its foot and paler toward its crest (grad runs
// from the point lo to the point hi), an ink edge, long flow lines running with the motion (each a polyline, clipped to
// the body), so it reads as water going somewhere and never as a hill
function waterMass(C, outline, course, { lo, hi, flow = [], shade = [], edge = 2.6, op = 1, closed = true } = {}) { const ic = typeof course === 'string' ? INKC[course] : course, d = CK.pathD(outline, closed), gid = 'wm' + C.id_(), cid = 'wc' + C.id_(); P.inkDefs(C);
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(lo[0])}" y1="${f(lo[1])}" x2="${f(hi[0])}" y2="${f(hi[1])}"><stop offset="0" stop-color="${ic.deep || ic.dark}"/><stop offset="0.3" stop-color="${ic.body}"/><stop offset="0.8" stop-color="${ic.mid || ic.body}"/><stop offset="1" stop-color="${ic.lit}"/></linearGradient><clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  let s = `<g opacity="${op}"><path d="${d}" fill="url(#${gid})" stroke="${ic.dark}" stroke-width="${edge}" stroke-linejoin="round"/><g clip-path="url(#${cid})">`;
  for (const sh of shade) s += `<path d="${CK.pathD(sh, true)}" fill="${ic.dark}" opacity="0.45"/>`;
  flow.forEach((L, k) => { const lite = k % 2 === 0; s += CK.drybrush(C.r, L, lite ? 5 : 7, lite ? ic.lit : ic.dark, { dry: 0.75, body: false, op: lite ? 0.7 : 0.4, bristles: lite ? 3 : 4, profile: t => 0.25 + 0.75 * Math.sin(Math.PI * t) }); });
  C.raw(s + '</g></g>'); return cid; }
// foam where water breaks: clumps of white froth along pts, uneven in size, each a lumpy mass with a cool shade under
// it and a broken ink line, with a few hooked fingers of froth clawing forward (dir) off the edge; never a row of dots
function foam(C, pts, w, { dir = [1, 0.3], claws = 4, seed = 1, shade = '#8fb0c8' } = {}) { const Pp = CK.catmull(pts, 6), n = Pp.length; let s = '', acc = 0, k = 0;
  for (let i = 0; i < n; i++) { if (i) acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); const rr = w * [1, 0.55, 0.8, 0.45, 0.7][k % 5]; if (i && acc < rr * 1.25) continue; acc = 0; k++;
    const q = [Pp[i][0] + (C.r() - 0.5) * w * 0.5, Pp[i][1] + (C.r() - 0.5) * w * 0.5], b = CK.pathD(CK.blob(C.r, q, rr, 9, 0.5, 0.8), true);
    s += `<path d="${b}" fill="${shade}" transform="translate(${f(rr * 0.12)},${f(rr * 0.28)})" opacity="0.8"/><path d="${b}" fill="#f4f8fa" stroke="#1a2c40" stroke-width="1.2" stroke-opacity="0.55"/><path d="M${f(q[0] - rr * 0.5)},${f(q[1] - rr * 0.1)}q${f(rr * 0.3)},${f(-rr * 0.5)} ${f(rr * 0.8)},${f(-rr * 0.3)}" fill="none" stroke="#ffffff" stroke-width="${f(Math.max(1.4, rr * 0.2))}" stroke-linecap="round"/>`; }
  const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l];
  for (let c = 0; c < claws; c++) { const q = Pp[Math.floor(n * (0.15 + 0.75 * c / Math.max(1, claws - 1)))], L = w * [2.2, 1.4, 1.9, 1.2][(c + seed) % 4], a = Math.atan2(u[1], u[0]) + [0.2, -0.25, 0.45, 0][(c + seed) % 4], e = [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L], m = [q[0] + Math.cos(a - 0.5) * L * 0.6, q[1] + Math.sin(a - 0.5) * L * 0.6], hw = w * 0.36;
    s += `<path d="M${f(q[0] - u[1] * hw)},${f(q[1] + u[0] * hw)}Q${f(m[0] - u[1] * hw * 0.5)},${f(m[1] + u[0] * hw * 0.5)} ${f(e[0])},${f(e[1])}Q${f(m[0] + u[1] * hw)},${f(m[1] - u[0] * hw)} ${f(q[0] + u[1] * hw)},${f(q[1] - u[0] * hw)}Z" fill="#f4f8fa" stroke="#1a2c40" stroke-width="1.2" stroke-opacity="0.6"/>`; }
  C.raw(s); }

// a point ON the foe at card height y: u across its body at that height, from the side facing the heroes (0) to its back (1)
function onFoeY(F, y, u = 0.5) { const sp = foeSpan(F, y); if (!sp) return null; const front = F.facing < 0 ? sp[0] : sp[1], back = F.facing < 0 ? sp[1] : sp[0]; return [front + (back - front) * u, y]; }
// a foe placed FROM a contact point: it stands on the floor (feet) so that the card point pt lies on its body, u across it
// (0 = its front edge, 1 = its back) at pt's own height. For a hand, a nib, a seal or a blade that must touch it.
function foeOn(C, pose, pt, u = 0.3, o = {}) { const feet = o.feet ?? 606, m = hy.foe(C, pose, Object.assign({}, o, { at: [0, feet], measure: true })), q = onFoeY(m, pt[1], u);
  if (!q) throw new Error('foeOn: ' + Math.round(pt[1]) + ' is above or below the foe'); return hy.foe(C, pose, Object.assign({}, o, { at: [pt[0] - q[0], feet] })); }

// solve one arm so that a MEASURED point of the hero (pt: R => card point, e.g. R => R.grip() or R => R.palm()) lands
// nearest a target: scans that arm's shoulder and elbow. (surf.reach aims the hand's box; this aims the grip itself.)
function reachPt(C, pose, at, sc, o, side, pt, target, { sh = [-150, 40], el = [0, 135], step = 5 } = {}) { let best = null;
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) { const p = Object.assign({}, pose, { ['upperarm' + side]: a, ['forearm' + side]: b }), q = pt(hero(C, p, at, sc, o)), d = Math.hypot(q[0] - target[0], q[1] - target[1]); if (!best || d < best.d) best = { d, pose: p, q }; }
  return best; }

// a drift of cold along pts: a soft pale breath under a few wavering wisps of dry-brush, carrying a handful of ice
// splinters (thin kites of clear ice, each its own size, lying along the drift). No snowflake signs, no dot rows.
function coldDrift(C, pts, w = 16, { op = 0.8, shards = 7, seed = 1 } = {}) { P.inkDefs(C); const Pp = CK.catmull(pts, 10), N = CK.normals(Pp), n = Pp.length;
  C.raw(`<path d="${CK.pathD(Pp, false)}" fill="none" stroke="#e6f1f6" stroke-width="${f(w * 2.2)}" stroke-linecap="round" opacity="${f(op * 0.28)}" filter="url(#soft)"/>`);
  for (let k = 0; k < 4; k++) { const o = (k - 1.5) * w * 0.42, ph = seed + k * 1.9, a = Math.floor(n * 0.04 * k), b = n - Math.floor(n * 0.06 * (3 - k)); const L = []; for (let i = a; i < b; i += 2) { const t = i / (n - 1), wob = Math.sin(t * 9 + ph) * w * 0.28; L.push([Pp[i][0] + N[i][0] * (o + wob), Pp[i][1] + N[i][1] * (o + wob)]); }
    if (L.length > 2) C.raw(CK.drybrush(C.r, L, [5, 3.4, 4.2, 2.8][k], k % 2 ? '#cfe2ec' : '#f4fafc', { dry: 1, op: op * [0.75, 0.55, 0.65, 0.5][k], body: false, bristles: 3, profile: t => Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)) })); }
  for (let k = 0; k < shards; k++) { const i = Math.min(n - 2, Math.floor(n * (0.12 + 0.8 * (k + 0.5) / shards))), q = Pp[i], d = [Pp[i + 1][0] - q[0], Pp[i + 1][1] - q[1]], l = Math.hypot(d[0], d[1]) || 1, u = [d[0] / l, d[1] / l], nn = N[i], off = Math.sin(seed * 2 + k * 2.4) * w * 0.7, z = w * [0.7, 0.42, 0.9, 0.5, 0.62][k % 5], c = [q[0] + nn[0] * off, q[1] + nn[1] * off], tw = 0.35 * Math.sin(k * 1.7 + seed), ux = u[0] * Math.cos(tw) - u[1] * Math.sin(tw), uy = u[0] * Math.sin(tw) + u[1] * Math.cos(tw);
    const tip = [c[0] + ux * z, c[1] + uy * z], tail = [c[0] - ux * z * 0.55, c[1] - uy * z * 0.55], sa = [c[0] - uy * z * 0.2, c[1] + ux * z * 0.2], sb = [c[0] + uy * z * 0.16 + ux * z * 0.1, c[1] - ux * z * 0.16 + uy * z * 0.1];
    C.raw(`<path d="M${f(tail[0])},${f(tail[1])}L${f(sa[0])},${f(sa[1])}L${f(tip[0])},${f(tip[1])}L${f(sb[0])},${f(sb[1])}Z" fill="#e2f0f7" fill-opacity="0.92" stroke="#4a6a80" stroke-width="1.2" stroke-linejoin="round"/><path d="M${f(sa[0])},${f(sa[1])}L${f(tip[0])},${f(tip[1])}" stroke="#ffffff" stroke-width="1.3" opacity="0.9"/>`); } }

// ---- flung ink as strings (re-pass after the director's note on Scroll: "one blue sheet reads as cloth or a jellyfish").
// One string of ink thrown off an edge along pts (its whole flight, root to where it would land): it leaves the root as
// a fat gout, necks down to a thread within the first part of its length, the thread swells into a bead or two, and it
// breaks at brk: past the break only loose drops carry on along the same path, each a different size (drops: [t, size
// as a part of w]), with a short torn-off length of thread among them (px: drop sizes given in px). w = the gout's half-width at the root. The
// ribbon gives every piece its dark wet edge, shade side and gloss.
function strand(C, pts, w, course, { seed = 1, brk = 0.64, neck = 0.2, thread = 1.5, beads = [[0.34, 0.42], [0.52, 0.3]], drops = [[0.72, 0.34], [0.8, 0.14], [0.9, 0.46], [0.965, 0.2]], bit = 0.675, px = false } = {}) {
  const Pp = CK.catmull(pts, 14), n = Pp.length, kb = Math.max(6, Math.round(brk * (n - 1))), con = []; for (let i = 0; i <= kb; i += 2) con.push(Pp[i]); if (con[con.length - 1] !== Pp[kb]) con.push(Pp[kb]);
  const W = u => { const t = u * brk; let v = Math.max(thread * (1 - 0.45 * u), w * Math.exp(-Math.pow(t / neck, 1.7))); for (const [tb, a] of beads) v += w * a * Math.exp(-Math.pow((t - tb) / 0.028, 2)); return u > 0.93 ? v * (1 - (u - 0.93) / 0.07 * 0.7) : v; };
  ribbon(C, con, W, course, { seed, ends: 'none', streaks: 2, edge: 1.4, res: 6 });
  const dirAt = i => { const a = Pp[Math.max(0, i - 2)], b = Pp[Math.min(n - 1, i + 2)]; return [b[0] - a[0], b[1] - a[1]]; };
  if (bit) { const i0 = Math.round(bit * (n - 1)), i1 = Math.min(n - 1, i0 + Math.max(3, Math.round(n * 0.035))); if (i1 - i0 >= 2) ribbon(C, Pp.slice(i0, i1 + 1), u => thread * (0.5 + Math.sin(Math.PI * u)), course, { seed: seed + 3, ends: 'taper', streaks: 0, edge: 1.4, res: 4 }); }
  for (const [t, k] of drops) { const i = Math.round(t * (n - 1)); drop(C, Pp[i], px ? k : Math.max(1.6, w * k), course, dirAt(i)); }
  return { Pp, at: t => Pp[Math.max(0, Math.min(n - 1, Math.round(t * (n - 1))))] }; }
// one run of wet ink down a surface from p: a narrow track that swells to a bead at its foot, lit along one side
function run(C, p, L, w, course) { const ic = typeof course === 'string' ? INKC[course] : course, x = p[0], y = p[1];
  C.raw(`<path d="M${f(x - w)},${f(y)}C${f(x - w * 0.7)},${f(y + L * 0.6)} ${f(x - w * 0.6)},${f(y + L * 0.8)} ${f(x - w * 1.1)},${f(y + L)}A${f(w * 1.2)},${f(w * 1.2)} 0 1,0 ${f(x + w * 1.1)},${f(y + L)}C${f(x + w * 0.6)},${f(y + L * 0.8)} ${f(x + w * 0.7)},${f(y + L * 0.6)} ${f(x + w)},${f(y)}Z" fill="${ic.body}" stroke="${ic.dark}" stroke-width="1.4"/><path d="M${f(x - w * 0.3)},${f(y + 2)}L${f(x - w * 0.3)},${f(y + L * 0.8)}" stroke="${ic.lit}" stroke-width="${f(Math.max(1, w * 0.4))}" opacity="0.6"/><ellipse cx="${f(x - w * 0.4)}" cy="${f(y + L - w * 0.3)}" rx="${f(w * 0.45)}" ry="${f(w * 0.3)}" fill="#ffffff" opacity="0.7"/>`); }
// a shard of ice standing up from p (its foot on a surface), h tall, leaning lean (-1..1) to one side: a lit facet, a
// shade facet, an ink edge and a catch-light; for ice broken and heaved up round something frozen in
function iceShard(C, p, h, lean = 0, w) { w = w || h * 0.5; const tip = [p[0] + lean * h * 0.55, p[1] - h], l = [p[0] - w, p[1] + 1], r = [p[0] + w * 0.9, p[1] + 2], shl = [tip[0] - w * 0.55, tip[1] + h * 0.24], sh = [p[0] + lean * h * 0.3 + w * 0.18, p[1] - h * 0.5], rg = [p[0] + w * 0.2, p[1] + 4];
  C.raw(`<path d="M${f(l[0])},${f(l[1])}L${f(shl[0])},${f(shl[1])}L${f(tip[0])},${f(tip[1])}L${f(r[0])},${f(r[1])}L${f(rg[0])},${f(rg[1])}Z" fill="#dcecf4" stroke="#1a2630" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f(tip[0])},${f(tip[1])}L${f(r[0])},${f(r[1])}L${f(rg[0])},${f(rg[1])}L${f(sh[0])},${f(sh[1])}Z" fill="#8fb0c4" opacity="0.85"/><path d="M${f(l[0] + w * 0.3)},${f(l[1] - h * 0.14)}L${f(shl[0] + w * 0.2)},${f(shl[1] + h * 0.06)}" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/><path d="M${f(shl[0])},${f(shl[1])}L${f(tip[0])},${f(tip[1])}" stroke="#ffffff" stroke-width="1.2" opacity="0.7"/>`); }

// ---- light laid ON a figure along its own drawn outline (Hand Mirror: the ward as light on the company). The figure is
// drawn once more, unseen, into a mask (white where the rig drew him), so the light can never spill off his silhouette.
// fo = the rigFig options he was drawn with ({ at, scale, mirror, hide, rot }). from = the card point the light comes
// from; the rim is the band of his outline that faces it (the silhouette minus itself shifted toward the light, k px
// deep), coloured along band [p0, p1] by cols (one stop each, in order); wash = a faint tint over the whole figure
// that fades with distance from the light.
function figMask(C, key, pose, fo, { from, k = 0, blur = 0 } = {}) { const { rigFig } = require('./rig'), n0 = C.body.length;
  rigFig(C, key, pose, Object.assign({}, fo, { filter: undefined, only: fo.only })); const s = C.body.splice(n0).join('');
  const fid = 'fw' + C.id_(), mid = 'fm' + C.id_(); let fl = '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0" result="W"/>';
  if (k && from) { const c = fo.at, l = Math.hypot(from[0] - c[0], from[1] - c[1]) || 1, d = [(from[0] - c[0]) / l, (from[1] - c[1]) / l];
    fl += `<feOffset in="W" dx="${f(-d[0] * k)}" dy="${f(-d[1] * k)}" result="o"/><feComposite in="W" in2="o" operator="out" result="r"/>` + (blur ? `<feGaussianBlur in="r" stdDeviation="${blur}"/>` : ''); }
  C.def(`<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">${fl}</filter>`);
  C.def(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1920" height="1412"><g filter="url(#${fid})">${s}</g></mask>`); return mid; }
function lightOn(C, key, pose, fo, { from, band, cols, k = 7, rim = 0.9, wash = 0.16, reach = 420, spot } = {}) {
  // spot = [point, r]: the light falls as a patch round point (a beam's landing) instead of fading from its source
  if (!band) band = [[0, 0], [1, 0]];
  const gid = 'lg' + C.id_(), rid = 'lr' + C.id_(), st = cols.map((c, i) => `<stop offset="${f(i / Math.max(1, cols.length - 1))}" stop-color="${INKC[c] ? INKC[c].glow : c}"/>`).join('');
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(band[0][0])}" y1="${f(band[0][1])}" x2="${f(band[1][0])}" y2="${f(band[1][1])}">${st}</linearGradient>`);
  C.def(`<radialGradient id="${rid}" gradientUnits="userSpaceOnUse" cx="${f((spot || [from])[0][0])}" cy="${f((spot || [from])[0][1])}" r="${f(spot ? spot[1] : reach)}"><stop offset="0" stop-color="#fff" stop-opacity="1"/>${spot ? '<stop offset="0.55" stop-color="#fff" stop-opacity="0.8"/>' : ''}<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`);
  const wm = figMask(C, key, pose, fo), rm = figMask(C, key, pose, fo, { from, k, blur: 1.2 }), fadeM = 'lf' + C.id_();
  C.def(`<mask id="${fadeM}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1920" height="1412"><rect x="-400" y="-400" width="1920" height="1412" fill="url(#${rid})"/></mask>`);
  C.raw(`<g mask="url(#${fadeM})"><g mask="url(#${wm})" opacity="${wash}" style="mix-blend-mode:screen"><rect x="-400" y="-400" width="1920" height="1412" fill="url(#${gid})"/></g><g mask="url(#${rm})" opacity="${rim}"><rect x="-400" y="-400" width="1920" height="1412" fill="url(#${gid})"/></g></g>`); }

// reachPt for a hero drawn with ally() (so he may face left): scans one arm's shoulder and elbow so the MEASURED point
// pt(A) (A => A.grip(), A => A.palm()) lands nearest target. Returns { d, pose, q }.
function reachAlly(C, cls, pose, at, sc, ao, side, pt, target, { sh = [-150, 40], el = [0, 135], step = 6 } = {}) { let best = null;
  const tryP = (a, b) => { const p = Object.assign({}, pose, { ['upperarm' + side]: a, ['forearm' + side]: b }), q = pt(ally(C, cls, p, at, sc, ao)), d = Math.hypot(q[0] - target[0], q[1] - target[1]); if (!best || d < best.d) best = { d, pose: p, q, a, b }; };
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) tryP(a, b);
  // then refine round the best at a finer step (within the same limits)
  for (let st = step / 2; st >= 1; st /= 2) { const a0 = best.a, b0 = best.b; for (let da = -2; da <= 2; da++) for (let db = -2; db <= 2; db++) { const a = a0 + da * st, b = b0 + db * st; if (a >= sh[0] && a <= sh[1] && b >= el[0] && b <= el[1]) tryP(a, b); } }
  return best; }

// a scribe's brush held in a fist: the shaft runs through the grip point g along ax (unit, toward the hair) -- back
// beyond the fist by `back` px, forward `L` px to the brass ferrule, then the hair, a tapering tuft loaded with ink of
// course `ink` to a point. Turned wood with a lit edge and a shade edge; returns the point of the hair.
function brush(C, g, ax, L, { back = 40, w = 5, hair = 30, ink = 'void', col = '#6a4426' } = {}) { const n = [-ax[1], ax[0]], A = [g[0] - ax[0] * back, g[1] - ax[1] * back], B = [g[0] + ax[0] * L, g[1] + ax[1] * L];
  const at = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
  C.cel(poly([at(A, w * 0.8), at(B, w), at(B, -w), at(A, -w * 0.8)]), col, { w: 2.6, tone: 0.3, hatch: 0, rough: false });
  C.raw(`<path d="M${f(at(A, -w * 0.35)[0])},${f(at(A, -w * 0.35)[1])}L${f(at(B, -w * 0.4)[0])},${f(at(B, -w * 0.4)[1])}" stroke="#c89a68" stroke-width="1.8" opacity="0.8"/>`);
  // the ferrule: a short brass collar, banded
  const F1 = [B[0] + ax[0] * 12, B[1] + ax[1] * 12];
  C.cel(poly([at(B, w * 1.15), at(F1, w * 1.05), at(F1, -w * 1.05), at(B, -w * 1.15)]), '#b08a3a', { w: 2.4, tone: 0.3, hatch: 0, rough: false });
  C.raw(`<path d="M${f(at(B, -w * 0.5)[0])},${f(at(B, -w * 0.5)[1])}L${f(at(F1, -w * 0.5)[0])},${f(at(F1, -w * 0.5)[1])}" stroke="#f0d890" stroke-width="1.6"/>`);
  // the hair: swells just past the ferrule, then draws to a wet point dark with ink
  const tip = [F1[0] + ax[0] * hair, F1[1] + ax[1] * hair], m = [F1[0] + ax[0] * hair * 0.35, F1[1] + ax[1] * hair * 0.35], ic = INKC[ink];
  const hd = `M${f(at(F1, w)[0])},${f(at(F1, w)[1])}Q${f(at(m, w * 1.5)[0])},${f(at(m, w * 1.5)[1])} ${f(tip[0])},${f(tip[1])}Q${f(at(m, -w * 1.5)[0])},${f(at(m, -w * 1.5)[1])} ${f(at(F1, -w)[0])},${f(at(F1, -w)[1])}Z`, hid = 'bh' + C.id_();
  C.def(`<clipPath id="${hid}"><path d="${hd}"/></clipPath>`);
  C.raw(`<path d="${hd}" fill="#d8c8a8" stroke="#1a1008" stroke-width="2"/><g clip-path="url(#${hid})"><circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="${f(hair * 0.62)}" fill="${ic.body}"/><circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="${f(hair * 0.3)}" fill="${ic.dark}" opacity="0.6"/>`);
  for (const k of [-0.5, 0, 0.5]) C.raw(`<path d="M${f(at(F1, w * k)[0])},${f(at(F1, w * k)[1])}L${f(tip[0])},${f(tip[1])}" stroke="#8a7458" stroke-width="1" opacity="0.6"/>`);
  C.raw(`</g><path d="${hd}" fill="none" stroke="#1a1008" stroke-width="2"/><path d="M${f(at(m, w * 0.6)[0])},${f(at(m, w * 0.6)[1])}L${f(at(tip, w * 0.15)[0] - ax[0] * 6)},${f(at(tip, w * 0.15)[1] - ax[1] * 6)}" stroke="${ic.lit}" stroke-width="1.6" opacity="0.8" stroke-linecap="round"/>`);
  return tip; }

// reachPt, coarse then fine (the same answer in a fraction of the time): scan at `step`, then refine round the best
function reachFine(C, pose, at, sc, o, side, pt, target, { sh = [-150, 40], el = [0, 135], step = 8 } = {}) { let best = null;
  const tryP = (a, b) => { const p = Object.assign({}, pose, { ['upperarm' + side]: a, ['forearm' + side]: b }), q = pt(hero(C, p, at, sc, o)), d = Math.hypot(q[0] - target[0], q[1] - target[1]); if (!best || d < best.d) best = { d, pose: p, q, a, b }; };
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) tryP(a, b);
  for (let st = step / 2; st >= 1; st /= 2) { const a0 = best.a, b0 = best.b; for (let da = -2; da <= 2; da++) for (let db = -2; db <= 2; db++) { const a = a0 + da * st, b = b0 + db * st; if (a >= sh[0] && a <= sh[1] && b >= el[0] && b <= el[1]) tryP(a, b); } }
  return best; }
// solve the far arm so a shaft held in the fist runs along its axis to the point `tip`, with the grip L px back from
// it: reach, turn the fist, reach again, turn again (the grip swings round the wrist when the hand turns)
function holdTo(C, pose, at, sc, o, tip, L, ang, { sh = [-140, 20], el = [0, 72], lean = 0 } = {}) {
  const gT = [tip[0] - Math.cos(ang * Math.PI / 180) * L, tip[1] - Math.sin(ang * Math.PI / 180) * L];
  for (let it = 0; it < 3; it++) { pose = reachFine(C, pose, at, sc, o, '_f', R0 => R0.grip(), gT, { sh, el }).pose;
    const g0 = hero(C, pose, at, sc, o).grip(); pose = aimFar(C, pose, at, sc, Math.atan2(tip[1] - g0[1], tip[0] - g0[0]) * 180 / Math.PI, Object.assign({ hmin: -180, hmax: 180 }, o), lean); }
  const R = hero(C, pose, at, sc, o), g = R.grip(), ax = R.gripAxis(lean);
  return { pose, R, g, ax, off: Math.hypot(g[0] - gT[0], g[1] - gT[1]), aimOff: ((Math.atan2(tip[1] - g[1], tip[0] - g[0]) - Math.atan2(ax[1], ax[0])) * 180 / Math.PI + 540) % 360 - 180 }; }

// a burning line: one continuous body of fire standing on a base line (pts, left to right, on the ground or a hem),
// its top edge torn into tongues of uneven height and lean (H(t) = the envelope's height along the line, 0..1), the
// outer flame inked, a hotter middle and a white-hot core inside it -- never a row of stamped flames
function fireLine(C, pts, H, { lean = -0.25, step = 26, seed = 1, glowOp = 0.5 } = {}) { const Pp = CK.catmull(pts, 6), n = Pp.length, L = [0]; let acc = 0;
  for (let i = 1; i < n; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); L.push(acc); }
  const at = d => { d = Math.max(0, Math.min(acc, d)); let i = 1; while (i < n - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [Pp[i - 1][0] + (Pp[i][0] - Pp[i - 1][0]) * t, Pp[i - 1][1] + (Pp[i][1] - Pp[i - 1][1]) * t]; };
  // the tongues: each rises from a trough, swells, and draws to a curling tip leaning with the draught; widths and
  // heights uneven, and the troughs between them rounded (fire, not a saw)
  const T = []; let d = 0, j = 0; while (d < acc) { const w = step * (0.65 + 0.7 * Math.abs(Math.sin(seed * 3.1 + j * 1.7))); T.push([d, Math.min(acc, d + w), 0.55 + 0.55 * Math.abs(Math.sin(seed * 1.3 + j * 2.9)), Math.sin(seed + j * 1.9)]); d += w; j++; }
  const path = k => { let s2 = ''; const b0 = at(0); s2 += `M${f(b0[0])},${f(b0[1])}`;
    for (const [d0, d1, hk, wob] of T) { const a = at(d0), b = at(d1), m = at((d0 + d1) / 2), h = H(((d0 + d1) / 2) / acc) * hk * k, tip = [m[0] + lean * h + wob * 5, m[1] - h], c1 = [a[0] + (m[0] - a[0]) * 0.2, a[1] - h * 0.45], c2 = [tip[0] - (b[0] - a[0]) * 0.35, tip[1] + h * 0.45], c3 = [tip[0] + (b[0] - a[0]) * 0.12, tip[1] + h * 0.35], c4 = [b[0] - (b[0] - m[0]) * 0.1, b[1] - h * 0.5];
      s2 += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(tip[0])},${f(tip[1])}C${f(c3[0])},${f(c3[1])} ${f(c4[0])},${f(c4[1])} ${f(b[0])},${f(b[1] - H(d1 / acc) * k * 0.12)}`; }
    const e = at(acc); s2 += `L${f(e[0])},${f(e[1] + 3)}`; for (let i = n - 1; i >= 0; i -= 2) s2 += `L${f(Pp[i][0])},${f(Pp[i][1] + 3)}`; return s2 + 'Z'; };
  const mid = pts[Math.floor(pts.length / 2)]; C.glow(mid[0], mid[1] - H(0.5) * 0.5, Math.max(acc * 0.6, H(0.5) * 1.6), '#ff8a3a', glowOp);
  C.raw(`<path d="${path(1)}" fill="#c8481a" stroke="#2a0e04" stroke-width="2.2" stroke-linejoin="round"/><path d="${path(0.68)}" fill="#f08a2a"/><path d="${path(0.38)}" fill="#ffd98a"/><path d="${path(0.16)}" fill="#fff6dc" opacity="0.9"/>`); }

// a body of fire on a base line built of overlapping flames, each its own width, height and lean (taller ones behind,
// short ones in front), every one with a curling tip, a hotter middle and a white core; their bases merged by a bed of
// flame along the line. H(t) is the height envelope (px) along the line.
function fireMass(C, pts, H, { lean = -0.2, gap = 0.7, seed = 1, w0 = 13, glowOp = 0.55, bed: withBed = true } = {}) { const Pp = CK.catmull(pts, 6), n = Pp.length, L = [0]; let acc = 0;
  for (let i = 1; i < n; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); L.push(acc); }
  const at = d => { d = Math.max(0, Math.min(acc, d)); let i = 1; while (i < n - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [Pp[i - 1][0] + (Pp[i][0] - Pp[i - 1][0]) * t, Pp[i - 1][1] + (Pp[i][1] - Pp[i - 1][1]) * t]; };
  const fl = (b, h, w, ln) => { const tp = [b[0] + ln, b[1] - h], cu = ln * 0.5; return `M${f(b[0] - w)},${f(b[1])}C${f(b[0] - w * 1.25)},${f(b[1] - h * 0.42)} ${f(tp[0] - w * 0.4 - cu)},${f(tp[1] + h * 0.36)} ${f(tp[0])},${f(tp[1])}C${f(tp[0] + w * 0.2 - cu * 0.5)},${f(tp[1] + h * 0.28)} ${f(b[0] + w * 1.15)},${f(b[1] - h * 0.42)} ${f(b[0] + w)},${f(b[1])}Q${f(b[0])},${f(b[1] + w * 0.3)} ${f(b[0] - w)},${f(b[1])}Z`; };
  const F = []; let d = 0, j = 0; while (d <= acc) { const t = d / acc, k = 0.5 + 0.5 * Math.abs(Math.sin(seed * 2.3 + j * 2.71)), h = H(t) * k, w = Math.max(5, w0 * (0.6 + 0.5 * Math.abs(Math.sin(seed + j * 1.37))) * (0.6 + 0.4 * Math.min(1, h / 60))); F.push([at(d), h, w, (lean + 0.25 * Math.sin(seed * 5 + j * 1.9)) * h]); d += w * 2 * gap; j++; }
  const mid = at(acc / 2); C.glow(mid[0], mid[1] - H(0.5) * 0.5, Math.max(acc * 0.55, H(0.5) * 1.5), '#ff8a3a', glowOp);
  F.sort((a, b) => b[1] - a[1]);
  let s = ''; for (const [b, h, w, ln] of F) if (h > 4) s += `<path d="${fl(b, h, w, ln)}" fill="#c8481a" stroke="#2a0e04" stroke-width="2" stroke-linejoin="round"/><path d="${fl([b[0], b[1] - 1], h * 0.66, w * 0.62, ln * 0.7)}" fill="#f08a2a"/><path d="${fl([b[0], b[1] - 2], h * 0.36, w * 0.34, ln * 0.4)}" fill="#ffd98a"/>`;
  C.raw(s);
  // the bed the flames stand in: a low glowing band along the line hiding their roots
  if (!withBed) return; const bed = []; for (let i = 0; i < n; i += 2) bed.push([Pp[i][0], Pp[i][1] - 4 - Math.min(10, H(L[i] / acc) * 0.12)]); for (let i = n - 1; i >= 0; i -= 2) bed.push([Pp[i][0], Pp[i][1] + 3]);
  C.raw(`<path d="${smooth(bed, true, 0.3)}" fill="#ffb040" stroke="#5a1a04" stroke-width="1.4"/>`); }

// a body of fire standing on a base line (pts, left to right): one continuous inked silhouette made of swaying tongues of
// uneven width and height (each an S-bent flame that curls at its tip), with its own hotter middle and core shapes (not
// scaled copies of the outline), loose licks breaking off above the tallest tongues, and the outline inked only round the
// whole body (no seams between tongues). H(t) = height envelope (px) along the line; lean = tip drift per px of height.
function fireBody(C, pts, H, { lean = 0, seed = 1, step = 30, glowOp = 0.5, licks = 0.5, ink = 2.4 } = {}) { const Pp = CK.catmull(pts, 6), n = Pp.length, L = [0]; let acc = 0;
  for (let i = 1; i < n; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); L.push(acc); }
  const at = d => { d = Math.max(0, Math.min(acc, d)); let i = 1; while (i < n - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [Pp[i - 1][0] + (Pp[i][0] - Pp[i - 1][0]) * t, Pp[i - 1][1] + (Pp[i][1] - Pp[i - 1][1]) * t]; };
  const rr = k => Math.abs(Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1;
  // one tongue: centre line sways (an S), half width swells low and draws to a curled tip
  const tongue = (b, h, w, ln, ph, sw) => { const Lf = [], Rt = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, cx = b[0] + ln * Math.pow(t, 1.4) + sw * Math.sin(Math.PI * 1.6 * t + ph) * t, cy = b[1] - h * t, hw = w * Math.pow(1 - t, 0.85) * (1 + 0.35 * Math.sin(Math.PI * t)) + 0.6;
      const curl = t > 0.75 ? (t - 0.75) * 4 * sw * 0.5 : 0; Lf.push([cx - hw + curl, cy]); Rt.push([cx + hw + curl, cy]); }
    return smooth([[b[0] - w * 1.1, b[1] + 3], ...Lf, ...Rt.reverse(), [b[0] + w * 1.1, b[1] + 3]], true, 0.5); };
  const T = []; let d = -step * 0.3, j = 0;
  while (d <= acc + step * 0.3) { const t = Math.max(0, Math.min(1, d / acc)), h = H(t) * (0.55 + 0.6 * rr(j)), w = step * (0.5 + 0.45 * rr(j + 40)) * (0.75 + 0.25 * Math.min(1, h / 80));
    T.push({ b: at(d), h, w, ln: (lean + 0.18 * (rr(j + 80) - 0.5)) * h, ph: rr(j + 120) * 6.28, sw: (rr(j + 160) < 0.5 ? -1 : 1) * (0.4 + 0.6 * rr(j + 170)) * Math.min(34, h * 0.26) }); d += step * (0.55 + 0.4 * rr(j + 200)); j++; }
  T.sort((a, b) => b.h - a.h);
  const lk = []; for (const [k, q] of T.entries()) if (q.h > 50 && rr(k + 300) < licks) { const tp = [q.b[0] + q.ln * 1.15 + q.sw * 0.4, q.b[1] - q.h * (1.12 + 0.12 * rr(k + 340))]; lk.push({ b: [tp[0], tp[1]], h: q.h * (0.2 + 0.12 * rr(k + 360)), w: q.w * 0.32, ln: q.ln * 0.2, ph: q.ph, sw: q.sw * 0.3 }); }
  const all = [...T, ...lk], outer = all.map(q => tongue(q.b, q.h, q.w, q.ln, q.ph, q.sw)).join(' ');
  const mid = T.filter(q => q.h > 14).map(q => tongue([q.b[0] + q.sw * 0.1, q.b[1]], q.h * 0.62, q.w * 0.6, q.ln * 0.55, q.ph + 1.1, q.sw * 0.7)).join(' ') + lk.map(q => tongue(q.b, q.h * 0.5, q.w * 0.45, q.ln, q.ph, 0)).join(' ');
  const core = T.filter(q => q.h > 24).map(q => tongue([q.b[0], q.b[1]], q.h * 0.3, q.w * 0.36, q.ln * 0.25, q.ph + 2.3, q.sw * 0.35)).join(' ');
  const mp = at(acc / 2); if (glowOp) C.glow(mp[0], mp[1] - H(0.5) * 0.5, Math.max(acc * 0.55, H(0.5) * 1.5), '#ff8a3a', glowOp);
  C.raw(`<path d="${outer}" fill="none" stroke="#2a0e04" stroke-width="${ink * 2}" stroke-linejoin="round"/><path d="${outer}" fill="#c8481a"/><path d="${mid}" fill="#f08a2a"/><path d="${core}" fill="#ffd27a"/>`);
  return T; }
module.exports = { fireBody, fireMass, fireLine, reachFine, holdTo, brush, reachAlly, figMask, lightOn, iceShard, strand, run, coldDrift, reachPt, onFoeY, foeOn, waterMass, foam, ribbon, drop, fallPath, pour, crown, sling, foePoly, foeSpan, onFoe, foeFront, inFoe, foeWidth, cord, HANG, RUNES, runePts, runeCut, runePaint, pinPad, liquid, ember, waxSeal, scallop, ally, aimFar, obj, pin, inImg, pinAlong, INKC, hero, inkBlot, inkStroke, pinPart, glow, spark };
