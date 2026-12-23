'use strict';
// Hexweaver batch helpers (hx). Only what the shared parts lack:
//  - the hexweaver rig measured properly (its arms and legs are drawn as one outline split at the joint, so the shared
//    R.bbox / R.pts do not see the forearm, and R.bbox('hand_f') is polluted by the legs): fists from the wrist joints,
//    the forearm's real outline, an arm solver that uses those;
//  - the Hexweaver cut-outs with their void hole filled (rd/hx_obj/<id>.png, made by rd/hx_obj/clean.py), pinned with a
//    scale kept to 4 decimals and the figure filter in card units;
//  - cord, thread, knots round a foe's neck (the Hex mark: a knotted cord tied ON the foe, measured from its outline),
//    blood along a limb, an iron pin, rot.
const fs = require('fs');
const K = require('./r2kit'), P = require('./r2parts'), S = require('./surf'), CK = require('../card_kit');
const { rigFig } = require('./rig'), Kit = require('./kit');
const { f, INK, poly, smooth } = K;
const CLS = 'hexweaver';
const f4 = v => (+v).toFixed(4);
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const D = (pp, close) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (close ? 'Z' : '');

// ---- the rig
const blank = () => new Kit.Card('x', { back: false });
// measure a pose without drawing it
function probe(pose, o) { return rigFig(blank(), CLS, pose, Object.assign({ measure: true }, o)); }   // measure: joints only, nothing drawn (23 Dec: a solve drew the whole figure thousands of times)
// draw the posed figure under the scene light; extra: { only: [...] } redraws just those bones over what came since
function draw(C, pose, o, extra = {}) { let R; K.lit(C, () => { R = rigFig(C, CLS, pose, Object.assign({ filter: extra.only ? undefined : 'url(#fig)' }, o, extra)); }); return R; }
// the centre of a fist: the wrist joint (the rig's grip is drawn centred on it)
const fist = (R, side = 'n') => R.J('hand_' + side);
// solve an arm: the shoulder and elbow angles (pose values, relative to rest) that put the fist nearest target
function reach(base, o, side, target, { sh = [-170, 40], el = [-85, 85], step = 4 } = {}) { let best = null;
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) { const pose = Object.assign({}, base, { ['upperarm_' + side]: a, ['forearm_' + side]: b }), c = probe(pose, o).J('hand_' + side), d = Math.hypot(c[0] - target[0], c[1] - target[1]);
    if (!best || d < best.d) best = { d, pose, c, a, b }; }
  // refine by single degrees round the best
  const a0 = best.a, b0 = best.b; for (let a = a0 - step; a <= a0 + step; a++) for (let b = b0 - step; b <= b0 + step; b++) { const pose = Object.assign({}, base, { ['upperarm_' + side]: a, ['forearm_' + side]: b }), c = probe(pose, o).J('hand_' + side), d = Math.hypot(c[0] - target[0], c[1] - target[1]); if (d < best.d) best = { d, pose, c, a, b }; }
  return best; }
// solve an arm when more than one bend reaches the target: of all the poses whose fist lands within tol of it, the one
// with the lowest score(R) (R = the probed rig; e.g. R => R.J('forearm_f')[1] for the highest elbow)
function reachPick(base, o, side, target, score, { sh = [-180, 180], el = [-180, 180], step = 3, tol = 5 } = {}) { let best = null, near = null;
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) { const pose = Object.assign({}, base, { ['upperarm_' + side]: a, ['forearm_' + side]: b }), R = probe(pose, o), c = R.J('hand_' + side), d = Math.hypot(c[0] - target[0], c[1] - target[1]);
    if (!near || d < near.d) near = { d, pose, c, a, b };
    if (d <= tol) { const sv = score(R); if (!best || sv < best.sv) best = { d, pose, c, a, b, sv }; } }
  if (!best) return near;
  // refine by single degrees round the pick, keeping to the same bend
  const a0 = best.a, b0 = best.b; for (let a = a0 - step; a <= a0 + step; a++) for (let b = b0 - step; b <= b0 + step; b++) { const pose = Object.assign({}, base, { ['upperarm_' + side]: a, ['forearm_' + side]: b }), c = probe(pose, o).J('hand_' + side), d = Math.hypot(c[0] - target[0], c[1] - target[1]); if (d < best.d) best = { d, pose, c, a, b, sv: best.sv }; }
  return best; }
// the forearm's real outline under a pose. The rig draws upper arm and forearm as one outline, so its points are read
// at rest (figure space) and the ones beyond the elbow are carried through the forearm's own transform.
let REST = null;
function restPts(bone) { if (!REST) { const R0 = rigFig(blank(), CLS, {}, { at: [0, 0], scale: 1 }), A = R0.h.joint('pelvis'); REST = { R0, A }; }
  return REST.R0.pts(bone).map(q => [q[0] + REST.A[0], q[1] + REST.A[1]]); }
function forearm(R, side = 'n') { const J = R.h.J, E = J['forearm_' + side].pivot, W = J['hand_' + side].pivot, L0 = Math.hypot(W[0] - E[0], W[1] - E[1]), u0 = [(W[0] - E[0]) / L0, (W[1] - E[1]) / L0], n0 = [-u0[1], u0[0]];
  // rest outline points lying along the forearm, as (along, across)
  const pts = restPts('upperarm_' + side).map(q => [(q[0] - E[0]) * u0[0] + (q[1] - E[1]) * u0[1], (q[0] - E[0]) * n0[0] + (q[1] - E[1]) * n0[1]]).filter(q => q[0] > L0 * 0.08 && q[0] < L0 * 1.02 && Math.abs(q[1]) < 30);
  const widthAt = t => { let lo = 0, hi = 0, band = L0 * 0.16; for (const q of pts) if (Math.abs(q[0] - t * L0) < band) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } return [lo, hi]; };
  const e = R.J('forearm_' + side), w = R.J('hand_' + side), L = Math.hypot(w[0] - e[0], w[1] - e[1]), u = [(w[0] - e[0]) / L, (w[1] - e[1]) / L], n = [-u[1], u[0]], k = L / L0;
  // card points: at(t, s) with t along the forearm (0 elbow, 1 wrist) and s across it (-1 one edge, +1 the other)
  const at = (t, s = 0) => { const [lo, hi] = widthAt(t), off = (s >= 0 ? hi * s : -lo * s) * k; return [e[0] + u[0] * L * t + n[0] * off, e[1] + u[1] * L * t + n[1] * off]; };
  // which side of the limb is its upper edge on the card (n may point up or down)
  const up = n[1] < 0 ? 1 : -1;
  return { e, w, L, u, n, at, top: (t, s = 1) => at(t, up * s), bot: (t, s = 1) => at(t, -up * s), half: t => { const [lo, hi] = widthAt(t); return (hi - lo) / 2 * k; } }; }

// ---- one filter for a lit prop: the figure filter (halo, ink edge) and the scene light (K.lit) in a single pass, over
// a region in card units. Nesting the two (K.lit round a 'fig' group) is what the shared tools do, but when a rig has
// been drawn earlier Chrome clips the inner filter's halo to the prop's own image rectangle: a pale box round the prop.
function litDef(C) { if (C._hxlit) return 'hxlit'; C._hxlit = 1; const G = process.env.RD_STYLE === 'grit', light = C.pal[3], out = G ? 2.8 : 3.2, halo = G ? 11 : 13, hop = G ? 0.36 : 0.55;
  C.def(`<filter id="hxlit" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1520" height="1012" color-interpolation-filters="sRGB">`
    + `<feMorphology in="SourceAlpha" operator="dilate" radius="${halo}" result="hd"/><feGaussianBlur in="hd" stdDeviation="${halo * 0.7}" result="hb"/><feFlood flood-color="${light}" flood-opacity="${hop}"/><feComposite in2="hb" operator="in" result="halo"/>`
    + `<feMorphology in="SourceAlpha" operator="dilate" radius="${out}" result="od"/><feFlood flood-color="#120906"/><feComposite in2="od" operator="in" result="line"/>`
    + `<feMerge result="F"><feMergeNode in="halo"/><feMergeNode in="line"/><feMergeNode in="SourceGraphic"/></feMerge>`
    + `<feColorMatrix in="F" type="saturate" values="0.78" result="s"/><feComponentTransfer in="s" result="d"><feFuncR type="linear" slope="0.84"/><feFuncG type="linear" slope="0.82"/><feFuncB type="linear" slope="0.8"/></feComponentTransfer>`
    + `<feOffset in="F" dx="-7" dy="5" result="o"/><feComposite in="F" in2="o" operator="out" result="rimA"/><feGaussianBlur in="rimA" stdDeviation="1.2" result="rimB"/><feFlood flood-color="${light}" flood-opacity="0.75"/><feComposite in2="rimB" operator="in" result="rimC"/>`
    + `<feMerge><feMergeNode in="d"/><feMergeNode in="rimC"/></feMerge></filter>`); return 'hxlit'; }
// draw fn's output as a lit prop (use this, not K.lit round a 'fig' group, for anything drawn after the hero)
function lit(C, fn) { C.raw(`<g filter="url(#${litDef(C)})">`); fn(); C.raw('</g>'); }

// ---- cut-outs with the void hole filled (rd/hx_obj), pinned by their own pixels
const OBJ = '/home/claude/ostium/build/emblem2/_objcut/', OWN = __dirname + '/hx_obj/';
const META = JSON.parse(fs.readFileSync(OBJ + 'meta.json', 'utf8'));
const fileOf = id => (fs.existsSync(OWN + id + '.png') && HAVE.includes(id) ? OWN : OBJ) + id + '.png';
const HAVE = ['hedge_charm', 'cracked_glass', 'mirror_mirror', 'echoing_hex', 'hand_it_back', 'pass_it_on', 'bloodletting', 'ring_the_bell', 'glint', 'blood_price', 'twist_the_pin', 'whispered_name', 'hags_finger', 'take_the_rot', 'bad_tidings', 'tithe_of_blood', 'martyrs_pin', 'knell', 'dirge', 'mirror_shard', 'blood_on_the_poppets', 'old_wounds', 'toll_the_hour', 'passing_bell', 'borrowed_strength', 'turn_the_glass', 'backed_with_silver', 'pact_of_bones', 'sin_eater', 'deaths_ledger', 'witching_hour', 'scapegoat'];   // the ones clean.py has made
// image point ip lands on card point cp, turned a degrees, scaled s (sy: a different vertical scale, for a thing lying
// flat seen from above; flip mirrors it first). lit: halo, ink edge and scene light in one filter (do NOT wrap in K.lit)
function pin(C, id, ip, cp, a = 0, s = 1, { flip = false, sy, flat = 1, lit = true, clip, op = 1, clipIn } = {}) {
  C._hxp = C._hxp || {}; const ref = 'hxp_' + id;
  if (!C._hxp[id]) { C._hxp[id] = 1; const b = fs.readFileSync(fileOf(id)), w = b.readUInt32BE(16), h = b.readUInt32BE(20); C.def(`<image id="${ref}" href="data:image/png;base64,${b.toString('base64')}" x="0" y="0" width="${w}" height="${h}"/>`); }
  const sv = sy == null ? s : sy;
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}${op < 1 ? ` opacity="${op}"` : ''}${lit ? ` filter="url(#${litDef(C)})"` : ''}><g transform="translate(${f(cp[0])},${f(cp[1])}) scale(1,${f4(flat)}) rotate(${(+a).toFixed(2)}) scale(${f4(flip ? -s : s)},${f4(sv)}) translate(${f(-ip[0])},${f(-ip[1])})"${clipIn ? ` clip-path="url(#${clipIn})"` : ''}><use href="#${ref}"/></g></g>`);
  const at = q => pinAt(ip, cp, a, s, q, flip, sv, flat);
  // the same placement as surf.js wants it ({ at, h, rot, flip }): only when the scale is even
  const M = META[id], pl = { at: at([M.w / 2, M.h / 2]), h: M.h * s, rot: a, flip };
  return { at, a, s, sy: sv, flat, pl, id, ip, cp, flip };
}
// (flat: the whole thing then squashed toward the card's horizontal, for something lying on a table seen from above)
function pinAt(ip, cp, a, s, q, flip = false, sy, flat = 1) { const r = a * Math.PI / 180, x = (q[0] - ip[0]) * (flip ? -s : s), y = (q[1] - ip[1]) * (sy == null ? s : sy); return [cp[0] + x * Math.cos(r) - y * Math.sin(r), cp[1] + (x * Math.sin(r) + y * Math.cos(r)) * flat]; }
// a pin measured before it is drawn (to place other things from its points)
function pinPlan(id, ip, cp, a = 0, s = 1, o = {}) { const sv = o.sy == null ? s : o.sy, at = q => pinAt(ip, cp, a, s, q, o.flip, sv, o.flat || 1), M = META[id]; return { at, a, s, sy: sv, flat: o.flat || 1, pl: { at: at([M.w / 2, M.h / 2]), h: M.h * s, rot: a, flip: !!o.flip }, id, ip, cp, flip: !!o.flip, put: C => pin(C, id, ip, cp, a, s, o) }; }
// draw in a pinned image's own pixel frame
function inPin(C, pn, fn) { C.g(`translate(${f(pn.cp[0])},${f(pn.cp[1])}) scale(1,${f4(pn.flat || 1)}) rotate(${(+pn.a).toFixed(2)}) scale(${f4(pn.flip ? -pn.s : pn.s)},${f4(pn.sy)}) translate(${f(-pn.ip[0])},${f(-pn.ip[1])})`, fn); }
// traced features (trace/<id>.json) under a pin, as card points
const feats = id => JSON.parse(fs.readFileSync(`${__dirname}/../../../trace/hx__${id}.json`, "utf8"));   // this batch's traces carry its prefix
const tr = (pn, pts) => pts.map(q => pn.at(q));
const region = (pn, name) => tr(pn, feats(pn.id).regions[name]);
const line = (pn, name) => tr(pn, feats(pn.id).lines[name]);
const point = (pn, name) => pn.at(feats(pn.id).points[name]);

// ---- cord, thread, knots
// a thin thread along pts: an ink edge, a pale body, a lit side; taut ones are straight, slack ones sag
function thread(C, pts, w = 3, { col = '#e8e0cc', edge = '#1a120c', lite = '#fffaf0', res = 8 } = {}) { const Pp = pts.length > 2 ? CK.catmull(pts, res) : pts, d = D(Pp);
  C.raw(`<path d="${d}" fill="none" stroke="${edge}" stroke-width="${f(w + 2.6)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(Pp.map(q => [q[0] - 0.5, q[1] - w * 0.22]))}" fill="none" stroke="${lite}" stroke-width="${f(Math.max(0.8, w * 0.3))}" stroke-linecap="round" opacity="0.8"/>`); return Pp; }
// a knot pulled tight in a cord at p, lying along angle a (degrees): a lump of three crossing turns, wider than the
// cord, each turn shaded on its under side, the cord's lay marked on it
function knot(C, p, r = 9, a = 0, { col = '#c4a878', dark = '#5a4024', lite = '#f0dcae' } = {}) { P.at(C, p, a, r / 9, C2 => {
  C2.raw(`<path d="M-11,-2C-12,-9 -5,-11 0,-9C5,-11 12,-8 11,-1C13,6 6,10 0,9C-6,11 -13,7 -11,-2Z" fill="${col}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M-11,1C-9,8 -4,10 0,9C6,10 12,6 11,-1C8,4 2,5 -3,4C-7,4 -10,3 -11,1Z" fill="${dark}" opacity="0.55"/>`
    + `<path d="M-4,-9C-7,-3 -6,4 -2,9M3,-9C0,-3 1,4 5,8" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`
    + `<path d="M-9,-4L-6,-1M-1,-6L2,-3M6,-6L9,-3M-8,3L-5,6M1,3L4,6" fill="none" stroke="${dark}" stroke-width="1.2" stroke-linecap="round" opacity="0.9"/>`
    + `<path d="M-8,-6C-6,-8 -3,-8 -1,-7M4,-8C6,-8 8,-7 9,-5" fill="none" stroke="${lite}" stroke-width="1.4" stroke-linecap="round"/>`); }); }
// a frayed end of a cord at p, the strands spreading along angle a
function fray(C, p, a = 90, L = 14, { col = '#d8c49a' } = {}) { P.at(C, p, a, 1, C2 => { let s = ''; for (const k of [-0.5, -0.2, 0.1, 0.42]) s += `<path d="M0,0Q${f(L * 0.5)},${f(k * L * 0.4)} ${f(L * (0.8 + Math.abs(k) * 0.3))},${f(k * L)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M0,0Q${f(L * 0.5)},${f(k * L * 0.4)} ${f(L * (0.8 + Math.abs(k) * 0.3))},${f(k * L)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`; C2.raw(s); }); }
// where a level line at y crosses a foe's outline: its leftmost and rightmost crossing (the foe's real edges there)
function foeSpan(F, y) { const o = F.outline, xs = []; for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); }
  return xs.length ? [Math.min(...xs), Math.max(...xs)] : null; }
