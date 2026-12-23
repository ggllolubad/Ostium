'use strict';
// Exhaust set, Vessel batch helpers (ey). Only what the shared parts lack:
//  - the Vessel rig with its hands closed or turned. The rig (worlds/hero_vessel.js) draws both hands open, palms out
//    (the orans); a card where she holds a chain, a handle or a log needs the fingers closed round it. Nothing here
//    draws a hand: the figure is built by the rig's own builder with the rig's own hand function (kit_vessel.hand6)
//    given other curl, view and squash values, through a private copy of the rig module, so rig.js, card_kit.js and
//    the rig files are untouched. Same interface as rig.rigFig, plus the hand's own frame for grips.
//  - lit bands on her real forearm, fire and embers in the set's orange, a few props drawn with volume.
const path = require('path');
const K = require('./r2kit'), P = require('./r2parts'), S = require('./surf'), CK = require('../card_kit'), Kit = require('./kit');
const E = require('../../engine'), V = require('../../worlds/kit_vessel'), FX = require('../element_fx');
const { hy, f, poly, smooth, INK } = K;
const { add, sub, rot } = E;
const D = S.D, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const blank = () => new Kit.Card('x', { back: false });

// soft blurs with room round them: the kit's #soft / #soft2 use the default filter region (the shape's box plus 10%),
// which cuts the blur of a small shape off square; these keep the whole fall-off
function defs(C) { if (C._eyDefs) return; C._eyDefs = 1; C.def('<filter id="eyb2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="eyb6" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="6"/></filter><filter id="eyb14" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="14"/></filter>'); }
// ---- the rig, with the hands' own options overridden per side (n = near, screen left; f = far, screen right)
let CUR = {}, GOT = {};
const MOD = (() => { const p = require.resolve('../../worlds/hero_vessel'), saved = require.cache[p], orig = V.hand6; delete require.cache[p];
  V.hand6 = (fg, W, ang, L, o = {}) => { const side = o.flip ? 'n' : 'f', ov = CUR[side] || {}, o2 = Object.assign({}, o, ov); delete o2.da; delete o2.L;
    const r = orig(fg, W, ang + (ov.da || 0), ov.L || L, o2); GOT[side] = r; return r; };
  let M; try { M = require(p); } finally { V.hand6 = orig; delete require.cache[p]; if (saved) require.cache[p] = saved; }
  return M; })();
const BUILT = {};
function build(hands) { const key = JSON.stringify(hands || {}); if (BUILT[key]) return BUILT[key]; return (BUILT[key] = build0(hands)); }
function build0(hands) { CUR = hands || {}; GOT = {}; const h = MOD.heroes.find(q => q.key === 'vessel'), polys = {};
  const proto = E.Fig.prototype, orig = proto.part;
  proto.part = function (pts, o) { if (Array.isArray(pts) && pts.length > 2) { const b = this.marks[this.marks.length - 1].bone; (polys[b] = polys[b] || []).push(pts.map(q => [q[0], q[1]])); } return orig.call(this, pts, o); };
  let fg; try { fg = h.build(); } finally { proto.part = orig; CUR = {}; }
  return { fg, polys, got: GOT }; }
