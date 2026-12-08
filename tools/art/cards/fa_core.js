// Every object card at the approved look (Cole, 2026-12-07: "apply all of this learning to do all cards in the game";
// heroes' attack, cast and block cards keep their scenes). One builder per kind of object (samples.describe gives each
// card's kind), drawn as float_cards.js draws its objects: the object alone, built from its real parts, worn where use
// wears it. Each builder returns anchors on the object (metres, object frame: x right, y up from its foot) and the
// card's course acts on the object there (courseFx, with fx_real.js): fire licks up off its top, frost sheathes its top
// edge and hangs icicles under it, a bolt strikes it, water runs and drips off it, a fume rises off it, the void bores a
// hole through it. Cards already drawn one by one (float_cards.js, float_b3.js) keep their own builders.
//   anchors: top [x,y] (where fire and fume rise), strike [x,y], edge [[x,y]...] (the upper edge, left to right),
//   under [[x,y],[x,y]] (a lower edge icicles hang from), drip [[x,y]...] (low points water or ooze leaves from),
//   hole [x,y,rw,rh] (a face the void can bore through), cut (the colour of its cut edge)
'use strict';
const FC = require('./float_cards');
const SO = require('./solid');
const E = require('../engine');
const FX = require('./fx_real');
const { mix, lerp } = E;
const INK = '#1a120c';
const { floatSet, L, part, ellP, STROKE, chainF, voidHole } = FC.H;
const f1 = v => (+v).toFixed(1);
const hashOf = s => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
const TYPES = {};
const def = (name, spec) => { TYPES[name] = spec; };

// ---- shared drawing helpers (figure px inside a prop; q maps metres to figure px)
// a turned body from a profile [[r, y], ...] top to bottom (metres); returns the lathe with rAt(y) (radius at height y)
function turned(f, q, u, prof, mat, o = {}) {
  const b = SO.lathe(f, p => o.dx ? p.map(z => [z[0] + o.dx * u, z[1]]) : p, prof.map(([rr, y]) => q(rr, y)), Object.assign({ mat, t: o.t ?? 0.24 }, o));
  b.rAt = yy => { for (let i = 0; i < prof.length - 1; i++) { const [ra, ya] = prof[i], [rb, yb] = prof[i + 1]; if (yy <= ya && yy >= yb) return ra + (rb - ra) * (ya - yy) / Math.max(1e-6, ya - yb); } return prof[prof.length - 1][0]; };
  b.at = (x, yy, dr = 0) => b.front(x, (b.rAt(yy) + dr) * u, -yy * u);   // a point on the front of the body (x -1..1 across)
  b.ring = (yy, dr = 0, n = 21) => Array.from({ length: n }, (_, i) => b.at(-1 + 2 * i / (n - 1), yy, dr));
  return b;
}
// a raised hoop round a turned body at heights ya..yb (an iron band on a bucket, a moulding)
const hoop = (f, q, u, b, prof, ya, yb, mat, dr = 0.004) => SO.band(f, p => p, prof.map(([rr, y]) => q(rr, y)), -ya * u, -yb * u, { mat, t: b.t, dr: dr * u });
// a line of rivets or nails round a body at height y
const rivetsRound = (f, b, y, n, rr, mat) => { for (let k = 0; k < n; k++) SO.rivet(f, b.at(-0.9 + 1.8 * k / (n - 1), y), rr, mat); };
// an inked rope or cord along fig px points
const cordLine = (f, pts, w, col = '#a08a5a') => f.raw(`<path d="${SO.sm(pts, false)}" fill="none" stroke="${INK}" stroke-width="${f1(w + SO.w(3))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${SO.sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`);
// a candle flame at a fig px point (a small one, inside a prop: the warm glow and a two-tone teardrop)
function smallFlame(f, b, h, col = '#f4c060') { f.raw(`<ellipse cx="${f1(b[0])}" cy="${f1(b[1] - h * 0.5)}" rx="${f1(h * 0.5)}" ry="${f1(h * 0.7)}" fill="#ffb050" opacity="0.3"/><path d="M${f1(b[0])} ${f1(b[1])} q${f1(-h * 0.28)} ${f1(-h * 0.45)} 0 ${f1(-h)} q${f1(h * 0.28)} ${f1(h * 0.55)} 0 ${f1(h)} Z" fill="${col}" stroke="#7a3a10" stroke-width="${SO.w(1.6)}"/><path d="M${f1(b[0])} ${f1(b[1])} q${f1(-h * 0.12)} ${f1(-h * 0.25)} 0 ${f1(-h * 0.5)} q${f1(h * 0.12)} ${f1(h * 0.3)} 0 ${f1(h * 0.5)} Z" fill="#fff4c8"/>`); }