// the Hex mark: a knotted cord tied round a foe's neck, under its hood. It runs from one real edge of the foe to the
// other, sagging round the neck, tucks just past both edges, and is knotted at the front with a short tail hanging.
function hexCord(C, F, { w = 7, knots = 1, drop = 0 } = {}) { const H = 600 * F.s, y = F.collar[1] + 0.012 * H + drop, sp = foeSpan(F, y); if (!sp) return null;
  const x0 = sp[0] - 2, x1 = sp[1] + 2, sag = 0.022 * H, fr = F.facing < 0 ? 0.3 : 0.7, kx = x0 + (x1 - x0) * fr;
  const pts = [[x0, y - sag * 0.4], [x0 + (x1 - x0) * 0.25, y + sag * 0.7], [(x0 + x1) / 2, y + sag], [x0 + (x1 - x0) * 0.75, y + sag * 0.7], [x1, y - sag * 0.4]];
  const cid = 'hc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`); S.rope(C, pts, w, { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' }); C.raw('</g>');
  const ky = y + sag * (1 - Math.pow(Math.abs(fr - 0.5) * 2, 2) * 0.3);
  // the tail first, then the knot over its root
  const tail = [[kx, ky], [kx - 3 * F.facing, ky + 0.03 * H], [kx + 2 * F.facing, ky + 0.062 * H]]; S.rope(C, tail, w * 0.8, { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' }); fray(C, tail[2], 90, w * 1.4);
  for (let i = 0; i < knots; i++) knot(C, [kx + i * w * 1.9 * -F.facing, ky - i * 1], w * 1.25, i * 14 - 8);
  return { y, x0, x1, knot: [kx, ky] }; }

// ---- iron
// a bell's clapper, drawn in the bell's own pixel frame (inside X.inPin): an iron rod from its hanging point down to a
// ball at b; r = the ball's radius. The rod is clipped by the caller to the bell's mouth; the ball is not.
function clapperRod(C2, a, b, w = 20) { const d = norm([b[0] - a[0], b[1] - a[1]]), n = [-d[1], d[0]], q = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
  C2.raw(`<path d="${D([q(a, -w * 0.4), q(b, -w * 0.5), q(b, w * 0.5), q(a, w * 0.4)], true)}" fill="#55585e" stroke="${INK}" stroke-width="${f(w * 0.45)}" stroke-linejoin="round"/><path d="${D([q(a, -w * 0.12), q(b, -w * 0.18)])}" stroke="#aeb2b8" stroke-width="${f(w * 0.2)}" fill="none"/><path d="${D([q(a, w * 0.22), q(b, w * 0.3)])}" stroke="#25262b" stroke-width="${f(w * 0.26)}" fill="none" opacity="0.8"/>`); }
function clapperBall(C2, b, r = 50) { const id = 'cb' + C2.id_();
  C2.def(`<radialGradient id="${id}" cx="0.36" cy="0.32" r="0.8"><stop offset="0" stop-color="#b4b8c0"/><stop offset="0.45" stop-color="#70747c"/><stop offset="1" stop-color="#303238"/></radialGradient>`);
  C2.raw(`<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(r)}" fill="url(#${id})" stroke="${INK}" stroke-width="${f(r * 0.2)}"/>`
    + `<path d="M${f(b[0] - r * 0.78)},${f(b[1] + r * 0.3)}A${f(r * 0.86)},${f(r * 0.86)} 0 0,0 ${f(b[0] + r * 0.74)},${f(b[1] + r * 0.36)}A${f(r * 1.1)},${f(r * 1.1)} 0 0,1 ${f(b[0] - r * 0.78)},${f(b[1] + r * 0.3)}Z" fill="#141418" opacity="0.5"/>`
    + `<ellipse cx="${f(b[0] - r * 0.34)}" cy="${f(b[1] - r * 0.38)}" rx="${f(r * 0.26)}" ry="${f(r * 0.17)}" transform="rotate(-35 ${f(b[0] - r * 0.34)} ${f(b[1] - r * 0.38)})" fill="#e4e6ea" opacity="0.85"/>`
    + `<path d="M${f(b[0] - r * 0.5)},${f(b[1] + r * 0.62)}Q${f(b[0])},${f(b[1] + r * 0.86)} ${f(b[0] + r * 0.5)},${f(b[1] + r * 0.6)}" fill="none" stroke="#7c8088" stroke-width="${f(r * 0.07)}" opacity="0.7"/>`); }
// sound leaving a struck bell: brushed crescents spreading from c toward dir, each one further out, longer, thinner
// and fainter than the last; every crescent is thick at its middle and runs out to a point at both ends
function toll(C, c, dir, { n = 3, r0 = 70, dr = 62, spread = 0.9, w = 13, col, op = 0.7 } = {}) { P.inkDefs(C); const a0 = Math.atan2(dir[1], dir[0]); let s2 = '';
  for (let i = 0; i < n; i++) { const r = r0 + dr * i, sp = spread * (1 - i * 0.1), A = [], B = [], ww = w * (1 - i * 0.22);
    for (let k = 0; k <= 16; k++) { const t = k / 16, a = a0 - sp + 2 * sp * t, th = ww * Math.pow(Math.sin(Math.PI * t), 0.8) * (0.85 + 0.3 * C.r()); A.push([c[0] + Math.cos(a) * (r + th / 2), c[1] + Math.sin(a) * (r + th / 2)]); B.push([c[0] + Math.cos(a) * (r - th / 2), c[1] + Math.sin(a) * (r - th / 2)]); }
    s2 += `<path d="${D(A.concat(B.reverse()), true)}" fill="${col || C.pal[3]}" opacity="${f((op - i * 0.16) * 10) / 10}"/>`; }
  C.raw(`<g filter="url(#kRough)">${s2}</g>`); }

// ---- cracks
// cracks run out from one point p: each a broken line with a branch, cut as a dark groove with a pale lip beside it
// (fresh wax, chipped stone). n cracks, the longest about R; lip = the colour of the broken edge. Returns nothing.
function cracks(C, p, R = 60, n = 5, { lip = '#f0b8a8', groove = '#2a0806', w = 2.4, a0 = 0, sq = 1 } = {}) { const r = C.r; let g = '', l = '';
  const seg = (a, b, ww) => { const d = `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; l += `<path d="${d}" stroke-width="${f(ww * 0.8)}" transform="translate(${f(w * 0.5)},${f(w * 0.7)})"/>`; g += `<path d="${d}" stroke-width="${f(ww)}"/>`; };
  for (let k = 0; k < n; k++) { let aa = a0 + (k / n) * 6.283 + (r() - 0.5) * 1.1, q = p; const L = R * (0.38 + 0.62 * r()), m = 6;
    for (let j = 1; j <= m; j++) { aa += (r() - 0.5) * 1.0; const q2 = [q[0] + Math.cos(aa) * L / m, q[1] + Math.sin(aa) * L / m * sq], ww = w * (1.35 - 1.05 * j / m); seg(q, q2, ww);
      if (j === 2 || (j === 4 && r() < 0.6)) { const ab = aa + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.5), bl = L * (0.16 + 0.2 * r()), q3 = [q2[0] + Math.cos(ab) * bl * 0.5, q2[1] + Math.sin(ab) * bl * 0.5 * sq], q4 = [q3[0] + Math.cos(ab + 0.4) * bl * 0.5, q3[1] + Math.sin(ab + 0.4) * bl * 0.5 * sq]; seg(q2, q3, ww * 0.6); seg(q3, q4, ww * 0.35); }
      q = q2; } }
  C.raw(`<g fill="none" stroke="${lip}" stroke-linejoin="round" stroke-linecap="round" opacity="0.85">${l}</g><g fill="none" stroke="${groove}" stroke-linejoin="round" stroke-linecap="round">${g}</g>`); }

// ---- furniture
// a three-legged milking stool, c = the middle of its seat's top face, rx = the seat's half-width (ry its half-depth as
// seen, th its thickness, h from the top face down to the floor). Back leg first, then the two near legs, the seat's
// edge (shadowed), the top face (lit, with the rings of the wood and a split), all inked. Returns { c, floor }.
function stool(C, c, rx = 60, { ry, th = 13, h = 74, wood = '#8a6a44', dark = '#3e2c1a', lite = '#c8a878' } = {}) { ry = ry || rx * 0.3; const [x, y] = c, fy = y + h;
  const leg = (x0, x1, w0, w1, col) => `<path d="M${f(x0 - w0)},${f(y + th * 0.6)}L${f(x0 + w0)},${f(y + th * 0.6)}L${f(x1 + w1)},${f(fy)}L${f(x1 - w1)},${f(fy)}Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${f(x0 - w0 * 0.3)},${f(y + th + 4)}L${f(x1 - w1 * 0.3)},${f(fy - 4)}" stroke="${lite}" stroke-width="1.6" opacity="0.5" fill="none"/>`;
  const el = (k, dy = 0) => `M${f(x - rx * k)},${f(y + dy)}A${f(rx * k)},${f(ry * k)} 0 1,0 ${f(x + rx * k)},${f(y + dy)}A${f(rx * k)},${f(ry * k)} 0 1,0 ${f(x - rx * k)},${f(y + dy)}Z`;
  C.raw(leg(x + rx * 0.12, x + rx * 0.2, 6, 5, dark)
    + leg(x - rx * 0.62, x - rx * 0.86, 7.5, 6, wood) + leg(x + rx * 0.6, x + rx * 0.88, 7.5, 6, dark)
    + `<path d="M${f(x - rx)},${f(y)}L${f(x - rx)},${f(y + th)}A${f(rx)},${f(ry)} 0 0,0 ${f(x + rx)},${f(y + th)}L${f(x + rx)},${f(y)}Z" fill="${dark}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`
    + `<path d="M${f(x - rx * 0.96)},${f(y + th * 0.5)}A${f(rx)},${f(ry)} 0 0,0 ${f(x + rx * 0.1)},${f(y + ry + th * 0.45)}" fill="none" stroke="${wood}" stroke-width="${f(th * 0.5)}" opacity="0.8"/>`
    + `<path d="${el(1)}" fill="${wood}" stroke="${INK}" stroke-width="3.2"/>`
    + `<path d="${el(0.94, -1)}" fill="${lite}" opacity="0.45"/>`
    + `<path d="M${f(x - rx * 0.7)},${f(y + 1)}A${f(rx * 0.7)},${f(ry * 0.7)} 0 0,1 ${f(x + rx * 0.5)},${f(y - ry * 0.5)}M${f(x - rx * 0.42)},${f(y + 2)}A${f(rx * 0.42)},${f(ry * 0.42)} 0 0,1 ${f(x + rx * 0.34)},${f(y - ry * 0.2)}M${f(x - rx * 0.16)},${f(y + 2)}A${f(rx * 0.16)},${f(ry * 0.16)} 0 1,1 ${f(x + rx * 0.1)},${f(y + ry * 0.12)}" fill="none" stroke="${dark}" stroke-width="1.5" opacity="0.6" stroke-linecap="round"/>`
    + `<path d="M${f(x + rx * 0.3)},${f(y + ry * 0.2)}L${f(x + rx * 0.62)},${f(y + ry * 0.5)}L${f(x + rx * 0.8)},${f(y + ry * 0.42)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`
    + `<path d="M${f(x - rx * 0.86)},${f(y - ry * 0.5)}A${f(rx)},${f(ry)} 0 0,1 ${f(x + rx * 0.6)},${f(y - ry * 0.8)}" fill="none" stroke="#f0dcb4" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`);
  return { c, floor: fy, rx, ry }; }

// ---- light
// a hard glint off glass or metal at p: a white-hot core, two crossed streaks of unequal length (the long one along
// angle a, degrees), each running out to a point, over a soft bloom. Painted light, not an outlined star.
function glint(C, p, R = 40, a = -20, { col = '#ffffff', bloom } = {}) { const ray = (ang, L, w) => { const r = ang * Math.PI / 180, u = [Math.cos(r), Math.sin(r)], n = [-u[1], u[0]]; return `<path d="M${f(p[0] - u[0] * L)},${f(p[1] - u[1] * L)}Q${f(p[0] + n[0] * w)},${f(p[1] + n[1] * w)} ${f(p[0] + u[0] * L)},${f(p[1] + u[1] * L)}Q${f(p[0] - n[0] * w)},${f(p[1] - n[1] * w)} ${f(p[0] - u[0] * L)},${f(p[1] - u[1] * L)}Z" fill="${col}"/>`; };
  C.glow(p[0], p[1], R * 1.5, bloom || C.pal[3], 0.75);
  C.raw(`<g opacity="0.96">${ray(a, R, R * 0.085)}${ray(a + 84, R * 0.58, R * 0.07)}${ray(a + 40, R * 0.24, R * 0.06)}</g><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.11)}" fill="#ffffff"/>`); }
// a splinter of light in flight from a toward b: a thin needle, bright at its head, its tail thinning to nothing
function splinter(C, a, b, w = 3, { col = '#ffffff', tail } = {}) { const u = norm([b[0] - a[0], b[1] - a[1]]), n = [-u[1], u[0]], t = tail || C.pal[3];
  C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0] - u[0] * w * 3 + n[0] * w * 0.5)},${f(b[1] - u[1] * w * 3 + n[1] * w * 0.5)}L${f(b[0])},${f(b[1])}L${f(b[0] - u[0] * w * 3 - n[0] * w * 0.5)},${f(b[1] - u[1] * w * 3 - n[1] * w * 0.5)}Z" fill="${t}" opacity="0.55"/><path d="M${f(lerp(a, b, 0.55)[0])},${f(lerp(a, b, 0.55)[1])}L${f(b[0] - u[0] * w * 2.4 + n[0] * w * 0.36)},${f(b[1] - u[1] * w * 2.4 + n[1] * w * 0.36)}L${f(b[0])},${f(b[1])}L${f(b[0] - u[0] * w * 2.4 - n[0] * w * 0.36)},${f(b[1] - u[1] * w * 2.4 - n[1] * w * 0.36)}Z" fill="${col}"/>`); }

// ---- blood and rot
// a run of blood along a path (it follows a limb or a surface): wet and tapering, dark rim, a lit streak, a bead at its end
function bloodRun(C, pts, w0 = 7, w1 = 4, { bead = true, fill = '#6a0a06', edge = '#240302', lite = '#e0604a', glint = '#f4d8d0' } = {}) {
  const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (0.85 + 0.3 * Math.sin(t * 11)); A.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); });
  C.raw(`<path d="${CK.pathD([...A, ...B.reverse()], true)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/><path d="M${Pp.map(q => `${f(q[0] - 1)},${f(q[1] - 1)}`).join('L')}" fill="none" stroke="${lite}" stroke-width="${f(w1 * 0.5)}" opacity="0.8"/>`);
  const e = Pp[Pp.length - 1], r = w1 * 1.1;
  if (bead) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1] + r * 0.6)}" r="${f(r)}" fill="${fill}" stroke="${edge}" stroke-width="1.5"/><circle cx="${f(e[0] - r * 0.35)}" cy="${f(e[1] + r * 0.3)}" r="${f(r * 0.35)}" fill="${glint}" opacity="0.8"/>`);
  return Pp; }
// a fresh cut opened along a path: pale ragged lips catching the light, a dark wet gape between them
function gash(C, pts, w = 10) { const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = [], A2 = [], B2 = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), j = 0.8 + 0.4 * C.r(), ww = (w * Math.sin(Math.PI * t) + 1.5) * j; A.push([q[0] + N[i][0] * (ww / 2 + 2.5), q[1] + N[i][1] * (ww / 2 + 2.5)]); B.push([q[0] - N[i][0] * (ww / 2 + 2.5), q[1] - N[i][1] * (ww / 2 + 2.5)]); A2.push([q[0] + N[i][0] * ww * 0.35, q[1] + N[i][1] * ww * 0.35]); B2.push([q[0] - N[i][0] * ww * 0.35, q[1] - N[i][1] * ww * 0.35]); });
  C.raw(`<path d="${CK.pathD([...A, ...B.slice().reverse()], true)}" fill="#d8a890" stroke="#1a0302" stroke-width="1.6"/><path d="${CK.pathD([...A2, ...B2.slice().reverse()], true)}" fill="#3a0604"/><path d="M${A.slice(1, -1).map(q => `${f(q[0])},${f(q[1])}`).join('L')}" fill="none" stroke="#f8e4d4" stroke-width="1.6" opacity="0.9"/>`);
  return Pp; }
const ROT = { fill: '#3a1a4e', edge: '#120618', lite: '#9a6ac0', glint: '#f0dcff' };
// is point p inside polygon pg
function inside(p, pg) { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const a = pg[i], b = pg[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const centroid = pg => pg.reduce((s2, p) => [s2[0] + p[0] / pg.length, s2[1] + p[1] / pg.length], [0, 0]);


// ---- a long iron pin, drawn as a prop (the rig's own pin is too short to read at hand size): a round iron shaft from
// its head h to the point where it goes in (e), shaded round (dark under side, bright lit line on the upper side), a
// ball head with a hard highlight, and a short collar under the head. The shaft stops at e (it is inside what it pierces).
function ironPin(C, h, e, { w = 8, r = 15, glintR = 26 } = {}) { const u = norm([e[0] - h[0], e[1] - h[1]]), n = [-u[1], u[0]], up = n[1] < 0 ? n : [-n[0], -n[1]];
  const q = (p, k, s = up) => [p[0] + s[0] * k, p[1] + s[1] * k], gid = 'ip' + C.id_(), hs = [h[0] + u[0] * r * 0.7, h[1] + u[1] * r * 0.7];
  C.def(`<radialGradient id="${gid}" cx="0.34" cy="0.3" r="0.75"><stop offset="0" stop-color="#e8eaee"/><stop offset="0.3" stop-color="#8a8e96"/><stop offset="0.75" stop-color="#2c2e34"/><stop offset="1" stop-color="#121216"/></radialGradient>`);
  C.raw(`<path d="${D([q(hs, w / 2), q(e, w * 0.42), q(e, -w * 0.42), q(hs, -w / 2)], true)}" fill="#4a4d54" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="${D([q(hs, -w * 0.18), q(e, -w * 0.15)])}" stroke="#22242a" stroke-width="${f(w * 0.32)}" fill="none"/>`
    + `<path d="${D([q(hs, w * 0.22), q(e, w * 0.18)])}" stroke="#dfe3ea" stroke-width="${f(Math.max(1.6, w * 0.24))}" fill="none" stroke-linecap="round"/>`
    + `<path d="${D([q(h, r * 0.95 + 0.001, u), q(h, r * 1.35, u)].map((p, i) => p))}" stroke="${INK}" stroke-width="${f(w * 1.7)}" fill="none" stroke-linecap="round"/><path d="${D([q(h, r * 0.95, u), q(h, r * 1.3, u)])}" stroke="#6a6e76" stroke-width="${f(w * 1.2)}" fill="none" stroke-linecap="round"/>`
    + `<circle cx="${f(h[0])}" cy="${f(h[1])}" r="${f(r)}" fill="url(#${gid})" stroke="${INK}" stroke-width="3.2"/>`
    + `<ellipse cx="${f(h[0] - r * 0.32)}" cy="${f(h[1] - r * 0.36)}" rx="${f(r * 0.3)}" ry="${f(r * 0.18)}" transform="rotate(-35 ${f(h[0] - r * 0.32)} ${f(h[1] - r * 0.36)})" fill="#ffffff" opacity="0.95"/>`);
  if (glintR) glint(C, [h[0] - r * 0.32, h[1] - r * 0.36], glintR, -30);
  return { u, n, up }; }

// ---- a wet blood stain spreading on a surface, with runs: one merged shape (the edge stroked under all of its parts,
// then the fill over them, so the stain and its runs read as one wet body), a lit rim along the top, a sheen, and a
// hanging drop at the foot of each run. c = where it wells from; runs = [[dx, length, width], ...] measured from c.
function runPoly(pts, w0, w1, r) { const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * Math.pow(t, 0.8)) * (0.88 + 0.24 * Math.sin(t * 9 + r * 6)); A.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); });
  return { poly: [...A, ...B.reverse()], line: Pp }; }
