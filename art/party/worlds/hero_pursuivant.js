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
  coat: '#2c2724', coatD: '#1d1917', coatL: '#4d443e', wool: '#4b4845', woolD: '#353331',
  steel: '#62676c', steelD: '#44484d', steelL: '#a3a9ae', prod: '#b4babf',
  gold: '#8d7843', goldD: '#5d5230', goldL: '#c2ad6e', tarnish: '#5f6446',
  leather: '#3b2b20', leatherL: '#5b4431', hose: '#3a3735', boot: '#3a2b20',
  wood: '#3f2c22', woodL: '#644836', string: '#cbbd98', skin: '#b78c72', hair: '#6b6660', wax: '#5a140f', silver: '#d8dde0',
};

function face(f, c, H, ang) {
  const skin = P.skin, sock = mix(skin, '#24140f', 0.62), lite = mix(skin, '#f0dcc8', 0.5);
  const F = B.head(f, c, H, ang, {
    skin, jaw: 1.02, chin: 0.04, nose: 1.1, hook: 0.55, mouth: 'set', squint: 0.5, browDown: 0.05, browW: 0.05, glint: true,
    age: 0.7, gaunt: 0.8, hairCol: P.hair, browCol: '#4a4540', iris: '#3b3a30', faceShade: 0.9, jawShade: 0.55, noEar: true,
  });
  // gaunt planes: the cheek hollow under the bone, the long jaw line, a lit brow ridge and nose bridge
  f.flat(F([[0.02, 0.06], [0.2, 0.1], [0.24, 0.24], [0.12, 0.3], [-0.02, 0.22]]), sock, { op: 0.32 });
  f.flat(F([[0.08, -0.16], [0.3, -0.16], [0.34, -0.1], [0.12, -0.11]]), lite, { op: 0.4 });
  f.flat(F([[0.3, -0.06], [0.35, -0.02], [0.35, 0.08], [0.31, 0.04]]), lite, { op: 0.45 });
  // grey stubble along the jaw and lip: fine speckle, not a mask
  for (let i = 0; i < 60; i++) { const t = f.r(), s2 = f.r(); f.flat(F(ell([-0.08 + t * 0.4, 0.26 + s2 * 0.24 - Math.max(0, t - 0.6) * 0.1], 0.006, 0.006, 0, 4)), '#7a746c', { op: 0.7 }); }
  // the deep set of the eye, a crease from the nose to the mouth's corner, lines at the eye's corner
  f.line(F([[0.06, -0.06], [0.11, -0.075], [0.17, -0.066]]), 2, INK);
  f.line(F([[0.07, -0.025], [0.12, -0.018], [0.16, -0.03]]), 0.9, sock, { op: 0.8 });
  f.line(F([[0.27, 0.1], [0.22, 0.2], [0.2, 0.28]]), 1.1, sock, { op: 0.75 });
  for (const dy of [-0.06, -0.02]) f.line(F([[0.03, dy], [-0.03, dy - 0.015]]), 0.8, sock, { op: 0.6 });
  f.line(F([[0.21, 0.3], [0.29, 0.295]]), 1.3, INK, { op: 0.8 });
  return F;
}