// ---- the course acting on the object at its anchors
function courseFx(C, course, A, sz) {
  const { P, r } = C, k = C.K(C.Z), at = p => C.rotPt(P(p[0], p[1], C.Z)), raw = C.raw;
  const top = A.top || [0, sz * 0.9];
  if (course === 'fire') { C.layer('fx'); const b = at(top); raw(FX.fire(r, [b[0], b[1] + 6], k * sz * (A.fireW || 0.32), k * sz * (A.fireH || 0.5), { n: 4, drift: 0.05, smoke: 0.5 })); }
  else if (course === 'frost') { C.layer('fx'); if (A.edge) { const pts = A.edge.map(at); raw(FX.iceSheath(r, pts, 8) + FX.rime(r, pts, { w: 4, len: 18 })); }
    if (A.under) raw(FX.icicles(r, at(A.under[0]), at(A.under[1]), 6, k * sz * 0.22));
    for (let i = 0; i < 14; i++) { const p = P((r() - 0.5) * sz * 1.4, r() * sz * 1.1, C.Z - 0.1); raw(FX.flake(r, p, 2.4 + r() * 3.4)); } }
  else if (course === 'lightning') { C.layer('fx'); const s = at(A.strike || top); raw(FX.bolt(r, [s[0] + (s[0] > 560 ? -110 : 110), Math.min(-40, s[1] - 300)], s, { w: 6, forks: 4, R: 30 }));
    if (A.edge && A.edge.length > 2) { const e = A.edge.map(at); raw(FX.bolt(r, e[0], e[Math.floor(e.length / 2)], { w: 2, forks: 1, amp: 0.3, impact: false })); } }
  else if (course === 'water') { C.layer('fx'); const dr = A.drip || [[0, 0]]; dr.forEach((p, i) => { const b = at(p); raw(i === 0 ? FX.stream(r, [b[0], b[1] - 2], k * sz * 0.12, 8) : FX.drop(r, [b[0], b[1] + 14], 0.9) + FX.drop(r, [b[0], b[1] + 44], 0.7)); });
    if (A.edge) { const e = A.edge.map(at); for (let i = 0; i < e.length; i += 2) raw(`<path d="M${f1(e[i][0] - 6)} ${f1(e[i][1] + 3)} q6 -3 12 0" stroke="#e8f4fa" stroke-width="2" fill="none" opacity="0.8"/>`); } }
  else if (course === 'toxin') { C.layer('fx'); const b = at(top); raw(FX.fume(r, b, k * sz * 0.1, { rise: k * sz * 0.4, n: 6, drift: 0.12 }));
    for (const p of (A.drip || []).slice(0, 2)) { const d = at(p); raw(FX.ooze(r, d, 14 + r() * 10, 6)); } }
  else if (course === 'void') { const h = A.hole || [0, sz * 0.5, sz * 0.08, sz * 0.08]; C.layer('fxr'); raw(voidHole(C, h[0], h[1], C.Z - 0.001, h[2], h[3], A.cut || '#8a7a60', 7 + (C.seedN || 0), true)); FC.H.voidLight(C, h[0], h[1], h[2], h[3]); }
}

// ---- a card from its kind's builder
function make(id, type) {
  // an attuned card's course variant is <id>~<course>: the same object (its hash from the card's own id), that course's effect and room
  const [cid, cv] = id.split('~'), sp = TYPES[type], hs = hashOf(cid), v = hs % 7;
  const C = floatSet(id, Object.assign({ seed: 300 + hs % 600, size: sp.size, Yc: sp.Yc ?? sp.size / 2, look: sp.look ?? 0.2 }, cv ? { course: cv } : {}, typeof sp.set === 'function' ? sp.set(v, cid) : sp.set || {}));
  C.seedN = hs % 50; let A = {};
  C.prop(0, 0, C.Z, (f, m, u) => { A = sp.draw({ f, u, q: L(u), C, r: C.r, course: C.course, v, id: cid }) || {}; }, sp.fig ? { fig: sp.fig } : undefined);
  if (sp.after) sp.after(C, A, C.course, v);
  if (!A.noFx) courseFx(C, C.course, A, sp.size);
  return C.svg();
}

module.exports = { TYPES, def, make, courseFx, turned, hoop, rivetsRound, cordLine, smallFlame, hashOf, FX, SO, E, mix, lerp, INK, f1, floatSet, L, part, ellP, STROKE, chainF, voidHole, FC };
