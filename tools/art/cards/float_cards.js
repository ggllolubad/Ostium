// Card pictures, the object alone (Cole, 2026-12-07: "the item floating by itself helps readability on a card. i just
// want the objects to be higher fidelity and detailed with less logical errors"). The card's own room backdrop as
// before (card_kit ground, the clean version), the object large in the middle with one soft shadow thrown down and
// right, no scenery. The object is drawn as a constructed solid at the abbey props' standard (scene_kit's prop, the
// solid kit inside it), with its real parts, wear and the card's element acting on it. tools/art/cards/BENCHMARKS.md
// rules 2 to 10 apply; rule 1 (a small scene) does not.
//   node cards/scene_render.js <ids>   (scene_render loads scene_cards.js, which takes these in)
'use strict';
const { card } = require('./scene_kit');
const SO = require('./solid');
const K = require('./card_kit');
const E = require('../engine');
const EF = require('./element_fx');
const FX = require('./fx_real');
const { mix, add, lerp } = E;
const INK = '#1a120c';
const rngOf = seed => E.rng(seed);
let SMP = null;

// the set: the card's backdrop and a camera that puts an object `size` metres tall at about 68% of the picture's
// height, centred, seen from `look` (+: from above, -: from below; metres of eye height above the object's middle)
function floatSet(id, o = {}) {
  SMP = SMP || require('./samples');
  const cid = id.split('~')[0], cd = SMP.CARDS[cid] || {}, course = o.course || SMP.courseOf(cd, {}), seed = o.seed || 7;
  // EPIC (the default; Cole, 2026-12-07: "take inspiration from card games like magic the gathering"): the object bigger
  // and seen from lower, turned further, off to one side; a dark room behind it with a strong light behind the object
  // (its colour the element's), shafts of that light, haze and motes in the air, the object rim-lit by it
  const EP = process.env.CARD_EPIC !== '0';   // the default since Cole chose it (2026-12-07); CARD_EPIC=0 for the plain float
  if (EP) o = Object.assign({}, o, { fill: (o.fill ?? 0.66) * 1.28, look: (o.look ?? 0.25) - 0.12, rot: o.rot != null ? o.rot * 1.3 : undefined });
  const Z = 2, KZ = (o.fill ?? 0.66) * 612 / o.size, FL = KZ * Z, Yc = o.Yc ?? o.size / 2, EYE = Yc + (o.look ?? 0.25), HZ = 306 - FL * (EYE - Yc) / Z;
  // each card turns its object a little and sets it a little off centre (Cole: not all perfectly centred and upright),
  // seeded by the card so a card always comes out the same
  const hs = [...cid].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7), side = hs % 2 ? 1 : -1;
  const rot = o.rot ?? side * (5 + (hs >> 3) % 9), shiftX = o.shiftX ?? -side * (40 + (hs >> 7) % 70), shiftY = o.shiftY ?? ((hs >> 11) % 30) - 15;
  const LIGHTC = { physical: '#ffd8a0', fire: '#ffb060', frost: '#cfe4f4', lightning: '#f8f0c0', water: '#9cc4e4', toxin: '#c8d890', void: '#b89ae0' }[course] || '#ffd8a0';
  const rot2 = EP ? (o.rot ?? side * (9 + (hs >> 3) % 10)) : rot, sx2 = EP ? -side * (70 + (hs >> 7) % 60) : shiftX;
  const C = card({ seed, float: true, course, FL, EYE, HZ: HZ + shiftY, UM: KZ / 2.2, CX: 560 + sx2, rot: rot2, rotC: [560 + sx2, 306 + shiftY], hang: o.hang ? 1 : '', sky: course === 'lightning' ? 1 : '', epic: EP ? { rim: LIGHTC, rimDir: [side, -1] } : null });
  const r = rngOf(seed), c = K.COURSE[course] || K.COURSE.physical;
  if (!EP) C.raw(K.ground(r, { room: o.room || SMP.roomOf(cd, course, cid), x: 500 + (seed * 37) % 900, w: 1450 + (seed * 13) % 300, c, pool: [560 + shiftX, 280, 470, 290], dark: 0.3, clean: true }));
  else {
    // the room darker, the light behind the object and up on the side the rim faces, its shafts falling across the air
    C.raw(K.ground(r, { room: o.room || SMP.roomOf(cd, course, cid), x: 500 + (seed * 37) % 900, w: 1450 + (seed * 13) % 300, c, pool: [560 + sx2 + side * 120, 200, 420, 260], dark: 0.55, clean: true, hatchOp: 0.45 }));
    const lx = 560 + sx2 + side * 150, ly = 150, gid = 'epL' + seed;
    C.raw(`<defs><radialGradient id="${gid}"><stop offset="0" stop-color="${LIGHTC}" stop-opacity="0.85"/><stop offset="0.35" stop-color="${LIGHTC}" stop-opacity="0.35"/><stop offset="1" stop-color="${LIGHTC}" stop-opacity="0"/></radialGradient><filter id="epB${seed}"><feGaussianBlur stdDeviation="14"/></filter></defs>`);
    C.raw(`<ellipse cx="${lx}" cy="${ly}" rx="520" ry="380" fill="url(#${gid})" style="mix-blend-mode:screen"/>`);
    for (let k = 0; k < 6; k++) { const a = (side > 0 ? 2.2 : 0.95) + (k - 2.5) * 0.11 + (r() - 0.5) * 0.05, len = 900, w0 = 18 + r() * 40, x1 = lx + Math.cos(a) * len, y1 = ly + Math.sin(a) * len; C.raw(`<path d="M${lx} ${ly} L${(x1 - w0).toFixed(1)} ${y1.toFixed(1)} L${(x1 + w0).toFixed(1)} ${y1.toFixed(1)} Z" fill="${LIGHTC}" opacity="${(0.06 + r() * 0.07).toFixed(2)}" filter="url(#epB${seed})" style="mix-blend-mode:screen"/>`); }
    C.raw(`<rect width="1120" height="612" fill="${LIGHTC}" opacity="0.05" style="mix-blend-mode:screen"/>`);
    for (let k = 0; k < 40; k++) { const x = lx + (r() - 0.5) * 700, y = ly + r() * 460, rr = 0.8 + r() * 2.2; C.raw(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${LIGHTC}" opacity="${(0.25 + r() * 0.5).toFixed(2)}"/>`); }
  }
  C.layer('mid');
  return Object.assign(C, { Z, KZ, course, r, col: EF.COL[course], turn: EP ? rot2 : rot });
}
const L = u => (x, y) => [x * u, -y * u];   // metres (y up) to figure px
// the light round a void hole bored at (cx, cy) metres, rw by rh: its lit rim, filaments, motes drawn in (fx_real)
function voidLight(C, cx, cy, rw, rh) { C.layer('fx'); const c = C.rotPt(C.P(cx, cy, C.Z)), d = FX.S(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return C.rotPt(C.P(cx + Math.cos(a) * rw * 1.08, cy + Math.sin(a) * rh * 1.08, C.Z)); })); C.raw(FX.voidAura(C.r, c, C.K(C.Z) * Math.max(rw, rh), d)); }
const part = (f, pts, fill, o = {}) => f.part(pts, Object.assign({ fill, shade: 0.42, hi: 0.12, inkW: 1.4, inkHeavy: 2.8 }, o));
const ellP = (c, rx, ry, a = 0, n = 24) => E.ell(c, rx, ry, a, n);
const flameColumn = (...a) => require('./scene_cards').flameColumn(...a);
const voidHole = (...a) => require('./scene_cards').voidHole(...a);
const STROKE = { A: [[[0, 1], [0.5, 0], [1, 1]], [[0.22, 0.6], [0.78, 0.6]]], B: [[[0, 1], [0, 0], [0.7, 0.05], [0.75, 0.25], [0, 0.48], [0.8, 0.6], [0.8, 0.9], [0, 1]]], C: [[[1, 0.1], [0.4, 0], [0, 0.4], [0.2, 0.9], [1, 0.95]]], D: [[[0, 0], [0, 1], [0.6, 0.95], [0.9, 0.5], [0.6, 0.05], [0, 0]]], E: [[[0.9, 0], [0, 0], [0, 1], [0.9, 1]], [[0, 0.5], [0.7, 0.5]]],
  G: [[[0.9, 0.15], [0.5, 0], [0.05, 0.3], [0.1, 0.85], [0.6, 1], [0.95, 0.75], [0.95, 0.55], [0.55, 0.55]]], H: [[[0, 0], [0, 1]], [[0.9, 0], [0.9, 1]], [[0, 0.5], [0.9, 0.5]]], I: [[[0.4, 0], [0.4, 1]]], L: [[[0, 0], [0, 1], [0.8, 1]]], M: [[[0, 1], [0.05, 0], [0.5, 0.6], [0.95, 0], [1, 1]]], N: [[[0, 1], [0, 0], [0.9, 1], [0.9, 0]]],
  O: [[[0.5, 0], [0.95, 0.4], [0.6, 1], [0.05, 0.65], [0.5, 0]]], R: [[[0, 1], [0, 0], [0.75, 0.08], [0.7, 0.42], [0, 0.5], [0.85, 1]]], S: [[[0.9, 0.1], [0.4, 0], [0.05, 0.25], [0.85, 0.65], [0.6, 1], [0, 0.9]]], T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]], U: [[[0, 0], [0.05, 0.8], [0.45, 1], [0.85, 0.8], [0.9, 0]]], V: [[[0, 0], [0.5, 1], [1, 0]]], W: [[[0, 0], [0.2, 1], [0.5, 0.4], [0.8, 1], [1, 0]]], X: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]], '+': [[[0.5, 0], [0.5, 1]], [[0, 0.5], [1, 0.5]]] };

// ============================================================================================ THE BELL
// The bell on its headstock, seen a little from below so the mouth shows with the clapper hanging inside; swung toward
// us on the headstock's own axis (being rung), so the mouth is turned up into view. Cast bands, a legible inscription
// between the shoulder bands, a frieze of crosses on the sound bow, verdigris run down from the bands, the lip worn
// bright where the clapper strikes; the canons strapped and bolted to the oak headstock, the gudgeons at its ends.
function bell(id, o = {}) {
  const C = floatSet(id, { seed: 31, size: 1.0, Yc: 0.5, look: -0.45 });
  const { P, raw, r } = C, t = -0.27;
  C.prop(0, 1.0, C.Z, (f, m, u) => {
    const br = SO.MAT.bronze(), oak = SO.MAT.oak(), iron = SO.MAT.darkIron(), q = L(u), Ld = (x, y) => [x * u, y * u], F = p => p;
    // the headstock: an oak block, grain along it, iron-strapped; its gudgeons out of each end
    SO.slab(f, [q(-0.56, 0.08), q(0.56, 0.08), q(0.56, -0.07), q(-0.56, -0.07)], [SO.w(9), SO.w(8)], oak, { frontLum: 0.8, frontO: { over: () => { let s = ''; for (let k = 0; k < 5; k++) { const a = q(-0.54, 0.06 - k * 0.03), b = q(0.54, 0.055 - k * 0.03 + (k % 2) * 0.006); s += `<path d="M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${a[1] + SO.w(3)} ${b[0]} ${b[1]}" stroke="#2a1a0e" stroke-width="${SO.w(1.6)}" opacity="0.55" fill="none"/>`; } return s; } } });
    for (const sx of [-1, 1]) { SO.tube(f, F, [q(sx * 0.56, 0), q(sx * 0.66, 0)], SO.w(13), iron, { straight: true, cap: 'butt' }); SO.slab(f, [q(sx * 0.5 - 0.02, 0.085), q(sx * 0.5 + 0.02, 0.085), q(sx * 0.5 + 0.02, -0.075), q(sx * 0.5 - 0.02, -0.075)], [SO.w(4), SO.w(-4)], iron, { frontLum: 0.55 }); }
    // the bell
    const prof = [[0.12, 0.11], [0.2, 0.13], [0.255, 0.2], [0.268, 0.32], [0.28, 0.46], [0.31, 0.58], [0.36, 0.68], [0.395, 0.745], [0.4, 0.775]].map(([rr, y]) => Ld(rr, y));
    const b = SO.lathe(f, F, prof, { mat: br, t, mouth: 'open', lip: 0.03 * u, inside: '#120c08' });
    for (const [ya, yb, dr] of [[0.205, 0.225, 0.012], [0.272, 0.285, 0.009], [0.64, 0.665, 0.014], [0.7, 0.712, 0.01]]) SO.band(f, F, prof, ya * u, yb * u, { mat: br, t, dr: dr * u });
    // the casting seam, a faint raised line down the side
    SO.line(f, prof.slice(2).map(([rr, y]) => b.front(-0.62, rr, y)), 1.6, mix(br.lit, '#fff', 0.3), { op: 0.45 });
    // the inscription between the shoulder bands, letters cut in relief, worn at the turn of the form
    { const text = '+ IHS MARIA VOCO VIVOS', rr0 = 0.262; let x = -0.78; for (const ch of text) { if (ch === ' ') { x += 0.07; continue; } const g = STROKE[ch] || []; const a = b.front(x, rr0 * u, 0.25 * u), h = 0.03 * u, wd = 0.02 * u * Math.sqrt(Math.max(0.05, 1 - x * x));
      for (const st of g) { const pts = st.map(([gx, gy]) => [a[0] - wd / 2 + gx * wd, a[1] - h / 2 + gy * h]); f.raw(`<path d="${SO.pd(pts, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.9 - x * x * 0.5).toFixed(2)}"/><path d="${SO.pd(pts.map(p => [p[0] - SO.w(1), p[1] - SO.w(1)]), false)}" fill="none" stroke="#f0d8a0" stroke-width="${SO.w(1)}" opacity="0.5"/>`); }
      x += 0.085 * Math.sqrt(Math.max(0.2, 1 - x * x)) + 0.02; if (x > 0.84) break; } }
    // the frieze on the sound bow: small cast crosses between the two lower bands
    for (let k = -6; k <= 6; k++) { const x = k / 7.4, a = b.front(x, 0.372 * u, 0.688 * u), s = 0.011 * u * Math.sqrt(1 - x * x); f.raw(`<path d="M${a[0]} ${a[1] - s} L${a[0]} ${a[1] + s} M${a[0] - s * 0.7} ${a[1] - s * 0.15} L${a[0] + s * 0.7} ${a[1] - s * 0.15}" stroke="${INK}" stroke-width="${SO.w(2)}" opacity="0.75" fill="none"/>`); }
    // verdigris run down from under the bands, irregular, thinning
    const rAt = yy => { for (let i = 0; i < prof.length - 1; i++) if (yy >= prof[i][1] && yy <= prof[i + 1][1]) return prof[i][0] + (prof[i + 1][0] - prof[i][0]) * (yy - prof[i][1]) / (prof[i + 1][1] - prof[i][1]); return prof[prof.length - 1][0]; };
    for (const [x, y0, len, w0] of [[-0.6, 0.29, 0.22, 5], [-0.34, 0.29, 0.1, 3.4], [0.28, 0.29, 0.07, 3], [-0.48, 0.715, 0.035, 3], [0.5, 0.715, 0.03, 2.6], [0.05, 0.29, 0.05, 2.6]]) {
      const pts = []; for (let k = 0; k <= 8; k++) { const yy = (y0 + len * k / 8) * u; pts.push(b.front(x + Math.sin(k * 1.7 + x * 9) * 0.015 + k * 0.003, rAt(yy), yy)); }
      f.raw(`<path d="${SO.sm(pts, false)}" stroke="#5e8a6e" stroke-width="${SO.w(w0)}" stroke-linecap="round" opacity="0.6" fill="none"/><path d="${SO.sm(pts.slice(0, 4), false)}" stroke="#8ab89a" stroke-width="${SO.w(w0 * 0.4)}" stroke-linecap="round" opacity="0.55" fill="none"/>`); }
    // pits and two old dents in the waist
    for (let k = 0; k < 14; k++) { const yy = (0.33 + r() * 0.28) * u, p = b.front(-0.8 + r() * 1.5, rAt(yy), yy); f.raw(`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${SO.w(1.8)}" ry="${SO.w(1.2)}" fill="#3a2410" opacity="0.6"/>`); }
    // the canons strapped down to the headstock
    for (const x of [-0.06, 0, 0.06]) SO.tube(f, F, [Ld(x - 0.02, 0.115), Ld(x - 0.022, 0.085), Ld(x, 0.073), Ld(x + 0.022, 0.085), Ld(x + 0.02, 0.115)], SO.w(7), br);
    for (const sx of [-1, 1]) { SO.slab(f, [q(sx * 0.13 - 0.02, 0.09), q(sx * 0.13 + 0.02, 0.09), q(sx * 0.11 + 0.02, -0.13), q(sx * 0.11 - 0.02, -0.13)], [4, -4], iron, { frontLum: 0.55 }); SO.rivet(f, q(sx * 0.13, 0.04), SO.w(4), iron); SO.rivet(f, q(sx * 0.12, -0.04), SO.w(4), iron); }
    // the clapper's ball inside the mouth, at the near lip it strikes, the lip worn bright there
    const Fb = [0.06 * u, 0.775 * u + 0.395 * u * Math.abs(t) * 0.62];
    // its iron rod, from the ball up into the dark of the mouth, only inside the mouth's opening
    { const mo = ellP([0, 0.775 * u], (0.4 - 0.03) * u, (0.4 - 0.03) * u * Math.abs(t), 0, 40); f.raw(`<g ${SO.clipTo(f, SO.pd(mo))}><path d="M${Fb[0].toFixed(1)} ${Fb[1].toFixed(1)} L${(0.01 * u).toFixed(1)} ${(0.62 * u).toFixed(1)}" stroke="${INK}" stroke-width="${SO.w(11)}"/><path d="M${Fb[0].toFixed(1)} ${Fb[1].toFixed(1)} L${(0.01 * u).toFixed(1)} ${(0.62 * u).toFixed(1)}" stroke="#4a4a50" stroke-width="${SO.w(6)}"/></g>`); }
    SO.lathe(f, p => p.map(z => [z[0] + Fb[0], z[1] + Fb[1]]), Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.06 + 0.88 * i / 8); return [0.05 * u * Math.sin(a), -0.05 * u * Math.cos(a)]; }), { mat: iron, t: -0.1 });
    { const pts = []; for (let k = 0; k <= 10; k++) { const th = Math.PI * (0.2 + 0.6 * k / 10); pts.push(Ld(0.393 * Math.cos(th), 0.775 + 0.393 * Math.abs(t) * Math.sin(th))); } f.raw(`<path d="${SO.sm(pts, false)}" stroke="#f4dca8" stroke-width="${SO.w(2.6)}" fill="none" opacity="0.75"/>`); }
  }, { fig: { wobble: 0.8 } });
  // it is ringing: dust shaken off it, falling
  C.layer('fx'); for (let i = 0; i < 18; i++) { const p = P(-0.5 + r() * 1.0, 0.1 + r() * 0.8, C.Z - 0.3); raw(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1.4 + r() * 1.6).toFixed(1)}" fill="#d8ccb0" opacity="${(0.25 + r() * 0.35).toFixed(2)}"/>`); }
  return C.svg();
}