function pursuivant(path = 'base') {
  const f = new Fig(K.base(1301));
  const T = id => id + '1301';
  const HH = 96, h = HH * 1.055, GY = 790, W = x => x * h;
  const L = { neck: 0.36 * h, torso: 1.95 * h, thigh: 1.55 * h, shin: 1.45 * h, ank: 0.27 * h, ua: 1.36 * h * 0.85, fa: 1.28 * h * 0.85 };
  // legs: rear (near, right) nearly straight under his weight, lead (far, left) a short step forward, knee soft
  const Pv = [318, 486], HN = add(Pv, [-20, 0]), HF = add(Pv, [20, -2]);
  const AY = GY - L.ank;
  const reach = (Hp, k) => { const d = k * (L.thigh + L.shin), dy = AY - Hp[1]; return Math.sqrt(Math.max(0, d * d - dy * dy)); };
  const AN = [HN[0] - reach(HN, 0.995), AY], AF = [HF[0] + reach(HF, 0.95), AY];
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
  const coatP = [[-0.06, 0.36, 0.26], [0.04, 0.76, 0.64], [0.18, 0.74, 0.72], [0.3, 0.68, 0.74], [0.44, 0.56, 0.62], [0.58, 0.48, 0.53], [0.7, 0.47, 0.51], [0.82, 0.53, 0.55], [0.95, 0.6, 0.6]];
  const SN = add(N, [-38, 8]), SF = add(N, [38, 4]);
  const HC = add(N, [18, -(L.neck + 0.5 * HH)]);

  // ---- THE CROSSBOW. Tiller pitched up 35 deg along his facing: on screen it runs at 40 deg and shows 0.88 of its
  // length (its forward axis is turned 35 deg toward us). Butt at the right hip under the forearm. Carried this steep,
  // the fore-end comes close enough to his chest for the left hand to hold it from below with the elbow down.
  const fs = 0.88, cb = [Math.cos(-40 * Math.PI / 180), Math.sin(-40 * Math.PI / 180)], cA = Math.atan2(cb[1], cb[0]), cn = [-cb[1], cb[0]];
  const WN = add(Pv, [W(0.42), -W(0.34)]);                       // right fist on the stock's wrist
  const BT = add(WN, mul(cb, -0.8 * h * fs));                    // butt against the hip
  const at = x => add(BT, mul(cb, x * h * fs));                   // a point x head-heights along the tiller
  const PR = at(3.4), NUT = at(3.4 - 0.6), STIR = at(3.4 + 0.7);
  // the left hand CRADLES the fore-end ahead of the nut: palm under the tiller, fingers curled up over its near side
  // (toward us), thumb on the far side. The forearm comes from below and behind, so it is not a fist on a pole; it
  // points forward and across his body toward us, so it shows foreshortened.
  const HXa = 2.78, WF = add(at(HXa - 0.2), mul(cn, 19));         // the wrist, under the tiller
  // the prod: half span 1.75h ACROSS him (projects 0.57 to screen x: toward us = screen-left), its arms bowed back
  // toward him by the draw (back along the tiller); the near arm reaches toward the camera
  const pTip = sg => add(add(PR, [sg * 1.75 * h * S35, 0]), mul(cb, -0.36 * h * fs));
  const pMid = sg => add(add(PR, [sg * 0.95 * h * S35, 0]), mul(cb, -0.1 * h * fs));
  const EN = ik(SN, WN, L.ua, L.fa, back), EF = ik(SF, WF, L.ua * 0.92, L.fa * 0.7, (a, b) => (a[1] > b[1] ? a : b));

  f.joint('pelvis', Pv).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.06, -0.06), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('crossbow', WN, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  const ankle = (Kn, A) => add(E.norm(sub(A, Kn)), [0.6, 0]);

  // ================= PAVISE on his back. Its centre line runs down his spine 0.2h off the coat; lateral half-width
  // 1.2h projects 0.57 to screen x; it stands from above his crown to mid-thigh, tipped 6 deg with his lean.
  f.bone('torso');
  {
    const ctr = v => onBody(coatP, 180, v, v, 1) , off = [-W(0.2) * C35, 0];
    const top = add(add(ctr(0.1), off), [-6, -W(1.45)]), bot = add(add(ctr(0.9), off), [4, W(1.05)]);
    const hw = 1.2 * h * S35, d = E.norm(sub(bot, top)), nl = [-d[1], d[0]];
    // a real pavise: a tall board, its top corners clipped, a raised central ridge (a channel on the inner side)
    const pv = [add(top, [-hw * 0.82, 4]), add(top, [-hw * 0.35, -6]), add(top, [hw * 0.35, -6]), add(top, [hw * 0.82, 4]), add(top, [hw, 30]), add(bot, [hw * 0.98, 0]), add(bot, [-hw * 0.98, 0]), add(top, [-hw, 30])];
    f.part(pv, { fill: '#4a3a2e', tex: T('wood'), texOp: 0.5, shade: 0.45, k: 0.9 });
    // the painted canvas (soot black with a worn gold border) turned over the rim: a band round the inner edge
    f.line([...pv, pv[0]].map(q => lerp(q, lerp(top, bot, 0.5), 0.035)), 5, '#1f1b19');
    f.line([...pv, pv[0]].map(q => lerp(q, lerp(top, bot, 0.5), 0.05)), 1.4, P.goldD, { op: 0.8 });
    f.part([add(top, [-7, 0]), add(top, [7, 0]), add(bot, [7, 0]), add(bot, [-7, 0])], { fill: '#3a2c22', shade: 0.4, inkW: 1.1, sharp: true });   // the channel behind the ridge
    for (const t of [0.12, 0.88]) { const q = lerp(top, bot, t); f.line([add(q, [-hw * 0.95, 0]), add(q, [hw * 0.95, 0])], 1.2, INK, { op: 0.45 }); }   // battens
    // the inner straps: an arm strap and a hand loop riveted across the middle (for when it is carried in hand)
    for (const t of [0.42, 0.56]) { const q = lerp(top, bot, t); f.line([add(q, [-hw * 0.7, 0]), add(q, [hw * 0.2, 2])], 4.4, P.leather); f.rivet(add(q, [-hw * 0.7, 0]), 1.8, P.goldD); }
    f.scratches(lerp(top, bot, 0.25), 20, 5);
  }

  // ================= COAT: back skirt, hanging between the legs behind both
  f.bone('pelvis');
  {
    const hem = GY - 1.05 * h;
    const bk = [S.at(-0.6, 0.86), S.at(0.5, 0.86), add(AF, [-W(0.35), -W(0.95)]), [Pv[0] + W(0.4), hem + 4], [Pv[0] - W(0.2), hem + 10], [Pv[0] - W(0.8), hem + 2], add(AN, [W(0.55), -W(1.0)])];
    f.part(bk, { fill: P.coatD, tex: T('mottle'), texOp: 0.4, shade: 0.35 });
    f.line([bk[3], bk[4], bk[5]], 1.2, P.coatL, { op: 0.5 });
  }
  // ================= FAR (LEFT) ARM: from the chest's front edge, down and forward to the fore-end; coat sleeve, bracer
  const sleeve = (Sx, Ex, Wx, col, w) => {
    f.part(limb(Sx, Ex, W(0.44 * w), W(0.36 * w), { p: [[0.45, 0.12, 0.25]], q: [[0.4, 0.08, 0.25]] }), { fill: col, tex: T('mottle'), texOp: 0.4 });
    f.part(limb(Ex, Wx, W(0.37 * w), W(0.27 * w), { p: [[0.22, 0.14, 0.22]] }), { fill: col, tex: T('mottle'), texOp: 0.4 });
    const crook = E.norm(add(E.norm(sub(Sx, Ex)), E.norm(sub(Wx, Ex)))), cn2 = [-crook[1], crook[0]];
    for (const k of [0.7, 1.0]) f.line([add(Ex, add(mul(crook, W(0.1 * k)), mul(cn2, W(-0.04)))), add(Ex, add(mul(crook, W(0.2 * k)), mul(cn2, W(0.05)))), add(Ex, add(mul(crook, W(0.28 * k)), mul(cn2, W(0.02))))], 1, INK, { op: 0.35 });
    f.line([lp(Sx, Ex, 0.1, W(0.12 * w)), lp(Sx, Ex, 0.85, W(0.1 * w))], 1.2, mix(col, '#fff', 0.18), { op: 0.5 });
    // a leather bracer laced over the sleeve on the forearm: three thongs crossing the lacing slit on the outside
    const b0 = lerp(Ex, Wx, 0.3), b1 = lerp(Ex, Wx, 0.9);
    f.part(limb(b0, b1, W(0.35 * w), W(0.3 * w), { steps: 4, capA: false, capB: false }), { fill: P.leatherL, shade: 0.45, tex: T('mottle'), texOp: 0.5, inkW: 1.2 });
    f.line([lp(b0, b1, 0.04, W(0.04)), lp(b0, b1, 0.96, W(0.04))], 1, INK, { op: 0.6, straight: true });
    for (let i = 0; i < 3; i++) f.line([lp(b0, b1, 0.2 + i * 0.28, -W(0.02)), lp(b0, b1, 0.3 + i * 0.28, W(0.1))], 1.2, '#1a120d', { op: 0.9 });
    f.line([lp(b0, b1, 0.02, -W(0.17 * w)), lp(b0, b1, 0.98, -W(0.14 * w))], 1, P.goldD, { op: 0.6 });
  };
  { const i0 = f.out.length; sleeve(SF, EF, WF, mix(P.coat, '#000', 0.2), 1.0); const body = f.out.splice(i0).join('\n');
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
    const hem = GY - 1.1 * h;
    const sk = [S.at(0.1, 0.86), S.at(0.58, 0.86), add(KF, [W(0.42), W(0.2)]), [KF[0] + W(0.5), hem], [KF[0] - W(0.1), hem + 6], [KF[0] - W(0.4), hem - 2], add(S.at(0.05, 1.05), [0, W(0.4)])];
    f.part(sk, { fill: mix(P.coat, '#000', 0.12), tex: T('mottle'), texOp: 0.4, shade: 0.4 });
    f.line([sk[3], sk[4], sk[5]], 1.2, P.coatL, { op: 0.45 });
    f.line([S.at(0.36, 0.95), lerp(sk[3], sk[4], 0.4)], 1.1, INK, { op: 0.4 });
    f.flat([lerp(sk[5], sk[6], 0.25), lerp(sk[2], sk[3], 0.75), sk[3], sk[4], sk[5]], '#3b2c1e', { op: 0.25 });
  }
  f.bone('thigh_n');
  f.part(limb(HN, KN, W(0.62), W(0.43), { q: [[0.3, 0.12, 0.2]] }), { fill: P.hose, tex: T('weave'), texOp: 0.4 });
  f.bone('shin_n');
  f.part(limb(KN, AN, W(0.43), W(0.28), { p: [[0.26, 0.2, 0.16]] }), { fill: P.hose, tex: T('weave'), texOp: 0.4 });
  split(f, () => tallBoot(KN, AN, P.boot, false), [['shin_n', side(AN, mul(ankle(KN, AN), -1), 17)], ['foot_n', side(AN, ankle(KN, AN), 17)]]);
  f.spatter(lerp(KN, AN, 0.75), 10, 8, '#3b2a1a');

  // ================= TORSO: the coat's body, open from the chest down to the belt over a blackened breastplate
  f.bone('torso');
  f.part(S.shape(coatP), { fill: P.coat, tex: T('mottle'), texOp: 0.45, shade: 0.42 });
  f.flat([S.at(-0.74, 0.08), S.at(-0.44, 0.08), S.at(-0.32, 0.5), S.at(-0.3, 0.9), S.at(-0.5, 0.9), S.at(-0.5, 0.5)], '#0e0b0a', { op: 0.3 });   // his right flank, turned from the light
  // the opening: lapels from the cape's hem (v 0.3) closing to the belt; the breastplate shows between
  const lapN = v => onChest(coatP, -0.26 + (v - 0.3) * 0.25, v), lapF = v => onChest(coatP, 0.3 - (v - 0.3) * 0.4, v);
  const vs = [0.28, 0.38, 0.48, 0.58, 0.68, 0.76];
  const bp = [...vs.map(lapN), ...vs.slice().reverse().map(lapF)];
  f.part(bp, { fill: P.steel, shade: 0.45, k: 0.9, noHatch: true });
  // breastplate: a medial ridge down the breastbone, lit on its upper-left plane, a rolled edge where the plate turns in
  f.line(vs.map(v => onChest(coatP, 0, v)), 1.4, INK, { op: 0.6 });
  f.flat([onChest(coatP, -0.2, 0.32), onChest(coatP, -0.01, 0.32), onChest(coatP, -0.01, 0.58), onChest(coatP, -0.12, 0.55)], P.steelL, { op: 0.28 });
  f.line([onChest(coatP, -0.03, 0.33), onChest(coatP, -0.03, 0.52)], 1.6, P.steelL, { op: 0.75 });
  f.line([0.66, 0.7, 0.74].map((v, i) => onChest(coatP, -0.15 + i * 0.15, v)), 1.2, '#1a1a1a', { op: 0.5 });
  for (const l of [-0.12, 0.12]) f.rivet(onChest(coatP, l, 0.72), 1.7, P.goldD);
  // the lapels: the coat's front edges turned back, faced with worn leather of a lighter grain
  f.line(vs.map(lapN), 4, P.coatL); f.line(vs.map(lapN).map(q => add(q, [-2, 0])), 1, INK, { op: 0.6 });
  f.line(vs.map(lapF), 3, P.coatL); f.line(vs.map(lapF).map(q => add(q, [2, 0])), 1, INK, { op: 0.6 });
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
  stole(-0.21, -0.17, 0.2);
  stole(0.21, 0.15, 0.2);
  f.scratches(onChest(coatP, -0.1, 0.45), 14, 4);

  // ================= NEAR FRONT SKIRT of the coat, over the near thigh, to mid-calf
  f.bone('thigh_n');
  {
    const hem = GY - 1.08 * h;
    const sk = [S.at(-0.6, 0.84), S.at(0.12, 0.86), add(S.at(0.15, 1.05), [0, W(0.45)]), [Pv[0] + W(0.1), hem + 8], [KN[0] - W(0.05), hem + 4], [KN[0] - W(0.55), hem - 6], add(KN, [-W(0.46), -W(0.1)])];
    f.part(sk, { fill: P.coat, tex: T('mottle'), texOp: 0.45, shade: 0.42 });
    f.line([sk[2], sk[3], sk[4], sk[5]], 1.2, P.coatL, { op: 0.5 });
    f.line([S.at(-0.2, 0.95), lerp(sk[4], sk[5], 0.3)], 1.1, INK, { op: 0.35 });
    f.line([S.at(0.0, 0.98), lerp(sk[3], sk[4], 0.5)], 1.1, INK, { op: 0.3 });
    f.flat([lerp(sk[6], sk[0], 0.2), lerp(sk[2], sk[1], 0.1), sk[2], sk[3], sk[4], sk[5], sk[6]], '#3b2c1e', { op: 0.22 });
    f.line([sk[1], sk[2], sk[3]], 3, P.coatL, { op: 0.8 });   // the faced front edge
    for (const [a0, t1] of [[-0.42, 0.55], [-0.1, 0.2]]) { const q0 = S.at(a0, 1.0), q1 = lerp(sk[4], sk[5], t1); f.line([q0, lerp(q0, q1, 0.5), q1], 1.6, P.coatL, { op: 0.45 }); f.line([add(q0, [3, 0]), add(lerp(q0, q1, 0.5), [3, 0]), add(q1, [3, 0])], 1.1, INK, { op: 0.4 }); }
    f.line([sk[6], sk[0]], 1.6, P.coatL, { op: 0.5 });
  }

  // ================= BELT over the coat, and the kit on it
  f.bone('pelvis');
  const bv = 0.78;
  const beltPts = []; for (let th = -150; th <= 72; th += 6) if (seen(th)) beltPts.push(onBody(coatP, th, bv, bv, 1.03));
  f.line(beltPts, 9, P.leather); f.line(beltPts.map(q => add(q, [0, -3.5])), 1, P.leatherL, { op: 0.8 });
  { const bq = onChest(coatP, 0.05, bv, 1.05); f.part([add(bq, [-6, -7]), add(bq, [6, -7]), add(bq, [6, 7]), add(bq, [-6, 7])], { fill: P.goldD, shade: 0.4, inkW: 1.1, sharp: true }); f.line([add(bq, [-3, -4]), add(bq, [3, -4]), add(bq, [3, 4]), add(bq, [-3, 4]), add(bq, [-3, -4])], 0.9, '#1a1a1a', { straight: true }); }
  // goat's-foot lever (his spanning tool), hung by its hook from the belt behind the right hip: a long iron handle and
  // the two hooked claws folded along it
  {
    const g0 = onBody(coatP, -120, bv, bv, 1.05), g1 = add(g0, [-10, W(1.15)]);
    f.part(limb(g0, g1, 7, 6, { steps: 5 }), { fill: '#4c5055', shade: 0.45, inkW: 1.1, noHatch: true });
    f.line([add(g0, [1, 4]), add(g1, [0, -4])], 1, P.steelL, { op: 0.7 });
    const cl = lerp(g0, g1, 0.35);
    for (const sg of [-1, 1]) f.part([add(cl, [sg * 4, 0]), add(cl, [sg * 9, 8]), add(cl, [sg * 9, 30]), add(cl, [sg * 13, 36, 1]), add(cl, [sg * 6, 32]), add(cl, [sg * 5, 8])], { fill: '#5a5e63', shade: 0.45, inkW: 1, sharp: true, noHatch: true });
    f.line([g0, add(g0, [2, -9]), add(g0, [7, -8])], 2.4, '#3a3d40');
  }
  // bolt quiver at the right hip: a leather case, bolts heads up, the silvered heads catching the light
  {
    const q0 = onBody(coatP, -95, 0.86, 0.86, 1.08), q1 = add(q0, [-8, W(0.95)]);
    for (let i = 0; i < 5; i++) { const b = add(q0, [-9 + i * 4.5, -W(0.05)]); f.line([b, add(b, [1 + i * 0.6, -W(0.32)])], 2.2, P.wood); f.part([add(b, [1 + i * 0.6 - 2.6, -W(0.32)]), add(b, [1 + i * 0.6 + 2.6, -W(0.32)]), add(b, [1 + i * 0.6, -W(0.32) - 9, 1])], { fill: P.silver, shade: 0.3, inkW: 0.9, noHatch: true, sharp: true }); }
    f.part(limb(q0, q1, 15, 12, { steps: 4, capK: 0.6 }), { fill: P.leather, shade: 0.42, tex: T('mottle'), texOp: 0.5 });
    f.line([add(q0, [-7, 6]), add(q0, [7, 6])], 2.6, P.leatherL);
    f.stitches([add(q0, [6, 8]), add(q1, [5, -6])], P.leatherL, 0.9);
  }
  // two holy-water flasks (pewter, stoppered) and the aspergill hang from the belt's front, left of the buckle
  for (const [l, dy] of [[0.24, 0], [0.36, 6]]) {
    const c = add(onChest(coatP, l, bv + 0.06, 1.06), [0, dy]);
    f.line([add(c, [0, -12]), onChest(coatP, l, bv, 1.04)], 1.4, P.leather);
    f.part([add(c, [-3, -10]), add(c, [3, -10]), add(c, [7, 0]), add(c, [7, 8, 1]), add(c, [-7, 8, 1]), add(c, [-7, 0])], { fill: '#7c8084', shade: 0.45, inkW: 1.1, noHatch: true });
    f.line([add(c, [-4, -2]), add(c, [-4, 6])], 1.3, P.steelL, { op: 0.8 });
    f.part([add(c, [-2.5, -14]), add(c, [2.5, -14]), add(c, [2.5, -10]), add(c, [-2.5, -10])], { fill: P.leatherL, shade: 0.4, inkW: 0.8, sharp: true });
  }
  {
    // the aspergill: a short handle ending in a pierced ball, hung head down by a loop (holes as short slits)
    const a0 = onChest(coatP, -0.02, bv + 0.05, 1.07), a1 = add(a0, [3, W(0.55)]);
    f.part(limb(a0, a1, 4.5, 4, { steps: 4 }), { fill: P.woodL, shade: 0.4, inkW: 1, tex: T('wood'), texOp: 0.4 });
    f.part(ell(add(a1, [1, 6]), 7.5, 8, 0, 12), { fill: P.gold, shade: 0.5, inkW: 1.1, noHatch: true });
    f.flat(ell(add(a1, [3, 9]), 5, 4, 0.4, 8), P.tarnish, { op: 0.55 });
    for (const [x, y] of [[-3, 3], [1, 6], [-1, 10], [4, 2]]) f.line([add(a1, [x, y]), add(a1, [x + 1.5, y + 1])], 1, '#2a2418', { op: 0.85 });
    f.line([add(a1, [-4, 2]), add(a1, [-2, -1])], 1.2, P.goldL, { op: 0.8 });
  }
  {
    // the sealed writ: a roll of parchment tucked in the belt at the front-left, a cord and a dark wax seal
    const w0 = onChest(coatP, 0.44, bv - 0.08, 1.06), w1 = add(w0, [10, W(0.62)]);
    f.part(limb(w0, w1, 9, 9, { steps: 4, capK: 0.6 }), { fill: '#cfc2a0', shade: 0.4, inkW: 1.1, tex: T('weave'), texOp: 0.25 });
    f.line([lp(w0, w1, 0.1, -3), lp(w0, w1, 0.9, -3)], 1, '#8a7c5a', { op: 0.7 });
    const sc = lp(w0, w1, 0.62, 3);
    f.line([sc, add(sc, [-2, 10]), add(sc, [1, 16])], 1.2, '#4a3a2a');
    f.part(ell(add(sc, [-1, 11]), 5, 4.4, 0.2, 10), { fill: P.wax, shade: 0.4, inkW: 1 });
  }

  // ================= THE PAVISE'S GUIGE STRAP: from its top behind the right shoulder, over the shoulder (under the
  // cape), across the chest to the left hip and round behind
  f.bone('torso');
  { const sp = []; for (let i = 0; i <= 12; i++) { const t = i / 12; sp.push([-60 + 125 * t, 0.3 + 0.48 * t]); }
    const vis = sp.filter(([th]) => seen(th)).map(([th, v]) => onBody(coatP, th, v, v, 1.04));
    f.line(vis, 6, P.leather); f.line(vis.map(q => add(q, [0, -2])), 1.2, P.leatherL, { op: 0.8 });
    f.stitches(vis.map(q => add(q, [0, 1.5])), '#6a523c', 0.7); }

  // ================= HOOD (back): the soot-grey hood behind his head and neck, falling into the cape
  f.bone('head');
  const hood = frame(add(HC, [0, 2]), 0.06, HH);
  f.part(hood([[-0.28, -0.58], [0.08, -0.62], [0.3, -0.5], [0.42, -0.2], [0.36, 0.2], [0.36, 0.62], [-0.1, 0.78], [-0.46, 0.62], [-0.56, 0.2], [-0.52, -0.24]]), { fill: P.woolD, tex: T('weave'), texOp: 0.45, shade: 0.45 });

  // ================= THE CROSSBOW
  f.bone('crossbow');
  const prodArm = sg => {
    // a flat steel bow: tapers to the tip, a nock at the tip, lit along its top edge; lashed to the tiller at the centre
    const A = [PR, pMid(sg), pTip(sg)], tw = [19, 14, 7], up = E.norm(add([0, -1], mul(cb, 0.35)));   // the prod's broad face (4.5 cm) is what we see
    const top = A.map((q, i) => add(q, mul(up, tw[i] / 2))), bot = A.map((q, i) => add(q, mul(up, -tw[i] / 2)));
    f.part([...top, ...bot.slice().reverse()], { fill: P.prod, shade: 0.35, inkW: 1.4, noHatch: true });
    f.line(top.map((q, i) => add(q, mul(up, -tw[i] * 0.18))), 2, '#f2f4f5', { op: 0.95 });
    f.line(bot.map((q, i) => add(q, mul(up, tw[i] * 0.15))), 1.4, P.steelD, { op: 0.6 });
    f.part(ell(pTip(sg), 3.2, 3.2, 0, 8), { fill: P.steelD, shade: 0.4, inkW: 1, cast: false });
  };
  // the far prod arm and its string: behind the tiller
  f.line([pTip(1), NUT], 1.6, P.string, { op: 0.95 });
  prodArm(1);
  // the stirrup, the tiller, the nut, the trigger lever, the bolt, the beads
  { // the stirrup: a flat iron loop 12 cm wide lying across in the tiller's plane, so its width shows at 0.57
    const lw = 0.28 * h * S35, st = [add(PR, [-lw * 0.5, 0]), add(lerp(PR, STIR, 0.55), [-lw, 0]), add(STIR, [-lw * 0.55, 0]), add(STIR, mul(cb, 3)), add(STIR, [lw * 0.55, 0]), add(lerp(PR, STIR, 0.55), [lw, 0]), add(PR, [lw * 0.5, 0])];
    f.line(st, 7.5, '#24272a'); f.line(st, 5, P.steel); f.line(st.slice(1, 4), 1.3, P.steelL, { op: 0.85 }); }
  const TF = frame(BT, cA, 1), TL = E.len(sub(PR, BT));
  f.part(TF([[-4, -7], [TL * 0.3, -8], [TL * 0.55, -6.5], [TL + 6, -5.5], [TL + 6, 6], [TL * 0.55, 7.5], [TL * 0.3, 13], [TL * 0.08, 15], [-4, 11]]), { fill: P.wood, tex: T('wood'), texOp: 0.55, shade: 0.4, inkW: 1.5 });
  f.line(TF([[0, -5], [TL + 4, -4]]), 1.1, P.woodL, { op: 0.8, straight: true });
  f.part(TF([[-6, -8], [2, -8], [2, 12], [-6, 10]]), { fill: '#2a2420', shade: 0.4, inkW: 1.1, sharp: true });   // horn butt plate
  // the lashing (bridle) that holds the prod in the tiller's front
  for (let i = 0; i < 4; i++) f.line(TF([[TL - 16 + i * 4, -7], [TL - 13 + i * 4, 7]]), 1.6, P.string, { op: 0.9 });
  // the nut (a horn wheel in the tiller), the string on it, and the bolt in the groove ahead of it, silvered head forward
  const nutL = E.len(sub(NUT, BT));
  f.part(TF(ell([nutL, -3], 6.5, 5, 0, 10)), { fill: '#d2c6a8', shade: 0.4, inkW: 1.1 });
  f.line(TF([[nutL + 2, -6], [TL + 10, -6]]), 3, '#3a2a22');
  f.part(TF([[TL + 8, -9], [TL + 24, -6], [TL + 8, -3]]), { fill: P.silver, shade: 0.3, inkW: 1, noHatch: true, sharp: true });
  f.line(TF([[TL + 9, -8], [TL + 22, -6.2]]), 1, '#ffffff', { op: 0.9 });
  f.part(TF([[nutL + 4, -6], [nutL + 20, -8], [nutL + 22, -6], [nutL + 20, -4]]), { fill: '#b7a98a', shade: 0.35, inkW: 0.8, cast: false });   // its vanes
  // the long trigger lever under the stock, from the nut back under the right hand
  f.line(TF([[nutL - 6, 9], [nutL - 60, 14], [nutL - 110, 17]]), 3.2, '#2a2c2f'); f.line(TF([[nutL - 8, 8.5], [nutL - 60, 13], [nutL - 106, 16]]), 1, P.steelL, { op: 0.5 });
  // a tarnished gold inlay down the stock (church work), and his beads wound three times round the fore-end
  f.line(TF([[18, 4], [TL * 0.5, 2]]), 1.4, P.gold, { op: 0.7 }); f.line(TF([[30, 4.5], [TL * 0.35, 3.5]]), 2, P.tarnish, { op: 0.4 });
  for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const x = nutL + 26 + k * 9 + i * 1.6, y = -7 + i * 2.8; f.part(TF(ell([x, y], 2.1, 2.1, 0, 6)), { fill: i % 2 ? '#3a2e24' : '#5a4636', shade: 0.4, inkW: 0.7, cast: false }); }
  { const bh = TF([[nutL + 40, 14]])[0]; f.line([bh, add(bh, [-2, 9]), add(bh, [1, 16])], 1.2, '#3a2e24'); f.part([add(bh, [-4, 14]), add(bh, [5, 14]), add(bh, [5, 17]), add(bh, [-4, 17])], { fill: P.gold, shade: 0.4, inkW: 0.8, sharp: true }); }
  // the far (left) fist under the fore-end
  f.bone('hand_f');
  {
    const X0 = E.len(sub(at(HXa), BT));
    const gl = P.leather, gd = mix(gl, '#000', 0.4), gL = mix(gl, '#fff', 0.3);
    f.part(TF([[X0 - 24, 8], [X0 - 8, 9], [X0 + 14, 9], [X0 + 18, 15], [X0 + 10, 24], [X0 - 10, 25], [X0 - 26, 19]]), { fill: gl, shade: 0.45, inkW: 1.3, tex: T('mottle'), texOp: 0.4 });   // the palm and heel of the hand under the tiller
    for (let i = 0; i < 4; i++) {   // fingers curling up over the near face of the tiller, index foremost
      const x = X0 + 11 - i * 7.2, fl = [[x - 3.2, 12], [x - 3.6, 0], [x - 2.4, -6.5], [x + 0.6, -8], [x + 3.2, -6], [x + 3.4, 2], [x + 3.2, 12]];
      f.part(TF(fl), { fill: i === 0 ? gl : mix(gl, '#000', 0.08 * i), shade: 0.45, inkW: 1.1, cast: false });
      f.line(TF([[x - 1.8, -5], [x + 1.6, -6.2]]), 1, gL, { op: 0.7 });
      f.line(TF([[x - 3, 2], [x + 3, 2]]), 0.8, gd, { op: 0.7 });
    }
    f.part(TF([[X0 - 28, 10], [X0 - 22, 6], [X0 - 22, 26], [X0 - 30, 24]]), { fill: mix(gl, '#000', 0.15), shade: 0.4, inkW: 1.1, cast: false });   // the glove's cuff
  }
  // the near prod arm, toward us, and its string to the nut: in front of the tiller and the hand
  f.bone('crossbow');
  f.line([pTip(-1), NUT], 1.6, P.string, { op: 0.95 });
  prodArm(-1);
  f.part(TF(ell([TL - 2, 0], 7, 9, 0, 10)), { fill: P.steelD, shade: 0.4, inkW: 1.1 });   // the prod's centre where it passes through

  // ================= NEAR (RIGHT) ARM: the coat sleeve, the bracer; the forearm along the side of the stock
  { const i0 = f.out.length; sleeve(SN, EN, WN, P.coat, 1.06); const body = f.out.splice(i0).join('\n');
    f.bone('upperarm_n'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EN, E.norm(sub(SN, EN)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); }
    f.bone('forearm_n'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EN, E.norm(sub(WN, EN)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); } }
  f.bone('hand_n');
  B.grip(f, WN, EN, cA, 19, P.leather, { cuff: true, maxBend: 45, name: 'pursuivant rear hand' });

  // ================= SHOULDER CAPE (the hood's): soot-grey wool over both shoulders, to the upper arm at the side and
  // to the top of the chest in front, a worn gold band at its hem, closed at the throat with a tarnished clasp
  f.bone('torso');
  {
    const ad = E.norm(sub(EN, SN)), an = [-ad[1], ad[0]];
    const sideHem = lp(SN, EN, 0.42), cape = [
      S.at(-0.42, -0.1), S.at(0.3, -0.1),
      onBody(coatP, 62, 0.06), onBody(coatP, 66, 0.22), onChest(coatP, 0.28, 0.33, 1.06), onChest(coatP, 0.0, 0.36, 1.06), onChest(coatP, -0.3, 0.33, 1.06),
      add(sideHem, mul(an, W(0.38))), add(add(sideHem, mul(an, -W(0.1))), mul(ad, 5)), add(sideHem, mul(an, -W(0.46))), add(SN, [-W(0.42), W(0.08)]), S.at(-0.78, 0.0)];
    f.part(cape, { fill: P.wool, tex: T('weave'), texOp: 0.5, shade: 0.45, k: 0.9 });
    const hemL = cape.slice(2, 10);
    f.line(hemL.map(q => add(q, [0, -2.5])), 3, P.goldD, { op: 0.85 }); f.line(hemL.map(q => add(q, [0, -3.5])), 0.9, P.gold, { op: 0.6 });
    f.stitches(hemL.map(q => add(q, [0, -5])), '#7a756c', 0.8);
    f.line([S.at(-0.6, 0.04), lerp(cape[8], cape[9], 0.5)], 1.2, INK, { op: 0.35 });
    f.line([S.at(-0.2, 0.0), onChest(coatP, -0.18, 0.3)], 1.1, INK, { op: 0.3 });
    f.flat([S.at(0.1, -0.06), onBody(coatP, 55, 0.08), onBody(coatP, 62, 0.22), onChest(coatP, 0.2, 0.3)], '#141210', { op: 0.25 });
    // clasp at the throat: a small worn gold plate, square, with the door's arch pricked into it
    const cq = onChest(coatP, 0.0, 0.0, 1.1);
    f.part([add(cq, [-6, -6]), add(cq, [6, -6]), add(cq, [6, 6]), add(cq, [-6, 6])], { fill: P.gold, shade: 0.45, inkW: 1.1, sharp: true });
    f.flat([add(cq, [-3, 5]), add(cq, [-3, -1]), add(cq, [0, -3.5]), add(cq, [3, -1]), add(cq, [3, 5])], P.goldD, { op: 0.9 });
    f.flat([add(cq, [2, -6]), add(cq, [6, -6]), add(cq, [6, 0])], P.tarnish, { op: 0.6 });
  }

  // ================= HEAD: face, then the hood's opening round it, then the hat
  f.bone('head');
  const hF = face(f, HC, HH, 0.05);
  // the hood's edge: from under the brim at the temple, down in front of the ear, under the jaw to the throat
  f.part(hF([[-0.08, -0.38], [0.02, -0.34], [-0.02, -0.1], [-0.04, 0.16], [0.02, 0.36], [0.12, 0.5], [0.2, 0.6], [0.3, 0.66], [0.1, 0.74], [-0.18, 0.66], [-0.32, 0.4], [-0.36, 0.0], [-0.3, -0.36]]), { fill: P.wool, tex: T('weave'), texOp: 0.45, shade: 0.45 });
  f.line(hF([[0.0, -0.34], [-0.04, -0.1], [-0.05, 0.16], [0.01, 0.36], [0.12, 0.5], [0.22, 0.6]]), 2, mix(P.wool, '#fff', 0.15), { op: 0.6 });
  f.line(hF([[-0.2, -0.1], [-0.24, 0.3], [-0.12, 0.6]]), 1.1, INK, { op: 0.35 });
  // the capotain: a tall crown narrowing a little to a flat top, a wide brim tipped down at the front (so its upper
  // face shows as a thin ellipse), a leather band with a pilgrim's badge of the abbey door
  const hat = frame(add(HC, [-3, -0.18 * HH]), 0.1, HH);
  const brimC = [0.02, -0.12];
  f.part(hat(ell(brimC, 0.98, 0.16, 0.06, 28)), { fill: P.coatD, shade: 0.45, k: 0.9 });
  f.part(hat([[-0.4, -0.12], [-0.36, -0.7], [-0.32, -0.94], [0.3, -0.94], [0.36, -0.7], [0.42, -0.12]]), { fill: P.coat, tex: T('mottle'), texOp: 0.45, shade: 0.5, k: 0.85 });
  f.part(hat(ell([-0.01, -0.94], 0.31, 0.05, 0.0, 16)), { fill: P.coatL, shade: 0.4, inkW: 1.1 });
  f.line(hat([[-0.3, -0.85], [-0.36, -0.3]]), 1.4, P.coatL, { op: 0.55 });
  f.part(hat([[-0.41, -0.26], [0.41, -0.26], [0.42, -0.16], [-0.41, -0.16]]), { fill: P.leather, shade: 0.4, inkW: 1.1 });
  const bdg = hat([[0.18, -0.25]])[0];
  f.part([add(bdg, [-6, 7]), add(bdg, [-6, -2]), add(bdg, [-4, -6]), add(bdg, [0, -8]), add(bdg, [4, -6]), add(bdg, [6, -2]), add(bdg, [6, 7])], { fill: '#8d8a7e', shade: 0.4, inkW: 1, sharp: true });
  f.flat([add(bdg, [-2.5, 6]), add(bdg, [-2.5, 0]), add(bdg, [0, -2.5]), add(bdg, [2.5, 0]), add(bdg, [2.5, 6])], P.goldD, { op: 0.95 });
  f.line([add(bdg, [-5, -2]), add(bdg, [-3, -6])], 1, P.goldL, { op: 0.8 });
  // the brim's near edge passes in front of the crown's foot; its rolled lip catches the light along the top
  f.part(hat([[-0.96, -0.1], [-0.6, -0.02], [0.0, 0.03], [0.6, -0.02], [1.0, -0.12], [0.62, -0.05], [0.0, -0.02], [-0.62, -0.06]]), { fill: P.coatD, shade: 0.45, inkW: 1.2 });
  f.line(hat([[-0.94, -0.14], [-0.5, -0.24], [0.0, -0.27], [0.5, -0.25], [0.96, -0.15]]), 1.3, P.coatL, { op: 0.6 });
  f.flat(hF([[-0.1, -0.3], [0.38, -0.28], [0.37, -0.02], [0.14, -0.05], [-0.06, -0.1]]), '#1a0f0b', { op: 0.3 });   // the brim's shadow across the brow and eyes
  f.scratches(hat([[-0.1, -0.6]])[0], 14, 4, '#6a625a');
  return f;
}

module.exports = { heroes: [{ key: 'pursuivant', w: 740, h: 820, build: () => pursuivant('base') }] };