// rigFig for the Vessel: hands = { n: { view, sq, curls, cdir, spread, thumb, da, L }, f: {...} } (kit_vessel.hand6 options)
function vessel(C, pose = {}, { at = [560, 306], anchor = 'pelvis', scale = 1, rot: rt = 0, hide = [], only, filter, hands, measure } = {}) {
  const B = build(hands), fg = B.fg, J = fg.joints;
  const chain = b => { const c = []; while (b && J[b]) { c.push(b); b = J[b].parent; } return c.reverse(); };
  let body = '';
  if (!measure) for (const run of fg.runs()) { if (hide.includes(run.bone)) continue; if (only && !only.includes(run.bone)) continue;
    const ops = run.bone === 'root' || !J[run.bone] ? [] : chain(run.bone).filter(b => pose[b]).map(b => `rotate(${pose[b]} ${J[b].pivot[0]} ${J[b].pivot[1]})`);
    body += ops.length ? `<g transform="${ops.join(' ')}">${run.body}</g>` : run.body; }
  const rotP = (p, a, c) => add(c, rot(sub(p, c), E.deg(a)));
  const hat = (bone, p) => { let q = p.slice(); for (const b of chain(bone).reverse()) if (pose[b]) q = rotP(q, pose[b], J[b].pivot); return q; };
  const joint = name => hat(J[name].parent || name, J[name].pivot);
  const A = joint(anchor);
  if (!measure) C.def(fg.sharedDefs() + fg.defs.join('\n'));
  if (!measure) C.raw(`<g transform="translate(${at[0]},${at[1]}) rotate(${rt}) scale(${scale.toFixed(4)}) translate(${-A[0]},${-A[1]})"${filter ? ` filter="${filter}"` : ''}>${body}</g>`);
  const r = rt * Math.PI / 180;
  const map = p => { const x = (p[0] - A[0]) * scale, y = (p[1] - A[1]) * scale; return [at[0] + x * Math.cos(r) - y * Math.sin(r), at[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const pts = bone => (B.polys[bone] || []).flat().map(q => map(hat(bone, q)));
  const bbox = bone => { const P2 = pts(bone); return [Math.min(...P2.map(q => q[0])), Math.min(...P2.map(q => q[1])), Math.max(...P2.map(q => q[0])), Math.max(...P2.map(q => q[1]))]; };
  // the hand's own frame: Hd(side, [u, v]) = a point of the hand on the card; u runs wrist (0) to fingertips (about 1),
  // v across the hand (-0.2 thumb side .. 0.2 little-finger side)
  const Hd = (side, uv) => map(hat('hand_' + side, B.got[side].F([uv])[0]));
  const tips = side => B.got[side].tips.map(q => map(hat('hand_' + side, q)));
  const thumbTip = side => map(hat('hand_' + side, B.got[side].thumbTip));
  return { map, J: n => map(joint(n)), P: (bone, p) => map(hat(bone, p)), pts, bbox, Hd, tips, thumbTip, bones: () => Object.keys(J), key: 'vessel', h: { J, joint, at: hat } };
}
const probe = (pose, o) => vessel(null, pose, Object.assign({}, o, { measure: true }));
// draw her lit (the scene light), returns the measured figure
function draw(C, pose, o, extra = {}) { let R; K.lit(C, () => { R = vessel(C, pose, Object.assign({ filter: 'url(#fig)' }, o, extra)); }, o.lit || {}); return R; }
// arm solver: the two arm angles that bring a point of the hand (uv in the hand's frame) nearest a target
function reach(base, o, side, target, { uv = [0.3, 0], sh = [-170, 60], el = [-150, 150], step = 5, hand, cost } = {}) { let best = null;
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) { const pose = Object.assign({}, base, { ['upperarm_' + side]: a, ['forearm_' + side]: b }); if (hand != null) pose['hand_' + side] = hand;
    const R = probe(pose, o), c = R.Hd(side, uv), d = Math.hypot(c[0] - target[0], c[1] - target[1]) + (cost ? cost(R, pose) : 0);
    if (!best || d < best.d) best = { d, pose, c, R }; }
  return best; }


// ---- the six courses' light (for lit bands and inked smoke), from the game's element colours
const GLOW = { fire: '#ff8a3a', frost: '#cfeeff', lightning: '#ffe890', water: '#5aa2f0', toxin: '#b4e44e', void: '#a070e0' };
// where her forearm's own ink bands lie, as fractions of elbow -> wrist (measured from the rig's drawing: olive from
// the cuff, indigo, then ochre at the wrist)
const BAND_T = { toxin: [0.33, 0.5], water: [0.52, 0.75], lightning: [0.77, 0.93] };
// a held course shown as a lit band: one of the forearm's own ink bands (between its real edges, bowed like a ring
// round the arm) burning in its course's colour. side 'n' | 'f'; returns the band's centre on the card
function band(C, R, side, course, { t, op = 0.9, glow = 1 } = {}) { const [t0, t1] = t || BAND_T[course], Ej = R.J('forearm_' + side), W = R.J('hand_' + side), L = Math.hypot(W[0] - Ej[0], W[1] - Ej[1]), u = [(W[0] - Ej[0]) / L, (W[1] - Ej[1]) / L], n = [-u[1], u[0]];
  const pts = R.pts('forearm_' + side), col = GLOW[course];
  // the limb's real half-widths at a station: the furthest drawn point either side of the axis near that station
  const half = tt => { let a = 0, b = 0; for (const q of pts) { const du = (q[0] - Ej[0]) * u[0] + (q[1] - Ej[1]) * u[1], dn = (q[0] - Ej[0]) * n[0] + (q[1] - Ej[1]) * n[1]; if (Math.abs(du - tt * L) < L * 0.14) { a = Math.min(a, dn); b = Math.max(b, dn); } } return [a, b]; };
  const ring = (tt, k = 0) => { const [a, b] = half(tt), o = []; for (let i = 0; i <= 8; i++) { const v = a + (b - a) * i / 8, x = (v - (a + b) / 2) / ((b - a) / 2 || 1), bow = (b - a) * 0.16 * (1 - x * x); o.push([Ej[0] + u[0] * (tt * L + bow + k) + n[0] * v, Ej[1] + u[1] * (tt * L + bow + k) + n[1] * v]); } return o; };
  const A = ring(t0), B = ring(t1), c = lerp(A[4], B[4], 0.5), w = Math.hypot(A[0][0] - A[8][0], A[0][1] - A[8][1]);
  if (glow) C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(w * 1.15 * glow)}" fill="${col}" opacity="0.5" filter="url(#eyb14)"/>`);
  C.raw(`<path d="${D(A.concat(B.slice().reverse()), true)}" fill="${col}" opacity="${op}" style="mix-blend-mode:screen"/><path d="${D(A.concat(B.slice().reverse()), true)}" fill="${col}" opacity="0.5"/>`);
  C.raw(`<path d="${D(lerp4(A, B, 0.5))}" fill="none" stroke="#ffffff" stroke-width="${f(Math.max(1.6, L * (t1 - t0) * 0.28))}" stroke-linecap="round" opacity="0.38" filter="url(#eyb6)"/><path d="${D(A)}M${D(B).slice(1)}" fill="none" stroke="#fff6d0" stroke-width="1.5" opacity="0.9"/>`);
  return { c, w, u, n }; }
const lerp4 = (A, B, t) => A.map((p, i) => lerp(p, B[i], t)).slice(1, -1);

// ---- fire in the set's orange: the game's own flame (fx_real.fire through element_fx.impact) standing on base
function flame(C, base, R = 40, { dir = [0.1, -1] } = {}) { C.raw(`<g class="ef">${FX.impact(C.r, 'fire', [base[0], base[1] - R * 0.9], R, { dir })}</g>`); }
// a body of flame W wide and H tall standing on base (the game's fx_real.fire, its own orange), without its smoke
function fire(C, base, W, H, o = {}) { C.raw(`<g class="ef">${require('./hy').keepFire(C, require('../fx_real').fire(C.r, base, W, H, Object.assign({ smoke: 0, n: 4, drift: 0.1 }, o)))}</g>`); }
// a spark thrown off something burning: a small tapering orange fleck, its hot head at p, its tail trailing back
// along -v (never a line with a dot on its end: that reads as a pin)
function spark(C, p, v, w = 2.4) { const L = Math.hypot(v[0], v[1]) || 1, u = [v[0] / L, v[1] / L], n = [-u[1], u[0]], t = [p[0] - v[0], p[1] - v[1]];
  C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(w * 2.2)}" fill="${S.EMBER_HOT}" opacity="0.35" filter="url(#eyb6)"/><path d="M${f(p[0] + n[0] * w)},${f(p[1] + n[1] * w)}Q${f(p[0] + u[0] * w * 1.6)},${f(p[1] + u[1] * w * 1.6)} ${f(p[0] - n[0] * w)},${f(p[1] - n[1] * w)}L${f(t[0])},${f(t[1])}Z" fill="${S.EMBER}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(w * 0.6)}" fill="${S.EMBER_HOT}"/>`); }
// the direction (degrees) a hand points on the card: wrist to knuckles
const handDir = (R, side) => { const a = R.Hd(side, [0, 0]), b = R.Hd(side, [0.5, 0]); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };
// reach with the hand turned to point along `ang` degrees on the card (solved, since turning the wrist moves the palm)
// the wrist's bend on the card (degrees): how far the hand turns off the forearm's line
const wristBend = (R, side) => { const e = R.J('forearm_' + side), w = R.J('hand_' + side), fa = Math.atan2(w[1] - e[1], w[0] - e[0]) * 180 / Math.PI; return Math.abs(((handDir(R, side) - fa) % 360 + 540) % 360 - 180); };
// reachAim, but among arm poses that reach, prefer one whose wrist is not bent past maxBend (the hand never doubles
// back along the forearm): scans the shoulder, solves the elbow and the wrist for each, and scores miss + excess bend
function reachNat(base, o, side, target, ang, opt = {}) { const [s0, s1] = opt.sh || [-170, 60], maxBend = opt.maxBend ?? 70; let best = null;
  for (let a = s0; a <= s1; a += 5) { const b = reachAim(base, o, side, target, ang, Object.assign({}, opt, { sh: [a, a] })), bend = wristBend(b.R, side), sc = b.d * 3 + Math.max(0, bend - maxBend); if (!best || sc < best.sc) best = Object.assign(b, { sc, bend }); }
  return best; }
function reachAim(base, o, side, target, ang, opt = {}) { let hand = opt.hand || 0, best;
  for (let k = 0; k < 3; k++) { best = reach(base, o, side, target, Object.assign({}, opt, { hand })); const d = ((ang - handDir(best.R, side)) % 360 + 540) % 360 - 180; hand += d; if (Math.abs(d) < 1) break; }
  best = reach(base, o, side, target, Object.assign({}, opt, { hand })); return best; }

// ---- a coarse clay bowl heaped with live coals, drawn in its own frame (mouth centre at the origin, mouth 200 wide)
// and set on the card with its point `hold` (bowl frame) on card point `at`, tipped by ang degrees (clockwise) at
// scale s. Returns card points: lip (the low point of the rim, where the coals leave it), mouth, foot, and to().
function emberBowl(C, at, ang, s, { hold = [0, 92], coals = 9, CLAY = '#8f7458' } = {}) { const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const o = [at[0] - (hold[0] * ca - hold[1] * sa) * s, at[1] - (hold[0] * sa + hold[1] * ca) * s], to = q => [o[0] + (q[0] * ca - q[1] * sa) * s, o[1] + (q[0] * sa + q[1] * ca) * s];
  P.at(C, o, ang, s, C2 => { const r = C2.r;
    const sil = 'M-100,0C-98,-34 98,-34 100,0C100,50 68,82 40,86L46,100L-46,100L-40,86C-68,82 -100,50 -100,0Z';
    C2.cel(sil, CLAY, { w: 5, shadow: 'M-100,30C-70,70 60,76 100,20C100,50 68,82 40,86L46,100L-46,100L-40,86C-68,82 -100,50 -100,30Z', sh: 'rgba(20,10,4,0.5)', light: 'M-98,6C-60,34 20,36 60,26C20,46 -70,44 -98,14Z', hatch: 0.3, tone: 0.2 });
    // throwing rings round the belly, the foot's ring
    for (const [y, k] of [[44, 0.8], [62, 0.6]]) C2.raw(`<path d="M${f(-92 * k - 8)},${y - 8}Q0,${y + 22} ${f(92 * k + 8)},${y - 8}" fill="none" stroke="#2a1a10" stroke-width="1.6" opacity="0.5"/>`);
    C2.raw('<path d="M-40,86Q0,94 40,86" fill="none" stroke="#140a06" stroke-width="2.4" opacity="0.8"/>');
    // the mouth: the far wall's inside in shadow, lit from below by the coals; then the coal bed, heaped
    C2.raw(`<ellipse cx="0" cy="0" rx="93" ry="25" fill="#1e1410" stroke="#140a06" stroke-width="3"/><ellipse cx="4" cy="4" rx="84" ry="19" fill="${S.EMBER}" opacity="0.55" filter="url(#eyb6)"/>`);
    C2.raw(`<path d="M-88,2C-60,-18 -20,-30 20,-30C52,-30 80,-16 90,2C60,18 -60,18 -88,2Z" fill="#2a1c14" stroke="#140a06" stroke-width="2"/>`);
    const spots = [[-58, -4], [-30, -14], [0, -20], [30, -16], [56, -8], [-40, 4], [-8, -4], [22, 0], [50, 6], [74, 2], [-70, 4], [8, 10]].slice(0, Math.max(coals, 6));
    spots.forEach(([x, y], i) => S.ember(C2, [x + (r() - 0.5) * 6, y + (r() - 0.5) * 4], 10 + r() * 6 - (i > 8 ? 3 : 0), { glow: i % 3 === 0 }));
    // the near lip over the coals: the rim's thickness, lit
    C2.raw(`<path d="M-100,0C-96,36 96,36 100,0C92,24 -92,24 -100,0Z" fill="${CLAY}" stroke="#140a06" stroke-width="2.6" stroke-linejoin="round"/><path d="M-90,10C-50,28 40,30 84,14" fill="none" stroke="#e8c89a" stroke-width="2" opacity="0.6" stroke-linecap="round"/>`);
  });
  return { to, lip: to([98, 6]), mouth: to([0, 0]), foot: to([0, 100]), o, a }; }

// ---- a tied bundle of kindling from a to b (card points): sticks of uneven thickness and length, each round (inked,
// a shaded underside, a lit top, bark flecks, a pale cut end), bound by two cords. burn = how many of its longest
// sticks have caught at the b end. Returns { tips: the burning tips on the card, to(), W }
function faggot(C, a, b, { n = 13, W = 86, burn = 0, seed = 5 } = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ca = Math.cos(ang), sa = Math.sin(ang);
  const to = q => [a[0] + q[0] * ca - q[1] * sa, a[1] + q[0] * sa + q[1] * ca], r = Kit.rng ? Kit.rng(seed * 7919) : C.r, tips = [];
  const cols = ['#7a5a3c', '#8c6c4a', '#6a5038', '#9a7c58', '#5e4a36', '#a39078', '#806244'];
  const st = []; for (let i = 0; i < n; i++) { const v = (i / (n - 1) - 0.5), y = v * (W - 14) + (r() - 0.5) * 6; st.push({ y, x0: -16 + r() * 70, x1: L - 96 + r() * 100, t: 6.5 + r() * 10, bend: (r() - 0.5) * 26, col: cols[Math.floor(r() * cols.length)], z: Math.abs(v) + r() * 0.3 }); }
  // the longest sticks near the middle are the ones that have caught
  const want = burn === 1 ? [0] : Array.from({ length: burn }, (_, i) => (i / (burn - 1) - 0.5) * 0.56 * W), mid = want.map(y0 => st.filter(q => !q.burn).sort((p, q) => Math.abs(p.y - y0) - Math.abs(q.y - y0))[0]).map(q => (q.burn = true, q)); mid.forEach((q, i) => { q.x1 = L + 6 + i * 62; q.z = -1 + i * 0.1; q.t = Math.max(q.t, 12); q.bend *= 0.4; });
  st.sort((p, q) => q.z - p.z);   // outer sticks first, the middle ones on top: a round bundle
  P.at(C, a, ang * 180 / Math.PI, 1, C2 => { for (const q of st) { const m = (q.x0 + q.x1) / 2, h = q.t / 2, top = [], bot = [];
      const kink = 0.25 + r() * 0.5, kb = (r() - 0.5) * 7; q.yy = u => q.y + q.bend * Math.sin(Math.PI * u) + kb * Math.max(0, 1 - Math.abs(u - kink) * 5);
      for (let k = 0; k <= 12; k++) { const u = k / 12, x = q.x0 + (q.x1 - q.x0) * u, yy = q.yy(u), hh = h * (1 - 0.22 * u); top.push([x, yy - hh]); bot.push([x, yy + hh]); }
      const d = D(top.concat(bot.slice().reverse()), true);
      C2.raw(`<path d="${d}" fill="${q.col}" stroke="#140a06" stroke-width="2.6" stroke-linejoin="round"/><path d="${D(bot.map(p2 => [p2[0], p2[1] - h * 0.5]))}" fill="none" stroke="#1e1208" stroke-width="${f(h * 0.7)}" opacity="0.4"/><path d="${D(top.slice(1, 12).map(p2 => [p2[0], p2[1] + h * 0.42]))}" fill="none" stroke="#f0dcb4" stroke-width="1.5" opacity="0.5" stroke-linecap="round"/>`);
      for (let k = 0; k < 4; k++) { const u = 0.1 + r() * 0.8, x = q.x0 + (q.x1 - q.x0) * u, yy = q.y + q.bend * Math.sin(Math.PI * u) + (r() - 0.5) * h; C2.raw(`<path d="M${f(x)},${f(yy)}l${f(6 + r() * 9)},${f((r() - 0.5) * 2)}" stroke="#2a1a0e" stroke-width="1.2" opacity="0.6" stroke-linecap="round"/>`); }
      // a twig stub or two
      if (r() < 0.45) { const u = 0.2 + r() * 0.6, x = q.x0 + (q.x1 - q.x0) * u, yy = q.y + q.bend * Math.sin(Math.PI * u), sg = q.y < 0 ? -1 : 1; C2.raw(`<path d="M${f(x)},${f(yy + sg * h * 0.6)}l${f(10)},${f(sg * (7 + r() * 5))}" stroke="#140a06" stroke-width="5" stroke-linecap="round"/><path d="M${f(x)},${f(yy + sg * h * 0.6)}l${f(10)},${f(sg * 8)}" stroke="${q.col}" stroke-width="2.4" stroke-linecap="round"/>`); }
      const e = [q.x1, q.yy(1)], hh = h * 0.78;
      if (q.burn) { const x0 = q.x1 - 34; C2.raw(`<path d="${D(top.filter(p2 => p2[0] >= x0 - 4).concat(bot.filter(p2 => p2[0] >= x0 - 4).reverse()), true)}" fill="${S.CHAR}" stroke="#0c0806" stroke-width="2"/><path d="M${f(x0 - 2)},${f(q.y - hh * 0.9)}l3,${f(hh * 0.7)}m1,${f(hh * 0.3)}l-2,${f(hh * 0.7)}" stroke="${S.EMBER}" stroke-width="2.4" stroke-linecap="round" fill="none"/><ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(hh * 0.5)}" ry="${f(hh)}" fill="${S.EMBER}" stroke="#140a06" stroke-width="1.6"/><ellipse cx="${f(e[0] + 0.5)}" cy="${f(e[1] - 1)}" rx="${f(hh * 0.25)}" ry="${f(hh * 0.5)}" fill="${S.EMBER_HOT}"/>`); tips.push(to(e)); }
      else C2.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(hh * 0.5)}" ry="${f(hh)}" fill="#d9bc8e" stroke="#140a06" stroke-width="2"/><ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(hh * 0.2)}" ry="${f(hh * 0.45)}" fill="none" stroke="#8a6a44" stroke-width="1"/>`); }
    // the bindings: two cords round the bundle, bowed as round a cylinder, a knot on each
    for (const u of [0.3, 0.66]) { const x = L * u, hw = W / 2 + 1; S.rope(C2, [[x - 5, -hw], [x + 4, -hw * 0.45], [x + 7, 0], [x + 4, hw * 0.45], [x - 5, hw]], 6, { res: 6 }); S.knot(C2, [x + 5, -hw * 0.3], 6.5, 70); }
  });
  return { tips, to, L, W, ang: ang * 180 / Math.PI }; }

// the glow of live coals showing through a crack in ash or char: a ragged dark fissure along pts with the fire's
// light in it
function fissure(C, pts, w = 2.6, { branch = true } = {}) { const r = C.r, j = []; for (let i = 0; i < pts.length - 1; i++) { const p2 = pts[i], q = pts[i + 1]; j.push(p2); const m = lerp(p2, q, 0.4 + r() * 0.2), L = Math.hypot(q[0] - p2[0], q[1] - p2[1]); j.push([m[0] + (r() - 0.5) * L * 0.5, m[1] + (r() - 0.5) * L * 0.3]); } j.push(pts[pts.length - 1]);
  let d = D(j); if (branch && j.length > 3) { const k = j[Math.floor(j.length / 2)], L = 10 + r() * 12, an = r() * 6.283; d += `M${f(k[0])},${f(k[1])}l${f(Math.cos(an) * L)},${f(Math.abs(Math.sin(an)) * L * 0.7)}`; }
  C.raw(j.map(q => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(w * 5.5)}" fill="${S.EMBER_HOT}" opacity="0.3" filter="url(#eyb6)"/>`).join('') + `<path d="${d}" fill="none" stroke="#140c08" stroke-width="${f(w + 2.4)}" stroke-linecap="round" stroke-linejoin="miter"/><path d="${d}" fill="none" stroke="${S.EMBER}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="miter"/><path d="${D(j.slice(1, -1))}" fill="none" stroke="${S.EMBER_HOT}" stroke-width="${f(w * 0.4)}" stroke-linejoin="miter"/>`); }
// a live coal lying half under ash (where a banked fire shows through): the coal and its glow, then the ash lapping
// over its lower half with a lit lip
function buried(C, p, r = 10, { col = S.ASH } = {}) { C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * 3.4)}" fill="${S.EMBER_HOT}" opacity="0.32" filter="url(#eyb14)"/>`); S.ember(C, p, r, { glow: true });
  const q = CK.catmull([[p[0] - r * 1.5, p[1] + r * 0.5], [p[0] - r * 0.8, p[1] + r * 0.15], [p[0] - r * 0.1, p[1] + r * 0.42], [p[0] + r * 0.7, p[1] + r * 0.1], [p[0] + r * 1.5, p[1] + r * 0.55]], 4);
  C.raw(`<path d="${D(q.concat([[p[0] + r * 1.6, p[1] + r * 1.5], [p[0] - r * 1.6, p[1] + r * 1.5]]), true)}" fill="${col}"/><path d="${D(q)}" fill="none" stroke="#1a1410" stroke-width="1.6" stroke-linecap="round"/><path d="${D(q.map(k => [k[0], k[1] + 2.6]))}" fill="none" stroke="#b4b8be" stroke-width="1.4" opacity="0.8" stroke-linecap="round"/>`); }
// a small heap of ash on something (a blade, a ledge) between card points a and b, hgt high: the set's ash, lumpy,
// lit along its top
function ashHeap(C, a, b, hgt = 14) { const r = C.r, n = 9, top = [], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let nn = [-u[1], u[0]]; if (nn[1] > 0) nn = [-nn[0], -nn[1]];
  const lm = S.lumps(r, n + 1, 2); for (let i = 0; i <= n; i++) { const t = i / n, h = hgt * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.6 + 0.6 * lm[i]); top.push([a[0] + u[0] * L * t + nn[0] * h, a[1] + u[1] * L * t + nn[1] * h]); }
  const T = CK.catmull(top, 4), body = T.concat([b, a]);
  C.raw(`<path d="${D(body, true)}" fill="${S.ASH}" stroke="#1a1410" stroke-width="2.2" stroke-linejoin="round"/><path d="${D(T.map(p2 => [p2[0] - nn[0] * hgt * 0.45, p2[1] - nn[1] * hgt * 0.45]).concat([b, a]), true)}" fill="#3e4046" opacity="0.6"/><path d="${D(T.slice(3, T.length - 3).map(p2 => [p2[0] - nn[0] * 2.6, p2[1] - nn[1] * 2.6]))}" fill="none" stroke="#b4b8be" stroke-width="1.8" stroke-linecap="round" opacity="0.9"/>`); }
// ---- a clay fire cover (a curfew): a thrown dome of coarse clay with a strap handle and a ring of vent holes, lit
// from inside and below by the fire it is put over. c = the middle of its rim's near edge (card), w wide, h tall.
// Returns { rim: its lower edge (card points, left to right), side(sgn, v): a point on its flank at height v (0 rim..1
// crown), holes }
function curfew(C, c, w = 270, h = 150, { CLAY = '#9c7c5e', glow = 1 } = {}) { const hw = w / 2, r = C.r;
  const prof = v => hw * Math.pow(1 - Math.pow(v, 2.2), 0.56);   // half-width at height v: straight-ish walls, round crown
  const L = [], Rr = []; for (let i = 0; i < 20; i++) { const v = Math.sin(Math.PI / 2 * i / 20); L.push([c[0] - prof(v), c[1] - h * v]); Rr.push([c[0] + prof(v), c[1] - h * v]); }
  const sag = h * 0.085, rim = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; rim.push([c[0] + u * hw, c[1] + sag * (1 - u * u)]); }
  const body = L.concat([[c[0] - prof(0.985), c[1] - h * 0.985], [c[0], c[1] - h], [c[0] + prof(0.985), c[1] - h * 0.985]]).concat(Rr.slice().reverse()).concat(rim.slice().reverse().slice(1, -1)), d = D(CK.catmull(body.concat([body[0]]), 3), true);
  // the strap handle: a loop of clay luted on at the crown (behind the crown's edge)
  const hy0 = c[1] - h + 6, hd = `M${f(c[0] - 34)},${f(hy0 + 6)}C${f(c[0] - 40)},${f(hy0 - 44)} ${f(c[0] + 40)},${f(hy0 - 44)} ${f(c[0] + 34)},${f(hy0 + 6)}`;
  C.raw(`<path d="${hd}" fill="none" stroke="#140a06" stroke-width="20" stroke-linecap="round"/><path d="${hd}" fill="none" stroke="${CLAY}" stroke-width="14" stroke-linecap="round"/><path d="M${f(c[0] - 30)},${f(hy0 - 8)}C${f(c[0] - 30)},${f(hy0 - 38)} ${f(c[0] + 10)},${f(hy0 - 40)} ${f(c[0] + 22)},${f(hy0 - 28)}" fill="none" stroke="#e6c8a0" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/><path d="M${f(c[0] + 24)},${f(hy0 - 24)}C${f(c[0] + 34)},${f(hy0 - 12)} ${f(c[0] + 36)},${f(hy0)} ${f(c[0] + 35)},${f(hy0 + 6)}" fill="none" stroke="#2a1608" stroke-width="5" opacity="0.4"/>`);
  const cid = 'cf' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.cel(d, CLAY, { w: 5, tone: 0.16, hatch: 0 });
  // form: the far side in shadow, a lit shoulder on the light's side, the fire's light coming up under the rim; the
  // potter's ridges round it
  const gid = 'cg' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0d8b0" stop-opacity="0.05"/><stop offset="0.22" stop-color="#f0d8b0" stop-opacity="0.26"/><stop offset="0.5" stop-color="#1e1008" stop-opacity="0"/><stop offset="0.8" stop-color="#1e1008" stop-opacity="0.34"/><stop offset="1" stop-color="#1e1008" stop-opacity="0.56"/></linearGradient><linearGradient id="${gid}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1008" stop-opacity="0.22"/><stop offset="0.35" stop-color="#1e1008" stop-opacity="0"/><stop offset="0.72" stop-color="${S.EMBER_HOT}" stop-opacity="0"/><stop offset="1" stop-color="${S.EMBER_HOT}" stop-opacity="${f(0.6 * glow)}"/></linearGradient>`);
  let s2 = `<rect x="${f(c[0] - hw - 4)}" y="${f(c[1] - h - 4)}" width="${f(w + 8)}" height="${f(h + sag + 8)}" fill="url(#${gid})"/><rect x="${f(c[0] - hw - 4)}" y="${f(c[1] - h - 4)}" width="${f(w + 8)}" height="${f(h + sag + 8)}" fill="url(#${gid}v)"/>`;
  
  for (const v of [0.14, 0.3, 0.74]) { const x = prof(v), y = c[1] - h * v; s2 += `<path d="M${f(c[0] - x)},${f(y)}Q${f(c[0])},${f(y + sag * 1.5)} ${f(c[0] + x)},${f(y)}" fill="none" stroke="#2a1608" stroke-width="1.6" opacity="0.5"/><path d="M${f(c[0] - x)},${f(y + 2.4)}Q${f(c[0])},${f(y + sag * 1.5 + 2.4)} ${f(c[0] + x)},${f(y + 2.4)}" fill="none" stroke="#e6c8a0" stroke-width="1" opacity="0.35"/>`; }
  // the rolled rim: a thicker band along the foot, its upper edge a soft shadow line, a chip knocked out of it
  { const y = c[1] - h * 0.075, x = prof(0.075); s2 += `<path d="M${f(c[0] - x)},${f(y)}Q${f(c[0])},${f(y + sag * 1.6)} ${f(c[0] + x)},${f(y)}" fill="none" stroke="#2a1608" stroke-width="2.6" opacity="0.6"/><path d="M${f(c[0] - x)},${f(y + 3.4)}Q${f(c[0])},${f(y + sag * 1.6 + 3.4)} ${f(c[0] + x * 0.6)},${f(y + sag * 0.6 + 3.4)}" fill="none" stroke="#e6c8a0" stroke-width="1.6" opacity="0.5"/><path d="M${f(c[0] + hw * 0.3)},${f(c[1] + sag * 0.9)}l9,-11l12,4l5,9z" fill="#3a2414" stroke="#140a06" stroke-width="1.4"/>`; }
  C.raw(`<g clip-path="url(#${cid})">${s2}</g>`);
  // the vent holes: a ring round the shoulder (lower in the middle, as a ring round a dome is seen), each cut through
  // the wall: a dark hole with the wall's thickness on its upper lip and the fire's light in it
  const holes = []; for (let i = 0; i < 7; i++) { const u = (i / 6) * 2 - 1, v = 0.56 - 0.07 * (1 - u * u) * -1 - 0.14 * u * u, x = c[0] + u * prof(v) * 0.8, y = c[1] - h * v, k = Math.sqrt(1 - u * u * 0.72), rx = 9.5 * k, ry = 11.5; holes.push([x, y]);
    C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx * 2.4)}" ry="${f(ry * 2)}" fill="${S.EMBER_HOT}" opacity="${f(0.4 * glow)}" filter="url(#eyb6)"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="#1a0c06" stroke="#140a06" stroke-width="2.2"/><ellipse cx="${f(x + u * 1.5)}" cy="${f(y + 2.6)}" rx="${f(rx * 0.78)}" ry="${f(ry * 0.7)}" fill="${glow ? S.EMBER : '#2a1a10'}"/><ellipse cx="${f(x + u * 1.5)}" cy="${f(y + 4.6)}" rx="${f(rx * 0.5)}" ry="${f(ry * 0.4)}" fill="${glow ? S.EMBER_HOT : '#2a1a10'}"/>`); }
  const side = (sg, v) => [c[0] + sg * prof(v), c[1] - h * v];
  return { rim, side, holes, top: [c[0], c[1] - h], handle: [c[0], hy0 - 30] }; }

// ---- a flat hearth cake at c, rx wide, tilted by squash k (1 = seen from above, 0.2 = nearly edge on), turned a
// degrees: a disc with thickness (its pale floury edge showing on the near side), a browned top with darker scorch
// patches and a lit rim
function cake(C, c, rx = 26, k = 0.42, a = 0, { th = 7, seed = 1 } = {}) { const r = Kit.rng(seed * 4099 + 17), ry = rx * k;
  P.at(C, c, a, 1, C2 => { const top = CK.blob(r, [0, 0], 1, 14, 0.12, 1).map(q => [q[0] * rx, q[1] * ry]), low = top.map(q => [q[0], q[1] + th]);
    C2.raw(`<path d="${D(low, true)}" fill="#c9ae7e" stroke="#140a06" stroke-width="2.4" stroke-linejoin="round"/><path d="${D(low.filter(q => q[0] > rx * 0.1), false)}" fill="none" stroke="#5a4020" stroke-width="3" opacity="0.35"/>`);
    C2.raw(`<path d="${D(top, true)}" fill="#b98a4c" stroke="#140a06" stroke-width="2.2" stroke-linejoin="round"/>`);
    const cid = 'ck' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(top, true)}"/></clipPath>`); let s2 = `<ellipse cx="${f(rx * 0.25)}" cy="${f(ry * 0.3)}" rx="${f(rx * 0.8)}" ry="${f(ry * 0.7)}" fill="#7a5226" opacity="0.4"/>`;
    for (let i = 0; i < 5; i++) { const an = r() * 6.283, d = r() * 0.6; s2 += `<path d="${D(CK.blob(r, [Math.cos(an) * rx * d, Math.sin(an) * ry * d], rx * (0.1 + r() * 0.12), 7, 0.5, k + 0.2), true)}" fill="#5a3616" opacity="0.75"/>`; }
    s2 += `<path d="M${f(-rx * 0.8)},${f(-ry * 0.2)}Q${f(-rx * 0.4)},${f(-ry * 0.95)} ${f(rx * 0.3)},${f(-ry * 0.85)}" fill="none" stroke="#f0d49a" stroke-width="2" opacity="0.7" stroke-linecap="round"/>`;
    C2.raw(`<g clip-path="url(#${cid})">${s2}</g>`); }); }
// a flat hearthstone lying on the floor, seen from a little above: its top face (lit, even) and the thickness of its
// near edge (the shadow side); c = the middle of its top face, w wide, d deep, t thick. Returns top(u, v): a point of
// the top face (u, v in -1..1)
function hearthstone(C, c, w = 300, d = 60, t = 22, { col = '#7c776d' } = {}) { const r = C.r, j = () => (r() - 0.5) * 6, far = [], near = [];
  for (let i = 0; i <= 6; i++) { const u = i / 6 * 2 - 1; far.push([c[0] + u * w * 0.44 + j(), c[1] - d / 2 + j() * 0.5 - (1 - u * u) * 3]); near.push([c[0] + u * w * 0.5 + j(), c[1] + d / 2 + j() * 0.5 + (1 - u * u) * 4]); }
  const front = near.concat(near.slice().reverse().map(q => [q[0], q[1] + t]));
  C.cel(D(far.concat(near.slice().reverse().map(q => [q[0], q[1] + t])).concat([]), true), col, { w: 4.5, shadow: D(front, true), sh: 'rgba(16,10,6,0.5)', hatch: 0.28, tone: 0.14 });
  C.raw(`<path d="${D(near)}" fill="none" stroke="#cdc6b6" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/><path d="${D(near.map(q => [q[0], q[1] + 3.5]))}" fill="none" stroke="#140c08" stroke-width="1.6" opacity="0.55"/>`);
  for (let k = 0; k < 2; k++) { const x = c[0] + (k ? 0.3 : -0.36) * w, y = c[1] + d / 2 + 4; C.raw(`<path d="M${f(x)},${f(y)}l${f(-3 + r() * 6)},${f(t * 0.5)}l${f(-4 + r() * 8)},${f(t * 0.4)}" fill="none" stroke="#140c08" stroke-width="1.8" opacity="0.7"/>`); }
  C.raw(`<path d="M${f(c[0] - w * 0.2)},${f(c[1] - d * 0.1)}l${f(w * 0.12)},${f(d * 0.08)}l${f(w * 0.06)},${f(-d * 0.06)}" fill="none" stroke="#2a221c" stroke-width="1.4" opacity="0.5"/>`);
  return { top: (u, v) => [c[0] + u * w * (0.47 + 0.03 * v), c[1] + v * d / 2], far, near }; }

// ---- a split log from a (its sawn butt) to b (its burning end), w0 thick at the butt and w1 at the end: bark with
// its furrows, a shaded underside and a lit top, the sawn face with its rings at the butt; the last `burn` of its
// length is burnt: charred along its real edges with the broken ember line (S.charOn), cracks with the fire's light
// in them, the end face a live coal. Returns { tip, to(q), top(t), bot(t), ang }
function log(C, a, b, { w0 = 36, w1 = 50, burn = 0.42, seed = 3 } = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]), ca = Math.cos(an), sa = Math.sin(an), r = Kit.rng(seed * 6007 + 3);
  const to = q => [a[0] + q[0] * ca - q[1] * sa, a[1] + q[0] * sa + q[1] * ca], n = 14, lm = S.lumps(r, n + 1, 3), lm2 = S.lumps(r, n + 1, 3), T = [], B = [];
  for (let i = 0; i <= n; i++) { const t = i / n, h = (w0 + (w1 - w0) * t) / 2; T.push([L * t, -h - (lm[i] - 0.5) * 6]); B.push([L * t, h + (lm2[i] - 0.5) * 6]); }
  const h0 = w0 / 2, h1 = w1 / 2, body = T.concat([[L + h1 * 0.36, -h1 * 0.5], [L + h1 * 0.42, h1 * 0.4]]).concat(B.slice().reverse()), x0 = L * (1 - burn);
  P.at(C, a, an * 180 / Math.PI, 1, C2 => { const cid = 'lg' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
    C2.cel(D(body, true), '#5e4a34', { w: 5, tone: 0.12, hatch: 0 });
    let s2 = `<path d="${D(B.map(q => [q[0], q[1] - h1 * 0.3]))}" fill="none" stroke="#1a0e06" stroke-width="${f(h1 * 0.9)}" opacity="0.45"/><path d="${D(T.map(q => [q[0], q[1] + h0 * 0.42]))}" fill="none" stroke="#c8a878" stroke-width="${f(h0 * 0.32)}" opacity="0.4"/>`;
    for (let k = 0; k < 26; k++) { const x = 8 + r() * (L - 16), y = (r() - 0.5) * (w0 + (w1 - w0) * x / L) * 0.8, l = 14 + r() * 30; s2 += `<path d="M${f(x)},${f(y)}q${f(l * 0.5)},${f((r() - 0.5) * 5)} ${f(l)},${f((r() - 0.5) * 4)}" fill="none" stroke="#1e1208" stroke-width="${f(1.4 + r() * 1.6)}" opacity="0.7" stroke-linecap="round"/><path d="M${f(x)},${f(y - 2.4)}q${f(l * 0.5)},${f((r() - 0.5) * 5)} ${f(l * 0.8)},${f((r() - 0.5) * 4)}" fill="none" stroke="#a88a60" stroke-width="1" opacity="0.45" stroke-linecap="round"/>`; }
    C2.raw(`<g clip-path="url(#${cid})">${s2}</g>`);
    // a knot, and the sawn butt with its rings
    C2.raw(`<ellipse cx="${f(L * 0.3)}" cy="${f(-h0 * 0.2)}" rx="9" ry="6.5" fill="#3a2a1a" stroke="#140a06" stroke-width="1.8"/><ellipse cx="${f(L * 0.3)}" cy="${f(-h0 * 0.2)}" rx="4" ry="2.6" fill="none" stroke="#8a6a44" stroke-width="1.2"/>`);
    C2.raw(`<ellipse cx="0" cy="0" rx="${f(h0 * 0.42)}" ry="${f(h0 * 1.02)}" fill="#d2b282" stroke="#140a06" stroke-width="3"/><ellipse cx="0.5" cy="0" rx="${f(h0 * 0.27)}" ry="${f(h0 * 0.68)}" fill="none" stroke="#8a6a44" stroke-width="1.2"/><ellipse cx="1" cy="0" rx="${f(h0 * 0.12)}" ry="${f(h0 * 0.32)}" fill="none" stroke="#8a6a44" stroke-width="1.1"/><path d="M1,0l${f(h0 * 0.3)},${f(-h0 * 0.7)}" stroke="#5a4020" stroke-width="1.3"/>`);
    // the burnt end: char along its real edges, the live end face
    const edge = T.filter(q => q[0] >= x0).concat([[L + h1 * 0.36, -h1 * 0.5], [L + h1 * 0.42, h1 * 0.4]]).concat(B.filter(q => q[0] >= x0).reverse());
    C2.raw(`<g clip-path="url(#${cid})"><path d="${D([[x0 + 30, -w1], [L + w1, -w1], [L + w1, w1], [x0 + 30, w1]], true)}" fill="${S.CHAR}" opacity="0.82"/>`); S.charOn(C2, edge, h1 * 0.62, { inward: [(x0 + L) / 2, 0] }); C2.raw('</g>');
    C2.raw(`<ellipse cx="${f(L + h1 * 0.2)}" cy="0" rx="${f(h1 * 0.34)}" ry="${f(h1 * 0.8)}" fill="${S.EMBER}" stroke="#140a06" stroke-width="2.4"/><ellipse cx="${f(L + h1 * 0.2)}" cy="${f(-h1 * 0.1)}" rx="${f(h1 * 0.18)}" ry="${f(h1 * 0.46)}" fill="${S.EMBER_HOT}"/>`);
  });
  const top = t => to([L * t, -(w0 + (w1 - w0) * t) / 2]), bot = t => to([L * t, (w0 + (w1 - w0) * t) / 2]);
  return { tip: to([L + h1 * 0.3, 0]), to, top, bot, ang: an * 180 / Math.PI, L, x0: 1 - burn }; }