// ============================================================================================ THE BRASS RESERVOIR
function reservoir(id, course, o = {}) {
  const C = floatSet(id, { seed: 53, size: 0.62, Yc: 0.3, look: 0.25, course });
  const { P, raw, r } = C, col = EF.COL[course];
  const PROF = [[0.075, 0.425], [0.085, 0.41], [0.07, 0.395], [0.09, 0.37], [0.14, 0.33], [0.165, 0.27], [0.17, 0.16], [0.163, 0.06], [0.15, 0.03], [0.158, 0.012], [0.155, 0]];
  const rAt = yy => { for (let i = 0; i < PROF.length - 1; i++) { const [ra, ya] = PROF[i], [rb, yb] = PROF[i + 1]; if (yy <= ya && yy >= yb) return ra + (rb - ra) * (ya - yy) / (ya - yb); } return 0.155; };
  C.prop(0, 0, C.Z, (f, m, u) => {
    const br = SO.MAT.brass(), iron = SO.MAT.darkIron(), q = L(u), F = p => p;
    const b = SO.lathe(f, F, PROF.map(([rr, y]) => q(rr, y)), { mat: br, t: 0.2, top: 'open', lip: 0.016 * u, inside: '#1a1008' });
    // the girth seams and the lap seam, riveted
    for (const yy of [0.11, 0.24]) { const rr = rAt(yy) + 0.002, pts = []; for (let k = 0; k <= 20; k++) pts.push(b.front(-1 + k / 10, rr * u, -yy * u)); SO.line(f, pts, 2.4, INK, { op: 0.8 }); SO.line(f, pts.map(p => [p[0], p[1] + SO.w(2)]), 1.4, '#f4dca0', { op: 0.45 }); for (let k = 1; k < 9; k++) SO.rivet(f, b.front(-0.95 + k * 0.21, rr * u, -yy * u + 0.007 * u), SO.w(2.6), br); }
    for (let k = 0; k < 8; k++) { const yy = 0.04 + k * 0.036; SO.rivet(f, b.front(-0.42, rAt(yy) * u, -yy * u), SO.w(2.6), br); }
    // the maker's stamp on the shoulder: a small round cartouche with a mark in it
    { const c = b.front(-0.1, rAt(0.3) * u, -0.3 * u); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(14)}" ry="${SO.w(9)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2)}" opacity="0.7"/><path d="M${(c[0] - SO.w(6)).toFixed(1)} ${(c[1] + SO.w(3)).toFixed(1)} l${SO.w(6)} ${SO.w(-7)} l${SO.w(6)} ${SO.w(7)} M${(c[0] - SO.w(3)).toFixed(1)} ${c[1].toFixed(1)} l${SO.w(6)} 0" stroke="${INK}" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.7"/>`); }
    // the sight-glass in its iron frame, the charge inside in the course's colour
    { const g0 = b.front(0.25, 0.172 * u, -0.05 * u), g1 = b.front(0.25, 0.172 * u, -0.29 * u), w2 = 0.022 * u;
      SO.face(f, [[g0[0] - w2, g0[1]], [g0[0] + w2, g0[1]], [g1[0] + w2, g1[1]], [g1[0] - w2, g1[1]]], iron, { lum: 0.5 });
      const lv = lerp(g0, g1, 0.62), wi = w2 * 0.55; f.raw(`<path d="${SO.pd([[g0[0] - wi, g0[1] - 4], [g0[0] + wi, g0[1] - 4], [lv[0] + wi, lv[1]], [lv[0] - wi, lv[1]]])}" fill="${mix(col.body, '#2a1a10', 0.2)}"/><path d="${SO.pd([[lv[0] - wi, lv[1]], [lv[0] + wi, lv[1]], [g1[0] + wi, g1[1] + 4], [g1[0] - wi, g1[1] + 4]])}" fill="#2a2418"/><path d="M${(g0[0] - wi * 0.3).toFixed(1)} ${(g0[1] - 6).toFixed(1)} L${(g1[0] - wi * 0.3).toFixed(1)} ${(g1[1] + 6).toFixed(1)}" stroke="#f4ecd0" stroke-width="${SO.w(1.6)}" opacity="0.6"/>`);
      for (const p of [g0, g1, lerp(g0, g1, 0.5)]) SO.rivet(f, p, SO.w(2.4), iron); }
    // lifting rings in their lugs, and the cock at the foot
    for (const sx of [-1, 1]) { const c = q(sx * 0.168, 0.3); SO.face(f, [[c[0] - sx * SO.w(2), c[1] - SO.w(6)], [c[0] + sx * SO.w(12), c[1] - SO.w(5)], [c[0] + sx * SO.w(12), c[1] + SO.w(5)], [c[0] - sx * SO.w(2), c[1] + SO.w(6)]], iron, { lum: 0.6 }); SO.tube(f, F, [[c[0] + sx * SO.w(10), c[1]], [c[0] + sx * 0.035 * u, c[1] + 0.025 * u], [c[0] + sx * 0.038 * u, c[1] + 0.065 * u], [c[0] + sx * 0.015 * u, c[1] + 0.08 * u], [c[0] + sx * SO.w(10), c[1] + 0.05 * u]], SO.w(4.4), iron); }
    SO.tube(f, F, [q(0.155, 0.05), q(0.215, 0.045), q(0.238, 0.028)], SO.w(10), br);
    SO.tube(f, F, [q(0.198, 0.088), q(0.198, 0.05)], SO.w(5), iron, { straight: true }); SO.tube(f, F, [q(0.18, 0.093), q(0.216, 0.093)], SO.w(5), iron, { straight: true });
    { const d = q(0.235, 0.022); f.raw(`<ellipse cx="${d[0].toFixed(1)}" cy="${(d[1] + SO.w(10)).toFixed(1)}" rx="${SO.w(3)}" ry="${SO.w(5)}" fill="${mix(col.body, '#2a1a10', 0.2)}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }   // a drop of the charge at the cock
    // wear: thumb-bright on the shoulder, a dent in the belly lit on its lower lip, verdigris low in the seams
    SO.line(f, [q(-0.13, 0.315), q(-0.156, 0.25), q(-0.165, 0.18)], 3.4, '#fff2c8', { op: 0.5 });
    { const c = b.front(0.38, 0.17 * u, -0.17 * u); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(14)}" ry="${SO.w(8)}" fill="#3a2a10" opacity="0.35"/><path d="M${(c[0] - SO.w(12)).toFixed(1)} ${(c[1] + SO.w(3)).toFixed(1)} q${SO.w(12)} ${SO.w(7)} ${SO.w(24)} 0" stroke="#fff0c0" stroke-width="${SO.w(2)}" fill="none" opacity="0.6"/>`); }
    for (const x of [-0.55, -0.1, 0.5]) { const p = b.front(x, 0.166 * u, -0.106 * u); f.raw(`<ellipse cx="${p[0].toFixed(1)}" cy="${(p[1] + SO.w(4)).toFixed(1)}" rx="${SO.w(7)}" ry="${SO.w(3)}" fill="#5e8a6e" opacity="0.55"/>`); }
    // the course on the brass: fire heats the neck to temper colours; the bolt burns a black ring and pits the lip
    const clip = SO.clipTo(f, SO.pd(b.out));
    if (course === 'fire') { let g = ''; for (const [y0, c2, op] of [[0.385, '#3a4a8a', 0.5], [0.36, '#6a3a6a', 0.42], [0.335, '#c8902a', 0.35]]) { const pts = []; for (let i = 0; i <= 20; i++) pts.push(b.front(-1 + i / 10, rAt(y0) * u, -y0 * u)); g += `<path d="${SO.sm(pts, false)}" stroke="${c2}" stroke-width="${SO.w(14)}" fill="none" opacity="${op}"/>`; } f.raw(`<g ${clip}>${g}</g>`); }
    else { let g = ''; const pts = []; for (let i = 0; i <= 20; i++) pts.push(b.front(-1 + i / 10, rAt(0.385) * u, -0.385 * u)); g += `<path d="${SO.sm(pts, false)}" stroke="#16100a" stroke-width="${SO.w(16)}" fill="none" opacity="0.55"/>`; f.raw(`<g ${clip}>${g}</g>`); for (let i = 0; i < 9; i++) { const yy = 0.36 + r() * 0.05, p = b.front(-0.8 + r() * 1.6, rAt(yy) * u, -yy * u); f.raw(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${SO.w(2.2)}" fill="#120c08"/>`); } }
    // the course's light on it from above: on the lip, the shoulder
    { const lc = course === 'fire' ? '#ffb050' : '#f4f0d0'; for (const [yy, w2, op] of [[0.41, 5, 0.9], [0.335, 7, 0.5], [0.29, 6, 0.3]]) { const rr = rAt(yy), pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (0.05 + 0.6 * i / 16); pts.push(b.front(-Math.cos(a), rr * u, -yy * u)); } SO.line(f, pts, w2, lc, { op }); } }   // on the front, toward the light's side
  });
  const mouth = C.rotPt(P(0, 0.425, C.Z)), k = C.K(C.Z);
  if (course === 'fire') { C.layer('fx'); raw(FX.fire(r, [mouth[0], mouth[1] + 4], k * 0.15, k * 0.3, { n: 5, drift: 0.05, smoke: 0.6 }));
    // the mouth's front lip over the flame's foot (it turns with the vessel)
    C.layer('fxr'); let lip = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; lip.push(P(Math.cos(a) * 0.08, 0.417, C.Z - Math.sin(a) * 0.08)); } raw(`<path d="${E.smooth(lip, false, 1)}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${E.smooth(lip, false, 1)}" stroke="#c8a050" stroke-width="3" fill="none" stroke-linecap="round"/>`); }
  else { C.layer('fx'); raw(FX.bolt(r, mouth, [mouth[0] + 60, Math.min(-40, mouth[1] - 320)], { w: 8, forks: 6, impact: false }) + FX.strike(r, mouth, 34));
    for (const sx of [-1, 1]) raw(FX.bolt(r, C.rotPt(P(sx * 0.07, 0.42, C.Z)), C.rotPt(P(sx * 0.19, 0.27, C.Z)), { w: 2.4, forks: 2, amp: 0.3, impact: false })); }
  return C.svg();
}

