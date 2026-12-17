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
function defs(C) { if (C._eyDefs) return; C._eyDefs = 1; C.def('<filter id="eyb6" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="6"/></filter><filter id="eyb14" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="14"/></filter>'); }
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
function fire(C, base, W, H, o = {}) { C.raw(`<g class="ef">${require('../fx_real').fire(C.r, base, W, H, Object.assign({ smoke: 0, n: 4, drift: 0.1 }, o))}</g>`); }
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

module.exports = { defs, buried, log, cake, hearthstone, curfew, fissure, ashHeap, faggot, fire, smoke, pin, pinPart, lit, META, vessel, probe, draw, reach, D, lerp, blank, band, GLOW, BAND_T, flame, spark, emberBowl, handDir, reachAim, reachNat, wristBend };