// smoke along a long path: the shared S.smoke, fed a densely resampled path so its rolls overlap into one drift
// instead of standing apart like beads
function smoke(C, pts, w, o = {}) { const q = CK.catmull(pts, 6), n = Math.max(pts.length, Math.round(q.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0) / (w * 0.5))), out = []; for (let i = 0; i <= n; i++) out.push(q[Math.round(i / n * (q.length - 1))]); S.smoke(C, out, w, o); }
// ---- library cut-outs by their own pixels (scale kept to 4 decimals), whole or only the part inside an image polygon
const META = require('/home/claude/ostium/build/emblem2/_objcut/meta.json'), OBJ = '/home/claude/ostium/build/emblem2/_objcut/';
const g4 = v => (+v).toFixed(4);
function pin(C, id, ip, cp, a = 0, s = 1, { flip = false, filter = 'url(#fig)', clip, op = 1, tint } = {}) { C._pins = C._pins || {}; const ref = 'pin_' + id, M = META[id];
  if (!C._pins[id]) { C._pins[id] = 1; C.def(`<image id="${ref}" href="data:image/png;base64,${require('fs').readFileSync(OBJ + id + '.png').toString('base64')}" x="0" y="0" width="${M.w}" height="${M.h}"/>`); }
  const m = Math.max(M.w, M.h) * 0.25;
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}${op < 1 ? ` opacity="${op}"` : ''}><g transform="translate(${g4(cp[0])},${g4(cp[1])}) rotate(${g4(a)}) scale(${g4(flip ? -s : s)},${g4(s)}) translate(${g4(-ip[0])},${g4(-ip[1])})"${filter ? ` filter="${filter}"` : ''}><rect x="${-m}" y="${-m}" width="${M.w + 2 * m}" height="${M.h + 2 * m}" fill="none"/><use href="#${ref}"${tint ? ` filter="url(#${tint})"` : ''}/></g></g>`);
  return q => P.pinAt(ip, cp, a, s, q, flip); }
function pinPart(C, id, ip, cp, a, s, partPoly, o = {}) { const cid = 'pp' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(partPoly.map(q => P.pinAt(ip, cp, a, s, q, o.flip)))}"/></clipPath>`); return pin(C, id, ip, cp, a, s, Object.assign({}, o, { clip: cid })); }
const lit = (C, fn, o) => K.lit(C, fn, o || {});

// ==== solid forms seen in perspective (ey, part A fixes). A tiny orthographic camera: x right, y up, z away from the
// viewer; yaw turns the thing so its right side shows, pitch looks down on it. Faces are shaded from the scene's one
// light (upper right, a little in front, as K.lit's rim) in three cel tones, so a gilt box or a clay hood has a lit
// side, a half-tone side and a shadow side that follow its real form, never a split down the middle.
const LIGHT = (() => { const v = [0.55, 0.75, -0.38], l = Math.hypot(...v); return v.map(q => q / l); })();
function cam3({ o = [0, 0], s = 1, yaw = 26, pitch = 22 } = {}) { const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const P = q => { const x1 = q[0] * ca + q[2] * sa, z1 = -q[0] * sa + q[2] * ca; return [o[0] + x1 * s, o[1] - (q[1] * cb + z1 * sb) * s]; };
  const depth = q => { const z1 = -q[0] * sa + q[2] * ca; return z1 * cb - q[1] * sb; };
  const towards = n => { const z1 = -n[0] * sa + n[2] * ca; return -(z1 * cb - n[1] * sb); };   // > 0: the face looks at the viewer
  return { P, depth, towards, s, o }; }
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm: a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); } };
const nrm3 = Q => v3.norm(v3.cross(v3.sub(Q[1], Q[0]), v3.sub(Q[2], Q[0])));
const cen3 = Q => v3.mul(Q.reduce((a, q) => v3.add(a, q), [0, 0, 0]), 1 / Q.length);
// a face's normal turned to point out of a solid (away from a point inside it)
const out3 = (Q, ctr) => { const n = nrm3(Q); return v3.dot(n, v3.sub(cen3(Q), ctr)) < 0 ? v3.mul(n, -1) : n; };
// three cel tones of a colour for a lambert value (0..1): shadow, half, lit
function hexMix(a, b, t) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function tone(T, lam) { return lam > 0.62 ? T.lit : lam > 0.28 ? T.mid : T.dark; }
const GOLD = { lit: '#e6c463', mid: '#b48a2c', dark: '#6a4c14', line: '#2a1a06', hi: '#fff2b8' };
// rotate a point about an axis through c parallel to x by th degrees (lifts +z toward +y when th > 0... see lidRot)
function rotX(q, c, th) { const t = th * Math.PI / 180, dy = q[1] - c[1], dz = q[2] - c[2]; return [q[0], c[1] + dy * Math.cos(t) - dz * Math.sin(t), c[2] + dy * Math.sin(t) + dz * Math.cos(t)]; }

// ---- a feretory: a small gilt shrine made like a church: a box on a moulded plinth and four ball feet, an arcade of
// round-arched rock-crystal windows down each side, a gabled roof of engraved scale-tiles with a pierced cresting on
// its ridge and an orb finial at each gable. The roof is its lid, hinged on its back eave; open = degrees lifted.
// Model units: 200 long (x), 90 deep (z), feet at y -12. inside(C, cam) draws what lies in the box (called between the
// inner walls and the near walls). Returns card points: eave (the lid's front eave, middle), eaveEnd(k) (k -1..1 along
// it), rimL (the box's left top corner, front), opening (the box mouth, card polygon), P (the camera).
function feretory(C, cam, { open = 48, inside, glow = 1 } = {}) { const P = cam.P, X = 100, Z = 45, Yb = 90, Yr = 146, ov = 7, r = Kit.rng(911);
  const ink = (pts, fill, w = 2.6, extra = '') => C.raw(`<path d="${D(pts.map(P), true)}" fill="${fill}" stroke="${GOLD.line}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`);
  const lam = n => Math.max(0, v3.dot(n, LIGHT)), BOX = [0, 50, 0], face = (Q, T = GOLD, w, ctr = BOX) => { const n = out3(Q, ctr); ink(Q, tone(T, lam(n)), w); return n; };
  const hinge = [0, Yb, Z + ov], lid = q => rotX(q, hinge, open);
  // ---- the lid (behind the mouth): the roof's two slopes and its two gables, turned up about the back eave
  const roof = { fl: [[-X - ov, Yb, -Z - ov], [X + ov, Yb, -Z - ov], [X + ov, Yr, 0], [-X - ov, Yr, 0]], bk: [[-X - ov, Yr, 0], [X + ov, Yr, 0], [X + ov, Yb, Z + ov], [-X - ov, Yb, Z + ov]],
    gr: [[X + ov, Yb, -Z - ov], [X + ov, Yb, Z + ov], [X + ov, Yr, 0]], gl: [[-X - ov, Yb, Z + ov], [-X - ov, Yb, -Z - ov], [-X - ov, Yr, 0]] };
  const L = {}; for (const k in roof) L[k] = roof[k].map(lid);
  // the lid's underside (the gilt lining, lit from below by what burns in the box), then its outer faces that look at us
  const under = (Q) => { ink(Q, '#5a3e12'); const c = Q.reduce((s2, q) => v3.add(s2, v3.mul(q, 1 / Q.length)), [0, 0, 0]), pc = P(c); C.raw(`<g style="mix-blend-mode:screen"><circle cx="${f(pc[0])}" cy="${f(pc[1] + 30)}" r="${f(90 * cam.s)}" fill="${S.EMBER_HOT}" opacity="${f(0.35 * glow)}" filter="url(#eyb14)"/></g>`); };
  const parts = [];
  const LC = lid([0, Yb + 22, 0]); for (const k of ['fl', 'bk', 'gr', 'gl']) { const Q = L[k], n = out3(Q, LC); parts.push({ k, Q, n, d: v3.dot(Q.reduce((s2, q) => v3.add(s2, q), [0, 0, 0]), [0, 0, 0]) + cam.depth(Q.reduce((s2, q) => v3.add(s2, v3.mul(q, 1 / Q.length)), [0, 0, 0])) }); }
  parts.sort((a, b) => b.d - a.d);
  const cid = 'fr' + C.id_();
  for (const pt of parts) { const vis = cam.towards(pt.n) > 0;
    if (!vis) { under(pt.Q.slice().reverse()); continue; }
    const n = face(pt.Q, GOLD, 3, LC);
    // scale tiles on a slope: rows of overlapping arcs between eave and ridge, engraved (dark groove, lit lower lip)
    if (pt.k === 'fl' || pt.k === 'bk') { const Q = pt.Q, cc = 'ft' + C.id_(); C.def(`<clipPath id="${cc}"><path d="${D(Q.map(P), true)}"/></clipPath>`); let s2 = '';
      const at = (u, v) => { const a = v3.add(Q[0], v3.mul(v3.sub(Q[1], Q[0]), u)), b = v3.add(Q[3], v3.mul(v3.sub(Q[2], Q[3]), u)); return P(v3.add(a, v3.mul(v3.sub(b, a), v))); };
      for (let row = 0; row < 5; row++) { const v0 = row / 5, v1 = (row + 1) / 5, n2 = 11, sh = row % 2 ? 0.5 : 0; for (let i = -1; i < n2; i++) { const u0 = (i + sh) / n2, u1 = (i + 1 + sh) / n2, a = at(u0, v1), b = at(u1, v1), m = at((u0 + u1) / 2, v0 + (v1 - v0) * 0.1);
        s2 += `M${f(a[0])},${f(a[1])}Q${f(m[0] + (a[0] - b[0]) * 0.04)},${f(m[1] + (m[1] - a[1]) * 0.25)} ${f(b[0])},${f(b[1])}`; } }
      C.raw(`<g clip-path="url(#${cc})"><path d="${s2}" fill="none" stroke="${GOLD.line}" stroke-width="1.5" opacity="0.6"/><path d="${s2}" fill="none" stroke="${GOLD.hi}" stroke-width="1" opacity="0.35" transform="translate(0.8,1.6)"/>`
        + `<path d="${D([at(0.02, 0.06), at(0.98, 0.06)])}" stroke="${GOLD.hi}" stroke-width="2.4" opacity="0.6" fill="none"/></g>`);
      // a few cabochons set along the slope's foot band
      for (const [u, col] of [[0.2, '#3f7a52'], [0.5, '#2f4f86'], [0.8, '#3f7a52']]) { const c = at(u, 0.2), rr = 6.5 * cam.s; C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rr * 1.6)}" ry="${f(rr * 1.4)}" fill="${GOLD.mid}" stroke="${GOLD.line}" stroke-width="1.6"/><ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rr)}" ry="${f(rr * 0.85)}" fill="${col}" stroke="#0c0a08" stroke-width="1.4"/><ellipse cx="${f(c[0] - rr * 0.3)}" cy="${f(c[1] - rr * 0.35)}" rx="${f(rr * 0.35)}" ry="${f(rr * 0.22)}" fill="#ffffff" opacity="0.8"/>`); } }
    if (pt.k === 'gr' || pt.k === 'gl') { const Q = pt.Q, c = P(v3.mul(v3.add(v3.add(Q[0], Q[1]), Q[2]), 1 / 3)); C.raw(`<path d="${D([Q[0], Q[1], Q[2]].map(q => v3.add(v3.mul(q, 0.8), v3.mul(v3.mul(v3.add(v3.add(Q[0], Q[1]), Q[2]), 1 / 3), 0.2))).map(P), true)}" fill="none" stroke="${GOLD.line}" stroke-width="1.6" opacity="0.6"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(6 * cam.s)}" fill="${GOLD.dark}" stroke="${GOLD.line}" stroke-width="1.4"/>`); } }
  // the cresting along the ridge: a pierced gilt strip, its top cut in round lobes, a little arch cut under each lobe
  { const a = lid([-X - ov, Yr, 0]), b = lid([X + ov, Yr, 0]), up = v3.norm(v3.sub(lid([0, Yr + 10, 0]), lid([0, Yr, 0]))), n = 12, top = [], bot = [], holes = [];
    for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4), k = (i % 4) / 4, base = v3.add(a, v3.mul(v3.sub(b, a), t)), hh = 7 + 5 * Math.sin(Math.PI * k); top.push(P(v3.add(base, v3.mul(up, hh)))); bot.push(P(base)); }
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, base = v3.add(a, v3.mul(v3.sub(b, a), t)), c = P(v3.add(base, v3.mul(up, 5.5))); holes.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(2.6 * cam.s)}" ry="${f(3.2 * cam.s)}" fill="#2a1a06"/>`); }
    C.raw(`<path d="${D(top.concat(bot.slice().reverse()), true)}" fill="${GOLD.lit}" stroke="${GOLD.line}" stroke-width="2" stroke-linejoin="round"/>${holes.join('')}<path d="${D(top.map(q => [q[0], q[1] + 2]))}" fill="none" stroke="${GOLD.hi}" stroke-width="1.2" opacity="0.6"/>`);
    C.raw(`<path d="${D([P(a), P(b)])}" stroke="${GOLD.line}" stroke-width="5" stroke-linecap="round"/><path d="${D([P(a), P(b)])}" stroke="${GOLD.mid}" stroke-width="2.6" stroke-linecap="round"/>`);
    for (const e of [a, b]) { const c = P(v3.add(e, v3.mul(up, 13))), st = P(e), rr = 9 * cam.s; C.raw(`<path d="M${f(st[0] - 3)},${f(st[1])}L${f(c[0] - 2)},${f(c[1] + rr * 0.8)}L${f(c[0] + 2)},${f(c[1] + rr * 0.8)}L${f(st[0] + 3)},${f(st[1])}Z" fill="${GOLD.mid}" stroke="${GOLD.line}" stroke-width="1.6"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(rr)}" fill="${GOLD.mid}" stroke="${GOLD.line}" stroke-width="2.2"/><path d="M${f(c[0] - rr * 0.1)},${f(c[1] - rr * 0.95)}A${f(rr)},${f(rr)} 0 0,1 ${f(c[0] + rr * 0.95)},${f(c[1] + rr * 0.1)}" fill="none" stroke="${GOLD.lit}" stroke-width="${f(rr * 0.5)}" opacity="0.9"/><circle cx="${f(c[0] + rr * 0.35)}" cy="${f(c[1] - rr * 0.35)}" r="${f(rr * 0.22)}" fill="${GOLD.hi}"/>`); } }
  // ---- the box: inner walls first (the back and the left, gilt lining lit from below), what lies inside, the mouth's rim
  const t = 5, yIn = 60;
  ink([[-X + t, yIn, Z - t], [X - t, yIn, Z - t], [X - t, Yb, Z - t], [-X + t, Yb, Z - t]], '#7a5818', 2);
  ink([[-X + t, yIn, -Z + t], [-X + t, yIn, Z - t], [-X + t, Yb, Z - t], [-X + t, Yb, -Z + t]], '#5a3e10', 2);
  const mouth = [[-X + t, Yb, -Z + t], [X - t, Yb, -Z + t], [X - t, Yb, Z - t], [-X + t, Yb, Z - t]];
  const mid = 'fm' + C.id_(); C.def(`<clipPath id="${mid}"><path d="${D(mouth.map(P), true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${mid})">`); if (inside) inside(C, cam, { X: X - t, Z: Z - t, Yb, yIn }); C.raw('</g>');
  // ---- the near walls: the right end (lit), the front (half-tone); each an arcade of crystal windows
  const fr = [[-X, 18, -Z], [X, 18, -Z], [X, Yb, -Z], [-X, Yb, -Z]], rt = [[X, 18, -Z], [X, 18, Z], [X, Yb, Z], [X, Yb, -Z]];
  const wall = (Q, nW, see) => { const n = face(Q, GOLD, 3), e1 = v3.sub(Q[1], Q[0]), e2 = v3.sub(Q[3], Q[0]), at = (u, v) => v3.add(Q[0], v3.add(v3.mul(e1, u), v3.mul(e2, v)));
    const cc = 'fw' + C.id_(); C.def(`<clipPath id="${cc}"><path d="${D(Q.map(P), true)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cc})"><path d="${D([0, 1].map(u => P(at(u, 0.9))))}" stroke="${GOLD.line}" stroke-width="1.6" opacity="0.6"/><path d="${D([0, 1].map(u => P(at(u, 0.12))))}" stroke="${GOLD.line}" stroke-width="1.6" opacity="0.6"/><path d="${D([0, 1].map(u => P(at(u, 0.94))))}" stroke="${GOLD.hi}" stroke-width="1.6" opacity="0.5"/></g>`);
    const wins = []; for (let i = 0; i < nW; i++) { const u0 = (i + 0.18) / nW, u1 = (i + 0.82) / nW, um = (u0 + u1) / 2, v0 = 0.2, v1 = 0.62, hw = (u1 - u0) / 2;
      const pts = []; pts.push(at(u0, v0)); for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; pts.push(at(um - Math.cos(a) * hw, v1 + Math.sin(a) * 0.2)); } pts.push(at(u1, v0)); wins.push({ pts, um, u0, u1, v0, v1 });
      // the window: the crystal, the box's inside seen dim through it (the ash, the cinder's glow), a sheen
      const pw = pts.map(P), wc = 'fx' + C.id_(); C.def(`<clipPath id="${wc}"><path d="${D(pw, true)}"/></clipPath>`);
      const g0 = P(at(um, v0 + 0.12)), g1 = P(at(um, v1 + 0.2));
      C.raw(`<path d="${D(pw, true)}" fill="#3a3640"/><g clip-path="url(#${wc})"><ellipse cx="${f(g0[0])}" cy="${f(g0[1] + 4)}" rx="${f(40 * cam.s)}" ry="${f(24 * cam.s)}" fill="${S.EMBER}" opacity="${f(0.55 * glow * see)}" filter="url(#eyb6)"/>`
        + `<path d="M${f(pw[0][0] - 10)},${f(pw[0][1] + 4)}Q${f(g0[0])},${f(g0[1] - 26 * cam.s)} ${f(pw[pw.length - 1][0] + 10)},${f(pw[pw.length - 1][1] + 4)}Z" fill="#8a8c90" opacity="0.75"/>`
        + `<path d="M${f(pw[2][0])},${f(pw[2][1])}L${f(g1[0] + 4)},${f(g0[1] + 10)}" stroke="#ffffff" stroke-width="${f(5 * cam.s)}" opacity="0.4"/><path d="M${f(pw[4][0] + 3)},${f(pw[4][1] + 2)}L${f(g1[0] + 10)},${f(g0[1] - 4)}" stroke="#ffffff" stroke-width="${f(2 * cam.s)}" opacity="0.5"/><path d="${D(pw, true)}" fill="#c8dce6" opacity="0.18"/></g>`
        + `<path d="${D(pw, true)}" fill="none" stroke="${GOLD.line}" stroke-width="3"/><path d="${D(pw.slice(1, -1).map(q => [q[0] + 1.2, q[1] + 1.6]))}" fill="none" stroke="${GOLD.hi}" stroke-width="1.4" opacity="0.55"/>`); }
    // little columns between the windows: a shaft with a lit edge, a capital and a base
    for (let i = 0; i <= nW; i++) { const u = i / nW, a = P(at(u, 0.16)), b = P(at(u, 0.82)), w = 5 * cam.s; C.raw(`<path d="${D([[a[0] - w, a[1]], [b[0] - w, b[1]], [b[0] + w, b[1]], [a[0] + w, a[1]]], true)}" fill="${GOLD.mid}" stroke="${GOLD.line}" stroke-width="1.6"/><path d="${D([[a[0] - w * 0.2, a[1]], [b[0] - w * 0.2, b[1]]])}" stroke="${GOLD.hi}" stroke-width="1.4" opacity="0.6"/><path d="${D([[b[0] - w * 1.8, b[1] - 2], [b[0] + w * 1.8, b[1] - 2]])}" stroke="${GOLD.line}" stroke-width="4" stroke-linecap="round"/><path d="${D([[a[0] - w * 1.8, a[1] + 2], [a[0] + w * 1.8, a[1] + 2]])}" stroke="${GOLD.line}" stroke-width="4" stroke-linecap="round"/>`); }
    return { n, at, wins }; };
  // the plinth (a moulded step, a little wider than the box) and the four ball feet
  const pl = (y0, y1, k) => [[[-X - k, y0, -Z - k], [X + k, y0, -Z - k], [X + k, y1, -Z - k], [-X - k, y1, -Z - k]], [[X + k, y0, -Z - k], [X + k, y0, Z + k], [X + k, y1, Z + k], [X + k, y1, -Z - k]], [[-X - k, y1, -Z - k], [X + k, y1, -Z - k], [X + k, y1, Z + k], [-X - k, y1, Z + k]]];
  for (const [x, z] of [[X - 6, Z - 6], [-X + 6, -Z + 6], [X - 6, -Z + 6]]) { const c = P([x, -6, z]), rr = 9 * cam.s; C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(rr)}" fill="${GOLD.mid}" stroke="${GOLD.line}" stroke-width="2.4"/><path d="M${f(c[0] - rr * 0.2)},${f(c[1] - rr * 0.9)}A${f(rr)},${f(rr)} 0 0,1 ${f(c[0] + rr * 0.9)},${f(c[1] + rr * 0.2)}" fill="none" stroke="${GOLD.lit}" stroke-width="${f(rr * 0.45)}"/>`); }
  for (const Q of pl(0, 18, 7)) face(Q, GOLD, 2.6);
  for (const Q of pl(18, 23, 3)) face(Q, GOLD, 2);
  const W1 = wall(rt, 2, 0.7), W0 = wall(fr, 4, 1);
  // the mouth's rim: the walls' thickness, lit gold, round the opening
  const rimO = [[-X, Yb, -Z], [X, Yb, -Z], [X, Yb, Z], [-X, Yb, Z]];
  C.raw(`<path d="${D(rimO.map(P), true)}${D(mouth.map(P).reverse(), true)}" fill="${GOLD.lit}" fill-rule="evenodd" stroke="${GOLD.line}" stroke-width="2.4" stroke-linejoin="round"/>`);
  return { P, finL: P(v3.add(lid([-X - ov, Yr, 0]), v3.mul(v3.norm(v3.sub(lid([0, Yr + 10, 0]), lid([0, Yr, 0]))), 13))), eave: P(lid([0, Yb, -Z - ov])), eave3: lid([0, Yb, -Z - ov]), eaveAt: k => P(lid([k * (X + ov), Yb, -Z - ov])), rimL: P([-X, Yb, -Z]), rimLb: P([-X, Yb, Z]), top: k => P([k * X, Yb, 0]), mouth: mouth.map(P), foot: P([0, -12, -Z]), lid, Yb, X, Z, wins: W0.wins, front: W0 };
}