// ============================================================================================ STAINED BANDAGE
// A roll of linen bandage, its end hanging down from the roll and soaked through in uneven blots where it lay on the
// cuts; the hanging end turns once as it falls.
function bandage(id, o = {}) {
  const C = floatSet(id, { seed: 61, size: 0.3, Yc: 0.0, look: 0.3, shiftX: -40, shiftY: -20 });
  const { r } = C;
  C.prop(-0.05, -0.02, C.Z, (f, m, u) => { const lin = mat => mat, q = L(u), H0 = 0.1, R0 = 0.055, t = 0.32;
    const M = SO.mat('#ddd2bc', 'matte', { lit: '#f4ecd8' });
    // the loose end first, behind: it leaves the roll's right side and falls in a curl, as wide as the roll is tall;
    // where it turns, its other side shows
    const path = [[R0 - 0.01, 0.05], [R0 + 0.05, 0.045], [R0 + 0.1, 0.02], [R0 + 0.11, -0.04], [R0 + 0.08, -0.09], [R0 + 0.04, -0.11], [R0 + 0.05, -0.14]].map(([x, y]) => q(x, y));
    const hw = [H0, H0, H0 * 0.9, H0 * 0.35, H0 * 0.8, H0 * 0.9, H0 * 0.85].map(h => h * u * 0.5);
    const up = path.map((p, i) => [p[0] - hw[i] * 0.35, p[1] - hw[i]]), dn = path.map((p, i) => [p[0] + hw[i] * 0.35, p[1] + hw[i]]).reverse();
    const strip = [...up, ...dn];
    f.part(strip, { fill: '#d6cab0', shade: 0.4, hi: 0.1, inkW: 1.3, inkHeavy: 2.6, tex: 'weave' + f.o.seed, texOp: 0.3 });
    f.raw(`<path d="${SO.pd([up[2], up[3], up[4], dn[dn.length - 5], dn[dn.length - 4], dn[dn.length - 3]])}" fill="#a89a80" opacity="0.55"/>`);
    // blood soaked through in blots with darker rims, thickest where the strip lay on the cuts
    // blood soaked through where the strip lay along a cut: a line of blots, rust-dark at the rims, a pale diluted
    // ring round each, smaller and fainter outward through the layers
    { let st = ''; for (let k = 0; k < 14; k++) { const t2 = 0.3 + k * 0.42, i = Math.min(5, Math.floor(t2)), a = lerp(path[i], path[i + 1], t2 % 1), rr = (0.006 + r() * 0.008) * u * (k % 3 ? 1 : 1.5), off = Math.sin(k * 1.3) * hw[i] * 0.25, pts = [];
        for (let j2 = 0; j2 < 10; j2++) { const an = j2 / 10 * Math.PI * 2, m2 = 0.55 + r() * 0.7; pts.push([a[0] + Math.cos(an) * rr * m2 * 1.4, a[1] + off + Math.sin(an) * rr * m2]); }
        st += `<path d="${SO.sm(pts)}" fill="#c8a890" opacity="0.5" transform="translate(${SO.w(2)},${SO.w(2)})"/><path d="${SO.sm(pts)}" fill="#7a2014" opacity="${(0.55 + r() * 0.3).toFixed(2)}" stroke="#3e0c06" stroke-width="${SO.w(1.2)}"/>`; }
      f.raw(`<g ${SO.clipTo(f, SO.sm(strip))}>${st}</g>`); }
    // a drop of blood gathering at the end, another falling
    { const e0 = strip.reduce((a, b) => b[1] > a[1] ? b : a), e = [e0[0], e0[1] - hw[6] * 0.9]; f.raw(`<path d="M${(e[0] - SO.w(3)).toFixed(1)} ${(e[1] + hw[6] * 0.9).toFixed(1)} q0 ${SO.w(10)} ${SO.w(3)} ${SO.w(12)} q${SO.w(3)} ${SO.w(-2)} ${SO.w(3)} ${SO.w(-12)}" fill="#7a1810" stroke="${INK}" stroke-width="${SO.w(1.4)}"/><ellipse cx="${e[0].toFixed(1)}" cy="${(e[1] + hw[6] + SO.w(36)).toFixed(1)}" rx="${SO.w(3.4)}" ry="${SO.w(5)}" fill="#7a1810" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
    // the roll, stood on its end: a short cylinder of wound linen, the layers' edges ringing its side, the spiral on top
    const prof = [[R0 * 0.98, -H0], [R0, -H0 + 0.006 * u / u], [R0, 0], [R0 * 0.98, 0.004]].map(([rr, y]) => [rr * u, (y - 0.0) * -u]);
    const b = SO.lathe(f, p => p, [[R0 * 0.98, H0], [R0, H0 - 0.004], [R0, 0.004], [R0 * 0.98, 0]].map(([rr, y]) => q(rr, y)), { mat: M, t, top: 'flat' });
    for (let k = 1; k < 6; k++) { const yy = H0 * k / 6; SO.line(f, Array.from({ length: 21 }, (_, i) => b.front(-1 + i / 10, R0 * u, -yy * u)), 1.2, '#9a8e78', { op: 0.5 }); }
    // the top: the wound turns as a spiral round the hollow core, blood soaked into the outer turns on one side
    const top = q(0, H0); let sp = []; for (let k = 0; k <= 90; k++) { const a = k / 90 * Math.PI * 2 * 5, rr = (0.22 + 0.76 * k / 90) * R0 * u; sp.push([top[0] + Math.cos(a) * rr, top[1] + Math.sin(a) * rr * t]); } f.line(sp, 1.2, '#8a7e68', { op: 0.75 });
    f.flat(ellP(top, R0 * u * 0.2, R0 * u * 0.2 * t), '#2a2218');
    f.line(ellP(top, R0 * u * 0.92, R0 * u * 0.92 * t, 0, 30).slice(0, 9), 4, '#7a2418', { op: 0.5 });
    // where the end leaves the roll, the strip runs round its right side
    SO.line(f, Array.from({ length: 6 }, (_, i) => b.front(0.55 + i * 0.09, R0 * u, -H0 * 0.5 * u)), 1.4, '#8a7e68', { op: 0.6 });
    void prof; void lin;
  });
  return C.svg();
}

// ============================================================================================ GREAT HELM
function greathelm(id, o = {}) {
  const C = floatSet(id, { seed: 71, size: 0.42, Yc: 0.19, look: 0.28 });
  const { r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const st = SO.mat('#6e7074', 'metal', { lit: '#c8cac8' }), br = SO.MAT.brass(), q = L(u), F = p => p;
    const prof = [[0.118, 0.37], [0.13, 0.355], [0.135, 0.3], [0.138, 0.18], [0.142, 0.06], [0.145, 0.0]];
    const t = 0.16, b = SO.lathe(f, F, prof.map(([rr, y]) => q(rr, y)), { mat: st, t, top: 'flat' });
    const rAt = yy => { for (let i = 0; i < prof.length - 1; i++) { const [ra, ya] = prof[i], [rb, yb] = prof[i + 1]; if (yy <= ya && yy >= yb) return ra + (rb - ra) * (ya - yy) / (ya - yb); } return 0.145; };
    const fr = (x, y) => b.front(x, rAt(y) * u, -y * u);
    // the plates: the top plate riveted round, the brow band, the side seams riveted down
    for (let k = 0; k < 11; k++) SO.rivet(f, fr(-0.9 + k * 0.18, 0.345), SO.w(2.4), st);
    SO.band(f, F, prof.map(([rr, y]) => q(rr, y)), -0.3 * u, -0.272 * u, { mat: st, t, dr: 0.004 * u });
    for (const x of [-0.82, 0.82]) { SO.line(f, [fr(x, 0.27), fr(x, 0.02)], 2.2, INK, { op: 0.8 }); for (let k = 0; k < 6; k++) SO.rivet(f, fr(x + (x < 0 ? 0.06 : -0.06), 0.25 - k * 0.045), SO.w(2.2), st); }
    // the sights either side of the brass cross, their lower lips lit
    for (const sx of [-1, 1]) { const a = fr(sx * 0.1, 0.235), c = fr(sx * 0.7, 0.235), h = 0.012 * u;
      f.raw(`<path d="${SO.pd([[a[0], a[1] - h], [c[0], c[1] - h], [c[0], c[1] + h], [a[0], a[1] + h]])}" fill="#070504" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="M${a[0].toFixed(1)} ${(a[1] + h + SO.w(2)).toFixed(1)} L${c[0].toFixed(1)} ${(c[1] + h + SO.w(2)).toFixed(1)}" stroke="#d8dad8" stroke-width="${SO.w(1.8)}" opacity="0.7"/>`); }
    { const top = fr(0, 0.33), bot = fr(0, 0.04), wd = 0.018 * u; SO.face(f, [[top[0] - wd, top[1]], [top[0] + wd, top[1]], [bot[0] + wd, bot[1]], [bot[0] - wd, bot[1]]], br, { lum: 0.75 }); const ar = fr(-0.65, 0.27), ar2 = fr(0.65, 0.27); SO.face(f, [[ar[0], ar[1] - wd * 0.6], [ar2[0], ar2[1] - wd * 0.6], [ar2[0], ar2[1] + wd * 0.6], [ar[0], ar[1] + wd * 0.6]], br, { lum: 0.75 }); for (const p of [top, bot, ar, ar2, fr(0, 0.18)]) SO.rivet(f, p, SO.w(2.6), br); }
    // the breaths: a cross of punched holes low on the right, each lit on its lower lip
    for (const [dx, dy] of [[0, 0], [0.12, 0], [-0.12, 0], [0, 0.035], [0, -0.035], [0.24, 0], [0, 0.07]]) { const p = fr(0.42 + dx, 0.13 + dy); f.raw(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${SO.w(2.8)}" fill="#070504"/><path d="M${(p[0] - SO.w(2)).toFixed(1)} ${(p[1] + SO.w(3)).toFixed(1)} l${SO.w(4)} 0" stroke="#d8dad8" stroke-width="${SO.w(1)}" opacity="0.6"/>`); }
    // a dent in the left cheek, a long scrape across the brow, rust bloomed at the rivets low down
    { const c = fr(-0.55, 0.13); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(16)}" ry="${SO.w(10)}" fill="#2a2a2e" opacity="0.45"/><path d="M${(c[0] - SO.w(14)).toFixed(1)} ${(c[1] + SO.w(4)).toFixed(1)} q${SO.w(14)} ${SO.w(9)} ${SO.w(28)} 0" stroke="#e8eae8" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.7"/>`); }
    SO.line(f, [fr(-0.75, 0.3), fr(-0.2, 0.28), fr(0.15, 0.29)], 1.6, '#eef0ee', { op: 0.75 });
    for (const p of [fr(-0.76, 0.07), fr(0.76, 0.03), fr(0.5, 0.33)]) f.raw(`<ellipse cx="${p[0].toFixed(1)}" cy="${(p[1] + SO.w(3)).toFixed(1)}" rx="${SO.w(7)}" ry="${SO.w(4)}" fill="#7a3a18" opacity="0.5"/>`);
    // blood: dark on the front of the rim, running from under it, a drop falling from the lowest point
    SO.line(f, Array.from({ length: 11 }, (_, i) => fr(-0.6 + i * 0.1, 0.004)), 5, '#4a0c08', { op: 0.9 });
    for (const [x, len] of [[-0.3, 0.03], [0.1, 0.05], [0.35, 0.02]]) { const a = fr(x, 0.0); f.raw(`<path d="M${(a[0] - SO.w(3)).toFixed(1)} ${a[1].toFixed(1)} q0 ${(len * u * 0.7).toFixed(1)} ${SO.w(3)} ${(len * u).toFixed(1)} q${SO.w(3)} ${(-len * u * 0.3).toFixed(1)} ${SO.w(3)} ${(-len * u).toFixed(1)}" fill="#5a0e08" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
    { const a = fr(0.1, 0.0); f.raw(`<ellipse cx="${a[0].toFixed(1)}" cy="${(a[1] + 0.09 * u).toFixed(1)}" rx="${SO.w(3.4)}" ry="${SO.w(5)}" fill="#5a0e08" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
  });
  return C.svg();
}

// ============================================================================================ DIAL (void)
// A brass dial plate, thick, its edge bevelled: an engraved chapter ring of numerals, quarter marks, a rose at the
// centre, the single iron hand on its arbor, four fixing rivets. Where IIII was, the void has taken the brass clean out:
// a hole through the plate with nothing behind it, the hand's tip gone with it.
function dial(id, o = {}) {
  const C = floatSet(id, { seed: 83, size: 0.44, Yc: 0, look: 0.0, course: 'void' });
  const { P, raw } = C, R0 = 0.2;
  C.prop(0, 0, C.Z, (f, m, u) => { const br = SO.MAT.brass(), q = L(u);
    // the plate's edge: a narrow band of its thickness seen at the lower right, then the face
    f.raw(`<circle cx="${SO.w(5)}" cy="${SO.w(6)}" r="${(R0 * u).toFixed(1)}" fill="${br.sh}" stroke="${INK}" stroke-width="${SO.w(7)}"/>`);
    SO.face(f, ellP([0, 0], R0 * u, R0 * u, 0, 56), br, { lum: 0.8, smooth: true, ink: 6 });
    f.raw(`<circle cx="0" cy="0" r="${(R0 * 0.94 * u).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${SO.w(1.6)}" opacity="0.6"/>`);   // the bevel
    for (const rr of [0.84, 0.6]) f.raw(`<circle cx="0" cy="0" r="${(R0 * rr * u).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    NUM.forEach((n, i) => { if (i === 4) return; const a = -Math.PI / 2 + i * Math.PI / 6, rr = R0 * 0.72 * u, c = [Math.cos(a) * rr, Math.sin(a) * rr], h = 0.032 * u, w0 = 0.008 * u;
      let x = -((n.length - 1) * w0 * 1.5) / 2, st = ''; for (const ch of n) { for (const sg of STROKE[ch] || []) { const pts = sg.map(([gx, gy]) => { const lx = x + (gx - 0.5) * w0 * 1.3, ly = (gy - 0.5) * h; return [c[0] + lx * Math.cos(a + Math.PI / 2) - ly * Math.sin(a + Math.PI / 2), c[1] + lx * Math.sin(a + Math.PI / 2) + ly * Math.cos(a + Math.PI / 2)]; }); st += SO.pd(pts, false) + ' '; } x += w0 * (ch === 'I' ? 1.3 : 1.9); }
      f.raw(`<path d="${st}" stroke="${INK}" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round"/>`); });
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r1 = R0 * 0.84 * u, r2 = R0 * (i % 4 ? 0.88 : 0.92) * u; f.raw(`<path d="M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)} L${(Math.cos(a) * r2).toFixed(1)} ${(Math.sin(a) * r2).toFixed(1)}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; f.raw(`<path d="M0 0 Q${(Math.cos(a + 0.45) * 0.06 * u).toFixed(1)} ${(Math.sin(a + 0.45) * 0.06 * u).toFixed(1)} ${(Math.cos(a) * 0.095 * u).toFixed(1)} ${(Math.sin(a) * 0.095 * u).toFixed(1)} Q${(Math.cos(a - 0.25) * 0.05 * u).toFixed(1)} ${(Math.sin(a - 0.25) * 0.05 * u).toFixed(1)} 0 0" stroke="${INK}" stroke-width="${SO.w(1.3)}" fill="${i % 2 ? 'none' : '#8a6a2e'}" opacity="0.7"/>`); }
    // the iron hand, its tip toward the missing hour
    const a = -Math.PI / 2 + 4 * Math.PI / 6 - 0.1; SO.tube(f, p => p, [[-Math.cos(a) * 0.04 * u, -Math.sin(a) * 0.04 * u], [Math.cos(a) * 0.055 * u, Math.sin(a) * 0.055 * u]], SO.w(6), SO.MAT.darkIron(), { straight: true });
    f.raw(`<path d="${SO.pd([[Math.cos(a) * 0.055 * u + Math.cos(a + 1.6) * SO.w(7), Math.sin(a) * 0.055 * u + Math.sin(a + 1.6) * SO.w(7)], [Math.cos(a) * 0.08 * u, Math.sin(a) * 0.08 * u], [Math.cos(a) * 0.055 * u + Math.cos(a - 1.6) * SO.w(7), Math.sin(a) * 0.055 * u + Math.sin(a - 1.6) * SO.w(7)]])}" fill="#3e3f44" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    SO.rivet(f, [0, 0], SO.w(7), br);
    for (const a2 of [0.8, 2.3, 3.9, 5.5]) SO.rivet(f, [Math.cos(a2) * R0 * 0.965 * u, Math.sin(a2) * R0 * 0.965 * u], SO.w(3.6), br);
    SO.line(f, ellP([0, 0], R0 * 0.97 * u, R0 * 0.97 * u, 0, 40).slice(23, 33), 3, '#fff0c0', { op: 0.6 });
    // tarnish in the engraving low down, a scratch across the ring
    f.raw(`<path d="M${q(-0.12, -0.08).join(' ')} Q${q(-0.05, -0.12).join(' ')} ${q(0.04, -0.14).join(' ')}" stroke="#5a4a1a" stroke-width="${SO.w(10)}" fill="none" opacity="0.25"/>`);
    SO.line(f, [q(-0.15, 0.06), q(-0.05, 0.1)], 1.4, '#fff4d0', { op: 0.6 });
  });
  // the void's bite where IIII was: through the plate, nothing behind it
  { const a = -Math.PI / 2 + 4 * Math.PI / 6; C.layer('fxr'); raw(voidHole(C, Math.cos(a) * R0 * 0.72, -Math.sin(a) * R0 * 0.72, C.Z - 0.001, 0.042, 0.038, '#e0c070', 9, true)); voidLight(C, Math.cos(a) * R0 * 0.72, -Math.sin(a) * R0 * 0.72, 0.042, 0.038); }
  return C.svg();
}

// ============================================================================================ CUTPURSE (void)
// A leather purse, slit along its side; the coins slide out of the slit and drop into a hand glass held face up
// beneath it, and sink into the glass as into black water.
function cutpurse(id, o = {}) {
  const C = floatSet(id, { seed: 91, size: 0.36, Yc: 0.08, look: 0.22, course: 'void' });
  const { P, raw, r } = C;
  // the glass below: an oval in a turned wooden frame, its handle out to the right, tilted toward us
  C.prop(0.02, -0.06, C.Z, (f, m, u) => { const q = L(u), oak = SO.MAT.oak(), rx = 0.11 * u, ry = 0.045 * u;
    SO.tube(f, p => p, [q(0.1, -0.005), q(0.2, -0.02), q(0.26, -0.03)], SO.w(16), oak);
    f.raw(`<ellipse cx="${SO.w(3)}" cy="${SO.w(5)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${oak.sh}" stroke="${INK}" stroke-width="${SO.w(6)}"/>`);
    f.raw(`<ellipse cx="0" cy="0" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${oak.mid}" stroke="${INK}" stroke-width="${SO.w(6)}"/>`);
    const id2 = SO.clipTo(f, SO.pd(ellP([0, 0], rx * 0.84, ry * 0.8, 0, 40)));
    let g = `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="#1c1a22"/><path d="M${(-rx * 0.7).toFixed(1)} ${(ry * 0.6).toFixed(1)} L${(-rx * 0.2).toFixed(1)} ${(-ry * 0.9).toFixed(1)} L${(rx * 0.05).toFixed(1)} ${(-ry * 0.9).toFixed(1)} L${(-rx * 0.45).toFixed(1)} ${(ry * 0.6).toFixed(1)} Z" fill="#a8acb4" opacity="0.35"/>`;
    for (let i = 0; i < 3; i++) g += `<ellipse cx="${(rx * 0.15).toFixed(1)}" cy="0" rx="${(rx * (0.2 + i * 0.13)).toFixed(1)}" ry="${(ry * (0.25 + i * 0.16)).toFixed(1)}" fill="none" stroke="#5e4a72" stroke-width="${SO.w(2)}" opacity="${(0.75 - i * 0.2).toFixed(2)}"/>`;
    // the coins half gone into it: only their upper rims above the surface
    for (const [x, s2] of [[0.15, 1], [0.32, 0.6]]) { const cx = rx * x, cw = 0.022 * u; g += `<path d="M${(cx - cw).toFixed(1)} 0 A${cw.toFixed(1)} ${(cw * 0.9 * s2).toFixed(1)} 0 0 1 ${(cx + cw).toFixed(1)} 0 Z" fill="#b8963e" stroke="${INK}" stroke-width="${SO.w(2)}"/>`; }
    f.raw(`<g ${id2}>${g}</g>`); f.raw(`<ellipse cx="0" cy="0" rx="${(rx * 0.84).toFixed(1)}" ry="${(ry * 0.8).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
    SO.line(f, ellP([0, 0], rx * 0.96, ry * 0.92, 0, 30).slice(16, 24), 3, '#c8a070', { op: 0.6 });
  });
  // the coins falling from the slit to the glass: each a disc turning as it falls, the lowest about to enter
  C.layer('fx');
  for (const [x, y, ang] of [[0.04, 0.05, 0.3], [0.04, 0.02, 1.2], [0.04, -0.01, 0.1]]) { const top = C.rotPt(P(0.04, 0.06, C.Z)), k = C.K(C.Z), c = [top[0], top[1] + (0.06 - y) * k], rr = k * 0.022, ry = rr * Math.abs(Math.cos(ang)) + rr * 0.12;
    raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${rr.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#b8963e" stroke="${INK}" stroke-width="3"/><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(rr * 0.65).toFixed(1)}" ry="${(ry * 0.65).toFixed(1)}" fill="none" stroke="#7a5e1e" stroke-width="1.8"/><path d="M${(c[0] - rr * 0.6).toFixed(1)} ${(c[1] - ry * 0.4).toFixed(1)} A${rr.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(c[0] + rr * 0.2).toFixed(1)} ${(c[1] - ry * 0.85).toFixed(1)}" stroke="#f4e0a0" stroke-width="2.2" fill="none"/>`); }
  C.layer('mid');
  // the purse: soft leather gathered at the neck, its drawstring knotted, slit low on its right side
  C.prop(-0.03, 0.06, C.Z, (f, m, u) => { const q = L(u), lea = '#6a4428';
    const body = [q(-0.12, 0.0), q(-0.04, -0.02), q(0.06, -0.015), q(0.12, 0.02), q(0.125, 0.07), q(0.09, 0.12), q(0.04, 0.15), q(0.02, 0.165), q(-0.03, 0.165), q(-0.07, 0.14), q(-0.12, 0.09), q(-0.135, 0.04)];
    part(f, body, lea, { shade: 0.5, hi: 0.18 });
    part(f, [q(-0.04, 0.16), q(0.04, 0.16), q(0.065, 0.205), q(0.025, 0.188), q(0.0, 0.215), q(-0.022, 0.188), q(-0.065, 0.205)], mix(lea, '#e8c898', 0.12), { shade: 0.4 });
    f.line([q(-0.045, 0.165), q(0.0, 0.158), q(0.045, 0.165)], 2.6, '#c8b088'); f.line([q(0.04, 0.163), q(0.075, 0.13), q(0.085, 0.1)], 2.2, '#c8b088'); f.line([q(0.04, 0.163), q(0.065, 0.11)], 2.2, '#c8b088');
    for (const [a, b] of [[q(-0.09, 0.12), q(-0.06, 0.03)], [q(-0.01, 0.15), q(0.01, 0.06)], [q(0.07, 0.12), q(0.07, 0.05)]]) f.line([a, b], 2, mix(lea, '#0a0604', 0.6), { op: 0.65 });
    f.stitches([q(-0.13, 0.05), q(-0.1, 0.11), q(-0.05, 0.145)], '#c8b088', 1.6);
    // scuffs and a darker patch where it was handled
    f.flat(ellP(q(-0.05, 0.08), 0.03 * u, 0.02 * u), mix(lea, '#0a0604', 0.4), { op: 0.35 });
    // the slit: a clean knife cut low on the right, its edges curled apart, a coin in its lips
    f.flat([q(0.03, 0.0), q(0.08, 0.005), q(0.11, 0.025), q(0.1, 0.035), q(0.075, 0.018), q(0.04, 0.012)], '#0e0806');
    f.line([q(0.03, -0.003), q(0.08, 0.002), q(0.112, 0.022)], 1.6, '#c89868', { op: 0.85 });
    { const c = q(0.07, 0.008); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(13)}" ry="${SO.w(5)}" fill="#b8963e" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
  });
  // the glass's black water lit violet round its rim, the void's motes drawn down into it
  C.layer('fx'); { const c = C.rotPt(P(0.02, -0.06, C.Z)), k = C.K(C.Z), d = FX.S(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return C.rotPt(P(0.02 + Math.cos(a) * 0.092, -0.06 + Math.sin(a) * 0.036, C.Z)); })); raw(FX.voidAura(r, c, k * 0.045, d)); }
  return C.svg();
}

// ============================================================================================ BEAK MASK
function beakMask(id, o = {}) {
  const C = floatSet(id, { seed: 101, size: 0.36, Yc: 0.08, look: 0.15, shiftX: -60, fill: 0.62 });
  const { P, raw, r } = C;
  C.prop(-0.08, 0, C.Z, (f, m, u) => { const q = L(u), lea = '#5e3e26', br = SO.MAT.brass();
    // the strap behind first, hanging from the back of the hood, its buckle on it
    SO.tube(f, p => p, [q(-0.12, 0.13), q(-0.17, 0.08), q(-0.18, 0.0), q(-0.16, -0.06)], SO.w(9), SO.mat('#4a3020', 'matte'));
    { const c = q(-0.18, 0.02); f.raw(`<rect x="${(c[0] - SO.w(9)).toFixed(1)}" y="${(c[1] - SO.w(8)).toFixed(1)}" width="${SO.w(18)}" height="${SO.w(16)}" rx="${SO.w(3)}" fill="none" stroke="${INK}" stroke-width="${SO.w(7)}"/><rect x="${(c[0] - SO.w(9)).toFixed(1)}" y="${(c[1] - SO.w(8)).toFixed(1)}" width="${SO.w(18)}" height="${SO.w(16)}" rx="${SO.w(3)}" fill="none" stroke="#c8a050" stroke-width="${SO.w(3)}"/><path d="M${(c[0] - SO.w(7)).toFixed(1)} ${c[1].toFixed(1)} L${(c[0] + SO.w(7)).toFixed(1)} ${c[1].toFixed(1)}" stroke="#c8a050" stroke-width="${SO.w(2.4)}"/>`); }
    // the hood: a dome of stitched panels
    const hood = [q(-0.13, 0.0), q(0.06, 0.0), q(0.12, 0.05), q(0.13, 0.12), q(0.1, 0.18), q(0.03, 0.21), q(-0.06, 0.2), q(-0.12, 0.15), q(-0.15, 0.07)];
    part(f, hood, lea, { shade: 0.5, hi: 0.15 });
    // the hood's open back, where the face goes in: its dark mouth, the leather's edge turned and stitched round it
    f.raw(`<path d="${SO.sm([q(-0.15, 0.06), q(-0.135, 0.13), q(-0.1, 0.17), q(-0.08, 0.12), q(-0.1, 0.06), q(-0.125, 0.03)])}" fill="#120a06" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    f.stitches([q(-0.075, 0.12), q(-0.095, 0.06), q(-0.12, 0.03)], '#b89a70', 1.4);
    for (const pts of [[q(-0.1, 0.17), q(-0.02, 0.12), q(0.05, 0.02)], [q(0.0, 0.205), q(0.06, 0.12), q(0.09, 0.03)], [q(-0.14, 0.1), q(-0.07, 0.06), q(0.0, 0.0)]]) { f.line(pts, 2, mix(lea, '#0a0604', 0.6)); f.stitches(pts.map(p => add(p, [4, 0])), '#b89a70', 1.3); }
    // the beak: a long tapering cone curving down, its seam along the top, its tip open
    const top = [q(0.09, 0.16), q(0.2, 0.15), q(0.31, 0.11), q(0.41, 0.06), q(0.46, 0.03)], bot = [q(0.46, 0.015), q(0.38, 0.02), q(0.26, 0.03), q(0.14, 0.04), q(0.1, 0.05)];
    part(f, [...top, ...bot], mix(lea, '#7a5a3a', 0.25), { shade: 0.45, hi: 0.2 });
    f.line(top.map(p => add(p, [0, 3])), 2, '#d8b888', { op: 0.6 }); f.stitches(top.map(p => add(p, [0, 7])), '#b89a70', 1.4);
    for (let k = 1; k < 5; k++) { const a = top[k], b = bot[4 - k]; f.line([a, lerp(a, b, 0.5), b], 1.4, mix(lea, '#0a0604', 0.5), { op: 0.5 }); }
    f.flat([q(0.455, 0.03), q(0.47, 0.022), q(0.455, 0.012)], '#0e0806');
    // wear: the leather rubbed pale along the beak's ridge, a crack across it, a darker stain where breath and herbs sweated
    f.line([q(0.2, 0.148), q(0.3, 0.115)], 4, '#a8845a', { op: 0.45 }); f.line([q(0.33, 0.1), q(0.34, 0.07)], 1.6, INK, { op: 0.8 });
    f.flat(ellP(q(0.36, 0.045), 0.04 * u, 0.012 * u, -0.3), '#2a1a0e', { op: 0.35 });
    // the glass eye in its brass rim
    { const c = q(0.06, 0.13), rr = 0.034 * u; f.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="${(rr * 1.2 + SO.w(4)).toFixed(1)}" fill="${INK}"/><circle cx="${c[0]}" cy="${c[1]}" r="${(rr * 1.2).toFixed(1)}" fill="#c8a050"/><circle cx="${c[0] - SO.w(1)}" cy="${c[1] - SO.w(1)}" r="${(rr * 1.05).toFixed(1)}" fill="none" stroke="#f0d890" stroke-width="${SO.w(1.6)}" opacity="0.7"/>`);
      f.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="${(rr * 0.82).toFixed(1)}" fill="#2a3a30" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${(c[0] - rr * 0.5).toFixed(1)} ${(c[1] - rr * 0.15).toFixed(1)} L${(c[0] + rr * 0.1).toFixed(1)} ${(c[1] - rr * 0.6).toFixed(1)}" stroke="#d8e8d0" stroke-width="${SO.w(3)}" stroke-linecap="round" opacity="0.8"/>`);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; SO.rivet(f, [c[0] + Math.cos(a) * rr * 1.2, c[1] + Math.sin(a) * rr * 1.2], SO.w(1.8), br); } }
  });
  // herbs crumbling out of the open tip and falling: torn leaf bits, lavender heads, stalks, dust, thinning as they fall
  C.layer('fx');
  const tip = [0.38, 0.02], tipS = C.rotPt(P(tip[0], tip[1], C.Z)), k0 = C.K(C.Z); let hb = '';
  for (let i = 0; i < 40; i++) { const fall = Math.pow(r(), 0.8), q0 = [tipS[0] + (r() - 0.5) * 0.02 * k0 * (1 - fall * 0.5), tipS[1] + fall * 0.16 * k0], k = C.K(C.Z), sz = k * (0.004 + r() * 0.005) * (1 - fall * 0.4), kind = i % 5, ang = r() * Math.PI;
    if (kind === 0) hb += `<path d="M${q0[0].toFixed(1)} ${q0[1].toFixed(1)} l${(Math.cos(ang) * sz * 3).toFixed(1)} ${(Math.sin(ang) * sz * 3).toFixed(1)}" stroke="#5a4a2a" stroke-width="2.4" stroke-linecap="round"/>`;
    else if (kind === 1) { const pts = [0, 1, 2, 3, 4].map(j => [q0[0] + Math.cos(ang + j * 1.25) * sz * (0.8 + r() * 0.8) * 1.6, q0[1] + Math.sin(ang + j * 1.25) * sz * (0.8 + r()) * 1.2]); hb += `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L')} Z" fill="${['#5a6236', '#6a6a3a', '#4e5a30'][i % 3]}" stroke="${INK}" stroke-width="1.4"/>`; }
    else if (kind === 2) for (let j = 0; j < 4; j++) hb += `<circle cx="${(q0[0] + j * sz * 0.7 * Math.cos(ang)).toFixed(1)}" cy="${(q0[1] + j * sz * 0.7 * Math.sin(ang)).toFixed(1)}" r="${(sz * 0.42).toFixed(1)}" fill="#6a5a7a" stroke="${INK}" stroke-width="1"/>`;
    else hb += `<circle cx="${q0[0].toFixed(1)}" cy="${q0[1].toFixed(1)}" r="${(sz * 0.3).toFixed(1)}" fill="#7a6a4a" opacity="0.8"/>`; }
  raw(hb);
  return C.svg();
}

// ============================================================================================ CHALK THE NAMES
// A writing slate in its oak frame, names chalked on it, the dead struck through, the last one unfinished; the chalk
// stub hangs from the frame on its string. Smudges where names were wiped and written again.
function slate(id, o = {}) {
  const C = floatSet(id, { seed: 111, size: 0.42, Yc: -0.03, look: 0.0, shiftY: -30 });
  const { r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), oak = SO.MAT.oak(), W2 = 0.27, H2 = 0.17, fw = 0.03;
    // the frame: four oak rails, pegged at the corners, the joints showing; its thickness at the lower right
    SO.slab(f, [q(-W2, H2), q(W2, H2), q(W2, -H2), q(-W2, -H2)], [SO.w(7), SO.w(7)], oak, { frontLum: 0.75 });
    for (const [x0, y0, x1, y1] of [[-W2, H2, W2, H2 - fw], [-W2, -H2 + fw, W2, -H2], [-W2, H2 - fw, -W2 + fw, -H2 + fw], [W2 - fw, H2 - fw, W2, -H2 + fw]]) f.raw(`<path d="${SO.pd([q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1)])}" fill="none" stroke="${INK}" stroke-width="${SO.w(1.8)}"/>`);
    for (const [x, y] of [[-W2 + fw / 2, H2 - fw / 2], [W2 - fw / 2, H2 - fw / 2], [-W2 + fw / 2, -H2 + fw / 2], [W2 - fw / 2, -H2 + fw / 2]]) SO.rivet(f, q(x, y), SO.w(3.4), SO.mat('#4a3420', 'matte'));
    for (let k = 0; k < 4; k++) f.line([q(-W2 + 0.06 + k * 0.13, H2 - 0.006), q(-W2 + 0.1 + k * 0.13, H2 - 0.022)], 1.2, '#2a1a0e', { op: 0.5 });
    // the slate: dark grey, a little lighter where it has been wiped, the grain of the stone in faint streaks
    const sl = [q(-W2 + fw, H2 - fw), q(W2 - fw, H2 - fw), q(W2 - fw, -H2 + fw), q(-W2 + fw, -H2 + fw)];
    SO.face(f, sl, SO.mat('#34363a', 'matte', { lit: '#5a5e64' }), { lum: 0.75, ink: 3 });
    const clip = SO.clipTo(f, SO.pd(sl)); let g = '';
    for (const [x, y, rx, ry] of [[0.08, 0.04, 0.09, 0.03], [-0.15, -0.08, 0.07, 0.025]]) { const c = q(x, y); g += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(rx * u).toFixed(1)}" ry="${(ry * u).toFixed(1)}" fill="#8a8c90" opacity="0.18"/>`; }
    for (let k = 0; k < 6; k++) { const y = -H2 + fw + (k + 0.5) * (2 * (H2 - fw)) / 6; g += `<path d="M${q(-W2, y).join(' ')} L${q(W2, y + 0.01).join(' ')}" stroke="#2a2c30" stroke-width="${SO.w(1.2)}" opacity="0.5"/>`; }
    // the names, in chalk capitals, the dead struck through; the last unfinished
    const write = (x0, y0, name, strike, h = 0.03) => { let st = '', x = x0; for (const ch of name) { for (const sg of STROKE[ch] || []) st += 'M' + sg.map(([gx, gy]) => q(x + gx * h * 0.62 + (r() - 0.5) * 0.0015, y0 + h - gy * h + (r() - 0.5) * 0.0015).map(v => v.toFixed(1)).join(' ')).join(' L') + ' '; x += h * (ch === 'I' ? 0.5 : 0.82); }
      let s2 = `<path d="${st}" stroke="#e8e6de" stroke-width="${SO.w(3.4)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
      if (strike) s2 += `<path d="M${q(x0 - 0.008, y0 + h * 0.4).join(' ')} L${q(x + 0.004, y0 + h * 0.6).join(' ')}" stroke="#e8e6de" stroke-width="${SO.w(3.4)}" opacity="0.9" stroke-linecap="round"/>`; return s2; };
    g += write(-0.21, 0.08, 'ODO', true) + write(-0.03, 0.08, 'WALTER', true) + write(-0.21, 0.02, 'HUGH', true) + write(-0.03, 0.02, 'ISOLDE', false) + write(-0.21, -0.04, 'AGNES', false) + write(-0.03, -0.04, 'MARGER', true) + write(-0.21, -0.1, 'EDMU', false);
    g += `<path d="M${q(-0.21, -0.11).join(' ')} L${q(0.2, -0.11).join(' ')}" stroke="#d8d6ce" stroke-width="${SO.w(1)}" opacity="0.25"/>`;
    f.raw(`<g ${clip}>${g}</g>`);
    // the chalk stub hanging from the frame's corner on its string
    const h0 = q(W2 - 0.02, -H2), h1 = q(W2 - 0.015, -H2 - 0.035);
    f.raw(`<path d="M${h0.join(' ')} Q${h0[0] + SO.w(4)} ${(h0[1] + h1[1]) / 2} ${h1.join(' ')}" stroke="${INK}" stroke-width="${SO.w(3.4)}" fill="none"/><path d="M${h0.join(' ')} Q${h0[0] + SO.w(4)} ${(h0[1] + h1[1]) / 2} ${h1.join(' ')}" stroke="#a89070" stroke-width="${SO.w(1.6)}" fill="none"/>`);
    part(f, [[h1[0] - SO.w(7), h1[1]], [h1[0] + SO.w(7), h1[1]], [h1[0] + SO.w(6), h1[1] + 0.035 * u], [h1[0] - SO.w(6), h1[1] + 0.035 * u]], '#ece8dc', { shade: 0.35, inkW: 1.2 });
  });
  return C.svg();
}

// ============================================================================================ SILENCE (void): the padlock
// A heavy iron padlock, locked: a thick shackle, a shouldered body riveted at its corners, the keyhole under its swung
// cover. The void has eaten a hole clean through the body beside the keyhole, nothing behind it.
function padlock(id, o = {}) {
  const C = floatSet(id, { seed: 121, size: 0.3, Yc: 0.0, look: 0.1, course: 'void' });
  const { raw } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.MAT.iron(), dark = SO.MAT.darkIron();
    // the shackle: a round bar bent in a U, both legs down into the body
    SO.tube(f, p => p, [q(0.055, 0.03), q(0.056, 0.1), q(0.046, 0.128), q(0.0, 0.148), q(-0.046, 0.128), q(-0.056, 0.1), q(-0.055, 0.03)], SO.w(13) * 1.6, iron);
    // the body: a shouldered block, its top and right side showing
    const body = [q(-0.1, 0.04), q(0.1, 0.04), q(0.106, -0.04), q(0.09, -0.085), q(0.06, -0.11), q(-0.06, -0.11), q(-0.09, -0.085), q(-0.106, -0.04)];
    SO.slab(f, body, [SO.w(12), SO.w(-10)], iron, { frontLum: 0.74 });
    f.raw(`<path d="${SO.pd(body.map(p => [p[0] * 0.9, (p[1] + 0.035 * u) * 0.9 - 0.035 * u]))}" fill="none" stroke="${INK}" stroke-width="${SO.w(2)}" opacity="0.8"/>`);
    f.raw(`<path d="M${q(-0.098, 0.022).join(' ')} L${q(0.098, 0.022).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${q(-0.096, 0.018).join(' ')} L${q(0.096, 0.018).join(' ')}" stroke="#c8c8c4" stroke-width="${SO.w(1.4)}" opacity="0.6"/>`);
    // the keyhole and its cover swung aside on a rivet
    f.raw(`<path d="${SO.pd([q(-0.012, -0.015), q(0.012, -0.015), q(0.015, -0.03), q(0.006, -0.036), q(0.01, -0.075), q(-0.01, -0.075), q(-0.006, -0.036), q(-0.015, -0.03)])}" fill="#070504" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
    SO.slab(f, [q(0.022, -0.005), q(0.058, -0.012), q(0.062, -0.045), q(0.026, -0.04)], [SO.w(3), SO.w(-3)], dark, { frontLum: 0.62 }); SO.rivet(f, q(0.03, -0.012), SO.w(3.4), iron);
    for (const [x, y] of [[-0.08, 0.0], [0.08, 0.0], [-0.05, -0.095], [0.05, -0.095]]) SO.rivet(f, q(x, y), SO.w(4), iron);
    // rust bloomed from the rivets and the bottom edge; the lit shoulder worn bright
    for (const [x, y, rr] of [[0.05, -0.095, 0.016], [-0.08, 0.0, 0.01], [-0.02, -0.105, 0.012]]) { const c = q(x, y); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${(c[1] + SO.w(3)).toFixed(1)}" rx="${(rr * u).toFixed(1)}" ry="${(rr * u * 0.7).toFixed(1)}" fill="#6a3416" opacity="0.55"/>`); }
    SO.line(f, [q(-0.1, 0.036), q(-0.104, -0.035)], 4, '#e8e8e4', { op: 0.5 });
  });
  // the void's hole through the body beside the keyhole
  C.layer('fxr'); C.raw(voidHole(C, -0.052, -0.05, C.Z - 0.001, 0.03, 0.028, '#8a8c90', 12, true)); voidLight(C, -0.052, -0.05, 0.03, 0.028);
  return C.svg();
}

// ============================================================================================ BEWILDER (void)
// Two long shards of a broken mirror, crossed, the near one in front of the far one; silvered glass, the backing's
// edge showing at each break, a dim reflection that does not turn with the glass, one hard band of light, and where
// they cross a violet dark in the glass.
function shards(id, o = {}) {
  const C = floatSet(id, { seed: 131, size: 0.42, Yc: 0.0, look: 0.0, course: 'void' });
  const { P, raw } = C;
  const shard = (pts, back) => { const q = pts.map(([x, y, dz]) => P(x, y, C.Z + (dz || 0))), cid = C.id('sh'), b = E.bbox(q);
    let g = `<rect x="${b[0].toFixed(1)}" y="${b[1].toFixed(1)}" width="${(b[2] - b[0]).toFixed(1)}" height="${(b[3] - b[1]).toFixed(1)}" fill="url(#${cid}g)"/>`;
    g += `<path d="M${(b[0] + (b[2] - b[0]) * 0.55).toFixed(1)} ${b[1].toFixed(1)} L${(b[0] + (b[2] - b[0]) * 0.72).toFixed(1)} ${b[1].toFixed(1)} L${(b[0] + (b[2] - b[0]) * 0.42).toFixed(1)} ${b[3].toFixed(1)} L${(b[0] + (b[2] - b[0]) * 0.27).toFixed(1)} ${b[3].toFixed(1)} Z" fill="#eef0f4" opacity="0.32"/>`;
    return `<defs><linearGradient id="${cid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4a6ae"/><stop offset="0.6" stop-color="#6a6c74"/><stop offset="1" stop-color="#3a3a42"/></linearGradient><clipPath id="${cid}"><path d="${C.p2(q)}"/></clipPath></defs>`
      + (back ? `<path d="${C.p2(q)}" transform="translate(5,6)" fill="#2a2620" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` : '')
      + `<path d="${C.p2(q)}" fill="#3a383e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g clip-path="url(#${cid})">${g}<path d="${C.p2(q)}" fill="none" stroke="#d8dce2" stroke-width="7" opacity="0.5"/></g><path d="${C.p2(q)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; };
  const far = [[0.15, -0.21, 0.06], [0.24, -0.16, 0.06], [-0.16, 0.22, 0.06]];   // a long straight sliver, its point up and left: what shows either side of the near one lines up
  const near = [[-0.25, -0.17], [-0.13, -0.21], [-0.05, -0.12], [0.07, 0.01], [0.17, 0.21], [0.05, 0.12], [-0.06, 0.02], [-0.14, -0.06]];
  raw(shard(far, true));
  // the near shard's shadow on the far one, then the near one
  raw(`<path d="${C.p2([[-0.06, -0.06, 0.059], [0.06, 0.08, 0.059], [0.09, 0.05, 0.059], [-0.03, -0.09, 0.059]].map(p => P(p[0], p[1], C.Z + p[2])))}" fill="#0a0806" opacity="0.4"/>`);
  raw(shard(near, true));
  // where they cross, the void has opened in the near glass: a black rift, its rim lit violet, cracks starred from it
  { const c = P(0.005, 0.0, C.Z + 0.06), k0 = C.K(C.Z), pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, m = 1 + 0.3 * Math.sin(a * 3 + 1) + 0.15 * Math.sin(a * 5); pts.push([c[0] + Math.cos(a) * k0 * 0.022 * m, c[1] + Math.sin(a) * k0 * 0.03 * m]); }
    raw(`<path d="${FX.S(pts)}" fill="#08040c" stroke="${INK}" stroke-width="3"/>`); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3, e = [c[0] + Math.cos(a) * k0 * 0.07, c[1] + Math.sin(a) * k0 * 0.07]; raw(`<path d="M${c[0].toFixed(1)} ${c[1].toFixed(1)} L${e[0].toFixed(1)} ${e[1].toFixed(1)}" stroke="#e8eef4" stroke-width="1.2" opacity="0.6"/>`); }
    C.layer('fx'); raw(FX.voidAura(C.r, C.rotPt(c), k0 * 0.028, FX.S(pts.map(C.rotPt)))); }
  return C.svg();
}

// ============================================================================================ BATCH 2 (2026-12-07)
// helpers: an iron chain of links from a to b (figure px), each link an ellipse turned along the chain, alternate
// links seen edge on
function chainF(f, a, b, n, lw, iron) { for (let k = 0; k <= n; k++) { const p = lerp(a, b, k / n), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  f.raw(k % 2 ? `<rect x="${(p[0] - lw * 1.4).toFixed(1)}" y="${(p[1] - lw * 0.35).toFixed(1)}" width="${(lw * 2.8).toFixed(1)}" height="${(lw * 0.7).toFixed(1)}" rx="${(lw * 0.3).toFixed(1)}" transform="rotate(${ang.toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)})" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`
    : `<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${(lw * 1.6).toFixed(1)}" ry="${(lw * 0.95).toFixed(1)}" transform="rotate(${ang.toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)})" fill="none" stroke="${INK}" stroke-width="${(lw * 0.75).toFixed(1)}"/><ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${(lw * 1.6).toFixed(1)}" ry="${(lw * 0.95).toFixed(1)}" transform="rotate(${ang.toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)})" fill="none" stroke="${iron.lit}" stroke-width="${(lw * 0.35).toFixed(1)}"/>`); } }
// a turned spindle from y0 to y1 at x (figure px), with beads
function spindle(f, x, y0, y1, w, m, beads = []) { SO.tube(f, p => p, [[x, y0], [x, y1]], w, m, { straight: true, cap: 'butt' }); for (const t of beads) { const y = y0 + (y1 - y0) * t; f.raw(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(w * 0.85).toFixed(1)}" ry="${(w * 0.32).toFixed(1)}" fill="${m.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/><ellipse cx="${(x - w * 0.25).toFixed(1)}" cy="${(y - w * 0.08).toFixed(1)}" rx="${(w * 0.35).toFixed(1)}" ry="${(w * 0.1).toFixed(1)}" fill="${m.lit}" opacity="0.8"/>`); } }

// ---- HOURGLASS (void): the Oracle's hourglass on its chain, the last grain hanging in the neck; the void has taken
// a clean piece out of one spindle
function hourglass(id) {
  const C = floatSet(id, { seed: 141, size: 0.56, Yc: 0.24, look: 0.2, course: 'void', hang: true, rot: 0 });
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), oak = SO.MAT.oak(), iron = SO.MAT.darkIron(), t = 0.24;
    const disc = (y0, y1) => SO.lathe(f, p => p, [[0.125, y1], [0.13, (y0 + y1) / 2], [0.125, y0]].map(([rr, y]) => q(rr, y)), { mat: oak, t, top: 'flat' });
    // the back spindle, then the bottom disc
    spindle(f, q(0, 0)[0] + 0.02 * u, q(0, 0.4)[1], q(0, 0.04)[1], SO.w(9), oak, [0.2, 0.5, 0.8]);
    disc(0.0, 0.045);
    // the sand: a heap in the lower bulb, a funnel of what is left in the upper, the thread run out; the last grain
    const sandC = '#c8a870';
    SO.lathe(f, p => p, [[0.004, 0.13], [0.03, 0.1], [0.07, 0.065], [0.078, 0.05]].map(([rr, y]) => q(rr, y)), { mat: SO.mat(sandC, 'matte'), t, top: null });
    SO.lathe(f, p => p, [[0.03, 0.235], [0.012, 0.215], [0.006, 0.205]].map(([rr, y]) => q(rr, y)), { mat: SO.mat(sandC, 'matte'), t, top: 'flat' });
    { const a = q(0, 0.205), b = q(0, 0.19); f.raw(`<path d="M${a.join(' ')} L${b.join(' ')}" stroke="${sandC}" stroke-width="${SO.w(1.6)}"/><circle cx="${b[0].toFixed(1)}" cy="${(b[1] + SO.w(10)).toFixed(1)}" r="${SO.w(2.2)}" fill="${sandC}" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); }
    // the glass: two bulbs and the neck, seen through; edges and highlights only, a faint green in the glass
    const gl = [[0.03, 0.36], [0.075, 0.33], [0.09, 0.29], [0.075, 0.25], [0.02, 0.21], [0.009, 0.2], [0.02, 0.19], [0.075, 0.15], [0.09, 0.11], [0.075, 0.07], [0.03, 0.045]];
    const right = gl.map(([rr, y]) => q(rr, y)), left = gl.slice().reverse().map(([rr, y]) => q(-rr, y)), out = [...right, ...left];
    f.raw(`<path d="${SO.sm(out)}" fill="#a8c0a8" opacity="0.18" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`);
    for (const pts of [[q(-0.07, 0.32), q(-0.085, 0.29), q(-0.07, 0.26)], [q(-0.07, 0.14), q(-0.085, 0.11), q(-0.072, 0.08)]]) SO.line(f, pts, 4, '#f4f8f0', { op: 0.75 });
    SO.line(f, [q(0.07, 0.31), q(0.08, 0.28)], 2.2, '#f4f8f0', { op: 0.5 });
    disc(0.36, 0.405);
    // the front spindles: the left one eaten through by the void (a clean gap, its ends cut flat), the right whole
    spindle(f, q(0.105, 0)[0], q(0, 0.36)[1], q(0, 0.045)[1], SO.w(10), oak, [0.15, 0.5, 0.85]);
    spindle(f, q(-0.105, 0)[0], q(0, 0.36)[1], q(0, 0.24)[1], SO.w(10), oak, [0.25]);
    spindle(f, q(-0.105, 0)[0], q(0, 0.17)[1], q(0, 0.045)[1], SO.w(10), oak, [0.6]);
    for (const y of [0.24, 0.17]) { const c = q(-0.105, y); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(5)}" ry="${SO.w(2)}" fill="#2a1a10" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
    // the ring on the top disc and the chain up out of the picture
    SO.tube(f, p => p, [q(-0.02, 0.405), q(-0.022, 0.43), q(0, 0.445), q(0.022, 0.43), q(0.02, 0.405)], SO.w(6), iron);
    chainF(f, q(0, 0.45), q(0.02, 0.75), 10, SO.w(7), iron);
    // wear: the discs' edges rubbed pale, a crack in the top disc
    SO.line(f, [q(-0.12, 0.402), q(-0.04, 0.41)], 2.4, '#c8a878', { op: 0.6 }); SO.line(f, [q(0.06, 0.4), q(0.09, 0.37)], 1.6, INK, { op: 0.8 });
  });
  voidLight(C, -0.105, 0.205, 0.014, 0.034);
  return C.svg();
}

// ---- LANTERN (physical): the Ironwarden's storm lantern, snow on its roof and its base, the candle in it burning
// down behind horn panes
function lantern(id) {
  const C = floatSet(id, { seed: 151, size: 0.48, Yc: 0.22, look: 0.25 });
  const { P, raw } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.MAT.darkIron(), wax = SO.MAT.tallow(), W2 = 0.09, H1 = 0.32;
    // inside first: the glow, the candle on its pricket, its flame
    f.raw(`<ellipse cx="${q(0, 0.17)[0]}" cy="${q(0, 0.17)[1]}" rx="${(0.1 * u).toFixed(1)}" ry="${(0.14 * u).toFixed(1)}" fill="#ffb050" opacity="0.5"/>`);
    SO.lathe(f, p => p, [[0.02, 0.14], [0.022, 0.1], [0.024, 0.04]].map(([rr, y]) => q(rr, y)), { mat: wax, t: 0.2, top: 'open', lip: SO.w(3), inside: '#a89060', fill: { d: SO.w(2), k: 0.9, col: '#f4e6c0' } });
    { const b = q(0, 0.145); f.raw(`<path d="M${b[0]} ${b[1]} q${SO.w(-7)} ${SO.w(-12)} 0 ${SO.w(-30)} q${SO.w(7)} ${SO.w(18)} 0 ${SO.w(30)} Z" fill="#f4c060" stroke="#7a3a10" stroke-width="${SO.w(1.6)}"/><path d="M${b[0]} ${b[1]} q${SO.w(-3)} ${SO.w(-6)} 0 ${SO.w(-15)} q${SO.w(3)} ${SO.w(9)} 0 ${SO.w(15)} Z" fill="#fff4c8"/>`); }
    // the panes: horn, amber, translucent, its laminations showing as faint streaks, lit from within
    const pane = (x0, x1, lum) => { const pts = [q(x0, 0.05), q(x1, 0.05), q(x1, H1 - 0.03), q(x0, H1 - 0.03)]; f.raw(`<path d="${SO.pd(pts)}" fill="#e8b860" opacity="${lum}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); for (let k = 0; k < 5; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / 5; f.raw(`<path d="M${q(x, 0.06).join(' ')} L${q(x + 0.004, H1 - 0.04).join(' ')}" stroke="#a87830" stroke-width="${SO.w(1)}" opacity="0.4"/>`); } };
    pane(-W2, W2, 0.42);
    // the frame: the base, four corner posts, the top plate and the roof, the ring
    SO.slab(f, [q(-W2 - 0.015, 0.05), q(W2 + 0.015, 0.05), q(W2 + 0.015, 0.0), q(-W2 - 0.015, 0.0)], [SO.w(10), SO.w(-8)], iron, { frontLum: 0.6 });
    for (const x of [-W2, W2]) SO.tube(f, p => p, [q(x, 0.05), q(x, H1)], SO.w(7), iron, { straight: true, cap: 'butt' });
    for (const y of [0.13, 0.22]) SO.tube(f, p => p, [q(-W2, y), q(W2, y)], SO.w(4), iron, { straight: true });   // the guard wires across the pane
    SO.slab(f, [q(-W2 - 0.012, H1 + 0.015), q(W2 + 0.012, H1 + 0.015), q(W2 + 0.012, H1), q(-W2 - 0.012, H1)], [SO.w(10), SO.w(-8)], iron, { frontLum: 0.6 });
    SO.face(f, [q(-W2 - 0.012, H1 + 0.015), q(W2 + 0.012, H1 + 0.015), q(0.01, H1 + 0.1), q(-0.01, H1 + 0.1)], iron, { lum: 0.72 });
    SO.face(f, [q(W2 + 0.012, H1 + 0.015), q(W2 + 0.012 + SO.w(10) / u, H1 + 0.015 + SO.w(8) / u), q(0.012, H1 + 0.1), q(0.01, H1 + 0.1)], iron, { lum: 0.4 });
    for (let k = 0; k < 4; k++) { const c = q(-0.05 + k * 0.033, H1 + 0.045); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(3)}" ry="${SO.w(2)}" fill="#120c08"/>`); }   // the vent holes, soot round them
    SO.tube(f, p => p, [q(-0.03, H1 + 0.1), q(-0.035, H1 + 0.14), q(0, H1 + 0.16), q(0.035, H1 + 0.14), q(0.03, H1 + 0.1)], SO.w(7), iron);
    // the door's hinge and latch on the right post
    for (const y of [0.09, 0.26]) SO.face(f, [q(W2 - 0.012, y + 0.012), q(W2 + 0.01, y + 0.012), q(W2 + 0.01, y - 0.012), q(W2 - 0.012, y - 0.012)], iron, { lum: 0.55 });
    // snow: lying on the roof's slopes and along the base, a lip of it overhanging
    f.raw(`<path d="${SO.sm([q(-W2 - 0.02, H1 + 0.02), q(-0.05, H1 + 0.06), q(-0.01, H1 + 0.105), q(0.02, H1 + 0.09), q(0.06, H1 + 0.05), q(W2 + 0.02, H1 + 0.02), q(W2, H1 + 0.005), q(-W2, H1 + 0.005)])}" fill="#eef2f4" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    f.raw(`<path d="${SO.sm([q(-W2 - 0.02, 0.05), q(-0.03, 0.065), q(0.05, 0.06), q(W2 + 0.02, 0.05), q(W2 + 0.01, 0.045), q(-W2 - 0.01, 0.045)])}" fill="#eef2f4" stroke="${INK}" stroke-width="${SO.w(2.2)}"/>`);
    // rust run down from the roof's seam, soot on the top plate's underside
  });
  // a few flakes falling past it
  C.layer('fx'); for (let i = 0; i < 22; i++) { const p = P(-0.32 + C.r() * 0.64, -0.05 + C.r() * 0.62, C.Z - 0.2); raw(FX.flake(C.r, p, 3 + C.r() * 4)); }
  return C.svg();
}

// ---- SKULL (void): a drowned skull, wet, weed hanging from it, barnacles on the brow, water running off it; the void
// has bored a clean hole through the side of the cranium
function skull(id) {
  const C = floatSet(id, { seed: 161, size: 0.22, Yc: 0.1, look: 0.06, course: 'void' });
  const { P, raw } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), bone = '#c8b890';
    // the cranium (long to the back) and the face, three-quarter, turned to our left
    const head = [q(-0.075, 0.07), q(-0.088, 0.115), q(-0.08, 0.16), q(-0.05, 0.195), q(0.0, 0.212), q(0.05, 0.205), q(0.085, 0.18), q(0.1, 0.14), q(0.095, 0.1), q(0.08, 0.075), q(0.06, 0.06)];
    part(f, [...head, q(0.045, 0.035), q(0.03, 0.012), q(0.012, 0.0), q(-0.03, 0.0), q(-0.052, 0.02), q(-0.065, 0.045)], bone, { shade: 0.45, hi: 0.15, inkW: 1.6, inkHeavy: 3 });
    // the temporal hollow, the zygomatic arch running back from the cheekbone, the brow ridge over the sockets
    f.flat([q(0.05, 0.14), q(0.085, 0.13), q(0.09, 0.095), q(0.06, 0.09)], '#8a7a58', { op: 0.45 });
    SO.line(f, [q(0.02, 0.07), q(0.05, 0.075), q(0.085, 0.07)], 2.6, mix(bone, INK, 0.5), { op: 0.75 });
    SO.line(f, [q(-0.07, 0.13), q(-0.035, 0.137), q(-0.005, 0.13), q(0.02, 0.135), q(0.04, 0.128)], 2.4, mix(bone, INK, 0.5), { op: 0.6 });
    // the sockets: rounded squares, slanting down outward, deep
    for (const [x, w2, sl] of [[-0.04, 0.022, -0.2], [0.018, 0.019, 0.25]]) { const c = q(x, 0.105), pts = [[-1, -0.7], [0, -1], [1, -0.8], [1.05, 0.3], [0.4, 1], [-0.6, 0.9], [-1.05, 0.2]].map(([a2, b2]) => [c[0] + a2 * w2 * u, c[1] + b2 * 0.02 * u + a2 * sl * w2 * u]);
      f.raw(`<path d="${SO.sm(pts)}" fill="#120a06" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="${SO.sm(pts.slice(3, 6), false)}" stroke="#e8dcc0" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.6"/>`); }
    // the nasal opening, pear-shaped; the maxilla and the upper teeth (narrow, worn, two gone)
    f.raw(`<path d="${SO.sm([q(-0.01, 0.085), q(-0.002, 0.08), q(0.006, 0.065), q(0.004, 0.05), q(-0.008, 0.048), q(-0.014, 0.062)])}" fill="#120a06" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
    for (let k = 0; k < 9; k++) { if (k === 2 || k === 7) continue; const x = -0.038 + k * 0.0085, y0 = 0.028, w3 = 0.007 * (1 - Math.abs(k - 4) * 0.06); f.raw(`<path d="${SO.sm([q(x, y0), q(x + w3, y0), q(x + w3 * 0.9, y0 - 0.014), q(x + w3 * 0.5, y0 - 0.017), q(x + w3 * 0.1, y0 - 0.014)])}" fill="#d8ccaa" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
    SO.line(f, [q(-0.045, 0.03), q(0.0, 0.034), q(0.04, 0.03)], 1.6, mix(bone, INK, 0.5), { op: 0.7 });
    // the sutures across the crown
    SO.line(f, [q(-0.06, 0.185), q(-0.045, 0.18), q(-0.035, 0.19), q(-0.015, 0.183), q(0.005, 0.195), q(0.02, 0.187), q(0.04, 0.198)], 1.4, mix(bone, INK, 0.55), { op: 0.7 });
    // wet: hard highlights on the crown and the cheek, water streaks darkening the bone
    SO.line(f, [q(-0.06, 0.185), q(-0.03, 0.2), q(0.0, 0.205)], 3, '#f4f4ec', { op: 0.8 }); SO.line(f, [q(-0.08, 0.08), q(-0.08, 0.06)], 2.4, '#f4f4ec', { op: 0.6 });
    for (const x of [-0.07, 0.04, 0.07]) f.raw(`<path d="M${q(x, 0.17).join(' ')} L${q(x + 0.004, 0.09).join(' ')}" stroke="#6a5a3a" stroke-width="${SO.w(3)}" opacity="0.35"/>`);
    // barnacles on the brow and weed hanging from the teeth and the cheek
    for (const [x, y, rr] of [[0.03, 0.17, 0.008], [0.045, 0.16, 0.006], [0.02, 0.18, 0.005], [0.058, 0.172, 0.005]]) { const c = q(x, y); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(rr * u).toFixed(1)}" ry="${(rr * u * 0.8).toFixed(1)}" fill="#a8a698" stroke="${INK}" stroke-width="${SO.w(1.4)}"/><ellipse cx="${c[0].toFixed(1)}" cy="${(c[1] + rr * u * 0.2).toFixed(1)}" rx="${(rr * u * 0.4).toFixed(1)}" ry="${(rr * u * 0.3).toFixed(1)}" fill="${INK}"/>`); }
    for (const [x, len, sw] of [[-0.03, 0.07, 1], [0.0, 0.1, -1], [0.03, 0.05, 1], [-0.07, 0.09, -1]]) { const a = q(x, x < -0.06 ? 0.05 : 0.012), pts = []; for (let k = 0; k <= 6; k++) pts.push([a[0] + Math.sin(k * 1.1) * SO.w(3) * sw, a[1] + len * u * k / 6]); f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(8)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts, false)}" stroke="#3e5a34" stroke-width="${SO.w(4.4)}" fill="none" stroke-linecap="round"/>`); }
  });
  // the void's hole through the side of the cranium, and water falling from the jaw line
  C.layer('fxr'); raw(voidHole(C, 0.055, 0.15, C.Z - 0.001, 0.018, 0.016, '#a89870', 7, true)); voidLight(C, 0.055, 0.15, 0.018, 0.016);
  C.layer('fx'); for (let k = 0; k < 4; k++) { const p = C.rotPt(P(-0.04 + k * 0.03, -0.012, C.Z)); raw(FX.drop(C.r, [p[0], p[1] + 14 + (k % 2) * 30], 0.9 - (k % 2) * 0.2)); }
  return C.svg();
}

// ---- ANCHOR (water): a ship's anchor, its oak stock banded with iron, barnacled and rusted; a sea breaking over it
function anchor(id) {
  const C = floatSet(id, { seed: 171, size: 0.8, Yc: 0.38, look: 0.0, course: 'water' });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.mat('#4e4c4a', 'metal', { lit: '#9a968e' }), oak = SO.MAT.oak();
    // the arms and flukes first: a curve from fluke to fluke through the crown, the palms broad and pointed
    const arm = [q(-0.26, 0.2), q(-0.25, 0.12), q(-0.2, 0.05), q(-0.1, 0.0), q(0, -0.01), q(0.1, 0.0), q(0.2, 0.05), q(0.25, 0.12), q(0.26, 0.2)];
    SO.tube(f, p => p, arm, SO.w(24), iron);
    for (const sx of [-1, 1]) { const tip = q(sx * 0.27, 0.25); SO.face(f, [q(sx * 0.255, 0.12), [tip[0] + sx * SO.w(30), tip[1] + SO.w(30)], tip, [tip[0] - sx * SO.w(26), tip[1] + SO.w(26)]], iron, { lum: sx < 0 ? 0.75 : 0.45 }); }
    // the shank up to the eye, the ring through the eye
    SO.tube(f, p => p, [q(0, 0.0), q(0, 0.68)], SO.w(22), iron, { straight: true });
    SO.lathe(f, p => p.map(z => [z[0] + q(0, 0.7)[0], z[1] + q(0, 0.7)[1]]), [[SO.w(14), -SO.w(10)], [SO.w(16), 0], [SO.w(14), SO.w(10)]], { mat: iron, t: 0.6, top: 'flat' });
    { const c = q(0, 0.79), rr = 0.07 * u; SO.tube(f, p => p, ellP(c, rr, rr * 1.1, 0, 30).concat([ellP(c, rr, rr * 1.1, 0, 30)[0]]), SO.w(12), iron); }
    // the oak stock across the shank below the eye, bound with two iron bands
    SO.slab(f, [q(-0.3, 0.63), q(0.3, 0.6), q(0.3, 0.56), q(-0.3, 0.59)], [SO.w(10), SO.w(-8)], oak, { frontLum: 0.78 });
    for (const x of [-0.04, 0.04]) SO.face(f, [q(x - 0.012, 0.635), q(x + 0.012, 0.633), q(x + 0.012, 0.555), q(x - 0.012, 0.557)], iron, { lum: 0.55 });
    for (let k = 0; k < 4; k++) SO.line(f, [q(-0.28, 0.605 - k * 0.008), q(0.28, 0.58 - k * 0.008)], 1.4, '#2a1a0e', { op: 0.5 });
    // rust bloom and barnacle crust low on the arms and crown, weed caught on a fluke
    for (const [x, y] of [[-0.12, 0.01], [-0.05, -0.005], [0.08, 0.0], [0.15, 0.03], [0.0, 0.1], [0.0, 0.3]]) { const c = q(x, y); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(12)}" ry="${SO.w(7)}" fill="#7a3a18" opacity="0.5"/>`); }
    for (let k = 0; k < 14; k++) { const t2 = r(), a = lerp(arm[2], arm[6], t2), rr = SO.w(3 + r() * 4); f.raw(`<ellipse cx="${(a[0] + (r() - 0.5) * SO.w(14)).toFixed(1)}" cy="${(a[1] + (r() - 0.5) * SO.w(10)).toFixed(1)}" rx="${rr.toFixed(1)}" ry="${(rr * 0.8).toFixed(1)}" fill="#a8a698" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
    { const a = q(-0.26, 0.22), pts = []; for (let k = 0; k <= 6; k++) pts.push([a[0] - SO.w(4) + Math.sin(k) * SO.w(6), a[1] + k * 0.025 * u]); f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(6)}" fill="none"/><path d="${SO.sm(pts, false)}" stroke="#3e5a34" stroke-width="${SO.w(3)}" fill="none"/>`); }
  });
  // the sea breaking over it from the left, water streaming off the flukes
  C.layer('fx'); const k = C.K(C.Z), c0 = C.rotPt(P(-0.1, 0.6, C.Z));
  // the sea breaking on it from the left: spray thrown up off the stock and the shank, water sheeting off the stock's
  // ends and the crown in streams, beading as it falls
  raw(FX.spray(r, c0, [-0.55, -0.85], k * 0.3, 50) + FX.spray(r, C.rotPt(P(-0.3, 0.6, C.Z)), [-0.9, -0.5], k * 0.16, 24));
  for (const [x, y, len, w] of [[-0.3, 0.59, 0.2, 14], [-0.2, 0.6, 0.12, 9], [0.3, 0.56, 0.16, 12], [-0.05, 0.0, 0.1, 10], [0.08, 0.005, 0.08, 8], [-0.27, 0.15, 0.08, 8], [0.26, 0.15, 0.07, 7]]) raw(FX.stream(r, C.rotPt(P(x, y, C.Z)), len * k, w));
  return C.svg();
}