function wetStain(C, c, rx, ry, runs, { clip, fill = '#5a0705', edge = '#170101', lite = '#c2412e', sheen = '#f2c6b8', rough = 0.5 } = {}) { const r = C.r, lm = S.lumps(r, 22, 3), st = [];
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, k = 1 - rough * 0.55 + rough * 1.1 * lm[i] + (r() - 0.5) * rough * 0.35; st.push([c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 1.15 : 0.8)]); }
  const parts = [smooth(st, true, 0.8)], lines = [], drops = [];
  for (const [dx, L, w] of runs) { const x0 = c[0] + dx, y0 = c[1] + ry * 0.3, j = r() - 0.5, pts = [[x0, y0], [x0 + j * 6, y0 + L * 0.35], [x0 - j * 5, y0 + L * 0.7], [x0 + j * 3, y0 + L]];
    const rp = runPoly(pts, w, w * 0.42, r()); parts.push(CK.pathD(rp.poly, true)); lines.push(rp.line); drops.push([pts[3][0] + j * 3, pts[3][1] + w * 0.5, w * 0.62]); }
  const dropD = ([x, y, rr]) => `M${f(x)},${f(y - rr * 2.2)}C${f(x + rr * 0.5)},${f(y - rr)} ${f(x + rr)},${f(y - rr * 0.3)} ${f(x + rr)},${f(y + rr * 0.2)}A${f(rr)},${f(rr)} 0 1,1 ${f(x - rr)},${f(y + rr * 0.2)}C${f(x - rr)},${f(y - rr * 0.3)} ${f(x - rr * 0.5)},${f(y - rr)} ${f(x)},${f(y - rr * 2.2)}Z`;
  for (const d of drops) parts.push(dropD(d));
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}>` + parts.map(d => `<path d="${d}" fill="${edge}" stroke="${edge}" stroke-width="3.4" stroke-linejoin="round"/>`).join('') + parts.map(d => `<path d="${d}" fill="${fill}"/>`).join('')
    + `<path d="${smooth(st.map(q => [c[0] + (q[0] - c[0]) * 0.55, c[1] + (q[1] - c[1]) * 0.55 - ry * 0.12]), true, 0.8)}" fill="#7a0e08" opacity="0.7"/>`
    + `<path d="${X_D(st.filter(q => q[1] < c[1] - ry * 0.2).sort((a, b) => a[0] - b[0]).map(q => [q[0], q[1] + 2.5]))}" fill="none" stroke="${lite}" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>`
    + lines.map(Pp => `<path d="${X_D(Pp.slice(1, -2).map(q => [q[0] - 1.6, q[1]]))}" fill="none" stroke="${lite}" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>`).join('')
    + drops.map(([x, y, rr]) => `<circle cx="${f(x - rr * 0.35)}" cy="${f(y)}" r="${f(rr * 0.32)}" fill="${sheen}" opacity="0.85"/>`).join('')
    + `<ellipse cx="${f(c[0] - rx * 0.25)}" cy="${f(c[1] - ry * 0.2)}" rx="${f(rx * 0.18)}" ry="${f(ry * 0.08)}" transform="rotate(-20 ${f(c[0] - rx * 0.25)} ${f(c[1] - ry * 0.2)})" fill="${sheen}" opacity="0.7"/></g>`);
  return { lines, drops }; }
const X_D = pp => pp.length ? 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') : '';

// ---- a folded letter hanging from a pinch at g (the middle of its top edge): a soft sheet of paper folded in thirds,
// each panel turned a little differently (so the creases show as a change of tone, with a dark and a light line),
// rounded corners, a black mourning border, rows of brushed script, the bottom corner curled up to show the back and
// its thickness, and a black wax seal hung on a ribbon from the foot of the sheet, broken in two. W, H: the flat sheet;
// a: the whole sheet's swing (degrees). Returns card points: { grip, foot, seal, corner(u, v) }.
function letter(C, g, W = 130, H = 170, a = 0, { paper = '#e9dec4', shade = '#c9b996', back = '#b8a684', ink = '#2a2024' } = {}) {
  const r = C.r, ra = a * Math.PI / 180, ca = Math.cos(ra), sa = Math.sin(ra);
  // panels: [v0, v1, sx (width as seen), shear (x shift per unit of v), tone]
  const pn = [[0, H / 3, 1, 0.0, 0], [H / 3, 2 * H / 3, 0.9, 0.12, 0.3], [2 * H / 3, H, 1.0, -0.06, 0.08]];
  let ox = 0; const M = []; for (const [v0, v1, sx, sh] of pn) { M.push({ v0, v1, sx, sh, ox: ox - sh * v0 }); ox += sh * (v1 - v0); }
  const loc = (u, v) => { const k = Math.max(0, Math.min(2, Math.floor(v / (H / 3)))), m = M[k]; return [u * m.sx + m.sh * v + m.ox, v]; };
  const card = (u, v) => { const [x, y] = loc(u, v); return [g[0] + x * ca - y * sa, g[1] + x * sa + y * ca]; };
  const cr = 7, rr = (x0, y0, x1, y1) => `M${f(x0 + cr)},${f(y0)}H${f(x1 - cr)}Q${f(x1)},${f(y0)} ${f(x1)},${f(y0 + cr)}V${f(y1 - cr)}Q${f(x1)},${f(y1)} ${f(x1 - cr)},${f(y1)}H${f(x0 + cr)}Q${f(x0)},${f(y1)} ${f(x0)},${f(y1 - cr)}V${f(y0 + cr)}Q${f(x0)},${f(y0)} ${f(x0 + cr)},${f(y0)}Z`;
  // the flat sheet's own content (u, v): paper, mourning border, script
  const bw = 4, bi = 10; let script = '';
  for (let row = 0; row < 9; row++) { const v = 30 + row * (H - 56) / 8.4; if (Math.abs(v - H / 3) < 6 || Math.abs(v - 2 * H / 3) < 6) continue; let u = -W / 2 + 22 + r() * 6; const end = W / 2 - 22 - (row === 8 ? W * 0.4 : r() * 14);
    while (u < end - 8) { const L = Math.min(end - u, 10 + r() * 22), pts = []; for (let k = 0; k <= 6; k++) pts.push([u + L * k / 6, v + Math.sin(k * 1.9 + r() * 2) * 2.2]); script += `<path d="${D(pts)}" stroke-width="${f(1.6 + r() * 0.8)}"/>`; u += L + 4 + r() * 5; } }
  const flat = `<path d="${rr(-W / 2, 0, W / 2, H)}" fill="${paper}"/><path d="${rr(-W / 2 + bi, bi, W / 2 - bi, H - bi)}" fill="none" stroke="#141012" stroke-width="${bw}"/>`
    + Array.from({ length: 14 }, () => { const u = (r() - 0.5) * W * 0.9, v = r() * H; return `<path d="M${f(u)},${f(v)}l${f(6 + r() * 10)},${f((r() - 0.5) * 3)}" stroke="#b0a080" stroke-width="0.8" opacity="0.5"/>`; }).join('')
    + `<ellipse cx="${f(W * 0.22)}" cy="${f(H * 0.78)}" rx="12" ry="8" fill="#a88a58" opacity="0.18"/><ellipse cx="${f(-W * 0.3)}" cy="${f(H * 0.2)}" rx="8" ry="6" fill="#a88a58" opacity="0.15"/>`
    + `<g fill="none" stroke="${ink}" stroke-linecap="round" opacity="0.85">${script}</g>`;
  const id = 'lt' + C.id_(); C.def(`<g id="${id}">${flat}</g>`);
  let out = '';
  pn.forEach(([v0, v1, , , tone], k) => { const m = M[k], cid = id + 'c' + k;
    C.def(`<clipPath id="${cid}"><rect x="${f(-W / 2 - 2)}" y="${f(v0 - (k ? 0.6 : 2))}" width="${f(W + 4)}" height="${f(v1 - v0 + (k < 2 ? 1.2 : 2))}"/></clipPath>`);
    const mt = `matrix(${f4(m.sx)},0,${f4(m.sh)},1,${f(m.ox)},0)`;
    out += `<g transform="${mt}"><g clip-path="url(#${cid})"><use href="#${id}"/><rect x="${f(-W / 2 - 2)}" y="${f(v0)}" width="${f(W + 4)}" height="${f(v1 - v0)}" fill="${shade}" opacity="${tone}"/></g></g>`; });
  // the creases: a dark line on the fold and a light line beside it
  let cz = ''; for (const v of [H / 3, 2 * H / 3]) { const A = loc(-W / 2 + 2, v), B = loc(W / 2 - 2, v); cz += `<path d="M${f(A[0])},${f(A[1])}L${f(B[0])},${f(B[1])}" stroke="#6e5e48" stroke-width="2"/><path d="M${f(A[0])},${f(A[1] + 2.2)}L${f(B[0])},${f(B[1] + 2.2)}" stroke="#fff8e8" stroke-width="1.3" opacity="0.8"/>`; }
  // the outline of the whole folded sheet, soft (rounded) at the corners
  const ol = [], ed = (u0, v0, u1, v1, n) => { for (let k = 0; k < n; k++) { const t = k / n, u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * t, j = (r() - 0.5) * 1.6; ol.push(loc(u + (u0 === u1 ? j : 0), v + (v0 === v1 ? j : 0))); } };
  ed(-W / 2, 0, W / 2, 0, 10); for (const v of [0, H / 3, 2 * H / 3]) ed(W / 2, v + 0.01, W / 2, v + H / 3 - 0.01, 4); ol.push(loc(W / 2, H)); ed(W / 2, H, -W / 2, H, 10); for (const v of [H, 2 * H / 3, H / 3]) ed(-W / 2, v - 0.01, -W / 2, v - H / 3 + 0.01, 4);
  // the curled corner (bottom right): the corner turned up toward us, its back showing, a shadow under it
  const c0 = loc(W / 2, H - 34), c1 = loc(W / 2 - 30, H), tip = [c1[0] - 4, c0[1] + 4];
  const curl = `<path d="M${f(c0[0] - 4)},${f(c0[1] + 6)}L${f(c1[0] + 6)},${f(c1[1] - 3)}L${f(tip[0] + 6)},${f(tip[1] + 6)}Z" fill="#000" opacity="0.25"/>`
    + `<path d="M${f(c0[0])},${f(c0[1])}Q${f(c0[0] - 8)},${f(c0[1] + 16)} ${f(tip[0])},${f(tip[1])}Q${f(c1[0] + 12)},${f(c1[1] - 10)} ${f(c1[0])},${f(c1[1])}" fill="${back}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(tip[0] + 3)},${f(tip[1] + 2)}Q${f(c1[0] + 10)},${f(c1[1] - 8)} ${f(c1[0] + 2)},${f(c1[1] - 2)}" fill="none" stroke="#f4ead2" stroke-width="1.6" opacity="0.8"/>`;
  // cut the curled corner off the sheet itself
  const ccut = id + 'cut'; C.def(`<clipPath id="${ccut}"><path d="M${f(-W)},${f(-H)}L${f(W)},${f(-H)}L${f(W)},${f(c0[1])}L${f(c0[0])},${f(c0[1])}L${f(c1[0])},${f(c1[1])}L${f(c1[0])},${f(2 * H)}L${f(-W)},${f(2 * H)}Z"/></clipPath>`);
  const sheet = `<g clip-path="url(#${ccut})">${out}<path d="${D(ol, true)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${cz}</g>${curl}`
    + [-1, 1].map(sg => `<path d="M${f(sg * 4)},${f(4)}Q${f(sg * 14)},${f(14)} ${f(sg * 26)},${f(30)}M${f(sg * 2)},${f(6)}Q${f(sg * 6)},${f(20)} ${f(sg * 10)},${f(36)}" fill="none" stroke="#8a7a5c" stroke-width="1.4" opacity="0.8"/>`).join('');
  // the seal: a ribbon from the foot of the sheet, the wax broken in two halves hanging askew
  const ft = loc(0, H), sc = [ft[0] + 4, ft[1] + 50], sr = 22;
  const rib = (x0, x1, bend) => { const pts = [[ft[0] + x0, ft[1] - 6], [ft[0] + x0 + bend, ft[1] + 22], [sc[0] + x1, sc[1] - sr * 0.4]]; return `<path d="${CK.pathD(CK.catmull(pts, 6))}" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="${CK.pathD(CK.catmull(pts, 6))}" fill="none" stroke="#2c1630" stroke-width="4.6" stroke-linecap="round"/><path d="${CK.pathD(CK.catmull(pts, 6).map(q => [q[0] - 1, q[1]]))}" fill="none" stroke="#7a5684" stroke-width="1.2" opacity="0.8"/>`; };
  // one half of the broken wax: a half-disc with a jagged break, thick (its edge shows as a darker band below), a
  // stamped ring pressed into it (dark groove, light lower lip) and a curved sheen along its upper rim
  const half = (sgn, rot, dx, dy) => { const pts = [], th = 5; for (let k = 0; k <= 14; k++) { const t = -Math.PI / 2 + Math.PI * k / 14; pts.push([sgn * Math.cos(t) * sr, Math.sin(t) * sr]); }
    const brk = [[sgn * 4, sr * 0.6], [sgn * -3, sr * 0.25], [sgn * 5, -sr * 0.1], [sgn * -2, -sr * 0.5]]; pts.push(...brk);
    const ring = a2 => `M${f(sgn * sr * 0.62 * Math.cos(-a2))},${f(sr * 0.62 * Math.sin(-a2))}A${f(sr * 0.62)},${f(sr * 0.62)} 0 0,${sgn > 0 ? 1 : 0} ${f(sgn * sr * 0.62 * Math.cos(a2))},${f(sr * 0.62 * Math.sin(a2))}`;
    return `<g transform="translate(${f(sc[0] + dx)},${f(sc[1] + dy)}) rotate(${rot})"><path d="${D(pts.map(q => [q[0], q[1] + th]), true)}" fill="#08060a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="${D(pts, true)}" fill="#241a22" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path d="${ring(1.25)}" fill="none" stroke="#06040a" stroke-width="3"/><path d="${ring(1.0)}" fill="none" stroke="#7a6a80" stroke-width="1.4" transform="translate(${f(sgn * 1.2)},1.8)" opacity="0.8"/>`
      + `<path d="M${f(sgn * sr * 0.9 * Math.cos(-1.35))},${f(sr * 0.9 * Math.sin(-1.35))}A${f(sr * 0.9)},${f(sr * 0.9)} 0 0,${sgn > 0 ? 1 : 0} ${f(sgn * sr * 0.9 * Math.cos(-0.35))},${f(sr * 0.9 * Math.sin(-0.35))}" fill="none" stroke="#b8a8c4" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>`
      + `<path d="${D(brk)}" fill="none" stroke="#5a4a5e" stroke-width="1.4" opacity="0.9"/></g>`; };
  const seal = rib(-7, -4, -3) + rib(7, 5, 4) + half(-1, -10, -3, 0) + half(1, 26, 7, 9);
  C.raw(`<g transform="translate(${f(g[0])},${f(g[1])}) rotate(${(+a).toFixed(2)})">${seal}${sheet}</g>`);
  return { grip: g, card, foot: card(0, H), seal: card(sc[0] - g[0], sc[1] - g[1]) }; }

// ---- a round buckler of polished silver at c, radius R, turned so its face is squashed to sq across (seen at an angle),
// the whole turned a degrees. Its thickness shows as a dark band on the side turned away (dx: which side, -1/+1); the
// face is dished silver (bright upper left, dark lower right) with a rolled rim, uneven rivets and a domed boss; a
// mirror streak runs across the polish and a catch-light glints on the rim. Returns { out (outline points), rim(t) }.
function silverBuckler(C, c, R, { sq = 0.55, a = 0, away = 1, glintR = 30 } = {}) { const r = C.r, ra = a * Math.PI / 180, ca = Math.cos(ra), sa = Math.sin(ra);
  const P2 = (x, y) => [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca], ring = (k, n = 36, ox = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.283; return P2(Math.cos(t) * R * k * sq + ox, Math.sin(t) * R * k); });
  const rim = t => P2(Math.cos(t) * R * sq, Math.sin(t) * R), gid = 'sb' + C.id_(), bid = gid + 'b', cid = gid + 'c';
  C.def(`<radialGradient id="${gid}" cx="0.34" cy="0.28" r="0.85"><stop offset="0" stop-color="#ffffff"/><stop offset="0.3" stop-color="#dde2e8"/><stop offset="0.7" stop-color="#8c939c"/><stop offset="1" stop-color="#454a52"/></radialGradient>`
    + `<radialGradient id="${bid}" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#b4bac2"/><stop offset="1" stop-color="#40444c"/></radialGradient>`);
  const out = ring(1), back = ring(1, 36, away * R * 0.16), face = ring(0.86);
  C.def(`<clipPath id="${cid}"><path d="${smooth(face, true, 0.8)}"/></clipPath>`);
  let s2 = `<path d="${smooth(back, true, 0.8)}" fill="#24272c" stroke="${INK}" stroke-width="3.4"/>`
    + `<path d="${smooth(out, true, 0.8)}" fill="#8c929a" stroke="${INK}" stroke-width="3.4"/>`
    + `<path d="${smooth(ring(0.95), true, 0.8)}" fill="none" stroke="#d6dbe0" stroke-width="2" opacity="0.6"/>`
    + `<path d="${smooth(face, true, 0.8)}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.2"/>`;
  // the mirror streak across the polish and a dark band of reflected sky
  const ang = a - 50, st = (dx, w, op, col) => { const q0 = P2(dx * sq - R, -R * 0.2 + dx), q1 = P2(dx * sq + R, R * 0.2 + dx); return `<path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="${col}" stroke-width="${f(w)}" opacity="${op}"/>`; };
  s2 += `<g clip-path="url(#${cid})" transform="rotate(${f(-40)} ${f(c[0])} ${f(c[1])})">${st(-R * 0.36, R * 0.16, 0.45, '#ffffff')}${st(-R * 0.14, R * 0.05, 0.55, '#ffffff')}${st(R * 0.42, R * 0.2, 0.18, '#2a2e36')}</g>`;
  for (let i = 0; i < 10; i++) { const t = (i + r() * 0.35) / 10 * 6.283, q = P2(Math.cos(t) * R * 0.92 * sq, Math.sin(t) * R * 0.92), rr = R * (0.04 + 0.012 * r()); s2 += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="#c4c9d0" stroke="${INK}" stroke-width="1.2"/><circle cx="${f(q[0] - rr * 0.3)}" cy="${f(q[1] - rr * 0.3)}" r="${f(rr * 0.35)}" fill="#ffffff"/>`; }
  const bc = P2(0, 0); s2 += `<ellipse cx="${f(bc[0] + away * 3)}" cy="${f(bc[1] + 3)}" rx="${f(R * 0.27 * sq)}" ry="${f(R * 0.27)}" transform="rotate(${f(a)} ${f(bc[0])} ${f(bc[1])})" fill="#2a2e34"/><ellipse cx="${f(bc[0])}" cy="${f(bc[1])}" rx="${f(R * 0.26 * sq)}" ry="${f(R * 0.26)}" transform="rotate(${f(a)} ${f(bc[0])} ${f(bc[1])})" fill="url(#${bid})" stroke="${INK}" stroke-width="2.4"/>`;
  C.raw(s2);
  if (glintR) glint(C, rim(-2.3), glintR, -25);
  return { out, face, rim, cid }; }

// ---- mirror glass laid in a traced outline (poly, card points), in two passes so a reflection can go between them.
// glassBase: the silvered depth (dark blue-grey, lighter at the top where the sky is), returns the clip id for the
// reflection. glassTop: the glass's thickness (a pale bevel line just inside the upper and left edges, a dark one just
// inside the lower and right), two soft streaks of light across it at angle a, and a hard catch-light on its upper-left.
function glassBase(C, poly, { top = '#8e9cae', bot = '#262c38' } = {}) { const cid = 'gl' + C.id_(), gid = cid + 'g', ys = poly.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  C.def(`<clipPath id="${cid}"><path d="${D(poly, true)}"/></clipPath><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y0)}" x2="0" y2="${f(y1)}"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="#4e5a6c"/><stop offset="1" stop-color="${bot}"/></linearGradient>`);
  C.raw(`<path d="${D(poly, true)}" fill="url(#${gid})"/>`); return cid; }