// ---- a banked fire: a heap of ash raked over live coals, from x0 to x1 on a floor at y, its crest hgt high (peak at
// fraction pk). Made like the set's ash (lumpy, lit along its top, cold and dark underneath, clinker in it), but built
// from several lobes, each one a raked-up load lying on the last, so it is a heap and never a plain mound. hot (0..1
// along it) = where the ash is still thin over the fire: its glow shows through there and in cracks of its crust; the
// edge at x0 is where the last coals are bare. Returns { top: crest points, at(u, d): a point d below the crest at u }
function banked(C, x0, x1, y, hgt, { seed = 4, hot = 0.3 } = {}) { const r = Kit.rng(seed * 313 + 7), L = x1 - x0;
  // the loads, back to front: [centre (0..1), half-width, height (of hgt), base drop (nearer loads sit lower)]
  const loads = [[0.62, 0.36, 1.0, 0], [0.86, 0.22, 0.62, 8], [0.3, 0.26, 0.66, 10], [0.12, 0.17, 0.36, 22], [0.5, 0.2, 0.42, 26], [0.78, 0.18, 0.34, 30]];
  const all = [], out = { lobes: [] };
  loads.forEach(([c, w, hh, dy], k) => { const n = 30, lm = S.lumps(r, n + 1, 3), top = [], yb = y + dy;
    for (let i = 0; i <= n; i++) { const t = i / n, u = (t - 0.5) * 2, prof = Math.pow(Math.max(0, 1 - u * u), 0.62) * (1 - 0.18 * Math.max(0, -u)); top.push([x0 + L * (c + (t - 0.5) * 2 * w), yb - hgt * hh * prof * (0.9 + 0.2 * lm[i])]); }
    top[0][1] = yb + 40; top[n][1] = yb + 40; const T = CK.catmull(top, 4), body = T.concat([[T[T.length - 1][0], yb + 60], [T[0][0], yb + 60]]);
    const cid = 'bk' + C.id_(), gid = 'bg' + C.id_(), top0 = yb - hgt * hh; C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top0)}" x2="0" y2="${f(yb + 10)}"><stop offset="0" stop-color="#a2a5aa"/><stop offset="0.3" stop-color="${S.ASH}"/><stop offset="0.75" stop-color="#4c4f55"/><stop offset="1" stop-color="#2e3034"/></linearGradient>`);
    C.raw(`<path d="${D(body, true)}" fill="url(#${gid})"/>`);
    let s2 = '';
    // where this load lies thin over the fire (the loads nearest the bare coals), the fire's light comes through low down
    const cx = x0 + L * c; if (c < hot + 0.15) { for (let j = 0; j < 3; j++) s2 += `<ellipse cx="${f(cx + (r() - 0.6) * L * w)}" cy="${f(yb - 6 - r() * hgt * hh * 0.3)}" rx="${f(26 + r() * 30)}" ry="${f(12 + r() * 10)}" fill="${S.EMBER}" opacity="${f(0.45 + r() * 0.2)}" filter="url(#eyb14)"/>`; }
    // the light along its crest (from above, a little from the right): a pale band just under the top line, strongest
    // on the right-hand shoulder; its left flank in cold shade
    s2 += `<path d="${D(T.slice(Math.round(T.length * 0.18), Math.round(T.length * 0.9)).map(p => [p[0] + 2, p[1] + 6]))}" fill="none" stroke="#c6c9cd" stroke-width="8" stroke-linecap="round" opacity="0.5" filter="url(#eyb2)"/>`;
    s2 += `<path d="${D(T.slice(0, Math.round(T.length * 0.35)).map(p => [p[0] + 14, p[1] + 16]))}" fill="none" stroke="#2c2e33" stroke-width="22" stroke-linecap="round" opacity="0.28" filter="url(#eyb6)"/>`;
    // the crust's grain: pale and dark flecks lying across the slope
    for (let j = 0; j < Math.round(L * w * 0.9); j++) { const i = Math.floor(r() * T.length), p = [T[i][0], T[i][1] + 5 + Math.pow(r(), 0.7) * (yb - T[i][1])], ww = 1.2 + r() * 2; s2 += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(ww)}" ry="${f(ww * 0.55)}" fill="${r() < 0.55 ? '#b8bbc0' : '#34363a'}" opacity="${f(0.3 + r() * 0.4)}"/>`; }
    C.raw(`<g clip-path="url(#${cid})">${s2}</g>`);
    // its top line, inked; a soft shadow it throws on the load behind
    // its top line: soft where it lies against the load behind (ash has no hard edge), broken; crumbs of ash along it
    { const seg = T.slice(1, -1); let d2 = ''; for (let i = 0; i < seg.length - 1; i++) if ((i * 7 + k * 3) % 11 > 2) d2 += `M${f(seg[i][0])},${f(seg[i][1])}L${f(seg[i + 1][0])},${f(seg[i + 1][1])}`;
      C.raw(`<path d="${d2}" fill="none" stroke="#1a1410" stroke-width="${k === 0 ? 2.4 : 1.6}" stroke-linecap="round" opacity="${k === 0 ? 0.9 : 0.6}"/>`);
      for (let j = 0; j < 7; j++) { const q = seg[Math.floor((0.1 + 0.8 * r()) * seg.length)], b2 = CK.blob(r, [q[0], q[1] + 2], 3 + r() * 3.5, 7, 0.5, 0.7); C.raw(`<path d="${D(b2, true)}" fill="${r() < 0.5 ? '#9a9da2' : '#6a6d72'}" stroke="#1a1410" stroke-width="1" stroke-opacity="0.6"/>`); } }
    out.lobes.push({ T, c, w, hh, yb }); all.push(...T); });
  // clinker lumps half sunk in the heap (dark, porous, a lit edge)
  for (let k = 0; k < Math.round(L / 80); k++) { const lb = out.lobes[3 + Math.floor(r() * 3)] || out.lobes[0], i = 4 + Math.floor(r() * (lb.T.length - 8)), p = [lb.T[i][0], lb.T[i][1] + 10 + r() * 22], rr = 5 + r() * 6, b = CK.blob(r, p, rr, 8, 0.55, 0.75);
    C.raw(`<path d="${D(b, true)}" fill="#3a342e" stroke="#140c08" stroke-width="1.6"/><path d="${D(b.slice(0, 4))}" fill="none" stroke="#8a8278" stroke-width="1.4" opacity="0.8"/>` + [0, 1, 2].map(() => `<circle cx="${f(p[0] + (r() - 0.5) * rr)}" cy="${f(p[1] + (r() - 0.3) * rr * 0.6)}" r="${f(0.8 + r() * 1.2)}" fill="#120c08"/>`).join('')); }
  out.top = all; out.at = (k, t, d = 0) => { const T = out.lobes[k].T, q = T[Math.round(t * (T.length - 1))]; return [q[0], q[1] + d]; };
  return out; }
// a crack in an ash crust with the fire's light in it: a thin ragged line, no branches, brightest at its middle
function crack(C, a, b, w = 2.2) { const r = C.r, pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([a[0] + (b[0] - a[0]) * t + (i % 6 ? (r() - 0.5) * 6 : 0), a[1] + (b[1] - a[1]) * t + (i % 6 ? (r() - 0.5) * 4 : 0)]); }
  const d = D(pts); C.raw(`<path d="${d}" fill="none" stroke="${S.EMBER_HOT}" stroke-width="${f(w * 4)}" opacity="0.35" filter="url(#eyb6)"/><path d="${d}" fill="none" stroke="#1a100a" stroke-width="${f(w + 1.6)}" stroke-linecap="round"/><path d="${D(pts.slice(1, -1))}" fill="none" stroke="${S.EMBER}" stroke-width="${f(w)}" stroke-linecap="round"/><path d="${D(pts.slice(2, -2))}" fill="none" stroke="${S.EMBER_HOT}" stroke-width="${f(w * 0.45)}"/>`); }
// a bed of live coals heaped on a floor from x0 to x1 at y: big cracked coals packed together, the gaps between them
// glowing, a low heat shimmer of glow over them; the near ones a little lower (they lie in front)
function coalBed(C, x0, x1, y, { rows = 2, size = 15, seed = 2, glow = 1 } = {}) { const r = Kit.rng(seed * 97 + 5), L = x1 - x0;
  C.raw(`<ellipse cx="${f((x0 + x1) / 2)}" cy="${f(y - size * 0.6)}" rx="${f(L * 0.62)}" ry="${f(size * 2.2)}" fill="${S.EMBER_HOT}" opacity="${f(0.5 * glow)}" filter="url(#eyb14)"/><path d="${D([[x0, y], [x0 + L * 0.1, y - size * 1.3], [x1 - L * 0.1, y - size * 1.4], [x1, y]], true)}" fill="${S.EMBER}" opacity="0.9" filter="url(#eyb2)"/>`);
  const out = []; for (let row = 0; row < rows; row++) { const k = Math.max(3, Math.round(L / (size * 1.6))); for (let i = 0; i < k; i++) { const t = (i + 0.5 + (r() - 0.5) * 0.5) / k, p = [x0 + L * t, y - size * (rows - row) * 0.75 + (r() - 0.5) * 4 - Math.sin(Math.PI * t) * size * 0.8 * (rows - row)], rr = size * (0.75 + r() * 0.5) * (row ? 1 : 0.88); out.push({ p, rr }); } }
  for (const q of out) S.ember(C, q.p, q.rr, { glow: false });
  return out; }

// ---- a fire cover (couvre-feu): a hood of fired clay shaped as a quarter of a dome, its flat back set against the
// back of the hearth, pierced with rows of holes; it is put down over the embers at night and the fire keeps under it.
// Model: the dome's centre c (on the hearth's back wall, at floor height before lift), radius R; the wall is the plane
// x = c[0] and the hood bulges toward -x. lift = how far it is still held above the floor. Drawn from its own quads,
// each shaded from the scene light in cel tones and warmed from underneath by the fire, inked round its outline.
// Returns card points: handle (the middle of its strap), rim (the lower edge, card points), holes, crown.
const CLAY = { lit: '#9c7656', mid: '#76563c', dark: '#463224' };
function couvreFeu(C, cam, c, R, { lift = 0, glow = 1, rows = [[0.32, 7], [0.58, 6], [0.84, 3]] } = {}) { const P = cam.P, o = [c[0], c[1] + lift, c[2]];
  const pt = (a, b, k = 1) => [o[0] - Math.sin(a) * Math.cos(b) * R * k, o[1] + Math.sin(b) * R * k, o[2] - Math.cos(a) * Math.cos(b) * R * k];
  const nA = 26, nB = 10, quads = [];
  for (let i = 0; i < nA; i++) for (let j = 0; j < nB; j++) { const a0 = Math.PI * i / nA, a1 = Math.PI * (i + 1) / nA, b0 = Math.PI / 2 * j / nB, b1 = Math.PI / 2 * (j + 1) / nB, am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
    const n = v3.norm(v3.sub(pt(am, bm), o)); if (cam.towards(n) <= -0.05) continue;
    const lam = Math.max(0, v3.dot(n, LIGHT)), warm = Math.pow(1 - bm / (Math.PI / 2), 3) * 0.55 * glow;   // the fire's light on the lowest band, from under the rim
    let col = lam > 0.66 ? CLAY.lit : lam > 0.3 ? CLAY.mid : CLAY.dark; if (warm > 0.05) col = hexMix(col, '#c8642a', warm);
    quads.push({ d: cam.depth(pt(am, bm)), Q: [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)], col }); }
  quads.sort((p2, q) => q.d - p2.d);
  const fid = 'cfo' + C.id_(); C.def(`<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feFlood flood-color="#140a06"/><feComposite in2="d" operator="in" result="ink"/><feMerge><feMergeNode in="ink"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  const body = quads.map(q => `<path d="${D(q.Q.map(P), true)}" fill="${q.col}" stroke="${q.col}" stroke-width="1.4" stroke-linejoin="round"/>`).join('');
  // the potter's throwing ridges round it (lines of constant height, only where they face us), a few grog specks
  let ridges = ''; for (const b of [0.12, 0.3, 0.72]) { const L = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40, q = pt(a, b * Math.PI / 2); if (cam.towards(v3.norm(v3.sub(q, o))) > 0.05) L.push(P(q)); else if (L.length) break; } if (L.length > 2) ridges += `<path d="${D(L)}" fill="none" stroke="#2a1608" stroke-width="1.6" opacity="0.45"/><path d="${D(L.map(q => [q[0], q[1] + 2.4]))}" fill="none" stroke="#e6c8a0" stroke-width="1" opacity="0.3"/>`; }
  const r = Kit.rng(77); let specks = ''; for (let k = 0; k < 60; k++) { const q = pt(r() * Math.PI, r() * 1.4); if (cam.towards(v3.norm(v3.sub(q, o))) > 0.1) { const p2 = P(q); specks += `<circle cx="${f(p2[0])}" cy="${f(p2[1])}" r="${f(0.8 + r() * 1.3)}" fill="${r() < 0.5 ? '#3a2616' : '#d8bc94'}" opacity="0.6"/>`; } }
  C.raw(`<g filter="url(#${fid})">${body}</g>${ridges}${specks}`);
  // the rim: the clay's thickness along the lower edge, seen where it faces us, lit hot from the fire under it
  { const L = [], L2 = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40; L.push(P(pt(a, 0))); L2.push(P(pt(a, 0, 0.9))); }
    C.raw(`<path d="${D(L)}" fill="none" stroke="${S.EMBER_HOT}" stroke-width="10" opacity="${f(0.45 * glow)}" filter="url(#eyb6)"/><path d="${D(L)}" fill="none" stroke="#140a06" stroke-width="4" stroke-linecap="round"/><path d="${D(L.map(q => [q[0], q[1] - 3.5]))}" fill="none" stroke="#e8a060" stroke-width="2" opacity="${f(0.8 * glow)}"/>`); }
  // the holes: each cut through the wall. The hole's mouth on the surface (a circle in the tangent plane), the far
  // side of its cut seen through it (the wall's thickness, lit by the fire inside), the dark beyond, the glow round it
  const holes = []; const rh = R * 0.075;
  for (const [bf, n] of rows) for (let i = 0; i < n; i++) { const a = Math.PI * (i + 0.5) / n, b = bf * Math.PI / 2, q = pt(a, b), nn = v3.norm(v3.sub(q, o)), vis = cam.towards(nn); if (vis < 0.12) continue;
    const t1 = v3.norm(v3.cross(nn, [0, 1, 0])), t2 = v3.norm(v3.cross(t1, nn)), ring = (k, dep) => { const out = []; for (let m = 0; m < 14; m++) { const th = 2 * Math.PI * m / 14; out.push(P(v3.add(v3.add(q, v3.mul(nn, -dep)), v3.add(v3.mul(t1, Math.cos(th) * rh * k), v3.mul(t2, Math.sin(th) * rh * k))))); } return out; };
    const mouth = ring(1, 0), inner = ring(1, R * 0.12), pc = P(q), hid = 'ch' + C.id_();
    C.def(`<clipPath id="${hid}"><path d="${D(mouth, true)}"/></clipPath>`);
    C.raw(`<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(rh * cam.s * 2.6)}" fill="${S.EMBER_HOT}" opacity="${f(0.38 * glow)}" filter="url(#eyb6)"/>`
      + `<path d="${D(mouth, true)}" fill="${glow ? S.EMBER : '#2a1a10'}"/><g clip-path="url(#${hid})"><path d="${D(inner, true)}" fill="${glow ? '#ffd08a' : '#1a0c06'}"/><path d="${D(inner.map(p2 => [p2[0], p2[1] + rh * cam.s * 0.5]), true)}" fill="${glow ? S.EMBER_HOT : '#1a0c06'}"/></g>`
      + `<path d="${D(mouth, true)}" fill="none" stroke="#140a06" stroke-width="2"/>`); holes.push(pc); }
  // the strap handle: a loop of clay luted on down the hood's front (along a meridian, so it stands out as an arch)
  const ha = Math.PI / 2 - 0.12, h0 = pt(ha, 0.34 * Math.PI / 2), h1 = pt(ha, 0.86 * Math.PI / 2), hmid = pt(ha, 0.6 * Math.PI / 2), nh = v3.norm(v3.sub(hmid, o)), hm = v3.add(hmid, v3.mul(nh, R * 0.34));
  const loop = [h0, v3.add(pt(ha, 0.4 * Math.PI / 2), v3.mul(v3.norm(v3.sub(pt(ha, 0.4 * Math.PI / 2), o)), R * 0.26)), hm, v3.add(pt(ha, 0.8 * Math.PI / 2), v3.mul(v3.norm(v3.sub(pt(ha, 0.8 * Math.PI / 2), o)), R * 0.26)), h1].map(P), LP = CK.catmull(loop, 6), ld = D(LP);
  C.raw(`<path d="${ld}" fill="none" stroke="#140a06" stroke-width="${f(R * cam.s * 0.15)}" stroke-linecap="round"/><path d="${ld}" fill="none" stroke="${CLAY.mid}" stroke-width="${f(R * cam.s * 0.1)}" stroke-linecap="round"/><path d="${D(LP.slice(3, -3).map(q => [q[0] - 1.5, q[1] - 1.5]))}" fill="none" stroke="#e0c098" stroke-width="2.2" opacity="0.6" stroke-linecap="round"/><path d="${D(LP.slice(4, -4).map(q => [q[0] + 2, q[1] + 2]))}" fill="none" stroke="#2a1608" stroke-width="2.4" opacity="0.5" stroke-linecap="round"/>`);
  for (const q of [loop[0], loop[4]]) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(R * cam.s * 0.09)}" ry="${f(R * cam.s * 0.06)}" fill="${CLAY.mid}" stroke="#140a06" stroke-width="2"/>`);
  const rim = []; for (let i = 0; i <= 20; i++) rim.push(P(pt(Math.PI * i / 20, 0)));
  return { handle: P(hm), rim, holes, crown: P(pt(ha, Math.PI / 2 * 0.98)), front: P(pt(Math.PI / 2, 0)), pt, o };
}

// ==== Hexweaver helpers, copied from parts_hx.js (2026-12-11) so this batch does not depend on another batch's file.
// The hexweaver rig draws each arm and leg as one outline split at the joint, so R.bbox on her forearm and thighs is
// Infinity: fists come from the wrist joints (HX.fist), the forearm's outline from HX.forearm, arms are solved by HX.reach
// on the wrist joint; HX.lit is the single-pass lit-prop filter; HX.pin pins a cut-out by its own pixels.
const HX = (() => { const fs = require('fs');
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
const OBJ = '/home/claude/ostium/build/emblem2/_objcut/', OWN = __dirname + '/hx_obj/';   // reads hx's cleaned cut-outs (read only)
const META = JSON.parse(fs.readFileSync(OBJ + 'meta.json', 'utf8'));
const fileOf = id => (fs.existsSync(OWN + id + '.png') && HAVE.includes(id) ? OWN : OBJ) + id + '.png';
const HAVE = ['pass_it_on', 'bloodletting', 'ring_the_bell', 'glint', 'blood_price', 'twist_the_pin', 'whispered_name', 'hags_finger', 'take_the_rot', 'bad_tidings', 'tithe_of_blood'];   // the ones clean.py has made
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
const feats = id => JSON.parse(fs.readFileSync(`${__dirname}/../../../trace/ey__${id}.json`, "utf8"));   // this batch's traces carry its prefix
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

return { reachPick, stool, blank, cracks, glint, splinter, clapperRod, clapperBall, toll, litDef, lit, CLS, probe, draw, fist, reach, forearm, pin, pinAt, pinPlan, inPin, feats, tr, region, line, point, thread, knot, fray, foeSpan, hexCord, bloodRun, gash, ROT, inside, centroid, deg, norm, lerp, D, f4, META }
})();

// ==== Hexweaver exhaust cards (ey, part B)
// a dark floor for a foe line to stand on: flagstones going back to a horizon at y0, fading into the dark; y1 = the
// front edge (the frame's foot). Lit faintly from the card's light.
function floor(C, y0 = 470, { vp = [560, 300], op = 0.8, col = '#3a3040' } = {}) { const gid = 'fl' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.35" stop-color="${col}" stop-opacity="${f(op * 0.7)}"/><stop offset="1" stop-color="${col}" stop-opacity="${op}"/></linearGradient>`);
  let s2 = ''; for (const x of [-600, -250, 100, 450, 800, 1150, 1500]) { const t = (y0 + 10 - vp[1]) / (612 - vp[1]), xa = vp[0] + (x - vp[0]) * t; s2 += `M${f(xa)},${f(y0 + 10)}L${f(x)},612`; }
  for (const y of [y0 + 26, y0 + 62, y0 + 112]) s2 += `M0,${f(y)}L1120,${f(y)}`;
  // the joint lines fade in with the floor's own tone, so no ruled line marks the horizon (Cole, 2026-12-17)
  const mid = 'flm' + C.id_(), mg = 'flmg' + C.id_();
  C.def(`<linearGradient id="${mg}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y0)}" x2="0" y2="${f(y0 + Math.max(80, (612 - y0) * 0.5))}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="${f(y0 - 2)}" width="1120" height="${f(616 - y0)}"><rect x="0" y="${f(y0 - 2)}" width="1120" height="${f(616 - y0)}" fill="url(#${mg})"/></mask>`);
  C.raw(`<rect x="0" y="${f(y0)}" width="1120" height="${f(612 - y0)}" fill="url(#${gid})"/><path d="${s2}" stroke="#120c14" stroke-width="2" opacity="0.45" fill="none" mask="url(#${mid})"/>`); }
// ash poured in a line on the floor: a low lumpy ridge of grey ash along pts (card points), lit along its top, dark
// along its foot, thin at its ends; dots of clinker and flecks in it
function ashLine(C, pts, w = 10, { lit = '#b4b8be', seed = 3 } = {}) { const r = Kit.rng(seed * 59 + 1), q = CK.catmull(pts, 6), n = q.length, lm = S.lumps(r, n, 9), A = [], B = [];
  for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]) || 1, nn = [-d[1] / L, d[0] / L], t = i / (n - 1), taper = Math.min(1, t * 6, (1 - t) * 6), ww = w * (0.75 + 0.5 * lm[i]) * (0.4 + 0.6 * taper), up = nn[1] < 0 ? nn : [-nn[0], -nn[1]];
    A.push([q[i][0] + up[0] * ww * 0.5, q[i][1] + up[1] * ww * 0.5 - ww * 0.35]); B.push([q[i][0] - up[0] * ww * 0.5, q[i][1] - up[1] * ww * 0.5 + ww * 0.12]); }
  C.raw(`<path d="${D(B.map(p => [p[0] + 2, p[1] + 3]))}" fill="none" stroke="#0c080c" stroke-width="${f(w * 0.7)}" opacity="0.45" stroke-linecap="round" filter="url(#eyb2)"/><path d="${D(A.concat(B.slice().reverse()), true)}" fill="${S.ASH}" stroke="#1a1410" stroke-width="1.8" stroke-linejoin="round"/><path d="${D(B.map((p, i) => [p[0] * 0.6 + A[i][0] * 0.4, p[1] * 0.6 + A[i][1] * 0.4]))}" fill="none" stroke="#45484e" stroke-width="${f(w * 0.3)}" opacity="0.7" stroke-linecap="round"/><path d="${D(A.slice(2, -2).map(p => [p[0], p[1] + 1.4]))}" fill="none" stroke="${lit}" stroke-width="1.8" opacity="0.85" stroke-linecap="round"/>`);
  let s2 = ''; for (let k = 0; k < n / 9; k++) { const i = Math.floor(r() * n), p = [(A[i][0] + B[i][0]) / 2 + (r() - 0.5) * 3, (A[i][1] + B[i][1]) / 2 + (r() - 0.5) * 2]; s2 += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.8 + r() * 1.2)}" fill="${r() < 0.5 ? '#2a2420' : '#d0d2d6'}" opacity="0.6"/>`; }
  C.raw(s2); return { A, B, q }; }
