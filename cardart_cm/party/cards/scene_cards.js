// Card pictures as small scenes (cards/scene_kit.js; tools/art/cards/BENCHMARKS.md). One builder per card id; each
// returns the card's SVG at 1120 x 612. Pilot round 3 (2026-12-07): the bell and the ten cards of the first pilot.
'use strict';
const { card } = require('./scene_kit');
const SO = require('./solid');
const E = require('../engine');
const { mix, add, sub, lerp } = E;
const INK = '#1a120c';

// a turn about a pivot, for a prop that swings (local figure px)
const turnAbout = (piv, a) => pts => pts.map(p => { const x = p[0] - piv[0], y = p[1] - piv[1], c = Math.cos(a), s = Math.sin(a); return [piv[0] + x * c - y * s, piv[1] + x * s + y * c].concat(p.length > 2 ? [p[2]] : []); });

// ============================================================================================ THE BELL
// In the belfry: the bell hung from its oak headstock, the headstock's gudgeons turning in iron bearings on the frame's
// posts, the rope on the stay lever; louvred openings in the ashlar behind with the night outside. The bell is swinging
// (it is being rung): turned on the headstock's axis, the clapper striking the lip on the far side, dust shaken from
// the frame. Seen from a little below the lip, so the mouth shows and the clapper hangs inside it.
function bell(o = {}) {
  const C = card({ seed: o.seed || 31, EYE: 1.3, HZ: 520, FL: 850 });
  const { P, K, raw, mix: mx, R } = C;
  const ZB = 3.0, ZF = 2.4, BX = 0.1, swing = 0, tilt = o.tilt ?? -0.27;   // it swings on the headstock's own axis (left to right), so toward us: its mouth turns up into view
  // ---- the wall: ashlar with two louvred openings
  const OPEN = [[-1.45, -0.75], [0.95, 1.65]], OY0 = 1.05, OY1 = 2.9;
  C.wall(-3, 3, 0.3, 3.6, ZB, '#625a4e', { vary: 0.3 });
  for (const [x0, x1] of OPEN) {
    const xc = (x0 + x1) / 2, hw = (x1 - x0) / 2, top = []; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; top.push([xc - Math.cos(a) * hw, OY1 - 0.35 + Math.sin(a) * 0.35, ZB]); }
    const outline = [[x0, OY0, ZB], ...top, [x1, OY0, ZB]];
    raw(`<path d="${C.pp(outline)}" fill="#10161e"/>`);
    // the night through the louvres: a cold sky, a few stars, then the slats across it, each tilted down to shed rain
    for (let k = 0; k < 6; k++) { const q = P(xc + (R() - 0.5) * hw * 1.6, OY0 + 0.3 + R() * 1.3, ZB + 2); raw(`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.6" fill="#c8d0d8" opacity="0.6"/>`); }
    C.through(outline, () => { for (let y = OY0 + 0.08; y < OY1; y += 0.2) { const a = [x0 - 0.05, y, ZB + 0.05], b = [x1 + 0.05, y, ZB + 0.05], c = [x1 + 0.05, y - 0.07, ZB - 0.06], d = [x0 - 0.05, y - 0.07, ZB - 0.06];
      raw(C.cel([a, b, c, d].map(p => P(...p)), { Z: ZB, fill: mx('#3e3022', '#000', R() * 0.2), band: 3 })); raw(`<path d="${C.pp([a, b])}" stroke="${mx('#8a7458', '#c8d0d8', 0.3)}" stroke-width="2.2" opacity="0.6"/>`); } });
    // the reveal: the wall's thickness on the inner side of each jamb, and the sill
    raw(C.cel([[x0, OY0, ZB], [x0, OY0, ZB - 0.28], [x0, OY1 - 0.35, ZB - 0.28], [x0, OY1 - 0.35, ZB]].map(p => P(...p)), { Z: ZB, fill: xc < 0 ? '#3e3830' : '#7a7062', band: 3 }));
    raw(C.cel([[x1, OY0, ZB], [x1, OY0, ZB - 0.28], [x1, OY1 - 0.35, ZB - 0.28], [x1, OY1 - 0.35, ZB]].map(p => P(...p)), { Z: ZB, fill: '#3a342c', band: 3 }));
    raw(C.cel([[x0, OY0, ZB - 0.28], [x1, OY0, ZB - 0.28], [x1, OY0, ZB], [x0, OY0, ZB]].map(p => P(...p)), { Z: ZB, fill: '#8a8070', band: 3 }));
    // cold light falling in on the sill and the frame
    C.pool(xc, OY0 + 0.5, ZB - 0.3, hw * 1.6, 0.9, '#9fb0c8', 0.16);
  }
  // ---- the bell frame: two side timbers running back, each on its post, carrying the headstock's bearings
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -0.95 : 0.73, x1 = x0 + 0.22;
    C.timber(x0 + 0.03, x1 - 0.03, 0.2, 2.1, ZF + 0.05, ZF + 0.27, '#563c26');   // the post
    C.timber(x0, x1, 2.1, 2.3, ZF - 0.06, ZF + 0.5, '#634630');                // the side timber, end on
    void x1;
  }
  // the bell's shadow on the wall (cast by the key from the upper left: down and to the right)
  C.castWall([[BX - 0.36, 1.58, ZF], [BX + 0.36, 1.58, ZF], [BX - 0.14, 2.28, ZF], [BX + 0.14, 2.28, ZF], [BX - 0.66, 2.37, ZF], [BX + 0.66, 2.37, ZF]], ZB - 0.01, { op: 0.5, hop: 0.5 });
  // ---- the bell, swinging on its headstock
  C.layer('mid');
  const HY = 2.37;   // the headstock's axis
  C.prop(BX, HY, ZF, (f, m, u) => {
    const piv = [0, 0], F = turnAbout(piv, swing), q = (x, y) => [x * u, -y * u];   // local metres: y up from the axis
    const br = SO.MAT.bronze(), oak = SO.MAT.oak(), iron = SO.MAT.darkIron();
    // the headstock: an oak block across the frame, iron-strapped, its gudgeons out to the bearings
    const hs = [q(-0.62, 0.07), q(0.62, 0.07), q(0.62, -0.08), q(-0.62, -0.08)];
    SO.slab(f, F(hs), [10, -9], oak, { frontLum: 0.8, frontO: { over: () => { let s = ''; for (let k = 0; k < 4; k++) { const a = F([q(-0.6, 0.05 - k * 0.035)])[0], b = F([q(0.6, 0.05 - k * 0.035 + 0.008)])[0]; s += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#2a1a0e" stroke-width="${SO.w(1.6)}" opacity="0.55"/>`; } return s; } } });
    for (const sx of [-1, 1]) SO.tube(f, F, [q(sx * 0.6, 0), q(sx * 0.84, 0)], SO.w(11), iron, { straight: true, cap: 'butt' });
    // the stay lever at the right end, and the rope tied through its eye
    SO.tube(f, F, [q(0.46, -0.03), q(0.6, -0.24)], SO.w(8), iron, { straight: true }); SO.slab(f, F([q(0.41, 0.03), q(0.51, 0.03), q(0.51, -0.06), q(0.41, -0.06)]), [3, -3], iron, { frontLum: 0.55 }); SO.rivet(f, F([q(0.43, 0.0)])[0], SO.w(3), iron); SO.rivet(f, F([q(0.49, -0.03)])[0], SO.w(3), iron);
    // the bell: crown, shoulder, waist, sound bow, lip (local y down for the lathe: crown at the headstock's foot)
    const L = (x, y) => [x * u, y * u];   // lathe frame: x right, y down from the axis
    const prof = [[0.12, 0.11], [0.2, 0.13], [0.255, 0.2], [0.268, 0.32], [0.28, 0.46], [0.31, 0.58], [0.36, 0.68], [0.395, 0.745], [0.4, 0.775]].map(([r, y]) => L(r, y));
    const t = tilt;
    const b = SO.lathe(f, F, prof, { mat: br, t, mouth: 'open', lip: 0.03 * u, inside: '#120c08' });
    // cast bands: two round the shoulder, two round the sound bow
    for (const [ya, yb, dr] of [[0.215, 0.235, 0.012], [0.265, 0.278, 0.009], [0.64, 0.665, 0.014], [0.7, 0.712, 0.01]]) SO.band(f, F, prof, ya * u, yb * u, { mat: br, t, dr: dr * u });
    // the inscription between the shoulder bands: worn capitals, each a few strokes cut into the bronze
    { let x = -0.78; const glyphs = ['I', 'H', 'S', '+', 'M', 'A', 'R', 'I', 'A', '+', 'V', 'O', 'C', 'O'];
      for (const g of glyphs) { if (x > 0.8) break; const r0 = 0.262, yy = 0.246, a = b.front(x, r0 * u, yy * u), h = 0.024 * u, wd = 0.016 * u * Math.sqrt(1 - x * x);
        const S2 = { I: [[[0, 0], [0, 1]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]], S: [[[1, 0.1], [0, 0.2], [1, 0.8], [0, 0.9]]], M: [[[0, 1], [0, 0], [0.5, 0.6], [1, 0], [1, 1]]], A: [[[0, 1], [0.5, 0], [1, 1]], [[0.25, 0.6], [0.75, 0.6]]], R: [[[0, 1], [0, 0], [1, 0.2], [0, 0.5], [1, 1]]], V: [[[0, 0], [0.5, 1], [1, 0]]], O: [[[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5], [0.5, 0]]], C: [[[1, 0.1], [0, 0.3], [0, 0.7], [1, 0.9]]], '+': [[[0.5, 0], [0.5, 1]], [[0, 0.5], [1, 0.5]]] }[g] || [];
        for (const st of S2) { const pts = F(st.map(([gx, gy]) => [a[0] - wd / 2 + gx * wd, a[1] - h / 2 + gy * h])); if (Math.abs(x) < 0.85 && !(Math.random && false)) f.raw(`<path d="${SO.pd(pts, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.85 - Math.abs(x) * 0.4).toFixed(2)}"/>`); }
        x += 0.15 * (1 + Math.abs(x) * 0.6); } }
    // the frieze on the sound-bow band: a row of small cast crosses
    for (let k = -5; k <= 5; k++) { const x = k / 6.2, a = b.front(x, 0.37 * u, 0.69 * u); const s = 0.012 * u * (1 - Math.abs(x) * 0.5); f.raw(`<path d="${SO.pd(F([[a[0], a[1] - s], [a[0], a[1] + s]]), false)} ${SO.pd(F([[a[0] - s * 0.7, a[1] - s * 0.2], [a[0] + s * 0.7, a[1] - s * 0.2]]), false)}" stroke="${INK}" stroke-width="${SO.w(2)}" opacity="0.7" fill="none"/>`); }
    // verdigris: green runs streaking down from under the bands, where rain blown through the louvres has stood
    for (const [x, y0, len] of [[-0.58, 0.28, 0.2], [-0.27, 0.285, 0.09], [0.31, 0.29, 0.06], [-0.46, 0.715, 0.03]]) {
      const pts = []; for (let k = 0; k <= 6; k++) { const yy = y0 + len * k / 6, rr = (() => { for (let i = 0; i < prof.length - 1; i++) if (yy * u >= prof[i][1] && yy * u <= prof[i + 1][1]) return lerp([prof[i][0], 0], [prof[i + 1][0], 0], (yy * u - prof[i][1]) / (prof[i + 1][1] - prof[i][1]))[0]; return prof[prof.length - 1][0]; })(); pts.push(b.front(x + Math.sin(k * 1.7 + x * 9) * 0.02 + k * 0.004, rr, yy * u)); }
      const wd = SO.w(3.4 + (len > 0.1 ? 1.6 : 0)); f.raw(`<path d="${SO.sm(F(pts), false)}" stroke="#5e8a6e" stroke-width="${wd}" stroke-linecap="round" opacity="0.55" fill="none"/><path d="${SO.sm(F(pts.slice(0, 3)), false)}" stroke="#86b294" stroke-width="${(wd * 0.45).toFixed(1)}" stroke-linecap="round" opacity="0.5" fill="none"/>`); }
    // the canons (crown loops) bolted up through the headstock with iron straps over them
    for (const x of [-0.06, 0, 0.06]) SO.tube(f, F, [L(x - 0.02, 0.115), L(x - 0.022, 0.085), L(x, 0.075), L(x + 0.022, 0.085), L(x + 0.02, 0.115)], SO.w(7), br);
    for (const sx of [-1, 1]) { SO.slab(f, F([q(sx * 0.13 - 0.02, 0.09), q(sx * 0.13 + 0.02, 0.09), q(sx * 0.11 + 0.02, -0.13), q(sx * 0.11 - 0.02, -0.13)]), [4, -4], iron, { frontLum: 0.55 }); SO.rivet(f, F([q(sx * 0.13, 0.04)])[0], SO.w(4), iron); SO.rivet(f, F([q(sx * 0.12, -0.04)])[0], SO.w(4), iron); }
    // the clapper inside: its ball has swung to the far (low) side and strikes the inside of the lip there
    const mouthC = [0, 0.775 * u], ballP = [0.06 * u, 0.775 * u + 0.395 * u * Math.abs(t) * 0.62];   // the ball strikes the near lip
    const Fm = F([mouthC])[0], Fb = F([ballP])[0];
    void Fm;
    SO.lathe(f, p => p.map(z => [z[0] + Fb[0], z[1] + Fb[1]]), Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.06 + 0.88 * i / 8); return [0.045 * u * Math.sin(a), -0.045 * u * Math.cos(a)]; }), { mat: SO.MAT.darkIron(), t: -0.1 });
    // the lip worn bright where the clapper has struck it for centuries
    { const pts = []; for (let k = 0; k <= 10; k++) { const th = Math.PI * (0.15 + 0.7 * k / 10); pts.push(L(0.392 * Math.cos(th), 0.775 + 0.392 * Math.abs(t) * Math.sin(th))); } f.raw(`<path d="${SO.sm(F(pts), false)}" stroke="#f0d8a0" stroke-width="${SO.w(2.4)}" fill="none" opacity="0.75"/>`); }
  }, { fig: { wobble: 0.8 } });
  // the bearings: an iron cap strap over each gudgeon, bolted down into the side timber either side of it
  for (const sx of [-1, 1]) C.prop(BX + sx * 0.83, HY, ZF - 0.02, (f, m, u) => { const iron = SO.MAT.darkIron(), L = (x, y) => [x * u, -y * u];
    SO.face(f, [L(-0.07, -0.06), L(-0.045, -0.06), L(-0.045, 0.01), L(-0.03, 0.035), L(0.03, 0.035), L(0.045, 0.01), L(0.045, -0.06), L(0.07, -0.06), L(0.07, -0.045), L(0.06, -0.045), L(0.06, 0.02), L(0.035, 0.05), L(-0.035, 0.05), L(-0.06, 0.02), L(-0.06, -0.045), L(-0.07, -0.045)], iron, { lum: 0.6 });
    SO.rivet(f, L(-0.055, -0.052), SO.w(3.4), iron); SO.rivet(f, L(0.055, -0.052), SO.w(3.4), iron); });
  // the rope from the stay's eye down out of the frame, taut as it is pulled
  { const lx = 0.6 * Math.cos(swing) - 0.24 * Math.sin(swing), ly = -(0.6 * Math.sin(swing) + 0.24 * Math.cos(swing)), a = P(BX + lx, HY + ly, ZF), bb = P(BX + lx - 0.18, 0.2, ZF - 0.5);
    raw(`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${bb[0].toFixed(1)} ${bb[1].toFixed(1)}" stroke="${INK}" stroke-width="10"/><path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${bb[0].toFixed(1)} ${bb[1].toFixed(1)}" stroke="#a08a60" stroke-width="6"/><path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${bb[0].toFixed(1)} ${bb[1].toFixed(1)}" stroke="#5a4628" stroke-width="6" stroke-dasharray="2 5" opacity="0.7"/><path d="M${(a[0] - 2).toFixed(1)} ${a[1].toFixed(1)} L${(bb[0] - 2).toFixed(1)} ${bb[1].toFixed(1)}" stroke="#d8c8a0" stroke-width="1.8" opacity="0.6"/>`); }
  // dust and old mortar shaken off the rail by the swing, falling straight down in the moonlight
  C.layer('fx');
  for (let i = 0; i < 26; i++) { const x = -0.9 + R() * 2.2, y = 1.2 + R() * 1.25, p = P(x, y, ZF + 0.05); raw(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1.2 + R() * 1.8).toFixed(1)}" fill="#d8ccb0" opacity="${(0.3 + R() * 0.4).toFixed(2)}"/>`); }
  C.edges('#080605', { l: 120, r: 120, t: 40 });
  return C.svg();
}

// ============================================================================================ A TABLE AGAINST A WALL
// The common set: a plank table top running back to a stone wall, the eye a little above the top so it shows.
// Returns the card and its numbers: Y (the top), ZB (the wall), Z (where the prop stands), K (px per metre there).
function table(o = {}) {
  const C = card({ seed: o.seed || 41, EYE: o.EYE ?? 1.36, HZ: o.HZ ?? 200, FL: o.FL ?? 1300, CX: o.CX ?? 560 });
  const Y = 0.9, ZB = o.ZB ?? 3.1, Z = o.Z ?? 2.05;
  C.wall(-2.4, 2.4, Y - 0.1, 3.4, ZB, o.wallCol || '#4e483e', Object.assign({ scale: 0.24, wscale: 0.22, vary: 0.36, rough: true }, o.wallO || {}));
  // the wall darkens away from the light, in steps (the rooms' grading): toward the right and down to the top
  C.raw(C.hatch3((s2, t2) => [0.2 + s2, Y + t2, ZB - 0.005], 0, 2.4, 0, 2.5, 0.8, { op: 0.28, ragged: 0.4 }));
  if (o.behind) o.behind(C, { Y, ZB, Z });
  C.planksTop(-2.4, 2.4, Y, 1.35, ZB, o.wood || '#5e4430', { bw: 0.3, stains: 0.35, knots: 0.35 });
  // where the top meets the wall: a band of shadow hatched along the join
  C.raw(C.occBand((s2, t2) => [-2.4 + s2, Y, ZB - t2], 4.8, 0.12, { op: 0.5, cross: true }));
  return Object.assign(C, { Y, ZB, Z, KZ: C.K(Z) });
}
// an element's FX colours (element_fx.js), in card px
const EF = require('./element_fx');
const rngOf = seed => E.rng(seed);
// a column of fire rooted in an opening: tall licking tongues from the base's width, leaning with one draught, cores of
// pale yellow, a dark ink edge, tips breaking into licks; embers and a little smoke at the top (card px)
function flameColumn(r, base, wd, h, col, o = {}) {
  const n = o.n || 7, drift = o.drift ?? 0.12, tongue = (b, w, hh, lean) => { const c = (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.4);
    return [[b[0] - w / 2, b[1]], [b[0] - w * 0.6, b[1] - hh * 0.25], [b[0] - w * 0.25 + lean * 0.3, b[1] - hh * 0.55], [b[0] + lean * 0.7 - w * 0.05, b[1] - hh * 0.83], [b[0] + lean + c * w * 0.4, b[1] - hh], [b[0] + lean * 0.8 + c * w * 0.6, b[1] - hh * 0.84], [b[0] + w * 0.2 + lean * 0.5, b[1] - hh * 0.55], [b[0] + w * 0.55, b[1] - hh * 0.22], [b[0] + w / 2, b[1]]]; };
  let body = '', core = '';
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, b = [base[0] + u * wd * 0.9, base[1] + Math.abs(u) * 6], hh = h * (0.45 + (1 - Math.abs(u) * 1.6) * 0.45 + r() * 0.25) * (i % 2 ? 0.8 : 1), w = wd * (0.3 + r() * 0.12), lean = (drift + (r() - 0.5) * 0.25) * hh;
    body += `<path d="${E.smooth(tongue(b, w, hh, lean), true, 1)}" fill="${col.body}" stroke="${col.dark}" stroke-width="5" stroke-linejoin="round"/>`;
    core += `<path d="${E.smooth(tongue([b[0] + w * 0.04, b[1] - 4], w * 0.45, hh * 0.6, lean * 0.6), true, 1)}" fill="${col.core}"/>`; }
  let s = `<g>${body}${core}</g>`;
  for (let i = 0; i < (o.embers ?? 22); i++) { const q = [base[0] + (r() - 0.5) * wd * 1.6 + drift * h * 0.6, base[1] - h * (0.5 + r() * 0.8)]; s += `<path d="M${q[0].toFixed(1)} ${q[1].toFixed(1)} l${(1 + r() * 3).toFixed(1)} ${(-4 - r() * 6).toFixed(1)}" stroke="${col.core}" stroke-width="${(2.4 + r() * 2).toFixed(1)}" stroke-linecap="round"/>`; }
  return s;
}