function glassTop(C, poly, cid, { a = -62, glintR = 30 } = {}) { const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, c = [(x0 + x1) / 2, (y0 + y1) / 2];
  const st = (k, ww, op) => { const ra = a * Math.PI / 180, u = [Math.cos(ra), Math.sin(ra)], p = [x0 + w * k, y0 + h * k * 0.6], L = Math.hypot(w, h); return `<path d="M${f(p[0] - u[0] * L)},${f(p[1] - u[1] * L)}L${f(p[0] + u[0] * L)},${f(p[1] + u[1] * L)}" stroke="#eef4fa" stroke-width="${f(ww)}" opacity="${op}"/>`; };
  const ins = (k) => poly.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * (1 - (1 - k) * w / h)]);
  const inner = ins(1 - 7 / w);
  C.raw(`<g clip-path="url(#${cid})">${st(0.28, w * 0.2, 0.22)}${st(0.4, w * 0.06, 0.3)}`
    + `<path d="${D(inner, true)}" fill="none" stroke="#0e1218" stroke-width="5" opacity="0.7" transform="translate(3,3)"/>`
    + `<path d="${D(inner, true)}" fill="none" stroke="#dfe8f2" stroke-width="2.2" opacity="0.75" transform="translate(-2,-2)"/></g>`
    + `<path d="${D(poly, true)}" fill="none" stroke="#0a0c10" stroke-width="2.6"/>`);
  if (glintR) glint(C, [x0 + w * 0.16, y0 + h * 0.07], glintR, -30);
  return { c, x0, x1, y0, y1 }; }
// a crack opening in something dark and solid (a foe's limb): along the line from a to b, a jagged split, its inside
// glowing col, its lips pale, three or four chips flying off it along dir
function splitGlow(C, a, b, { col = '#c8a0ff', w = 7, dir = [0, -1], chips = 4, amp = 1 } = {}) { const r = C.r, n = 6, pts = [], u = norm([b[0] - a[0], b[1] - a[1]]);
  // a jagged split: straight runs between sharp turns, alternating sides of the line
  for (let i = 0; i <= n; i++) { const t = i / n, j = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * (2.5 + r() * 3.5) * amp; pts.push([a[0] + (b[0] - a[0]) * t - u[1] * j, a[1] + (b[1] - a[1]) * t + u[0] * j]); }
  C.glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.9, col, 0.55);
  C.raw(`<path d="${D(pts)}" fill="none" stroke="#f0e8ff" stroke-width="${f(w + 4)}" stroke-linejoin="round" stroke-linecap="round" opacity="0.5"/><path d="${D(pts)}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${D(pts)}" fill="none" stroke="#ffffff" stroke-width="${f(w * 0.3)}" stroke-linejoin="round" stroke-linecap="round"/>`);
  for (let i = 0; i < chips; i++) { const t = 0.2 + 0.6 * r(), p0 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = 18 + 26 * i + r() * 10, q = [p0[0] + dir[0] * d + (r() - 0.5) * 16, p0[1] + dir[1] * d + (r() - 0.5) * 16], s2 = 4 + r() * 5, ang = r() * 6.28;
    const sh = [0, 1, 2, 3, 4].map(k => [q[0] + Math.cos(ang + k * 1.26 + r() * 0.5) * s2 * (0.5 + 0.7 * r()), q[1] + Math.sin(ang + k * 1.26 + r() * 0.5) * s2 * (0.5 + 0.7 * r())]);
    C.raw(`<path d="${D(sh, true)}" fill="#1a1222" stroke="#0a060e" stroke-width="1.4" stroke-linejoin="round"/><path d="${D(sh.slice(0, 3))}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`); } }

// ---- an iron horseshoe lying flat round a post (a foe's neck) after a ringing throw, seen from the side and a little
// above: an ellipse of iron (centre c, half-width rx, half-depth ry) open at the back (gap degrees round the far side),
// drawn in two passes: part 'back' (behind the post) and part 'front' (over it). The band shows its thickness (a dark
// side face under the lit top face), nail holes punched along it, calkins turned down at the heels.
function horseshoe(C, c, rx, ry, part = 'front', { th = 11, gap = 70, a = 0, open = -90 } = {}) { const g = gap * Math.PI / 360, o0 = open * Math.PI / 180, A0 = o0 + g, A1 = o0 + 2 * Math.PI - g, n = 48, ra = a * Math.PI / 180;
  const P2 = (t, dy = 0, k = 1) => { const x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k + dy; return [c[0] + x * Math.cos(ra) - y * Math.sin(ra), c[1] + x * Math.sin(ra) + y * Math.cos(ra)]; };
  const ts = []; for (let i = 0; i <= n; i++) { const t = A0 + (A1 - A0) * i / n; if ((part === 'front') === (Math.sin(t) >= -0.02)) ts.push(t); }
  if (part === 'back') { // two runs (left heel and right heel), split where they pass behind
    // the parts behind the post, in runs of consecutive angles
    const runs = []; let cur = []; for (let i = 0; i <= n; i++) { const t = A0 + (A1 - A0) * i / n; if (Math.sin(t) < -0.02) cur.push(t); else if (cur.length) { runs.push(cur); cur = []; } } if (cur.length) runs.push(cur);
    let s2 = ''; for (const run of runs) if (run.length > 1) s2 += band(run);
    // calkins: the heels turned down at each end of the band (at the back)
    for (const t of [A0, A1].filter(t => Math.sin(t) < -0.02)) { const q = P2(t, 0), q2 = P2(t, th + 8); s2 += `<path d="M${f(q[0] - 5)},${f(q[1])}L${f(q[0] + 5)},${f(q[1])}L${f(q2[0] + 4)},${f(q2[1])}L${f(q2[0] - 4)},${f(q2[1])}Z" fill="#2a2c32" stroke="${INK}" stroke-width="2"/>`; }
    C.raw(s2); return; }
  const runs = []; let cur = []; for (let i = 0; i <= n; i++) { const t = A0 + (A1 - A0) * i / n; if (Math.sin(t) >= -0.02) cur.push(t); else if (cur.length) { runs.push(cur); cur = []; } } if (cur.length) runs.push(cur);
  let s3 = ''; for (const run of runs) if (run.length > 1) s3 += band(run);
  for (const t of [A0, A1].filter(t => Math.sin(t) >= -0.02)) { const q = P2(t, 0), q2 = P2(t, th + 9); s3 += `<path d="M${f(q[0] - 6)},${f(q[1] - 1)}L${f(q[0] + 6)},${f(q[1] - 1)}L${f(q2[0] + 5)},${f(q2[1])}L${f(q2[0] - 5)},${f(q2[1])}Z" fill="#3a3c42" stroke="${INK}" stroke-width="2.2"/>`; }
  C.raw(s3);
  function band(run) { const w = rx * 0.2, top = run.map(t => P2(t, 0, 1)), topIn = run.map(t => P2(t, 0, 1 - w / rx)).reverse(), side = run.map(t => P2(t, th)).concat(run.map(t => P2(t, 0)).reverse());
    let s2 = `<path d="${D(side, true)}" fill="#2a2c32" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path d="${D(top.concat(topIn), true)}" fill="#8e939c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path d="${D(run.map(t => P2(t, -0.5, 1 - w * 0.25 / rx)))}" fill="none" stroke="#e4e8ee" stroke-width="2" stroke-linecap="round"/>`;
    for (let i = 2; i < run.length - 1; i += 5) { const q = P2(run[i], 0, 1 - w * 0.5 / rx); s2 += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(w * 0.28)}" ry="${f(w * 0.16)}" fill="#0c0c0e"/>`; }
    return s2; }
}

// ---- an iron horseshoe seen front-on, points up (a U), toe at c (the middle of its lower curve), inner half-width hw,
// height H (toe to heel tips), turned a degrees: a thick band with its thickness showing as a dark lower/outer face, a
// lit inner edge, nail holes punched along a groove (the fuller), calkins squared off at the heel tips, a sheen on the
// toe. Returns { tips: [left heel, right heel], toe }.
function shoeU(C, c, hw = 50, H = 170, { a = 0, w = 30, rust = 0, nails = [] } = {}) { const ra = a * Math.PI / 180, R2 = (x, y) => [c[0] + x * Math.cos(ra) - y * Math.sin(ra), c[1] + x * Math.sin(ra) + y * Math.cos(ra)];
  // the centre line of the band: up the left side, round the toe, up the right side (the toe slightly pinched)
  const mid = hw + w / 2, cl = []; for (let i = 0; i <= 40; i++) { const t = i / 40; let x, y;
    if (t < 0.3) { const k = t / 0.3; x = -mid * (1 - 0.06 * k); y = -H + w / 2 + (H - w / 2 - mid) * k; }
    else if (t < 0.7) { const k = (t - 0.3) / 0.4, th = Math.PI * (1 - k); x = Math.cos(th) * mid * 0.94; y = -mid + Math.sin(th) * mid; }
    else { const k = (t - 0.7) / 0.3; x = mid * (0.94 + 0.06 * k); y = -mid - (H - w / 2 - mid) * k; }
    cl.push([x, y]); }
  const N = CK.normals(cl), wt = i => w * (0.72 + 0.4 * Math.sin(Math.PI * i / 40)), out = cl.map((q, i) => [q[0] - N[i][0] * wt(i) / 2, q[1] - N[i][1] * wt(i) / 2]), inn = cl.map((q, i) => [q[0] + N[i][0] * wt(i) / 2, q[1] + N[i][1] * wt(i) / 2]);
  const band = out.concat(inn.slice().reverse()).map(q => R2(q[0], q[1])), side = out.map(q => R2(q[0] + 4, q[1] + 7)).concat(out.map(q => R2(q[0], q[1])).reverse());
  let s2 = `<path d="${D(band.map(q => [q[0] + 5, q[1] + 8]), true)}" fill="#1e2024" stroke="${INK}" stroke-width="3"/>`
    + `<path d="${D(band, true)}" fill="#7e838c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="${D(cl.slice(2, -2).map(q => R2(q[0], q[1])))}" fill="none" stroke="#3a3d44" stroke-width="${f(w * 0.22)}"/>`
    + `<path d="${D(inn.slice(3, -3).map(q => R2(q[0] - 1, q[1] - 1)))}" fill="none" stroke="#e8ecf2" stroke-width="2.4" stroke-linecap="round"/>`;
  for (const i of [7, 11, 15, 25, 29, 33]) { const q = R2(cl[i][0], cl[i][1]), rot = Math.atan2(N[i][1], N[i][0]) * 180 / Math.PI + 90 + a; s2 += `<g transform="rotate(${f(rot)} ${f(q[0])} ${f(q[1])})"><rect x="${f(q[0] - w * 0.16)}" y="${f(q[1] - w * 0.11)}" width="${f(w * 0.32)}" height="${f(w * 0.22)}" fill="#08080a"/><path d="M${f(q[0] - w * 0.16)},${f(q[1] + w * 0.15)}H${f(q[0] + w * 0.16)}" stroke="#dfe4ea" stroke-width="1.6"/></g>`; }
  const toe = R2(0, 0 - 0); s2 += `<ellipse cx="${f(R2(-mid * 0.3, -w * 0.1)[0])}" cy="${f(R2(-mid * 0.3, -w * 0.1)[1])}" rx="${f(w * 0.5)}" ry="${f(w * 0.16)}" fill="#ffffff" opacity="0.55" transform="rotate(${f(a - 10)} ${f(R2(-mid * 0.3, 0)[0])} ${f(R2(-mid * 0.3, 0)[1])})"/>`;
  // rust: blotches of orange-brown bloom clipped to the band (heaviest toward the heels, where the iron sits wet), each
  // with a darker pitted core; nails: square nail heads driven into the given holes (their shadow below-right, a lit
  // upper edge), for a shoe nailed up on wood
  if (rust) { const cid = 'su' + C.id_(), r = C.r; C.def(`<clipPath id="${cid}"><path d="${D(band, true)}"/></clipPath>`); let rs = '';
    for (let k = 0; k < 14 * rust; k++) { const i = Math.floor(r() * 41), q = R2(cl[Math.min(40, i)][0] + (r() - 0.5) * w * 0.5, cl[Math.min(40, i)][1] + (r() - 0.5) * w * 0.5), rr = w * (0.18 + r() * 0.3);
      rs += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr * 1.4)}" ry="${f(rr)}" fill="#8a4a22" opacity="${f(0.35 + r() * 0.35)}" transform="rotate(${f(r() * 180)} ${f(q[0])} ${f(q[1])})"/><circle cx="${f(q[0] + rr * 0.2)}" cy="${f(q[1])}" r="${f(rr * 0.35)}" fill="#4a2410" opacity="0.6"/>`; }
    s2 += `<g clip-path="url(#${cid})">${rs}</g>`; }
  const holes = [7, 11, 15, 25, 29, 33].map(i => R2(cl[i][0], cl[i][1]));
  for (const i of nails) { const q = holes[i], hs = w * 0.24; s2 += `<rect x="${f(q[0] - hs + 2)}" y="${f(q[1] - hs + 3)}" width="${f(hs * 2)}" height="${f(hs * 2)}" fill="#000" opacity="0.5"/><rect x="${f(q[0] - hs)}" y="${f(q[1] - hs)}" width="${f(hs * 2)}" height="${f(hs * 2)}" fill="#4a4c52" stroke="${INK}" stroke-width="1.8"/><path d="M${f(q[0] - hs + 2)},${f(q[1] - hs + 2)}H${f(q[0] + hs - 2)}" stroke="#d8dce2" stroke-width="1.6"/>`; }
  C.raw(s2); return { tips: [R2(-mid, -H), R2(mid, -H)], toe: R2(0, 0), holes, mid }; }

// ---- a foe's cleaver redrawn in steel on the foes' own cleaver outline (hy.foe: from the hand along the forearm, the
// edge on the side nn), so a blade biting a dark foe does not vanish into it. w = the hand, u = the forearm's direction,
// side = +1 or -1 picks the edge's side, k = the foe's scale. Returns { bite: the edge's leading corner, edge: [a, b] }.
function steelCleaver(C, w, u, side = 1, k = 1, { handle = true } = {}) { const nn = [u[1] * side, -u[0] * side], q = (a2, b2) => [w[0] + (u[0] * a2 + nn[0] * b2) * k, w[1] + (u[1] * a2 + nn[1] * b2) * k];
  // a butcher's cleaver: a broad flat blade (spine along -b, edge along +b), a bright bevel down the edge, a hanging hole
  // near the spine's far end, a wooden handle with two rivets behind the fist
  // (2026-12-22) the pale upright slab with one hole read as a phone at card size: now a dark flat, a sloped nose, a curved belly, a broad bright edge, a small hole at the square corner (wanted: every cleaver has one)
  const blade = [q(20, -14), q(122, -16), q(123, 12), q(121, 42), q(96, 48), q(66, 50), q(38, 48), q(20, 44)];
  const bevel = [q(21, 32), q(42, 36), q(66, 38), q(96, 36), q(122, 30), q(121, 42), q(96, 48), q(66, 50), q(38, 48), q(20, 44)];
  const neck = [q(-4, -6), q(17, -7), q(17, 8), q(-4, 7)], fer = [q(13, -9), q(22, -9), q(22, 10), q(13, 10)];   // wood and an iron collar between fist and blade, the heel dropping below them: without it the blade read as a hand mirror
  const hdl = [q(2, -6), q(-50, -5), q(-54, 0), q(-50, 6), q(2, 6)];
  // (23 Dec) no halo round it any more: it fogged fists and sleeves
  (fn => fn())(() => C.raw((handle ? `<path d="${D(hdl, true)}" fill="#5a3a22" stroke="#0a0a0c" stroke-width="2.6" stroke-linejoin="round"/><path d="${D([q(-4, -2), q(-48, -2)])}" stroke="#8a6440" stroke-width="${f(2.4 * k)}"/>` + [-16, -36].map(a2 => `<circle cx="${f(q(a2, 0)[0])}" cy="${f(q(a2, 0)[1])}" r="${f(2.6 * k)}" fill="#c8ccd2" stroke="#0a0a0c" stroke-width="1"/>`).join('') : '')
    + `<path d="${D(neck, true)}" fill="#7a4e2a" stroke="#0a0a0c" stroke-width="2.6"/>` + `<path d="${D(blade, true)}" fill="#5d646d" stroke="#0a0a0c" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="${D(fer, true)}" fill="#8a7a5c" stroke="#0a0a0c" stroke-width="2"/><path d="${D([q(27, -8), q(100, -10), q(100, 8), q(27, 10)], true)}" fill="#7d858f" opacity="0.75"/>`
    + `<path d="${D(bevel, true)}" fill="#e8ecf1"/><path d="${D([q(23, 42.5), q(42, 46.5), q(66, 48.5), q(94, 46.5), q(119, 41)])}" fill="none" stroke="#ffffff" stroke-width="${f(2.6 * k)}" stroke-linecap="round"/>`
    + `<path d="${D([q(24, -12), q(120, -14)])}" fill="none" stroke="#5a6068" stroke-width="${f(2.4 * k)}"/>`
    + `<circle cx="${f(q(112, -5)[0])}" cy="${f(q(112, -5)[1])}" r="${f(4.4 * k)}" fill="#0e0c10"/>`));
  if (handle) require('./hy').regrip(C, q(-13, 0), u);
  return { bite: q(116, 44), edge: [q(22, 42), q(116, 44)], q }; }