// ---- CHALICE (void): a pewter chalice brimming with blood that has run over its lip and down the bowl; in the blood
// the void's dark
function chalice(id) {
  const C = floatSet(id, { seed: 181, size: 0.32, Yc: 0.15, look: 0.2, course: 'void' });
  const { P, raw } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), pw = SO.mat('#8a8c86', 'metal', { lit: '#dcdcd4' }), t = 0.22;
    const b = SO.lathe(f, p => p, [[0.1, 0.3], [0.098, 0.27], [0.085, 0.22], [0.055, 0.185], [0.02, 0.17], [0.016, 0.15], [0.03, 0.13], [0.016, 0.11], [0.018, 0.04], [0.05, 0.02], [0.08, 0.008], [0.082, 0.0]].map(([rr, y]) => q(rr, y)), { mat: pw, t, top: 'open', lip: SO.w(6), inside: '#2a1a1a', fill: { d: SO.w(10), k: 0.97, col: '#5a0c0a', hi: '#c84838' } });
    // the knop's lobes, a band of engraved crosses round the bowl, the foot's rim
    for (let k = -3; k <= 3; k++) { const p = b.front(k / 3.6, 0.03 * u, -0.13 * u); f.raw(`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${SO.w(4)}" ry="${SO.w(6)}" fill="${pw.mid}" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
    for (let k = -5; k <= 5; k++) { const x = k / 6, a = b.front(x, 0.097 * u, -0.255 * u), s2 = SO.w(5) * Math.sqrt(1 - x * x); f.raw(`<path d="M${a[0]} ${a[1] - s2} L${a[0]} ${a[1] + s2} M${a[0] - s2 * 0.7} ${a[1] - s2 * 0.2} L${a[0] + s2 * 0.7} ${a[1] - s2 * 0.2}" stroke="${INK}" stroke-width="${SO.w(1.6)}" opacity="0.7"/>`); }
    for (const y of [0.24, 0.27]) SO.line(f, Array.from({ length: 21 }, (_, i) => b.front(-1 + i / 10, 0.096 * u, -y * u)), 1.4, INK, { op: 0.6 });
    // blood over the lip and down the bowl in two runs, gathering in drops at the bowl's base; a drop falling
    for (const [x, len] of [[-0.35, 0.08], [0.22, 0.05]]) { const pts = []; for (let k = 0; k <= 6; k++) { const yy = 0.3 - len * k / 6, rr = yy > 0.27 ? 0.1 : 0.098 - (0.27 - yy) * 0.3; pts.push(b.front(x + k * 0.01, rr * u, -yy * u)); } f.raw(`<path d="${SO.sm(pts, false)}" stroke="${INK}" stroke-width="${SO.w(8)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts, false)}" stroke="#6a1008" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts.slice(0, 3), false)}" stroke="#c85040" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/>`); }
    // the dark of the void deep in the blood's surface
    { const c = q(0.01, 0.3 - SO.w(10) / u); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(0.052 * u).toFixed(1)}" ry="${(0.052 * u * t).toFixed(1)}" fill="none" stroke="#5e3a72" stroke-width="${SO.w(1.6)}" opacity="0.6"/>`); }
    SO.line(f, [q(-0.088, 0.26), q(-0.075, 0.215)], 3.4, '#f4f4ec', { op: 0.7 });
  });
  C.layer('fx'); { const p0 = C.rotPt(P(-0.04, 0.22, C.Z)); raw(FX.drop(C.r, [p0[0], p0[1] + 46], 1.1, 'blood') + FX.drop(C.r, [p0[0], p0[1] + 96], 0.8, 'blood')); }
  return C.svg();
}