// ============================================================================================ THE BRASS RESERVOIR
// The Accumulator's brass vessel on the bench, its stopper just pulled (lying beside it on its chain), and the course
// pouring up out of its mouth as a column: fire roaring up and scorching the wall, or a bolt climbing out of it and
// burning its branching scar into the boards. A riveted brass body on a foot ring, a sight-glass down its side showing
// the charge inside, two iron lifting rings, a cock at the foot.
function reservoir(course = 'fire', o = {}) {
  const C = table({ seed: 53, wallCol: '#4c463c' });
  const { P, K, raw, R, Y, ZB } = C, Z = 2.0, X = -0.05, r = rngOf(53), col = EF.COL[course];
  // its shadow on the top and the wall behind
  C.castFloor([[X - 0.17, Y, Z], [X + 0.17, Y, Z], [X - 0.17, Y + 0.38, Z], [X + 0.17, Y + 0.38, Z], [X, Y + 0.38, Z + 0.15], [X, Y, Z - 0.15]], Y, { op: 0.35, Z });
  C.layer('mid');
  C.prop(X, Y, Z, (f, m, u) => {
    const br = SO.MAT.brass(), iron = SO.MAT.darkIron(), F = p => p, L = (x, y) => [x * u, -y * u];   // L: metres, y up from the top
    const prof = [[0.075, 0.425], [0.085, 0.41], [0.07, 0.395], [0.09, 0.37], [0.14, 0.33], [0.165, 0.27], [0.17, 0.16], [0.163, 0.06], [0.15, 0.03], [0.158, 0.012], [0.155, 0]].map(([rr, y]) => L(rr, y));
    const t = 0.2;
    const b = SO.lathe(f, F, prof, { mat: br, t, top: 'open', lip: 0.016 * u, inside: '#1a1008' });
    // the seams: a vertical lap seam down the front-left, two girth seams, every one riveted
    for (const yy of [0.11, 0.24]) { const rr = 0.171, pts = []; for (let k = 0; k <= 20; k++) pts.push(b.front(-1 + k / 10, rr * u, -yy * u)); SO.line(f, pts, 2.6, INK, { op: 0.8 }); for (let k = 1; k < 7; k++) { const p = b.front(-0.95 + k * 0.27, rr * u, -yy * u + 0.008 * u); SO.rivet(f, p, SO.w(2.4), br); } }
    for (let k = 0; k < 6; k++) { const yy = 0.05 + k * 0.045, rr = yy < 0.27 ? 0.168 : 0.15; SO.rivet(f, b.front(-0.42, rr * u, -yy * u), SO.w(2.4), br); }
    // the sight-glass: a slot of horn-yellow glass in an iron frame, the charge inside up to two thirds, in the course's own colour
    { const g0 = b.front(0.25, 0.17 * u, -0.05 * u), g1 = b.front(0.25, 0.17 * u, -0.29 * u), w2 = 0.022 * u;
      SO.face(f, [[g0[0] - w2, g0[1]], [g0[0] + w2, g0[1]], [g1[0] + w2, g1[1]], [g1[0] - w2, g1[1]]], iron, { lum: 0.5 });
      const lv = lerp(g0, g1, 0.62), wi = w2 * 0.55; f.raw(`<path d="${SO.pd([[g0[0] - wi, g0[1] - 4], [g0[0] + wi, g0[1] - 4], [lv[0] + wi, lv[1]], [lv[0] - wi, lv[1]]])}" fill="${mix(col.body, '#2a1a10', 0.25)}"/><path d="${SO.pd([[lv[0] - wi, lv[1]], [lv[0] + wi, lv[1]], [g1[0] + wi, g1[1] + 4], [g1[0] - wi, g1[1] + 4]])}" fill="#2a2418"/><path d="M${(g0[0] - wi * 0.3).toFixed(1)} ${(g0[1] - 6).toFixed(1)} L${(g1[0] - wi * 0.3).toFixed(1)} ${(g1[1] + 6).toFixed(1)}" stroke="#f4ecd0" stroke-width="${SO.w(1.6)}" opacity="0.6"/>`); }
    // lifting rings in lugs on each side
    for (const sx of [-1, 1]) { const c = L(sx * 0.17, 0.3); SO.tube(f, F, [[c[0], c[1]], [c[0] + sx * 0.03 * u, c[1] + 0.02 * u], [c[0] + sx * 0.035 * u, c[1] + 0.06 * u], [c[0] + sx * 0.012 * u, c[1] + 0.075 * u], [c[0], c[1] + 0.05 * u]], SO.w(4.4), iron); }
    // the cock at the foot: a spout, a square plug with its T handle
    SO.tube(f, F, [L(0.16, 0.05), L(0.215, 0.045), L(0.235, 0.03)], SO.w(9), br);
    SO.tube(f, F, [L(0.2, 0.085), L(0.2, 0.05)], SO.w(5), iron, { straight: true }); SO.tube(f, F, [L(0.185, 0.09), L(0.215, 0.09)], SO.w(5), iron, { straight: true });
    // heat or charge: the brass round the mouth discoloured (fire: straw, blue and violet temper rings; lightning: a
    // burnt black ring and pitting where the bolt leaves it)
    const rAt = yy => { const P0 = [[0.075, 0.425], [0.085, 0.41], [0.07, 0.395], [0.09, 0.37], [0.14, 0.33], [0.165, 0.27]]; for (let i = 0; i < P0.length - 1; i++) { const [ra, ya] = P0[i], [rb2, yb] = P0[i + 1]; if (yy <= ya && yy >= yb) return ra + (rb2 - ra) * (ya - yy) / (ya - yb); } return 0.165; };
    if (course === 'fire') { const cid = SO.clipTo(f, SO.pd(b.out)); let g = ''; for (const [y0, c2, op] of [[0.385, '#3a4a8a', 0.45], [0.36, '#6a3a6a', 0.4], [0.335, '#c8902a', 0.35]]) { const pts = []; for (let i = 0; i <= 20; i++) pts.push(b.front(-1 + i / 10, rAt(y0) * u, -y0 * u)); g += `<path d="${SO.sm(pts, false)}" stroke="${c2}" stroke-width="${SO.w(14)}" fill="none" opacity="${op}"/>`; } f.raw(`<g ${cid}>${g}</g>`); }
    else { const pts = []; for (let i = 0; i <= 20; i++) pts.push(b.front(-1 + i / 10, 0.088 * u, -0.37 * u)); SO.line(f, pts, 7, '#1a1410', { op: 0.6 }); for (let i = 0; i < 7; i++) { const p = b.front(-0.8 + r() * 1.6, 0.1 * u, -(0.34 + r() * 0.04) * u); f.raw(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${SO.w(2.2)}" fill="#120c08"/>`); } }
    // wear: thumb-bright brass on the shoulder, a dent in the belly, verdigris in the seams low down
    SO.line(f, [L(-0.13, 0.31), L(-0.155, 0.25), L(-0.163, 0.18)], 3.4, '#fff2c8', { op: 0.55 });
    f.raw(`<ellipse cx="${L(0.06, 0.18)[0]}" cy="${L(0.06, 0.18)[1]}" rx="${SO.w(13)}" ry="${SO.w(7)}" fill="#3a2a10" opacity="0.35"/><path d="M${L(0.035, 0.185)[0]} ${L(0.035, 0.185)[1]} q${SO.w(10)} ${SO.w(-6)} ${SO.w(22)} ${SO.w(-1)}" stroke="#fff0c0" stroke-width="${SO.w(2)}" fill="none" opacity="0.6"/>`);
    for (const x of [-0.1, 0.04, 0.12]) { const p = b.front(x / 0.17, 0.165 * u, -0.1 * u); f.raw(`<ellipse cx="${p[0].toFixed(1)}" cy="${(p[1] + SO.w(4)).toFixed(1)}" rx="${SO.w(6)}" ry="${SO.w(3)}" fill="#5e8a6e" opacity="0.55"/>`); }
  });
  // the stopper set down on the top beside it, a turned brass plug
  C.prop(X - 0.36, Y, Z - 0.05, (f, m, u) => {
    const br = SO.MAT.brass(), L = (x, y) => [x * u, -y * u];
    SO.lathe(f, p => p, [[0.06, 0.075], [0.086, 0.068], [0.088, 0.045], [0.068, 0.038], [0.07, 0.0]].map(([rr, y]) => L(rr, y)), { mat: br, t: 0.24, top: 'flat' });   // sized to the mouth it came out of
  });
  // the course's own light on the vessel: from above, on the shoulder, the neck and the lip
  C.prop(X, Y, Z, (f, m, u) => { const L = (x, y) => [x * u, -y * u], lc = course === 'fire' ? '#ffb050' : '#f4f0d0';
    for (const [rr, y, w2, op] of [[0.084, 0.41, 5, 0.9], [0.13, 0.335, 7, 0.55], [0.158, 0.29, 6, 0.35]]) { const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.05 + 0.9 * i / 16); pts.push(L(rr * Math.cos(a), y - rr * 0.2 * Math.sin(a))); } SO.line(f, pts, w2, lc, { op }); } });
  // the course out of the mouth
  C.layer('fx');
  const mouth = P(X, Y + 0.43, Z), k = K(Z);
  if (course === 'fire') {
    // soot blackening the wall above, the column of flame roaring up out of the mouth, its glow on wall and top
    C.raw(C.soot((s2, t2) => [X - 0.6 + s2, Y + 0.5 + t2, ZB - 0.01], 0, 1.2, 0, 2.0, { op: 0.4 }));
    C.pool(X, Y + 0.6, ZB - 0.05, 0.9, 0.8, '#ff9a40', 0.35); C.pool(X, Y + 0.02, Z, 0.5, 0.12, '#ff9a40', 0.3);
    raw(flameColumn(r, [mouth[0], mouth[1] + 2], k * 0.13, k * 0.42, col, { n: 6 }));
    C.pool(X, Y + 0.5, ZB - 0.05, 1.3, 1.0, '#ff9a40', 0.28);
    // the mouth's front lip in front of the flame's foot: the fire comes up out of the opening
    { let lip = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; lip.push(P(X + Math.cos(a) * 0.08, Y + 0.415, Z - Math.sin(a) * 0.08)); } raw(`<path d="${E.smooth(lip, false, 1)}" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${E.smooth(lip, false, 1)}" stroke="#e8c070" stroke-width="5" fill="none" stroke-linecap="round"/>`); }
  } else {
    // the bolt climbing out of the mouth to the top of the frame, branching; its scar burnt into the boards round the foot
    const top = [mouth[0] + 40, -20], pts = EF.jag(r, mouth, top, 9, 40);
    // its burn on the boards round the foot: a blackened scorch, then short forked tracks burnt into the grain
    { const sp = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, rr = 0.27 * (0.75 + r() * 0.35); sp.push(P(X + Math.cos(a) * rr, Y + 0.001, Z + Math.sin(a) * rr * 0.7)); }
      let sc2 = '';
      for (let i = 0; i < 7; i++) { let a = i / 7 * Math.PI * 2 + r() * 0.4, q = [X + Math.cos(a) * 0.18, Z + Math.sin(a) * 0.13]; const pts2 = [P(q[0], Y + 0.001, q[1])];
        for (let j = 0; j < 3; j++) { a += (r() - 0.5) * 0.6; q = [q[0] + Math.cos(a) * 0.05, q[1] + Math.sin(a) * 0.035]; pts2.push(P(q[0], Y + 0.001, q[1])); }
        sc2 += 'M' + pts2.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + ' '; }
      C.layer('back'); raw(`<path d="${E.smooth(sp, true, 0.7)}" fill="#120c08" opacity="0.5"/><path d="${sc2}" stroke="#0e0a06" stroke-width="4" fill="none" stroke-linejoin="miter"/>`); C.layer('fx'); }
    C.pool(X, Y + 0.45, Z, 0.25, 0.18, '#faf4d8', 0.5);
    raw(EF.bolt(r, pts, 30, col) + EF.bolt(r, EF.jag(r, pts[3], [pts[3][0] - 170, pts[3][1] - 80], 5, 26), 16, col) + EF.bolt(r, EF.jag(r, pts[5], [pts[5][0] + 160, pts[5][1] - 40], 5, 24), 14, col));
    // small arcs jumping from the rim down to the lifting rings, the charge running over the brass
    for (const sx of [-1, 1]) { const a2 = P(X + sx * 0.07, Y + 0.42, Z), b2 = P(X + sx * 0.2, Y + 0.27, Z); raw(EF.bolt(r, EF.jag(r, a2, b2, 4, 14), 7, col)); }
    C.pool(X, Y + 0.6, ZB - 0.05, 0.8, 0.9, '#f4ecc0', 0.28);
  }
  C.edges('#080605', { l: 110, r: 110, t: 30 });
  return C.svg();
}

