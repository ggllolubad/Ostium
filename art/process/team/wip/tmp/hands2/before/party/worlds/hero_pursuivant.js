// The Pursuivant: a new calling (design spec "Ostium new callings: Pursuivant and Billman", 2026-12-12). The company's
// hunter: a churchman cast out of the Church who still hunts by his own practice of the faith. He keeps his old church
// kit, its gold tarnished and worn (never the Vessel's clean gilt). Black leather and soot grey.
//   head: a wide-brimmed capotain over a soot-grey hood (the only broad brim in the cast); a pewter-and-gold pilgrim
//         badge of the abbey door on the band, not a buckle (a buckled hat is the stock witch-hunter look)
//   body: a long black leather coat, open from the chest, over a blackened breastplate; the hood's short shoulder cape;
//         his old stole, black with worn gold work, hanging down both sides of the chest; leather bracers
//   weapon: a heavy crossbow with a steel prod and a stirrup, spanned and loaded with a silvered bolt, beads wound on
//         the stock; a goat's-foot lever (his spanning tool) hangs at the right hip
//   kit: a pavise slung on his back by a guige strap, bolt quiver, holy-water flasks, an aspergill, the sealed writ
// Mid-forties, gaunt, greying, a hard thin mouth; tired eyes that still watch everything.
//
// ---- STATURE (house style, Cole 2026-12-16: the cast's stylised figure with the same 96 px head; stature and build vary
// within it). The Pursuivant stands at the Duelist's height (6.58 heads) and is LEAN: long limbs, narrow trunk.
//   chin-shoulder 0.36h  shoulder-hip 1.95h  thigh 1.55h  shin 1.45h  ankle-sole 0.27h  (= 5.58h below the chin)
//   upper arm 1.36h, forearm to centre of fist 1.28h, both at 85% (the cast's stylised arm)
//   widths seen at 35 deg: shoulders 1.85h > hips 1.5h > waist 1.25h
// Objects (h = 23 cm): tiller 0.78 m = 3.4h, prod span 0.8 m = 3.5h (draw 0.75h), stirrup 0.7h, bolt 1.5h;
// pavise 0.9 x 0.55 m = 3.9 x 2.4h; brim 0.5 head heights past the skull.
//
// ---- 3D LAYOUT (decided before drawing). He faces screen-right, chest turned 35 deg toward us, so we see his FRONT and
// his RIGHT side (as every hero). near = his RIGHT, far = his LEFT; the leading leg is the far (left) leg.
// Low ready: the crossbow is carried in front of him, pointed forward along his facing and raised 25 deg. Its butt is
// pressed to the right hip under the right forearm; the right hand holds the stock at the trigger lever; the left hand
// supports the fore-end from below, ahead of the nut. The prod is ACROSS the tiller (his left-right): its near arm
// reaches toward us (screen-left, in front of everything), its far arm away (screen-right, behind the tiller). With the
// tiller pitched up, the prod arms (which bow back toward him) show as a shallow chevron across the tiller's front.
// The pavise hangs on his back, its painted face turned away from us: we see its plain inner side, its straps and the
// painted canvas turned over its rim, where it shows past his back and above his shoulders. Its guige strap runs from
// its top over his RIGHT shoulder, across the chest, to the left hip.
// Layers, back to front: pavise, coat back skirt, far arm, far leg, far coat skirt, near leg, torso + breastplate +
// stole, near coat skirt, belt and kit, guige strap, hood back, crossbow (far prod arm, tiller, bolt, far fist, near
// prod arm), near arm, near fist, shoulder cape, face, hood, hat.
'use strict';
const K = require('../kit');
const { E, B, INK } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, Fig } = E;