// a thin stream of ash falling from a (a fist) to b (the floor), loose and drifting a little, a puff where it lands
function ashFall(C, a, b, w = 7, { drift = 10 } = {}) { const r = C.r, pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([a[0] + (b[0] - a[0]) * t + Math.sin(t * 3.1) * drift * t, a[1] + (b[1] - a[1]) * t]); }
  C.raw(CK.drybrush(r, pts, w, '#9a9ca2', { dry: 0.8, op: 0.85, body: false, bristles: 5 }) + CK.drybrush(r, pts.map(p => [p[0] - 1.5, p[1]]), w * 0.45, '#d4d6da', { dry: 0.9, op: 0.6, body: false, bristles: 3 }));
  for (let k = 0; k < 6; k++) { const t = 0.2 + r() * 0.75, p = pts[Math.round(t * 8)]; C.raw(`<circle cx="${f(p[0] + (r() - 0.5) * w * 2.4)}" cy="${f(p[1] + (r() - 0.5) * 8)}" r="${f(0.9 + r() * 1.4)}" fill="#b4b8be" opacity="0.8"/>`); }
  smoke(C, [[b[0] - 4, b[1] - 4], [b[0] + 10, b[1] - 16], [b[0] + 26, b[1] - 24]], 10, { col: '#8e9196', shade: '#3e4046', op: 0.5 }); return pts; }
// the Hex mark on a foe (a knotted cord round its neck under its hood, made as HX.hexCord makes it) burning out: the
// cord charred black-brown, a broken ember line along it, a thread of smoke off the knot
function charCord(C, F, { w = 7, smokeUp = 70 } = {}) { const H = 600 * F.s, y = F.collar ? F.collar[1] + 0.012 * H : F.head[1] + 0.16 * H, sp = HX.foeSpan(F, y); if (!sp) return null;
  const x0 = sp[0] - 2, x1 = sp[1] + 2, sag = 0.022 * H, fr = F.facing < 0 ? 0.3 : 0.7, kx = x0 + (x1 - x0) * fr;
  const pts = [[x0, y - sag * 0.4], [x0 + (x1 - x0) * 0.25, y + sag * 0.7], [(x0 + x1) / 2, y + sag], [x0 + (x1 - x0) * 0.75, y + sag * 0.7], [x1, y - sag * 0.4]];
  const cid = 'cc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`);
  const CH = { col: '#2e241c', dark: '#120c08', lite: '#6a5848' };
  C.raw(`<g clip-path="url(#${cid})">`); const Pp = S.rope(C, pts, w, CH);
  let s2 = ''; for (let i = 2; i < Pp.length - 3; i += 2) if ((i * 7) % 5 > 1) s2 += `M${f(Pp[i][0])},${f(Pp[i][1] + w * 0.3)}L${f(Pp[i + 1][0])},${f(Pp[i + 1][1] + w * 0.3)}`;
  C.raw(`<path d="${s2}" stroke="${S.EMBER_HOT}" stroke-width="3.4" opacity="0.5" filter="url(#eyb2)"/><path d="${s2}" stroke="${S.EMBER}" stroke-width="1.8" stroke-linecap="round"/></g>`);
  const ky = y + sag * (1 - Math.pow(Math.abs(fr - 0.5) * 2, 2) * 0.3), tail = [[kx, ky], [kx - 3 * F.facing, ky + 0.03 * H], [kx + 2 * F.facing, ky + 0.062 * H]];
  S.rope(C, tail, w * 0.8, CH); HX.fray(C, tail[2], 90, w * 1.4, { col: '#4a3a2c' }); HX.knot(C, [kx, ky], w * 1.25, -8, { col: '#2e241c', dark: '#0c0806', lite: '#6a5848' });
  C.raw(`<circle cx="${f(kx)}" cy="${f(ky)}" r="3" fill="${S.EMBER_HOT}"/><circle cx="${f(kx)}" cy="${f(ky)}" r="12" fill="${S.EMBER_HOT}" opacity="0.4" filter="url(#eyb6)"/>`);
  if (smokeUp) smoke(C, [[kx, ky - 6], [kx - 10 * F.facing, ky - smokeUp * 0.5], [kx + 6 * F.facing, ky - smokeUp]], 9, { op: 0.45 });
  return { y, x0, x1, knot: [kx, ky] }; }

// ---- small burnt things laid as grave goods (each drawn in its own frame and set with P.at)
// a horn comb, charred at one end: its spine a rounded bar, its teeth cut unevenly, two snapped; L long
function comb(C, c, ang = 0, L = 70) { P.at(C, c, ang, L / 70, C2 => { const r = C2.r, H = 26;
  let teeth = ''; for (let i = 0; i < 15; i++) { const x = -32 + i * 4.6, l = (i === 4 || i === 11) ? 5 : 15 + (r() - 0.5) * 3; teeth += `M${f(x)},0L${f(x + 0.6)},${f(l)}`; }
  C2.raw(`<path d="${teeth}" stroke="#140a06" stroke-width="4.4" stroke-linecap="round"/><path d="${teeth}" stroke="#9a7a52" stroke-width="2.4" stroke-linecap="round"/>`);
  C2.raw(`<path d="M-36,2C-38,-8 -30,-12 -20,-12L22,-12C32,-12 38,-8 36,2Z" fill="#a8885c" stroke="#140a06" stroke-width="2.6" stroke-linejoin="round"/><path d="M-30,-8L28,-8" stroke="#e0c89a" stroke-width="1.8" opacity="0.7"/>`);
  // the burnt end: char over the right third, a broken ember line along its edge
  C2.raw(`<path d="M10,-12L22,-12C32,-12 38,-8 36,2L34,18L28,16L22,18L16,15L12,2Z" fill="${S.CHAR}" opacity="0.92"/><path d="M12,-11L14,0L13,14" fill="none" stroke="${S.EMBER}" stroke-width="1.8" stroke-dasharray="5 3"/>`); }); }
// a small turned cup, cracked down its side and blackened at the lip; base = the middle of its foot, h tall
function cup(C, base, h = 50) { P.at(C, base, 0, h / 50, C2 => {
  C2.raw(`<ellipse cx="0" cy="0" rx="15" ry="4" fill="#000" opacity="0.4"/>`);
  C2.cel('M-14,0L-12,-6L-17,-12C-22,-30 -22,-44 -20,-50L20,-50C22,-44 22,-30 17,-12L12,-6L14,0Z', '#7a5e44', { w: 2.6, shadow: 'M6,-50L20,-50C22,-44 22,-30 17,-12L12,-6L14,0L6,0Z', sh: 'rgba(20,10,4,0.5)', hatch: 0.2, tone: 0.15 });
  C2.raw(`<ellipse cx="0" cy="-50" rx="20" ry="5.5" fill="#1a120c" stroke="#140a06" stroke-width="2"/><path d="M-20,-50C-20,-44 20,-44 20,-50" fill="none" stroke="${S.CHAR}" stroke-width="7" opacity="0.9"/><path d="M-19,-46C-8,-43 8,-43 19,-46" fill="none" stroke="${S.EMBER}" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.9"/>`);
  C2.raw(`<path d="M-4,-50L-1,-40L-6,-31L-2,-22L-5,-13" fill="none" stroke="#140a06" stroke-width="2.4" stroke-linejoin="miter"/><path d="M-3,-50L0,-40L-5,-31L-1,-22" fill="none" stroke="#c8a880" stroke-width="1" transform="translate(1.6,0.8)"/><path d="M-12,-40C-13,-30 -12,-20 -10,-14" fill="none" stroke="#d8bc94" stroke-width="2" opacity="0.6" stroke-linecap="round"/>`); }); }
// a knife burnt black: a short blade, its edge still catching a little light, the wooden grip charred; from the grip's
// butt at a, pointing along ang, L long
function burntKnife(C, a, ang = 0, L = 110) { P.at(C, a, ang, L / 110, C2 => {
  C2.raw(`<path d="M0,-5L40,-6L42,7L0,6Z" fill="#3a2a1e" stroke="#140a06" stroke-width="2.4" stroke-linejoin="round"/><path d="M4,-2L38,-3" stroke="#6a5440" stroke-width="1.4"/><path d="M12,-6L14,7M26,-6L28,7" stroke="${S.EMBER}" stroke-width="1.2" opacity="0.8"/>`);
  C2.raw(`<path d="M42,-9L46,-9L46,10L42,10Z" fill="#2a2420" stroke="#140a06" stroke-width="2"/><path d="M46,-6L104,-2Q110,0 108,2L46,7Z" fill="#2c2a2a" stroke="#0c0a0a" stroke-width="2.4" stroke-linejoin="round"/><path d="M48,5L106,1.5" stroke="#8a8a90" stroke-width="1.4" opacity="0.8"/><path d="M52,-3L96,-1" stroke="#4a4648" stroke-width="2" opacity="0.7"/>`); }); }

// a rushlight in its iron nip, held by its stem: a forged iron rod (lit edge, shadow edge) from below the fist up to a
// pair of jaws (one fixed, one a hinged lever with a knob) that pinch a peeled rush at its middle; the rush slants
// across, its upper end burning with a small steady flame, its lower end unlit and pale. g = the grip (the fist), up =
// the stem's direction (degrees), L = stem length above the grip. Returns { flame, jaw }.
function rushNip(C, g, up = -84, L = 120, { rush = 150, slant = 38, fs = 1, thick = 1, own = false } = {}) { const a = up * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], at = (t, k = 0) => [g[0] + u[0] * t + n[0] * k, g[1] + u[1] * t + n[1] * k];
  const rod = (p, q, w) => C.raw(`<path d="${D([p, q])}" stroke="#140a06" stroke-width="${f(w + 3.6)}" stroke-linecap="round"/><path d="${D([p, q])}" stroke="#3a3838" stroke-width="${f(w)}" stroke-linecap="round"/><path d="${D([[p[0] - n[0] * w * 0.25, p[1] - n[1] * w * 0.25], [q[0] - n[0] * w * 0.25, q[1] - n[1] * w * 0.25]])}" stroke="#8a8888" stroke-width="${f(Math.max(1, w * 0.3))}" stroke-linecap="round"/>`);
  rod(at(-40), at(L), 7); C.raw(`<circle cx="${f(at(-44)[0])}" cy="${f(at(-44)[1])}" r="7" fill="#2a2828" stroke="#140a06" stroke-width="2.4"/>`);
  // the jaws: a fixed jaw on the stem's top, a lever pivoted beside it with a ball counterweight
  const J = at(L), ra = (up + 90 - slant) * Math.PI / 180, ru = [Math.cos(ra), Math.sin(ra)], r0 = [J[0] - ru[0] * rush * 0.42, J[1] - ru[1] * rush * 0.42], r1 = [J[0] + ru[0] * rush * 0.58, J[1] + ru[1] * rush * 0.58];
  // the rush: a pale pith stick, greasy and dark toward its burning end
  C.raw(`<path d="${D([r0, r1])}" stroke="#140a06" stroke-width="${f(3.6 * thick + 3.4)}" stroke-linecap="round"/><path d="${D([r0, r1])}" stroke="#d8c89a" stroke-width="${f(3.6 * thick)}" stroke-linecap="round"/><path d="${D([lerp(r0, r1, 0.6), r1])}" stroke="#6a5a3a" stroke-width="${f(3.6 * thick)}" stroke-linecap="round"/><path d="${D([lerp(r0, r1, 0.88), r1])}" stroke="${S.CHAR}" stroke-width="${f(3.6 * thick + 0.4)}" stroke-linecap="round"/>`);
  rod(at(L - 18, 6), at(L + 12, 4), 5); rod(at(L - 22, -6), at(L + 14, -10), 5); rod(at(L - 22, -6), at(L - 60, -28), 4);
  C.raw(`<circle cx="${f(at(L - 62, -30)[0])}" cy="${f(at(L - 62, -30)[1])}" r="7.5" fill="#3a3838" stroke="#140a06" stroke-width="2.4"/><circle cx="${f(at(L - 64, -32)[0])}" cy="${f(at(L - 64, -32)[1])}" r="2.4" fill="#9a9898"/><circle cx="${f(at(L - 22, -6)[0])}" cy="${f(at(L - 22, -6)[1])}" r="3.4" fill="#5a5858" stroke="#140a06" stroke-width="1.6"/>`);
  // the flame on the rush's upper end: small, tall, steady; its light round it
  const fl = [r1[0] + ru[0] * 3, r1[1] + ru[1] * 3], k = fs;
  if (own) return { flame: [fl[0], fl[1] - 18 * fs], jaw: J, rushEnd: r1, rushRoot: r0 };   // the card draws the flame itself
  C.raw(`<circle cx="${f(fl[0])}" cy="${f(fl[1] - 14 * k)}" r="${f(80 * k)}" fill="${S.EMBER_HOT}" opacity="0.4" filter="url(#eyb14)"/><circle cx="${f(fl[0])}" cy="${f(fl[1] - 14 * k)}" r="${f(28 * k)}" fill="#ffd890" opacity="0.45" filter="url(#eyb6)"/>`);
  fire(C, [fl[0], fl[1] + 2], 22 * k, 50 * k, { n: 3, drift: 0.05 });
  return { flame: [fl[0], fl[1] - 18 * fs], jaw: J, rushEnd: r1 }; }

// the Pactbound's bone knife, held at g (the middle of its grip, in a fist) and pointing along ang: a grip of bound
// cord, a knuckle-bone pommel, a long blade ground from a shank bone (ivory with darker grain, a ground edge that
// catches the light, a fine point). L = grip middle to point. Returns { tip }
function boneKnife(C, g, ang = 0, L = 170) { P.at(C, g, ang, L / 170, C2 => {
  C2.raw(`<path d="M-44,-9C-52,-12 -58,-4 -54,2C-58,8 -50,14 -43,9Z" fill="#d8ccac" stroke="#140a06" stroke-width="2.4"/><path d="M-50,-5C-48,-8 -45,-8 -43,-6" stroke="#fff6e0" stroke-width="1.4" fill="none"/>`);
  C2.raw(`<path d="M-44,-8L24,-8L24,8L-44,8Z" fill="#6a5034" stroke="#140a06" stroke-width="2.4"/>`);
  let w = ''; for (let x = -40; x < 22; x += 6) w += `M${x},-8L${x + 4},8`; C2.raw(`<path d="${w}" stroke="#2a1a0c" stroke-width="1.6"/><path d="M-42,-5L22,-5" stroke="#a08060" stroke-width="1.4" opacity="0.7"/>`);
  C2.raw(`<path d="M24,-11C30,-12 34,-10 36,-8L168,-1Q172,0 168,2L36,9C32,11 28,12 24,10Z" fill="#e0d4b4" stroke="#140a06" stroke-width="2.6" stroke-linejoin="round"/><path d="M38,6L166,1.4" stroke="#fffaf0" stroke-width="2" opacity="0.9"/><path d="M40,-5L150,-1.5" stroke="#9a8a6a" stroke-width="2.4" opacity="0.6"/><path d="M60,-3L84,-2M100,-2L118,-1.4" stroke="#7a6a4a" stroke-width="1.2" opacity="0.7"/>`); });
  const a = ang * Math.PI / 180; return { tip: [g[0] + Math.cos(a) * L, g[1] + Math.sin(a) * L] }; }
// a black tallow candle on an iron pricket stand on the floor: the stand's three feet and its drip pan, the candle a
// thick black column (lit edge on the light's side, guttered top, black wax run down it and pooled in the pan), the
// wick and its flame (the game's fire). base = the middle of the stand's feet on the floor; H = candle height.
function tallow(C, base, H = 150, { W = 50, stand = 70, flameH = 70 } = {}) { const [x, y] = base, top = y - stand - H, pan = y - stand;
  C.raw(`<ellipse cx="${f(x)}" cy="${f(y + 2)}" rx="${f(W * 1.3)}" ry="9" fill="#000" opacity="0.45" filter="url(#eyb6)"/>`);
  for (const [dx, k] of [[-W * 1.1, 1], [W * 1.1, 1], [W * 0.2, 0.7]]) C.raw(`<path d="M${f(x)},${f(pan + 8)}L${f(x + dx)},${f(y - (1 - k) * 8)}" stroke="#140a06" stroke-width="8" stroke-linecap="round"/><path d="M${f(x)},${f(pan + 8)}L${f(x + dx)},${f(y - (1 - k) * 8)}" stroke="#3a3636" stroke-width="4" stroke-linecap="round"/>`);
  C.raw(`<path d="M${f(x - 5)},${f(pan)}L${f(x - 5)},${f(y - 20)}L${f(x + 5)},${f(y - 20)}L${f(x + 5)},${f(pan)}Z" fill="#3a3636" stroke="#140a06" stroke-width="2.4"/>`);
  C.raw(`<ellipse cx="${f(x)}" cy="${f(pan + 4)}" rx="${f(W * 0.95)}" ry="10" fill="#2e2c2c" stroke="#140a06" stroke-width="2.6"/><ellipse cx="${f(x)}" cy="${f(pan + 1)}" rx="${f(W * 0.8)}" ry="6" fill="#141012"/>`);
  // the candle: a guttered column; runs of wax down it; the pooled wax in the pan
  const hw = W / 2, body = `M${f(x - hw)},${f(pan)}L${f(x - hw + 2)},${f(top + 8)}L${f(x - hw * 0.5)},${f(top + 2)}L${f(x - 4)},${f(top + 10)}L${f(x + hw * 0.4)},${f(top + 4)}L${f(x + hw - 1)},${f(top + 12)}L${f(x + hw)},${f(pan)}Z`;
  C.cel(body, '#262224', { w: 3.4, shadow: `M${f(x + hw * 0.3)},${f(top + 6)}L${f(x + hw)},${f(top + 12)}L${f(x + hw)},${f(pan)}L${f(x + hw * 0.3)},${f(pan)}Z`, sh: 'rgba(0,0,0,0.5)', hatch: 0, tone: 0.1 });
  C.raw(`<path d="M${f(x - hw + 7)},${f(top + 14)}L${f(x - hw + 8)},${f(pan - 6)}" stroke="#8a8088" stroke-width="3" opacity="0.6" stroke-linecap="round"/>`);
  for (const [dx, l] of [[-hw * 0.6, 0.45], [hw * 0.15, 0.7], [hw * 0.7, 0.3]]) C.raw(`<path d="M${f(x + dx)},${f(top + 8)}L${f(x + dx)},${f(top + 8 + H * l)}" stroke="#140a06" stroke-width="9" stroke-linecap="round"/><path d="M${f(x + dx)},${f(top + 8)}L${f(x + dx)},${f(top + 8 + H * l)}" stroke="#2e2a2c" stroke-width="5.5" stroke-linecap="round"/><path d="M${f(x + dx - 1.4)},${f(top + 10)}L${f(x + dx - 1.4)},${f(top + 6 + H * l)}" stroke="#7a7078" stroke-width="1.4" opacity="0.6"/>`);
  C.raw(`<path d="M${f(x - hw - 6)},${f(pan + 1)}Q${f(x)},${f(pan + 9)} ${f(x + hw + 10)},${f(pan + 2)}L${f(x + hw)},${f(pan - 4)}L${f(x - hw)},${f(pan - 4)}Z" fill="#262224" stroke="#140a06" stroke-width="2"/>`);
  const wick = [x - 2, top + 6]; C.raw(`<path d="M${f(wick[0])},${f(wick[1] + 4)}L${f(wick[0] + 2)},${f(wick[1] - 8)}" stroke="#0c0806" stroke-width="3" stroke-linecap="round"/>`);
  C.raw(`<circle cx="${f(x)}" cy="${f(top - flameH * 0.4)}" r="${f(flameH * 1.3)}" fill="${S.EMBER_HOT}" opacity="0.35" filter="url(#eyb14)"/>`);
  fire(C, [wick[0] + 1, wick[1] - 4], flameH * 0.5, flameH, { n: 3, drift: 0.04 });
  return { flame: [wick[0], wick[1] - flameH * 0.5], wick, top: [x, top] }; }
// the rig's own poppet, drawn alone: its pivot (where the fist holds it, at its feet) at p, turned rot degrees, at
// scale s (her scale). Returns its head's card point.
function poppet(C, p, rot = 0, s = 1, { lit = true } = {}) { const { rigFig } = require('./rig'), R0 = HX.probe({ poppet: rot }, { at: [0, 0], scale: s }), pv = R0.J('poppet');
  const draw = () => rigFig(C, HX.CLS, { poppet: rot }, { at: [p[0] - pv[0], p[1] - pv[1]], scale: s, only: ['poppet'] });
  if (lit) HX.lit(C, draw); else draw();
  const R1 = HX.probe({ poppet: rot }, { at: [p[0] - pv[0], p[1] - pv[1]], scale: s }), pts = R1.pts('poppet'), d = [Math.sin(rot * Math.PI / 180), -Math.cos(rot * Math.PI / 180)];
  const far = pts.reduce((b, q) => ((q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1] > (b[0] - p[0]) * d[0] + (b[1] - p[1]) * d[1] ? q : b));
  return { head: far, pts }; }

// a bonfire on the floor: split logs stacked in a cone (back ones first, each a log with bark, char and its burning
// end), a bed of embers round its foot, the game's fire standing on it. c = the middle of its foot, W wide, H flame tall.
function bonfire(C, c, W = 240, H = 280, { seed = 6 } = {}) { const r = Kit.rng(seed * 131 + 9), apex = [c[0] + 6, c[1] - H * 0.36];
  C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1] - 10)}" rx="${f(W * 1.2)}" ry="${f(H * 0.5)}" fill="${S.EMBER_HOT}" opacity="0.42" filter="url(#eyb14)"/>`);
  // the logs leaning in, back ones first: each from its foot on the floor up to the cone's apex
  const feet = [[-0.42, -10, 1], [0.3, -12, 1], [-0.1, -14, 0.9], [0.48, 2, 0.8], [-0.52, 4, 0.85], [0.12, 8, 0.75]];
  feet.forEach(([u, dy, k], i) => { const a = [c[0] + u * W, c[1] + dy], b = lerp(a, apex, 0.95 * k + (r() - 0.5) * 0.05); log(C, a, b, { w0: 26, w1: 22, burn: 0.55, seed: seed + i }); });
  // the ember bed round the foot
  for (let i = 0; i < 16; i++) { const t = i / 15, p = [c[0] + (t - 0.5) * W * 1.15, c[1] + 6 + Math.sin(t * Math.PI) * 10 + (r() - 0.5) * 6]; S.ember(C, p, 8 + r() * 6, { glow: false }); }
  fire(C, [c[0], c[1] - 20], W * 0.6, H, { n: 5, drift: 0.06 });
  // the near logs' butts in front of the flames, so the stack reads through the fire
  [[-0.36, 14, 0.42], [0.26, 16, 0.4], [0.02, 20, 0.34]].forEach(([u, dy, k], i) => { const a = [c[0] + u * W * 1.1, c[1] + dy], b = lerp(a, apex, k); log(C, a, b, { w0: 28, w1: 26, burn: 0.5, seed: seed + 10 + i }); });
  return { apex, top: [c[0], c[1] - H] }; }