// ============================================================================================ HELPERS FOR FLAT THINGS
// a polygon part in a figure prop, shaded with the figure engine (the abbey props' own cel band and hatch)
const part = (f, pts, fill, o = {}) => f.part(pts, Object.assign({ fill, shade: 0.42, hi: 0.12, inkW: 1.4, inkHeavy: 2.8 }, o));
const ellP = (c, rx, ry, a = 0, n = 24) => E.ell(c, rx, ry, a, n);
// a flat ribbon lying on a horizontal plane (a bandage end, a strap): a centreline in metres [x, z] on the top at Y,
// width w; returns its outline in card px. Waves lift it a little off the plane.
function ribbon(P, Y, line2, w, lift = 0.004) {
  const L = [], R2 = [];
  for (let i = 0; i < line2.length; i++) { const a = line2[Math.max(0, i - 1)], b = line2[Math.min(line2.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], [x, z] = line2[i], yy = Y + lift * (1 + Math.sin(i * 1.3));
    L.push(P(x + n[0] * w / 2, yy, z + n[1] * w / 2)); R2.push(P(x - n[0] * w / 2, yy, z - n[1] * w / 2)); }
  return [...L, ...R2.reverse()];
}

// ============================================================================================ STAINED BANDAGE
// On the infirmary bench: a roll of linen bandage, its end unrolled toward us and stained through in a lattice where it
// lay on the cuts; a wooden basin of reddened water behind with the wash-cloth over its rim; the shears.
function bandage(o = {}) {
  const C = table({ seed: 61, wood: '#5a4530', wallCol: '#544c42', FL: 2000, HZ: 60, EYE: 1.3 });
  const { P, K, raw, R, Y } = C, r = rngOf(61), Z = 2.0;   // the roll at the front, the basin behind
  // the basin behind, to the right: staved, hooped, the water pink, the cloth hanging over the front of the rim
  C.castFloor([[0.25, Y, 2.35], [0.6, Y, 2.35], [0.25, Y + 0.16, 2.35], [0.6, Y + 0.16, 2.35]], Y, { op: 0.3, Z: 2.35 });
  C.prop(0.42, Y, 2.35, (f, m, u) => { const oak = SO.MAT.oak(), iron = SO.MAT.darkIron(), L = (x, y) => [x * u, -y * u];
    const prof = [[0.2, 0.16], [0.19, 0.1], [0.17, 0.02], [0.165, 0]].map(([rr, y]) => L(rr, y));
    const b = SO.lathe(f, q => q, prof, { mat: oak, t: 0.3, top: 'open', lip: 0.014 * u, inside: '#24160e', fill: { d: 0.035 * u, k: 0.96, col: '#8a4a3e', hi: '#d8b0a0' },
      over: ({ front, F: FF, prof: pr }) => { let s2 = ''; for (let k = -5; k <= 5; k++) { const pts = FF(pr.map(([rr, y]) => front(Math.sin(k / 5.5 * Math.PI / 2), rr, y))); s2 += `<path d="${SO.pd(pts, false)}" stroke="${INK}" stroke-width="${SO.w(1.8)}" opacity="0.6" fill="none"/>`; } return s2; } });
    for (const [ya, yb] of [[0.03, 0.045], [0.12, 0.135]]) SO.band(f, q => q, prof, -yb * u, -ya * u, { mat: iron, t: 0.3, dr: 0.004 * u });
    // the wash-cloth over the front of the rim, hanging down the staves, pink-stained where it was wrung
    const rim = Array.from({ length: 9 }, (_, i) => b.front(-0.35 + i * 0.07, 0.205 * u, -0.16 * u)), hang = 0.085 * u;
    const hem = rim.slice().reverse().map((q, i) => [q[0] + Math.sin(i * 1.7) * SO.w(3), q[1] + hang * (0.85 + 0.25 * Math.sin(i * 2.3))]);
    const back = rim.slice().reverse().map(q => [q[0], q[1] - SO.w(9)]);
    part(f, [...back.reverse(), ...rim.slice().reverse().reverse().map(q => q), ...hem], '#d8ccb4', { shade: 0.45, k: 0.6 });
    for (let i = 1; i < 8; i += 2) f.line([rim[i], [rim[i][0] + SO.w(2), rim[i][1] + hang * 0.8]], 1.8, '#8a7e68', { op: 0.6 });
    f.flat(ellP([rim[5][0], rim[5][1] + hang * 0.5], 0.025 * u, 0.02 * u), '#8a3a2e', { op: 0.5 });
  });
  // the roll: lying on its side, its axis running left and right; the end toward the middle of the picture shows its wound layers
  C.layer('mid');
  C.castFloor([[-0.36, Y, Z], [-0.2, Y, Z], [-0.36, Y + 0.12, Z], [-0.2, Y + 0.12, Z]], Y, { op: 0.35, Z });
  C.prop(-0.25, Y, Z, (f, m, u) => { const lin = '#ddd2bc', L = (x, y) => [x * u, -y * u];
    const e0 = L(0.05, 0.06), e1 = L(-0.1, 0.06), rx = 0.03 * u, ry = 0.06 * u;
    // the body: from the near end back to the far end, lit along the top, shaded underneath
    const body = [[e0[0], e0[1] - ry], [e1[0], e1[1] - ry], [e1[0] - rx * 0.4, e1[1]], [e1[0], e1[1] + ry], [e0[0], e0[1] + ry]];
    part(f, body, lin, { tex: 'weave' + f.o.seed, texOp: 0.35, shade: 0.5 });
    for (let k = 1; k < 4; k++) f.line([[e0[0] - k * 0.035 * u, e0[1] - ry * 0.96], [e0[0] - k * 0.035 * u - 3, e0[1] + ry * 0.96]], 1.2, '#9a8e78', { op: 0.6 });
    // the near end: the wound layers as a spiral, the core a dark hole, a brown ring of old blood soaked through the edge
    part(f, ellP(e0, rx, ry, 0, 28), mix(lin, '#fff8e8', 0.25), { shade: 0.3, cast: false });
    let sp = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 2 * 4, rr = 0.25 + 0.75 * k / 60; sp.push([e0[0] + Math.cos(a) * rx * rr, e0[1] + Math.sin(a) * ry * rr]); } f.line(sp, 1.3, '#8a7e68', { op: 0.8 });
    f.flat(ellP(e0, rx * 0.2, ry * 0.2), '#2a2218');
    f.line(ellP(e0, rx * 0.92, ry * 0.92, 0, 30).slice(4, 16), 3.2, '#7a3a2a', { op: 0.55 });
  });
  // the unrolled end, coming off the bottom of the roll toward us across the top, stained in a lattice of crossing cuts
  const line2 = [[-0.25, Z - 0.02], [-0.18, Z - 0.12], [-0.06, Z - 0.2], [0.08, Z - 0.24], [0.2, Z - 0.22], [0.3, Z - 0.26], [0.36, Z - 0.33]];
  const rb = ribbon(P, Y, line2, 0.085);
  raw(`<path d="${E.smooth(rb, true, 0.4)}" fill="#d6cab0" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`);
  // blood soaked through where the strip lay on the cuts: uneven blots along it, darker dried rims, a few long streaks
  // where it lay along a cut; never a pattern
  { const cid = C.id('rb'); let st = '';
    const at = t2 => { const i2 = Math.min(5, Math.floor(t2 * 6)), a = line2[i2], b = line2[i2 + 1], u2 = t2 * 6 - i2; return [a[0] + (b[0] - a[0]) * u2, a[1] + (b[1] - a[1]) * u2]; };
    for (const t2 of [0.12, 0.27, 0.36, 0.52, 0.66, 0.8]) { const a = at(t2 + (r() - 0.5) * 0.05), rr = 0.02 + r() * 0.025, pts2 = [];
      for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2, m2 = 0.6 + r() * 0.6; pts2.push(P(a[0] + Math.cos(ang) * rr * m2 * 1.4, Y + 0.006, a[1] + Math.sin(ang) * rr * m2)); }
      st += `<path d="${E.smooth(pts2, true, 0.8)}" fill="#8a1e14" opacity="0.7" stroke="#4a0e08" stroke-width="2.4"/>`; }
    for (const [t0, t1, dz] of [[0.2, 0.45, 0.012], [0.5, 0.72, -0.015]]) { const a = at(t0), b = at(t1); const p0 = P(a[0], Y + 0.006, a[1] + dz), p1 = P(b[0], Y + 0.006, b[1] - dz); st += `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q${((p0[0] + p1[0]) / 2).toFixed(1)} ${((p0[1] + p1[1]) / 2 + 4).toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" stroke="#6a140c" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.8"/>`; }
    raw(`<clipPath id="${cid}"><path d="${E.smooth(rb, true, 0.4)}"/></clipPath><g clip-path="url(#${cid})">${st}<path d="${E.smooth(rb, true, 0.4)}" fill="${C.hatchA(Z)}" opacity="0.15"/></g>`); }
  // the shears, lying open on the top to the left: two blades crossed at their rivet, a bow at each grip
  { const T = (x, z) => P(x, Y + 0.004, z), pv = [-0.02, Z + 0.1], st = (pts) => `<path d="${C.p2(pts)}" fill="#7a7c80" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
    raw(st([T(pv[0] - 0.01, pv[1] + 0.01), T(pv[0] + 0.2, pv[1] + 0.05), T(pv[0] + 0.21, pv[1] + 0.035), T(pv[0] + 0.01, pv[1] - 0.008)]) + `<path d="M${T(pv[0], pv[1] + 0.006).join(' ')} L${T(pv[0] + 0.19, pv[1] + 0.045).join(' ')}" stroke="#d8dade" stroke-width="2" opacity="0.8"/>`);
    raw(st([T(pv[0] - 0.01, pv[1] - 0.01), T(pv[0] + 0.19, pv[1] - 0.07), T(pv[0] + 0.2, pv[1] - 0.055), T(pv[0] + 0.01, pv[1] + 0.008)]));
    for (const [dx, dz] of [[-0.11, 0.05], [-0.11, -0.05]]) { const c = [pv[0] + dx, pv[1] + dz], ring = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; ring.push(T(c[0] + Math.cos(a) * 0.04, c[1] + Math.sin(a) * 0.025)); }
      raw(`<path d="M${T(pv[0], pv[1]).join(' ')} L${T(c[0] + 0.035, c[1]).join(' ')}" stroke="${INK}" stroke-width="10"/><path d="M${T(pv[0], pv[1]).join(' ')} L${T(c[0] + 0.035, c[1]).join(' ')}" stroke="#6a6c70" stroke-width="5"/><path d="${E.smooth(ring, true, 1)}" fill="none" stroke="${INK}" stroke-width="10"/><path d="${E.smooth(ring, true, 1)}" fill="none" stroke="#6a6c70" stroke-width="5"/>`); }
    const c = T(pv[0], pv[1]); raw(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="6" fill="${INK}"/><circle cx="${(c[0] - 1).toFixed(1)}" cy="${(c[1] - 1).toFixed(1)}" r="3.4" fill="#b8bab8"/>`); }
  C.edges('#080605', { l: 110, r: 110, t: 30 });
  return C.svg();
}