// a clean cut opened in a dark foe by a blade, from a (where the edge went in) to b: a thin lens-shaped gape (black),
// a glowing violet core down its middle, a pale lit lip on its upper side, a soft glow round it
function cut(C, a, b, w = 8, { col = '#c8a0ff', glow = 0.7, lip = false } = {}) { const u = norm([b[0] - a[0], b[1] - a[1]]), n = [-u[1], u[0]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), A = [], B = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, ww = w / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), 0.7) + 0.3, p = [a[0] + u[0] * L * t, a[1] + u[1] * L * t]; A.push([p[0] + n[0] * ww, p[1] + n[1] * ww]); B.push([p[0] - n[0] * ww, p[1] - n[1] * ww]); }
  if (glow) C.glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L * 0.9, col, glow);
  const up = n[1] < 0 ? A : B;
  C.raw(`<path d="${D(A.concat(B.slice().reverse()), true)}" fill="#0a0410" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="${D([lerp(a, b, 0.08), lerp(a, b, 0.85)])}" stroke="${col}" stroke-width="${f(Math.max(1.5, w * 0.28))}" stroke-linecap="round"/>${lip ? `<path d="${D(up.slice(1, -2))}" fill="none" stroke="#efe4ff" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>` : ""}`); }

// a plank door (or board wall) standing from y0 down off the frame between x0 and x1: n upright boards, each inked
// with a lit left edge, a shadowed right edge, wood grain running down it and a knot or two; dark gaps between them;
// a cross batten at each y in battens (its top lit, its underside casting a shadow) held by nail heads
function planks(C, x0, x1, y0, { n = 3, y1 = 640, battens = [], col = '#6e4e32', dark = '#2e1e12', lite = '#a07a52' } = {}) { const r = C.r, bw = (x1 - x0) / n; let s2 = '';
  for (let i = 0; i < n; i++) { const a = x0 + i * bw + 2, b = a + bw - 4, top = y0 + (r() - 0.5) * 10;
    s2 += `<path d="M${f(a)},${f(top + 3)}L${f(a + bw * 0.4)},${f(top)}L${f(b)},${f(top + 4)}L${f(b)},${f(y1)}L${f(a)},${f(y1)}Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      + `<rect x="${f(b - bw * 0.22)}" y="${f(top + 6)}" width="${f(bw * 0.2)}" height="${f(y1 - top)}" fill="${dark}" opacity="0.45"/><path d="M${f(a + 4)},${f(top + 8)}V${f(y1)}" stroke="${lite}" stroke-width="3" opacity="0.8"/>`;
    for (let g = 0; g < 4; g++) { const gx = a + bw * (0.2 + 0.18 * g + (r() - 0.5) * 0.06); let d = `M${f(gx)},${f(top + 10)}`; for (let y = top + 50; y < y1; y += 50) d += `Q${f(gx + (r() - 0.5) * 8)},${f(y - 25)} ${f(gx + (r() - 0.5) * 4)},${f(y)}`; s2 += `<path d="${d}" fill="none" stroke="${dark}" stroke-width="1.3" opacity="0.55"/>`; }
    const ky = top + 120 + r() * 200, kx = a + bw * (0.3 + r() * 0.4); s2 += `<ellipse cx="${f(kx)}" cy="${f(ky)}" rx="5" ry="9" fill="${dark}" opacity="0.8"/><ellipse cx="${f(kx)}" cy="${f(ky)}" rx="9" ry="16" fill="none" stroke="${dark}" stroke-width="1.2" opacity="0.5"/>`; }
  for (const by of battens) { s2 += `<rect x="${f(x0 - 4)}" y="${f(by + 30)}" width="${f(x1 - x0 + 8)}" height="10" fill="#000" opacity="0.35"/><rect x="${f(x0 - 6)}" y="${f(by)}" width="${f(x1 - x0 + 12)}" height="32" fill="${col}" stroke="${INK}" stroke-width="3"/><path d="M${f(x0 - 4)},${f(by + 4)}H${f(x1 + 4)}" stroke="${lite}" stroke-width="3"/>`;
    for (let i = 0; i < n; i++) { const nx = x0 + (i + 0.5) * bw; s2 += `<circle cx="${f(nx)}" cy="${f(by + 16)}" r="4.5" fill="#3a3c42" stroke="${INK}" stroke-width="1.5"/><circle cx="${f(nx - 1)}" cy="${f(by + 14.5)}" r="1.6" fill="#c8ccd2"/>`; } }
  C.raw(s2); }

// a black flower opened on something (a foe's chest) at c, radius R: an outer ring of n long petals and an inner ring
// of short ones, each a curled blade with an ink edge, dark at its root and bruised violet toward its tip, a lit violet
// rim on the side facing the light and a midrib; a glowing toxin-green heart with its stamens; returns the petal tips
function bloom(C, c, R = 60, { n = 7, a0 = -90, col = '#7ad04a', petal = '#1c1024', tip = '#6a3a8e', rim = '#d0a8ff' } = {}) { const r = C.r, tips = []; let s2 = '';
  const gid = 'bl' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${f(c[0])}" cy="${f(c[1])}" r="${f(R)}"><stop offset="0.15" stop-color="${petal}"/><stop offset="0.7" stop-color="#3a2050"/><stop offset="1" stop-color="${tip}"/></radialGradient>`);
  const pet = (ang, L, W, curl) => { const u = [Math.cos(ang), Math.sin(ang)], nn = [-u[1], u[0]], P2 = (t, w) => [c[0] + u[0] * L * t + nn[0] * w + nn[0] * curl * t * t * L, c[1] + u[1] * L * t + nn[1] * w + nn[1] * curl * t * t * L];
    const A = [], B = []; for (let i = 0; i <= 10; i++) { const t = i / 10, w = W * Math.sin(Math.PI * Math.pow(t, 0.75)) * (1 - 0.15 * t); A.push(P2(t, w)); B.push(P2(t, -w)); }
    const tp = P2(1.04, 0); tips.push(tp); const lit = (nn[1] < 0 ? A : B);
    s2 += `<path d="${D(A.concat([tp]).concat(B.slice().reverse()), true)}" fill="url(#${gid})" stroke="#050208" stroke-width="2.6" stroke-linejoin="round"/>`
      + `<path d="${D(lit.slice(3, 10))}" fill="none" stroke="${rim}" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>`
      + `<path d="${D([P2(0.15, 0), P2(0.55, 0), P2(0.9, 0)])}" fill="none" stroke="#0a050e" stroke-width="1.6" opacity="0.8"/>`; };
  for (let i = 0; i < n; i++) pet((a0 + i * 360 / n + (r() - 0.5) * 12) * Math.PI / 180, R * (0.9 + r() * 0.2), R * 0.26, (r() - 0.5) * 0.3);
  for (let i = 0; i < n - 2; i++) pet((a0 + 180 / n + i * 360 / (n - 2) + (r() - 0.5) * 10) * Math.PI / 180, R * 0.55, R * 0.2, (r() - 0.5) * 0.3);
  C.raw(s2); C.glow(c[0], c[1], R * 0.45, col, 0.9);
  let h = `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(R * 0.17)}" fill="#3a6a1a" stroke="#050208" stroke-width="2"/><circle cx="${f(c[0] - R * 0.04)}" cy="${f(c[1] - R * 0.04)}" r="${f(R * 0.09)}" fill="${col}"/>`;
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, L = R * (0.18 + r() * 0.14), q = [c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L]; h += `<path d="M${f(c[0] + Math.cos(a) * R * 0.12)},${f(c[1] + Math.sin(a) * R * 0.12)}L${f(q[0])},${f(q[1])}" stroke="#c8f08a" stroke-width="1.4"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.4" fill="#e8ffb0"/>`; }
  C.raw(h); return tips; }
// veins of poison spreading through a dark body from c: branching glowing lines (a soft glow under a thin bright
// core) that wander outward and thin; clip = a clipPath id to keep them inside the body
function veins(C, c, R = 120, { n = 7, col = '#7ad04a', core = '#c8f08a', clip } = {}) { const r = C.r; let g = '', k = '';
  const walk = (p, a, L, w, d) => { const pts = [p]; let q = p, aa = a; for (let i = 0; i < 6; i++) { aa += (r() - 0.5) * 0.7; q = [q[0] + Math.cos(aa) * L / 6, q[1] + Math.sin(aa) * L / 6]; pts.push(q); }
    g += `<path d="${D(pts)}" fill="none" stroke="${col}" stroke-width="${f(w * 3.2)}" stroke-linecap="round" opacity="0.28"/>`; k += `<path d="${D(pts)}" fill="none" stroke="${core}" stroke-width="${f(w)}" stroke-linecap="round" opacity="0.9"/>`;
    if (d < 2) for (let j = 0; j < 2; j++) { const i = 2 + Math.floor(r() * 3); walk(pts[i], aa + (r() - 0.5) * 1.6, L * 0.55, w * 0.65, d + 1); } };
  for (let i = 0; i < n; i++) walk(c, (i / n) * 6.28 + r() * 0.5, R * (0.7 + r() * 0.5), 2.6, 0);
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}>${g}${k}</g>`); }

// grave dirt sifting from a fist at a down to b: a dusty breaking fall of grains (dark brown, a few lit), thick and
// clumped at the fist, spreading and thinning as it falls, with a few clods; ends in a crumbled smear at b
function sift(C, a, b, { n = 110, spread = 0.22, col = '#4a3422', lite = '#9a7a56', dark = '#1e140c' } = {}) { const r = C.r, L = Math.hypot(b[0] - a[0], b[1] - a[1]); let s2 = '';
  // a dusty haze first (several soft wedges, each a little offset), then the grains: irregular crumbs (no ink ring:
  // ringed dots read as beads), clumped near the fist, a few clods
  for (let k = 0; k < 3; k++) { const o = (k - 1) * 5; C.raw(`<path d="M${f(a[0] - 7 + o)},${f(a[1])}Q${f((a[0] + b[0]) / 2 + o * 2)},${f((a[1] + b[1]) / 2)} ${f(b[0] - L * spread * 0.4 + o)},${f(b[1])}L${f(b[0] + L * spread * 0.4 + o)},${f(b[1])}Q${f((a[0] + b[0]) / 2 + 10 + o * 2)},${f((a[1] + b[1]) / 2)} ${f(a[0] + 7 + o)},${f(a[1])}Z" fill="${col}" opacity="0.13"/>`); }
  for (let i = 0; i < n; i++) { const t = Math.pow(r(), 1.3), w = (r() - 0.5) * (8 + L * spread * t), p = [a[0] + (b[0] - a[0]) * t + w, a[1] + (b[1] - a[1]) * t], rr = (1 - t * 0.4) * (0.9 + r() * 2.2) * (r() < 0.06 ? 2.4 : 1), an = r() * 6.28;
    const pg = [0, 1, 2, 3].map(k => [p[0] + Math.cos(an + k * 1.57 + (r() - 0.5) * 0.8) * rr * (0.7 + r() * 0.6), p[1] + Math.sin(an + k * 1.57 + (r() - 0.5) * 0.8) * rr * (0.7 + r() * 0.6)]);
    s2 += `<path d="${D(pg, true)}" fill="${r() < 0.22 ? lite : r() < 0.5 ? dark : col}" opacity="${f(0.95 - t * 0.4)}"/>`; }
  C.raw(s2); }

// a feather hanging from a point p (its quill's root, tied there) along angle a (degrees), length L: a pale quill, an
// uneven vane of colour col (wider on one side), barbs as fine lines, a split or two in the vane, a darker tip, inked
function feather(C, p, a = 90, L = 70, col = '#d0662a', { dark } = {}) { const r = C.r, ra = a * Math.PI / 180, u = [Math.cos(ra), Math.sin(ra)], n = [-u[1], u[0]], Q = (t, w) => [p[0] + u[0] * L * t + n[0] * w + n[0] * 6 * t * t, p[1] + u[1] * L * t + n[1] * w + n[1] * 6 * t * t];
  const dk = dark || '#1a1014', A = [], B = []; for (let i = 0; i <= 12; i++) { const t = 0.16 + 0.84 * i / 12, w = Math.sin(Math.PI * Math.pow((t - 0.16) / 0.84, 0.45)) * L * 0.12; A.push(Q(t, w * 1.15)); B.push(Q(t, -w * 0.8)); }
  const cut1 = 4 + Math.floor(r() * 4); A[cut1] = Q(0.16 + 0.84 * cut1 / 12 - 0.03, L * 0.05);
  let s2 = `<path d="${D(A.concat(B.slice().reverse()), true)}" fill="${col}" stroke="#0a0608" stroke-width="2.2" stroke-linejoin="round"/>`;
  for (let i = 1; i < 12; i += 1) { const t = 0.16 + 0.84 * i / 12; s2 += `<path d="${D([Q(t, 0), Q(t + 0.07, L * 0.13)])}" stroke="${dk}" stroke-width="0.9" opacity="0.45"/><path d="${D([Q(t, 0), Q(t + 0.07, -L * 0.1)])}" stroke="${dk}" stroke-width="0.9" opacity="0.45"/>`; }
  s2 += `<path d="${D(A.slice(9).concat(B.slice(9).reverse()), true)}" fill="${dk}" opacity="0.35"/><path d="${D([Q(0, 0), Q(0.5, 0), Q(0.94, 0)])}" fill="none" stroke="#f2ead8" stroke-width="2.4" stroke-linecap="round"/><path d="${D(A.slice(2, 9))}" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.5"/>`;
  for (let i = 0; i < 5; i++) { const t = 0.14 + r() * 0.1, sd = r() < 0.5 ? 1 : -1; s2 += `<path d="${D([Q(t, 0), Q(t - 0.02, sd * L * (0.1 + r() * 0.06)), Q(t + 0.05, sd * L * (0.16 + r() * 0.06))])}" fill="none" stroke="${col}" stroke-width="1.3" opacity="0.8"/>`; }
  C.raw(s2); return Q(1, 0); }

module.exports = { feather, sift, bloom, veins, planks, cut, steelCleaver, shoeU, horseshoe, glassBase, glassTop, splitGlow, silverBuckler, letter, wetStain, runPoly, ironPin, reachPick, stool, blank, cracks, glint, splinter, clapperRod, clapperBall, toll, litDef, lit, CLS, probe, draw, fist, reach, forearm, pin, pinAt, pinPlan, inPin, feats, tr, region, line, point, thread, knot, fray, foeSpan, hexCord, bloodRun, gash, ROT, inside, centroid, deg, norm, lerp, D, f4, META };

// ---- batch 5 (hx helpers added for Poppet, Old Wounds, Lych Gate, Borrowed Strength, Glamour, Silvered Shield)
// a bough of a dead tree along pts (from its thick end, off the frame, to its thin end): bark-dark wood, inked, a
// shaded under side, a lit upper edge, bark furrows along it and a knot or two; r0 / r1 = its half-width at each end.
// Returns the bough's upper and lower edges (card points) as { top, bot, at(t) } for tying cords to it.
function bough(C, pts, r0 = 26, r1 = 9, { col = '#4e3c2c', dark = '#241a12', lite = '#8a7056' } = {}) {
  const n = 28, cv = [], r = C.r;
  for (let i = 0; i <= n; i++) { const t = i / n, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)), u = k - j; cv.push(lerp(pts[j], pts[j + 1], u)); }
  const nr = i => { const a = cv[Math.max(0, i - 1)], b = cv[Math.min(n, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]); return [-d[1], d[0]]; };
  const top = [], bot = [];
  cv.forEach((p, i) => { const t = i / n, w = r0 + (r1 - r0) * t, q = nr(i), s = q[1] < 0 ? 1 : -1, wob = 1 + (r() - 0.5) * 0.08; top.push([p[0] + q[0] * w * s * wob, p[1] + q[1] * w * s * wob]); bot.push([p[0] - q[0] * w * s, p[1] - q[1] * w * s]); });
  const out = top.concat(bot.slice().reverse());
  let s2 = `<path d="${smooth(out, true, 0.6)}" fill="${col}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  // shade under side, lit top edge
  const midB = cv.map((p, i) => lerp(p, bot[i], 0.35));
  s2 += `<path d="${smooth(midB.concat(bot.slice().reverse()), true, 0.6)}" fill="${dark}" opacity="0.55"/>`;
  s2 += `<path d="${smooth(top.map((p, i) => lerp(p, cv[i], 0.18)), false, 0.6)}" fill="none" stroke="${lite}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
  // bark furrows: short broken lines along the length
  for (let k = 0; k < 16; k++) { const i0 = Math.floor(r() * (n - 4)), i1 = i0 + 2 + Math.floor(r() * 3), sv = -0.6 + r() * 1.2;
    const line = []; for (let i = i0; i <= i1; i++) line.push(lerp(cv[i], sv > 0 ? top[i] : bot[i], Math.abs(sv)));
    s2 += `<path d="${smooth(line, false, 0.6)}" fill="none" stroke="${dark}" stroke-width="${f(1.6 + r() * 1.4)}" stroke-linecap="round" opacity="0.85"/>`; }
  // a knot where a twig was broken off
  const kn = cv[Math.floor(n * 0.42)], kw = (r0 + r1) * 0.22; s2 += `<ellipse cx="${f(kn[0])}" cy="${f(kn[1])}" rx="${f(kw * 1.4)}" ry="${f(kw)}" fill="${dark}" stroke="${INK}" stroke-width="2"/><ellipse cx="${f(kn[0] - 1)}" cy="${f(kn[1] - 1)}" rx="${f(kw * 0.6)}" ry="${f(kw * 0.4)}" fill="${lite}" opacity="0.5"/>`;
  C.raw(s2);
  const at = t => { const i = Math.round(t * n); return { c: cv[i], top: top[i], bot: bot[i] }; };
  return { top, bot, at }; }