// a tally stick from a to b, w thick: a split hazel rod (bark on its back, the pale split face toward us with its grain),
// square ends, notches cut across its upper edge (each a V: a dark cut face and a pale one). notches = their places
// along it (0..1). Returns { at(t, k): a point (k -1 top edge .. 1 bottom edge), notch(i) }
function tally(C, a, b, w = 16, { notches = [0.2, 0.3, 0.4, 0.5, 0.6], seed = 2, face = '#cdb48a', bark = '#6a5034' } = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], r = Kit.rng(seed * 17 + 3);
  const at = (t, k = 0) => [a[0] + u[0] * L * t + n[0] * k * w / 2, a[1] + u[1] * L * t + n[1] * k * w / 2];
  const top = [], bot = []; for (let i = 0; i <= 12; i++) { const t = i / 12; top.push(at(t, -1 - (r() - 0.5) * 0.12)); bot.push(at(t, 1 + (r() - 0.5) * 0.12)); }
  C.raw(`<path d="${D(top.concat(bot.slice().reverse()), true)}" fill="${face}" stroke="#140a06" stroke-width="2.6" stroke-linejoin="round"/><path d="${D(bot.map((p, i) => lerp(p, top[i], 0.25)))}" fill="none" stroke="${bark}" stroke-width="${f(w * 0.45)}"/><path d="${D(top.map((p, i) => lerp(p, bot[i], 0.2)))}" fill="none" stroke="#f4e4c0" stroke-width="1.6" opacity="0.8"/>`);
  for (let k = 0; k < 3; k++) { const t0 = 0.05 + r() * 0.4; C.raw(`<path d="${D([at(t0, -0.2 + k * 0.2), at(t0 + 0.3 + r() * 0.2, -0.1 + k * 0.2)])}" stroke="#9a8058" stroke-width="1" opacity="0.7"/>`); }
  const nt = []; for (const t of notches) { const p0 = at(t - 0.022, -1.05), p1 = at(t, -0.25), p2 = at(t + 0.022, -1.05); C.raw(`<path d="${D([p0, p1, p2], true)}" fill="#3a2614" stroke="#140a06" stroke-width="1.4" stroke-linejoin="round"/><path d="${D([p1, p2])}" stroke="#e8d4a8" stroke-width="1.6"/>`); nt.push(p1); }
  return { at, notches: nt, u, n }; }
// a thumbprint pressed in blood at c (its long axis along ang): a wet red oval, darker at its rim, the ridges of the
// thumb showing in it as fine curved lines, a little smear where the thumb slid off
function thumbprint(C, c, ang = 0, s = 1) { P.at(C, c, ang, s, C2 => { C2.raw(`<path d="M-11,1C-12,-9 -4,-13 3,-12C10,-11 13,-4 12,3C11,10 4,13 -3,12C-9,11 -12,7 -11,1Z" fill="#7a0e08" stroke="#3a0402" stroke-width="1.4"/><path d="M12,3C16,5 20,6 24,5" stroke="#7a0e08" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`
  + [0.35, 0.55, 0.75, 0.95].map(k => `<path d="M${f(-9 * k)},${f(4 * k)}C${f(-8 * k)},${f(-8 * k)} ${f(8 * k)},${f(-9 * k)} ${f(9 * k)},${f(2 * k)}" fill="none" stroke="#3a0402" stroke-width="1" opacity="0.8"/>`).join('') + `<path d="M-6,-8C-2,-10 3,-10 6,-8" stroke="#e0604a" stroke-width="1.4" fill="none" opacity="0.8"/>`); }); }

// a bundle of notched tally sticks from a to b (card points), bound with a cord at both ends, snapped at fraction t:
// each half bent away from the break (by bend degrees), the sticks' ends at the break jagged and pale (fresh split
// wood, long fibres torn out). Returns { brk: the break point, ends: the broken ends }
function tallyBundle(C, a, b, { t = 0.5, bend = 16, n = 5, w = 13, seed = 4 } = {}) { const r = Kit.rng(seed * 41 + 7), m = lerp(a, b, t), d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], nn = [-u[1], u[0]];
  const rot = (p, c, ang) => { const q = ang * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(q) - y * Math.sin(q), c[1] + x * Math.sin(q) + y * Math.cos(q)]; };
  const ends = []; const brk = [m[0] + nn[0] * w * 0.6, m[1] + nn[1] * w * 0.6];
  for (const [side, ang] of [[-1, -bend], [1, bend]]) { for (let i = 0; i < n; i++) { const k = (i / (n - 1) - 0.5) * 2, off = k * w * (n - 1) * 0.42, gap = 6 + r() * 8;
      const p0 = side < 0 ? a : b, p1 = [m[0] - side * u[0] * gap, m[1] - side * u[1] * gap];
      const A = rot([p0[0] + nn[0] * off, p0[1] + nn[1] * off], brk, ang), B = rot([p1[0] + nn[0] * off, p1[1] + nn[1] * off], brk, ang);
      const T = tally(C, side < 0 ? A : B, side < 0 ? B : A, w, { notches: [0.2, 0.32, 0.44, 0.56, 0.68].map(q => q + (r() - 0.5) * 0.06), seed: seed + i + side * 10 });
      // the split end: pale torn fibres sticking out past the break
      const e = side < 0 ? B : A, dir = [-side * u[0], -side * u[1]]; let fib = '';
      for (let j = 0; j < 4; j++) { const o2 = (j / 3 - 0.5) * w * 0.8, l = 8 + r() * 14, q0 = [e[0] + nn[0] * o2, e[1] + nn[1] * o2], q1 = [q0[0] + dir[0] * l + (r() - 0.5) * 4, q0[1] + dir[1] * l + (r() - 0.5) * 4]; fib += `M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}`; }
      C.raw(`<path d="${fib}" stroke="#140a06" stroke-width="4" stroke-linecap="round"/><path d="${fib}" stroke="#ecdcb4" stroke-width="2" stroke-linecap="round"/>`); ends.push(e); }
    // the cord binding this half near its outer end
    const pa = side < 0 ? a : b, c0 = rot(lerp(pa, m, 0.18), brk, side < 0 ? -bend : bend), half = w * (n - 1) * 0.42 + w * 0.6;
    S.rope(C, [[c0[0] - nn[0] * half, c0[1] - nn[1] * half], [c0[0] + u[0] * 4, c0[1] + u[1] * 4], [c0[0] + nn[0] * half, c0[1] + nn[1] * half]], 6, { res: 6 }); }
  return { brk, ends }; }
// a splinter of wood flying from a toward b: a thin pale shard, sharp at both ends, inked, a short streak behind it
function woodSplinter(C, p, dir, L = 26, w = 5) { const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], n = [-u[1], u[0]], a = [p[0] - u[0] * L / 2, p[1] - u[1] * L / 2], b = [p[0] + u[0] * L / 2, p[1] + u[1] * L / 2];
  C.raw(`<path d="M${f(a[0] - u[0] * 30)},${f(a[1] - u[1] * 30)}L${f(a[0])},${f(a[1])}" stroke="#f0e0c0" stroke-width="2" opacity="0.35" stroke-linecap="round"/><path d="${D([a, [p[0] + n[0] * w * 0.5 - u[0] * 3, p[1] + n[1] * w * 0.5 - u[1] * 3], b, [p[0] - n[0] * w * 0.5 + u[0] * 2, p[1] - n[1] * w * 0.5 + u[1] * 2]], true)}" fill="#d8c49a" stroke="#140a06" stroke-width="1.8" stroke-linejoin="round"/>`); }

// ==== ey, third helper: fine ash, falling ash, and the Pactbound's / Elementalist's props for this batch
// a low, soft heap of fine ash lying on a floor at y from x0 to x1 (crest hgt high, its peak at fraction pk): no
// boulders, no holes. Its crest is a gentle lumpy line (inked lightly and broken: ash has no hard edge), its sides
// thin to nothing along the floor (no line at its foot, only the soft shadow it lies in), its grain is fine flecks and
// a few slide streaks down the slope, and one or two faint ridges show the loads it was laid in. hot = [u0, u1]: where
// it lies thin over live coals, their glow warms it from inside and shows in cracks low on its flank. Returns
// { top (crest, left to right), at(u, d): a point d below the crest at u, clip: a clip-path id of its body }
function ashMound(C, x0, x1, y, hgt, { pk = 0.55, seed = 7, hot = null, ridges = [0.42, 0.7], cracks = 3, lumpy = 0.1, ex = 0.85 } = {}) { const r = Kit.rng(seed * 733 + 11), L = x1 - x0, n = 44, lm = S.lumps(r, n + 1, 4), lm2 = S.lumps(r, n + 1, 11);
  const warp = t => t < pk ? 0.5 * t / pk : 0.5 + 0.5 * (t - pk) / (1 - pk), prof = t => Math.pow(Math.sin(Math.PI * warp(t)), ex);
  const top = []; for (let i = 0; i <= n; i++) { const t = i / n, h = hgt * prof(t) * (1 - lumpy + 2 * lumpy * lm[i]) * (0.92 + 0.16 * lm2[i]); top.push([x0 + L * t, y - h]); }
  top[0] = [x0 - 6, y + 2]; top[n] = [x1 + 6, y + 2];
  const T = CK.catmull(top, 4), base = []; for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([x1 + 6 - (L + 12) * t, y + 2 + Math.sin(t * 9 + seed) * 1.6]); }
  const body = T.concat(base), cid = 'am' + C.id_(), gid = 'ag' + C.id_(), hid = 'ah' + C.id_(), yt = y - hgt;
  C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(yt)}" x2="0" y2="${f(y + 2)}"><stop offset="0" stop-color="#a6a9ae"/><stop offset="0.35" stop-color="#85888d"/><stop offset="0.8" stop-color="#5a5c61"/><stop offset="1" stop-color="#3e4044"/></linearGradient><linearGradient id="${hid}" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(x1)}" y2="0"><stop offset="0" stop-color="#20222a" stop-opacity="0.3"/><stop offset="${f(pk * 0.7)}" stop-color="#20222a" stop-opacity="0"/><stop offset="${f(Math.min(0.97, pk + 0.18))}" stop-color="#20222a" stop-opacity="0.05"/><stop offset="1" stop-color="#20222a" stop-opacity="0.42"/></linearGradient>`);
  // the soft shadow it lies in (no hard line at its foot)
  C.raw(`<ellipse cx="${f((x0 + x1) / 2)}" cy="${f(y + 3)}" rx="${f(L * 0.54)}" ry="${f(Math.max(8, hgt * 0.12))}" fill="#08060a" opacity="0.55" filter="url(#eyb6)"/>`);
  C.raw(`<path d="${D(body, true)}" fill="url(#${gid})"/>`);
  let s2 = `<rect x="${f(x0 - 10)}" y="${f(yt - 10)}" width="${f(L + 20)}" height="${f(hgt + 20)}" fill="url(#${hid})"/>`;
  // the light along its crest: a pale soft band just under the top line, strongest round the peak
  s2 += `<path d="${D(T.slice(Math.round(T.length * 0.1), Math.round(T.length * 0.86)).map(p => [p[0] + 1, p[1] + 5]))}" fill="none" stroke="#d2d5d9" stroke-width="${f(Math.max(5, hgt * 0.09))}" stroke-linecap="round" opacity="0.55" filter="url(#eyb2)"/>`;
  // the loads it was laid in: faint ridges across the slope, a lit lip and a soft shade under it
  for (const u of ridges) { const seg = T.filter(p => Math.abs((p[0] - x0) / L - u) < 0.2).map(p => { const t = (p[0] - x0) / L, k = 1 - Math.abs(t - u) / 0.2; return [p[0], y - (y - p[1]) * (0.5 + 0.18 * (u - 0.5)) - k * 5]; });
    if (seg.length > 3) s2 += `<path d="${D(seg.map(p => [p[0], p[1] + 5]))}" fill="none" stroke="#2c2e33" stroke-width="7" opacity="0.28" filter="url(#eyb6)"/><path d="${D(seg)}" fill="none" stroke="#c2c5ca" stroke-width="1.6" opacity="0.5" stroke-linecap="round"/>`; }
  // the glow of the coals under it, where it is thin
  if (hot) for (let k = 0; k < 6; k++) { const u = hot[0] + (hot[1] - hot[0]) * (k / 5), x = x0 + L * u, yy = y - 4 - r() * hgt * 0.14; s2 += `<ellipse cx="${f(x)}" cy="${f(yy)}" rx="${f(28 + r() * 26)}" ry="${f(10 + r() * 8)}" fill="${S.EMBER}" opacity="${f(0.4 + r() * 0.2)}" filter="url(#eyb14)"/>`; }
  // fine grain: small flecks, pale and dark, never larger than a crumb; and short slide streaks down the slope
  const N = Math.round(L * hgt / 90); for (let j = 0; j < N; j++) { const i = Math.floor(r() * T.length), p = [T[i][0] + (r() - 0.5) * 6, T[i][1] + 3 + Math.pow(r(), 0.8) * (y - T[i][1])], w = 0.5 + r() * 0.9;
    s2 += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(w * 1.5)}" ry="${f(w)}" fill="${r() < 0.6 ? '#cfd2d6' : '#45474c'}" opacity="${f(0.25 + r() * 0.35)}"/>`; }
  for (let j = 0; j < Math.round(L / 26); j++) { const i = 3 + Math.floor(r() * (T.length - 6)), a = T[Math.max(0, i - 2)], b = T[Math.min(T.length - 1, i + 2)], sl = Math.atan2(b[1] - a[1], b[0] - a[0]), dn = sl + (sl < 0 ? -Math.PI / 2 : Math.PI / 2), dir = [Math.cos(sl) * Math.sign(Math.cos(sl)) * (b[1] > a[1] ? 1 : -1), 0];
    const p = [T[i][0], T[i][1] + 14 + r() * 16], l = 10 + r() * 22, dx = (b[1] > a[1] ? 1 : -1) * l * 0.55; s2 += `<path d="M${f(p[0])},${f(p[1])}q${f(dx * 0.5)},${f(l * 0.3)} ${f(dx)},${f(l * 0.75)}" fill="none" stroke="${r() < 0.75 ? '#bfc2c7' : '#5e6065'}" stroke-width="1.1" opacity="0.35" stroke-linecap="round"/>`; }
  C.raw(`<g clip-path="url(#${cid})">${s2}</g>`);
  // the crest, inked lightly and broken
  { let d2 = '', on = true, run = 0; for (let i = 2; i < T.length - 3; i++) { if (--run <= 0) { on = !on || r() < 0.25; run = on ? 4 + Math.floor(r() * 14) : 1 + Math.floor(r() * 3); } if (on) d2 += `M${f(T[i][0])},${f(T[i][1])}L${f(T[i + 1][0])},${f(T[i + 1][1])}`; } C.raw(`<path d="${d2}" fill="none" stroke="#24201e" stroke-width="2" stroke-linecap="round" opacity="0.75"/>`); }
  const out = { top: T, clip: cid, at: (u, d = 0) => { const x = x0 + L * u; let q = T[0]; for (const p of T) if (Math.abs(p[0] - x) < Math.abs(q[0] - x)) q = p; return [q[0], q[1] + d]; } };
  // cracks in its crust low on the thin flank with the fire's light in them; live specks peeping at its foot
  // (each crack follows the heap's contour: a ragged fissure at a fixed height above the floor, so it lies round the heap)
  if (hot) { for (let k = 0; k < cracks; k++) { const u0 = hot[0] + (hot[1] - hot[0]) * (0.1 + 0.8 * k / Math.max(1, cracks - 1)), hh = 0.18 + 0.22 * r(), pts = [];
      for (let i = 0; i <= 5; i++) { const u = u0 + (i / 5 - 0.5) * 0.07, q = out.at(Math.max(0.01, u)), yy = y - (y - q[1]) * hh; pts.push([x0 + L * u, yy + (r() - 0.5) * 3]); } fissure(C, pts, 1.6, { branch: false }); }
    for (let k = 0; k < 7; k++) { const u = hot[0] + (hot[1] - hot[0]) * r(), x = x0 + L * u, yy = y - 2 - r() * 7; glowSpeck(C, [x, yy], 1.4 + r() * 1.6); } }
  return out; }
// a live speck of fire peeping out of ash: an orange point with a hot core and a soft glow (no dark crust: at this size
// crust plates read as dots)
function glowSpeck(C, p, w = 2) { C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(w * 4)}" fill="${S.EMBER_HOT}" opacity="0.35" filter="url(#eyb6)"/><ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(w * 1.3)}" ry="${f(w)}" fill="${S.EMBER}"/><circle cx="${f(p[0] - w * 0.2)}" cy="${f(p[1] - w * 0.2)}" r="${f(w * 0.55)}" fill="${S.EMBER_HOT}"/>`); }
// loose ash falling as powder from an edge (card points a..b, the lip it pours over) to the ground at y: a curtain of
// soft grey strands that widen and thin as they fall, fine specks round them, thickest at the lip, and a low cloud of
// dust where it lands (short: it is a puff, not a plume). drift = how far it leans as it falls (px, + = right)
function powder(C, a, b, y, { drift = 14, n = 7, w = 9, seed = 3, cloud = 1 } = {}) { const r = Kit.rng(seed * 211 + 5); let s2 = '';
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, p = lerp(a, b, t), H = y - p[1], d = drift * (0.6 + 0.8 * r()), pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([p[0] + d * u * u + Math.sin(u * 5 + k) * 2.2 * u, p[1] + H * u]); }
    const spread = pts.map((q, i) => [q[0] + (t - 0.5) * 30 * Math.pow(i / 8, 1.4), q[1]]);
    s2 += CK.drybrush(r, spread, w * (0.6 + 0.6 * r()), '#9c9fa4', { dry: 1, op: 0.4, body: false, bristles: 3, profile: u => 0.4 + 1.2 * u });
    s2 += CK.drybrush(r, spread.slice(0, 6).map(q => [q[0] - 1.2, q[1]]), w * 0.3, '#d6d8dc', { dry: 1, op: 0.35, body: false, bristles: 2 }); }
  C.raw(`<g opacity="0.95">${s2}</g>`);
  let sp = ''; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k < 110; k++) { const t = r(), p = lerp(a, b, t), H = y - p[1], u = Math.pow(r(), 0.7), q = [p[0] + drift * u * u + (t - 0.5) * 30 * Math.pow(u, 1.4) + (r() - 0.5) * (8 + 34 * u), p[1] + H * u]; sp += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(0.6 + r() * 1.2)}" fill="${r() < 0.7 ? '#c4c7cb' : '#6a6c70'}" opacity="${f(0.35 + 0.4 * (1 - u))}"/>`; }
  C.raw(sp);
  if (cloud) { const m = [(a[0] + b[0]) / 2 + drift, y - 4]; S.smoke(C, [[m[0] - L * 0.4, m[1]], [m[0], m[1] - 10], [m[0] + L * 0.5, m[1] - 4]], 18 * cloud, { col: '#8e9196', shade: '#3e4046', op: 0.45 }); }
  return { land: [(a[0] + b[0]) / 2 + drift, y] }; }

// a library cut-out turned in depth: its long axis (library points a0 -> a1) laid along card direction ang (degrees)
// at scale s, its width across that axis foreshortened by k (1 = flat to us, 0.3 = nearly edge on), as one affine map.
// Card point a0 lands on cp. side = +1 / -1 picks which way its width faces. Returns { at(q), draw(C, o) }
function pinTurn(id, a0, a1, cp, ang, s, k = 0.5, side = 1) { const d = [a1[0] - a0[0], a1[1] - a0[1]], l = Math.hypot(d[0], d[1]), u0 = [d[0] / l, d[1] / l], n0 = [-u0[1], u0[0]];
  const r = ang * Math.PI / 180, U = [Math.cos(r), Math.sin(r)], N = [-U[1] * side, U[0] * side];
  const A = [s * (U[0] * u0[0] + k * N[0] * n0[0]), s * (U[1] * u0[0] + k * N[1] * n0[0]), s * (U[0] * u0[1] + k * N[0] * n0[1]), s * (U[1] * u0[1] + k * N[1] * n0[1])];
  const at = q => { const x = q[0] - a0[0], y = q[1] - a0[1]; return [cp[0] + A[0] * x + A[2] * y, cp[1] + A[1] * x + A[3] * y]; };
  const t = at([0, 0]);
  const draw = (C, { filter = 'url(#fig)' } = {}) => { C._pins = C._pins || {}; const ref = 'pin_' + id, M = META[id];
    if (!C._pins[id]) { C._pins[id] = 1; C.def(`<image id="${ref}" href="data:image/png;base64,${require('fs').readFileSync(OBJ + id + '.png').toString('base64')}" x="0" y="0" width="${M.w}" height="${M.h}"/>`); }
    const m = Math.max(M.w, M.h) * 0.25; C.raw(`<g transform="matrix(${A.map(g4).join(' ')} ${g4(t[0])} ${g4(t[1])})"${filter ? ` filter="${filter}"` : ''}><rect x="${-m}" y="${-m}" width="${M.w + 2 * m}" height="${M.h + 2 * m}" fill="none"/><use href="#${ref}"/></g>`); };
  return { at, draw, A }; }