// ============================================================================================ GREAT HELM
// On the flags before a barred oak door: the Bulwark's great helm set down, dented, the eye slits dark; blood has run
// from under its rim and along the joints of the flags.
function greathelm(o = {}) {
  const C = card({ seed: 71, EYE: 0.72, HZ: 20, FL: 1150 });
  const { P, K, raw, R } = C, r = rngOf(71), ZD = 2.6, Z = 1.75;
  // the door: vertical oak boards in a stone surround, two iron straps with nail heads, a ring
  C.wall(-2.4, 2.4, -0.05, 2.6, ZD + 0.12, '#4e483e', { scale: 0.24, wscale: 0.22, rough: true });
  C.raw(C.S.boards((s2, t2) => [-0.55 + t2, s2, ZD], 2.1, 1.1, '#4a3624', { bw: 0.18, nails: false, knots: 0.5, vary: 0.3 }));
  for (const sx of [-1, 1]) raw(C.cel([[sx * 0.55, 0, ZD], [sx * 0.55, 2.1, ZD], [sx * 0.55, 2.1, ZD + 0.12], [sx * 0.55, 0, ZD + 0.12]].map(p => P(...p)), { Z: ZD, fill: sx < 0 ? '#6a6252' : '#2e2a24', band: 3 }));
  for (const y of [0.35, 1.55]) { raw(C.cel([[-0.55, y, ZD - 0.01], [0.55, y, ZD - 0.01], [0.55, y + 0.07, ZD - 0.01], [-0.55, y + 0.07, ZD - 0.01]].map(p => P(...p)), { Z: ZD, fill: '#36373c', band: 3 }));
    for (let k = 0; k < 7; k++) { const q = P(-0.48 + k * 0.16, y + 0.035, ZD - 0.015); raw(`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="6" fill="${INK}"/><circle cx="${(q[0] - 1.2).toFixed(1)}" cy="${(q[1] - 1.2).toFixed(1)}" r="3.8" fill="#6a6c70"/>`); } }
  { const q = P(0.32, 1.0, ZD - 0.02); raw(`<circle cx="${q[0].toFixed(1)}" cy="${(q[1] + 30).toFixed(1)}" r="28" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="${q[0].toFixed(1)}" cy="${(q[1] + 30).toFixed(1)}" r="28" fill="none" stroke="#4a4a50" stroke-width="6"/>`); }
  // the floor
  C.flags(-2.4, 2.4, 1.0, ZD, '#4a443a', { size: 0.42, cracks: 2 });
  C.raw(C.occBand((s2, t2) => [-2.4 + s2, 0, ZD - t2], 4.8, 0.15, { op: 0.5, cross: true }));
  // the blood: pooled under the rim, spreading on the flags
  { const c = P(0.05, 0.002, Z), k = K(Z); let pl = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = 0.2 + r() * 0.06 + (Math.sin(a) > 0.5 ? 0.06 : 0); pl.push(P(0.05 + Math.cos(a) * rr, 0.002, Z + Math.sin(a) * rr * 0.8)); }
    raw(`<path d="${E.smooth(pl, true, 0.6)}" fill="#3a0a06" stroke="${INK}" stroke-width="3"/><path d="${E.smooth(pl.slice(9, 14), false, 0.6)}" stroke="#a83a2a" stroke-width="3" fill="none" opacity="0.6"/>`);
    void k; }
  C.castFloor([[-0.1, 0, Z], [0.2, 0, Z], [-0.1, 0.36, Z], [0.2, 0.36, Z]], 0, { op: 0.4, Z });
  // the helm
  C.layer('mid');
  C.prop(0.05, 0, Z, (f, m, u) => { const st = SO.mat('#6e7074', 'metal', { lit: '#c8cac8' }), br = SO.MAT.brass(), L = (x, y) => [x * u, -y * u], F = q => q;
    const prof = [[0.118, 0.37], [0.13, 0.355], [0.135, 0.3], [0.138, 0.18], [0.142, 0.06], [0.145, 0.0]].map(([rr, y]) => L(rr, y));
    const t = 0.16, b = SO.lathe(f, F, prof, { mat: st, t, top: 'flat' });
    // the top plate's riveted join, the brow band
    for (let k = 0; k < 9; k++) SO.rivet(f, b.front(-0.85 + k * 0.21, 0.13 * u, -0.345 * u), SO.w(2.4), st);
    SO.band(f, F, prof, -0.3 * u, -0.27 * u, { mat: st, t, dr: 0.004 * u });
    // the sights: two dark slits either side of the brass cross that stiffens the face
    for (const sx of [-1, 1]) { const a = b.front(sx * 0.1, 0.138 * u, -0.235 * u), c = b.front(sx * 0.7, 0.138 * u, -0.235 * u), h = 0.012 * u;
      f.raw(`<path d="${SO.pd([[a[0], a[1] - h], [c[0], c[1] - h], [c[0], c[1] + h], [a[0], a[1] + h]])}" fill="#070504" stroke="${INK}" stroke-width="${SO.w(2.2)}"/><path d="M${a[0].toFixed(1)} ${(a[1] + h + SO.w(2)).toFixed(1)} L${c[0].toFixed(1)} ${(c[1] + h + SO.w(2)).toFixed(1)}" stroke="#d8dad8" stroke-width="${SO.w(1.8)}" opacity="0.7"/>`); }
    { const top = b.front(0, 0.14 * u, -0.33 * u), bot = b.front(0, 0.144 * u, -0.04 * u), wd = 0.018 * u; SO.face(f, [[top[0] - wd, top[1]], [top[0] + wd, top[1]], [bot[0] + wd, bot[1]], [bot[0] - wd, bot[1]]], br, { lum: 0.75 }); const ar = b.front(-0.65, 0.142 * u, -0.27 * u), ar2 = b.front(0.65, 0.142 * u, -0.27 * u); SO.face(f, [[ar[0], ar[1] - wd * 0.6], [ar2[0], ar2[1] - wd * 0.6], [ar2[0], ar2[1] + wd * 0.6], [ar[0], ar[1] + wd * 0.6]], br, { lum: 0.75 }); for (const q of [top, bot, ar, ar2]) SO.rivet(f, q, SO.w(2.6), br); }
    // the breaths: a cluster of punched holes low on the right
    for (let k = 0; k < 9; k++) { const p = b.front(0.25 + (k % 3) * 0.13, 0.142 * u, -(0.08 + Math.floor(k / 3) * 0.035) * u); f.raw(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${SO.w(2.6)}" fill="#070504"/>`); }
    // a dent in the left cheek (a shadowed hollow, lit on its lower lip) and a long scrape across it
    f.raw(`<ellipse cx="${b.front(-0.55, 0.14 * u, -0.13 * u)[0].toFixed(1)}" cy="${b.front(-0.55, 0.14 * u, -0.13 * u)[1].toFixed(1)}" rx="${SO.w(14)}" ry="${SO.w(9)}" fill="#2a2a2e" opacity="0.5"/>`);
    SO.line(f, [b.front(-0.78, 0.14 * u, -0.16 * u), b.front(-0.3, 0.14 * u, -0.11 * u)], 1.8, '#e8eae8', { op: 0.7 });
    // the rim notched where it met the gorget, rust in the notches, and blood dark on the rim's front
    SO.line(f, Array.from({ length: 11 }, (_, i) => b.front(-0.6 + i * 0.1, 0.145 * u, -0.004 * u)), 4.5, '#4a0c08', { op: 0.85 });
  });
  C.edges('#080605', { l: 110, r: 110, t: 40 });
  return C.svg();
}

// ============================================================================================ THE VOID'S HOLE
// A clean hole the void has taken out of a face that looks at us (Z): irregular but smooth-rimmed, nothing behind it.
// The eye is above it, so the cut's lower face shows inside the rim in the material's own colour (cut), and its rim
// is inked; a faint violet in the dark.
function voidHole(C, cx, cy, Z, rw, rh, cut, seed = 7, thin = false) {
  const r = rngOf(seed), { P, K } = C, ph = [r() * 6, r() * 6, r() * 6], pts = [];
  for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2 + (r() - 0.5) * 0.05, m = 1 + 0.22 * Math.sin(2 * a + ph[0]) + 0.14 * Math.sin(3 * a + ph[1]) + 0.08 * Math.sin(5 * a + ph[2]) + (r() - 0.5) * 0.06; pts.push(P(cx + Math.cos(a) * rw * m, cy + Math.sin(a) * rh * m, Z)); }
  const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z', id = C.id('vh'), k = K(Z), dep = k * 0.03;
  if (C.HOLES && thin) {   // a floating object: the hole goes clean through, the backdrop behind shows in it
    C.HOLES.push(d);
    const lower = pts.filter(p => p[1] > P(cx, cy, Z)[1]).sort((a, b) => a[0] - b[0]);
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#7a5a9a" stroke-width="1.6" opacity="0.55" transform="translate(0,2)"/>` + (lower.length > 2 ? `<path d="M${lower.map(p => p[0].toFixed(1) + ' ' + (p[1] - 2).toFixed(1)).join(' L')}" stroke="${cut}" stroke-width="3" fill="none" opacity="0.9"/>` : '');
  }
  // inside: the cut's lower face in the material's colour (lit from above, fibres or filings along it), then nothing
  let g = `<path d="${d}" fill="${cut}"/>`;
  if (!thin) for (let i = 0; i < 6; i++) g += `<path d="M${(P(cx - rw, cy - rh, Z)[0]).toFixed(1)} ${(P(cx, cy, Z)[1] + (i - 2) * dep * 0.3).toFixed(1)} l${(k * rw * 2).toFixed(1)} 0" stroke="${mix(cut, INK, 0.5)}" stroke-width="2" opacity="0.6"/>`;
  g += `<path d="${d}" transform="translate(${(dep * 0.1).toFixed(1)},${(-dep * (thin ? 0.12 : 0.35)).toFixed(1)})" fill="#050307"/>`;
  // splinters and hairline cracks running out from the rim into the face round it
  let sp = ''; for (let i = 0; i < 7; i++) { const q = pts[Math.floor(r() * pts.length)], a = Math.atan2(q[1] - P(cx, cy, Z)[1], q[0] - P(cx, cy, Z)[0]) + (r() - 0.5) * 0.6, l = k * (0.02 + r() * 0.05); sp += `<path d="M${q[0].toFixed(1)} ${q[1].toFixed(1)} l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}" stroke="${INK}" stroke-width="${(1.5 + r() * 2).toFixed(1)}" stroke-linecap="round"/>`; }
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${g}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${sp}`;
}

// ============================================================================================ AN IRON-BOUND CHEST
// The front of an oak chest standing against the wall, its lid's edge at the top: vertical boards, two iron bands with
// nail heads, iron corner plates. Returns the front plane's map and its numbers.
function chest(C, X0, X1, Y0, Y1, Z, o = {}) {
  const { P, raw } = C, at = (s2, t2) => [X0 + s2, Y0 + t2, Z];
  // its top (the lid seen from above, if the eye is above it) and the right end in shadow
  raw(C.S.boards((s2, t2) => [X0 + s2, Y1, Z + t2], X1 - X0, 0.5, '#5a4028', { bw: 0.5, boards: 1, nails: false }));
  raw(C.cel([[X1, Y0, Z], [X1, Y1, Z], [X1, Y1, Z + 0.5], [X1, Y0, Z + 0.5]].map(p => P(...p)), { Z, fill: '#2e2216', band: 3 }) + C.hatch3((s2, t2) => [X1, Y0 + t2, Z + s2], 0, 0.5, 0, Y1 - Y0, 0.8, { op: 0.5 }));
  raw(C.S.boards((s2, t2) => [X0 + t2, Y0 + s2, Z], Y1 - Y0, X1 - X0, '#5a4028', { bw: 0.16, nails: false, knots: 0.5, vary: 0.25 }));
  // the lid's front edge, overhanging a little
  raw(C.cel([[X0 - 0.02, Y1 - 0.05, Z - 0.03], [X1 + 0.02, Y1 - 0.05, Z - 0.03], [X1 + 0.02, Y1 + 0.02, Z - 0.03], [X0 - 0.02, Y1 + 0.02, Z - 0.03]].map(p => P(...p)), { Z, fill: '#6a4c30', band: 3 }));
  for (const y of o.bands || []) { raw(C.cel([[X0, y, Z - 0.01], [X1, y, Z - 0.01], [X1, y + 0.05, Z - 0.01], [X0, y + 0.05, Z - 0.01]].map(p => P(...p)), { Z, fill: '#3a3a40', band: 3 }));
    for (let x = X0 + 0.05; x < X1; x += 0.12) { const q = P(x, y + 0.025, Z - 0.015); raw(`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5" fill="${INK}"/><circle cx="${(q[0] - 1).toFixed(1)}" cy="${(q[1] - 1).toFixed(1)}" r="3.2" fill="#6a6c70"/>`); } }
  return at;
}