// a little black cloth hood pulled over a poppet's head (so it stands for one foe): a peaked sack round the head's
// ellipse (c, rx, ry, a = its swing in degrees), the hem gathered under the chin by a stitch, a lit fold, two pale eye
// dots and a few stitches. Covers the head; drawn after the poppet.
function popHood(C, c, rx, ry, a = 0, { col = '#1c1418', rim = '#6a5870', eye = '#efe2c8' } = {}) { const r = C.r;
  const P2 = (x, y) => { const t = a * Math.PI / 180; return [c[0] + x * rx * Math.cos(t) - y * ry * Math.sin(t), c[1] + x * rx * Math.sin(t) + y * ry * Math.cos(t)]; };
  const sh = [[-1.12, 0.86], [-1.22, 0.1], [-1.0, -0.62], [-0.45, -1.12], [0.12, -1.5], [0.42, -1.32], [0.9, -0.78], [1.2, -0.05], [1.14, 0.84], [0.5, 1.1], [-0.4, 1.12]].map(([x, y]) => P2(x * (1 + (r() - 0.5) * 0.05), y));
  let s2 = `<path d="${smooth(sh, true, 0.8)}" fill="${col}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  s2 += `<path d="${smooth([P2(-0.95, -0.55), P2(-0.4, -1.04), P2(0.1, -1.38)], false, 0.7)}" fill="none" stroke="${rim}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
  s2 += `<path d="${smooth([P2(0.25, -1.2), P2(0.55, -0.5), P2(0.6, 0.3)], false, 0.7)}" fill="none" stroke="#000" stroke-width="2" opacity="0.6"/>`;
  // the gathered hem: a running stitch of pale thread round the bottom
  const hem = [P2(-1.08, 0.8), P2(-0.4, 1.06), P2(0.5, 1.04), P2(1.1, 0.78)];
  s2 += `<path d="${smooth(hem, false, 0.7)}" fill="none" stroke="#c8b898" stroke-width="2" stroke-dasharray="5 6" opacity="0.85"/>`;
  for (const [x, y, rr] of [[-0.3, -0.05, 0.13], [0.3, -0.08, 0.12]]) { const p = P2(x, y); s2 += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(rr * (rx + ry) / 2)}" fill="${eye}"/>`; }
  C.raw(s2); return { chin: P2(0, 1.1), crown: P2(0.12, -1.5) }; }
// blood flung off a hand: a spray of drops along the path pts (the way they fly), big and close at the start,
// strung out, smaller and further apart toward the end, each a teardrop pointing back along the flight with its
// catch-light; a few long streaks among them.
function fling(C, pts, { n = 26, r0 = 7, r1 = 3 } = {}) { const r = C.r; let s2 = '';
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(tot); }
  const at = d => { let i = 0; while (i < L.length - 1 && L[i] < d) i++; const d0 = i ? L[i - 1] : 0, t = (d - d0) / (L[i] - d0 || 1); return [lerp(pts[i], pts[i + 1], t), norm([pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]])]; };
  for (let k = 0; k < n; k++) { const t = Math.pow(k / (n - 1), 1.25), [p0, u] = at(t * tot), nn = [-u[1], u[0]], off = (r() - 0.5) * (22 + 60 * t), along = (r() - 0.5) * 30, p = [p0[0] + nn[0] * off + u[0] * along, p0[1] + nn[1] * off + u[1] * along], rr = (r0 + (r1 - r0) * t) * (0.5 + r() * 0.9), tl = rr * (r() < 0.15 ? 2.5 + r() * 3 : 0.5 + r() * 1);
    const tail = [p[0] - u[0] * (rr + tl), p[1] - u[1] * (rr + tl)];
    s2 += `<path d="M${f(tail[0])},${f(tail[1])}L${f(p[0] + nn[0] * rr * 0.92)},${f(p[1] + nn[1] * rr * 0.92)}L${f(p[0] - nn[0] * rr * 0.92)},${f(p[1] - nn[1] * rr * 0.92)}Z" fill="#7a0c08" stroke="#2a0302" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(rr)}" fill="#7a0c08" stroke="#2a0302" stroke-width="1.6"/><path d="M${f(tail[0])},${f(tail[1])}L${f(p[0] + nn[0] * rr * 0.6)},${f(p[1] + nn[1] * rr * 0.6)}L${f(p[0] - nn[0] * rr * 0.6)},${f(p[1] - nn[1] * rr * 0.6)}Z" fill="#7a0c08"/>`
      + `<circle cx="${f(p[0] - nn[0] * rr * 0.3 + u[0] * rr * 0.2)}" cy="${f(p[1] - nn[1] * rr * 0.3 + u[1] * rr * 0.2)}" r="${f(rr * 0.3)}" fill="#f2c4b8" opacity="0.85"/>`; }
  C.raw(s2); }
Object.assign(module.exports, { bough, popHood, fling });

// a cloth strip (bandage, ribbon) along pts, w wide: it shows its face (col) and, where it twists (at the fraction tw),
// its back (back colour) as a narrower band; inked edges, a lit edge, frayed threads at its free end, and old stains
// (stain colour) at the fractions in stains. Returns the centre line.
function strip(C, pts, w = 20, { col = '#e6dcc6', back = '#b0a284', edge = '#3a2e20', tw = 0.45, stains = [], stain = '#7a3a1c', fray: fr = true } = {}) { const r = C.r;
  const cv = []; for (let i = 0; i < 40; i++) { const tt = i / 39, k = tt * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)); cv.push(lerp(pts[j], pts[j + 1], k - j)); }
  const nrm = i => { const a = cv[Math.max(0, i - 1)], b = cv[Math.min(39, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]); return [-d[1], d[0]]; };
  const wAt = tt => w * (Math.abs(tt - tw) < 0.07 ? 0.25 + Math.abs(tt - tw) / 0.07 * 0.75 : 1);
  const A = [], B = []; cv.forEach((p, i) => { const tt = i / 39, n = nrm(i), ww = wAt(tt) / 2, wa = ww * (1 + (r() - 0.5) * 0.16), wb = ww * (1 + (r() - 0.5) * 0.16); A.push([p[0] + n[0] * wa, p[1] + n[1] * wa]); B.push([p[0] - n[0] * wb, p[1] - n[1] * wb]); });
  const seg = (i0, i1, fill) => `<path d="${smooth(A.slice(i0, i1 + 1).concat(B.slice(i0, i1 + 1).reverse()), true, 0.5)}" fill="${fill}" stroke="${edge}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const it = Math.round(tw * 39); let s2 = seg(0, it, col) + seg(it, 39, back);
  // weave: faint cross threads; a lit line along one edge
  for (let i = 1; i < 39; i += 2) s2 += `<path d="M${f(A[i][0])},${f(A[i][1])}L${f(B[i][0])},${f(B[i][1])}" stroke="${edge}" stroke-width="0.8" opacity="0.18"/>`;
  s2 += `<path d="${smooth(A.slice(0, it).map((p, i) => lerp(p, cv[i], 0.2)), false, 0.5)}" fill="none" stroke="#f6eedc" stroke-width="2" opacity="0.7"/>`;
  for (const st of stains) { const i0 = Math.round(st * 39), i1 = Math.min(39, i0 + 2 + Math.floor(r() * 3)), o1 = (r() - 0.5) * 0.5, o2 = o1 + 0.25 + r() * 0.2;
    const sm = []; for (let i = i0; i <= i1; i++) sm.push(lerp(lerp(A[i], B[i], 0.5 + o1 * (1 + (r() - 0.5) * 0.5)), cv[i], 0)); for (let i = i1; i >= i0; i--) sm.push(lerp(A[i], B[i], 0.5 + o2 * (0.6 + r() * 0.6)));
    s2 += `<path d="${smooth(sm, true, 0.7)}" fill="${stain}" opacity="${f((0.35 + r() * 0.35) * 100) / 100}"/>`; }
  if (fr) { const e = cv[39], d = norm([cv[39][0] - cv[37][0], cv[39][1] - cv[37][1]]), n = nrm(39); for (let k = 0; k < 6; k++) { const o = (k / 5 - 0.5) * w * 0.85, L = 6 + r() * 10, p0 = [e[0] + n[0] * o, e[1] + n[1] * o]; s2 += `<path d="M${f(p0[0])},${f(p0[1])}l${f(d[0] * L + (r() - 0.5) * 4)},${f(d[1] * L + (r() - 0.5) * 4)}" stroke="${back}" stroke-width="1.6" stroke-linecap="round"/>`; } }
  C.raw(s2); return cv; }
// Old Wounds: a forearm bared of its bandage from t0 to the wrist (fa = X.forearm): skin inside the limb's own outline
// (shaded on its under side, lit on its upper), old cuts across it from one edge to the other, each a pale raised scar
// with stitch marks and a violet glow, joined by a faint thread of light from scar to scar; the last turn of bandage at
// t0, and the loose strip from it to the fist at ff, then hanging from that fist.
function oldWounds(C, fa, ff, { t0 = 0.3, skin = '#a67e6c', glow = '#c8a0ff', cuts = [0.4, 0.55, 0.7, 0.86] } = {}) { const r = C.r;
  const ts = []; for (let t = t0; t <= 0.985; t += 0.03) ts.push(t);
  const up = ts.map(t => fa.top(t, 1.0)), dn = ts.map(t => fa.bot(t, 1.0)), pg = up.concat(dn.slice().reverse()), id = 'ow' + C.id_();
  C.def(`<clipPath id="${id}"><path d="${D(pg, true)}"/></clipPath>`);
  let s2 = `<path d="${D(pg, true)}" fill="${skin}"/>`;
  s2 += `<g clip-path="url(#${id})"><path d="${D(ts.map(t => fa.bot(t, 1.2)).concat(ts.map(t => fa.bot(t, 0.25)).reverse()), true)}" fill="#5a4436" opacity="0.6"/>`
    + `<path d="${D(ts.map(t => fa.top(t, 0.85)), false)}" fill="none" stroke="#eedccc" stroke-width="4" opacity="0.6"/>`;
  // goose-flesh / pores: a few soft marks so the skin is not a flat fill
  for (let k = 0; k < 26; k++) { const p = fa.at(t0 + 0.04 + r() * (0.94 - t0), (r() - 0.5) * 1.6); s2 += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.8 + r() * 1.2)}" fill="#6a5040" opacity="0.35"/>`; }
  // the scars: glow under, then the raised pale line with its dark edge, stitch ticks across it
  const mids = [];
  for (const [i, t] of cuts.entries()) { const sl = 0.03 + (r() - 0.5) * 0.02, a = fa.top(t + sl, 0.55 + r() * 0.35), b = fa.bot(t - sl, 0.55 + r() * 0.35), m = lerp(a, b, 0.5); mids.push([a, b, m]);
    const L = [a, lerp(lerp(a, b, 0.5), fa.at(t + 0.012, 0), 0.6), b];
    s2 += `<path d="${smooth(L, false, 0.7)}" fill="none" stroke="${glow}" stroke-width="20" stroke-linecap="round" opacity="0.38" filter="url(#kRough)"/>`
      + `<path d="${smooth(L, false, 0.7)}" fill="none" stroke="#3a1a20" stroke-width="6.5" stroke-linecap="round"/>`
      + `<path d="${smooth(L, false, 0.7)}" fill="none" stroke="#e6d0f4" stroke-width="3.6" stroke-linecap="round"/>`
      + `<path d="${smooth(L, false, 0.7)}" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.9"/>`;
    const d = norm([b[0] - a[0], b[1] - a[1]]), n = [-d[1], d[0]];
    for (let k = 1; k <= 3; k++) { const p = lerp(a, b, k / 4); s2 += `<path d="M${f(p[0] - n[0] * 6 + d[0] * 2)},${f(p[1] - n[1] * 6 + d[1] * 2)}L${f(p[0] + n[0] * 6 - d[0] * 2)},${f(p[1] + n[1] * 6 - d[1] * 2)}" stroke="#4a2a2a" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>`; } }
  // the map: a fine thread of light from the end of each scar to the start of the next, zigzagging up the arm
  const route = [fa.at(t0 + 0.04, 0.1)].concat(mids.map(([a, b, m], i) => lerp(m, i % 2 ? a : b, 0.18)), [fa.at(0.99, 0)]);
  s2 += `<path d="${smooth(route, false, 0.5)}" fill="none" stroke="${glow}" stroke-width="5" opacity="0.25"/><path d="${smooth(route, false, 0.5)}" fill="none" stroke="#efe0ff" stroke-width="1.4" stroke-dasharray="3 5" opacity="0.85"/></g>`;
  // the limb's own edges inked again over the skin
  s2 += `<path d="${D(up, false)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="${D(dn, false)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  C.raw(s2);
  // the last turn of bandage at t0, and the loose strip leaving it from the under side, out to the fist and hanging
  const a0 = fa.top(t0 + 0.035, 1.12), b0 = fa.bot(t0 - 0.035, 1.12), a1 = fa.top(t0 - 0.045, 1.12), b1 = fa.bot(t0 - 0.11, 1.12);
  C.raw(`<path d="${D([a1, a0, b0, b1], true)}" fill="#d8cdb2" stroke="#3a2e20" stroke-width="3" stroke-linejoin="round"/><path d="${D([lerp(a1, b1, 0.55), lerp(a0, b0, 0.55), b0, b1], true)}" fill="#8a7a5e" opacity="0.55"/><path d="M${f(a0[0])},${f(a0[1])}L${f(b0[0])},${f(b0[1])}" stroke="#f6eedc" stroke-width="2" opacity="0.6"/>`);
  // the loose strip: off the under side of the last turn, down in a deep slack loop with a twist in it, up to the fist,
  // then hanging from the fist (gauze keeps the curl of the turns it was wound in, so it hangs in soft waves)
  const st = lerp(b0, b1, 0.5), lo = [(st[0] * 0.45 + ff[0] * 0.55), Math.min(575, Math.max(st[1], ff[1]) + 70)];
  const loop = [st, [st[0] + 8, st[1] + 50], [st[0] + 30, lo[1] - 20], [lo[0] - 10, lo[1] + 4], [lo[0] + 40, lo[1] - 6], [ff[0] - 24, Math.min(ff[1] + 50, lo[1] - 10)], [ff[0] - 4, ff[1] + 14]];
  const sm = []; for (let i = 0; i <= 30; i++) { const tt = i / 30 * (loop.length - 1), j = Math.min(loop.length - 2, Math.floor(tt)), u = tt - j, p0 = loop[Math.max(0, j - 1)], p1 = loop[j], p2 = loop[j + 1], p3 = loop[Math.min(loop.length - 1, j + 2)];
    sm.push([0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u))); }
  strip(C, sm, 26, { tw: 0.55, stains: [0.08, 0.22, 0.7, 0.86], fray: false });
  strip(C, [ff, [ff[0] + 16, ff[1] + 30], [ff[0] + 2, ff[1] + 60], [ff[0] + 18, ff[1] + 90]], 22, { tw: 0.45, stains: [0.35] });
  return { mids }; }
Object.assign(module.exports, { strip, oldWounds });
// an upright coffin seen from the front, standing on its foot at (cx, foot), H tall, W wide at the shoulders: the
// classic six-sided outline. part 'back': the open box (its planked side walls showing their thickness inside the rim,
// and a pale quilted lining in the back, shaded toward the walls); part 'front': only the rim of the walls again (so
// what stands inside is framed by it). Returns { outline, inner, shoulder: [l, r], head, foot }.
function coffin(C, cx, foot, H, W, part = 'back', { wood = '#5a3e28', dark = '#22160c', lite = '#9a7452', lining = '#cfc2a8' } = {}) { const r = C.r;
  const O = [[-0.3, 0], [-0.5, -0.72], [-0.36, -1], [0.36, -1], [0.5, -0.72], [0.3, 0]].map(([x, y]) => [cx + x * W, foot + y * H]);
  const k = 0.13, I = [[-0.3 + k * 0.5, -k * 0.25], [-0.5 + k, -0.72], [-0.36 + k * 0.7, -1 + k * 0.22], [0.36 - k * 0.7, -1 + k * 0.22], [0.5 - k, -0.72], [0.3 - k * 0.5, -k * 0.25]].map(([x, y]) => [cx + x * W, foot + y * H]);
  let s2 = '';
  if (part === 'back') {
    s2 += `<path d="${D(O, true)}" fill="${wood}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    // the lining: pale cloth, buttoned in a diamond quilt, darker toward the walls
    const id = 'cf' + C.id_(); C.def(`<clipPath id="${id}"><path d="${D(I, true)}"/></clipPath><radialGradient id="${id}g" cx="0.5" cy="0.42" r="0.62"><stop offset="0" stop-color="${lining}"/><stop offset="0.7" stop-color="#8e806a"/><stop offset="1" stop-color="#3a3024"/></radialGradient>`);
    s2 += `<path d="${D(I, true)}" fill="url(#${id}g)"/><g clip-path="url(#${id})">`;
    for (let y = foot - H; y < foot; y += 34) for (let x = cx - W * 0.6; x < cx + W * 0.6; x += 34) { const xx = x + ((Math.round((y - foot) / 34) % 2) ? 17 : 0); s2 += `<path d="M${f(xx - 17)},${f(y)}L${f(xx)},${f(y + 17)}" stroke="#6e6250" stroke-width="1.2" opacity="0.5"/><path d="M${f(xx)},${f(y + 17)}L${f(xx + 17)},${f(y)}" stroke="#6e6250" stroke-width="1.2" opacity="0.5"/><circle cx="${f(xx)}" cy="${f(y + 17)}" r="2.2" fill="#5a4e3e"/>`; }
    s2 += `</g>`;
  }
  // the walls' thickness: the band between the outline and the inner line, lit on the left walls, shaded on the right
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; if (i === 5) continue; const lit = i < 2; s2 += `<path d="${D([O[i], O[j], I[j], I[i]], true)}" fill="${lit ? lite : i === 2 ? wood : dark}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`; }
  // grain on the walls, and the outline inked again
  for (let i = 0; i < 5; i++) { const j = i + 1, a = lerp(O[i], I[i], 0.5), b = lerp(O[j], I[j], 0.5); s2 += `<path d="M${f(lerp(a, b, 0.1)[0])},${f(lerp(a, b, 0.1)[1])}L${f(lerp(a, b, 0.9)[0])},${f(lerp(a, b, 0.9)[1])}" stroke="${dark}" stroke-width="1.2" opacity="0.6"/>`; }
  s2 += `<path d="${D(O, true)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  C.raw(s2); return { outline: O, inner: I, shoulder: [O[1], O[4]], head: lerp(O[2], O[3], 0.5), foot: [cx, foot] }; }
// a coffin lid (the same six-sided board) leaning at angle a (degrees) with its foot at p: planks, a raised border,
// iron studs at its corners, lit along its upper left edge.
function coffinLid(C, p, H, W, a = 0, { wood = '#6a4a30', dark = '#2a1a0e', lite = '#a8805a' } = {}) {
  const t = a * Math.PI / 180, R2 = ([x, y]) => [p[0] + x * Math.cos(t) - y * Math.sin(t), p[1] + x * Math.sin(t) + y * Math.cos(t)];
  const O = [[-0.3, 0], [-0.5, -0.72], [-0.36, -1], [0.36, -1], [0.5, -0.72], [0.3, 0]].map(([x, y]) => R2([x * W, y * H]));
  const I = [[-0.22, -0.05], [-0.4, -0.72], [-0.29, -0.94], [0.29, -0.94], [0.4, -0.72], [0.22, -0.05]].map(([x, y]) => R2([x * W, y * H]));
  let s2 = `<path d="${D(O, true)}" fill="${wood}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  for (const u of [-0.15, 0.15]) { const a1 = R2([u * W, -0.02 * H]), b1 = R2([u * W * 1.2, -0.97 * H]); s2 += `<path d="M${f(a1[0])},${f(a1[1])}L${f(b1[0])},${f(b1[1])}" stroke="${dark}" stroke-width="2.4" opacity="0.8"/>`; }
  s2 += `<path d="${D(I, true)}" fill="none" stroke="${dark}" stroke-width="3" opacity="0.8"/><path d="${D([O[0], O[1], O[2], O[3]], false)}" fill="none" stroke="${lite}" stroke-width="3" opacity="0.8" transform="translate(2,1)"/>`;
  s2 += `<path d="${D(I.slice(3), false)}" fill="none" stroke="#000" stroke-width="6" opacity="0.25"/>`;
  for (const q of I) s2 += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4.5" fill="#55585e" stroke="${INK}" stroke-width="1.6"/><circle cx="${f(q[0] - 1.2)}" cy="${f(q[1] - 1.2)}" r="1.4" fill="#c8ccd2"/>`;
  C.raw(s2); return { outline: O }; }