// a live coal: a lump of charcoal, its crust dark brown and split by glowing seams (no round dark spots: at card size
// those read as eyes), lit hot along its underside where it lies on the fire
function coal(C, p, rr = 14, { seed = 1, glow = true } = {}) { const r = Kit.rng(seed * 977 + Math.round(p[0] * 7 + p[1] * 3)), body = CK.blob(r, p, rr, 9, 0.35, 0.72, (r() - 0.5) * 0.8), cid = 'co' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  if (glow) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1] + rr * 0.3)}" rx="${f(rr * 2.2)}" ry="${f(rr * 1.3)}" fill="${S.EMBER_HOT}" opacity="0.32" filter="url(#eyb6)"/>`);
  const cg = 'cg' + C.id_(); C.def(`<linearGradient id="${cg}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(p[1] - rr)}" x2="0" y2="${f(p[1] + rr * 0.8)}"><stop offset="0" stop-color="#3a2014"/><stop offset="0.55" stop-color="#6a3416"/><stop offset="1" stop-color="${S.EMBER}"/></linearGradient>`);
  let s2 = `<path d="${D(body, true)}" fill="url(#${cg})"/><ellipse cx="${f(p[0] + rr * 0.1)}" cy="${f(p[1] + rr * 0.6)}" rx="${f(rr * 1.2)}" ry="${f(rr * 0.6)}" fill="${S.EMBER}" opacity="0.95" filter="url(#eyb2)"/><ellipse cx="${f(p[0] + rr * 0.1)}" cy="${f(p[1] + rr * 0.85)}" rx="${f(rr * 0.8)}" ry="${f(rr * 0.3)}" fill="${S.EMBER_HOT}" opacity="0.7" filter="url(#eyb2)"/><ellipse cx="${f(p[0] - rr * 0.25)}" cy="${f(p[1] - rr * 0.45)}" rx="${f(rr * 0.55)}" ry="${f(rr * 0.22)}" fill="#7a5a48" opacity="0.55"/>`;
  // the seams: two or three cracks running across the lump, edge to edge, glowing
  let seam = ''; for (let k = 0; k < 3; k++) { const a = r() * Math.PI, c = [p[0] + (r() - 0.5) * rr * 0.6, p[1] + (r() - 0.5) * rr * 0.4], u = [Math.cos(a), Math.sin(a) * 0.7], q0 = [c[0] - u[0] * rr * 1.2, c[1] - u[1] * rr * 1.2], q1 = [c[0] + u[0] * rr * 1.2, c[1] + u[1] * rr * 1.2], m = [c[0] + (r() - 0.5) * rr * 0.4, c[1] + (r() - 0.5) * rr * 0.3];
    seam += `M${f(q0[0])},${f(q0[1])}L${f(m[0])},${f(m[1])}L${f(q1[0])},${f(q1[1])}`; }
  s2 += `<path d="${seam}" fill="none" stroke="${S.EMBER_HOT}" stroke-width="${f(rr * 0.32)}" opacity="0.35" filter="url(#eyb2)"/><path d="${seam}" fill="none" stroke="${S.EMBER}" stroke-width="${f(Math.max(1.4, rr * 0.13))}" stroke-linejoin="miter"/><path d="${seam}" fill="none" stroke="${S.EMBER_HOT}" stroke-width="${f(Math.max(0.7, rr * 0.05))}"/>`;
  C.raw(`<g clip-path="url(#${cid})">${s2}</g><path d="${D(body, true)}" fill="none" stroke="#140a06" stroke-width="1.8" stroke-linejoin="round"/>`); }
// a bed of such coals heaped from x0 to x1 on a floor at y (the far ones higher and smaller), glowing between them
function coals(C, x0, x1, y, { size = 15, rows = 2, seed = 2 } = {}) { const r = Kit.rng(seed * 97 + 5), L = x1 - x0;
  C.raw(`<ellipse cx="${f((x0 + x1) / 2)}" cy="${f(y - size * 0.6)}" rx="${f(L * 0.62)}" ry="${f(size * 2.2)}" fill="${S.EMBER_HOT}" opacity="0.5" filter="url(#eyb14)"/><path d="${D([[x0, y], [x0 + L * 0.12, y - size * 1.2], [x1 - L * 0.12, y - size * 1.3], [x1, y]], true)}" fill="${S.EMBER}" opacity="0.85" filter="url(#eyb2)"/>`);
  for (let row = 0; row < rows; row++) { const k = Math.max(3, Math.round(L / (size * 1.5))); for (let i = 0; i < k; i++) { const t = (i + 0.5 + (r() - 0.5) * 0.5) / k, p = [x0 + L * t, y - size * (rows - 1 - row) * 0.8 - Math.sin(Math.PI * t) * size * 0.7 * (rows - row) + (r() - 0.5) * 3], rr = size * (0.75 + r() * 0.45) * (row ? 1 : 0.85); coal(C, p, rr, { seed: i + row * 20, glow: false }); } } }

// one small heap of loose ash standing on the floor at p (the middle of its foot): w half-wide, h high, its footprint
// seen in perspective (k = the floor's squash, ry/rx of a circle on it). A lumpy low dome, pale and lit on top, shaded
// toward its foot, its crest lightly inked; the soft shadow it sits in. Used as the stamp that builds a ridge of ash.
function ashStamp(C, p, w, h, { k = 0.2, r = C.r, warm = 0, grain = 0 } = {}) { const n = 9, top = [], lm = S.lumps(r, n + 1, 2);
  for (let i = 0; i <= n; i++) { const t = i / n, u = t * 2 - 1, hh = h * Math.pow(Math.max(0, 1 - u * u), 0.7) * (0.75 + 0.5 * lm[i]); top.push([p[0] + u * w, p[1] - hh]); }
  const T = CK.catmull(top, 3), foot = []; for (let i = 0; i <= 6; i++) { const u = 1 - i / 3; foot.push([p[0] + u * w, p[1] + Math.sqrt(Math.max(0, 1 - u * u)) * w * k * 0.6]); }
  const body = T.concat(foot.slice(1, -1)), gid = 'as' + C.id_();
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(p[1] - h)}" x2="0" y2="${f(p[1] + w * k * 0.6)}"><stop offset="0" stop-color="${warm ? '#b8a898' : '#abaeb3'}"/><stop offset="0.55" stop-color="${warm ? '#8a7a70' : '#7c7f84'}"/><stop offset="1" stop-color="#46484d"/></linearGradient>`);
  if (grain) { let g = `<g filter="url(#eyb2)"><path d="${D(body, true)}" fill="url(#${gid})"/></g>`; const ys = body.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let j = 0; j < grain; j++) { const u = (r() * 2 - 1), x = p[0] + u * w * 0.95, top = p[1] - h * Math.pow(Math.max(0, 1 - u * u), 0.7), v = r(), yy = top + (y1 - top) * v + (r() < 0.12 ? -r() * 3 : 0), z = 0.7 + Math.pow(r(), 2) * 2.2;
      g += `<ellipse cx="${f(x)}" cy="${f(yy)}" rx="${f(z)}" ry="${f(z * 0.7)}" fill="${v < 0.3 ? (r() < 0.5 ? '#b0b3b8' : '#94979c') : v < 0.7 ? (r() < 0.5 ? '#8c8f94' : '#6c6f74') : (r() < 0.6 ? '#4a4c51' : '#7a7d82')}" opacity="0.85"/>`; } return g; }
  return `<path d="${D(body, true)}" fill="url(#${gid})"/><path d="${D(T.slice(2, -2).map(q => [q[0], q[1] + 1.6]))}" fill="none" stroke="#d4d7db" stroke-width="1.6" opacity="0.75" stroke-linecap="round"/><path d="${D(T.slice(1, -1))}" fill="none" stroke="#24201e" stroke-width="1.3" opacity="${f(0.35 + 0.3 * r())}" stroke-linecap="round"/>`; }
// a ring of ash poured on the floor round centre c (rx, ry: the ring's middle line as the floor shows it): a low,
// heaped, broken ridge of loose ash. Each unbroken run of it is one ribbon: its top is the crest (the middle line
// lifted by a height that swells and sinks in soft lumps, low at the run's ends), its foot is the middle line let down
// by the ridge's half-width as the floor shows it, so the near half shows its outer slope and the far half its inner
// one. Pale and lit along the crest, shaded toward the foot, lightly inked along the crest only, lying in a soft
// shadow, fine grain in it, a few specks still alight, powder scattered either side. It runs from angle a0 (radians,
// 0 = right, pi/2 = toward us) on round to a1; gaps = [t0, t1] stretches (0..1 of that run) where the pour skipped.
// Returns { at(a), k, draw(part): 'back' (the far half, drawn before whatever stands in the ring) or 'front' }
function ashRing(C, c, rx, ry, a0, a1, { w = 16, h = 13, gaps = [], seed = 3, specks = 6, persp = 0.18 } = {}) { const r = Kit.rng(seed * 331 + 17), k = ry / rx, at = a => [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry];
  // the runs between the gaps (as fractions of a0..a1)
  const cuts = [0].concat(...gaps.map(g => [g[0], g[1]]), [1]), runs = []; for (let i = 0; i < cuts.length; i += 2) runs.push([cuts[i], cuts[i + 1]]);
  const N = 200, lm = S.lumps(r, N + 1, 9), lm2 = S.lumps(r, N + 1, 23), lmF = S.lumps(r, N + 1, 5);
  // a run split where it crosses the left and right extremes, so each piece lies wholly in the near or far half
  const pieces = []; for (const [t0, t1] of runs) { let cur = []; for (let i = 0; i <= N; i++) { const t = i / N; if (t < t0 || t > t1) continue; const aa = a0 + (a1 - a0) * t, part = Math.sin(aa) < 0 ? 'back' : 'front';
      if (cur.length && cur[0].part !== part) { pieces.push(cur); cur = [cur[cur.length - 1]].map(q => Object.assign({}, q, { part })); } const e = Math.min(1, (t - t0) * 16, (t1 - t) * 16), sc = 1 + persp * Math.sin(aa);
      cur.push({ t, a: aa, part, ft: 0.6 + 0.9 * lmF[i], p: at(aa), h: h * sc * (0.55 + 0.7 * lm[i]) * (0.75 + 0.5 * lm2[i]) * Math.sqrt(Math.max(0, e)), w: w * sc * (0.6 + 0.4 * Math.sqrt(Math.max(0, e))), e }); }
    if (cur.length) pieces.push(cur); }
  const draw = part => { for (const pc of pieces.filter(q => q[0].part === part && q.length > 2)) { const crest = CK.catmull(pc.map(q => [q.p[0], q.p[1] - q.h]), 3), foot = CK.catmull(pc.map(q => [q.p[0], q.p[1] + q.w * k * q.ft + 1.5]), 3);
      // its round ends: the crest comes down to the floor where a run starts and stops
      const body = crest.concat(foot.slice().reverse()), cid = 'ar' + C.id_(), mid = CK.catmull(pc.map(q => [q.p[0], q.p[1] - q.h * 0.25]), 3);
      C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
      C.raw(`<path d="${D(foot.map(q => [q[0] + 2, q[1] + 2]))}" fill="none" stroke="#08060a" stroke-width="${f(w * k * 2 + 6)}" stroke-linecap="round" opacity="0.4" filter="url(#eyb2)"/>`);
      // its body: soft-edged (powder has no hard outline), shaded toward its foot, lit along its crest
      let s2 = `<path d="${D(body, true)}" fill="#75787d"/><path d="${D(foot.map(q => [q[0], q[1] - 2]))}" fill="none" stroke="#34363b" stroke-width="${f(h * 0.9)}" opacity="0.75" filter="url(#eyb2)"/><path d="${D(crest.map(q => [q[0], q[1] + h * 0.2]))}" fill="none" stroke="#a4a7ac" stroke-width="${f(h * 0.4)}" opacity="0.8" filter="url(#eyb2)"/>`;
      C.raw(`<g filter="url(#eyb2)"><path d="${D(body, true)}" fill="#6a6d72"/></g><g clip-path="url(#${cid})">${s2}</g>`);
      // its grain: crumbs and grains of ash thick along it, pale where the crest takes the light, dark toward the
      // foot, some spilled just past its edges, so its outline is broken grain, not a line
      let g = ''; for (const q of pc) for (let j = 0; j < 9; j++) { const v = r(), spill = r() < 0.18, y0 = q.p[1] - q.h, y1 = q.p[1] + q.w * k * q.ft, yy = spill ? (r() < 0.5 ? y0 - r() * 3 : y1 + r() * 5) : y0 + (y1 - y0) * v, x = q.p[0] + (r() - 0.5) * 7 + (spill ? (r() - 0.5) * 8 : 0), z = 0.7 + Math.pow(r(), 2) * 2.4;
        const col = v < 0.3 ? (r() < 0.5 ? '#b0b3b8' : '#94979c') : v < 0.7 ? (r() < 0.5 ? '#8c8f94' : '#6c6f74') : (r() < 0.6 ? '#4a4c51' : '#7a7d82'); g += `<ellipse cx="${f(x)}" cy="${f(yy)}" rx="${f(z)}" ry="${f(z * 0.7)}" fill="${col}" opacity="${f(spill ? 0.6 : 0.85)}"/>`; }
      C.raw(g);
      for (const q of pc) if (r() < specks / (N * 0.9)) glowSpeck(C, [q.p[0], q.p[1] - q.h * (0.3 + 0.4 * r())], 1.3 + r() * 1.1); }
    // powder strewn either side of this half of the ring
    let sc2 = ''; for (let j = 0; j < 260; j++) { const t = r(), aa = a0 + (a1 - a0) * t; if ((Math.sin(aa) < 0) !== (part === 'back') || gaps.some(g => t > g[0] && t < g[1])) continue; const d = (r() - 0.5) * 2, rr = w * (0.9 + 1.8 * Math.pow(Math.abs(d), 1.8)) * Math.sign(d), p = [c[0] + Math.cos(aa) * (rx + rr), c[1] + Math.sin(aa) * (ry + rr * k)];
      sc2 += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(0.8 + r() * 1.5)}" ry="${f(0.5 + r() * 0.7)}" fill="${r() < 0.7 ? '#9a9da2' : '#5a5c61'}" opacity="${f(0.35 + r() * 0.4)}"/>`; }
    C.raw(sc2); };
  return { at, draw, k }; }

// a tally stick seen big, from a (its butt) to b (its head), w thick: a split hazel rod. Its back edge keeps the bark
// (dark, rough, a few lenticels as short dashes); its split face is pale wood with long grain lines that wander along
// it; its ends are sawn square and show end grain. The notches are cut ACROSS it: each a V bitten into its upper edge,
// its two cut faces (one in shadow, one catching the light), and the knife's groove carried on across the face to the
// bark, incised (dark line, light lower lip). notches = their places along it (0..1); up = +1 if the notched edge is
// the side toward -normal (screen up for a rod lying left to right). Returns { at(t, k), notch(i) }
function tallyStick(C, a, b, w = 28, { notches = [0.5, 0.6, 0.7, 0.8], seed = 2, face = '#d2b88c', bark = '#5e4630', cut = '#3a2614', caps = [1, 1] } = {}) { const r = Kit.rng(seed * 17 + 3), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [-u[1], u[0]]; if (n[1] > 0 || (n[1] === 0 && n[0] < 0)) n = [-n[0], -n[1]];   // n: toward the notched (upper) edge
  const at = (t, k = 0) => [a[0] + u[0] * L * t + n[0] * k * w / 2, a[1] + u[1] * L * t + n[1] * k * w / 2];
  const M = 16, lmA = S.lumps(r, M + 1, 4), lmB = S.lumps(r, M + 1, 5), top = [], bot = [];
  for (let i = 0; i <= M; i++) { const t = i / M; top.push(at(t, 1 + (lmA[i] - 0.5) * 0.12)); bot.push(at(t, -1 - (lmB[i] - 0.5) * 0.14)); }
  // the notches bitten into the top edge: the edge sampled finely, let down into a V round each notch
  const NT = notches.slice().sort(), nw = Math.max(w * 0.2, 5) / L, TE = [];
  for (let i = 0; i <= 160; i++) { const t = i / 160, j = Math.min(M, Math.round(t * M)); let k = 1 + (lmA[j] - 0.5) * 0.12; for (const [ii, tn] of NT.entries()) { const d = Math.abs(t - tn), dep = 0.2 + 0.18 * ((ii * 7) % 3) / 2; if (d < nw) k = Math.min(k, dep + (1 - dep) * d / nw); } TE.push(at(t, k)); }
  const body = TE.concat(bot.slice().reverse()), cid = 'ts' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  C.raw(`<path d="${D(body, true)}" fill="${face}" stroke="#140a06" stroke-width="2.8" stroke-linejoin="round"/>`);
  let s2 = '';
  // form: the face is a flat split, lit evenly, a little darker toward the bark; the bark is a rounded back
  s2 += `<path d="${D(bot.map((p, i) => [p[0] + n[0] * w * 0.17, p[1] + n[1] * w * 0.17]))}" fill="none" stroke="${bark}" stroke-width="${f(w * 0.36)}"/><path d="${D(bot.map((p, i) => [p[0] + n[0] * w * 0.33, p[1] + n[1] * w * 0.33]))}" fill="none" stroke="#2a1a0e" stroke-width="1.6" opacity="0.7"/><path d="${D(bot.map(p => [p[0] + n[0] * w * 0.1, p[1] + n[1] * w * 0.1]))}" fill="none" stroke="#8a6a4a" stroke-width="1.2" opacity="0.6" stroke-dasharray="3 7"/>`;
  s2 += `<path d="${D(top.map(p => [p[0] - n[0] * w * 0.12, p[1] - n[1] * w * 0.12]))}" fill="none" stroke="#f6e6c4" stroke-width="2.2" opacity="0.75"/><path d="${D(bot.map(p => [p[0] + n[0] * w * 0.45, p[1] + n[1] * w * 0.45]))}" fill="none" stroke="#8a6a44" stroke-width="${f(w * 0.2)}" opacity="0.3"/>`;
  // the grain: long lines that wander along the face
  for (let k = 0; k < 6; k++) { const kk = -0.2 + 0.18 * k + (r() - 0.5) * 0.05, t0 = r() * 0.3, t1 = 0.6 + r() * 0.4, pts = []; for (let j = 0; j <= 8; j++) { const t = t0 + (t1 - t0) * j / 8; pts.push(at(t, kk + Math.sin(t * 9 + k) * 0.05)); } s2 += `<path d="${D(CK.catmull(pts, 3))}" fill="none" stroke="#9a7a52" stroke-width="1.1" opacity="0.65"/>`; }
  // a knot in the wood
  { const q = at(0.28 + r() * 0.1, 0.15); s2 += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(w * 0.2)}" ry="${f(w * 0.12)}" transform="rotate(${f(Math.atan2(u[1], u[0]) * 180 / Math.PI)} ${f(q[0])} ${f(q[1])})" fill="#7a5a36" stroke="#3a2614" stroke-width="1.2"/>`; }
  // the notches carried across the face as knife grooves (dark cut, light lower lip), each V's two faces
  for (const t of NT) { const g0 = at(t, 0.2), g1 = at(t + (r() - 0.5) * 0.004, -0.62); s2 += `<path d="${D([g0, g1])}" stroke="#24140a" stroke-width="${f(Math.max(2.4, w * 0.11))}" stroke-linecap="round"/><path d="${D([g0, g1].map(p => [p[0] + u[0] * 2.2, p[1] + u[1] * 2.2]))}" stroke="#f2dcb0" stroke-width="1.3" opacity="0.85"/>`;
    s2 += `<path d="${D([at(t - nw * 0.9, 0.98), at(t, 0.24)])}" stroke="#2a1a0c" stroke-width="2.2" opacity="0.8"/><path d="${D([at(t, 0.24), at(t + nw * 0.9, 0.98)])}" stroke="#f6e2b8" stroke-width="1.6" opacity="0.9"/>`; }
  C.raw(`<g clip-path="url(#${cid})">${s2}</g>`);
  // the sawn ends: end grain (rings) on the head, the butt hidden in the fist usually
  for (const [e, sg] of [[b, 1], [a, -1]]) { if (!caps[sg > 0 ? 1 : 0]) continue; const c = [e[0] - u[0] * 1, e[1] - u[1] * 1], ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
    C.raw(`<g transform="translate(${f(c[0])},${f(c[1])}) rotate(${f(ang)})"><ellipse cx="0" cy="0" rx="${f(w * 0.18)}" ry="${f(w * 0.52)}" fill="#c4a476" stroke="#140a06" stroke-width="2.2"/><ellipse cx="0" cy="${f(w * 0.08 * -sg)}" rx="${f(w * 0.09)}" ry="${f(w * 0.28)}" fill="none" stroke="#8a6a44" stroke-width="1"/></g>`); }
  return { at, u, n, L, notch: i => at(NT[i], 0.2) }; }

// a thumbprint pressed in wet blood at c, its long axis along ang (degrees), len long: an oval a third longer than wide,
// filled thin (the wood shows through toward its edge), its ridges a whorl of broken curved lines, darker where the
// blood pooled at its heel, a highlight on the wet, and the smear where the thumb slid off at its tip
function bloodPrint(C, c, ang = 0, len = 26, { seed = 5 } = {}) { const r = Kit.rng(seed * 61 + 7), a = len / 2, b = a * 0.62, cid = 'bp' + C.id_();
  P.at(C, c, ang, 1, C2 => { C.def(`<clipPath id="${cid}"><ellipse cx="0" cy="0" rx="${f(a)}" ry="${f(b)}"/></clipPath>`);
    let s2 = `<ellipse cx="0" cy="0" rx="${f(a)}" ry="${f(b)}" fill="#a81a0e" opacity="0.55"/><ellipse cx="${f(-a * 0.4)}" cy="${f(b * 0.1)}" rx="${f(a * 0.55)}" ry="${f(b * 0.8)}" fill="#6a0806" opacity="0.5"/>`;
    // the ridges: a loop, as a thumb leaves it: nested arches rising toward its tip round a core near its middle, and
    // across its heel the ridges run nearly straight; each line broken in places
    const line = pts => { let d = '', on = true, run = 2; for (let i = 0; i < pts.length - 1; i++) { if (--run <= 0) { on = !on || r() < 0.35; run = on ? 3 + Math.floor(r() * 6) : 1; } if (on) d += `M${f(pts[i][0])},${f(pts[i][1])}L${f(pts[i + 1][0])},${f(pts[i + 1][1])}`; } return d; };
    let d = ''; for (let k = 0; k < 6; k++) { const ka = a * (0.22 + 0.16 * k), kb = b * (0.2 + 0.15 * k), pts = []; for (let i = 0; i <= 16; i++) { const t = Math.PI * (0.5 + i / 16); pts.push([a * 0.1 + Math.cos(t + Math.PI / 2) * kb * 1.05, -Math.sin(t + Math.PI / 2) * ka * 0 + Math.cos(t) * 0]); } }
    for (let k = 0; k < 7; k++) { const rr = 0.18 + 0.14 * k, pts = []; for (let i = 0; i <= 18; i++) { const t = -Math.PI / 2 + Math.PI * i / 18; pts.push([a * 0.05 + Math.cos(t) * a * rr * 1.15, Math.sin(t) * b * rr]); } d += line(pts); }
    for (let k = 0; k < 4; k++) { const y = -b * 0.75 + b * 0.5 * k, pts = []; for (let i = 0; i <= 10; i++) { const x = -a + a * 1.05 * i / 10; pts.push([x, y + Math.sin(i / 10 * Math.PI) * b * 0.08]); } d += line(pts); }
    s2 += `<path d="${d}" fill="none" stroke="#4a0402" stroke-width="${f(Math.max(1.2, len / 22))}" opacity="0.9" stroke-linecap="round"/>`;
    s2 += `<path d="M${f(-a * 0.5)},${f(-b * 0.55)}Q${f(0)},${f(-b * 0.85)} ${f(a * 0.5)},${f(-b * 0.5)}" fill="none" stroke="#f0a090" stroke-width="1.5" opacity="0.75"/>`;
    C2.raw(`<g clip-path="url(#${cid})">${s2}</g>`);
    // the smear off its tip
    C2.raw(`<path d="M${f(a * 0.7)},${f(-b * 0.45)}C${f(a * 1.2)},${f(-b * 0.4)} ${f(a * 1.6)},${f(-b * 0.15)} ${f(a * 1.9)},${f(b * 0.05)}C${f(a * 1.5)},${f(b * 0.25)} ${f(a * 1.1)},${f(b * 0.35)} ${f(a * 0.75)},${f(b * 0.4)}Z" fill="#8a1208" opacity="0.6"/>`); }); }