// ---- KEYS (physical): two great iron keys on one ring, crossed as they hang
function keys(id) {
  const C = floatSet(id, { seed: 191, size: 0.36, Yc: 0.16, look: 0.0 });
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.mat('#55534e', 'metal', { lit: '#a8a49a' });
    const key = (top, ang, len, bitLeft) => { const d = [Math.sin(ang), Math.cos(ang)], P0 = q(...top), at = k2 => [P0[0] + d[0] * len * u * k2, P0[1] + d[1] * len * u * k2], n = [-d[1], d[0]];
      // the bow: a ring of iron with a trefoil inside
      const bc = at(0.12), br = 0.035 * u; for (const a3 of [0, 2.1, 4.2]) { const c3 = [bc[0] + Math.cos(a3 + ang) * br * 0.55, bc[1] + Math.sin(a3 + ang) * br * 0.55]; SO.tube(f, p => p, ellP(c3, br * 0.55, br * 0.55, 0, 20).concat([ellP(c3, br * 0.55, br * 0.55, 0, 20)[0]]), SO.w(7), iron); }   // a trefoil bow
      SO.tube(f, p => p, [at(0.21), at(0.98)], SO.w(10), iron, { straight: true });   // the shank
      for (const k2 of [0.24, 0.3]) f.raw(`<ellipse cx="${at(k2)[0].toFixed(1)}" cy="${at(k2)[1].toFixed(1)}" rx="${SO.w(9)}" ry="${SO.w(4)}" transform="rotate(${(ang * 180 / Math.PI).toFixed(1)} ${at(k2)[0].toFixed(1)} ${at(k2)[1].toFixed(1)})" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);   // the collars
      // the bit: a plate off the shank's end, cut with its wards
      const sgn = bitLeft ? -1 : 1, b0 = at(0.8), b1 = at(0.97), off = [n[0] * sgn * 0.06 * u, n[1] * sgn * 0.06 * u];
      SO.face(f, [b0, b1, [b1[0] + off[0], b1[1] + off[1]], [b0[0] + off[0], b0[1] + off[1]]], iron, { lum: 0.7 });
      for (const k2 of [0.85, 0.91]) { const w0 = at(k2), w1 = [w0[0] + off[0] * 0.55, w0[1] + off[1] * 0.55]; f.raw(`<path d="M${w0.join(' ')} L${w1.join(' ')}" stroke="#120c08" stroke-width="${SO.w(4)}"/>`); }
      f.raw(`<ellipse cx="${at(0.5)[0].toFixed(1)}" cy="${at(0.5)[1].toFixed(1)}" rx="${SO.w(8)}" ry="${SO.w(4)}" fill="#7a3a18" opacity="0.5"/>`); return bc; };
    // the ring they hang from
    { const c = q(0, 0.33), rr = 0.05 * u; SO.tube(f, p => p, ellP(c, rr, rr * 0.9, 0, 30).concat([ellP(c, rr, rr * 0.9, 0, 30)[0]]), SO.w(7), iron); }
    key([-0.015, 0.31], 0.1, 0.32, true); key([0.015, 0.31], -0.06, 0.3, false);
    // the ring passes back over the front of the first key's bow: draw its front arc again
    { const c = q(0, 0.33), rr = 0.05 * u; SO.tube(f, p => p, ellP(c, rr, rr * 0.9, 0, 30).slice(3, 12), SO.w(7), iron); }
  });
  return C.svg();
}

// ---- LEDGER (void): the Doomsayer's ledger open, columns of names and tallies, its knotted cord marker hanging out;
// the void has taken a clean hole through the right-hand page
function ledger(id) {
  const C = floatSet(id, { seed: 201, size: 0.3, Yc: 0.08, look: 0.35, course: 'void' });
  const { raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), lea = SO.mat('#4a2a1e', 'matte'), pg = '#dccfb0';
    // the boards (the cover) under the pages, showing at the edges, its corners capped with brass
    SO.face(f, [q(-0.22, 0.02), q(0.22, 0.02), q(0.215, 0.16), q(-0.215, 0.16)], lea, { lum: 0.6, ink: 5 });
    for (const [x, y] of [[-0.21, 0.025], [0.21, 0.025]]) SO.face(f, [q(x - 0.012, y + 0.016), q(x + 0.012, y + 0.016), q(x + 0.012, y - 0.004), q(x - 0.012, y - 0.004)], SO.MAT.brass(), { lum: 0.7 });
    // the two pages, curving up from the gutter, the page edges stacked below them
    for (const sx of [-1, 1]) { const pts = [q(0, 0.035), q(sx * 0.09, 0.05), q(sx * 0.19, 0.045), q(sx * 0.205, 0.04), q(sx * 0.2, 0.15), q(sx * 0.19, 0.156), q(sx * 0.09, 0.162), q(0, 0.15)];
      part(f, pts, pg, { shade: 0.3, hi: 0.06, inkW: 1.2, inkHeavy: 2 });
      for (let k = 0; k < 3; k++) f.line([q(sx * 0.2, 0.04 - k * 0.004), q(sx * 0.09, 0.046 - k * 0.004), q(0, 0.032 - k * 0.004)], 1, '#8a7e60', { op: 0.6 });
      // the ruling and the entries: names in brown ink, a red rule, tallies in fives
      f.line([q(sx * 0.03, 0.148), q(sx * 0.03, 0.045)], 1.2, '#9a2a1e', { op: 0.7 });
      for (let row = 0; row < 8; row++) { const y = 0.14 - row * 0.012, x0 = sx * 0.04, len = 0.05 + r() * 0.06; f.line([q(x0, y), q(x0 + sx * len, y + 0.001)], 1.8, '#3a2418', { op: 0.8, dash: '4 1.6 7 2 3 1.4' });
        const tx = sx * 0.15; let st = ''; const nT = 1 + Math.floor(r() * 5); for (let k = 0; k < nT; k++) { const a = q(tx + sx * k * 0.006, y + 0.004), b2 = q(tx + sx * k * 0.006, y - 0.004); st += `M${a.join(' ')} L${b2.join(' ')} `; } if (nT === 5) { const a = q(tx - sx * 0.002, y - 0.003), b2 = q(tx + sx * 0.028, y + 0.004); st += `M${a.join(' ')} L${b2.join(' ')}`; } f.raw(`<path d="${st}" stroke="#3a2418" stroke-width="${SO.w(1.6)}"/>`); }
    }
    // the gutter's shadow and the spine's sewing thread
    f.raw(`<path d="M${q(0, 0.15).join(' ')} L${q(0, 0.035).join(' ')}" stroke="#5a4a30" stroke-width="${SO.w(6)}" opacity="0.4"/>`);
    // the knotted cord: laid in the gutter, its knotted tail hanging out over the bottom edge
    const cord = [q(0.005, 0.14), q(0.004, 0.06), q(0.006, 0.03), q(0.01, -0.01), q(0.004, -0.05), q(0.01, -0.09)];
    f.raw(`<path d="${SO.sm(cord, false)}" stroke="${INK}" stroke-width="${SO.w(5)}" fill="none"/><path d="${SO.sm(cord, false)}" stroke="#8a2418" stroke-width="${SO.w(2.6)}" fill="none"/>`);
    for (const t2 of [0.35, 0.55, 0.75, 0.95]) { const p = lerp(cord[Math.floor(t2 * 5)], cord[Math.min(5, Math.floor(t2 * 5) + 1)], (t2 * 5) % 1); f.raw(`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${SO.w(4.4)}" ry="${SO.w(3.6)}" fill="#8a2418" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  });
  C.layer('fxr'); raw(voidHole(C, 0.12, 0.1, C.Z - 0.001, 0.03, 0.022, '#c8b890', 21, true)); voidLight(C, 0.12, 0.1, 0.03, 0.022);
  return C.svg();
}

// ---- SWORD (frost): an arming sword, point down, rimed with frost along its edges, icicles hanging off the guard
function sword(id) {
  const C = floatSet(id, { seed: 211, size: 0.72, Yc: 0.45, look: 0.0, course: 'frost', rot: 34 });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), st = SO.mat('#7a7e84', 'metal', { lit: '#dfe4e8' }), iron = SO.MAT.darkIron();
    // the blade: two bevels either side of a fuller, tapering to the point
    const bl = [q(-0.025, 0.7), q(0.025, 0.7), q(0.02, 0.15), q(0, 0.02), q(-0.02, 0.15)];
    f.raw(`<path d="${SO.pd([bl[0], q(0, 0.7), q(0, 0.02), bl[4]])}" fill="#b8bec4"/><path d="${SO.pd([q(0, 0.7), bl[1], bl[2], q(0, 0.02)])}" fill="#7a8088"/>`);
    f.raw(`<path d="${SO.pd([q(-0.005, 0.69), q(0.005, 0.69), q(0.003, 0.3), q(-0.003, 0.3)])}" fill="#3a3e44" opacity="0.6"/>`);   // the fuller
    f.raw(`<path d="${SO.pd(bl)}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
    SO.line(f, [q(-0.022, 0.65), q(-0.016, 0.2)], 2.4, '#f4f8fa', { op: 0.7 });
    // the guard, the grip bound in leather and wire, the wheel pommel
    SO.slab(f, [q(-0.11, 0.725), q(0.11, 0.725), q(0.1, 0.7), q(-0.1, 0.7)], [SO.w(6), SO.w(-5)], iron, { frontLum: 0.65 });
    SO.tube(f, p => p, [q(0, 0.725), q(0, 0.86)], SO.w(18), SO.mat('#4a3020', 'matte'), { straight: true, cap: 'butt' });
    for (let k = 0; k < 9; k++) { const y = 0.735 + k * 0.014; f.raw(`<path d="M${q(-0.012, y).join(' ')} L${q(0.012, y + 0.008).join(' ')}" stroke="#8a8a84" stroke-width="${SO.w(2)}"/>`); }
    SO.lathe(f, p => p.map(z => [z[0] + q(0, 0.88)[0], z[1] + q(0, 0.88)[1]]), [[0.028 * u, -0.02 * u], [0.034 * u, 0], [0.028 * u, 0.02 * u]], { mat: iron, t: 0.9, top: 'flat' });
    // nicks in the edges
    for (const y of [0.45, 0.32]) f.flat([q(0.02, y), q(0.013, y - 0.008), q(0.02, y - 0.016)], '#1a1a1e');
  });
  // the frost: a rind of rime along both edges, feathers growing off it; icicles hanging under the guard
  C.layer('fx');
  for (const sx of [-1, 1]) { const pts = []; for (let k = 0; k <= 10; k++) { const y = 0.66 - k * 0.05; pts.push(C.rotPt(P(sx * (0.025 - (0.66 - y) * 0.008) + sx * 0.002, y, C.Z))); } const P2 = sx < 0 ? pts : pts.reverse(); raw(FX.iceSheath(r, P2, 11) + FX.rime(r, P2.slice(1, 8), { w: 3, len: 18 })); }
  raw(FX.icicles(r, C.rotPt(P(-0.1, 0.698, C.Z)), C.rotPt(P(0.1, 0.698, C.Z)), 6, 80));
  return C.svg();
}

// ---- CAULDRON (fire): an iron cauldron on its three legs, the grey paste in it with the spoon, fire under it
function cauldron(id) {
  const C = floatSet(id, { seed: 221, size: 0.44, Yc: 0.2, look: 0.25, course: 'fire' });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.mat('#38383c', 'metal', { lit: '#7a7a7c' }), t = 0.24;
    for (const x of [-0.11, 0.1, 0.0]) SO.tube(f, p => p, [q(x * 1.05, 0.06), q(x * 1.25, 0.0)], SO.w(12), iron);   // the legs
    const b = SO.lathe(f, p => p, [[0.15, 0.3], [0.158, 0.29], [0.14, 0.275], [0.17, 0.22], [0.18, 0.16], [0.16, 0.09], [0.1, 0.055], [0.04, 0.045]].map(([rr, y]) => q(rr, y)), { mat: iron, t, top: 'open', lip: SO.w(8), inside: '#1a1410', fill: { d: SO.w(16), k: 0.95, col: '#8a867a', hi: '#c8c4b4' } });
    // the ears and the bail, the casting seam, soot thick on the belly from the fire
    for (const sx of [-1, 1]) SO.slab(f, [q(sx * 0.15, 0.3), q(sx * 0.175, 0.31), q(sx * 0.175, 0.275), q(sx * 0.15, 0.27)], [SO.w(4), SO.w(-3)], iron, { frontLum: 0.55 });
    SO.tube(f, p => p, [q(-0.17, 0.3), q(-0.14, 0.42), q(0, 0.47), q(0.14, 0.42), q(0.17, 0.3)], SO.w(7), iron);
    SO.line(f, [q(0.02, 0.275), q(0.025, 0.06)], 1.6, '#8a8a88', { op: 0.5 });
    f.raw(`<g ${SO.clipTo(f, SO.pd(b.out))}><ellipse cx="${q(0, 0.07)[0]}" cy="${q(0, 0.07)[1]}" rx="${(0.2 * u).toFixed(1)}" ry="${(0.09 * u).toFixed(1)}" fill="#0a0806" opacity="0.55"/></g>`);
    // the paste: grey, lumpy, a skin on it; the wooden spoon standing in it, leaning on the rim
    for (let k = 0; k < 6; k++) { const c = q(-0.08 + r() * 0.16, 0.3 - SO.w(16) / u - 0.005 + (r() - 0.5) * 0.01); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(7)}" ry="${SO.w(3)}" fill="#6a665c" opacity="0.6"/>`); }
    SO.tube(f, p => p, [q(0.03, 0.285), q(0.16, 0.44)], SO.w(9), SO.MAT.oak(), { straight: true });
    // flecks of every colour on the paste, flaring
    for (const [x, c2] of [[-0.05, '#b8341f'], [-0.01, '#8fb2c9'], [0.04, '#c9a43a'], [0.07, '#7d9a3a']]) { const c = q(x, 0.282); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(5)}" ry="${SO.w(2.2)}" fill="${c2}"/>`); }
  });
  // the fire under it, licking up its belly; its light on the iron
  C.layer('fx'); const k = C.K(C.Z), base = C.rotPt(P(0, 0.0, C.Z));
  // the bed of coals in front of the flames' roots: broken lumps of charcoal, black crusted, glowing in their cracks
  let coals = ''; for (let i = 0; i < 16; i++) { const x = base[0] + (r() - 0.5) * k * 0.36, y = base[1] + 20 + (r() - 0.5) * 12 + Math.abs(x - base[0]) * 0.05, rr = 8 + r() * 9, pts = []; for (let j = 0; j < 7; j++) { const a = j / 7 * Math.PI * 2 + r() * 0.4, m = 0.7 + r() * 0.45; pts.push([x + Math.cos(a) * rr * 1.3 * m, y + Math.sin(a) * rr * 0.8 * m]); }
    const hot = r() < 0.55; coals += `<path d="${FX.S(pts, true, 0.4)}" fill="${hot ? '#3a1a0e' : '#1e1612'}" stroke="${INK}" stroke-width="2"/>`;
    if (hot) { coals += `<path d="M${(x - rr * 0.8).toFixed(1)} ${(y - rr * 0.1).toFixed(1)} L${(x - rr * 0.1).toFixed(1)} ${(y + rr * 0.2).toFixed(1)} L${(x + rr * 0.3).toFixed(1)} ${(y - rr * 0.3).toFixed(1)} M${(x - rr * 0.1).toFixed(1)} ${(y + rr * 0.2).toFixed(1)} L${(x + rr * 0.1).toFixed(1)} ${(y + rr * 0.6).toFixed(1)}" stroke="#ff8a2c" stroke-width="2.6" fill="none"/><path d="M${(x - rr * 0.8).toFixed(1)} ${(y - rr * 0.1).toFixed(1)} L${(x - rr * 0.1).toFixed(1)} ${(y + rr * 0.2).toFixed(1)}" stroke="#ffe6a0" stroke-width="1.2"/><path d="${FX.S(pts.slice(3, 6), false)}" stroke="#e8742c" stroke-width="2" fill="none" opacity="0.8"/>`; }
    else coals += `<path d="${FX.S(pts.slice(4, 7), false)}" stroke="#8a8078" stroke-width="1.6" fill="none" opacity="0.7"/>`; }
  raw(FX.fire(r, [base[0], base[1] + 22], k * 0.32, k * 0.21, { n: 5, drift: 0.05, smoke: 0.45 }) + coals);
  return C.svg();
}