// ============================================================================================ DIAL (void)
// The brass dial plate set in the front of an iron-bound chest: an engraved chapter ring of numerals, a single hand.
// One numeral is gone: the void has taken it clean out of the brass and the oak behind, leaving nothing.
function dial(o = {}) {
  const C = card({ seed: 83, EYE: 1.05, HZ: -250, FL: 1500 });
  const { P, K, raw, R } = C, r = rngOf(83), Z = 2.0;
  C.wall(-2.4, 2.4, -0.1, 3.0, 2.7, '#48423a', { scale: 0.24, wscale: 0.22, rough: true });
  C.flags(-2.4, 2.4, 1.2, 2.7, '#3e3a32', { size: 0.4, cracks: 2 });
  chest(C, -0.55, 0.55, 0, 0.62, Z, { bands: [0.08, 0.52] });
  // the dial plate on the front: a brass disc, the chapter ring, the numerals, the hand
  C.layer('mid');
  const cx = 0, cy = 0.3, R0 = 0.2, k = K(Z), c = P(cx, cy, Z - 0.012);
  C.prop(cx, cy, Z - 0.012, (f, m, u) => { const br = SO.MAT.brass(), d = ellP([0, 0], R0 * u, R0 * u, 0, 48);
    SO.face(f, d, br, { lum: 0.8, smooth: true, ink: 7 });
    f.raw(`<circle cx="0" cy="0" r="${(R0 * 0.82 * u).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><circle cx="0" cy="0" r="${(R0 * 0.6 * u).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.2)}"/>`);
    const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    NUM.forEach((n, i) => { if (i === 4) return; const a = -Math.PI / 2 + i * Math.PI / 6, rr = R0 * 0.71 * u, q = [Math.cos(a) * rr, Math.sin(a) * rr], h = 0.035 * u, w0 = 0.009 * u;
      let x = -((n.length - 1) * w0 * 1.2) / 2; let st = ''; for (const ch of n) { const g = ch === 'I' ? [[[0, -1], [0, 1]]] : ch === 'V' ? [[[-0.6, -1], [0, 1], [0.6, -1]]] : [[[-0.6, -1], [0.6, 1]], [[0.6, -1], [-0.6, 1]]];
        for (const sg of g) { const pts = sg.map(([gx, gy]) => { const lx = x + gx * w0, ly = gy * h / 2; return [q[0] + lx * Math.cos(a + Math.PI / 2) - ly * Math.sin(a + Math.PI / 2), q[1] + lx * Math.sin(a + Math.PI / 2) + ly * Math.cos(a + Math.PI / 2)]; }); st += SO.pd(pts, false) + ' '; } x += w0 * (ch === 'I' ? 1.2 : 1.8); }
      f.raw(`<path d="${st}" stroke="${INK}" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`); });
    // the quarter marks between the rings and a little engraved rose at the centre
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r1 = R0 * 0.82 * u, r2 = R0 * (i % 4 ? 0.86 : 0.9) * u; f.raw(`<path d="M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)} L${(Math.cos(a) * r2).toFixed(1)} ${(Math.sin(a) * r2).toFixed(1)}" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; f.raw(`<path d="M0 0 Q${(Math.cos(a + 0.4) * 0.06 * u).toFixed(1)} ${(Math.sin(a + 0.4) * 0.06 * u).toFixed(1)} ${(Math.cos(a) * 0.09 * u).toFixed(1)} ${(Math.sin(a) * 0.09 * u).toFixed(1)}" stroke="${INK}" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.7"/>`); }
    // the single hand, iron, pointing at the hour that is missing
    const a = -Math.PI / 2 + 4 * Math.PI / 6 - 0.12; SO.tube(f, q => q, [[-Math.cos(a) * 0.04 * u, -Math.sin(a) * 0.04 * u], [Math.cos(a) * 0.12 * u, Math.sin(a) * 0.12 * u]], SO.w(6), SO.MAT.darkIron(), { straight: true });
    f.raw(`<path d="${SO.pd([[Math.cos(a) * 0.12 * u + Math.cos(a + 1.6) * SO.w(7), Math.sin(a) * 0.12 * u + Math.sin(a + 1.6) * SO.w(7)], [Math.cos(a) * 0.15 * u, Math.sin(a) * 0.15 * u], [Math.cos(a) * 0.12 * u + Math.cos(a - 1.6) * SO.w(7), Math.sin(a) * 0.12 * u + Math.sin(a - 1.6) * SO.w(7)]])}" fill="#3e3f44" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    SO.rivet(f, [0, 0], SO.w(6), SO.MAT.brass());
    for (const a2 of [0.8, 2.3, 3.9, 5.5]) SO.rivet(f, [Math.cos(a2) * R0 * 0.94 * u, Math.sin(a2) * R0 * 0.94 * u], SO.w(3.4), br);
    SO.line(f, ellP([0, 0], R0 * 0.95 * u, R0 * 0.95 * u, 0, 40).slice(23, 33), 3, '#fff0c0', { op: 0.6 });
  });
  // the void's bite where IIII was: clean through the brass and the boards, nothing behind it
  { const a = -Math.PI / 2 + 4 * Math.PI / 6; C.layer('fx'); raw(voidHole(C, cx + Math.cos(a) * R0 * 0.71, cy - Math.sin(a) * R0 * 0.71, Z - 0.013, 0.042, 0.038, '#e0c070', 9, true)); }
  C.edges('#060408', { l: 130, r: 130, t: 40 });
  return C.svg();
}

// ============================================================================================ CUTPURSE (void)
// On the table: a leather purse slit open with a knife, the coins spilling out across the boards toward a hand glass
// lying face up; the nearest coins sink into the glass as if into black water and are gone.
function cutpurse(o = {}) {
  const C = table({ seed: 91, FL: 2700, HZ: -60, EYE: 1.3, wallCol: '#4a443c' });
  const { P, K, raw, R, Y } = C, r = rngOf(91), Z = 2.0;
  // the hand glass: an oval of glass in a turned wooden frame with its handle toward us, lying flat; the room shows in it dimly
  const gc = [0.22, Z - 0.04], grx = 0.1, grz = 0.075;
  const rim = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; rim.push(P(gc[0] + Math.cos(a) * grx, Y + 0.012, gc[1] + Math.sin(a) * grz)); }
  const inner = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; inner.push(P(gc[0] + Math.cos(a) * grx * 0.84, Y + 0.013, gc[1] + Math.sin(a) * grz * 0.84)); }
  C.castFloor([[gc[0] - grx, Y, gc[1]], [gc[0] + grx, Y, gc[1]], [gc[0] - grx, Y + 0.015, gc[1]], [gc[0] + grx, Y + 0.015, gc[1]]], Y, { op: 0.4, Z });
  { const h0 = P(gc[0] + grx * 0.6, Y + 0.012, gc[1] - grz * 0.75), h1 = P(gc[0] + grx * 1.5, Y + 0.012, gc[1] - grz * 1.9); raw(`<path d="M${h0.join(' ')} L${h1.join(' ')}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${h0.join(' ')} L${h1.join(' ')}" stroke="#5a3a22" stroke-width="22" stroke-linecap="round"/><path d="M${(h0[0] - 4).toFixed(1)} ${(h0[1] - 5).toFixed(1)} L${(h1[0] - 4).toFixed(1)} ${(h1[1] - 5).toFixed(1)}" stroke="#a07a50" stroke-width="5" stroke-linecap="round"/>`); }
  raw(`<path d="${E.smooth(rim, true, 1)}" fill="#6a4628" stroke="${INK}" stroke-width="6"/><path d="${E.smooth(rim.slice(18, 34), false, 1)}" stroke="#a87e50" stroke-width="4" fill="none"/>`);
  // the glass: dark, the room's light reflected as a pale band across it; violet-black where the coins go in
  const gid = C.id('gl'); raw(`<clipPath id="${gid}"><path d="${E.smooth(inner, true, 1)}"/></clipPath><g clip-path="url(#${gid})"><path d="${E.smooth(inner, true, 1)}" fill="#1a1820"/><path d="M${(inner[30][0] - 40).toFixed(1)} ${(inner[30][1] - 30).toFixed(1)} L${(inner[12][0] + 30).toFixed(1)} ${(inner[12][1] + 20).toFixed(1)}" stroke="#8a8a90" stroke-width="22" opacity="0.4"/>`
    + `<ellipse cx="${P(gc[0] - 0.03, Y, gc[1])[0].toFixed(1)}" cy="${P(gc[0] - 0.03, Y, gc[1])[1].toFixed(1)}" rx="${(K(Z) * 0.07).toFixed(1)}" ry="${(K(Z) * 0.025).toFixed(1)}" fill="#08050c"/>`
    + [0, 1, 2].map(i => { const q = P(gc[0] - 0.03, Y + 0.013, gc[1]); return `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${(K(Z) * (0.08 + i * 0.022)).toFixed(1)}" ry="${(K(Z) * (0.028 + i * 0.008)).toFixed(1)}" fill="none" stroke="#5e4a72" stroke-width="2" opacity="${(0.7 - i * 0.2).toFixed(2)}"/>`; }).join('') + `</g><path d="${E.smooth(inner, true, 1)}" fill="none" stroke="${INK}" stroke-width="3.4"/>`);
  // coins: a trail from the purse's slit to the glass; those over the glass half sunk (only their upper part showing)
  const coin = (x, z, tilt, sunk) => { const c = P(x, Y + 0.004, z), k = K(z), rx = k * 0.022, ry = k * 0.022 * (0.2 + tilt);
    if (sunk) return `<path d="M${(c[0] - rx).toFixed(1)} ${c[1].toFixed(1)} A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(c[0] + rx).toFixed(1)} ${c[1].toFixed(1)} Z" fill="#a8862e" stroke="${INK}" stroke-width="2.4"/>`;
    return `<ellipse cx="${(c[0] + 2).toFixed(1)}" cy="${(c[1] + 3).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#0a0604" opacity="0.5"/><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#b8963e" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${(c[0] - 1).toFixed(1)}" cy="${(c[1] - 1).toFixed(1)}" rx="${(rx * 0.62).toFixed(1)}" ry="${(ry * 0.62).toFixed(1)}" fill="none" stroke="#7a5e1e" stroke-width="1.6"/><path d="M${(c[0] - rx * 0.7).toFixed(1)} ${(c[1] - ry * 0.4).toFixed(1)} A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(c[0] + rx * 0.2).toFixed(1)} ${(c[1] - ry * 0.9).toFixed(1)}" stroke="#f4e0a0" stroke-width="2" fill="none"/>`; };
  let coins = ''; for (const [x, z, t, sk] of [[-0.09, Z + 0.0, 0.25, 0], [-0.05, Z - 0.02, 0.0, 0], [-0.01, Z - 0.05, 0.02, 0], [0.04, Z - 0.03, 0.0, 0], [0.08, Z - 0.06, 0.03, 0], [0.18, Z - 0.04, 0.0, 1], [0.23, Z - 0.02, 0.0, 1]]) coins += coin(x, z, t, sk);
  raw(coins);
  // the purse: soft leather, gathered at the neck with a drawstring, slit along its belly; it slumps where it lies
  C.layer('mid');
  C.castFloor([[-0.3, Y, Z + 0.05], [-0.06, Y, Z + 0.05], [-0.3, Y + 0.1, Z + 0.05], [-0.06, Y + 0.1, Z + 0.05]], Y, { op: 0.35, Z });
  C.prop(-0.18, Y, Z + 0.05, (f, m, u) => { const L = (x, y) => [x * u, -y * u], lea = '#6a4428';
    const body = [L(-0.12, 0.0), L(0.1, 0.0), L(0.13, 0.04), L(0.11, 0.09), L(0.05, 0.12), L(0.02, 0.135), L(-0.03, 0.135), L(-0.07, 0.11), L(-0.13, 0.06)];
    part(f, body, lea, { shade: 0.5, hi: 0.18 });
    // the gathered neck and its drawstring, the ends knotted and hanging
    part(f, [L(-0.04, 0.13), L(0.04, 0.13), L(0.06, 0.17), L(0.02, 0.155), L(0.0, 0.18), L(-0.02, 0.155), L(-0.06, 0.17)], mix(lea, '#e8c898', 0.12), { shade: 0.4 });
    f.line([L(-0.045, 0.135), L(0.0, 0.128), L(0.045, 0.135)], 2.6, '#c8b088'); f.line([L(0.04, 0.133), L(0.07, 0.1), L(0.08, 0.07)], 2.2, '#c8b088'); f.line([L(0.04, 0.133), L(0.06, 0.08)], 2.2, '#c8b088');
    // fold creases, a seam stitched up its side, the slit gaping with the dark inside and a coin at its lip
    for (const [a, b] of [[L(-0.08, 0.1), L(-0.05, 0.03)], [L(0.0, 0.12), L(0.02, 0.05)], [L(0.07, 0.1), L(0.06, 0.04)]]) f.line([a, b], 2, mix(lea, '#0a0604', 0.6), { op: 0.7 });
    f.stitches([L(0.12, 0.03), L(0.11, 0.08), L(0.06, 0.115)], '#c8b088', 1.6);
    f.flat([L(0.06, 0.015), L(0.1, 0.03), L(0.125, 0.06), L(0.113, 0.068), L(0.09, 0.045), L(0.07, 0.03)], '#0e0806');   // the slit, along its lower side toward the coins
    f.line([L(0.06, 0.012), L(0.1, 0.027), L(0.127, 0.058)], 1.6, '#c89868', { op: 0.8 });
  });
  C.edges('#060408', { l: 110, r: 110, t: 30 });
  return C.svg();
}

// ============================================================================================ BEAK MASK
// On the Plaguewright's table: the beaked mask laid on its side, glass eyes in brass rims, the leather beak stitched
// along its ridge and stuffed with herbs that crumble out of its open tip; the straps loose; a mortar of herbs behind.
function beakMask(o = {}) {
  const C = table({ seed: 101, FL: 2050, HZ: 20, EYE: 1.32, wood: '#56402c', wallCol: '#4c463e' });
  const { P, K, raw, R, Y } = C, r = rngOf(101), Z = 2.0;
  // the mortar behind, left: a stone bowl with its pestle leaning in it
  C.prop(-0.42, Y, 2.4, (f, m, u) => { const st = SO.mat('#7a766c', 'matte', { lit: '#b0aa9c' }), L = (x, y) => [x * u, -y * u];
    SO.lathe(f, q => q, [[0.09, 0.1], [0.085, 0.07], [0.07, 0.02], [0.075, 0.0]].map(([rr, y]) => L(rr, y)), { mat: st, t: 0.3, top: 'open', lip: 0.012 * u, inside: '#2a261e', fill: { d: 0.03 * u, k: 0.9, col: '#5a6236', hi: '#8a9060' } });
    // the pestle standing in the bowl: drawn only above the bowl's near rim (its foot is down in the herbs)
    { const rimY = -0.1 * u + 0.09 * u * 0.3, cid = SO.clipTo(f, SO.pd([[-0.3 * u, -0.4 * u], [0.3 * u, -0.4 * u], [0.3 * u, rimY - SO.w(2)], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [0.078 * u * Math.cos(a), -0.1 * u + 0.078 * u * 0.3 * Math.sin(a)]; }), [-0.3 * u, rimY - SO.w(2)]]));
      f.raw(`<g ${cid}>`); SO.tube(f, q => q, [L(0.01, 0.06), L(0.08, 0.21)], SO.w(14), SO.mat('#8a8476', 'matte'), { straight: true }); f.raw('</g>'); }
  });
  // herbs strewn from the beak's tip across the top: crumbled lavender heads, cloves, dry leaves
  const tip = [0.36, Z - 0.06];
  let hb = ''; for (let i = 0; i < 46; i++) { const x = tip[0] - 0.02 + Math.pow(r(), 1.4) * 0.22, z = tip[1] - 0.08 + r() * 0.12, q = P(x, Y + 0.002, z), k = K(z), sz = k * (0.005 + r() * 0.007), kind = i % 5, ang = r() * Math.PI;
    if (kind === 0) hb += `<path d="M${q[0].toFixed(1)} ${q[1].toFixed(1)} l${(Math.cos(ang) * sz * 3).toFixed(1)} ${(Math.sin(ang) * sz * 0.8).toFixed(1)}" stroke="#5a4a2a" stroke-width="2" stroke-linecap="round"/>`;   // a stalk
    else if (kind === 1) { const pts = [0, 1, 2, 3, 4].map(j => [q[0] + Math.cos(ang + j * 1.25) * sz * (0.8 + r() * 0.8) * 1.6, q[1] + Math.sin(ang + j * 1.25) * sz * (0.8 + r()) * 0.5]); hb += `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L')} Z" fill="${['#5a6236', '#6a6a3a', '#4e5a30'][i % 3]}" stroke="${INK}" stroke-width="1.4"/>`; }   // a torn leaf bit
    else if (kind === 2) for (let j = 0; j < 4; j++) hb += `<circle cx="${(q[0] + j * sz * 0.9).toFixed(1)}" cy="${(q[1] - j * sz * 0.15).toFixed(1)}" r="${(sz * 0.45).toFixed(1)}" fill="#6a5a7a" stroke="${INK}" stroke-width="1"/>`;   // a lavender head
    else hb += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(sz * 0.35).toFixed(1)}" fill="#7a6a4a" opacity="0.8"/>`; }   // dust
  raw(hb);
  C.castFloor([[-0.2, Y, Z], [0.34, Y, Z - 0.05], [-0.2, Y + 0.18, Z], [0.0, Y + 0.18, Z]], Y, { op: 0.35, Z });
  // the mask: the hood (a rounded leather cap) on the left, the long curved beak off to the right
  C.layer('mid');
  C.prop(-0.08, Y, Z, (f, m, u) => { const L = (x, y) => [x * u, -y * u], lea = '#5e3e26', br = SO.MAT.brass();
    // the hood, a dome of panels stitched together, seen from its side
    const hood = [L(-0.13, 0.0), L(0.06, 0.0), L(0.12, 0.05), L(0.13, 0.12), L(0.1, 0.18), L(0.03, 0.21), L(-0.06, 0.2), L(-0.12, 0.15), L(-0.15, 0.07)];
    part(f, hood, lea, { shade: 0.5, hi: 0.15 });
    for (const pts of [[L(-0.1, 0.17), L(-0.02, 0.12), L(0.05, 0.02)], [L(0.0, 0.205), L(0.06, 0.12), L(0.09, 0.03)]]) { f.line(pts, 2, mix(lea, '#0a0604', 0.6)); f.stitches(pts.map(q => add(q, [4, 0])), '#b89a70', 1.3); }
    // the beak: a long tapering cone curving down to an open tip, its seam along the top, lit along its upper side
    const top = [L(0.09, 0.16), L(0.2, 0.15), L(0.31, 0.11), L(0.41, 0.06), L(0.46, 0.03)], bot = [L(0.46, 0.015), L(0.38, 0.02), L(0.26, 0.03), L(0.14, 0.04), L(0.1, 0.05)];
    part(f, [...top, ...bot], mix(lea, '#7a5a3a', 0.25), { shade: 0.45, hi: 0.2 });
    f.line(top.map(q => add(q, [0, 3])), 2, '#d8b888', { op: 0.6 }); f.stitches(top.map(q => add(q, [0, 7])), '#b89a70', 1.4);
    for (let k = 1; k < 5; k++) { const a = lerp(top[k], bot[4 - k], 0.0), b = bot[4 - k]; f.line([a, lerp(a, b, 0.5), b], 1.4, mix(lea, '#0a0604', 0.5), { op: 0.5 }); }
    f.flat([L(0.455, 0.03), L(0.47, 0.022), L(0.455, 0.012)], '#0e0806');   // the open tip
    // the glass eye: a disc of greenish glass in a brass rim, a highlight across it
    { const c = L(0.06, 0.13), rr = 0.034 * u; f.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="${(rr + SO.w(5)).toFixed(1)}" fill="${INK}"/>`); SO.lathe(f, q => q.map(z => [z[0] + c[0], z[1] + c[1]]), [[rr * 1.15, -SO.w(4)], [rr * 1.2, 0]], { mat: br, t: 0.9, top: 'flat', noInk: true });
      f.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="${(rr * 0.8).toFixed(1)}" fill="#2a3a30" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="M${(c[0] - rr * 0.5).toFixed(1)} ${(c[1] - rr * 0.15).toFixed(1)} L${(c[0] + rr * 0.1).toFixed(1)} ${(c[1] - rr * 0.6).toFixed(1)}" stroke="#d8e8d0" stroke-width="${SO.w(3)}" stroke-linecap="round" opacity="0.8"/>`); }
    // the straps, buckled, lying loose off the back of the hood
    SO.tube(f, q => q, [L(-0.13, 0.03), L(-0.17, 0.006), L(-0.24, 0.004), L(-0.31, 0.006)], SO.w(9), SO.mat('#4a3020', 'matte'));   // the strap, fallen flat on the table
    { const c = L(-0.25, 0.006); f.raw(`<rect x="${(c[0] - SO.w(9)).toFixed(1)}" y="${(c[1] - SO.w(8)).toFixed(1)}" width="${SO.w(18)}" height="${SO.w(16)}" rx="${SO.w(3)}" fill="none" stroke="${INK}" stroke-width="${SO.w(7)}"/><rect x="${(c[0] - SO.w(9)).toFixed(1)}" y="${(c[1] - SO.w(8)).toFixed(1)}" width="${SO.w(18)}" height="${SO.w(16)}" rx="${SO.w(3)}" fill="none" stroke="#c8a050" stroke-width="${SO.w(3)}"/><path d="M${c[0].toFixed(1)} ${(c[1] - SO.w(7)).toFixed(1)} L${(c[0] + SO.w(3)).toFixed(1)} ${(c[1] + SO.w(7)).toFixed(1)}" stroke="#c8a050" stroke-width="${SO.w(2.4)}"/>`); }
  });
  C.edges('#080605', { l: 110, r: 110, t: 30 });
  return C.svg();
}

// ============================================================================================ CHALK THE NAMES
// A stone step worn hollow in the middle, names chalked along its riser and crossed through; the chalk stub laid on the
// tread with its dust, a candle end burning at the side, the light from it warm on the stone.
function chalkStep(o = {}) {
  const C = card({ seed: 111, EYE: 0.75, HZ: -285, FL: 2200 });
  const { P, K, raw, R } = C, r = rngOf(111), Z = 1.9, RH = 0.24, TD = 0.4;
  // the next riser and tread behind and up, then the wall
  C.wall(-2.4, 2.4, 0.0, 2.6, Z + 2 * TD + 0.3, '#4a443a', { scale: 0.26, wscale: 0.22, rough: true });
  for (let k = 2; k >= 0; k--) { const z = Z + k * TD, y0 = k * RH, y1 = y0 + RH;
    raw(C.S.ashlar((s2, t2) => [-2.4 + s2, y0 + t2, z], 4.8, RH, '#5a5246', { courses: [RH], scale: 1, wscale: 0.6, joint: 0.012, lost: 0.04 }));
    raw(C.S.ashlar((s2, t2) => [-2.4 + s2, y1, z + TD - t2], 4.8, TD, '#6a6254', { courses: [TD], scale: 1, wscale: 0.6, joint: 0.012, lost: 0.04 }));
    raw(`<path d="${C.pp([[-2.4, y1, z], [2.4, y1, z]])}" stroke="#a89a80" stroke-width="3" opacity="0.6"/>`); }
  // the tread worn hollow in the middle of the lowest step: a shallow dish, its back edge lit
  { const pts = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2; pts.push(P(-0.05 + Math.cos(a) * 0.5, RH + 0.001, Z + 0.17 + Math.sin(a) * 0.12)); } raw(`<path d="${E.smooth(pts, true, 1)}" fill="#3e382e" opacity="0.45"/><path d="${E.smooth(pts.slice(10, 20), false, 1)}" stroke="#2a241c" stroke-width="3" fill="none" opacity="0.6"/>`); }
  // the names chalked on the riser: short words of chalk strokes, three struck through, a tally beneath
  C.layer('mid');
  const GL = { A: [[[0, 1], [0.5, 0], [1, 1]], [[0.22, 0.6], [0.78, 0.6]]], B: [[[0, 1], [0, 0], [0.7, 0.05], [0.75, 0.25], [0, 0.48], [0.8, 0.6], [0.8, 0.9], [0, 1]]], D: [[[0, 0], [0, 1], [0.6, 0.95], [0.9, 0.5], [0.6, 0.05], [0, 0]]], E: [[[0.9, 0], [0, 0], [0, 1], [0.9, 1]], [[0, 0.5], [0.7, 0.5]]],
    G: [[[0.9, 0.15], [0.5, 0], [0.05, 0.3], [0.1, 0.85], [0.6, 1], [0.95, 0.75], [0.95, 0.55], [0.55, 0.55]]], H: [[[0, 0], [0, 1]], [[0.9, 0], [0.9, 1]], [[0, 0.5], [0.9, 0.5]]], I: [[[0.4, 0], [0.4, 1]]], L: [[[0, 0], [0, 1], [0.8, 1]]], M: [[[0, 1], [0.05, 0], [0.5, 0.6], [0.95, 0], [1, 1]]], N: [[[0, 1], [0, 0], [0.9, 1], [0.9, 0]]],
    O: [[[0.5, 0], [0.95, 0.4], [0.6, 1], [0.05, 0.65], [0.5, 0]]], R: [[[0, 1], [0, 0], [0.75, 0.08], [0.7, 0.42], [0, 0.5], [0.85, 1]]], S: [[[0.9, 0.1], [0.4, 0], [0.05, 0.25], [0.85, 0.65], [0.6, 1], [0, 0.9]]], T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]], U: [[[0, 0], [0.05, 0.8], [0.45, 1], [0.85, 0.8], [0.9, 0]]], W: [[[0, 0], [0.2, 1], [0.5, 0.4], [0.8, 1], [1, 0]]] };
  const chalk = (x0, y0, name, strike, h = 0.05) => { let st = ''; let x = x0; for (const ch of name) { const g = GL[ch] || []; const wl = h * 0.68;
      for (const sg of g) st += 'M' + sg.map(([gx, gy]) => P(x + gx * wl + (r() - 0.5) * 0.002, y0 + h - gy * h + (r() - 0.5) * 0.002, Z - 0.002).map(v => v.toFixed(1)).join(' ')).join(' L') + ' ';
      x += wl * (ch === 'I' ? 0.75 : 1.25); }
    let out = `<path d="${st}" stroke="#e8e4d8" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
    if (strike) { const a = P(x0 - 0.01, y0 + h * 0.45, Z - 0.002), b = P(x + 0.0, y0 + h * 0.6, Z - 0.002); out += `<path d="M${a.join(' ')} L${b.join(' ')}" stroke="#e8e4d8" stroke-width="5" opacity="0.85" stroke-linecap="round"/>`; }
    return out; };
  raw(chalk(-0.4, 0.15, 'ODO', true) + chalk(-0.17, 0.15, 'WALTER', true) + chalk(0.2, 0.15, 'AGNES', false) + chalk(-0.42, 0.05, 'HUGH', true) + chalk(-0.12, 0.05, 'ISOLDE', false) + chalk(0.24, 0.05, 'EDMU', false));
  // the newest name, half written, chalk dust fallen below it on the tread of the step beneath (the floor)
  // the chalk stub on the tread, its dust
  C.prop(0.06, RH, Z + 0.08, (f, m, u) => { const L = (x, y) => [x * u, -y * u]; part(f, [L(-0.035, 0.0), L(0.03, 0.004), L(0.034, 0.018), L(-0.03, 0.016)], '#ece8dc', { shade: 0.35, inkW: 1.2 }); f.flat(ellP(L(-0.04, 0.002), 0.03 * u, 0.006 * u), '#d8d4c8', { op: 0.5 }); });
  // a candle end burning at the right on the tread, its wax run onto the stone, its light on the riser above
  const cx2 = 0.34, cz = Z + 0.12;
  C.pool(cx2, RH + 0.15, Z + TD, 0.6, 0.4, '#ffb060', 0.3); C.layer('fx'); C.pool(cx2 - 0.05, 0.13, Z - 0.01, 0.45, 0.22, '#ffb060', 0.3); C.layer('mid');
  C.prop(cx2, RH, cz, (f, m, u) => { const L = (x, y) => [x * u, -y * u], wax = SO.MAT.tallow();
    SO.lathe(f, q => q, [[0.03, 0.11], [0.032, 0.08], [0.034, 0.0]].map(([rr, y]) => L(rr, y)), { mat: wax, t: 0.3, top: 'open', lip: 0.006 * u, inside: '#8a7a58', fill: { d: 0.005 * u, k: 0.9, col: '#f4e6c0' } });
    f.flat([L(-0.07, 0.0), L(0.07, 0.0), L(0.05, 0.008), L(-0.05, 0.009)], '#d6c49a'); f.line([L(0.0, 0.11), L(0.003, 0.128)], 2.4, INK);
  });
  C.layer('fx'); { const b2 = P(cx2 + 0.003, RH + 0.125, cz); raw(flameColumn(r, b2, K(cz) * 0.025, K(cz) * 0.08, EF.COL.fire, { n: 2, drift: 0.05, embers: 0 })); }
  C.edges('#080605', { l: 120, r: 120, t: 40 });
  return C.svg();
}

// ============================================================================================ SILENCE (void)
// The hasp of an iron-bound chest shut with a heavy padlock; round the lock the void has eaten the oak away, a clean
// torn hollow with nothing behind it, spreading out from under the lock's plate.
function silence(o = {}) {
  const C = card({ seed: 121, EYE: 0.95, HZ: -230, FL: 1650 });
  const { P, K, raw, R } = C, r = rngOf(121), Z = 1.9;
  C.wall(-2.4, 2.4, -0.1, 3.0, 2.6, '#48423a', { scale: 0.24, wscale: 0.22, rough: true });
  C.flags(-2.4, 2.4, 1.2, 2.6, '#3e3a32', { size: 0.4, cracks: 2 });
  chest(C, -0.6, 0.6, 0, 0.6, Z, { bands: [0.1] });
  // the void: a hollow eaten in the front boards beside the hasp, spreading out from under the lock's plate
  raw(voidHole(C, 0.2, 0.34, Z - 0.006, 0.12, 0.09, '#8a6a46', 12));
  // the hasp: an iron strap hinged on the lid's edge, hanging down over the staple, the padlock through the staple
  C.layer('mid');
  C.prop(0, 0.56, Z - 0.03, (f, m, u) => { const iron = SO.MAT.darkIron(), L = (x, y) => [x * u, -y * u];
    SO.face(f, [L(-0.035, 0.04), L(0.035, 0.04), L(0.03, -0.2), L(0.0, -0.23), L(-0.03, -0.2)], iron, { lum: 0.7 });
    f.raw(`<path d="${SO.pd([L(-0.012, -0.145), L(0.012, -0.145), L(0.012, -0.19), L(-0.012, -0.19)])}" fill="#070504"/>`);   // the slot the staple comes through
    SO.tube(f, q => q, [L(-0.009, -0.19), L(-0.009, -0.15), L(0.009, -0.15), L(0.009, -0.19)], SO.w(5), iron, { straight: true });   // the staple's back
    for (const y of [0.0, -0.06]) SO.rivet(f, L(0, y), SO.w(4), iron);
    SO.tube(f, q => q, [L(-0.045, 0.045), L(0.045, 0.045)], SO.w(10), iron, { straight: true });
  });
  C.prop(0, 0.31, Z - 0.05, (f, m, u) => { const iron = SO.MAT.iron(), L = (x, y) => [x * u, -y * u];
    SO.tube(f, q => q, [L(0.035, -0.02), L(0.036, 0.06), L(0.025, 0.085), L(0, 0.095), L(-0.025, 0.085), L(-0.036, 0.06), L(-0.035, -0.02)], SO.w(11), iron);
    const body = [L(-0.065, -0.01), L(0.065, -0.01), L(0.07, -0.08), L(0.05, -0.12), L(-0.05, -0.12), L(-0.07, -0.08)];
    SO.slab(f, body, [SO.w(7), SO.w(-6)], iron, { frontLum: 0.72 });
    f.raw(`<path d="${SO.pd([L(-0.008, -0.04), L(0.008, -0.04), L(0.01, -0.055), L(0.005, -0.06), L(0.008, -0.095), L(-0.008, -0.095), L(-0.005, -0.06), L(-0.01, -0.055)])}" fill="#070504"/>`);
    for (const [x, y] of [[-0.05, -0.025], [0.05, -0.025], [-0.035, -0.105], [0.035, -0.105]]) SO.rivet(f, L(x, y), SO.w(3), iron);
    f.raw(`<ellipse cx="${L(0.04, -0.09)[0]}" cy="${L(0.04, -0.09)[1]}" rx="${SO.w(9)}" ry="${SO.w(6)}" fill="#6a3416" opacity="0.5"/>`);
  });
  // the staple's front bar, in front of the shackle that passes through it
  C.prop(0, 0.56, Z - 0.06, (f, m, u) => { const L = (x, y) => [x * u, -y * u]; SO.tube(f, q => q, [L(-0.011, -0.15), L(0.011, -0.15)], SO.w(5), SO.MAT.darkIron(), { straight: true }); });
  C.edges('#060408', { l: 130, r: 130, t: 40 });
  return C.svg();
}

// ============================================================================================ BEWILDER (void)
// Two long shards of a broken mirror stood crossed in a split in the bench's top, each showing the other and the room
// behind askew; a third piece lies by them. The hex scratched on the bench before them.
function shards(o = {}) {
  const C = table({ seed: 131, FL: 2200, HZ: -40, EYE: 1.3, wallCol: '#4a443c' });
  const { P, K, raw, R, Y } = C, r = rngOf(131), Z = 2.0;
  // a mirror's glass seen face on shows what is in front of it: here only dim room tones, darker below, and a soft
  // band where the light from the right glances off it; nothing in it tilts with the glass
  const shard = (pts3, lit) => { const q = pts3.map(p => P(...p)), cid = C.id('sh'), b = E.bbox(q);
    let g = `<rect x="${b[0].toFixed(1)}" y="${b[1].toFixed(1)}" width="${(b[2] - b[0]).toFixed(1)}" height="${(b[3] - b[1]).toFixed(1)}" fill="url(#${cid}g)"/>`;
    g += `<path d="M${(b[0] + (b[2] - b[0]) * 0.55).toFixed(1)} ${b[1].toFixed(1)} L${(b[0] + (b[2] - b[0]) * 0.8).toFixed(1)} ${b[1].toFixed(1)} L${(b[0] + (b[2] - b[0]) * 0.45).toFixed(1)} ${b[3].toFixed(1)} L${(b[0] + (b[2] - b[0]) * 0.25).toFixed(1)} ${b[3].toFixed(1)} Z" fill="#eef0f4" opacity="0.35"/>`;
    return `<defs><linearGradient id="${cid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4a6ae"/><stop offset="0.6" stop-color="#6a6c74"/><stop offset="1" stop-color="#3a3a42"/></linearGradient><clipPath id="${cid}"><path d="${C.p2(q)}"/></clipPath></defs>`
      + `<path d="${C.p2(q)}" fill="#3a383e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g clip-path="url(#${cid})">${g}<path d="${C.p2(q)}" fill="none" stroke="#d8dce2" stroke-width="7" opacity="0.5"/></g><path d="${C.p2(q)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`
      + `<path d="M${q[lit[0]].join(' ')} L${q[lit[1]].join(' ')}" stroke="#f0d8a0" stroke-width="3" opacity="0.85"/>`; };
  // the splits in the top each stands in
  for (const [x0, x1, z] of [[-0.24, 0.0, Z], [-0.04, 0.22, Z + 0.07]]) raw(`<path d="M${P(x0, Y + 0.001, z).join(' ')} L${P(x1, Y + 0.001, z + 0.004).join(' ')}" stroke="#0a0604" stroke-width="5" stroke-linecap="round"/>`);
  // a candle at the right of the bench, behind the pieces: it lights their right-hand edges
  const CX = 0.42, CZ = Z + 0.15;
  C.prop(CX, Y, CZ, (f, m, u) => { const L = (x, y) => [x * u, -y * u]; SO.lathe(f, q => q, [[0.022, 0.16], [0.024, 0.1], [0.025, 0.0]].map(([rr, y]) => L(rr, y)), { mat: SO.MAT.tallow(), t: 0.25, top: 'open', lip: 0.005 * u, inside: '#8a7a58', fill: { d: 0.004 * u, k: 0.9, col: '#f4e6c0' } }); f.line([L(0, 0.16), L(0.002, 0.175)], 2.4, INK); });
  C.pool(CX, Y + 0.3, 3.0, 0.7, 0.6, '#ffb060', 0.22);
  // the hex scratched into the top before them: a ring of short cuts and a line across it
  { let sc = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, p0 = P(Math.cos(a) * 0.15, Y + 0.001, Z - 0.14 + Math.sin(a) * 0.055), p1 = P(Math.cos(a) * 0.19, Y + 0.001, Z - 0.14 + Math.sin(a) * 0.07); sc += `M${p0.join(' ')} L${p1.join(' ')} `; }
    raw(`<path d="${sc}" stroke="#2a1a10" stroke-width="4" stroke-linecap="round"/><path d="${sc}" stroke="#a07a50" stroke-width="1.6" stroke-linecap="round" transform="translate(-1,-1)"/>`); }
  C.castFloor([[-0.2, Y, Z], [0.16, Y, Z + 0.07], [-0.15, Y + 0.32, Z], [0.1, Y + 0.32, Z + 0.07]], Y, { op: 0.3, Z });
  C.layer('mid');
  // the far one first (it stands 7 cm further back, in its own split), then the near one across it; the near one's
  // shadow falls on the far one's face
  raw(shard([[0.0, Y, Z + 0.07], [0.18, Y, Z + 0.07], [0.07, Y + 0.15, Z + 0.06], [-0.1, Y + 0.33, Z + 0.05], [-0.15, Y + 0.29, Z + 0.05], [-0.04, Y + 0.12, Z + 0.06]], [1, 2]));
  raw(`<path d="${C.p2([P(-0.04, Y + 0.05, Z + 0.065), P(0.1, Y + 0.22, Z + 0.06), P(0.14, Y + 0.18, Z + 0.06), P(0.02, Y + 0.03, Z + 0.065)])}" fill="#0a0806" opacity="0.4"/>`);
  raw(shard([[-0.23, Y, Z], [-0.05, Y, Z], [0.0, Y + 0.12, Z - 0.005], [0.12, Y + 0.31, Z - 0.01], [0.05, Y + 0.34, Z - 0.01], [-0.1, Y + 0.18, Z - 0.005]], [2, 3]));
  C.layer('fx'); { const b2 = P(CX + 0.002, Y + 0.17, CZ); raw(flameColumn(r, b2, K(CZ) * 0.02, K(CZ) * 0.065, EF.COL.fire, { n: 2, drift: 0.04, embers: 0 })); } C.layer('mid');
  // a third piece lying flat by them
  raw(`<path d="${C.p2([P(0.26, Y + 0.003, Z - 0.15), P(0.4, Y + 0.003, Z - 0.1), P(0.31, Y + 0.003, Z - 0.05)])}" fill="#4a4a50" stroke="${INK}" stroke-width="4"/><path d="M${P(0.32, Y + 0.004, Z - 0.13).join(' ')} L${P(0.42, Y + 0.004, Z - 0.1).join(' ')}" stroke="#c8ccd0" stroke-width="2.4" opacity="0.6"/>`);
  C.edges('#060408', { l: 110, r: 110, t: 30 });
  return C.svg();
}

module.exports = {
  flameColumn, voidHole,
  du_final_judgment: () => bell({ seed: 31 }),
  'el_brass_reservoir~fire': () => reservoir('fire'),
  'el_brass_reservoir~lightning': () => reservoir('lightning'),
  bw_scourged_back: () => bandage(),
  bw_scar_tissue: () => greathelm(),
  or_clock_face: () => dial(),
  thiefs_glass: () => cutpurse(),
  al_beak_mask: () => beakMask(),
  chalk_the_names: () => chalkStep(),
  ve_keep_her_quiet: () => silence(),
  crossed_glass: () => shards(),
};