// the torn end of a snapped stick at p, the stick running back along -dir: long pale fibres and slivers sticking out
// past the break, uneven, inked, w = the stick's thickness
function fibres(C, p, dir, w = 20, n = 7, { seed = 1 } = {}) { const r = Kit.rng(seed * 37 + Math.round(p[0] + p[1])), l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], nn = [-u[1], u[0]]; let s2 = '', s3 = '';
  for (let j = 0; j < n; j++) { const o = (j / (n - 1) - 0.5) * w * 0.9, L = 6 + r() * w * 0.9, b0 = [p[0] + nn[0] * o - u[0] * 3, p[1] + nn[1] * o - u[1] * 3], tip = [b0[0] + u[0] * L + nn[0] * (r() - 0.5) * 5, b0[1] + u[1] * L + nn[1] * (r() - 0.5) * 5], hw = 1.4 + r() * 1.8;
    const poly2 = [[b0[0] + nn[0] * hw, b0[1] + nn[1] * hw], tip, [b0[0] - nn[0] * hw, b0[1] - nn[1] * hw]]; s2 += `<path d="${D(poly2, true)}"/>`; s3 += `<path d="${D([b0, Y_lerp(b0, tip, 0.7)])}"/>`; }
  C.raw(`<g fill="#e8d4aa" stroke="#140a06" stroke-width="1.4" stroke-linejoin="round">${s2}</g><g stroke="#a08458" stroke-width="0.9" fill="none">${s3}</g>`); }
const Y_lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// a bundle of n tally sticks snapped across a point m (A and B = the outer ends of its two halves): the sticks lie
// close and overlapping (each one's back half hidden by the next, so they read as one round bundle, never rungs),
// a little uneven in length, thickness and angle; each breaks at its own place near m, its ends torn into fibres; two
// cords wound round the bundle near its outer ends (several turns, bowed round it, a knot). Returns { pieces: one
// entry per stick, the halves' break ends }
function stickBundle(C, A, m, B, { n = 4, w = 22, seed = 4 } = {}) { const r = Kit.rng(seed * 41 + 7), pieces = [];
  const half = (P0, P1) => { const L = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), u = [(P1[0] - P0[0]) / L, (P1[1] - P0[1]) / L]; let nn = [-u[1], u[0]]; if (nn[1] > 0) nn = [-nn[0], -nn[1]]; return { L, u, nn }; };
  const HA = half(A, m), HB = half(B, m), sticks = [];
  for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * w * 0.62, ww = w * (0.85 + 0.3 * r()), gA = 3 + r() * 12, gB = 3 + r() * 12, eA = (r() - 0.5) * 30, eB = (r() - 0.5) * 30, tw = (r() - 0.5) * 0.05;
    sticks.push({ i, k, ww, gA, gB, eA, eB, tw, nt: [0.2 + r() * 0.06, 0.34 + r() * 0.06, 0.5 + r() * 0.06, 0.66 + r() * 0.06].slice(0, 2 + Math.floor(r() * 3)) }); }
  // back to front: the stick furthest from us (highest on the card) first
  sticks.sort((p, q) => q.k - p.k);
  for (const st of sticks) { for (const [H, P0, g, e, side] of [[HA, A, st.gA, st.eA, 0], [HB, B, st.gB, st.eB, 1]]) { const off = [H.nn[0] * st.k, H.nn[1] * st.k], ca = Math.cos(st.tw), sa = Math.sin(st.tw), u = [H.u[0] * ca - H.u[1] * sa, H.u[0] * sa + H.u[1] * ca];
      const outer = [P0[0] + off[0] - u[0] * e, P0[1] + off[1] - u[1] * e], inner = [m[0] + off[0] - u[0] * g, m[1] + off[1] - u[1] * g];
      tallyStick(C, outer, inner, st.ww, { notches: st.nt, seed: seed * 10 + st.i * 2 + side, caps: [1, 0] }); fibres(C, inner, u, st.ww, 6, { seed: st.i * 3 + side });
      (pieces[st.i] = pieces[st.i] || {})[side ? 'b' : 'a'] = inner; } }
  // the cords: near each outer end, three turns wound round the bundle, each bowed as it goes round, and a knot
  const thick = w * 0.62 * (n - 1) / 2 + w * 0.6;
  for (const [H, P0] of [[HA, A], [HB, B]]) { const c0 = [P0[0] + H.u[0] * H.L * 0.2, P0[1] + H.u[1] * H.L * 0.2];
    for (let t = 0; t < 3; t++) { const c = [c0[0] + H.u[0] * t * 7, c0[1] + H.u[1] * t * 7], p0 = [c[0] - H.nn[0] * thick, c[1] - H.nn[1] * thick], p1 = [c[0] + H.nn[0] * thick, c[1] + H.nn[1] * thick], mid = [c[0] + H.u[0] * 5, c[1] + H.u[1] * 5];
      S.rope(C, [p0, Y_lerp(p0, mid, 0.5).map((v, j) => v + H.u[j] * 2), mid, Y_lerp(mid, p1, 0.5).map((v, j) => v + H.u[j] * 2), p1], 5, { res: 5 }); }
    S.knot(C, [c0[0] + H.u[0] * 8 + H.nn[0] * thick * 0.9, c0[1] + H.u[1] * 8 + H.nn[1] * thick * 0.9], 6, 30); }
  return { pieces, thick }; }

// an open ledger held up toward us: two pages bowed up from a sunken spine, the cover's leather edge showing round
// them, the page block's thickness along the bottom, columns ruled in faded red, rows of entries in brown ink (hand
// marks and tallies: no letters), and some entries struck through in blood. c = the middle of the spine, W = the
// spread's width, H = a page's height on the card, rot = its turn (degrees). Returns pg(side, u, v): a point on a page
// (side -1 left / +1 right, u 0 spine .. 1 outer edge, v 0 top .. 1 bottom), row(side, i): the i-th row's left and
// right ends, and the spine's ends.
function ledgerBook(C, c, W = 320, H = 210, rot = -6, { rows = 9, seed = 3 } = {}) { const r = Kit.rng(seed * 53 + 1), a = rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const to = q => [c[0] + q[0] * ca - q[1] * sa, c[1] + q[0] * sa + q[1] * ca];
  // a page point in the book's own frame: x out from the spine, y down; the page rises from the spine (bowed) and its
  // outer edge is a little lower toward us (held tilted)
  const hw = W / 2, pg0 = (side, u, v) => { const x = side * hw * u, bow = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 16 * (1 - 0.3 * u), y = -H / 2 + H * v - bow + u * 6 + side * u * 4; return [x, y]; };
  const pg = (side, u, v) => to(pg0(side, u, v));
  const edge = (side, which) => { const o = []; for (let i = 0; i <= 12; i++) { const u = i / 12; o.push(pg0(side, u, which)); } return o; };
  // the cover: dark leather showing as a rim round the pages and its thickness below
  const cov = side => { const top = edge(side, 0).map(q => [q[0] * 1.03, q[1] - 6]), bot = edge(side, 1).map(q => [q[0] * 1.03, q[1] + 10]); return top.concat(bot.reverse()); };
  for (const side of [-1, 1]) C.cel(D(cov(side).map(to), true), '#4a2a1c', { w: 3.6, hatch: 0.2, tone: 0.2, shadow: D(edge(side, 1).map(q => [q[0] * 1.03, q[1] + 10]).concat(edge(side, 1).slice().reverse().map(q => [q[0], q[1] - 2])).map(to), true), sh: 'rgba(10,4,2,0.5)' });
  // the page block's thickness along the bottom: thin page lines
  for (const side of [-1, 1]) { const b = edge(side, 1); for (let k = 1; k <= 3; k++) C.raw(`<path d="${D(b.map(q => to([q[0] * (1 + 0.006 * k), q[1] + k * 2.2])))}" fill="none" stroke="#b8a888" stroke-width="1.2" opacity="0.8"/>`); }
  // the pages
  const page = side => edge(side, 0).concat(edge(side, 1).reverse());
  for (const side of [-1, 1]) { const pts = page(side).map(to), gid = 'lg' + C.id_(), A = pg(side, 0, 0.5), B = pg(side, 1, 0.5);
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}"><stop offset="0" stop-color="#9a8a68"/><stop offset="0.18" stop-color="#d8caa4"/><stop offset="0.8" stop-color="#e6dab8"/><stop offset="1" stop-color="#cbbb94"/></linearGradient>`);
    C.raw(`<path d="${D(pts, true)}" fill="url(#${gid})" stroke="#2a1a10" stroke-width="2.4" stroke-linejoin="round"/>`); }
  // the gutter's shadow and the spine line
  C.raw(`<path d="${D([pg(-1, 0, 0), pg(-1, 0, 1)])}" stroke="#3a2a1a" stroke-width="2.4"/><path d="${D([pg(1, 0.03, 0.02), pg(1, 0.03, 0.98)])}" stroke="#6a5a40" stroke-width="5" opacity="0.4" filter="url(#eyb2)"/><path d="${D([pg(-1, 0.03, 0.02), pg(-1, 0.03, 0.98)])}" stroke="#6a5a40" stroke-width="5" opacity="0.4" filter="url(#eyb2)"/>`);
  // ruling: a faded red margin and a column line on each page
  for (const side of [-1, 1]) for (const u of [0.16, 0.74]) C.raw(`<path d="${D([pg(side, u, 0.06), pg(side, u, 0.95)])}" stroke="#a0504a" stroke-width="1.2" opacity="0.6"/>`);
  const rowV = i => 0.12 + 0.8 * i / (rows - 1);
  // entries: in the first column a run of hand marks (short joined strokes, like a word in a hand we cannot read), in
  // the second a group of tally strokes; brown ink, a little uneven
  for (const side of [-1, 1]) for (let i = 0; i < rows; i++) { const v = rowV(i); let d = '';
    let u = 0.2; const end = 0.62 + r() * 0.1; while (u < end) { const w = 0.05 + r() * 0.08, n = 4 + Math.floor(r() * 5), pts = []; for (let k = 0; k <= n; k++) { const uu = u + w * k / n, vv = v + 0.012 - r() * 0.04 * (k % 3 === 1 ? 1.4 : 0.6); pts.push(pg(side, uu, vv)); } d += 'M' + CK.catmull(pts, 4).map(q => f(q[0]) + ',' + f(q[1])).join('L'); u += w + 0.025 + r() * 0.02; }
    const nT = 2 + Math.floor(r() * 4); for (let k = 0; k < nT; k++) { const uu = 0.78 + k * 0.035, q0 = pg(side, uu, v - 0.03), q1 = pg(side, uu + 0.008, v + 0.02); d += `M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}`; } if (nT === 5) { const q0 = pg(side, 0.77, v + 0.015), q1 = pg(side, 0.93, v - 0.025); d += `M${f(q0[0])},${f(q0[1])}L${f(q1[0])},${f(q1[1])}`; }
    C.raw(`<path d="${d}" fill="none" stroke="#3a2416" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`); }
  return { pg, rowV, row: (side, i, u0 = 0.17, u1 = 0.95) => [pg(side, u0, rowV(i)), pg(side, u1, rowV(i))], spine: [pg(-1, 0, 0), pg(-1, 0, 1)], to }; }
// a line struck through an entry in blood, from a to b along the page (pts follow the page): wet, dark-edged, a
// little uneven in width, a highlight along it; fresh = still wet and bright, else dried brown
function strike(C, pts, w = 3.4, { fresh = true } = {}) { const q = CK.catmull(pts, 4), N = CK.normals(q), A = [], B = [];
  q.forEach((p, i) => { const t = i / (q.length - 1), ww = w * (0.7 + 0.5 * Math.sin(t * 9 + 1) * 0.5 + 0.3 * (1 - t)); A.push([p[0] + N[i][0] * ww / 2, p[1] + N[i][1] * ww / 2]); B.push([p[0] - N[i][0] * ww / 2, p[1] - N[i][1] * ww / 2]); });
  C.raw(`<path d="${D(A.concat(B.reverse()), true)}" fill="${fresh ? '#8a0e08' : '#5a2418'}" stroke="${fresh ? '#3a0402' : '#3a1a10'}" stroke-width="0.8"/>` + (fresh ? `<path d="${D(q.slice(1, -1).map(p => [p[0], p[1] - w * 0.18]))}" fill="none" stroke="#e86a54" stroke-width="${f(w * 0.28)}" opacity="0.8"/>` : '')); }

// a thin wisp of smoke curling up from p, h tall: a wavering line that thins and fades as it rises, with a pale side;
// for smoke off something small (a struck line, a wick) where billows would be too big
function wisp(C, p, h = 60, { col = '#6a6460', lite = '#d8d2c8', w = 3, sway = 9, seed = 1 } = {}) { const r = Kit.rng(seed * 71 + Math.round(p[0])), ph = r() * 6, pts = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([p[0] + Math.sin(t * 5 + ph) * sway * t + t * t * sway * 0.8, p[1] - h * t]); }
  const q = CK.catmull(pts, 3); let s2 = ''; for (let i = 0; i < q.length - 1; i++) { const t = i / (q.length - 1), op = 0.75 * (1 - t) * Math.min(1, t * 8 + 0.3); s2 += `<path d="M${f(q[i][0])},${f(q[i][1])}L${f(q[i + 1][0])},${f(q[i + 1][1])}" stroke="${col}" stroke-width="${f(w * (1 - 0.6 * t) + 0.4)}" opacity="${f(op)}" stroke-linecap="round"/><path d="M${f(q[i][0] - 1)},${f(q[i][1])}L${f(q[i + 1][0] - 1)},${f(q[i + 1][1])}" stroke="${lite}" stroke-width="${f(w * 0.35)}" opacity="${f(op * 0.6)}" stroke-linecap="round"/>`; }
  C.raw(`<g filter="url(#eyb2)">${s2}</g>`); }

// a lump of clinker at c, about rr across: fused, porous slag, dark grey-brown, its top facets catching the light, its
// skin pitted with many small irregular pores (never a pair of round holes), glassy runs of two inks fused into it
// (glazes = [colour, colour]: each a glossy streak with a bright highlight), and a crack still glowing orange inside
function clinker(C, c, rr = 30, { glazes = ['#7fc03a', '#9a62d8'], seed = 3, hot = 1 } = {}) { const r = Kit.rng(seed * 89 + 13), raw = CK.blob(r, c, rr, 16, 0.32, 0.82, -0.2), body = CK.catmull(raw.concat([raw[0]]), 3), cid = 'ck' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  if (hot) C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(rr * 1.8)}" fill="${S.EMBER_HOT}" opacity="${f(0.22 * hot)}" filter="url(#eyb14)"/>`);
  const gid = 'cg' + C.id_(); C.def(`<radialGradient id="${gid}" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#7a7068"/><stop offset="0.5" stop-color="#4a423c"/><stop offset="1" stop-color="#241e1a"/></radialGradient>`);
  let s2 = `<path d="${D(body, true)}" fill="url(#${gid})"/>`;
  // knobbly surface: a few soft lit bumps on its upper left
  for (let k = 0; k < 6; k++) { const a = -2.4 + r() * 1.8, d = rr * (0.2 + 0.5 * r()), q = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d * 0.85]; s2 += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr * (0.12 + 0.1 * r()))}" ry="${f(rr * (0.08 + 0.06 * r()))}" fill="#9a9088" opacity="0.45" filter="url(#eyb2)"/>`; }
  // the glazes: two glassy pools run over its face and touching where they met; each dark-rimmed, its colour bright
  // at the core, a hard white glint on each
  glazes.forEach((col, i) => { const a = (i ? 0.5 : -0.4) + r() * 0.3, q = [c[0] + (i ? rr * 0.22 : -rr * 0.2), c[1] + (i ? rr * 0.24 : -rr * 0.12)], pl = CK.blob(r, q, rr * (i ? 0.46 : 0.52), 12, 0.4, 0.55, a), P2 = CK.catmull(pl.concat([pl[0]]), 3);
    s2 += `<path d="${D(P2, true)}" fill="${col}" stroke="#140a06" stroke-width="1.4" opacity="0.95"/><path d="${D(CK.catmull(CK.blob(r, [q[0] - rr * 0.05, q[1] - rr * 0.04], rr * 0.2, 9, 0.4, 0.5, a).concat([]), 2), true)}" fill="#ffffff" opacity="0.22"/><ellipse cx="${f(q[0] - rr * 0.12)}" cy="${f(q[1] - rr * 0.08)}" rx="${f(rr * 0.1)}" ry="${f(rr * 0.04)}" transform="rotate(${f(a * 57.3)} ${f(q[0] - rr * 0.12)} ${f(q[1] - rr * 0.08)})" fill="#ffffff" opacity="0.9"/>`;
    // a drip of it run down over the edge
    const d0 = [q[0] + rr * 0.2, q[1] + rr * 0.15]; s2 += `<path d="M${f(d0[0] - 3)},${f(d0[1])}q1,${f(rr * 0.3)} 3,${f(rr * 0.42)}q3,${f(-rr * 0.12)} 3,${f(-rr * 0.42)}z" fill="${col}" stroke="#140a06" stroke-width="1"/>`; });
  // the glowing crack
  if (hot) { const a0 = [c[0] - rr * 0.6, c[1] + rr * 0.45], a1 = [c[0] - rr * 0.15, c[1] + rr * 0.55], a2 = [c[0] + rr * 0.2, c[1] + rr * 0.68]; s2 += `<path d="${D([a0, a1, a2])}" stroke="${S.EMBER_HOT}" stroke-width="${f(rr * 0.14)}" opacity="0.45" filter="url(#eyb2)" fill="none"/><path d="${D([a0, a1, a2])}" stroke="${S.EMBER}" stroke-width="${f(rr * 0.06)}" fill="none"/>`; }
  // pores: many tiny irregular pits all over (each a dark speck with a lit lower lip), none large
  for (let k = 0; k < Math.round(rr * 1.6); k++) { const a = r() * 6.283, d = Math.sqrt(r()) * rr * 0.9, q = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d * 0.82], z = 0.6 + Math.pow(r(), 3) * 1.6;
    s2 += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(z * 1.2)}" ry="${f(z * 0.8)}" fill="#120c0a" opacity="0.8"/><path d="M${f(q[0] - z)},${f(q[1] + z * 0.8)}q${f(z)},${f(z * 0.5)} ${f(z * 2)},0" fill="none" stroke="#a09488" stroke-width="0.7" opacity="0.6"/>`; }
  C.raw(`<g clip-path="url(#${cid})">${s2}</g><path d="${D(body, true)}" fill="none" stroke="#140a06" stroke-width="2.4" stroke-linejoin="round"/>`);
  return { body }; }
// a pair of iron tongs from the grip g (held in a fist) to the jaws at j: two forged arms crossing at a rivet two thirds
// of the way, each running on into a curved jaw that closes round whatever is held (grip = its half-size); the handles
// spread a little where the fist holds them. Returns { pivot, jawA, jawB }
function tongs(C, g, j, { grip = 26, w = 7 } = {}) { const L = Math.hypot(j[0] - g[0], j[1] - g[1]), u = [(j[0] - g[0]) / L, (j[1] - g[1]) / L], n = [-u[1], u[0]], at = (t, k) => [g[0] + u[0] * L * t + n[0] * k, g[1] + u[1] * L * t + n[1] * k];
  const piv = at(0.66, 0), rod = (pts, ww) => { const q = CK.catmull(pts, 6); C.raw(`<path d="${D(q)}" fill="none" stroke="#140a06" stroke-width="${f(ww + 3.6)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(q)}" fill="none" stroke="#3a3a3e" stroke-width="${f(ww)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(q.map(p => [p[0] - n[0] * ww * 0.25 - 0.5, p[1] - n[1] * ww * 0.25 - 0.8]))}" fill="none" stroke="#9a9aa0" stroke-width="${f(Math.max(1.2, ww * 0.28))}" stroke-linecap="round" opacity="0.85"/>`); };
  // arm A: handle on the +n side, crosses at the pivot, jaw on the -n side; arm B the mirror
  rod([at(-0.08, 7), at(0.3, 5), piv, at(0.82, -grip * 0.5), at(0.96, -grip * 0.95), at(1.04, -grip * 0.55)], w);
  rod([at(-0.08, -7), at(0.3, -5), piv, at(0.82, grip * 0.5), at(0.96, grip * 0.95), at(1.04, grip * 0.55)], w);
  C.raw(`<circle cx="${f(piv[0])}" cy="${f(piv[1])}" r="${f(w * 0.9)}" fill="#55555a" stroke="#140a06" stroke-width="2"/><circle cx="${f(piv[0] - 1)}" cy="${f(piv[1] - 1)}" r="${f(w * 0.3)}" fill="#c0c0c6"/>`);
  return { pivot: piv, jawA: at(1.04, -grip * 0.55), jawB: at(1.04, grip * 0.55), u, n }; }

module.exports = { clinker, tongs, wisp, ledgerBook, strike, fibres, stickBundle, bloodPrint, tallyStick, ashStamp, ashRing, pinTurn, coal, coals, ashMound, glowSpeck, powder, tallyBundle, woodSplinter, tally, thumbprint, bonfire, boneKnife, tallow, poppet, S, rushNip, comb, cup, burntKnife, floor, ashLine, ashFall, charCord, HX, couvreFeu, CLAY, banked, coalBed, crack, cam3, v3, nrm3, rotX, tone, hexMix, LIGHT, GOLD, feretory, defs, buried, log, cake, hearthstone, curfew, fissure, ashHeap, faggot, fire, smoke, pin, pinPart, lit, META, vessel, probe, draw, reach, D, lerp, blank, band, GLOW, BAND_T, flame, spark, emberBowl, handDir, reachAim, reachNat, wristBend };