// ---- CANDLES (frost): three tallow candles on an iron pricket dish, their flames bent flat by the cold wind, rime on
// the dish and the wax runs frozen
function frostCandles(id) {
  const C = floatSet(id, { seed: 231, size: 0.4, Yc: 0.17, look: 0.25, course: 'frost' });
  const { P, raw, r } = C;
  const cs = [[-0.06, 0.2, 0.024], [0.015, 0.29, 0.028], [0.08, 0.14, 0.022]];
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.MAT.darkIron(), wax = SO.MAT.tallow();
    SO.lathe(f, p => p, [[0.04, 0.03], [0.025, 0.015], [0.05, 0.0]].map(([rr, y]) => q(rr, y)), { mat: iron, t: 0.26, top: null });
    SO.lathe(f, p => p, [[0.14, 0.05], [0.135, 0.04], [0.11, 0.03]].map(([rr, y]) => q(rr, y)), { mat: iron, t: 0.26, top: 'open', lip: SO.w(5), inside: '#16120e', fill: { d: SO.w(4), k: 0.92, col: '#2e2a26', hi: '#6a6660' } });
    for (const [x, y] of [[-0.1, 0.05], [0.1, 0.048], [0.03, 0.052]]) { const c = q(x, y); f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(9)}" ry="${SO.w(3)}" fill="#d6c49a" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
    for (const [x, h, rad] of cs) { const Fx = p => p.map(z => [z[0] + x * u, z[1]]);
      const c = SO.lathe(f, Fx, [[rad * 0.95, 0.045 + h], [rad, 0.045 + h - 0.006], [rad * 1.03, 0.045]].map(([rr, y]) => q(rr, y)), { mat: wax, t: 0.26, top: 'open', lip: SO.w(4), inside: '#a89060', fill: { d: SO.w(2), k: 0.85, col: '#f4e6c0' } });
      // wax run down the side and frozen there, a frost rind on the windward (left) side
      const p0 = c.front(-0.4, rad * u, -(0.045 + h - 0.01) * u); f.raw(`<path d="M${(p0[0] + x * u).toFixed(1)} ${p0[1].toFixed(1)} q${SO.w(-3)} ${(h * u * 0.3).toFixed(1)} ${SO.w(1)} ${(h * u * 0.55).toFixed(1)}" stroke="${INK}" stroke-width="${SO.w(7)}" fill="none" stroke-linecap="round"/><path d="M${(p0[0] + x * u).toFixed(1)} ${p0[1].toFixed(1)} q${SO.w(-3)} ${(h * u * 0.3).toFixed(1)} ${SO.w(1)} ${(h * u * 0.55).toFixed(1)}" stroke="#ece0c0" stroke-width="${SO.w(4)}" fill="none" stroke-linecap="round"/>`);
      SO.line(f, Array.from({ length: 6 }, (_, k) => [(-rad * u + x * u) + SO.w(2), q(0, 0.06 + h * k / 6)[1]]), 3, '#e8f2f6', { op: 0.85 });
      f.line([q(x, 0.045 + h), q(x + 0.004, 0.045 + h + 0.014)], 2.2, INK); }
  });
  // the flames, bent hard over by the wind (from the left), and the rime: on the dish's lip, icicles of frozen wax under it
  C.layer('fx'); const k = C.K(C.Z);
  for (const [x, h] of cs) { const b = C.rotPt(P(x + 0.004, 0.045 + h + 0.012, C.Z)); raw(`<g transform="rotate(62 ${b[0].toFixed(1)} ${b[1].toFixed(1)})">${FX.fire(r, b, k * 0.022, k * 0.06, { n: 2, drift: 0.2, smoke: 0.25, embers: 3, lets: 0 })}</g>`); }
  { const lip = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.05 + 0.9 * i / 12); lip.push(C.rotPt(P(-Math.cos(a) * 0.14, 0.05, C.Z - Math.sin(a) * 0.14))); } raw(FX.rime(r, lip.slice(0, 7), { w: 5, len: 18 })); }
  raw(FX.icicles(r, C.rotPt(P(-0.12, 0.03, C.Z)), C.rotPt(P(0.1, 0.03, C.Z)), 8, 46));
  return C.svg();
}