Object.assign(module.exports, { coffin, coffinLid });
// a thick molten pour falling along pts (from where it leaves to where it lands): thin at its source, swelling as it
// falls, its edges wavering a little; an ink edge, a dark-orange body, a hot yellow core down its lit side, and a few
// drops broken off its sides near the bottom. Ember-orange, never red. w0 / w1 = its width at each end.
function pour(C, pts, w0 = 8, w1 = 18, { body = '#c2601c', core = '#ffd27a', edge = '#3a1404', drops = true } = {}) { const r = C.r, cv = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)); cv.push(lerp(pts[j], pts[j + 1], k - j)); }
  const A = [], B = [], Cc = []; cv.forEach((p, i) => { const t = i / 24, a = cv[Math.max(0, i - 1)], b = cv[Math.min(24, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]), n = [-d[1], d[0]], w = (w0 + (w1 - w0) * Math.pow(t, 0.7)) / 2 * (1 + Math.sin(t * 13 + 1) * 0.16 + (r() - 0.5) * 0.1);
    A.push([p[0] + n[0] * w, p[1] + n[1] * w]); B.push([p[0] - n[0] * w, p[1] - n[1] * w]); Cc.push([p[0] + n[0] * w * 0.35, p[1] + n[1] * w * 0.35]); });
  let s2 = `<path d="${smooth(A.concat(B.slice().reverse()), true, 0.5)}" fill="${body}" stroke="${edge}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="${smooth(Cc, false, 0.5)}" fill="none" stroke="${core}" stroke-width="${f(w1 * 0.32)}" stroke-linecap="round" opacity="0.95"/>`
    + `<path d="${smooth(Cc.slice(2, 14), false, 0.5)}" fill="none" stroke="#fff6d8" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`;
  for (let k = 0; k < (drops ? 3 : 0); k++) { const i = 14 + Math.floor(r() * 8), sd = k % 2 ? A : B, p = sd[i], o = k % 2 ? 1 : -1, q = [p[0] + o * (6 + r() * 8), p[1] + 4 + r() * 10], rr = 2.2 + r() * 2;
    s2 += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${body}" stroke="${edge}" stroke-width="1.2"/><circle cx="${f(q[0] - rr * 0.3)}" cy="${f(q[1] - rr * 0.3)}" r="${f(rr * 0.35)}" fill="${core}"/>`; }
  C.raw(s2); }
Object.assign(module.exports, { pour });
// silver laid over a shield's face (poly = the face inside its rim, card points): polished silver, bright at its upper
// left and dark toward its lower right, the boards' joins still faintly showing through as seams, two soft streaks of
// light across it, a domed silver boss at c (radius R) with a hard catch-light; rim thorns: silver spikes standing out
// of the rim line (rim = its centre line, card points) along the outward normal at every `every` px, each with a
// rivet at its root. Returns the thorns' tips.
function silverFace(C, poly, c, R, { a = -55 } = {}) { const id = 'sv' + C.id_(), t = a * Math.PI / 180;
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  C.def(`<clipPath id="${id}"><path d="${smooth(poly, true, 0.5)}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0f4"/><stop offset="0.45" stop-color="#a8aeb8"/><stop offset="1" stop-color="#3c4048"/></linearGradient>`
    + `<radialGradient id="${id}b" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#c4c8d0"/><stop offset="1" stop-color="#4a4e56"/></radialGradient>`);
  let s2 = `<g clip-path="url(#${id})"><rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="url(#${id}g)" opacity="0.93"/>`;
  for (let k = 1; k < 6; k++) { const x = x0 + (x1 - x0) * k / 6; s2 += `<path d="M${f(x - 6)},${f(y0)}L${f(x + 10)},${f(y1)}" stroke="#2a2e34" stroke-width="2" opacity="0.35"/>`; }
  for (const [o, w, op] of [[-0.18, 26, 0.35], [0.12, 12, 0.5]]) { const cx = x0 + (x1 - x0) * (0.5 + o), cy = y0 + (y1 - y0) * (0.45 + o); s2 += `<path d="M${f(cx - Math.cos(t) * 400)},${f(cy - Math.sin(t) * 400)}L${f(cx + Math.cos(t) * 400)},${f(cy + Math.sin(t) * 400)}" stroke="#ffffff" stroke-width="${w}" opacity="${op}"/>`; }
  s2 += `</g><path d="${smooth(poly, true, 0.5)}" fill="none" stroke="#1a1c20" stroke-width="3"/>`;
  // boss
  s2 += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(R * 1.18)}" fill="#5a5e66" stroke="${INK}" stroke-width="3"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(R)}" fill="url(#${id}b)" stroke="${INK}" stroke-width="3"/>`
    + `<ellipse cx="${f(c[0] - R * 0.35)}" cy="${f(c[1] - R * 0.38)}" rx="${f(R * 0.28)}" ry="${f(R * 0.16)}" transform="rotate(-35 ${f(c[0] - R * 0.35)} ${f(c[1] - R * 0.38)})" fill="#ffffff" opacity="0.9"/>`;
  for (let k = 0; k < 6; k++) { const a2 = k / 6 * Math.PI * 2 + 0.3, p = [c[0] + Math.cos(a2) * R * 1.09, c[1] + Math.sin(a2) * R * 1.09]; s2 += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.07 + 1.5)}" fill="#c8ccd2" stroke="${INK}" stroke-width="1.2"/>`; }
  C.raw(s2); }
function thorns(C, rim, every = 46, L = 28, { skip } = {}) { const out = []; let acc = every * 0.5; const cen = centroid(rim);
  for (let i = 0; i < rim.length; i++) { const a = rim[i], b = rim[(i + 1) % rim.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = 0;
    while (acc + (d - s) >= every) { s += every - acc; acc = 0; const p = lerp(a, b, s / d), dir = norm([b[0] - a[0], b[1] - a[1]]); let nn = [dir[1], -dir[0]];
      if ((p[0] - cen[0]) * nn[0] + (p[1] - cen[1]) * nn[1] < 0) nn = [-nn[0], -nn[1]];
      if (skip && skip(p)) continue;
      const ang = Math.atan2(nn[1], nn[0]) * 180 / Math.PI, Lk = L * (0.8 + C.r() * 0.4); P.spike(C, p, ang, Lk, 1); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#9aa0a8" stroke="${INK}" stroke-width="1.6"/><circle cx="${f(p[0] - 1.4)}" cy="${f(p[1] - 1.4)}" r="1.6" fill="#ffffff"/>`); out.push([p[0] + nn[0] * Lk, p[1] + nn[1] * Lk, p, nn]); }
    acc += d - s; }
  return out; }
Object.assign(module.exports, { silverFace, thorns });

// ---- batch 6 (hx): a foe's arm wasting away (Borrowed Strength). sh, el, wr = shoulder root, elbow, wrist (card
// points); k = the foe's scale; body = the foe's own fill. The upper arm keeps the foe's dark at the shoulder and goes
// ash-grey toward the elbow; the forearm is thin and bony (a knob at the elbow and the wrist, tendons, creases across
// it), shaded on its under side, lit along its upper side; the hand hangs limp from the wrist, fingers dangling.
// Glowing veins run down it to the fingertips (the might draining out). Returns { tips: the fingertips' mean, hand }.
function witheredArm(C, sh, el, wr, k = 1, { body = '#1a1218', glowCol = '#ffb050', veins = true, bow = 6, nv = 2 } = {}) {
  const N = 36, keys = [sh, el, wr], seg = [Math.hypot(el[0] - sh[0], el[1] - sh[1]), Math.hypot(wr[0] - el[0], wr[1] - el[1])], Lt = seg[0] + seg[1];
  const un = norm([el[0] - sh[0], el[1] - sh[1]]), bn0 = [-un[1], un[0]], bn = bn0[1] < 0 ? bn0 : [-bn0[0], -bn0[1]];
  const pt = s => { if (s > seg[0]) return lerp(el, wr, (s - seg[0]) / seg[1]); const t = s / seg[0], q = lerp(sh, el, t), b = Math.sin(Math.PI * t) * bow * k; return [q[0] + bn[0] * b, q[1] + bn[1] * b]; };
  const wAt = s => { const t = s / Lt, te = seg[0] / Lt; const base = t < te ? 19 + (12 - 19) * (t / te) - 7 * Math.max(0, 0.25 - t / te) * 4 * 0 : 10 + (7 - 10) * ((t - te) / (1 - te)); const knob = 4.5 * Math.exp(-Math.pow((s - seg[0]) / 10, 2)) + 2.5 * Math.exp(-Math.pow((s - Lt) / 7, 2)); return (base + knob) * k; };
  const cv = [], A = [], B = [];
  for (let i = 0; i <= N; i++) { const s = Lt * i / N; cv.push(pt(s)); }
  // smooth the elbow corner a little so the outline does not kink
  const cs = cv.map((p, i) => i === 0 || i === N ? p : lerp(lerp(cv[i - 1], cv[i + 1], 0.5), p, 0.5));
  cs.forEach((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(N, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]), n = [-d[1], d[0]], w = wAt(Lt * i / N); A.push([p[0] + n[0] * w, p[1] + n[1] * w]); B.push([p[0] - n[0] * w, p[1] - n[1] * w]); });
  // the hand: a narrow palm hanging from the wrist, then four bony fingers dangling, a little curled toward the palm
  const u2 = norm([wr[0] - el[0], wr[1] - el[1]]), down = norm([u2[0] * 0.25, 1]), dn = [-down[1], down[0]];
  const palm0 = wr, palm1 = [wr[0] + down[0] * 22 * k, wr[1] + down[1] * 22 * k];
  const fingers = [-1.5, -0.5, 0.5, 1.5].map((j, i) => { const r0 = [palm1[0] + dn[0] * j * 4.2 * k, palm1[1] + dn[1] * j * 4.2 * k], L = (26 + (i === 0 ? -6 : i === 3 ? -4 : 2)) * k, cu = (0.18 + 0.06 * i);
    return [r0, [r0[0] + down[0] * L * 0.5 - dn[0] * L * cu * 0.4, r0[1] + down[1] * L * 0.5], [r0[0] + down[0] * L - dn[0] * L * cu, r0[1] + down[1] * L - dn[1] * L * cu * 0.3]]; });
  const gid = 'wa' + C.id_(), te = seg[0] / Lt;
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(sh[0])}" y1="${f(sh[1])}" x2="${f(el[0])}" y2="${f(el[1])}"><stop offset="0" stop-color="${body}"/><stop offset="0.04" stop-color="${body}"/><stop offset="0.22" stop-color="#6a645b"/><stop offset="0.85" stop-color="#8e887e"/><stop offset="1" stop-color="#928c82"/></linearGradient>`);
  const out = A.concat(B.slice().reverse()), light = C.pal[3];
  const palmP = [[palm0[0] + dn[0] * 9 * k, palm0[1] + dn[1] * 9 * k], [palm1[0] + dn[0] * 9 * k, palm1[1] + dn[1] * 9 * k], [palm1[0] - dn[0] * 9 * k, palm1[1] - dn[1] * 9 * k], [palm0[0] - dn[0] * 8 * k, palm0[1] - dn[1] * 8 * k]];
  let s = '';
  // rim of the scene light round the whole arm and hand, then the fills (the foe's own way of drawing)
  s += `<path d="${smooth(out, true, 0.6)}" fill="none" stroke="${light}" stroke-width="5" stroke-opacity="0.6" stroke-linejoin="round"/>`;
  s += `<path d="${D(palmP, true)}" fill="none" stroke="${light}" stroke-width="5" stroke-opacity="0.5" stroke-linejoin="round"/>`;
  for (const fg of fingers) s += `<path d="${smooth(fg, false, 0.5)}" fill="none" stroke="${light}" stroke-width="${f(7.5 * k)}" stroke-opacity="0.45" stroke-linecap="round"/>`;
  s += `<path d="${smooth(out, true, 0.6)}" fill="url(#${gid})"/>`;
  // the grey part inked (the dark shoulder keeps the foe's soft edge)
  const g0 = Math.round(N * te * 0.2);
  s += `<path d="${smooth(A.slice(g0), false, 0.5)}" fill="none" stroke="#141012" stroke-width="2.4"/><path d="${smooth(B.slice(g0), false, 0.5)}" fill="none" stroke="#141012" stroke-width="2.4"/>`;
  // the under side in shadow, the upper side lit (which chain is upper: the one with the smaller y at the forearm)
  const ie = Math.round(N * te), fa = Math.round(N * (te + 1) / 2), upper = A[fa][1] < B[fa][1] ? A : B, under = upper === A ? B : A;
  const inset = (chain, t) => chain.map((p, i) => lerp(p, cs[i], t));
  s += `<path d="${smooth(inset(under, 0.35).slice(g0, N), false, 0.5)}" fill="none" stroke="#2e2a28" stroke-width="${f(5 * k)}" stroke-linecap="round" opacity="0.6"/>`;
  s += `<path d="${smooth(inset(upper, 0.3).slice(g0 + 2, N - 1), false, 0.5)}" fill="none" stroke="#d8d2c4" stroke-width="${f(2.6 * k)}" stroke-linecap="round" opacity="0.75"/>`;
  s += `<path d="${smooth(inset(upper, 0.12).slice(1, ie + 3), false, 0.5)}" fill="none" stroke="${light}" stroke-width="${f(3 * k)}" stroke-linecap="round" opacity="0.55"/>`;
  s += `<path d="${smooth(inset(under, 0.25).slice(1, ie + 2), false, 0.5)}" fill="none" stroke="#0a080a" stroke-width="${f(7 * k)}" stroke-linecap="round" opacity="0.45"/>`;
  // tendons down the forearm and creases across it (loose, wasted skin)
  for (const tt of [-0.25, 0.3]) s += `<path d="${smooth(cs.slice(ie + 2, N - 1).map((p, i) => { const j = ie + 2 + i; return lerp(p, tt < 0 ? under[j] : upper[j], Math.abs(tt)); }), false, 0.5)}" fill="none" stroke="#4a4640" stroke-width="1.3" opacity="0.8"/>`;
  for (let c = 0; c < 6; c++) { const j = ie + 2 + Math.round(c * (N - ie - 4) / 5), a = lerp(A[j], cs[j], 0.15), b = lerp(B[j], cs[j], 0.15), m = lerp(lerp(a, b, 0.5), cs[Math.min(N, j + 1)], 0.6);
    s += `<path d="M${f(a[0])},${f(a[1])}Q${f(m[0])},${f(m[1])} ${f(b[0])},${f(b[1])}" fill="none" stroke="#3a3632" stroke-width="1.2" opacity="0.7"/>`; }
  // the elbow's knob caught by the light
  s += `<ellipse cx="${f(el[0])}" cy="${f(el[1] - 4 * k)}" rx="${f(7 * k)}" ry="${f(4 * k)}" fill="#cfc8b8" opacity="0.55"/>`;
  // the hand: palm, then the fingers (inked, grey, a knuckle line on each)
  s += `<path d="${D(palmP, true)}" fill="#8e887c" stroke="#141012" stroke-width="2.2" stroke-linejoin="round"/>`;
  for (const fg of fingers) s += `<path d="${smooth(fg, false, 0.5)}" fill="none" stroke="#141012" stroke-width="${f(6.4 * k)}" stroke-linecap="round"/><path d="${smooth(fg, false, 0.5)}" fill="none" stroke="#9a9488" stroke-width="${f(3.6 * k)}" stroke-linecap="round"/>`;
  C.raw(s);
  // the veins: the might draining down the arm and out at the fingertips, glowing
  if (veins) { const r = C.r, vs = [];
    for (let v = 0; v < nv; v++) { const pts = []; for (let i = Math.round(N * te * 0.8); i <= N; i += 2) { const p = cs[i], q = v === 0 ? A[i] : v === 1 ? B[i] : cs[i]; pts.push(lerp(p, q, (v === 2 ? 0 : 0.45) + (r() - 0.5) * 0.25)); } pts.push(palm1); vs.push(pts); }
    let g = ''; for (const pts of vs) g += `<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="${glowCol}" stroke-width="${f(5 * k)}" stroke-linecap="round" opacity="0.3"/>`;
    for (const pts of vs) g += `<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="#ffe6a8" stroke-width="${f(1.5 * k)}" stroke-linecap="round"/>`;
    C.raw(`<g style="mix-blend-mode:screen">${g}</g>`); }
  const tips = fingers.map(fg => fg[2]); return { tips, tip: [tips.reduce((a, p) => a + p[0], 0) / 4, tips.reduce((a, p) => a + p[1], 0) / 4], palm: palm1, cs, A, B }; }