const T2 = require('./kit_touch2');   // second-look modelling (2026-12-22)
function side(P, d, r = 0, L = 3000) {
  d = E.norm(d); const n = [-d[1], d[0]], pts = [add(P, mul(n, L)), add(add(P, mul(n, L)), mul(d, L)), add(add(P, mul(n, -L)), mul(d, L)), add(P, mul(n, -L))];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push(add(P, add(mul(n, -Math.cos(a) * r), mul(d, -Math.sin(a) * r)))); }
  return 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z';
}
function split(f, draw, cuts) {
  const i0 = f.out.length, res = draw(), body = f.out.splice(i0).join('\n');
  for (const [bone, reg] of cuts) {
    let g = body;
    for (const r of [].concat(reg)) { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${r}"/></clipPath>`); g = `<g clip-path="url(#${id})">${g}</g>`; }
    f.bone(bone); f.raw(g);
  }
  return res;
}
function ik(A, T, l1, l2, pick) {
  const d = Math.min(Math.hypot(T[0] - A[0], T[1] - A[1]), (l1 + l2) * 0.999);
  const u = E.norm(sub(T, A)), a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return pick(add(A, mul(rot(u, a), l1)), add(A, mul(rot(u, -a), l1)));
}

// ---- palette: black leather, soot grey, blackened steel, tarnished gold; no blue (Bulwark, Oracle), no clean gilt
const P = {
  gamb: '#5a554d', robe: '#322b28', apron: '#5a3e2a', mail: '#5b5e62',
  // (2026-12-22: the values pulled apart, so coat, cape, sleeve and boots read as separate pieces at game size)
  coat: '#43362b', coatD: '#271f1a', coatL: '#7c6852', wool: '#67635b', woolD: '#454340',
  steel: '#62676c', steelD: '#44484d', steelL: '#a3a9ae', prod: '#b4babf',
  gold: '#8d7843', goldD: '#5d5230', goldL: '#c2ad6e', tarnish: '#5f6446',
  leather: '#4a3424', leatherL: '#6e5138', hose: '#4c4844', boot: '#553d29',
  wood: '#5c412e', woodL: '#86634a', string: '#cbbd98', skin: '#b78c72', hair: '#6b6660', wax: '#5a140f', silver: '#d8dde0',
};

function face(f, c, H, ang, o = {}) {
  const skin = P.skin, sock = mix(skin, '#24140f', 0.62), lite = mix(skin, '#f0dcc8', 0.5);
  const F = B.head(f, c, H, ang, {
    skin, jaw: 1.02, chin: 0.04, nose: 1.1, hook: 0.55, mouth: 'set', squint: 0.5, browDown: 0.05, browW: 0.05, glint: true,
    age: 0.7, gaunt: 0.8, mouth: 'set', hairCol: P.hair, browCol: '#4a4540', iris: '#3b3a30', faceShade: 0.9, jawShade: 0.55, noEar: !o.ear, hairBack: o.hairBack, ...(o.hairCol ? { hairCol: o.hairCol } : {}),
  });
  // gaunt planes: the cheek hollow under the bone, the long jaw line, a lit brow ridge and nose bridge
  f.flat(F([[0.02, 0.06], [0.2, 0.1], [0.24, 0.24], [0.12, 0.3], [-0.02, 0.22]]), sock, { op: 0.32 });
  f.flat(F([[0.08, -0.16], [0.3, -0.16], [0.34, -0.1], [0.12, -0.11]]), lite, { op: 0.4 });
  f.flat(F([[0.3, -0.06], [0.35, -0.02], [0.35, 0.08], [0.31, 0.04]]), lite, { op: 0.45 });
  // a gruff, greying stubble beard (Cole, 2026-12-16): a week or two of growth, close and rough, dark hair shot with
  // grey; it covers the jaw, chin and lip, thins up the cheek, and breaks the jaw's edge into a ragged line
  const bz = [[-0.16, 0.12], [0.0, 0.2], [0.14, 0.2], [0.22, 0.22], [0.33, 0.21], [0.36, 0.3], [0.35, 0.44], [0.3, 0.53], [0.14, 0.58], [0.0, 0.53], [-0.12, 0.42], [-0.2, 0.26]];
  f.flat(F(bz), '#4e4943', { op: 0.62 });
  f.flat(F([[0.18, 0.225], [0.25, 0.2], [0.34, 0.21], [0.355, 0.25], [0.3, 0.265], [0.24, 0.255], [0.18, 0.28]]), '#3a3631', { op: 0.75 });   // the moustache, thicker
  f.line(F([[0.21, 0.3], [0.29, 0.295]]), 1.2, mix(skin, '#000', 0.35), { op: 0.7 });   // the lower lip shows through
  for (let i = 0; i < 260; i++) {   // hairs: short strokes, dark and grey mixed, the grey heaviest at the chin
    const t = f.r(), s2 = f.r(), q = [-0.15 + t * 0.5, 0.17 + s2 * 0.38 - Math.max(0, t - 0.55) * 0.12];
    if (q[1] > 0.56 - Math.max(0, -q[0]) * 0.6 || (q[0] < -0.05 && q[1] < 0.22)) continue;
    const dc = Math.hypot(q[0] - 0.28, q[1] - 0.5), dm = Math.hypot(q[0] - 0.17, q[1] - 0.29);
    const grey = f.r() < 0.1 + (dc < 0.1 ? 0.45 : 0) + (dm < 0.06 ? 0.45 : 0);
    const a = (q[1] < 0.36 ? 1.55 : 1.85) + (f.r() - 0.5) * 0.5;   // down the cheek, down and back along the jaw
    f.line(F([q, [q[0] + Math.cos(a) * 0.012, q[1] + Math.sin(a) * 0.016]]), 0.9, grey ? '#a8a298' : '#2a2520', { op: grey ? 0.8 : 0.65 });
  }
  for (let i = 0; i < 16; i++) { const t = i / 15, q = [-0.12 + t * 0.44, 0.44 + Math.sin(t * Math.PI) * 0.14 - t * 0.02]; f.line(F([q, [q[0] - 0.004, q[1] + 0.02 + f.r() * 0.015]]), 1.1, f.r() < 0.22 ? '#9a948a' : '#2a2520', { op: 0.85 }); }   // ragged lower edge
  // the deep set of the eye, a crease from the nose to the mouth's corner, lines at the eye's corner
  f.line(F([[0.06, -0.06], [0.11, -0.075], [0.17, -0.066]]), 2, INK);
  f.line(F([[0.07, -0.025], [0.12, -0.018], [0.16, -0.03]]), 0.9, sock, { op: 0.8 });
  f.line(F([[0.27, 0.1], [0.22, 0.2], [0.2, 0.28]]), 1.1, sock, { op: 0.75 });
  for (const dy of [-0.06, -0.02]) f.line(F([[0.03, dy], [-0.03, dy - 0.015]]), 0.8, sock, { op: 0.6 });
  f.line(F([[0.2, 0.3], [0.25, 0.305], [0.3, 0.297]]), 1.9, INK, { op: 1 });
  for (let i = 0; i < 9; i++) { const y = -0.32 + i * 0.03; f.line(F([[0.0 + (i % 2) * 0.012, y], [0.05, y + 0.02]]), 1.2, i % 3 ? '#b8b2a8' : '#5a5550', { op: 0.9 }); }   // grey hair at the temple, under the hood's edge
  return F;
}

function pursuivant(path = 'base') {
  const f = new Fig(K.base(1301));
  const ARB = path === 'arbalester', INQ = path === 'inquisitor', PYRE = path === 'pyrewarden', BASE = !ARB && !INQ && !PYRE;
  // PATH LOOKS (Cole, 2026-12-16: the paths must read apart at a glance, as the Billman's do). Same man, same crossbow;
  // each path changes his head, his body garment and what he carries on his back:
  //   base       capotain over a hood, long open leather coat over a breastplate, stole, pavise
  //   Arbalester a Genoese-style crossbowman: steel cervelliere with a mail aventail (no brim), a knee-length quilted
  //              gambeson (his legs show), the biggest pavise, a heavier bow, cranequin, bandolier
  //   Inquisitor a confessor: a low-crowned, wide-brimmed churchman's hat with cords and tassels over bare greying hair,
  //              an ankle-length black robe, the scapular and the black cape with the door; NO pavise (a narrow, tall,
  //              vertical figure)
  //   Pyrewarden a hooded smoke-man: the hood up and pointed, its tail hanging, a soot-black scarf over nose and mouth,
  //              a scorched leather apron over the coat, burnt hems, the fire pot, a scorched pavise
  const T = id => id + '1301';
  // the abbey door as a worked badge: a dark frame, a tarnished gold leaf with two dark hinge straps, a solid sill; no
  // dark-centred shape. M maps door units (about 1 px each at scale 1) to the screen.
  // draw into a clip of a polygon (so a char band stays inside a ragged hem)
  const clipTo = (poly, draw) => { const i0 = f.out.length; draw(); const body = f.out.splice(i0).join('\n'); const id = f.id('ck'); f.defs.push(`<clipPath id="${id}"><path d="M${poly.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L')}Z"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); };
  // a burnt hem (Pyrewarden): the hem's OUTLINE is cut into uneven, curled tongues; pts[i0..i1] are the hem points
  const rag = (pts, i0, i1) => {
    if (!PYRE) return pts;
    const out = pts.slice(0, i0 + 1);
    for (let i = i0; i < i1; i++) { let t = 0; while (t < 1) { t = Math.min(1, t + 0.04 + f.r() * 0.2); const q = lerp(pts[i], pts[i + 1], t); if (t >= 1) { out.push(q); break; } const r = f.r(); const edge = (i === i0 && t < 0.3) || (i === i1 - 1 && t > 0.7); out.push(edge ? add(q, [f.r() * 4 - 2, f.r() * 5 - 3]) : r < 0.1 ? add(q, [f.r() * 4 - 2, -22 - f.r() * 16]) : r < 0.45 ? add(q, [f.r() * 4 - 2, -2 - f.r() * 12]) : r < 0.6 ? add(q, [6 + f.r() * 4, 4 + f.r() * 6]) : add(q, [f.r() * 4 - 2, f.r() * 5])); } }   // uneven teeth, a few curled flaps
    return out.concat(pts.slice(i1 + 1));
  };
  // charring inside it: black toward the edge, a few holes burnt through with ember-brown rims
  const char = (poly, hem) => clipTo(poly, () => {
    const pts = []; for (let i = 0; i < hem.length - 1; i++) for (let k = 0; k < 6; k++) pts.push(lerp(hem[i], hem[i + 1], k / 6)); pts.push(hem[hem.length - 1]);
    f.flat([...pts.map(q => add(q, [0, -30 - f.r() * 12])), ...pts.slice().reverse().map(q => add(q, [0, 12]))], '#0d0a09', { op: 0.4 });
    f.flat([...pts.map(q => add(q, [0, -14 - f.r() * 8])), ...pts.slice().reverse().map(q => add(q, [0, 12]))], '#0d0a09', { op: 0.55 });
    const nh = 0;   // (no closed holes: they read as eyes; the burns are the open notches in the ragged edge)
    for (let i = 0; i < nh; i++) { const q = add(lerp(pts[0], pts[pts.length - 1], f.r()), [0, -6 - f.r() * 22]), sz = 0.6 + f.r() * 1.2;   // irregular burns, clustered low, brown scorch round them
      f.flat([add(q, [-9 * sz, -6 * sz]), add(q, [7 * sz, -9 * sz]), add(q, [10 * sz, 4 * sz]), add(q, [-6 * sz, 9 * sz])], '#4a3020', { op: 0.45 });
      f.flat([add(q, [-3 * sz, -7 * sz]), add(q, [1 * sz, -3 * sz]), add(q, [5 * sz, -4 * sz]), add(q, [3 * sz, 4 * sz]), add(q, [-1 * sz, 8 * sz]), add(q, [-4 * sz, 2 * sz])], '#050403'); }
  });
  const doorBadge = (M, lw = 1.2) => {
    f.part([[-9.5, 14, 1], [-9.5, -2], [-7.2, -11], [0, -15], [7.2, -11], [9.5, -2], [9.5, 14, 1]].map(M), { fill: '#1a1512', shade: 0.15, inkW: lw, cast: false });
    f.part([[-6.5, 14, 1], [-6.5, -1], [-5, -7.5], [0, -10.5], [5, -7.5], [6.5, -1], [6.5, 14, 1]].map(M), { fill: P.gold, shade: 0.25, inkW: 0.8, cast: false });
    for (const y of [-3, 7]) f.line([[-6.5, y], [3.5, y]].map(M), 1.7, '#2a2218', { straight: true });
    f.flat([[2, -9], [6.5, -1], [6.5, 12], [3, 6]].map(M), P.tarnish, { op: 0.55 });
    f.part([[-12, 14], [12, 14], [12, 18], [-12, 18]].map(M), { fill: P.goldD, shade: 0.2, inkW: lw, cast: false, sharp: true });
  };
  const HH = 96, h = HH * 1.055, GY = 790, W = x => x * h;
  const L = { neck: 0.36 * h, torso: 1.95 * h, thigh: 1.55 * h, shin: 1.45 * h, ank: 0.27 * h, ua: 1.36 * h * 0.85, fa: 1.28 * h * 0.85 };
  // legs: rear (near, right) nearly straight under his weight, lead (far, left) a short step forward, knee soft
  const Pv = [318, 486], HN = add(Pv, [-20, 0]), HF = add(Pv, [20, -2]);
  const AY = GY - L.ank;
  const reach = (Hp, k) => { const d = k * (L.thigh + L.shin), dy = AY - Hp[1]; return Math.sqrt(Math.max(0, d * d - dy * dy)); };
  const AN = [HN[0] - reach(HN, 0.995), AY], AF = [HF[0] + reach(HF, 0.92), AY];
  const fwd = (a, b) => (a[0] > b[0] ? a : b), back = (a, b) => (a[0] < b[0] ? a : b);
  const KN = ik(HN, AN, L.thigh, L.shin, fwd), KF = ik(HF, AF, L.thigh, L.shin, fwd);
  const lean = 4 * Math.PI / 180, N = add(Pv, [Math.sin(lean) * L.torso, -Math.cos(lean) * L.torso]);
  const S = B.spine(N, add(lerp(N, Pv, 0.5), [-3, 0]), Pv, h);
  // ---- THE BODY IN 3D (as hero_billman.js): trunk cross-sections are ellipses (depth 0.72 x width) turned 35 deg; a
  // point is placed by its angle round the body (0 breastbone, -90 his right side toward us, 180 the spine) and height v
  const C35 = Math.cos(35 * Math.PI / 180), S35 = Math.sin(35 * Math.PI / 180);
  const profAt = (prof, v) => { v = Math.max(prof[0][0], Math.min(prof[prof.length - 1][0], v)); for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1]; if (v >= a[0] && v <= b[0]) { const t = (v - a[0]) / ((b[0] - a[0]) || 1); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } } return [prof[0][1], prof[0][2]]; };
  const ellOf = (prof, v) => { const [b, fr] = profAt(prof, v), e = (fr + b) / 2, w = e / Math.hypot(0.72 * C35, S35); return { c: (fr - b) / 2, w, d: 0.72 * w }; };
  const onBody = (prof, th, v, vW = v, out = 1) => { const { c, w, d } = ellOf(prof, vW), t = th * Math.PI / 180; return S.at(c + (d * Math.cos(t) * C35 + w * Math.sin(t) * S35) * out, v); };
  const seen = th => { const t = th * Math.PI / 180; return -C35 * Math.sin(t) + S35 * Math.cos(t) / 0.72 > 0; };
  const onChest = (prof, l, v, out = 1) => { const { w } = ellOf(prof, v); return onBody(prof, Math.asin(Math.max(-0.999, Math.min(0.999, l / w))) * 180 / Math.PI, v, v, out); };
  // the coat's silhouette profile [v, back, front]: lean, the chest a little proud of the belly, narrow waist
  const coatP = [[-0.06, 0.36, 0.26], [0.04, 0.76, 0.64], [0.18, 0.74, 0.72], [0.3, 0.68, 0.74], [0.44, 0.56, 0.62], [0.58, 0.44, 0.5], [0.7, 0.42, 0.47], [0.82, 0.5, 0.53], [0.95, 0.6, 0.6]];
  const SN = add(N, [-38, 8]), SF = add(N, [38, 4]);
  const HC = add(N, [18, -(L.neck + 0.5 * HH)]);

  // ---- THE CROSSBOW. Tiller pitched up 22 deg along his facing (the ready, muzzle a little raised so the prod reads
  // across the tiller): on screen it runs at 26 deg and shows 0.85 of its length (its forward axis is turned 35 deg
  // toward us). Butt at the right hip under the forearm, the bow at the height of his belt and chest, clear of his head.
  const fs = 0.847, cb = [Math.cos(-26 * Math.PI / 180), Math.sin(-26 * Math.PI / 180)], cA = Math.atan2(cb[1], cb[0]), cn = [-cb[1], cb[0]];
  const WN = add(Pv, [W(0.42), -W(0.18)]);                       // right fist on the stock's wrist
  const BT = add(WN, mul(cb, -0.8 * h * fs));                    // butt against the hip
  const at = x => add(BT, mul(cb, x * h * fs));                   // a point x head-heights along the tiller
  const PR = at(3.4), NUT = at(3.4 - 0.75), STIR = at(3.4 + 0.7);   // spanned: the string drawn 0.75h (17 cm) back to the nut
  // the left hand CRADLES the fore-end ahead of the nut: palm under the tiller, fingers curled up over its near side
  // (toward us), thumb on the far side. The forearm comes from below and behind, so it is not a fist on a pole; it
  // points forward and across his body toward us, so it shows foreshortened.
  const HXa = 2.98, WF = add(at(HXa - 0.22), mul(cn, 32));         // the wrist, under the tiller
  // the prod: half span 1.75h ACROSS him (projects 0.57 to screen x: toward us = screen-left), its arms bowed back
  // toward him by the draw (back along the tiller); the near arm reaches toward the camera
  // PERIOD BASELINE (Met 29.158.647, Central European crossbow c.1425-75: 95.6 cm long overall, bow span 75.5 cm, 4 kg):
  // a heavy weapon. The tiller is deep (5-6 cm at the fore-end, about 9 cm at the butt), the bow is a thick bar whose 4-5
  // cm face is what we see, lashed into the tiller's nose with a heavy hemp bridle; the string is thick whipped cord.
  const PS = ARB ? 1.2 : 1, TK = ARB ? 3.0 : 2.2;   // the Arbalester's still heavier bow: longer, deeper prod, deeper tiller
  // seen from in front and a little above: the near limb swings out TOWARD us, long, broad and dropping across the picture;
  // the far one runs away, short and thin (2026-12-22: at one level and one width they read as a single flat blade tied on top)
  const pTip = sg => sg < 0 ? add(PR, [-116 * PS, 30 * PS]) : add(PR, [66 * PS, 9 * PS]);
  const pMid = sg => sg < 0 ? add(PR, [-60 * PS, 5 * PS]) : add(PR, [36 * PS, -6 * PS]);
  const EN = ik(SN, WN, L.ua, L.fa, back), EF = ik(SF, WF, L.ua * 0.92, L.fa * 0.7, (a, b) => (a[1] > b[1] ? a : b));

  f.joint('pelvis', Pv).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.06, -0.06), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('crossbow', WN, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  const ankle = (Kn, A) => add(E.norm(sub(A, Kn)), [0.6, 0]);

  let PAVTOP;
  // ================= PAVISE on his back. Its centre line runs down his spine 0.2h off the coat; lateral half-width
  // 1.2h projects 0.57 to screen x; it stands from above his crown to mid-thigh, tipped 6 deg with his lean.
  f.bone('torso');
  if (!INQ) {
    const ctr = v => onBody(coatP, 180, v, v, 1) , off = [-W(0.2) * C35, 0];
    // from the nape (clear of the brim) to mid-thigh; the Arbalester's (no brim) is the great Genoese pavise, above his head
    const top = add(add(ctr(0.1), off), [PYRE ? -22 : -6, -W(ARB ? 0.92 : PYRE ? 0.45 : 0.86)]), bot = add(add(ctr(0.9), off), [PYRE ? 10 : 4, W(ARB ? 1.3 : PYRE ? 1.2 : 0.98)]);   // the Arbalester's great pavise from the aventail's base to the knee; the Pyrewarden's slung low and tipped back
    const hw = (ARB ? 1.38 : 1.2) * h * S35, d = E.norm(sub(bot, top)), nl = [-d[1], d[0]];
    // a real pavise: a tall board, its top corners clipped, a raised central ridge (a channel on the inner side)
    // a real pavise: tapering a little to the foot, its top rounded at the shoulders, bottom corners rounded, a raised
    // central ridge (a channel on the inner side); covered all over in gessoed canvas, painted soot black, the canvas
    // of the painted face turned over the rim in a gold-edged band
    const pv = [add(top, [-hw * 0.8, 6]), add(top, [-hw * 0.4, -4]), add(top, [0, -7]), add(top, [hw * 0.4, -4]), add(top, [hw * 0.8, 6]), add(top, [hw, 34]), add(bot, [hw * 0.86, -18]), add(bot, [hw * 0.7, 0]), add(bot, [-hw * 0.7, 0]), add(bot, [-hw * 0.86, -18]), add(top, [-hw, 34])];
    f.part(pv, { fill: '#3a302b', tex: T('weave'), texOp: 0.35, shade: 0.4, k: 0.95 });
    T2.paviseBack(f, pv, top, bot, hw, PYRE ? { battens: [0.24, 0.58], tears: [[-0.6, 0.12, 0.3, 0.08]] } : ARB ? { battens: [0.2, 0.52, 0.82], tears: [[-0.55, 0.36, 0.36, 0.07], [-0.6, 0.68, 0.3, 0.06]] } : {});
    const mid = lerp(top, bot, 0.5);
    f.line([...pv, pv[0]].map(q => lerp(q, mid, 0.035)), 9, '#3a2f2a', { op: 0.95 });
    f.line([...pv, pv[0]].map(q => lerp(q, mid, 0.06)), 1.8, P.goldD, { op: 0.9 });
    f.line([...pv, pv[0]].map(q => lerp(q, mid, 0.02)), 1.2, P.gold, { op: 0.5 });
    f.part([add(top, [-9, 2]), add(top, [9, 2]), add(bot, [8, -6]), add(bot, [-8, -6])], { fill: '#1b1715', shade: 0.4, inkW: 1.2, sharp: true });   // the channel behind the ridge
    f.line([add(top, [-7, 4]), add(bot, [-6, -8])], 1.2, '#4a3f38', { op: 0.8 });
    // the inner straps: an arm strap and a hand loop riveted across the middle (for when it is carried in hand)
    for (let i = 0; i < 9; i++) { const q = add(lerp(top, bot, 0.1 + f.r() * 0.8), [hw * (f.r() * 1.5 - 0.75), 0]); f.line([q, add(q, [6 + f.r() * 6, 4 + f.r() * 4])], 1, '#4d423b', { op: 0.6 }); }   // canvas wrinkles
    f.scratches(lerp(top, bot, 0.7), 16, 4, '#6a5e55'); f.scratches(lerp(top, bot, 0.3), 14, 3, '#6a5e55');
    for (const t of [0.42, 0.56]) { const q = lerp(top, bot, t); f.line([add(q, [-hw * 0.7, 0]), add(q, [hw * 0.2, 2])], 5, P.leather); f.line([add(q, [-hw * 0.7, -1.6]), add(q, [hw * 0.2, 0.4])], 1, P.leatherL, { op: 0.8 });
      f.part([add(q, [-hw * 0.25, -5]), add(q, [-hw * 0.25 + 9, -5]), add(q, [-hw * 0.25 + 9, 6]), add(q, [-hw * 0.25, 6])], { fill: '#55585c', shade: 0.4, inkW: 1, sharp: true });
      f.line([add(q, [-hw * 0.25 + 2, -2.5]), add(q, [-hw * 0.25 + 7, -2.5]), add(q, [-hw * 0.25 + 7, 3.5]), add(q, [-hw * 0.25 + 2, 3.5]), add(q, [-hw * 0.25 + 2, -2.5])], 0.9, '#1a1a1a', { straight: true });
      f.rivet(add(q, [-hw * 0.7, 0]), 2, P.goldD); f.rivet(add(q, [hw * 0.2, 2]), 2, P.goldD); }
    PAVTOP = add(lerp(top, bot, ARB ? 0.3 : 0.1), [-hw * 0.12, 0]);   // the guige is riveted to the inner face a hand below the top
    if (PYRE) f.flat(pv, '#b8a07e', { op: 0.16 });   // dry, sooted boards, a value step behind the dark coat
    if (PYRE) T2.clipTo(f, pv, () => {   // set alight once from the foot: the char climbs the boards in tongues, highest along their joints, brown at its edge
      const line = (k, a) => { const l = []; for (let i = 0; i <= 14; i++) l.push([...add(lerp(top, bot, k - (i % 2 ? a : 0) * (0.6 + f.r() * 0.7)), [hw * (-1.1 + 2.2 * i / 14), 0]), i % 2 ? 1 : 0]); return [...l, add(bot, [hw * 1.3, 20]), add(bot, [-hw * 1.3, 20])]; };
      f.flat(line(0.8, 0.12), '#4a2f1c', { op: 0.65 }); f.flat(line(0.85, 0.11), '#140e0b', { op: 0.85 }); f.flat(line(0.93, 0.06), '#070504');
      for (let i = 0; i < 9; i++) { const q = add(lerp(top, bot, 0.88 + f.r() * 0.1), [hw * (f.r() * 1.7 - 0.85), 0]); f.line([q, add(q, [4, 5]), add(q, [-1, 11])], 1.2, '#5a5048', { op: 0.75 }); }   // crazed charcoal
    });
  }

  // ================= COAT: back skirt, hanging between the legs behind both
  const PH = '#51483f', PM = '#8d806e', GT = [-9, 13];   // Pyrewarden's hood and mask; the stock's top and lower edge at the rear hand
  const COAT = ARB ? P.gamb : INQ ? P.robe : P.coat, COATD = ARB ? mix(P.gamb, '#000', 0.3) : INQ ? '#211c1a' : P.coatD, CTEX = ARB ? T('quilt') : T('mottle');
  // hem heights per path: long coat to mid-calf; the gambeson to the knee; the robe to the ankle
  const HEMY = ARB ? GY - 1.75 * h : INQ ? GY - 0.32 * h : GY - 1.08 * h;
  const legX = (Hp, Kp, Ap, y) => y <= Kp[1] ? Hp[0] + (Kp[0] - Hp[0]) * (y - Hp[1]) / ((Kp[1] - Hp[1]) || 1) : Kp[0] + (Ap[0] - Kp[0]) * Math.min(1, (y - Kp[1]) / ((Ap[1] - Kp[1]) || 1));
  const fX = y => legX(HF, KF, AF, y), nX = y => legX(HN, KN, AN, y);
  f.bone('pelvis');
  {
    const hem = HEMY + 3, ys = HEMY - W(0.3);
    const bk = INQ ? [S.at(-0.6, 0.86), S.at(0.5, 0.86), [fX(ys) + W(0.25), ys], [fX(hem) + W(0.3), hem + 4], [Pv[0] - W(0.2), hem + 10], [nX(hem) - W(0.32), hem + 2], [nX(ys) - W(0.3), ys]]
      : [S.at(-0.6, 0.86), S.at(0.5, 0.86), [fX(ys) - W(0.3), ys], [fX(hem) - W(0.15), hem + 4], [lerp([fX(hem), 0], [nX(hem), 0], 0.5)[0], hem + 10], [nX(hem) + W(0.1), hem + 2], [nX(ys) + W(0.4), ys]];
    const bkR = rag(bk, 3, 5);
    f.part(bkR, { fill: COATD, tex: CTEX, texOp: 0.4, shade: 0.35 });
    if (BASE || ARB) f.line([bk[3], bk[4], bk[5]], 1.2, P.coatL, { op: 0.5 }); else if (PYRE) char(bkR, [bk[3], bk[4], bk[5]]);
  }
  // ================= FAR (LEFT) ARM: from the chest's front edge, down and forward to the fore-end; coat sleeve, bracer
  const sleeve = (Sx, Ex, Wx, col, w) => {
    f.part(limb(Sx, Ex, W(0.44 * w), W(0.36 * w), { p: [[0.45, 0.12, 0.25]], q: [[0.4, 0.08, 0.25]] }), { fill: col, tex: CTEX, texOp: 0.45 });
    f.part(limb(Ex, Wx, W(0.37 * w), W(0.27 * w), { p: [[0.22, 0.14, 0.22]] }), { fill: col, tex: CTEX, texOp: 0.45 });
    const crook = E.norm(add(E.norm(sub(Sx, Ex)), E.norm(sub(Wx, Ex)))), cn2 = [-crook[1], crook[0]];
    for (const k of [0.7, 1.0]) f.line([add(Ex, add(mul(crook, W(0.1 * k)), mul(cn2, W(-0.04)))), add(Ex, add(mul(crook, W(0.2 * k)), mul(cn2, W(0.05)))), add(Ex, add(mul(crook, W(0.28 * k)), mul(cn2, W(0.02))))], 1, INK, { op: 0.35 });
    f.line([lp(Sx, Ex, 0.1, W(0.12 * w)), lp(Sx, Ex, 0.85, W(0.1 * w))], 1.2, mix(col, '#fff', 0.18), { op: 0.5 });
    T2.clipTo(f, limb(Sx, Ex, W(0.47 * w), W(0.38 * w), { p: [[0.45, 0.12, 0.25]], q: [[0.4, 0.08, 0.25]] }), () => {
      const hs = W(0.2 * w); T2.soft(f, [lp(Sx, Ex, 0.0, hs * 0.5), lp(Sx, Ex, 0.35, hs * 0.6), lp(Sx, Ex, 0.7, hs * 0.45)], hs * 0.55, mix(col, '#e8d0a8', 0.4), 0.5);
      T2.fold(f, [lp(Sx, Ex, 0.3, -hs), lp(Sx, Ex, 0.44, -hs * 0.2), lp(Sx, Ex, 0.54, hs * 0.6)], 4, col); T2.fold(f, T2.wrap(Sx, Ex, 0.68, hs * 1.1, -hs * 0.5, 0.05, 0.06), 4.2, col); T2.fold(f, T2.wrap(Sx, Ex, 0.82, -hs * 1.1, hs * 0.5, 0.05, -0.05), 4.4, col); T2.fold(f, T2.wrap(Sx, Ex, 0.94, hs * 1.1, -hs * 0.6, 0.04, 0.03), 3.6, col);
    });
    // a leather bracer laced over the sleeve on the forearm: three thongs crossing the lacing slit on the outside
    const b0 = lerp(Ex, Wx, 0.3), b1 = lerp(Ex, Wx, 0.9);
    f.part(limb(b0, b1, W(0.35 * w), W(0.3 * w), { steps: 4, capA: false, capB: false }), { fill: P.leatherL, shade: 0.45, tex: T('mottle'), texOp: 0.5, inkW: 1.2 });
    f.line([lp(b0, b1, 0.04, W(0.04)), lp(b0, b1, 0.96, W(0.04))], 1, INK, { op: 0.6, straight: true });
    for (let i = 0; i < 3; i++) f.line([lp(b0, b1, 0.2 + i * 0.28, -W(0.02)), lp(b0, b1, 0.3 + i * 0.28, W(0.1))], 1.2, '#1a120d', { op: 0.9 });
    f.line([lp(b0, b1, 0.02, -W(0.17 * w)), lp(b0, b1, 0.98, -W(0.14 * w))], 1, P.goldD, { op: 0.6 });
  };
  { const i0 = f.out.length; sleeve(SF, EF, WF, mix(COAT, '#000', 0.2), ARB ? 1.12 : 1.0); const body = f.out.splice(i0).join('\n');
    f.bone('upperarm_f'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EF, E.norm(sub(SF, EF)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); }
    f.bone('forearm_f'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EF, E.norm(sub(WF, EF)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); } }

  // ================= LEGS: dark hose, tall soft boots folded down below the knee
  const tallBoot = (Kx, Ax, col, far) => {
    const top = lerp(Kx, Ax, 0.2);
    B.boot(f, Ax, 1, 54, col, { tex: T('mottle'), knee: top, kneeW: W(0.4) });
    // the folded-down cuff: a band of the boot's lining turned over, its edge scalloped by wear
    const d = E.norm(sub(Ax, Kx)), n = [-d[1], d[0]];
    const c0 = add(top, mul(d, -4)), c1 = add(top, mul(d, 16));
    f.part([add(c0, mul(n, -W(0.25))), add(c0, mul(n, W(0.25))), add(c1, mul(n, W(0.23))), add(add(c1, mul(d, 2)), mul(n, W(0.05))), add(c1, mul(n, -W(0.24)))], { fill: mix(col, '#6a5444', 0.35), shade: 0.45, inkW: 1.2, tex: T('mottle'), texOp: 0.5 });
    f.line([add(c1, mul(n, -W(0.22))), add(c1, mul(n, W(0.22)))], 1, mix(col, '#fff', 0.2), { op: 0.4 });
    f.flat(limb(lerp(Kx, Ax, 0.7), lerp(Kx, Ax, 0.98), W(0.3), W(0.28), { steps: 3 }), '#3b2a1a', { op: 0.3 });
    T2.bootLeg(f, add(top, mul(d, 16)), Ax, W(0.38), W(0.28), col, { scuffs: 5, mud: 0.5 }); T2.footWear(f, Ax, 54, col);
    // light down the shin's front, creases at the ankle, and a buckled strap round the ankle that holds the boot snug
    f.line([lp(Kx, Ax, 0.4, W(0.12)), lp(Kx, Ax, 0.88, W(0.1))], 1.6, mix(col, '#fff', 0.22), { op: 0.6 });
    for (const t of [0.9, 0.95]) f.line([lp(Kx, Ax, t, -W(0.12)), lp(Kx, Ax, t + 0.02, W(0.1))], 1, INK, { op: 0.4 });
    const sp = lerp(Kx, Ax, 0.84); f.line([add(sp, mul(n, -W(0.15))), add(sp, mul(n, W(0.15)))], 3, P.leather, { straight: true });
    f.part(ell(add(sp, mul(n, W(0.08))), 3.4, 2.8, 0, 6), { fill: '#5a5c5f', shade: 0.4, inkW: 0.8 });
  };
  f.bone('thigh_f');
  f.part(limb(HF, KF, W(0.6), W(0.42), { q: [[0.3, 0.12, 0.2]] }), { fill: mix(P.hose, '#000', 0.18), tex: T('weave'), texOp: 0.4 });
  f.bone('shin_f');
  f.part(limb(KF, AF, W(0.42), W(0.28), { p: [[0.25, 0.2, 0.16]] }), { fill: mix(P.hose, '#000', 0.18), tex: T('weave'), texOp: 0.4 });
  split(f, () => tallBoot(KF, AF, mix(P.boot, '#000', 0.15), true), [['shin_f', side(AF, mul(ankle(KF, AF), -1), 17)], ['foot_f', side(AF, ankle(KF, AF), 17)]]);
  // far front skirt of the coat: from the belt at the front round toward his left, hanging to mid-calf ahead of the knee
  f.bone('thigh_f');
  {
    const hem = HEMY - 0.02 * h, ym = lerp([0, S.at(0, 0.9)[1]], [0, hem], 0.55)[1];
    const sk = INQ ? [S.at(0.1, 0.86), S.at(0.6, 0.86), [...add(KF, [W(0.36), -W(0.05)]), 1], [...[KF[0] + W(0.4), hem - 12], 1], [fX(hem) + W(0.1), hem - 6], [fX(hem) - W(0.4), hem], add(S.at(0.05, 1.05), [0, W(0.4)])]   // the leading knee pushes the robe forward; the cloth breaks over the shoe
      : [S.at(0.1, 0.86), S.at(0.58, 0.86), [fX(ym) + W(0.42), ym], [fX(hem) + W(0.5), hem], [fX(hem) - W(0.1), hem + 6], [fX(hem) - W(0.4), hem - 2], add(S.at(0.05, 1.05), [0, W(0.4)])];
    const skR = rag(sk.map((q, i) => (i === 3 || i === 5) && !PYRE ? [q[0], q[1], 1] : q), 3, 5);
    f.part(skR, { fill: mix(COAT, '#000', 0.12), tex: CTEX, texOp: 0.4, shade: 0.4, k: 0.7 });
    if (!ARB) T2.clipTo(f, skR, () => { const cc = INQ ? P.robe : COAT;   // the leading thigh and knee pushing the leather forward, the folds breaking below it
      T2.soft(f, [[KF[0] - W(0.1), KF[1] - W(0.95)], [KF[0] + W(0.04), KF[1] - W(0.4)], [KF[0] + W(0.02), KF[1] + W(0.05)]], W(0.24), mix(cc, '#f0d8b0', 0.36), 0.45);
      for (const [a, b, c, w] of [[S.at(0.2, 0.95), [KF[0] - W(0.22), KF[1] - W(0.5)], [KF[0] - W(0.08), KF[1] - W(0.02)], 5.4], [S.at(0.48, 0.95), [KF[0] + W(0.18), KF[1] - W(0.6)], [KF[0] + W(0.24), KF[1] - W(0.05)], 4.6], [[KF[0] - W(0.08), KF[1] + W(0.06)], [KF[0] - W(0.16), KF[1] + W(0.36)], [KF[0] - W(0.14), HEMY], 5.6], [[KF[0] + W(0.14), KF[1] + W(0.06)], [KF[0] + W(0.2), KF[1] + W(0.4)], [KF[0] + W(0.28), HEMY], 5.4]]) if (c[1] > b[1] + 4) T2.fold(f, [a, b, c], w, cc, { lit: 0.3 }); });
    if (ARB) for (const t of [0.25, 0.5, 0.75]) { const q0 = lerp(sk[0], sk[1], t), q1 = lerp(sk[5], sk[3], t); f.line([q0, q1], 2.2, mix(P.gamb, '#000', 0.55), { op: 0.85 }); f.line([add(q0, [-3, 0]), add(q1, [-3, 0])], 1.4, mix(P.gamb, '#fff', 0.3), { op: 0.6 }); }   // quilting carried through the far skirt
    if (ARB) { const q = lerp(sk[2], sk[3], 0.3); f.line([add(q, [-W(0.5), -4]), q, add(q, [8, 10])], 2, mix(P.gamb, '#000', 0.5), { op: 0.8 }); }   // the skirt breaking over the thigh
    if (!PYRE) f.line([sk[3], sk[4], sk[5]], 1.2, P.coatL, { op: 0.45 }); else char(skR, [sk[3], sk[4], sk[5]]);
    f.line([S.at(0.36, 0.95), lerp(sk[3], sk[4], 0.4)], 1.1, INK, { op: 0.4 });
    for (const t of [0.2, 0.7]) { const q0 = lerp(sk[0], sk[1], t), q1 = lerp(sk[3], sk[5], 1 - t); f.line([q0, lerp(q0, q1, 0.6), q1], 1.5, P.coatL, { op: 0.4 }); }
    for (let i = 0; i < 5; i++) { const q = lerp(sk[5], sk[3], (i + 0.5) / 5); f.line([q, add(q, [(f.r() - 0.5) * 3, -3 - f.r() * 4])], 1, P.coatL, { op: 0.55 }); }   // scuffed hem
    if (INQ) { const kq = add(KF, [W(0.3), 0]); f.line([kq, add(kq, [W(0.04), (sk[3][1] - kq[1]) * 0.5]), add(sk[3], [-6, -4])], 2, '#3d3633', { op: 0.85 }); f.line([add(kq, [-3, 0]), add(sk[3], [-9, -4])], 1.3, '#0a0908', { op: 0.6 }); }   // the fold from the leading knee to the hem
    T2.clipTo(f, skR, () => { f.flat([lerp(sk[5], sk[6], 0.25), lerp(sk[2], sk[3], 0.75), sk[3], sk[4], sk[5]], '#3b2c1e', { op: 0.25 }); });
  }
  f.bone('thigh_n');
  f.part(limb(HN, KN, W(0.62), W(0.43), { q: [[0.3, 0.12, 0.2]] }), { fill: P.hose, tex: T('weave'), texOp: 0.4 });
  f.bone('shin_n');
  f.part(limb(KN, AN, W(0.43), W(0.28), { p: [[0.26, 0.2, 0.16]] }), { fill: P.hose, tex: T('weave'), texOp: 0.4 });
  split(f, () => tallBoot(KN, AN, P.boot, false), [['shin_n', side(AN, mul(ankle(KN, AN), -1), 17)], ['foot_n', side(AN, ankle(KN, AN), 17)]]);
  f.spatter(lerp(KN, AN, 0.75), 10, 8, '#3b2a1a');

  // ================= TORSO: the coat's body, open from the chest down to the belt over a blackened breastplate
  f.bone('torso');
  f.part(S.shape(INQ ? [[-0.06, 0.32, 0.26], [0.04, 0.66, 0.64], [0.14, 0.72, 0.72], [0.3, 0.68, 0.74], [0.44, 0.58, 0.66], [0.58, 0.52, 0.6], [0.7, 0.51, 0.58], [0.82, 0.56, 0.6], [0.95, 0.62, 0.62]] : coatP), { fill: COAT, tex: CTEX, texOp: 0.45, shade: 0.42 });
  f.flat([S.at(-0.74, 0.08), S.at(-0.44, 0.08), S.at(-0.32, 0.5), S.at(-0.3, 0.9), S.at(-0.5, 0.9), S.at(-0.5, 0.5)], '#0e0b0a', { op: 0.3 });   // his right flank, turned from the light
  if (ARB) {
    // the GAMBESON: quilted in vertical channels that run round the trunk (crowding where it turns away), closed down
    // the breastbone with laces
    for (let th = -150; th <= 76; th += 13) if (seen(th)) { const ln = [0.04, 0.2, 0.4, 0.6, 0.8, 0.95].map(v => onBody(coatP, th, v, v, 1.0)); f.line(ln, 2.2, mix(P.gamb, '#000', 0.55), { op: 0.9 }); f.line(ln.map(q => add(q, [-3, 0])), 1.6, mix(P.gamb, '#fff', 0.35), { op: 0.7 }); }
    for (let i = 0; i < 7; i++) { const v = 0.06 + i * 0.1; f.line([onChest(coatP, -0.06, v), onChest(coatP, 0.06, v + 0.05)], 1.6, '#2a2016'); f.line([onChest(coatP, 0.06, v), onChest(coatP, -0.06, v + 0.05)], 1.6, '#2a2016'); }
    f.line([0.02, 0.3, 0.6, 0.85].map(v => onChest(coatP, 0, v)), 1.4, '#1a140e', { op: 0.8 });
  } else if (INQ) {
    // the ROBE: closed, high to the throat; only the scapular's edges and a fold or two break the black
    f.line([S.at(-0.2, 0.2), S.at(-0.24, 0.6)], 1.4, mix(P.robe, '#fff', 0.15), { op: 0.6 });
  } else {
  // the opening: lapels from the cape's hem (v 0.3) closing to the belt; the breastplate shows between
  const lapN = v => onChest(coatP, -0.4 + (v - 0.3) * 0.25, v), lapF = v => onChest(coatP, 0.42 - (v - 0.3) * 0.35, v);
  const vs = [0.28, 0.38, 0.48, 0.58, 0.68, 0.76];
  const bp = [...vs.map(lapN), ...vs.slice().reverse().map(lapF)];
  f.part(bp, { fill: '#4c5157', shade: 0.4, k: 0.9, noHatch: true });   // the breastplate, blackened steel
  f.line([...vs.map(lapF)].slice(0, 5).map(q => add(q, [-4, 0])), 1.4, '#8d949a', { op: 0.6 });   // its rolled edge
  for (const v of [0.4, 0.6]) f.rivet(onChest(coatP, 0.24, v), 1.8, '#9aa0a6');
  f.line([0.75, 0.76].map((v, i) => onChest(coatP, -0.3 + i * 0.6, v)), 2, '#1a1a1a', { op: 0.7 });   // its lower edge at the belt
  f.line(vs.map(v => onChest(coatP, 0, v)), 1.4, INK, { op: 0.6 });
  f.line(vs.slice(0, 5).map(v => onChest(coatP, -0.025, v, 1.02)), 2.2, '#dfe3e6', { op: 0.85 });   // light along the ridge
  f.flat([onChest(coatP, -0.2, 0.32), onChest(coatP, -0.01, 0.32), onChest(coatP, -0.01, 0.58), onChest(coatP, -0.12, 0.55)], P.steelL, { op: 0.28 });
  f.line([0.66, 0.7, 0.74].map((v, i) => onChest(coatP, -0.15 + i * 0.15, v)), 1.2, '#1a1a1a', { op: 0.5 });
  for (const l of [-0.12, 0.12]) f.rivet(onChest(coatP, l, 0.72), 1.7, P.goldD);
  f.line(vs.map(lapN), 4, P.coatL); f.line(vs.map(lapN).map(q => add(q, [-2, 0])), 1, INK, { op: 0.6 });
  f.line(vs.map(lapF), 3, P.coatL); f.line(vs.map(lapF).map(q => add(q, [2, 0])), 1, INK, { op: 0.6 });
  }
  // the STOLE: his old stole, worn uncrossed (as a preacher wears it), round the back of the neck, under the cape, down
  // both sides of the chest to below the belt. Black silk gone brown, gold work at the edges worn to the thread.
  const stole = (l0, l1, wd) => {
    const vv = [0.26, 0.4, 0.55, 0.7, 0.82, 0.95, 1.08], L0 = vv.map(v => onChest(coatP, l0 + (l1 - l0) * (v - 0.26) / 0.82 - wd / 2, v, 1.03)), R0 = vv.map(v => onChest(coatP, l0 + (l1 - l0) * (v - 0.26) / 0.82 + wd / 2, v, 1.03));
    const pts = [...L0, ...R0.slice().reverse()];
    f.part(pts, { fill: '#2a221d', shade: 0.4, tex: T('weave'), texOp: 0.45, inkW: 1.2 });
    f.line(L0.map(q => add(q, [1.5, 0])), 1.6, P.gold, { op: 0.8 }); f.line(R0.map(q => add(q, [-1.5, 0])), 1.6, P.gold, { op: 0.8 });
    // the worn gold work: a band of embroidery near the end, a small door worked in it, threads hanging from the end
    const e0 = lerp(L0[5], R0[5], 0.5), e1 = lerp(L0[6], R0[6], 0.5);
    f.part([L0[5], R0[5], lerp(R0[5], R0[6], 0.4), lerp(L0[5], L0[6], 0.4)], { fill: P.goldD, shade: 0.35, inkW: 0.9, cast: false });
    f.flat([lerp(L0[5], R0[5], 0.3), lerp(L0[5], R0[5], 0.7), lerp(lerp(L0[5], L0[6], 0.35), lerp(R0[5], R0[6], 0.35), 0.7), lerp(lerp(L0[5], L0[6], 0.35), lerp(R0[5], R0[6], 0.35), 0.3)], P.tarnish, { op: 0.7 });
    for (let i = 0; i < 5; i++) { const q = lerp(L0[6], R0[6], (i + 0.5) / 5); f.line([q, add(q, [(f.r() - 0.5) * 2, 5 + f.r() * 4])], 1, P.goldD, { op: 0.9 }); }
    return { e0, e1 };
  };
  if (BASE) { stole(-0.21, -0.17, 0.2); stole(0.21, 0.15, 0.2); }
  else if (INQ) {
    // INQUISITOR: a black scapular over the coat (a long panel hung from the shoulders, front and back, to the knee),
    // 25 cm wide; the abbey door is worked at its foot (below the belt)
    const sv = [0.06, 0.3, 0.5, 0.7, 0.86];
    const scL = sv.map(v => onChest(coatP, -0.54 + v * 0.06, v, 1.04)), scR = sv.map(v => onChest(coatP, 0.5 - v * 0.06, v, 1.04));
    f.part([...scL, ...scR.slice().reverse()], { fill: '#1e1a18', shade: 0.35, tex: T('weave'), texOp: 0.4 });
    f.line(scL, 1.6, P.goldD, { op: 0.85 }); f.line(scR, 1.6, P.goldD, { op: 0.85 });
  }
  f.scratches(onChest(coatP, -0.1, 0.45), 14, 4);

  // ================= NEAR FRONT SKIRT of the coat, over the near thigh, to mid-calf
  f.bone('thigh_n');
  {
    const hem = HEMY, ym2 = lerp([0, Pv[1]], [0, hem], 0.72)[1];
    const sk = [S.at(-0.6, 0.84), S.at(0.12, 0.86), add(S.at(0.15, 1.05), [0, W(0.45)]), [Pv[0] + W(INQ ? 0.3 : 0.1), hem + 8], [nX(hem) - W(0.05), hem + 4], [nX(hem) - W(INQ ? 0.4 : 0.55), hem - 6], [nX(ym2) - W(0.46), ym2]];
    const skR = rag(sk.map((q, i) => (i === 3 || i === 5) && !PYRE ? [q[0], q[1], 1] : q), 3, 5);
    f.part(skR, { fill: COAT, tex: CTEX, texOp: 0.45, shade: 0.42, k: 0.7 });
    f.line(PYRE ? [sk[2], sk[3]] : [sk[2], sk[3], sk[4], sk[5]], 1.2, P.coatL, { op: 0.5 });
    f.line([S.at(-0.2, 0.95), lerp(sk[4], sk[5], 0.3)], 1.1, INK, { op: 0.35 });
    f.line([S.at(0.0, 0.98), lerp(sk[3], sk[4], 0.5)], 1.1, INK, { op: 0.3 });
    T2.clipTo(f, skR, () => { f.flat([lerp(sk[6], sk[0], 0.2), lerp(sk[2], sk[1], 0.1), sk[2], sk[3], sk[4], sk[5], sk[6]], '#3b2c1e', { op: 0.22 }); });
    f.line([sk[1], sk[2], sk[3]], 3, P.coatL, { op: 0.8 });   // the faced front edge
    if (PYRE) char(skR, [sk[3], sk[4], sk[5]]);
    for (const [a0, t1] of [[-0.42, 0.55], [-0.1, 0.2]]) { const q0 = S.at(a0, 1.0), q1 = lerp(sk[4], sk[5], t1); f.line([q0, lerp(q0, q1, 0.5), q1], 1.6, P.coatL, { op: 0.45 }); f.line([add(q0, [3, 0]), add(lerp(q0, q1, 0.5), [3, 0]), add(q1, [3, 0])], 1.1, INK, { op: 0.4 }); }
    f.line([sk[6], sk[0]], 1.6, P.coatL, { op: 0.5 });
    if (BASE || PYRE || INQ) T2.clipTo(f, skR, () => { const cc = INQ ? P.robe : COAT; T2.soft(f, [lerp(sk[0], sk[1], 0.25), add(lerp(lerp(sk[0], sk[1], 0.25), lerp(sk[5], sk[3], 0.25), 0.45), [2, 0]), lerp(sk[5], sk[3], 0.25)], W(0.22), mix(cc, '#f0d8b0', 0.36), 0.42);
      for (const t of [0.1, 0.42, 0.62, 0.86]) { const q0 = lerp(sk[1], sk[0], 1 - t), q1 = lerp(sk[5], sk[3], t); T2.fold(f, [q0, add(lerp(q0, q1, 0.5), [t * 6 - 3, 0]), q1], 6.4, cc, { lit: 0.3 }); } });
    if (BASE || PYRE) for (const t of [0.35, 0.7]) { const q0 = lerp(sk[1], sk[0], t * 0.6), q1 = lerp(sk[3], sk[5], t); f.line([q0, lerp(q0, q1, 0.55), q1], 2.4, '#0e0b0a', { op: 0.5 }); f.line([add(q0, [-3, 0]), add(lerp(q0, q1, 0.55), [-3, 0]), add(q1, [-3, 0])], 1.4, P.coatL, { op: 0.45 }); }   // heavy leather folds to the hem
    if (INQ) { const q0 = S.at(0.3, 1.0), q1 = [fX(HEMY) + W(0.1), HEMY - 4]; f.line([q0, lerp(q0, q1, 0.5), q1], 2.4, '#3d3633', { op: 0.85 }); f.line([add(q0, [3, 0]), add(lerp(q0, q1, 0.5), [3, 0]), add(q1, [3, 0])], 1.4, '#0a0908', { op: 0.6 }); }   // a taut fold from the hip to the leading foot
    if (INQ) {   // the robe's long folds from the hip, a break where it lies on the shoe, dust and wear at the hem
      for (const [a, t] of [[-0.45, 0.15], [-0.2, 0.45], [0.02, 0.8]]) { const q0 = S.at(a, 1.05), q1 = lerp(sk[5], sk[3], t); f.line([q0, lerp(q0, q1, 0.5), q1], 2, '#3a3431', { op: 0.75 }); f.line([add(q0, [3, 2]), add(lerp(q0, q1, 0.5), [3, 0]), add(q1, [3, -2])], 1.4, '#0a0908', { op: 0.6 }); }
      clipTo(skR, () => { for (const [d, o] of [[0.22, 0.18], [0.13, 0.3], [0.06, 0.45]]) f.flat([lerp(sk[5], sk[6], d), lerp(lerp(sk[5], sk[6], d), lerp(sk[3], sk[2], d * 1.6), 0.5), lerp(sk[3], sk[2], d * 1.6), add(sk[3], [6, 10]), add(sk[5], [-6, 10])], '#4a3e33', { op: o }); f.flat(ell(add(sk[3], [-W(0.2), -6]), 18, 10, 0, 10), '#4a3e33', { op: 0.35 }); });   // dust, heaviest at the hem and over the leading foot, fading up
      f.line([sk[3], sk[4], sk[5]], 1.8, INK);
      f.line([lerp(sk[4], sk[5], 0.3), add(lerp(sk[4], sk[5], 0.4), [0, -8]), lerp(sk[4], sk[5], 0.55)], 1.4, '#3a3431', { op: 0.8 });
    }
    if (ARB) for (const t of [0.2, 0.42, 0.64, 0.86]) { const q0 = lerp(sk[0], sk[2], t), q1 = lerp(sk[5], sk[3], t); f.line([q0, q1], 2.2, mix(P.gamb, '#000', 0.55), { op: 0.85 }); f.line([add(q0, [-3, 0]), add(q1, [-3, 0])], 1.4, mix(P.gamb, '#fff', 0.3), { op: 0.6 }); }   // quilted channels on the skirt
  }

  if (PYRE) {
    // a heavy leather APRON (a smith's), bib to the knee, hung round the neck and tied at the waist; burnt at the hem
    f.bone('pelvis');
    const a0 = onChest(coatP, -0.36, 0.3, 1.07), a1 = onChest(coatP, 0.3, 0.3, 1.07), m0 = onChest(coatP, -0.46, 0.76, 1.08), m1 = onChest(coatP, 0.44, 0.76, 1.08), ab = GY - 1.55 * h;
    const ap = [a0, a1, m1, [m1[0] + W(0.32), ab], [lerp(m0, m1, 0.5)[0] + W(0.05), ab + 6], [m0[0] - W(0.2), ab]];
    const apR = rag(ap, 3, 5);
    const APR = '#855c38'; f.part(apR, { fill: APR, tex: T('mottle'), texOp: 0.55, shade: 0.42 });
    f.line([a0, m0], 1.4, mix(P.apron, '#fff', 0.2), { op: 0.6 });
    for (const t of [0.35, 0.65]) f.line([lerp(a0, a1, t), lerp(lerp(m0, m1, t), [lerp(m0, m1, t)[0], ab], 0.6)], 1.2, INK, { op: 0.3 });
    char(apR, [ap[3], ap[4], ap[5]]);
    clipTo(apR, () => { for (const [d, o] of [[0.55, 0.15], [0.35, 0.25], [0.18, 0.35]]) f.flat([lerp(m0, [m0[0], ab], 1 - d), lerp(m1, [m1[0] + W(0.3), ab], 1 - d), [m1[0] + W(0.4), ab + 10], [m0[0] - W(0.3), ab + 10]], '#1a120c', { op: o }); });   // scorched darker toward the hem
    for (const t of [0.2, 0.45, 0.7, 0.9]) { const w0 = lerp(m0, m1, 0.5), w1 = [lerp(m0, m1, t)[0] + (t - 0.5) * W(0.5), ab - W(0.15)]; f.line([w0, lerp(w0, w1, 0.5), w1], 1.4, '#2a1c12', { op: 0.55 }); f.line([add(w0, [-2, 0]), add(lerp(w0, w1, 0.5), [-2, 0]), add(w1, [-2, 0])], 1, mix(P.apron, '#fff', 0.2), { op: 0.4 }); }   // creases fanning from the waist
    for (let i = 0; i < 4; i++) { const q = lerp(lerp(m0, m1, 0.2 + f.r() * 0.6), [lerp(m0, m1, 0.5)[0], ab], 0.2 + f.r() * 0.5); f.flat(ell(q, 4 + f.r() * 4, 2, -0.3, 6), '#8a6a4a', { op: 0.35 }); }   // heat-glazed scuffs
    f.flat([lerp(a0, a1, 0.2), lerp(a0, a1, 0.6), lerp(m0, m1, 0.55), lerp(m0, m1, 0.3)], '#1a120c', { op: 0.25 });   // soot and scorch on the bib
    f.line([a0, S.at(-0.18, -0.06)], 3, P.leather); f.line([a1, S.at(0.2, -0.06)], 3, P.leather);   // the neck strap (under the hood's cape)
  }
  // ================= BELT over the coat, and the kit on it
  f.bone('pelvis');
  const bv = 0.9;   // a low hip belt, as worn in the 15th century; it shows below the forearm and the kit hangs from it
  const beltPts = []; for (let th = -150; th <= 72; th += 6) if (seen(th)) beltPts.push(onBody(coatP, th, bv, bv, 1.03));
  f.line(beltPts, 13, '#1c140f'); f.line(beltPts, 10.5, P.leatherL); f.line(beltPts.map(q => add(q, [0, -3.5])), 1.2, mix(P.leatherL, '#fff', 0.25), { op: 0.8 });
  { const bq = onChest(coatP, 0.05, bv, 1.05); f.part([add(bq, [-6, -7]), add(bq, [6, -7]), add(bq, [6, 7]), add(bq, [-6, 7])], { fill: P.goldD, shade: 0.4, inkW: 1.1, sharp: true }); f.line([add(bq, [-3, -4]), add(bq, [3, -4]), add(bq, [3, 4]), add(bq, [-3, 4]), add(bq, [-3, -4])], 0.9, '#1a1a1a', { straight: true }); }
  // goat's-foot lever (his spanning tool), hung by its hook from the belt behind the right hip: a long iron handle and
  // the two hooked claws folded along it
  // bolt quiver at the right hip: a leather case, bolts heads up, the silvered heads catching the light
  {
    const q0 = onBody(coatP, ARB ? -146 : -140, ARB ? 0.92 : 1.04, 0.9, 1.1), q1 = add(q0, [-8, W(0.95)]);
    const nb = ARB ? 7 : 5;
    for (let i = 0; i < nb; i++) {
      const b = add(q0, [-10 + i * (22 / (nb - 1)), -W(0.05)]), tp = add(b, [1 + i * 0.6, -W(0.32) - [0, 7, 3, 10, 5, 2, 8][i]]);
      f.line([b, tp], ARB ? 2.8 : 2.2, P.wood);
      if (PYRE) {   // fire bolts: the head wrapped in pitch-soaked tow, bound with wire
        f.part(ell(add(tp, [0, -5]), 4.2, 7, 0, 8), { fill: '#2b231c', shade: 0.4, inkW: 0.9 });
        f.line([add(tp, [-3.5, -4]), add(tp, [3.5, -6])], 0.9, '#7c8084', { op: 0.9 });
        f.part([add(tp, [-1.6, -11]), add(tp, [1.6, -11]), add(tp, [0, -17, 1])], { fill: P.silver, shade: 0.3, inkW: 0.7, noHatch: true, sharp: true });
      } else if (ARB) f.part([add(tp, [-3.2, 0]), add(tp, [3.2, 0]), add(tp, [2.4, -8]), add(tp, [0, -12, 1]), add(tp, [-2.4, -8])], { fill: P.silver, shade: 0.3, inkW: 0.9, noHatch: true, sharp: true });   // square bodkins
      else f.part([add(tp, [-2.6, 0]), add(tp, [2.6, 0]), add(tp, [0, -9, 1])], { fill: P.silver, shade: 0.3, inkW: 0.9, noHatch: true, sharp: true });
    }
    f.part(limb(q0, q1, ARB ? 19 : 15, ARB ? 15 : 12, { steps: 4, capK: 0.6 }), { fill: P.leather, shade: 0.42, tex: T('mottle'), texOp: 0.5 });
    f.line([add(q0, [-7, 6]), add(q0, [7, 6])], 2.6, P.leatherL);
    f.stitches([add(q0, [6, 8]), add(q1, [5, -6])], P.leatherL, 0.9);
  }
  if (ARB) {
    // ARBALESTER: a CRANEQUIN instead (the spanner for the heaviest bows): a toothed iron rack and the gear box that
    // drives it, its crank folded down, hung by the cord loop from the belt behind the right hip
    // (13 cm round gear housing, a toothed rack through it, the crank standing out with its knob, the claw at the foot)
    const g0 = onBody(coatP, -100, bv, bv, 1.06), gb = add(g0, [-6, W(0.95)]), r0 = add(gb, [-22, -W(0.82)]), r1 = add(gb, [-27, W(0.7)]);
    f.part(ell(gb, 28, 28, 0, 20), { fill: '#62666b', shade: 0.5, inkW: 1.6, noHatch: true });   // the gear housing: a plain drum, riveted, no hole
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; f.rivet(add(gb, [Math.cos(a) * 22, Math.sin(a) * 22]), 1.9, '#a3a9ae'); }
    f.line(ell(gb, 26, 26, 0, 20).slice(11, 17), 1.6, P.steelL, { op: 0.85 });
    f.part([add(gb, [-5, -5]), add(gb, [5, -5]), add(gb, [5, 5]), add(gb, [-5, 5])], { fill: '#4c5055', shade: 0.4, inkW: 1, sharp: true });   // the square drive
    // the rack runs through the drum's side, out above and below it; two hooked claws face up at its foot
    f.part(limb(r0, r1, 7.5, 7.5, { steps: 6 }), { fill: '#4c5055', shade: 0.45, inkW: 1.3, noHatch: true, sharp: true });
    for (let i = 0; i < 18; i++) { const q = lerp(r0, r1, 0.03 + i * 0.054); f.line([add(q, [-3.5, 0]), add(q, [-8, 1])], 1.8, '#2e3134'); }
    for (const sg of [-1, 1]) f.part([add(r1, [sg * 2, 4]), add(r1, [sg * 10, 6]), add(r1, [sg * 13, -4]), add(r1, [sg * 11, -11, 1]), add(r1, [sg * 8, -6]), add(r1, [sg * 7, 1]), add(r1, [sg * 2, 0])], { fill: '#5a5e63', shade: 0.45, inkW: 1.1, noHatch: true });
    f.part([add(gb, [-34, -18]), add(gb, [-12, -18]), add(gb, [-12, 18]), add(gb, [-34, 18])], { fill: '#565a5f', shade: 0.45, inkW: 1.4, sharp: true, noHatch: true });   // the pinion box the rack runs through
    for (const y of [-12, 12]) f.rivet(add(gb, [-23, y]), 1.8, '#a3a9ae'); f.line([add(gb, [-32, -16]), add(gb, [-14, -16])], 1.2, P.steelL, { op: 0.8 });
    f.line([gb, add(gb, [34, 8]), add(gb, [40, 30])], 5.5, INK); f.line([gb, add(gb, [34, 8]), add(gb, [40, 30])], 3.6, '#4c5055');
    f.part(limb(add(gb, [40, 26]), add(gb, [41, 44]), 8, 7, { steps: 3 }), { fill: P.woodL, shade: 0.4, inkW: 1, tex: T('wood'), texOp: 0.4 });   // the crank's knob
    f.line([g0, add(gb, [-4, -27])], 2.8, P.string); f.line([g0, add(gb, [10, -24])], 2.8, P.string);
  } else {
    // the real tool: its FORKED HEAD (which pivots on the tiller's pins when in use) straddles the belt, so it hangs
    // by it; the stout handle hangs down; the two short hooked claws that catch the string stand out below the fork
    const g0 = onBody(coatP, INQ ? -128 : PYRE ? -112 : -100, bv, bv, 1.08), g1 = add(g0, rot([0, W(1.55)], 0.3));   // hangs 17 deg off plumb against the hip
    f.part([add(g0, [-13, -6]), add(g0, [13, -6]), add(g0, [13, 6]), add(g0, [-13, 6])], { fill: P.leatherL, shade: 0.4, inkW: 1.1 });   // the belt it hangs on
    f.line([add(g0, [-12, -3.5]), add(g0, [12, -3.5])], 1, mix(P.leatherL, '#fff', 0.25), { op: 0.8 });
    for (const sg of [-1, 1]) f.part([add(g0, [sg * 3, 12]), add(g0, [sg * 10, 6]), add(g0, [sg * 11, -9]), add(g0, [sg * 7, -14, 1]), add(g0, [sg * 3.5, -8]), add(g0, [sg * 3, 3])], { fill: '#62666b', shade: 0.45, inkW: 1.2, sharp: true, noHatch: true });
    f.part(limb(add(g0, [0, 8]), g1, 10, 8, { steps: 6 }), { fill: '#565a5f', shade: 0.45, inkW: 1.3, noHatch: true });
    f.line([add(g0, [-2.5, 12]), add(g1, [-2.5, -4])], 1.4, P.steelL, { op: 0.85 });
    f.rivet(add(g0, [0, 6]), 2.6, '#9aa0a6');
    const cl = lerp(g0, g1, 0.22);   // the two claws, 10 cm, splayed and hooked back at the tips, on a pivot rivet
    for (const sg of [-1, 1]) f.part([add(cl, [sg * 3, -5]), add(cl, [sg * 18, -12]), add(cl, [sg * 32, -24]), add(cl, [sg * 40, -30, 1]), add(cl, [sg * 42, -20, 1]), add(cl, [sg * 36, -20]), add(cl, [sg * 30, -14]), add(cl, [sg * 16, -3]), add(cl, [sg * 4, 6])], { fill: '#6a6e73', shade: 0.45, inkW: 1.2, sharp: true, noHatch: true });
    for (const sg of [-1, 1]) f.line([add(cl, [sg * 6, -4]), add(cl, [sg * 30, -21])], 1.1, P.steelL, { op: 0.7 });
    f.part(limb(lerp(g0, g1, 0.72), lerp(g0, g1, 0.96), 11, 10, { steps: 3, capA: false }), { fill: P.leather, shade: 0.4, inkW: 1, tex: T('mottle'), texOp: 0.5 });   // a leather grip
    f.rivet(add(cl, [0, 2]), 2.4, '#9aa0a6');
    f.line([g0, add(g0, [2, -9]), add(g0, [7, -8])], 2.4, '#3a3d40');
  }
  // two holy-water flasks (pewter, stoppered) and the aspergill hang from the belt's front, left of the buckle
  for (const [th, dy] of [[32, 0], [44, 58]]) {
    const c = add(onBody(coatP, th, bv + 0.12, bv, 1.06), [0, dy]);
    f.line([add(c, [0, -12]), onBody(coatP, th, bv, bv, 1.04)], 1.6, P.leather);
    f.part([add(c, [-3, -10]), add(c, [3, -10]), add(c, [7, 0]), add(c, [7, 8, 1]), add(c, [-7, 8, 1]), add(c, [-7, 0])], { fill: '#7c8084', shade: 0.45, inkW: 1.1, noHatch: true });
    f.line([add(c, [-4, -2]), add(c, [-4, 6])], 1.3, P.steelL, { op: 0.8 });
    f.part([add(c, [-2.5, -14]), add(c, [2.5, -14]), add(c, [2.5, -10]), add(c, [-2.5, -10])], { fill: P.leatherL, shade: 0.4, inkW: 0.8, sharp: true });
  }
  {
    // the aspergill: a short handle ending in a pierced ball, hung head down by a loop (holes as short slits)
    const a0 = onBody(coatP, 22, bv + 0.05, bv, 1.07), a1 = add(a0, [4, W(0.85)]);
    f.part(limb(a0, a1, 4.5, 4, { steps: 4 }), { fill: P.woodL, shade: 0.4, inkW: 1, tex: T('wood'), texOp: 0.4 });
    f.part(ell(add(a1, [1, 6]), 7.5, 8, 0, 12), { fill: P.gold, shade: 0.5, inkW: 1.1, noHatch: true });
    f.flat(ell(add(a1, [3, 9]), 5, 4, 0.4, 8), P.tarnish, { op: 0.55 });
    for (const [x, y] of [[-3, 3], [1, 6], [-1, 10], [4, 2]]) f.line([add(a1, [x, y]), add(a1, [x + 1.5, y + 1])], 1, '#2a2418', { op: 0.85 });
    f.line([add(a1, [-4, 2]), add(a1, [-2, -1])], 1.2, P.goldL, { op: 0.8 });
  }
  {
    // the sealed writ: a roll of parchment tucked in the belt at the front-left, a cord and a dark wax seal
    const w0 = onBody(coatP, 66, bv - 0.06, bv, 1.06), w1 = add(w0, [8, W(0.62)]);
    f.part(limb(w0, w1, 9, 9, { steps: 4, capK: 0.6 }), { fill: '#cfc2a0', shade: 0.4, inkW: 1.1, tex: T('weave'), texOp: 0.25 });
    f.line([lp(w0, w1, 0.1, -3), lp(w0, w1, 0.9, -3)], 1, '#8a7c5a', { op: 0.7 });
    const sc = lp(w0, w1, 0.62, 3);
    f.line([sc, add(sc, [-2, 10]), add(sc, [1, 16])], 1.2, '#4a3a2a');
    f.part(ell(add(sc, [-1, 11]), 5, 4.4, 0.2, 10), { fill: P.wax, shade: 0.4, inkW: 1 });
  }

  // ================= PATH KIT on the belt (drawn before the guige, the crossbow and the arms, which pass in front)
  if (INQ) {
    f.bone('pelvis');
    // the scapular's front hangs on below the belt over the coat's skirts to the knee, its foot worked with the door
    const fv = [0.8, 1.05, 1.3, 1.52];
    const fL = fv.map(v => onChest(coatP, -0.5, v, 1.06)), fR = fv.map(v => onChest(coatP, 0.44, v, 1.06));
    f.part([...fL, ...fR.slice().reverse()], { fill: '#1e1a18', shade: 0.35, tex: T('weave'), texOp: 0.4 });
    f.line(fL, 1.6, P.goldD, { op: 0.85 }); f.line(fR, 1.6, P.goldD, { op: 0.85 }); f.line([fL[3], fR[3]], 2.2, P.goldD);
    for (let i = 0; i < 7; i++) { const q = lerp(fL[3], fR[3], (i + 0.5) / 7); f.line([q, add(q, [0, 5 + f.r() * 3])], 1, P.goldD, { op: 0.9 }); }
    const fc = lerp(lerp(fL[2], fR[2], 0.5), lerp(fL[3], fR[3], 0.5), 0.4);
    doorBadge(q => add(fc, [q[0] * 1.6 * 0.8, q[1] * 1.6]));
    { const M = q => add(fc, [q[0] * 1.6 * 0.8, q[1] * 1.6]); f.flat([[-6.5, -1], [-2, -8], [1, -4], [-1, 6], [-6.5, 10]].map(M), P.tarnish, { op: 0.55 }); f.flat([[1, 2], [5, 4], [4, 12], [0, 10]].map(M), '#3a3020', { op: 0.5 }); f.scratches(M([0, 0]), 10, 4, '#2a2218'); }   // worn and tarnished, the gold rubbed through
    // a GIRDLE BOOK at the right hip: his book of offices, bound in black with a long leather tail knotted round the
    // belt, hanging upside down so it can be swung up and read; brass corners and clasp
    const g0 = onBody(coatP, -88, bv, bv, 1.06), bk0 = add(g0, [-8, W(0.62)]);
    f.part([add(g0, [-4, 2]), add(g0, [4, 2]), add(bk0, [6, -2]), add(bk0, [-6, -2])], { fill: '#5a4636', shade: 0.4, inkW: 1.1, tex: T('mottle'), texOp: 0.4 });   // the leather tail, 40 px, from the knot to the book
    f.part([add(g0, [-8, -8]), add(g0, [8, -7]), add(g0, [9, 7]), add(g0, [-7, 8])], { fill: '#5a4636', shade: 0.4, inkW: 1.2 });   // the tail knotted round the girdle
    f.line([add(g0, [-3, 3]), add(bk0, [-2, -3])], 1, '#8a6e56', { op: 0.8 });
    f.line([add(g0, [-6, -2]), add(g0, [6, 3])], 1.2, '#4a3f38'); f.line([add(g0, [6, 4]), add(g0, [11, 14])], 3.4, '#2e2622');   // the knot's end
    const bkF = frame(bk0, Math.PI / 2 + 0.06, 1);   // 20 x 14 cm, hanging upside down
    f.part(bkF([[0, -27], [76, -28], [78, 25], [0, 27]]), { fill: '#221c19', shade: 0.4, inkW: 1.5, tex: T('mottle'), texOp: 0.4, sharp: true });
    f.part(bkF([[76, -28], [84, -24], [85, 21], [78, 25]]), { fill: '#d4c7a4', shade: 0.4, inkW: 1.1, sharp: true });   // the page edges
    for (const [x, y] of [[6, -21], [6, 21], [70, -22], [70, 19]]) f.part(bkF([[x - 6, y - 5], [x + 6, y - 5], [x + 6, y + 5], [x - 6, y + 5]]), { fill: P.gold, shade: 0.4, inkW: 0.9, sharp: true, cast: false });
    f.line(bkF([[38, -27], [38, -12]]), 3, P.goldD); f.line(bkF([[38, 25], [38, 12]]), 3, P.goldD);
    f.part(bkF([[30, -6], [46, -6], [46, 6], [30, 6]]), { fill: P.goldD, shade: 0.3, inkW: 0.9, sharp: true, cast: false });   // the clasp
    f.line(bkF([[3, -25], [74, -26]]), 1.4, '#4a3f38', { op: 0.9 });
    f.part(bkF([[2, 27], [78, 25], [80, 31], [4, 33]]), { fill: '#d4c7a4', shade: 0.4, inkW: 1, sharp: true });   // the page block's thickness down its side
    for (let i = 1; i < 4; i++) f.line(bkF([[4 + i * 18, 28], [5 + i * 18, 32]]), 0.8, '#8a7c5a');
    // two more writs of accusation, sealed, tucked behind the first at the left hip
    for (const [th, dx] of [[60, -4], [70, 8], [80, 2]]) { const w0 = onBody(coatP, th, bv + 0.02, bv, 1.09), w1 = add(w0, [dx, W(0.8)]);   // three writs hung at the scapular's edge, at the left hip, seals out
      f.part(limb(w0, w1, 8, 8, { steps: 4, capK: 0.6 }), { fill: '#c4b694', shade: 0.4, inkW: 1.1 });
      f.line([lp(w0, w1, 0.75, 3), add(lp(w0, w1, 0.75, 3), [2, 9])], 1.2, '#4a3a2a'); f.part(ell(add(lp(w0, w1, 0.75, 3), [2, 13]), 5, 4.4, 0.2, 10), { fill: P.wax, shade: 0.4, inkW: 1 }); }
  }
  if (PYRE) {
    f.bone('pelvis');
    // a FIRE POT: a brass censer, the church's thurible put to new use, hung on three chains from the belt at the right
    // hip front; coals glow through the slits in its lid, smoke threads up. The bowl's slits are short bars (no holes)
    const c0 = onBody(coatP, -90, bv, bv, 1.06), Z = 1.8, cc = add(c0, [-4, W(1.25)]), z = (x, y) => add(cc, [x * Z, y * Z]);
    const ring = add(c0, [-3, W(0.32)]);
    f.line([c0, ring], 2.2, '#6f6a5a'); f.part(ell(ring, 4, 4, 0, 8), { fill: P.goldD, shade: 0.4, inkW: 1, cast: false });   // hook and ring
    for (const dx of [-12, 0, 12]) { const e = z(dx, -15); f.line([ring, e], 1.6, '#3a3528'); f.line([ring, e], 0.9, '#9a926e', { op: 0.8 }); }
    f.part([z(-13, -15), z(-10, -24), z(-4, -30), z(0, -31, 1), z(4, -30), z(10, -24), z(13, -15)], { fill: '#3a2e1e', shade: 0.45, inkW: 1.2, noHatch: true });   // the domed lid, sooted
    f.line([z(-13, -15), z(-10, -24), z(-4, -30)], 1.4, P.gold, { op: 0.8 });   // brass showing on the lid's edge
    for (const x of [-7, 0, 7]) { f.line([z(x * 0.75, -25), z(x, -17)], 3.4, '#1a120c'); f.line([z(x * 0.75, -24), z(x, -18)], 1.8, '#f0a040'); }   // its slits, coals glowing through
    f.part([z(-14, -15), z(14, -15), z(12, -2), z(5, 6, 1), z(-5, 6, 1), z(-12, -2)], { fill: '#2e2418', shade: 0.4, inkW: 1.3, noHatch: true });   // the bowl, sooted near-black
    f.line([z(-14, -15), z(14, -15)], 3.4, P.gold); f.line([z(-13, -16), z(2, -16.5)], 1.2, P.goldL, { op: 0.85 });   // light only on the rim
    f.flat([z(-12, -12), z(12, -12), z(10, 0), z(4, 5), z(-4, 5), z(-10, 0)], '#0d0a09', { op: 0.35 });
    f.part([z(-4, 6), z(4, 6), z(5, 11), z(-5, 11)], { fill: P.gold, shade: 0.4, inkW: 1, sharp: true });
    f.flat(ell(z(0, -22), 16 * Z, 9 * Z, 0, 12), '#ff9a3c', { op: 0.14, blend: 'screen' });
    const sm = z(0, -31); f.line([sm, add(sm, [5, -16]), add(sm, [-4, -34]), add(sm, [6, -54]), add(sm, [-2, -74])], 3.4, '#8d8781', { op: 0.35 });
    // a leather water costrel slung at the left hip, for putting out what he lights (and holy water for the bolts)
    const k0 = onBody(coatP, 34, 1.24, 0.92, 1.1);
    f.part([add(k0, [-14, -10]), add(k0, [12, -12]), add(k0, [16, 8]), add(k0, [8, 22, 1]), add(k0, [-10, 22, 1]), add(k0, [-17, 6])], { fill: '#4a3626', shade: 0.45, tex: T('mottle'), texOp: 0.5, inkW: 1.2 });
    f.stitches([add(k0, [-15, 4]), add(k0, [-8, 20]), add(k0, [8, 20]), add(k0, [15, 6])], '#8a6a4a', 0.9);
    f.part([add(k0, [-3, -18]), add(k0, [3, -18]), add(k0, [3, -11]), add(k0, [-3, -11])], { fill: '#6a5038', shade: 0.4, inkW: 0.9, sharp: true });
    f.line([add(k0, [-14, -8]), onBody(coatP, 26, bv, bv, 1.04)], 2.4, P.leather); f.line([add(k0, [12, -10]), onBody(coatP, 44, bv, bv, 1.04)], 2.4, P.leather);
  }

  // ================= THE PAVISE'S GUIGE STRAP: from its top behind the right shoulder, over the shoulder (under the
  // cape), across the chest to the left hip and round behind
  f.bone('torso');
  if (!INQ) { const sp = [[-118, -0.02, 0.06], [-96, -0.08, 0.06], [-76, -0.06, 0.06], [-60, 0.02, 0.06]]; for (let i = 1; i <= 12; i++) { const t = i / 12; sp.push([-60 + 125 * t, 0.02 + 0.8 * t, 0.02 + 0.8 * t]); }
    const vis = [add(PAVTOP, [0, 6]), ...sp.filter(([th]) => seen(th)).map(([th, v, vW]) => onBody(coatP, th, v, vW, 1.05))];
    f.line(vis, 12, '#1c140f'); f.line(vis, 9.5, P.leatherL); f.line(vis.map(q => add(q, [0, -2.5])), 1.4, mix(P.leatherL, '#fff', 0.25), { op: 0.8 });
    f.stitches(vis.map(q => add(q, [0, 2])), '#2a1d14', 0.8);
    f.part([add(PAVTOP, [-8, -10]), add(PAVTOP, [8, -10]), add(PAVTOP, [8, 8]), add(PAVTOP, [-8, 8])], { fill: '#55585c', shade: 0.45, inkW: 1.2, sharp: true }); f.rivet(add(PAVTOP, [-4, -5]), 1.8, '#9aa0a6'); f.rivet(add(PAVTOP, [4, 3]), 1.8, '#9aa0a6');   // riveted plate on the pavise
    const bq = onBody(coatP, 10, 0.5, 0.5, 1.06);   // its buckle, on the chest where it can be reached
    f.part([add(bq, [-7, -8]), add(bq, [7, -8]), add(bq, [7, 8]), add(bq, [-7, 8])], { fill: P.goldD, shade: 0.4, inkW: 1.1, sharp: true });
    f.line([add(bq, [-3.5, -4.5]), add(bq, [3.5, -4.5]), add(bq, [3.5, 4.5]), add(bq, [-3.5, 4.5]), add(bq, [-3.5, -4.5])], 1, '#1a1a1a', { straight: true }); }

  if (ARB) {
    // ARBALESTER: a BANDOLIER of heavy quarrels from the LEFT shoulder (at the chest's front edge) across the chest to
    // the right hip, crossing over the guige; each quarrel in its own loop, heads up, square bodkins catching the light
    const bp2 = []; for (let i = 0; i <= 14; i++) { const t = i / 14; bp2.push([62 - 168 * t, 0.02 + 0.86 * t, 0.06 + 0.82 * t]); }
    const vis2 = bp2.filter(([th]) => seen(th)).map(([th, v, vW]) => onBody(coatP, th, v, vW, 1.07));
    f.line(vis2, 14, '#1c140f'); f.line(vis2, 11.5, '#4a3626'); f.line(vis2.map(q => add(q, [0, -3])), 1.2, mix('#4a3626', '#fff', 0.3), { op: 0.8 });
    // five heavy quarrels, spaced out: shaft through a loop, fletching below the strap, square bodkin above
    const nq = 5, idx = [...Array(nq)].map((_, k) => Math.round(1 + k * (vis2.length - 3) / (nq - 1)));
    for (const i of idx) {
      const q = vis2[i], u = E.norm([-0.25, -1]), un = [-u[1], u[0]], tp = add(q, mul(u, 24)), tl = add(q, mul(u, -18));
      f.line([tl, tp], 5.4, INK); f.line([tl, tp], 3.6, '#4a3626'); f.line([add(tl, mul(un, -1)), add(tp, mul(un, -1))], 1, '#7a5e46', { op: 0.8 });
      f.part([add(tp, mul(un, -4)), add(tp, mul(un, 4)), add(add(tp, mul(un, 4)), mul(u, 9)), add(add(tp, mul(un, 2)), mul(u, 14)), add(add(tp, mul(un, -2)), mul(u, 14)), add(add(tp, mul(un, -4)), mul(u, 9))], { fill: P.silver, shade: 0.25, inkW: 1.1, noHatch: true, sharp: true });   // a square bodkin
      f.line([add(add(tp, mul(un, -3)), mul(u, 2)), add(add(tp, mul(un, -2)), mul(u, 12))], 1.2, '#ffffff', { op: 0.8 });
      f.line([add(q, mul(un, -7)), add(q, mul(un, 7))], 3.2, INK);
    }
  }

  // ================= HOOD (back): the soot-grey hood behind his head and neck, falling into the cape
  f.bone('head');
  const hood = frame(add(HC, [0, 2]), 0.06, HH);
  if (BASE) f.part(hood([[-0.28, -0.58], [0.08, -0.62], [0.3, -0.5], [0.42, -0.2], [0.36, 0.2], [0.36, 0.62], [-0.1, 0.78], [-0.46, 0.62], [-0.56, 0.2], [-0.52, -0.24]]), { fill: P.woolD, tex: T('weave'), texOp: 0.45, shade: 0.45 });
  if (PYRE) {   // the hood UP, close over the skull; its short tail (liripipe) drops from the back of the crown to the nape
    f.part(hood([[-0.3, -0.62], [-0.52, -0.6], [-0.7, -0.44], [-0.78, -0.16], [-0.78, 0.2], [-0.74, 0.36], [-0.65, 0.35], [-0.64, 0.16], [-0.62, -0.1], [-0.52, -0.28], [-0.36, -0.34]]), { fill: PH, tex: T('weave'), texOp: 0.45, shade: 0.45 });
    f.line(hood([[-0.78, 0.22], [-0.7, 0.25], [-0.63, 0.22]]), 2, INK, { op: 0.8 });   // tied off near its end
  }
  if (ARB) f.part(hood([[-0.3, -0.3], [0.3, -0.3], [0.4, 0.2], [0.38, 0.66], [-0.1, 0.82], [-0.5, 0.66], [-0.58, 0.2], [-0.5, -0.24]]), { fill: mix(P.mail, '#000', 0.25), tex: T('mail'), texOp: 0.85, hatch: false });   // the aventail behind the neck

  // ================= THE CROSSBOW
  f.bone('crossbow');
  const prodArm = sg => {
    // a flat steel bar of nearly even width (we see its 4 cm face), bowed back by the draw; blunt tips with a nock and
    // the string's loop over each; lit softly down its middle (no bevel: it is not a blade)
    const A = [PR, lerp(PR, pMid(sg), 0.5), pMid(sg), lerp(pMid(sg), pTip(sg), 0.5), pTip(sg)], tw = (sg < 0 ? [20, 23, 24, 21, 16] : [17, 15, 12.5, 10, 8]).map(x => x * (ARB ? 1.3 : 1)), up = E.norm(add([0, -1], mul(cb, 0.35)));
    const top = A.map((q, i) => add(q, mul(up, tw[i] / 2))), bot = A.map((q, i) => add(q, mul(up, -tw[i] / 2)));
    // shaded as a FLAT BAR: the lit face above, a narrow darker edge below, a hard line between; square blunt ends
    f.part([...top, [...top[4], 1], [...bot[4], 1], ...bot.slice(0, 4).reverse()], { fill: '#7f868d', shade: 0.08, inkW: 1.6, noHatch: true, hatch: false, k: 0.6 });
    const brk = A.map((q, i) => add(q, mul(up, -tw[i] * 0.18)));
    f.flat([...brk, ...bot.slice().reverse()], '#3d4248', { op: 0.95 }); f.line(A.slice(0, 5).map((q, i) => add(q, mul(up, tw[i] * 0.14))), 1.2, '#5c636a', { op: 0.8 });   // the bar's edge underneath, and its forged flat
    f.line(brk, 1.3, '#2e3236', { op: 0.9 });
    f.line(top.slice(0, 4).map((q, i) => add(q, mul(up, -1.6))), 1.4, '#d9dee2', { op: 0.95 });   // light along the face's top edge
    const tp = pTip(sg), dd = E.norm(sub(A[4], A[3])), nn = [-dd[1], dd[0]];
    f.flat([add(tp, mul(up, tw[4] / 2)), add(add(tp, mul(up, tw[4] * 0.1)), mul(dd, -5)), add(tp, mul(up, -tw[4] * 0.1))], INK);   // the nock, cut into the tip
    f.line([add(add(tp, mul(dd, -3)), mul(up, tw[4] / 2 + 1)), add(add(tp, mul(dd, -6)), mul(up, 0)), add(add(tp, mul(dd, -3)), mul(up, -tw[4] / 2 - 1))], 4.6, INK); f.line([add(add(tp, mul(dd, -3)), mul(up, tw[4] / 2 + 1)), add(add(tp, mul(dd, -6)), mul(up, 0)), add(add(tp, mul(dd, -3)), mul(up, -tw[4] / 2 - 1))], 3, '#eee3c4');   // the string's loop, round the tip
  };
  // the bowstring: thick whipped hemp, waxed, the whipping showing as slanted turns
  const cord = (a, b, k) => { const u = E.norm(sub(b, a)), n = [-u[1], u[0]], L0 = E.len(sub(b, a)); f.line([a, b], 6.6, INK, { straight: true }); f.line([a, b], 4.2, mix('#e2d6b4', '#000', 1 - k), { straight: true }); for (let x = 3; x < L0 - 2; x += 4) { const q = add(a, mul(u, x)); f.line([add(q, mul(n, -2)), add(add(q, mul(n, 2)), mul(u, 2))], 1, '#8a7a56', { op: 0.85, straight: true }); } f.line([add(a, mul(n, u[0] > 0 ? -1.2 : 1.2)), add(b, mul(n, u[0] > 0 ? -1.2 : 1.2))], 1, '#fff8e2', { op: 0.75, straight: true }); };
  // the far prod arm and its string: behind the tiller
  cord(pTip(1), NUT, 0.88);
  prodArm(1);
  { // the stirrup: a closed iron D-loop (12 cm across, 16 cm long) lying across in the tiller's plane, so its width shows
    // at 0.57; riveted to the tiller's nose, a crossbar for the foot at its far end
    const lw = 0.36 * h * S35, endC = add(STIR, mul(cb, 2));
    const nearB = [add(PR, [-lw * 0.45, 2]), add(lerp(PR, STIR, 0.45), [-lw, 0]), add(STIR, [-lw * 0.8, 0])], farB = [add(PR, [lw * 0.45, 2]), add(lerp(PR, STIR, 0.45), [lw, 0]), add(STIR, [lw * 0.8, 0])];
    const arc = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; arc.push(add(add(STIR, [-Math.cos(a) * lw * 0.8, 0]), mul(cb, Math.sin(a) * 9))); }   // the rounded iron end, a broad tread
    f.line(farB, 7.5, INK); f.line(farB, 5, '#5a5f64');   // the far bar, behind
    f.line(arc, 11, INK); f.line(arc, 7.5, '#5a5e63'); f.line(arc.slice(1, 6).map(q => add(q, mul(cb, -2))), 1.2, P.steelL, { op: 0.8 });
    f.line(nearB, 7.5, INK); f.line(nearB, 5, '#62676c'); f.line(nearB, 1.2, P.steelL, { op: 0.85 });
  }
  // the stirrup, the tiller, the nut, the trigger lever, the bolt, the beads
  const TF = frame(BT, cA, 1), TL = E.len(sub(PR, BT));
  f.part(TF([[-6, -8], [TL * 0.3, -9], [TL * 0.55, -8], [TL + 8, -7.5], [TL + 8, 6], [TL * 0.55, 7], [TL * 0.36, 11], [TL * 0.2, 15, 1], [TL * 0.06, 16], [-6, 13]].map(q => [q[0], q[1] > 0 ? q[1] * TK : q[1] * 1.15])), { fill: P.wood, tex: T('wood'), texOp: 0.3, shade: 0.35, inkW: 1.6, noHatch: true, hatch: false });
  for (const [y0, y1, o] of [[-4, -3, 0.5], [3, 2, 0.4], [9, 6, 0.35]]) f.line(TF([[10, y0 * (y0 > 0 ? TK : 1)], [TL * 0.5, (y0 + y1) / 2 * (y0 > 0 ? TK : 1)], [TL, y1 * (y1 > 0 ? TK * 0.6 : 1)]]), 1, mix(P.wood, '#000', 0.35), { op: o });   // grain
  f.line(TF([[6, 1], [TL * 0.5, 0], [TL, -1]]), 1, P.woodL, { op: 0.6 }); f.line(TF([[20, 6 * TK], [TL * 0.4, 4 * TK]]), 1, P.woodL, { op: 0.45 });   // long grain
  f.line(TF([[0, -6.5], [TL + 6, -6]]), 1.6, P.woodL, { op: 0.85, straight: true });
  f.line(TF([[TL * 0.25, 13 * TK], [TL * 0.45, 8 * TK], [TL + 4, 4 * TK]]), 1.2, mix(P.wood, '#000', 0.4), { op: 0.7 });   // the belly's lower edge in shadow
  f.part(TF([[-8, -9.5], [2, -9.5], [2, 13 * TK], [-8, 12 * TK]]), { fill: '#2a2420', shade: 0.4, inkW: 1.2, sharp: true });   // horn butt plate
  // the lashing (bridle) that holds the prod in the tiller's front
  for (let i = 0; i < 7; i++) { f.line(TF([[TL - 22 + i * 4.4, -9.5], [TL - 18 + i * 4.4, 7 * TK]]), 3.6, '#3a3020'); f.line(TF([[TL - 22 + i * 4.4, -9.5], [TL - 18 + i * 4.4, 7 * TK]]), 2.4, '#cbbd98'); }   // the heavy hemp bridle
  // the nut (a horn wheel in the tiller), the string on it, and the bolt in the groove ahead of it, silvered head forward
  const nutL = E.len(sub(NUT, BT));
  if (ARB) { f.part(TF([[nutL - 26, -9], [nutL + 16, -9], [nutL + 16, 9], [nutL - 26, 9]]), { fill: P.steel, shade: 0.45, inkW: 1.2, sharp: true, noHatch: true }); for (const x of [nutL - 20, nutL + 10]) { f.rivet(TF([[x, -5]])[0], 1.8, '#a3a9ae'); f.rivet(TF([[x, 5]])[0], 1.8, '#a3a9ae'); } f.line(TF([[nutL - 24, -7.5], [nutL + 14, -7.5]]), 1.2, P.steelL, { op: 0.8 }); }   // steel side plates for the heavier lock
  f.part(TF(ell([nutL, -6], 8, 6, 0, 10)), { fill: '#d2c6a8', shade: 0.4, inkW: 1.2 });
  const BE = nutL + 1.25 * h * fs + (PYRE ? 12 : -6);   // the bolt: 1.25h of it ahead of the nut, its head just short of the stirrup's tread
  f.line(TF([[nutL + 2, -11], [BE - 12, -11]]), 7, '#1c1410'); f.line(TF([[nutL + 2, -11], [BE - 12, -11]]), 5, '#6a5240'); f.line(TF([[nutL + 4, -12.5], [BE - 14, -12.5]]), 1.2, '#a58a6a', { op: 0.85 });
  if (PYRE) {   // a pitch-soaked fire bolt: tow bound round the head, a coal in it glowing, a thread of smoke
    f.part(TF([[BE - 26, -16], [BE - 18, -19], [BE - 6, -18], [BE, -11], [BE - 6, -4], [BE - 18, -3], [BE - 26, -6]]), { fill: '#16110d', shade: 0.4, inkW: 1.2, tex: T('mottle'), texOp: 0.5 });   // pitch-black tow, 16 x 10 px
    for (const x of [BE - 21, BE - 11]) f.line(TF([[x, -18.5], [x + 2, -3.5]]), 1, '#8a8e92', { op: 0.9 });
    f.flat(TF(ell([BE - 13, -13], 6, 4, 0, 10)), '#d9822b', { op: 0.95 }); f.flat(TF(ell([BE - 13, -13.5], 3, 2, 0, 8)), '#ffd27a');   // the coal in it
    f.flat(TF(ell([BE - 13, -12], 14, 10, 0, 12)), '#ff9a3c', { op: 0.12, blend: 'screen' });
    f.part(TF([[BE - 1, -14], [BE + 11, -11], [BE - 1, -8]]), { fill: P.silver, shade: 0.3, inkW: 1, noHatch: true, sharp: true });
    const sm = TF([[BE - 13, -18]])[0]; f.line([sm, add(sm, [-3, -12]), add(sm, [3, -24]), add(sm, [-2, -38]), add(sm, [4, -50])], 3, '#8d8781', { op: 0.42 });
  } else {
    f.part(TF([[BE - 16, -17], [BE + 10 + (ARB ? 3 : 0), -11], [BE - 16, -5]]), { fill: P.silver, shade: 0.25, inkW: 1.2, noHatch: true, sharp: true });
    f.line(TF([[BE - 15, -15], [BE + 6, -11.4]]), 1.5, '#ffffff', { op: 0.95 });
  }
  f.part(TF([[nutL + 6, -10], [nutL + 26, -14], [nutL + 28, -10], [nutL + 26, -7]]), { fill: '#b7a98a', shade: 0.35, inkW: 0.8, cast: false });   // its vanes
  // the long trigger lever under the stock, from the nut back under the right hand
  f.line(TF([[nutL - 6, 6.5 * TK + 1], [nutL - 60, 8.5 * TK + 1], [nutL - 110, 11 * TK]]), 4.2, '#2a2c2f'); f.line(TF([[nutL - 8, 6.5 * TK + 0.5], [nutL - 60, 8.5 * TK + 0.5], [nutL - 106, 11 * TK - 0.5]]), 1.1, P.steelL, { op: 0.55 });
  // THE STOCK'S FURNITURE differs by path (Cole, 2026-12-16: the crossbow itself changes with the path too)
  const beads = (n, hang) => {   // his beads wound round the fore-end, and (hang) a loop of them falling below it
    for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) { const x = nutL + 30 + k * 10 + i * 2, y = -8 + i * (8 + 7 * TK) / 5; f.part(TF(ell([x, y], 3, 3, 0, 8)), { fill: i % 2 ? '#bfae88' : '#d8cba8', shade: 0.4, inkW: 0.8, cast: false }); }
    const bh = TF([[nutL + 48, 7 * TK]])[0], L2 = hang || 2, end = add(bh, [2, 5 + L2 * 6]);
    for (let i = 0; i < L2; i++) f.part(ell(add(bh, [Math.sin(i * 0.5) * 2, 5 + i * 6]), 2.6, 2.6, 0, 6), { fill: '#d8cba8', shade: 0.4, inkW: 0.7, cast: false });
    return end;
  };
  if (BASE) {
    // church work: a tarnished gold inlay down the stock; his beads wound three times, a small worn medal hanging
    f.line(TF([[18, 4], [TL * 0.5, 2]]), 1.4, P.gold, { op: 0.7 }); f.line(TF([[30, 4.5], [TL * 0.35, 3.5]]), 2, P.tarnish, { op: 0.4 });
    const tg = beads(3, 2); f.part([add(tg, [-4, 0]), add(tg, [-4, 7]), add(tg, [0, 11]), add(tg, [4, 7]), add(tg, [4, 0])], { fill: P.gold, shade: 0.4, inkW: 0.9 });
  } else if (ARB) {
    // a soldier's bow: no church work. Iron bands strap the stock, a steel trunnion pin takes the cranequin's cord loop,
    // and a row of kill tallies is cut in the butt
    for (const x of [TL * 0.12, TL * 0.42, TL * 0.82]) { const yb = x < TL * 0.3 ? 15 * TK : x < TL * 0.6 ? 9 * TK : 6 * TK; f.part(TF([[x - 4, -10], [x + 4, -10], [x + 4, yb], [x - 4, yb]]), { fill: '#4c5055', shade: 0.45, inkW: 1.1, sharp: true, noHatch: true }); f.rivet(TF([[x, -3]])[0], 1.8, '#a3a9ae'); f.rivet(TF([[x, yb * 0.6]])[0], 1.8, '#a3a9ae'); }
    for (const x of [TL * 0.22, TL * 0.62]) { f.part(TF(ell([x, 2], 5, 5, 0, 8)), { fill: '#62666b', shade: 0.4, inkW: 1.1, noHatch: true }); f.rivet(TF([[x, 2]])[0], 1.6, '#c8ccd0'); }   // the trunnion pins (plain studs, no hole)
    for (let i = 0; i < 7; i++) f.line(TF([[8 + i * 4, -8], [9 + i * 4, -3]]), 1.2, '#1a120c', { op: 0.9 });
  } else if (INQ) {
    // the religious bow: gold inlay, a long rosary wound and falling in a loop, its pendant a pewter abbey-door
    // reliquary; a prayer strip wound round the butt end, sealed in wax
    f.line(TF([[18, 4], [TL * 0.7, 2]]), 1.8, P.gold, { op: 0.8 }); f.line(TF([[30, 4.5], [TL * 0.55, 3.5]]), 2.4, P.tarnish, { op: 0.45 });
    for (let k = 0; k < 4; k++) f.flat(TF([[TL * 0.2 + k * 26, 3], [TL * 0.2 + k * 26 + 6, -1], [TL * 0.2 + k * 26 + 12, 3], [TL * 0.2 + k * 26 + 6, 7]]), P.gold, { op: 0.8 });   // inlaid gold lozenges
    const rc = beads(4, 7);
    { const M = q => add(rc, [q[0] * 1.15, q[1] * 1.05 + 16]);
      f.part([[-10, 14, 1], [-10, -2], [-7.5, -11], [0, -15], [7.5, -11], [10, -2], [10, 14, 1]].map(M), { fill: '#5a5852', shade: 0.35, inkW: 1.2, cast: false });   // the arch moulding
      f.part([[-7, 13, 1], [-7, -1], [-5.4, -8], [0, -11], [5.4, -8], [7, -1], [7, 13, 1]].map(M), { fill: P.gold, shade: 0.3, inkW: 0.9, cast: false });   // the two leaves, tarnished gold like his other doors
      f.line([[0, -11], [0, 13]].map(M), 1.8, '#2a2620');   // the seam between them
      for (const y of [-3, 7]) { f.line([[-7, y], [-2, y]].map(M), 1.9, '#2a2620'); f.line([[2, y], [7, y]].map(M), 1.9, '#2a2620'); }   // hinge straps
      f.line([[1.6, 3], [3.2, 4.6], [1.6, 6.2]].map(M), 1.1, '#2a2620');   // the ring pull (an open ring, half shown)
      f.flat([[-10, 14], [-7, 13], [-7, -1], [-10, -2]].map(M), '#2a2620', { op: 0.45 }); f.flat([[3, -9], [7, -1], [7, 10], [4, 4]].map(M), P.tarnish, { op: 0.6 }); f.flat([[-7, 4], [-3, 2], [-2, 12], [-7, 12]].map(M), P.tarnish, { op: 0.5 });   // tarnish in the recesses
      f.part([[-12, 14], [12, 14], [12, 17], [-12, 17]].map(M), { fill: P.goldD, shade: 0.3, inkW: 1, cast: false, sharp: true }); }
    f.flat([add(rc, [3, 3]), add(rc, [7, 10]), add(rc, [7, 22])], P.goldD, { op: 0.6 });
    const ps0 = TF([[TL * 0.2, -9]])[0];
    f.part(TF([[TL * 0.05, -11], [TL * 0.13, -11], [TL * 0.13, 13 * TK], [TL * 0.05, 13 * TK]]), { fill: '#d4c7a4', shade: 0.35, inkW: 1, tex: T('weave'), texOp: 0.25 });
    for (let k = 0; k < 4; k++) f.line(TF([[TL * 0.06, -6 + k * 7], [TL * 0.12, -4 + k * 7]]), 0.8, '#5a4a3a', { op: 0.7 });   // lines of the prayer
    f.part(ell(TF([[TL * 0.09, 12 * TK + 4]])[0], 5, 4.4, 0.2, 10), { fill: P.wax, shade: 0.4, inkW: 1 });
  } else if (PYRE) {
    // a fire-bow: the fore-end charred black from lit bolts, a bundle of spare pitch-soaked tow tied under it, and a
    // fire steel (a C-shaped striker) hanging from the nut on a thong
    f.flat(TF([[TL * 0.62, -8], [TL + 8, -7.5], [TL + 8, 6 * TK], [TL * 0.62, 7 * TK]]), '#0d0a09', { op: 0.45 });
    for (let i = 0; i < 5; i++) f.line(TF([[TL * 0.66 + i * 14, -6], [TL * 0.66 + i * 14 + 6, 4]]), 1, '#6a4a2a', { op: 0.6 });
    const tw0 = TF([[TL - 40, 7 * TK + 10]])[0];
    f.part(ell(tw0, 18, 8, cA, 12), { fill: '#3a2c20', shade: 0.4, inkW: 1.1, tex: T('mottle'), texOp: 0.6 });
    for (const dx of [-8, 6]) f.line([add(tw0, rot([dx, -9], cA)), add(tw0, rot([dx, 9], cA))], 1.6, '#8a8e92');
    f.line([TF([[TL - 46, 6 * TK]])[0], add(tw0, rot([-6, -7], cA))], 1.6, P.leather);
    const fs0 = TF([[nutL - 4, 7 * TK]])[0], fs1 = add(fs0, [2, 18]);
    f.line([fs0, add(fs1, [-9, 4]), add(fs1, [-6, 8]), add(fs1, [-11, 6])], 1.8, P.leather);   // the thong, looped through one curl
    f.line([add(fs1, [-8, 2]), add(fs1, [-10, 8]), add(fs1, [-6, 12]), add(fs1, [6, 12]), add(fs1, [10, 8]), add(fs1, [8, 2])], 4.6, INK); f.line([add(fs1, [-8, 2]), add(fs1, [-10, 8]), add(fs1, [-6, 12]), add(fs1, [6, 12]), add(fs1, [10, 8]), add(fs1, [8, 2])], 2.8, '#3a3d40');
  }
  // the far (left) fist under the fore-end
  f.bone('hand_f');
  {
    const X0 = E.len(sub(at(HXa), BT));
    const gl = P.leather, gd = mix(gl, '#000', 0.4), gL = mix(gl, '#fff', 0.3);
    f.part(TF([[X0 - 24, 16], [X0 - 8, 15], [X0 + 14, 15], [X0 + 18, 22], [X0 + 10, 32], [X0 - 10, 33], [X0 - 26, 27]]), { fill: gl, shade: 0.45, inkW: 1.3, tex: T('mottle'), texOp: 0.4 });   // the palm and heel of the hand under the tiller
    for (let i = 0; i < 4; i++) {   // fingers curling up over the near face of the tiller, index foremost
      const x = X0 + 11 - i * 7.2, fl = [[x - 3.2, 24], [x - 3.6, 15], [x - 2.4, 8.5], [x + 0.6, 7], [x + 3.2, 9], [x + 3.4, 16], [x + 3.2, 24]];
      f.part(TF(fl), { fill: i === 0 ? gl : mix(gl, '#000', 0.08 * i), shade: 0.45, inkW: 1.1, cast: false });
      f.line(TF([[x - 1.8, 7], [x + 1.6, 5.8]]), 1, gL, { op: 0.7 });
      f.line(TF([[x - 3, 14], [x + 3, 14]]), 0.8, gd, { op: 0.7 });
    }
    f.part(TF([[X0 - 28, 18], [X0 - 22, 14], [X0 - 22, 34], [X0 - 30, 32]]), { fill: mix(gl, '#000', 0.15), shade: 0.4, inkW: 1.1, cast: false });   // the glove's cuff
  }
  // the near prod arm, toward us, and its string to the nut: in front of the tiller and the hand
  f.bone('crossbow');
  for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) { const b0 = add(PR, [sg * (8 + k * 3.4), -12 + k]), b1 = add(PR, [sg * (4 + k * 3.4), 12 + k]); f.line([b0, b1], 3.6, '#3a3020'); f.line([b0, b1], 2.4, '#cbbd98', { op: 0.95 }); }   // the cord bridle binding the prod in each side of the hub
  prodArm(-1); cord(pTip(-1), NUT, 1);   // the string, drawn back from the tip to the nut under the bow, on the side toward us
  const BS = ARB ? 1.4 : 1; for (let i = 0; i < (ARB ? 8 : 6); i++) { const q0 = add(PR, [(-12 + i * 4.6) * BS, -12 * BS]), q1 = add(PR, [(-8 + i * 4.6) * BS, 14 * BS]); f.line([q0, q1], 4.2, '#3a3020'); f.line([q0, q1], 2.8, '#cbbd98'); }   // the bridle wrapped over the prod's middle where it passes through the nose

  // ================= NEAR (RIGHT) ARM: the coat sleeve, the bracer; the forearm along the side of the stock
  { const i0 = f.out.length; sleeve(SN, EN, WN, COAT, ARB ? 1.18 : 1.06); const body = f.out.splice(i0).join('\n');
    f.bone('upperarm_n'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EN, E.norm(sub(SN, EN)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); }
    f.bone('forearm_n'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EN, E.norm(sub(WN, EN)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); } }
  if (PYRE) {   // a coil of slow match wound three times round the near forearm, its end smouldering
    f.bone('forearm_n');
    const d = E.norm(sub(WN, EN)), n = [-d[1], d[0]];
    // (draw the visible turns: the near side of each turn crosses the forearm; the far side is hidden behind it)
    { const runs = []; let cur = []; for (let k = 0; k <= 36; k++) { const t = k / 36, c = lerp(EN, WN, 0.4 + t * 0.42), ph = t * Math.PI * 2 * 3; const q = add(add(c, mul(n, Math.sin(ph) * W(0.19))), mul(d, Math.cos(ph) * 2)); if (Math.cos(ph) > -0.15) cur.push(q); else if (cur.length) { runs.push(cur); cur = []; } } if (cur.length) runs.push(cur);
      for (const r of runs) { f.line(r, 5.6, '#120d0a'); f.line(r, 4, '#4a3e32'); for (let k = 1; k < r.length; k += 2) f.line([add(r[k], mul(d, -1.8)), add(r[k], mul(d, 1.8))], 1, '#3a3028', { op: 0.9 }); } }
    const me = lp(EN, WN, 0.8, W(0.19)), mt = add(lp(EN, WN, 0.98, W(0.3)), [4, -10]);
    f.line([me, lerp(me, mt, 0.5), mt], 5.4, '#120d0a'); f.line([me, lerp(me, mt, 0.5), mt], 3.8, '#4a3e32'); for (let k = 1; k < 4; k++) { const q = lerp(me, mt, k / 4); f.line([add(q, [-1.5, -1.5]), add(q, [1.5, 1.5])], 1, '#7a6a58'); }   // the free end lies back over the wrist
    f.flat(ell(mt, 12, 12, 0, 12), '#ff9a3c', { op: 0.15, blend: 'screen' }); f.flat(ell(mt, 4.6, 4.6, 0, 8), '#ff9a3c'); f.flat(ell(mt, 1.6, 1.6, 0, 6), '#ffe0a0');
    f.line([mt, add(mt, [3, -8]), add(mt, [-2, -16]), add(mt, [3, -26])], 1.6, '#8d8781', { op: 0.4 });
  }
  f.bone('hand_n');
  T2.stockGrip(f, TF, E.len(sub(WN, BT)), GT[0], GT[1], WN, EN, 19, P.leather);

  // ================= SHOULDER CAPE (the hood's): soot-grey wool over both shoulders, to the upper arm at the side and
  // to the top of the chest in front, a worn gold band at its hem, closed at the throat with a tarnished clasp
  f.bone('torso');
  {
    const ad = E.norm(sub(EN, SN)), an = [-ad[1], ad[0]];
    const sideHem = lp(SN, EN, ARB ? 0.36 : 0.5), cape = [
      S.at(-0.42, -0.1), S.at(0.3, -0.1),
      onBody(coatP, 62, 0.06), onBody(coatP, 66, 0.22), onChest(coatP, 0.28, 0.33, 1.06), onChest(coatP, 0.0, INQ ? 0.44 : 0.36, 1.06), onChest(coatP, -0.3, INQ ? 0.4 : 0.33, 1.06),
      add(sideHem, mul(an, W(0.18))), add(add(sideHem, mul(an, -W(0.1))), mul(ad, 5)), add(SN, [-W(0.3), W(0.56)]), add(SN, [-W(0.3), W(0.42)]), add(SN, [-W(0.32), W(0.16)]), add(SN, [-W(0.26), -W(0.02)]), S.at(-0.56, -0.05)];   // the back of the shoulder rounds and slopes   // its back hangs plumb over the shoulder blade
    // the Arbalester wears the cervelliere's mail aventail over his shoulders instead; the Pyrewarden's hood cape is soot black
    f.part(cape, ARB ? { fill: P.mail, tex: T('mail'), texOp: 0.95, shade: 0.15, k: 0.9, hatch: false } : { fill: INQ ? '#201b1a' : PYRE ? PH : P.wool, tex: T('weave'), texOp: 0.5, shade: 0.4, maxShade: 20, k: 0.9 });
    if (!ARB) T2.clipTo(f, cape, () => { const cc = INQ ? '#322b29' : PYRE ? PH : P.wool;   // the wool falling over the shoulder's round in soft pipes
      T2.soft(f, [add(SN, [-W(0.2), W(0.02)]), add(SN, [-W(0.02), W(0.12)]), add(SN, [W(0.1), W(0.34)])], 16, mix(cc, '#fff0d8', 0.34), 0.5);
      for (const [a, b] of [[S.at(-0.46, -0.06), add(SN, [-W(0.2), W(0.56)])], [S.at(-0.3, -0.06), lerp(cape[8], cape[7], 0.4)], [S.at(-0.12, -0.05), lerp(cape[6], cape[7], 0.35)], [S.at(0.08, -0.05), cape[5]], [S.at(0.24, -0.04), cape[4]]]) T2.fold(f, [a, add(lerp(a, b, 0.5), [-2, -1]), b], 5, cc, { lit: 0.26 }); });
    if (INQ) {   // the Inquisitor's badge of office: the abbey door worked large in gold on the cape over his right shoulder
      const bc = add(lerp(SN, lp(SN, EN, 0.3), 0.5), [-W(0.06), W(0.02)]);
      doorBadge(q => add(bc, [q[0] * 1.45 * 0.82, q[1] * 1.45]));
      { const M = q => add(bc, [q[0] * 1.45 * 0.82, q[1] * 1.45]); f.flat([[-6.5, -1], [-2, -8], [1, -4], [-1, 6], [-6.5, 10]].map(M), P.tarnish, { op: 0.55 }); f.flat([[1, 2], [5, 4], [4, 12], [0, 10]].map(M), '#3a3020', { op: 0.5 }); f.scratches(M([0, 0]), 10, 4, '#2a2218'); }   // tarnished, rubbed through
    }
    const hemL = cape.slice(2, 9);
    for (const [a, b] of [[S.at(-0.3, -0.04), lerp(cape[6], cape[7], 0.5)], [S.at(0.1, -0.06), lerp(cape[4], cape[5], 0.4)]]) { f.line([a, lerp(a, b, 0.5), b], 1.6, mix(INQ ? '#221d1a' : P.wool, '#fff', 0.18), { op: 0.55 }); f.line([add(a, [3, 1]), add(lerp(a, b, 0.5), [3, 1]), add(b, [3, 0])], 1.1, INK, { op: 0.35 }); }   // soft folds
    if (ARB) { clipTo(cape, () => f.flat([...hemL.map(q => add(q, [0, -22])), ...hemL.slice().reverse().map(q => add(q, [0, 6]))], '#1a1c1e', { op: 0.3 }));   // the rings darken toward the hem (shadow over the texture, not instead of it)
      f.line(hemL, 3.2, P.leather); f.line(hemL.map(q => add(q, [0, -1.5])), 1, P.leatherL, { op: 0.8 }); }   // a thin leather binding at the edge
    else if (PYRE) { f.line(hemL, 1.2, '#6a5440', { op: 0.6 }); }
    else { f.line(hemL.map(q => add(q, [0, -2.5])), 3, P.goldD, { op: 0.85, dash: INQ ? '9 4 3 5' : undefined }); f.line(hemL.map(q => add(q, [0, -3.5])), 0.9, P.gold, { op: 0.5, dash: INQ ? '5 8' : undefined });
    f.stitches(hemL.map(q => add(q, [0, -5])), '#7a756c', 0.8); }
    f.line([S.at(-0.6, 0.04), lerp(cape[8], cape[9], 0.5)], 1.2, INK, { op: 0.35 });
    f.line([S.at(-0.2, 0.0), onChest(coatP, -0.18, 0.3)], 1.1, INK, { op: 0.3 });
    f.flat([S.at(0.1, -0.06), onBody(coatP, 55, 0.08), onBody(coatP, 62, 0.22), onChest(coatP, 0.2, 0.3)], '#141210', { op: 0.25 });
    // clasp at the throat: a small worn gold plate, square, with the door's arch pricked into it
    const cq = onChest(coatP, 0.0, 0.0, 1.1);
    if (!ARB) {
    f.part([add(cq, [-6, -6]), add(cq, [6, -6]), add(cq, [6, 6]), add(cq, [-6, 6])], { fill: P.gold, shade: 0.45, inkW: 1.1, sharp: true });
    f.flat([add(cq, [-3, 5]), add(cq, [-3, -1]), add(cq, [0, -3.5]), add(cq, [3, -1]), add(cq, [3, 5])], P.goldD, { op: 0.9 });
    f.flat([add(cq, [2, -6]), add(cq, [6, -6]), add(cq, [6, 0])], P.tarnish, { op: 0.6 });
    }
  }

  // ================= HEAD: face, then the hood's opening round it, then the hat
  f.bone('head');
  if (INQ) {   // no hood: his neck (0.18h shows) rising from the robe's standing collar
    const NB = S.at(0.04, -0.12), NT = add(HC, [-4, 0.3 * HH]);
    f.part(limb(NB, NT, W(0.44), W(0.38)), { fill: '#a87e66', shade: 0.5, tex: T('mottle'), texOp: 0.3 });
    f.flat(limb(lerp(NB, NT, 0.3), NT, W(0.38), W(0.34), { steps: 3 }), '#2a1712', { op: 0.3 });
    f.part([S.at(-0.46, 0.02), S.at(-0.34, -0.12), S.at(0.0, -0.17), S.at(0.3, -0.12), S.at(0.36, 0.02), S.at(0.0, -0.04), S.at(-0.3, -0.02)], { fill: P.robe, tex: T('weave'), texOp: 0.4, shade: 0.45 });
    f.line([S.at(-0.34, -0.12), S.at(0.0, -0.17), S.at(0.3, -0.12)], 1.2, P.goldD, { op: 0.7 });
  }
  const hF = face(f, HC, HH, 0.05, { ear: INQ, hairBack: INQ ? [[-0.3, -0.46], [-0.05, -0.56], [0.15, -0.5], [0.25, -0.4], [0.1, -0.37], [-0.2, -0.35], [-0.36, -0.2], [-0.5, 0.05], [-0.48, 0.3], [-0.36, 0.4], [-0.3, 0.2], [-0.36, -0.05]] : null, hairCol: '#8a847a' });
  if (BASE) {
  // the hood's edge: from under the brim at the temple, down in front of the ear, under the jaw to the throat
  f.part(hF([[-0.08, -0.38], [0.02, -0.34], [-0.02, -0.1], [-0.04, 0.16], [0.02, 0.36], [0.12, 0.5], [0.2, 0.6], [0.3, 0.66], [0.1, 0.74], [-0.18, 0.66], [-0.32, 0.4], [-0.36, 0.0], [-0.3, -0.36]]), { fill: P.wool, tex: T('weave'), texOp: 0.45, shade: 0.45 });
  f.line(hF([[0.0, -0.34], [-0.04, -0.1], [-0.05, 0.16], [0.01, 0.36], [0.12, 0.5], [0.22, 0.6]]), 2, mix(P.wool, '#fff', 0.15), { op: 0.6 });
  f.line(hF([[-0.2, -0.1], [-0.24, 0.3], [-0.12, 0.6]]), 1.1, INK, { op: 0.35 });
  }
  if (ARB) {
    // the aventail's edge round the face (mail laced to the helmet's rim), then the CERVELLIERE: a close round steel
    // cap rising to a low point, its rim pierced for the aventail's lace (vervelles), no brim
    f.part(hF([[-0.1, -0.2], [0.04, -0.2], [0.0, 0.0], [-0.04, 0.16], [0.02, 0.36], [0.12, 0.5], [0.2, 0.6], [0.3, 0.66], [0.1, 0.76], [-0.2, 0.7], [-0.36, 0.4], [-0.4, 0.0], [-0.36, -0.2]]), { fill: P.mail, tex: T('mail'), texOp: 0.95, shade: 0.15, hatch: false });
    f.line(hF([[0.03, -0.2], [0.0, 0.0], [-0.04, 0.16], [0.02, 0.36], [0.12, 0.5], [0.22, 0.6]]), 1.4, mix(P.mail, '#fff', 0.35), { op: 0.7 });
    const cv = frame(add(HC, [-2, -0.06 * HH]), 0.06, HH);
    f.part(cv([[-0.44, -0.14], [-0.46, -0.42], [-0.34, -0.66], [-0.1, -0.8], [0.04, -0.86, 1], [0.2, -0.76], [0.38, -0.56], [0.44, -0.3], [0.42, -0.12]]), { fill: P.steel, shade: 0.4, k: 0.85, noHatch: true, hatch: false });
    f.line(cv([[-0.4, -0.4], [-0.26, -0.64], [0.0, -0.82]]), 2, P.steelL, { op: 0.9 });
    f.line(cv([[-0.44, -0.16], [0.0, -0.2], [0.42, -0.14]]), 4, P.leather); f.line(cv([[-0.44, -0.12], [0.0, -0.16], [0.42, -0.1]]), 1, INK, { op: 0.6 });
    for (let i = 0; i < 6; i++) f.rivet(cv([[-0.38 + i * 0.15, -0.19 + Math.abs(i - 2.5) * 0.008]])[0], 2, '#a3a9ae');
    f.flat(cv(ell([0.16, -0.5], 0.08, 0.05, -0.5, 10)), '#2b2e33', { op: 0.35 });
    f.scratches(cv([[-0.1, -0.55]])[0], 14, 5);
    f.flat(hF([[-0.08, -0.2], [0.38, -0.2], [0.37, -0.08], [-0.06, -0.12]]), '#1a0f0b', { op: 0.2 });
  }
  if (PYRE) {
    // the hood UP round the face (its edge across the brow), and a soot-black linen scarf over nose and mouth against
    // the smoke, knotted behind; the eyes and the grey brows above it
    // the mask first (it goes in under the hood), then the hood as one volume over the skull, its rim turned back in a thick roll
    const mk = hF([[0.02, 0.02], [0.18, 0.0], [0.24, -0.08], [0.36, -0.12], [0.47, 0.07], [0.42, 0.17], [0.4, 0.3], [0.37, 0.44], [0.24, 0.53], [0.06, 0.52], [-0.1, 0.42], [-0.12, 0.12]]);
    f.part(mk, { fill: PM, tex: T('weave'), texOp: 0.5, shade: 0.4 });
    T2.clipTo(f, mk, () => { f.flat(hF([[0.02, 0.06], [0.22, 0.03], [0.32, -0.06], [0.38, 0.05], [0.24, 0.16], [0.04, 0.26]]), mix(PM, '#fff0d8', 0.4), { op: 0.45 }); for (const l of [[[0.4, 0.06], [0.2, 0.14], [0.0, 0.16]], [[0.41, 0.18], [0.22, 0.26], [0.02, 0.26]], [[0.38, 0.34], [0.22, 0.39], [0.06, 0.36]]]) T2.fold(f, hF(l), 3, PM); });
    f.line(hF([[0.02, 0.03], [0.2, 0.0], [0.25, -0.08], [0.36, -0.12], [0.46, 0.07]]), 1.6, mix(PM, '#fff', 0.35), { op: 0.8 });   // tented over the hooked nose
    const rimI = [[0.41, -0.27], [0.24, -0.25], [0.1, -0.19], [0.03, -0.06], [0.01, 0.12], [0.03, 0.3], [0.11, 0.47], [0.24, 0.6], [0.35, 0.67]], rimO = [[0.43, -0.37], [0.22, -0.36], [0.03, -0.28], [-0.07, -0.1], [-0.09, 0.12], [-0.07, 0.34], [0.02, 0.54], [0.16, 0.69], [0.31, 0.77]];
    const hd = hF([[0.42, -0.34], [0.36, -0.5], [0.2, -0.63], [-0.02, -0.69], [-0.26, -0.65], [-0.45, -0.5], [-0.56, -0.26], [-0.57, 0.04], [-0.5, 0.34], [-0.44, 0.62], [-0.3, 0.8], [0.04, 0.86], [0.3, 0.78], ...rimO.slice(1, 8).reverse()]);
    f.part(hd, { fill: PH, tex: T('weave'), texOp: 0.45, shade: 0.42 });
    T2.clipTo(f, hd, () => {
      f.flat(hF([[-0.5, -0.36], [-0.36, -0.54], [-0.12, -0.64], [0.1, -0.62], [0.02, -0.46], [-0.18, -0.38], [-0.3, -0.16], [-0.36, 0.12], [-0.52, 0.1]]), mix(PH, '#fff0d8', 0.34), { op: 0.5 });
      for (const l of [[[0.02, -0.34], [-0.16, -0.46], [-0.34, -0.44]], [[-0.1, -0.06], [-0.26, -0.12], [-0.44, -0.04]], [[-0.1, 0.2], [-0.26, 0.26], [-0.46, 0.18]], [[-0.02, 0.5], [-0.2, 0.52], [-0.42, 0.42]]]) T2.fold(f, hF(l), 4, PH); });
    f.part(hF([...rimI, ...rimO.slice().reverse()]), { fill: mix(PH, '#d8c4a4', 0.2), tex: T('weave'), texOp: 0.4, shade: 0.35, inkW: 1.4 });
    f.line(hF(rimO.slice(0, 7).map((q, i) => [q[0] * 0.66 + rimI[i][0] * 0.34, q[1] * 0.66 + rimI[i][1] * 0.34])), 1.6, mix(PH, '#fff0d8', 0.5), { op: 0.75 });
    f.stitches(hF(rimO.map((q, i) => [q[0] * 0.25 + rimI[i][0] * 0.75, q[1] * 0.25 + rimI[i][1] * 0.75])), '#1c1714', 0.9);
    for (let i = 0; i < 30; i++) { const q = [0.18 + f.r() * 0.15, 0.5 + f.r() * 0.05]; f.flat(hF(ell(q, 0.007, 0.007, 0, 4)), '#6e6860', { op: 0.55 }); }   // soft grey stubble on the chin under the scarf's edge
    f.line(hF([[0.05, -0.1], [0.12, -0.13], [0.2, -0.12]]), 2.2, '#9a948a', { op: 0.9 });   // a grey brow
    f.flat(hF([[0.1, 0.1], [0.38, 0.06], [0.4, 0.3], [0.2, 0.3]]), '#0d0a09', { op: 0.3 });   // soot where he breathes through it
    f.flat(hF([[0.08, -0.2], [0.38, -0.25], [0.37, -0.15], [0.1, -0.13]]), '#1a0f0b', { op: 0.35 });
  }
  if (INQ) {   // bare greying hair: clumped strands at the temple and down the nape under the brim, behind the ear
    f.part(hF([[-0.3, -0.34], [-0.16, -0.36], [-0.24, -0.2], [-0.32, -0.02], [-0.36, 0.18], [-0.46, 0.26], [-0.5, 0.08], [-0.46, -0.16]]), { fill: '#8e887e', shade: 0.4, inkW: 1, tex: T('weave'), texOp: 0.15 });   // grey hair over the back of the skull, behind the ear
    for (const [a, b] of [[[-0.34, -0.3], [-0.42, 0.0]], [[-0.4, -0.1], [-0.46, 0.18]], [[-0.3, -0.12], [-0.36, 0.12]]]) f.line(hF([a, lerp(a, b, 0.5).map((v, i) => v + (i ? 0 : -0.02)), b]), 1.1, '#5e5952', { op: 0.6 });   // the locks' partings, following the skull
    f.flat(hF([[-0.08, -0.3], [0.02, -0.3], [0.0, -0.1], [-0.04, 0.08], [-0.02, 0.2], [-0.12, 0.22], [-0.14, 0.0], [-0.12, -0.18]]), '#4e4943', { op: 0.55 });   // the greying sideburn, joining the beard (stubble, not a solid patch)
    for (let i = 0; i < 40; i++) { const q = [-0.12 + f.r() * 0.13, -0.28 + f.r() * 0.48]; f.line(hF([q, [q[0] - 0.005, q[1] + 0.025]]), 1, f.r() < 0.5 ? '#bdb7ac' : '#4e4943', { op: 0.85 }); }
  }
  if (INQ) {
    // a churchman's GALERO: a low round crown and a wide, flat brim, its cords running down past the ears to tassels on
    // the chest; worn over bare greying hair (no hood)
    const gl = frame(add(HC, [-2, -0.16 * HH]), 0.06, HH);
    f.part(gl(ell([0.02, -0.1], 1.16, 0.13, 0.06, 30)), { fill: '#141211', shade: 0.45, k: 0.9 });
    f.part(gl([[-0.44, -0.1], [-0.42, -0.3], [-0.26, -0.46], [0.0, -0.5], [0.24, -0.46], [0.4, -0.32], [0.44, -0.1]]), { fill: '#1e1b19', tex: T('mottle'), texOp: 0.4, shade: 0.5, k: 0.9 });
    f.line(gl([[-0.36, -0.36], [-0.14, -0.47], [0.08, -0.48]]), 1.6, '#4a423c', { op: 0.7 });
    f.part(gl([[-0.44, -0.19], [0.44, -0.19], [0.44, -0.1], [-0.44, -0.1]]), { fill: P.goldD, shade: 0.4, inkW: 1 });   // a worn gold cord round the crown
    f.part(gl([[-1.12, -0.06], [-0.6, 0.02], [0.0, 0.05], [0.6, 0.0], [1.16, -0.1], [0.62, -0.04], [0.0, -0.02], [-0.62, -0.04]]), { fill: '#141211', shade: 0.45, inkW: 1.3 });
    f.line(gl([[-1.1, -0.1], [-0.5, -0.2], [0.0, -0.23], [0.5, -0.21], [1.12, -0.13]]), 1.2, '#4a423c', { op: 0.6 });
    // the cords: from under the brim behind the ear, down the neck to a tassel at the collarbone; the far one shows
    // past the chin
    const c0 = hF([[-0.3, -0.12]])[0], t0 = add(HC, [-0.22 * HH, 1.0 * HH]);
    f.line([c0, add(c0, [-4, 30]), add(t0, [-2, -14]), t0], 2.4, '#1a1512'); f.line([c0, add(c0, [-4, 30]), add(t0, [-2, -14]), t0], 1.2, P.goldD, { op: 0.8 });
    const tz = (q) => { f.part([add(q, [-3, 0]), add(q, [3, 0]), add(q, [6, 14]), add(q, [-6, 14])], { fill: P.gold, shade: 0.4, inkW: 1 }); for (let k = -4; k <= 4; k += 2) f.line([add(q, [k, 12]), add(q, [k * 1.2, 18])], 1, P.goldD); f.flat([add(q, [2, 2]), add(q, [5, 12]), add(q, [2, 12])], P.tarnish, { op: 0.6 }); };
    tz(t0);
    const t1 = add(HC, [0.16 * HH, 0.98 * HH]), c1 = hF([[0.12, 0.5]])[0]; f.line([c1, add(c1, [3, 12]), t1], 2.6, '#1a1512'); f.line([c1, add(c1, [3, 12]), t1], 1.3, P.goldD, { op: 0.9 }); tz(t1);
    f.flat(hF([[-0.1, -0.34], [0.38, -0.32], [0.37, -0.1], [0.14, -0.13], [-0.06, -0.18]]), '#1a0f0b', { op: 0.22 });
  }
  if (BASE) {
  // the capotain: a tall crown narrowing a little to a flat top, a wide brim tipped down at the front (so its upper
  // face shows as a thin ellipse), a leather band with a pilgrim's badge of the abbey door
  const hat = frame(add(HC, [-3, -0.18 * HH]), 0.1, HH);
  const brimC = [0.02, -0.12];
  f.part(hat(ell(brimC, 0.98, 0.17, 0.1, 28)), { fill: P.coatD, shade: 0.45, k: 0.9 });
  // a tall sugarloaf crown of felted wool, tapering to a rounded top that has sagged a little with wear
  f.part(hat([[-0.41, -0.12], [-0.37, -0.5], [-0.33, -0.84], [-0.28, -0.93], [-0.14, -0.96], [0.0, -0.94], [0.14, -0.96], [0.26, -0.93], [0.31, -0.84], [0.35, -0.5], [0.42, -0.12]]), { fill: P.coat, tex: T('mottle'), texOp: 0.45, shade: 0.5, k: 0.9 });
  f.line(hat([[-0.3, -0.9], [-0.14, -0.945], [0.0, -0.925], [0.14, -0.945], [0.28, -0.9]]), 1.4, P.coatL, { op: 0.7 });   // the flat top's edge, a little dished
  f.line(hat([[-0.33, -0.84], [-0.37, -0.45], [-0.38, -0.25]]), 1.6, P.coatL, { op: 0.6 });
  f.part(hat([[-0.41, -0.26], [0.41, -0.26], [0.42, -0.16], [-0.41, -0.16]]), { fill: P.leather, shade: 0.4, inkW: 1.1 });
  // the pilgrim badge: a cast pewter abbey door (round-topped arch on a sill), pinned to the band toward the near side
  // of the crown, standing up above the band
  const bdg = hat([[-0.14, -0.27]])[0];
  { const M = q => add(bdg, [q[0] * 0.75, q[1] * 0.78 - 2]); f.part([[-9.5, 14, 1], [-9.5, -2], [-7.2, -11], [0, -15], [7.2, -11], [9.5, -2], [9.5, 14, 1]].map(M), { fill: '#8e8b82', shade: 0.35, inkW: 1.1, cast: false });
    f.line([[-7.5, 13], [-7.5, -2], [-5.6, -9], [0, -12.5], [5.6, -9], [7.5, -2], [7.5, 13]].map(M), 1.8, P.goldD, { op: 0.95 }); f.line([[-11, 15], [11, 15]].map(M), 2.4, P.goldD); }   // a pewter arch outlined in worn gilt   // solid pewter leaf, hinge straps, a trace of gilt
  f.flat([add(bdg, [5, -9]), add(bdg, [8, -3]), add(bdg, [8, 4])], P.goldD, { op: 0.6 });   // traces of old gilding
  // the brim's near edge passes in front of the crown's foot; its rolled lip catches the light along the top
  f.part(hat([[-0.96, -0.1], [-0.6, -0.02], [0.0, 0.03], [0.6, -0.02], [1.0, -0.12], [0.62, -0.05], [0.0, -0.02], [-0.62, -0.06]]), { fill: P.coatD, shade: 0.45, inkW: 1.2 });
  f.line(hat([[-0.94, -0.14], [-0.5, -0.24], [0.0, -0.27], [0.5, -0.25], [0.96, -0.15]]), 1.3, P.coatL, { op: 0.6 });
  f.flat(hF([[-0.1, -0.38], [0.38, -0.36], [0.37, -0.1], [0.14, -0.13], [-0.06, -0.18]]), '#1a0f0b', { op: 0.2 });   // the brim's shadow across the brow and eyes
  f.scratches(hat([[-0.1, -0.6]])[0], 14, 4, '#6a625a');
  }
  return f;
}

module.exports = { heroes: ['base', 'arbalester', 'inquisitor', 'pyrewarden'].map(p => ({ key: p === 'base' ? 'pursuivant' : 'pursuivant_' + p, w: 740, h: 820, build: () => pursuivant(p) })) };