// ---- SHIELD (physical): a heater shield of pine boards in an iron rim, its old painted chevron worn to the wood,
// gouged and split; snow crusted along its top edge from the wind
function shield(id) {
  const C = floatSet(id, { seed: 241, size: 0.66, Yc: 0.3, look: 0.0 });
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), pine = SO.mat('#7a5a36', 'matte', { lit: '#b08a5a' }), iron = SO.MAT.darkIron();
    const out = [q(-0.24, 0.62), q(0.24, 0.62), q(0.245, 0.4), q(0.2, 0.22), q(0.12, 0.09), q(0, 0.0), q(-0.12, 0.09), q(-0.2, 0.22), q(-0.245, 0.4)];
    SO.slab(f, out, [SO.w(12), SO.w(-10)], pine, { frontLum: 0.76, smooth: true });
    const clip = SO.clipTo(f, SO.sm(out)); let g = '';
    for (let k = 1; k < 5; k++) { const x = -0.24 + k * 0.096; g += `<path d="M${q(x, 0.63).join(' ')} L${q(x + 0.002, -0.01).join(' ')}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/>`; for (let j = 0; j < 3; j++) g += `<path d="M${q(x - 0.08 + j * 0.025, 0.6).join(' ')} Q${q(x - 0.07 + j * 0.025, 0.35).join(' ')} ${q(x - 0.075 + j * 0.025, 0.05).join(' ')}" stroke="#5a3e22" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.5"/>`; }
    // the painted chevron, worn through to the wood in patches
    g += `<path d="${SO.pd([q(-0.25, 0.3), q(0, 0.5), q(0.25, 0.3), q(0.25, 0.2), q(0, 0.4), q(-0.25, 0.2)])}" fill="#3e5662" opacity="0.85"/>`;
    for (let k = 0; k < 9; k++) { const c = q(-0.2 + C.r() * 0.4, 0.22 + C.r() * 0.26); g += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(6 + C.r() * 10)}" ry="${SO.w(3 + C.r() * 5)}" fill="#7a5a36" opacity="0.9"/>`; }
    // gouges with their raw wood showing, a split up from the point
    for (const [x, y, a] of [[-0.1, 0.48, 0.4], [0.12, 0.33, -0.6], [-0.04, 0.2, 0.9]]) { const c = q(x, y); g += `<path d="M${(c[0] - SO.w(18) * Math.cos(a)).toFixed(1)} ${(c[1] - SO.w(18) * Math.sin(a)).toFixed(1)} L${(c[0] + SO.w(18) * Math.cos(a)).toFixed(1)} ${(c[1] + SO.w(18) * Math.sin(a)).toFixed(1)}" stroke="#1c120a" stroke-width="${SO.w(5)}"/><path d="M${(c[0] - SO.w(16) * Math.cos(a)).toFixed(1)} ${(c[1] - SO.w(16) * Math.sin(a) + SO.w(3)).toFixed(1)} L${(c[0] + SO.w(16) * Math.cos(a)).toFixed(1)} ${(c[1] + SO.w(16) * Math.sin(a) + SO.w(3)).toFixed(1)}" stroke="#c8a070" stroke-width="${SO.w(1.6)}"/>`; }
    g += `<path d="M${q(0.0, 0.01).join(' ')} L${q(-0.01, 0.1).join(' ')} L${q(0.005, 0.16).join(' ')}" stroke="${INK}" stroke-width="${SO.w(3)}" fill="none"/>`;
    f.raw(`<g ${clip}>${g}</g>`);
    // the iron rim round its edge, riveted through to the boards
    SO.tube(f, p => p, [...out, out[0]], SO.w(10), iron);
    for (let i = 0; i < out.length; i++) SO.rivet(f, lerp(out[i], out[(i + 1) % out.length], 0.5), SO.w(4), iron);
    // snow crusted along the top edge, blown against it
    f.raw(`<path d="${SO.sm([q(-0.25, 0.62), q(-0.12, 0.645), q(0.02, 0.638), q(0.16, 0.65), q(0.25, 0.625), q(0.24, 0.605), q(0.1, 0.612), q(-0.1, 0.608), q(-0.24, 0.6)])}" fill="#eef2f4" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
  });
  return C.svg();
}

// ---- HAMMER (lightning): a smith's hammer, the bolt striking down onto its head, the face burnt white-hot, the haft
// scorched where the bolt ran down it
function hammer(id) {
  const C = floatSet(id, { seed: 251, size: 0.58, Yc: 0.22, look: 0.0, course: 'lightning', rot: -18, shiftY: 60 });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), oak = SO.mat('#7a5634', 'matte', { lit: '#b08a5a' }), iron = SO.mat('#4a4a4e', 'metal', { lit: '#9a9a9c' });
    SO.tube(f, p => p, [q(0, 0.0), q(0.004, 0.46)], SO.w(26), oak, { straight: true });   // the haft
    for (let k = 0; k < 4; k++) SO.line(f, [q(-0.006 + k * 0.004, 0.03), q(-0.004 + k * 0.004, 0.44)], 1.2, '#4a3018', { op: 0.5 });
    // the scorch down the haft where the bolt ran to earth
    SO.line(f, [q(0.004, 0.44), q(-0.002, 0.33), q(0.005, 0.22), q(0.0, 0.12)], 6, '#1a120a', { op: 0.6 });
    // the head: a block with a square face on the left and a cross peen on the right, the wedge in the eye
    SO.slab(f, [q(-0.1, 0.53), q(0.05, 0.53), q(0.1, 0.515), q(0.13, 0.5), q(0.1, 0.485), q(0.05, 0.47), q(-0.1, 0.47)], [SO.w(12), SO.w(-10)], iron, { frontLum: 0.7 });
    SO.slab(f, [q(-0.13, 0.545), q(-0.1, 0.545), q(-0.1, 0.455), q(-0.13, 0.455)], [SO.w(12), SO.w(-10)], iron, { frontLum: 0.66 });
    SO.face(f, [q(-0.01, 0.535), q(0.02, 0.535), q(0.02, 0.53), q(-0.01, 0.53)], SO.MAT.oak(), { lum: 0.8 });
    // the face burnt white-hot, cooling to straw and blue round it
    { const c = q(-0.13, 0.5); f.raw(`<ellipse cx="${(c[0] - SO.w(2)).toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(9)}" ry="${(0.04 * u).toFixed(1)}" fill="#fff8e0"/><ellipse cx="${(c[0] + 0.02 * u).toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(0.03 * u).toFixed(1)}" ry="${(0.05 * u).toFixed(1)}" fill="#c8902a" opacity="0.4"/>`); }
    for (const x of [-0.06, 0.0, 0.07]) SO.line(f, [q(x, 0.528), q(x + 0.02, 0.475)], 1.2, '#c8c8c4', { op: 0.5 });
  });
  C.layer('fx'); const hit = C.rotPt(P(-0.135, 0.5, C.Z));
  raw(FX.bolt(r, [hit[0] - 150, -60], hit, { w: 7, forks: 5, R: 42 }));
  return C.svg();
}

// ---- KNIFE (toxin): a dagger drawn from a draugr, its blade furred with grey-green mould, a drop of foulness falling
function knife(id) {
  const C = floatSet(id, { seed: 261, size: 0.36, Yc: 0.22, look: 0.0, course: 'toxin', rot: -36 });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), st = SO.mat('#7a7c7e', 'metal', { lit: '#d8dadc' }), iron = SO.MAT.darkIron();
    SO.face(f, [q(-0.02, 0.3), q(0, 0.3), q(0, 0.0), q(-0.015, 0.06)], st, { lum: 0.85, ink: 4 }); SO.face(f, [q(0, 0.3), q(0.02, 0.3), q(0.015, 0.06), q(0, 0.0)], st, { lum: 0.5, ink: 4 });
    f.raw(`<path d="${SO.pd([q(-0.02, 0.3), q(0.02, 0.3), q(0.015, 0.06), q(0, 0.0), q(-0.015, 0.06)])}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`);
    SO.slab(f, [q(-0.06, 0.32), q(0.06, 0.32), q(0.05, 0.3), q(-0.05, 0.3)], [SO.w(5), SO.w(-4)], iron, { frontLum: 0.6 });
    SO.tube(f, p => p, [q(0, 0.32), q(0, 0.43)], SO.w(16), SO.mat('#3e2a1a', 'matte'), { straight: true, cap: 'butt' });
    for (let k = 0; k < 7; k++) { const y = 0.33 + k * 0.014; f.raw(`<path d="M${q(-0.01, y).join(' ')} L${q(0.01, y + 0.007).join(' ')}" stroke="#7a6a4a" stroke-width="${SO.w(2.2)}"/>`); }
    SO.lathe(f, p => p.map(z => [z[0] + q(0, 0.445)[0], z[1] + q(0, 0.445)[1]]), [[0.018 * u, -0.016 * u], [0.022 * u, 0], [0.018 * u, 0.016 * u]], { mat: iron, t: 0.6, top: 'flat' });
    // the mould: soft furred colonies along the blade, grey-green with paler rims and spore specks, thickest near the guard
    for (let k = 0; k < 9; k++) { const y = 0.08 + Math.pow(r(), 0.6) * 0.2, x = (r() - 0.5) * 0.02, rr = (0.008 + r() * 0.01) * u, c = q(x, y), pts = []; for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2, m2 = 0.7 + r() * 0.5; pts.push([c[0] + Math.cos(a) * rr * m2, c[1] + Math.sin(a) * rr * m2 * 1.4]); }
      f.raw(`<path d="${SO.sm(pts)}" fill="#7a8a5a" stroke="#c8ccb0" stroke-width="${SO.w(1.4)}" opacity="0.92"/>`); for (const p of pts) { const d = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(...d) || 1; f.raw(`<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} l${(d[0] / l * SO.w(5)).toFixed(1)} ${(d[1] / l * SO.w(5)).toFixed(1)}" stroke="#c8ccb0" stroke-width="${SO.w(1)}" opacity="0.8"/>`); } for (let j = 0; j < 4; j++) f.raw(`<circle cx="${(c[0] + (r() - 0.5) * rr).toFixed(1)}" cy="${(c[1] + (r() - 0.5) * rr).toFixed(1)}" r="${SO.w(1.2)}" fill="#2a3418"/>`); }
  });
  C.layer('fx'); const tip = C.rotPt(P(0, 0.0, C.Z)), k = C.K(C.Z); raw(FX.ooze(r, tip, 18, 7) + `<g>${FX.drop(r, [tip[0], tip[1] + 58], 0.9, 'toxin')}</g>` + FX.fume(r, C.rotPt(P(0, 0.18, C.Z)), k * 0.06, { rise: k * 0.2, n: 6, drift: 0.12 }));
  return C.svg();
}