Object.assign(module.exports, { witheredArm });
// a glowing current (might, life, light) pouring along pts: a twisting rope of liquid light, w0 wide at its source and
// w1 at its end, its edges wavering; a soft glow round it, an inked edge, a gold body, two bright strands winding
// round each other inside it (the twist) and a white-hot core. Returns the centre line.
function current(C, pts, w0 = 14, w1 = 30, { body = '#e0902a', deep = '#a8521a', strand = '#ffe9a8', core = '#fffbe8', edge = '#3a1404', turns = 2.2, glow = '#ffc060', wav = 0.12, spec = false, halo = 1 } = {}) {
  const M = 40, cv = []; for (let i = 0; i <= M; i++) { const t = i / M, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)); cv.push(lerp(pts[j], pts[j + 1], k - j)); }
  const cs = cv.map((p, i) => i === 0 || i === M ? p : lerp(lerp(cv[i - 1], cv[i + 1], 0.5), p, 0.5)), r = C.r, ph = r() * 6;
  const fr = cs.map((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(M, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]); return { p, n: [-d[1], d[0]] }; });
  const W = i => { const t = i / M; return (w0 + (w1 - w0) * Math.pow(t, 0.8)) / 2 * (1 + wav * Math.sin(t * 17 + ph)); };
  const side = sg => fr.map(({ p, n }, i) => [p[0] + n[0] * W(i) * sg, p[1] + n[1] * W(i) * sg]);
  const A = side(1), B = side(-1), out = A.concat(B.slice().reverse());
  const strandOf = (off, w) => fr.map(({ p, n }, i) => { const t = i / M, s = Math.sin(t * Math.PI * 2 * turns + off) * 0.62; return [p[0] + n[0] * W(i) * s, p[1] + n[1] * W(i) * s]; });
  let s = `<g style="mix-blend-mode:screen"><path d="${smooth(cs, false, 0.5)}" fill="none" stroke="${glow}" stroke-width="${f(w1 * 2.6)}" stroke-linecap="round" opacity="${f(0.16 * halo)}"/><path d="${smooth(cs, false, 0.5)}" fill="none" stroke="${glow}" stroke-width="${f(w1 * 1.6)}" stroke-linecap="round" opacity="${f(0.22 * halo)}"/></g>`;
  s += `<path d="${smooth(out, true, 0.5)}" fill="${body}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/>`;
  s += `<path d="${smooth(B, false, 0.5)}" fill="none" stroke="${deep}" stroke-width="${f(Math.max(3, w1 * 0.16))}" opacity="0.8"/>`;
  // the twist: each strand drawn over its front half only (where sin' > 0), so the two wind round each other
  for (const off of [0, Math.PI]) { const st = strandOf(off); let run = [];
    for (let i = 0; i <= M; i++) { const t = i / M, front = Math.cos(t * Math.PI * 2 * turns + off) > -0.2;
      if (front) run.push(st[i]); if ((!front || i === M) && run.length > 1) { s += `<path d="${smooth(run, false, 0.5)}" fill="none" stroke="${strand}" stroke-width="${f(Math.max(2.2, (w0 + w1) * 0.11))}" stroke-linecap="round" opacity="0.95"/>`; run = []; } else if (!front) run = []; } }
  s += `<path d="${smooth(cs.slice(1, M - 2), false, 0.5)}" fill="none" stroke="${core}" stroke-width="${f(Math.max(1.6, w0 * 0.18))}" stroke-linecap="round" opacity="0.85"/>`;
  // a liquid's sheen: a hard white streak down its lit side, broken once
  if (spec) { const sp = fr.map(({ p, n }, i) => [p[0] + n[0] * W(i) * 0.55, p[1] + n[1] * W(i) * 0.55]); s += `<path d="${smooth(sp.slice(2, Math.round(M * 0.45)), false, 0.5)}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.95"/><path d="${smooth(sp.slice(Math.round(M * 0.55), M - 3), false, 0.5)}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>`; }
  C.raw(s); return cs; }
Object.assign(module.exports, { current });
// a stream of power drawn along pts (might, life, a soul; with blend 'normal' and dark colours, sins or a curse): no liquid and no tube, a broad soft river of light, brightest
// down its middle, carrying a dense drift of glowing motes and short streaks that run with it (thick at the source,
// fanning a little, some straying off its edges). w0 / w1: its width at each end. Returns the centre line.
function motes(C, pts, w0 = 30, w1 = 40, { col = '#ffb848', hot = '#fff2c4', deep = '#d0701c', n = 170, blend = 'screen', ops = [0.32, 0.55, 0.8, 0.95] } = {}) {
  const M = 48, cv = []; for (let i = 0; i <= M; i++) { const t = i / M, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)); cv.push(lerp(pts[j], pts[j + 1], k - j)); }
  const cs = cv.map((p, i) => i === 0 || i === M ? p : lerp(lerp(cv[i - 1], cv[i + 1], 0.5), p, 0.5)), r = C.r;
  const fr = cs.map((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(M, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]); return { p, d, n: [-d[1], d[0]] }; });
  const W = t => w0 + (w1 - w0) * t, line = smooth(cs, false, 0.5);
  let s = `<g style="mix-blend-mode:${blend}"><path d="${line}" fill="none" stroke="${deep}" stroke-width="${f((w0 + w1) * 1.1)}" stroke-linecap="round" opacity="${ops[0]}"/>`
    + `<path d="${line}" fill="none" stroke="${col}" stroke-width="${f((w0 + w1) * 0.55)}" stroke-linecap="round" opacity="${ops[1]}"/>`
    + `<path d="${line}" fill="none" stroke="${col}" stroke-width="${f((w0 + w1) * 0.32)}" stroke-linecap="round" opacity="${ops[2]}"/>`
    + `<path d="${line}" fill="none" stroke="${hot}" stroke-width="${f((w0 + w1) * 0.13)}" stroke-linecap="round" opacity="${ops[3]}"/></g>`;
  for (let i = 0; i < n; i++) { const t = r(), j = Math.round(t * M), { p, d, n: nn } = fr[j], g = (r() + r() + r() - 1.5) / 1.5, stray = r() < 0.08 ? 1.5 + r() : 1, off = g * W(t) * 0.55 * stray, q = [p[0] + nn[0] * off, p[1] + nn[1] * off], big = r() < 0.15, rr = big ? 2.4 + r() * 1.8 : 0.9 + r() * 1.3;
    if (r() < 0.35) { const L = 6 + r() * 12; s += `<path d="M${f(q[0])},${f(q[1])}l${f(-d[0] * L)},${f(-d[1] * L)}" stroke="${hot}" stroke-width="${f(rr * 0.9)}" stroke-linecap="round" opacity="${f(0.6 + r() * 0.4)}"/>`; }
    else s += (big ? `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr * 2.4)}" fill="${col}" opacity="0.35"/>` : '') + `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${big ? hot : (r() < 0.5 ? hot : col)}" opacity="${f(0.7 + r() * 0.3)}"/>`; }
  C.raw(s); return cs; }
Object.assign(module.exports, { motes });
// a drifting cloud of something dark and foul along pts (sins, a curse, a sickness): lumpy overlapping puffs, w0 wide
// at the start and w1 at the end, each puff inked, its body dark, a pale cold rim of the light on its upper side and a
// darker underside, gaps opening between them as it thins; a few torn wisps break off its edges. Painted, not blurred.
function darkCloud(C, pts, w0 = 60, w1 = 16, { body = '#2a2230', under = '#0e0a12', rim = '#9a8aaa', edge = '#060408', n = 26 } = {}) {
  const M = 60, cv = []; for (let i = 0; i <= M; i++) { const t = i / M, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)); cv.push(lerp(pts[j], pts[j + 1], k - j)); }
  const r = C.r, puffs = [];
  for (let i = 0; i < n; i++) { const t = i < 3 ? i / (n - 1) : Math.pow(r(), 0.85), j = Math.round(t * M), p = cv[j], a = cv[Math.max(0, j - 1)], b = cv[Math.min(M, j + 1)], d = norm([b[0] - a[0], b[1] - a[1]]), nn = [-d[1], d[0]], w = w0 + (w1 - w0) * t, off = (r() - 0.5) * w * 0.9;
    puffs.push({ c: [p[0] + nn[0] * off, p[1] + nn[1] * off], R: w * (0.26 + r() * 0.3), t }); }
  puffs.sort((p, q) => q.c[1] - p.c[1]);
  const lobe = ({ c, R }, k = 1, dy = 0) => { const q = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, m = R * k * (0.86 + 0.28 * Math.abs(Math.sin(i * 1.7 + c[0])));
    q.push([c[0] + Math.cos(a) * m, c[1] + dy + Math.sin(a) * m * 0.86]); } return smooth(q, true, 0.8); };
  let s = '';
  for (const p of puffs) { const R = p.R * 0.86; s += `<path d="${lobe(p, 1.06)}" fill="${edge}" opacity="0.5"/><path d="${lobe(p)}" fill="${under}"/><path d="${lobe(p, 0.86, -p.R * 0.12)}" fill="${body}"/>`; s += `<path d="M${f(p.c[0] - R * 0.8)},${f(p.c[1] - R * 0.35)}Q${f(p.c[0] - R * 0.2)},${f(p.c[1] - R * 1.05)} ${f(p.c[0] + R * 0.6)},${f(p.c[1] - R * 0.55)}" fill="none" stroke="${rim}" stroke-width="${f(Math.max(1.4, R * 0.12))}" stroke-linecap="round" opacity="${f(0.75 * (1 - p.t * 0.4))}"/>`; }
  // torn wisps off its edges
  for (let i = 0; i < 6; i++) { const p = puffs[2 + Math.floor(r() * (n - 6))], a = r() * Math.PI * 2, L = p.R * (1.2 + r()), q0 = [p.c[0] + Math.cos(a) * p.R, p.c[1] + Math.sin(a) * p.R * 0.8], q1 = [q0[0] + Math.cos(a) * L, q0[1] + Math.sin(a) * L * 0.6 - L * 0.3];
    s += `<path d="M${f(q0[0])},${f(q0[1])}Q${f((q0[0] + q1[0]) / 2 + 6)},${f((q0[1] + q1[1]) / 2 - 6)} ${f(q1[0])},${f(q1[1])}" fill="none" stroke="${body}" stroke-width="${f(p.R * 0.3)}" stroke-linecap="round" opacity="0.8"/>`; }
  if (!C._hxsoft) { C._hxsoft = 1; C.def(`<filter id="hxsoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>`); }
  C.raw(`<g filter="url(#hxsoft)" opacity="0.94">${s}</g>`); return cv; }
Object.assign(module.exports, { darkCloud });

// ==== batch 7 helpers
// a long silver spoon standing on its foot (a finial knob) at foot, its bowl's far end at top: a forged handle (inked,
// a shaded side, a lit side and a hard specular line; a twisted stretch below the neck), the bowl a dished silver egg
// whose narrow end runs into the neck, turned to us by sq (1 = face on), its thick rolled rim lit on the upper side,
// and set in it a violet glass (dark at its far edge, glowing toward the middle, two streaks of light). Returns
// { u, n, at(t) (centre of the handle, t 0 foot .. 1 neck), glass (outline, card points), gc (glass centre), gid
// (clip id of the glass), bowl (outline), neck }.
function spoon(C, foot, top, { w = 18, bw = 0.25, bl = 0.31, sq = 0.78, glass = '#7a4ab0' } = {}) {
  const r = C.r, L = Math.hypot(top[0] - foot[0], top[1] - foot[1]), u = [(top[0] - foot[0]) / L, (top[1] - foot[1]) / L], n = [-u[1], u[0]];
  const P = (a, s) => [foot[0] + u[0] * a + n[0] * s, foot[1] + u[1] * a + n[1] * s], la = L * (1 - bl), BW = L * bw * sq / 2, BL = L * bl;
  const at = t => P(14 + (la - 14) * t, 0);
  // the handle's half-width along it: a knob at the foot, a waist, a flat paddle, slimming, then flaring into the neck
  const hw = a => { const t = a / la; return w / 2 * (t < 0.06 ? 0.9 : t < 0.1 ? 0.62 : t < 0.32 ? 0.62 + 0.5 * Math.sin((t - 0.1) / 0.22 * Math.PI) : t < 0.86 ? 0.6 : 0.6 + 1.6 * Math.pow((t - 0.86) / 0.14, 2)); };
  const N = 60, A = Array.from({ length: N + 1 }, (_, i) => 20 + (la + 8 - 20) * i / N), left = A.map(a => P(a, hw(a))), right = A.map(a => P(a, -hw(a)));
  const lightS = n[0] < 0 ? 1 : -1;   // which side of the handle faces the light (upper left)
  const gid = 'sp' + C.id_(), hgid = gid + 'h';
  const g0 = P(la / 2, -lightS * w), g1 = P(la / 2, lightS * w);
  C.def(`<linearGradient id="${hgid}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="#2c3038"/><stop offset="0.38" stop-color="#7c828c"/><stop offset="0.62" stop-color="#c8ced6"/><stop offset="0.78" stop-color="#f4f6f8"/><stop offset="1" stop-color="#9aa0a8"/></linearGradient>`);
  let s = `<path d="${D(left.concat(right.slice().reverse()), true)}" fill="url(#${hgid})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
  // specular line down the lit side, broken
  const sp = A.filter((a, i) => i % 1 === 0 && a > la * 0.12 && a < la * 0.84).map(a => P(a, lightS * hw(a) * 0.45));
  s += `<path d="${D(sp)}" fill="none" stroke="#ffffff" stroke-width="${f(Math.max(1.6, w * 0.12))}" stroke-dasharray="${f(L * 0.12)} ${f(L * 0.03)}" opacity="0.85"/>`;
  // the twisted stretch under the neck: slanted grooves
  for (let a = la * 0.58; a < la * 0.82; a += w * 0.8) { const q0 = P(a, hw(a)), q1 = P(a + w * 0.7, -hw(a)); s += `<path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="#2a2e36" stroke-width="2" opacity="0.75"/><path d="M${f(q0[0] + u[0] * 2.5)},${f(q0[1] + u[1] * 2.5)}L${f(q1[0] + u[0] * 2.5)},${f(q1[1] + u[1] * 2.5)}" stroke="#eef2f6" stroke-width="1.3" opacity="0.6"/>`; }
  // collars at the ends of the paddle
  for (const a of [la * 0.1, la * 0.32, la * 0.58]) { const q0 = P(a, hw(a) + 2), q1 = P(a, -hw(a) - 2); s += `<path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="#b8bec6" stroke-width="2.4" stroke-linecap="round"/>`; }
  // the finial knob on the floor
  const kc = P(13, 0); s += `<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(w * 0.78)}" fill="#7c828c" stroke="${INK}" stroke-width="3"/><circle cx="${f(kc[0] - w * 0.2)}" cy="${f(kc[1] - w * 0.25)}" r="${f(w * 0.3)}" fill="#f4f6f8" opacity="0.85"/>`;
  // the bowl: an egg, narrow end at the neck
  const egg = (k, dz = 0) => Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2, x = Math.cos(t), y = Math.sin(t), along = la + BL / 2 * (1 - k) * 0 + BL * (0.5 + 0.5 * (-y)) * k + BL * (1 - k) / 2, wid = BW * k * x * (0.62 + 0.38 * (0.5 - 0.5 * y)); return P(along + dz, wid); });
  const bowl = egg(1), back = bowl.map(q => [q[0] + lightS * -n[0] * BW * 0.12, q[1] + lightS * -n[1] * BW * 0.12]), face = egg(0.84), gl = egg(0.7);
  const bgid = gid + 'b', ggid = gid + 'g', cid = gid + 'c', bcen = P(la + BL * 0.55, 0), gc = P(la + BL * 0.56, 0);
  C.def(`<radialGradient id="${bgid}" gradientUnits="userSpaceOnUse" cx="${f(bcen[0] - BW * 0.4)}" cy="${f(bcen[1] - BL * 0.3)}" r="${f(BL * 0.8)}"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#cdd3da"/><stop offset="0.75" stop-color="#7a808a"/><stop offset="1" stop-color="#3a3e46"/></radialGradient>`
    + `<radialGradient id="${ggid}" gradientUnits="userSpaceOnUse" cx="${f(gc[0])}" cy="${f(gc[1] + BL * 0.06)}" r="${f(BL * 0.42)}"><stop offset="0" stop-color="#f4e0ff"/><stop offset="0.25" stop-color="#c8a0ff"/><stop offset="0.6" stop-color="${glass}"/><stop offset="1" stop-color="#1c0e2c"/></radialGradient>`
    + `<clipPath id="${cid}"><path d="${smooth(gl, true, 0.8)}"/></clipPath>`);
  s += `<path d="${smooth(back, true, 0.8)}" fill="#22252b" stroke="${INK}" stroke-width="3.4"/><path d="${smooth(bowl, true, 0.8)}" fill="url(#${bgid})" stroke="${INK}" stroke-width="3.4"/>`
    + `<path d="${smooth(face, true, 0.8)}" fill="#5a606a" stroke="#2a2e36" stroke-width="2"/><path d="${smooth(face.map(q => [q[0] + 2, q[1] + 3]), true, 0.8)}" fill="none" stroke="#e8ecf0" stroke-width="2" opacity="0.5"/>`
    + `<path d="${smooth(gl, true, 0.8)}" fill="url(#${ggid})" stroke="#140a1c" stroke-width="2.6"/>`;
  // two streaks of light across the glass, and its catch-light
  const st = (o, ww, op) => { const q0 = P(la + BL * (0.2 + o), BW), q1 = P(la + BL * (0.62 + o), -BW); return `<path d="M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}" stroke="#ffffff" stroke-width="${f(ww)}" opacity="${op}"/>`; };
  s += `<g clip-path="url(#${cid})">${st(0.12, BW * 0.22, 0.28)}${st(0.24, BW * 0.07, 0.4)}</g>`;
  C.raw(s);
  return { u, n, at, glass: gl, gc, gid: cid, bowl, neck: P(la, 0), top: P(la + BL, 0), BW, BL }; }
Object.assign(module.exports, { spoon });
// a smooth path through pts (Catmull-Rom), sampled as n points per span: for helpers (motes, darkCloud, pour) that
// join their points with straight lines, so a stream bends instead of kinking at each control point
function curve(pts, n = 16) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  out.push(pts[pts.length - 1]); return out; }
Object.assign(module.exports, { curve });