// ---- HERBS (physical): Wenna's herb bundle: sage, lavender and rosemary gathered at their cut stems and bound with
// twine, some leaves bruised dark where they were crushed, a leaf falling
function herbs(id) {
  const C = floatSet(id, { seed: 271, size: 0.3, Yc: 0.15, look: 0.0 });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u);
    // the stems: fanning from the binding up into the leaves, cut flat at the bottom
    const stems = []; for (let k = 0; k < 11; k++) { const a = -0.5 + k * 0.1, top = q(Math.sin(a) * 0.15, 0.25 + Math.cos(a) * 0.08 + r() * 0.04); stems.push(top); f.line([q((k - 5) * 0.004, 0.0), q((k - 5) * 0.005, 0.1), top], 4, k % 3 ? '#5a6a3a' : '#6a5a3a'); }
    for (let k = 0; k < 11; k++) { const b = q((k - 5) * 0.004, 0.0); f.raw(`<ellipse cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" rx="${SO.w(3)}" ry="${SO.w(1.6)}" fill="#a8b080" stroke="${INK}" stroke-width="${SO.w(1)}"/>`); }
    // sage leaves: soft grey-green ovals with a mid vein; lavender spikes; rosemary sprigs
    // leaves all along the upper stems, not only at their tips: paired sage leaves, rosemary needles, lavender heads
    stems.forEach((top, k) => { const base = q((k - 5) * 0.005, 0.1); for (const t2 of [0.35, 0.55, 0.75]) { const c = lerp(base, top, t2), side = (k + Math.round(t2 * 10)) % 2 ? 1 : -1, a = side * (35 + r() * 25);
      if (k % 3 === 1) f.raw(`<ellipse cx="${(c[0] + side * SO.w(10)).toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(7)}" ry="${SO.w(15)}" transform="rotate(${a.toFixed(0)} ${(c[0] + side * SO.w(10)).toFixed(1)} ${c[1].toFixed(1)})" fill="${r() < 0.25 ? '#4a5a3a' : '#8a9a78'}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
      else if (k % 3 === 2) for (let j = 0; j < 3; j++) f.raw(`<path d="M${c[0].toFixed(1)} ${(c[1] + j * SO.w(5)).toFixed(1)} l${SO.w(side * 8)} ${SO.w(-3)}" stroke="#3e5a3a" stroke-width="${SO.w(2.2)}" stroke-linecap="round"/>`); } });
    stems.forEach((top, k) => { if (k % 3 === 0) { for (let j = 0; j < 5; j++) { const c = [top[0] + Math.sin(j * 1.3) * SO.w(6), top[1] + j * SO.w(9)]; f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(3.4)}" ry="${SO.w(5)}" fill="#7a6a9a" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); } }
      else if (k % 3 === 1) { for (let j = 0; j < 3; j++) { const c = [top[0] + (j - 1) * SO.w(14), top[1] + j * SO.w(16) + SO.w(6)], a = (j - 1) * 30 + (r() - 0.5) * 20, bruised = r() < 0.3; f.raw(`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${SO.w(9)}" ry="${SO.w(18)}" transform="rotate(${a.toFixed(0)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})" fill="${bruised ? '#4a5a3a' : '#8a9a78'}" stroke="${INK}" stroke-width="${SO.w(1.8)}"/><path d="M${c[0].toFixed(1)} ${(c[1] - SO.w(15)).toFixed(1)} L${c[0].toFixed(1)} ${(c[1] + SO.w(15)).toFixed(1)}" transform="rotate(${a.toFixed(0)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})" stroke="#4a5a3a" stroke-width="${SO.w(1.2)}"/>`); } }
      else { for (let j = 0; j < 8; j++) { const c = [top[0], top[1] + j * SO.w(6)]; f.raw(`<path d="M${c[0].toFixed(1)} ${c[1].toFixed(1)} l${SO.w(j % 2 ? 7 : -7)} ${SO.w(-3)}" stroke="#3e5a3a" stroke-width="${SO.w(2.2)}" stroke-linecap="round"/>`); } } });
    // the twine binding: turns round the gathered stems, the knot and its loose end
    for (let k = 0; k < 5; k++) { const y = 0.05 + k * 0.008; f.raw(`<path d="M${q(-0.026, y).join(' ')} Q${q(0, y - 0.006).join(' ')} ${q(0.026, y).join(' ')}" stroke="${INK}" stroke-width="${SO.w(5)}" fill="none"/><path d="M${q(-0.026, y).join(' ')} Q${q(0, y - 0.006).join(' ')} ${q(0.026, y).join(' ')}" stroke="#b89a68" stroke-width="${SO.w(2.6)}" fill="none"/>`); }
    f.raw(`<circle cx="${q(0.026, 0.07)[0]}" cy="${q(0.026, 0.07)[1]}" r="${SO.w(5)}" fill="#b89a68" stroke="${INK}" stroke-width="${SO.w(2)}"/><path d="M${q(0.028, 0.068).join(' ')} Q${q(0.04, 0.04).join(' ')} ${q(0.035, -0.02).join(' ')}" stroke="${INK}" stroke-width="${SO.w(5)}" fill="none"/><path d="M${q(0.028, 0.068).join(' ')} Q${q(0.04, 0.04).join(' ')} ${q(0.035, -0.02).join(' ')}" stroke="#b89a68" stroke-width="${SO.w(2.6)}" fill="none"/>`);
  });
  C.layer('fx'); { const p0 = C.rotPt(P(0.1, 0.24, C.Z)), p = [p0[0] + 8, p0[1] + 90]; raw(`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="9" ry="18" transform="rotate(60 ${p[0].toFixed(1)} ${p[1].toFixed(1)})" fill="#8a9a78" stroke="${INK}" stroke-width="2"/>`); }
  return C.svg();
}

module.exports = {
  du_final_judgment: () => bell('du_final_judgment'),
  'el_brass_reservoir~fire': () => reservoir('el_brass_reservoir', 'fire'),
  'el_brass_reservoir~lightning': () => reservoir('el_brass_reservoir', 'lightning'),
  bw_scourged_back: () => bandage('bw_scourged_back'),
  bw_scar_tissue: () => greathelm('bw_scar_tissue'),
  or_clock_face: () => dial('or_clock_face'),
  thiefs_glass: () => cutpurse('thiefs_glass'),
  al_beak_mask: () => beakMask('al_beak_mask'),
  chalk_the_names: () => slate('chalk_the_names'),
  ve_keep_her_quiet: () => padlock('ve_keep_her_quiet'),
  crossed_glass: () => shards('crossed_glass'),
  or_hourglass: () => hourglass('or_hourglass'),
  bw_hold_through_the_night: () => lantern('bw_hold_through_the_night'),
  w_drowned_undertow: () => skull('w_drowned_undertow'),
  w_coast_breaking_sea: () => anchor('w_coast_breaking_sea'),
  blood_offering: () => chalice('blood_offering'),
  swap: () => keys('swap'),
  deaths_ledger: () => ledger('deaths_ledger'),
  el_frost_the_swing: () => sword('el_frost_the_swing'),
  al_prima_materia: () => cauldron('al_prima_materia'),
  bw_winter_vigil: () => frostCandles('bw_winter_vigil'),
  bw_windward_shield: () => shield('bw_windward_shield'),
  w_coast_call_the_bolt: () => hammer('w_coast_call_the_bolt'),
  w_barrow_grave_cold: () => knife('w_barrow_grave_cold'),
  wennas_herbs: () => herbs('wennas_herbs'),
};
// the shared helpers for the later batches (float_b3.js ...), which add their cards to these
module.exports.H = { floatSet, L, part, ellP, STROKE, chainF, spindle, flameColumn, voidHole, voidLight };
Object.assign(module.exports, require('./float_b3'));
// every other object card, by its kind (float_all.js); a hand-made picture above wins
{ const ALL = require('./float_all').cards || {}; for (const [k, fn] of Object.entries(ALL)) if (!(k in module.exports) && !Object.keys(module.exports).some(e => e.startsWith(k + '~'))) module.exports[k] = fn; }
