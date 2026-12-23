// The Billman: a new calling (design spec "Ostium new callings: Pursuivant and Billman", 2026-12-12; look agreed with
// Cole 2026-12-16). A common soldier of about 1470: kettle hat with a narrow brim (narrower than Ref C, so it does not
// echo the Pursuivant's capotain), a russet brigandine (cloth over riveted plates, not a breastplate), a quilted ochre
// jack under it, mail collar and skirt, steel only at the shoulders, elbows and knees, and an English bill: one flat
// narrow head with a forward hook at the top of the edge, a flat top spike and a small back spike on a rolled socket.
// Young-midlife: past thirty, stern, has seen the line break; not old, not naive.
// Built for the Living Ink rig (GUIDE.md section 4): joints first, every part complete under the pose, shoulder armour
// on the torso, couters and poleyns on the lower bones, the bill its own bone on the near hand (two-handed hold: IK).
'use strict';
const K = require('../kit');
const { E, B, G, INK } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;

// joint cut helpers (as dirAC.js)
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

// ---- palette (company colours plus ink, bone and grey; no blue: that is the Bulwark's and the Oracle's)
const P = {
  steel: '#7d838a', steelD: '#5a5f66', steelL: '#a9afb5',
  russet: '#6a3526', russetD: '#4a2419', jack: '#97703c', jackD: '#6f4f28', linen: '#b9ab8c',
  mail: '#5b5e62', hose: '#5c4a38', boot: '#46321f', leather: '#3d2a1c', leatherL: '#5a3e28',
  brass: '#a88a4c', ash: '#8b6a44', ashD: '#5e4429', skin: '#c49478', hair: '#3a2a1e', rust: '#6a3418',
};

// the Billman's own face: built on the shared head for its profile, then reworked plane by plane so he reads as a
// man in his thirties: firm skin, a straight jaw, a once-broken nose, eyes narrowed but not tired, clean-shaven a few
// days ago
function face(f, c, H, ang) {
  const skin = '#c29175', sock = mix(skin, '#2a1712', 0.6), lite = mix(skin, '#f3dcc4', 0.5);
  const F = B.head(f, c, H, ang, {
    skin, jaw: 1.14, chin: 0.03, nose: 1.02, hook: 0.35, mouth: 'set', squint: 0.45, browDown: 0.045, browW: 0.052, glint: true,
    hairCol: P.hair, iris: '#2b2a20', faceShade: 0.8, jawShade: 0.5,
    hair: [[-0.37, -0.22], [-0.42, -0.04], [-0.39, 0.13], [-0.3, 0.2], [-0.27, 0.08], [-0.25, -0.1], [-0.26, -0.22]],
    hairLines: [[[-0.36, -0.15], [-0.37, 0.06]], [[-0.31, -0.12], [-0.33, 0.12]]],
    scar: [[0.165, -0.215], [0.2, -0.13], [0.215, -0.085]],
  });
  // planes: lit forehead and cheekbone, hollow under the cheekbone, the jaw muscle's edge, chin plane
  f.flat(F([[0.04, -0.4], [0.22, -0.42], [0.3, -0.3], [0.2, -0.24], [0.06, -0.26]]), lite, { op: 0.22 });
  f.flat(F([[0.1, 0.0], [0.22, 0.02], [0.27, 0.08], [0.18, 0.1], [0.08, 0.06]]), lite, { op: 0.35 });
  f.flat(F([[0.04, 0.1], [0.18, 0.14], [0.2, 0.24], [0.1, 0.28], [0.0, 0.22]]), sock, { op: 0.22 });
  f.line(F([[-0.07, 0.18], [-0.05, 0.3], [0.0, 0.4]]), 1, sock, { op: 0.6 });
  f.flat(F([[0.2, 0.38], [0.3, 0.37], [0.33, 0.44], [0.26, 0.47], [0.2, 0.44]]), lite, { op: 0.25 });
  // a few days of beard: fine speckle along the jaw and lip, not a dark mask
  f.flat(F([[-0.05, 0.2], [0.14, 0.27], [0.3, 0.33], [0.32, 0.46], [0.14, 0.52], [-0.06, 0.45], [-0.15, 0.3]]), '#3a2a20', { op: 0.16 });
  f.flat(F([[0.17, 0.215], [0.33, 0.205], [0.35, 0.245], [0.2, 0.26]]), '#3a2a20', { op: 0.2 });
  for (let i = 0; i < 70; i++) {
    const t = f.r(), s2 = f.r();
    const p = [-0.1 + t * 0.42, 0.24 + s2 * 0.25 - Math.max(0, t - 0.6) * 0.1];
    f.flat(F(ell(p, 0.006, 0.006, 0, 4)), '#2a1d15', { op: 0.55 });
  }
  // eyes: heavy upper lid and a lower lid line; the furrow between the brows; the nose's old break
  f.line(F([[0.06, -0.062], [0.11, -0.072], [0.17, -0.066]]), 2, INK);
  f.line(F([[0.075, -0.035], [0.12, -0.03], [0.16, -0.04]]), 0.9, sock, { op: 0.8 });
  f.line(F([[0.23, -0.15], [0.24, -0.1]]), 1.1, INK, { op: 0.55 });
  f.line(F([[0.335, -0.02], [0.35, 0.0]]), 1.3, INK, { op: 0.7 });
  f.flat(F([[0.31, -0.06], [0.33, -0.03], [0.32, 0.03], [0.3, 0.0]]), lite, { op: 0.5 });
  // lower lip catches light; the mouth's corner turns down a hair
  f.line(F([[0.21, 0.305], [0.28, 0.303]]), 1.2, lite, { op: 0.6 });
  f.line(F([[0.17, 0.28], [0.155, 0.295]]), 1.1, INK, { op: 0.7 });
  return F;
}

// ---- PROPORTION CANON (measured, not eyeballed). Unit h = head height, crown to chin. 7 heads tall standing (real
// adult men run 7.5; half a head comes off below the chin for the game's slightly heavier head). Lengths below the chin
// are the 7.5-head anatomical figures scaled by 6/6.5:
//   chin -> shoulder line (acromion)  0.37h     shoulder line -> hip joints  2.03h
//   hip joint -> knee                 1.75h     knee -> ankle               1.57h     ankle -> sole  0.28h
//   shoulder -> elbow                 1.43h     elbow -> centre of fist     1.35h     foot length    1.05h
//   visible neck below the jaw (front) 0.18h: the trapezius rises 0.2h above the shoulder line, the collar sits on it
//   widths seen in this 3/4 view (35 deg off profile): shoulders 1.9h > hips 1.6h > waist 1.4h, all with padding
// Objects at the same scale (h = 23 cm): the bill is 6 ft = 7.95h; head of the bill 2.2h; hands 3h apart on the haft
// (70 cm), rear hand 1.5h from the butt; kettle hat brim 0.12h beyond the skull. Limbs are placed by two-bone IK from
// these lengths, so no joint is set by eye.
//
// ---- 3D layout (decided before drawing; every overlap below follows from it)
// He faces screen-right with the chest turned 35 deg toward us, so the camera sees his FRONT and his RIGHT side.
//   near = his RIGHT: right shoulder sits toward his back (screen-left), right leg is the rear, bracing leg.
//   far  = his LEFT: left shoulder at the chest's front edge, left leg leads with the knee bent.
// Right-handed bill guard ("high port"): right fist low at the front of the right hip, left fist forward at head height,
// haft at 45 deg across the front of the body, butt behind and below the right hand.
// Layers, back to front: far arm, far leg + its skirt panel, near leg + its skirt panel, torso, neck, collar, mail
// skirt and belt, head, bill, far fist, near arm, near spaulder, near fist.
function ik(A, T, l1, l2, pick) {
  const d = Math.min(E.len ? E.len(sub(T, A)) : Math.hypot(T[0] - A[0], T[1] - A[1]), (l1 + l2) * 0.999);
  const u = E.norm(sub(T, A)), a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const j1 = add(A, mul(rot(u, a), l1)), j2 = add(A, mul(rot(u, -a), l1));
  return pick(j1, j2);
}
function billman(path = 'base') {
  const f = new Fig(K.base(1201));
  const HOOK = path === 'hookman', SHIELD = path === 'shieldmate', BREAK = path === 'breaker';
  // HOUSE STATURE (Cole, 2026-12-16): the cast's stylised 6.4-head figure with the same 96 px head as every hero;
  // the Billman stands 95% of the Duelist's height (6.25 heads) and is thick-set. Within that, segments stay measured:
  //   chin-shoulder 0.33h (short thick neck)  shoulder-hip 1.85h  thigh 1.45h  shin 1.35h  ankle-sole 0.27h  = 5.25h
  //   upper arm 1.3h, forearm to centre of fist 1.22h; widths: shoulders 2.05h > hips 1.65h > waist 1.5h
  //   bill 6 ft against a man of about 168 cm = 6.8h: butt 1.3h behind the rear hand, hands 2.6h apart, head 1.86h
  const HH = 96, h = HH * 1.055, GY = 790;
  const L = { neck: 0.33 * h, torso: 1.85 * h, thigh: 1.45 * h, shin: 1.35 * h, ank: 0.27 * h, ua: 1.3 * h * 0.85, fa: 1.22 * h * 0.85 };   // arms at 85% of anatomical: closer to the cast's stylised arms (Cole)
  // legs: rear (near, right) braced almost straight, lead (far, left) bent; hips 0.45h apart in 3D, 0.22h on screen
  const Pv = [286, 528], HN = add(Pv, [-23, 0]), HF = add(Pv, [23, -2]);
  const AY = GY - L.ank;
  const reach = (Hp, k) => { const d = k * (L.thigh + L.shin), dy = AY - Hp[1]; return Math.sqrt(Math.max(0, d * d - dy * dy)); };
  const AN = [HN[0] - reach(HN, 0.99), AY], AF = [HF[0] + reach(HF, 0.9), AY];
  const fwd = (a, b) => (a[0] > b[0] ? a : b), back = (a, b) => (a[0] < b[0] ? a : b);
  const KN = ik(HN, AN, L.thigh, L.shin, fwd), KF = ik(HF, AF, L.thigh, L.shin, fwd);
  // spine: 2.03h from the hip joints to the shoulder line, leaning 10 deg into the guard
  const lean = 10 * Math.PI / 180, N = add(Pv, [Math.sin(lean) * L.torso, -Math.cos(lean) * L.torso]);
  const C = add(lerp(N, Pv, 0.5), [-5, 0]);
  const S = B.spine(N, C, Pv, h);
  // ---- THE BODY IN 3D. The trunk's cross-section at any height is an ellipse (depth 0.72 x width), turned 35 deg toward
  // the camera. A point on its surface is given by its angle theta round the body (0 = the breastbone, -90 = his right
  // side, toward us; +90 = his left side, away; 180 = the spine) and its height v on the spine. Anything that sits ON the
  // body (an emblem, rivet rows, a rope, a strap) is placed there and projected; nothing is placed "where it looks good".
  // prof is the garment's [v, back, front] silhouette profile, so the projection meets the drawn outline exactly.
  const C35 = Math.cos(35 * Math.PI / 180), S35 = Math.sin(35 * Math.PI / 180);
  const profAt = (prof, v) => { v = Math.max(prof[0][0], Math.min(prof[prof.length - 1][0], v)); for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1]; if (v >= a[0] && v <= b[0]) { const t = (v - a[0]) / ((b[0] - a[0]) || 1); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } } return [prof[0][1], prof[0][2]]; };
  const ellOf = (prof, v) => { const [b, fr] = profAt(prof, v), e = (fr + b) / 2, w = e / Math.hypot(0.72 * C35, S35); return { c: (fr - b) / 2, w, d: 0.72 * w }; };
  // surface point at angle th (deg), height v; vW: the height whose width to use (for points over the shoulder top); out: lift off the surface
  const onBody = (prof, th, v, vW = v, out = 1) => { const { c, w, d } = ellOf(prof, vW), t = th * Math.PI / 180; return S.at(c + (d * Math.cos(t) * C35 + w * Math.sin(t) * S35) * out, v); };
  // the brigandine's silhouette profile [v, back, front], shared by every path that wears it
  const brigP = [[0.04, 0.8, 0.7], [0.18, 0.78, 0.8], [0.3, 0.72, 0.81], [0.44, 0.58, 0.68], [0.58, 0.5, 0.57], [0.7, 0.49, 0.55], [0.8, 0.54, 0.58]];
  // laid rope (three twisted strands): a slanted groove and lit crest every 0.6 widths along it
  const laidRope = (pts, wd, col) => {
    f.line(pts, wd + 2.6, '#2a1d12'); f.line(pts, wd, col);
    let acc = 0; const step = Math.max(3, wd * 0.6);
    for (let i = 0; i < pts.length - 1; i++) {
      const A0 = pts[i], A1 = pts[i + 1], L0 = E.len(sub(A1, A0)), dd3 = E.norm(sub(A1, A0)), nn = [-dd3[1], dd3[0]];
      for (let d = (step - acc % step) % step; d < L0; d += step) {
        const q = add(A0, mul(dd3, d));
        f.line([add(add(q, mul(nn, -wd * 0.47)), mul(dd3, -wd * 0.3)), add(add(q, mul(nn, wd * 0.47)), mul(dd3, wd * 0.3))], Math.max(1, wd * 0.19), '#4a3820', { op: 0.9 });
        f.line([add(add(q, mul(nn, -wd * 0.35)), mul(dd3, -wd * 0.03)), add(add(q, mul(nn, wd * 0.16)), mul(dd3, wd * 0.3))], Math.max(0.9, wd * 0.16), '#eadcb4', { op: 0.85 });
      }
      acc += L0;
    }
    f.line(pts.map(q => add(q, [wd * 0.19, wd * 0.24])), Math.max(1, wd * 0.22), '#5a4630', { op: 0.55 });
  };
  const seen = th => { const t = th * Math.PI / 180; return -C35 * Math.sin(t) + S35 * Math.cos(t) / 0.72 > 0; };   // faces the camera
  // a design laid flat on the chest: lateral distance l (head units, + toward his left) and height v -> projected point
  const onChest = (prof, l, v) => { const { w } = ellOf(prof, v); return onBody(prof, Math.asin(Math.max(-0.999, Math.min(0.999, l / w))) * 180 / Math.PI, v); };
  const SN = add(N, [-42, 8]), SF = add(N, [42, 4]);          // shoulder joints 1.45h apart in 3D, 0.8h on screen
  const HC = add(N, [20, -(L.neck + 0.5 * HH)]);              // chin 0.37h above the shoulder line, head a little forward
  // the bill: 6 ft. Rear fist at the right hip's front, lead fist 3h up the haft at 45 deg
  // Hands 3h (70 cm) apart on a 45 deg haft; the lead arm reaches forward and the lead wrist turns along the haft (a
  // forward guard is held that way: the lead hand rides the haft, the rear hand steers), so its fist is allowed a
  // larger wrist turn than the default square grip.
  // Lead grip solved numerically: the left (far) forearm reaches from his far side to a haft in front of the chest, so
  // it points about 50 deg toward the camera and shows at 65% of its length. That lets it rise nearly upright under the
  // haft (about 40 deg off the haft's line), instead of lying along it. Haft at 50 deg, hands 2.1h apart.
  const th = 50 * Math.PI / 180, bd = [Math.cos(th), -Math.sin(th)], bA = Math.atan2(bd[1], bd[0]);
  const WN = add(Pv, [20, -8]), WF = add(WN, mul(bd, 2.1 * h));
  const BUTT = add(WN, mul(bd, -1.3 * h)), SOCK = add(WF, mul(bd, (6.8 - 1.3 - 2.1 - 1.86) * h)), HDS = 1.86 * h / 214;
  const EN = ik(SN, WN, L.ua, L.fa, back), EF = [426, 450];   // (2026-12-22: was 441, 425. The upper arm at its full length and the forearm less folded up on it, so the elbow hangs as the arm's lowest point, where its cop sits)

  f.joint('pelvis', Pv).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.06, -0.06), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('bill', WN, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  const ankle = (Kn, A) => add(E.norm(sub(A, Kn)), [0.6, 0]);
  const hoseF = mix(P.hose, '#000', 0.15);
  const W = x => x * h;                                         // widths in head units

  // JOINT ARMOUR (couter at the elbow, poleyn at the knee), built as it was worn:
  //  - the COP, a domed plate over the point of the joint (the elbow's tip, the kneecap), aimed along the bisector that
  //    points out of the bend;
  //  - the FAN, a fluted shell riveted to the cop on the OUTSIDE of the joint, guarding its side; only drawn where the
  //    outside faces the camera (the near limbs: his right side);
  //  - it is TIED by two arming points (laces) from its upper edge through eyelets in the sleeve or hose, and HELD by
  //    one buckled strap round the limb below the joint, so it cannot swing off.
  const jointArmour = (A0, J, A1, col, s, fan) => {
    const t = E.norm(add(E.norm(sub(J, A0)), E.norm(sub(J, A1))));           // out of the bend: the joint's point
    const up = E.norm(sub(A0, J)), dn = E.norm(sub(A1, J)), tn = [-t[1], t[0]];
    const colD = mix(col, '#000', 0.32), colL = mix(col, '#fff', 0.5);
    const r = 12 * s, edge = W(0.2) * s / 1.1;                                // cop radius; limb half-width at the joint
    const CC = add(J, mul(t, edge - r * 0.35));                               // cop sits ON the point, proud of the outline
    // strap round the lower limb, under the cop's lower rim, buckle on the side we see
    const sp = add(J, mul(dn, r * 1.5)), sn = [-dn[1], dn[0]];
    f.line([add(sp, mul(sn, -W(0.2) * s)), add(sp, mul(sn, W(0.2) * s))], 3, P.leather, { straight: true });
    f.part(ell(add(sp, mul(sn, -W(0.02))), 3.6, 3, Math.atan2(sn[1], sn[0]), 6), { fill: '#5a5c5f', shade: 0.4, inkW: 0.9 });
    // fan: a fluted shell on the outside of the joint, hinged to the cop and spreading back across the limb's side
    if (fan) {
      // scalloped shell: fluted, its hinge tucked under the cop, spreading back across the side of the joint
      const FF = frame(add(J, mul(t, r * 0.25)), Math.atan2(t[1], t[0]), s), shell = [];
      for (let i = 0; i <= 10; i++) { const a = -1.25 + i * 0.25, rr = (i % 2 ? 22 : 19); shell.push([2 - Math.cos(a) * rr, Math.sin(a) * rr * 0.85]); }
      shell.push([6, 10], [6, -10]);
      f.part(FF(shell), { fill: colD, shade: 0.4, k: 0.6 });
      for (let i = 0; i < 5; i++) { const a = -1.0 + i * 0.5; f.line(FF([[4, Math.sin(a) * 4], [2 - Math.cos(a) * 18, Math.sin(a) * 15.5]]), 1.4, INK, { op: 0.75 }); f.line(FF([[2, Math.sin(a + 0.1) * 4], [0 - Math.cos(a + 0.12) * 17, Math.sin(a + 0.12) * 14.5]]), 1, colL, { op: 0.55 }); }
    }
    // cop: a dome over the point, ridged, with a rolled rim on the side toward the bend
    const F = frame(CC, Math.atan2(t[1], t[0]), s);
    f.part(F([[-9, -12], [3, -13], [12, -6], [14, 0, 1], [12, 6], [3, 13], [-9, 12], [-12, 0]]), { fill: col, shade: 0.5, k: 0.75 });
    f.line(F([[-10, 0], [13, 0]]), 1.2, INK, { op: 0.5 });
    f.line(F([[-7, -5], [10, -4]]), 1.2, colL, { op: 0.9 });
    f.line(F([[-9, -12], [-12, 0], [-9, 12]]), 1.8, colD, { op: 0.9 });
    // two arming points from its top rim, up through eyelets in the sleeve or hose, tied, the ends hanging
    for (const o of [-0.45, 0.35]) {
      const e = add(add(CC, mul(up, r * 0.95)), mul(t, o * r)), h0 = add(e, mul(up, 8));
      f.line([e, h0], 1.6, P.leather);
      f.part(ell(h0, 2, 2, 0, 6), { fill: '#1d1712', shade: 0.3, inkW: 0.6, cast: false });
      f.line([h0, add(h0, add(mul(up, -2), mul(t, 6)))], 1.2, P.leather); f.line([h0, add(h0, add(mul(up, -5), mul(t, 2)))], 1.2, P.leather);
    }
  };
  // low laced ankle boot, hose gartered above it
  const ankleBoot = (Ax, col) => { B.boot(f, Ax, 1, 56, col, { tex: 'mottle1201', shaft: 0.42 }); T2.footWear(f, Ax, 56, col); for (let i = 0; i < 3; i++) f.line([add(Ax, [10 + i * 3, -16 + i * 7]), add(Ax, [20 + i * 3, -14 + i * 7])], 1.1, '#140e0a', { straight: true }); };
  // quilted linen skirt panel hanging from the hip over a thigh: vertical quilting channels, dirty frayed hem, a little
  // flare. It follows its thigh (drawn on the thigh bone), so the panels part where the legs part, as in Ref C.
  const linenPanel = (Hp, K, wTop, wHem, len, dark) => {
    const d = E.norm(sub(K, Hp)), n = [-d[1], d[0]];
    const top = add(Hp, mul(d, -0.12 * h)), hem = add(Hp, mul(d, len));
    const pts = [add(top, mul(n, -wTop / 2)), add(top, mul(n, wTop / 2)), add(hem, mul(n, wHem / 2 + 4)), add(hem, mul(n, wHem * 0.25)), add(add(hem, mul(d, 5)), mul(n, 0)), add(hem, mul(n, -wHem * 0.3)), add(hem, mul(n, -wHem / 2 - 4))];
    const col = dark ? mix(P.linen, '#000', 0.1) : P.linen;
    f.part(pts, { fill: col, tex: 'quilt1201', texOp: 0.45, shade: 0.42 });
    for (let i = 1; i < 6; i++) { const t = i / 6; f.line([lerp(pts[0], pts[1], t), lerp(lerp(pts[0], pts[1], t), lerp(pts[6], pts[2], t), 0.5), lerp(pts[6], pts[2], t)], 1.4, mix(col, '#3a2a18', 0.55), { op: 0.85 }); }
    T2.clipTo(f, pts, () => {
    f.flat([lerp(pts[6], pts[0], 0.2), lerp(pts[2], pts[1], 0.2), pts[2], pts[3], pts[4], pts[5], pts[6]], '#4a3420', { op: 0.4 }); // mud: the bottom fifth only
    f.flat([lerp(pts[6], pts[0], 0.34), lerp(pts[2], pts[1], 0.3), lerp(pts[2], pts[1], 0.2), lerp(pts[6], pts[0], 0.2)], '#4a3420', { op: 0.15 });
    for (let i = 0; i < 22; i++) { const q = add(lerp(pts[6], pts[2], f.r()), mul(d, -f.r() * f.r() * len * 0.45)), z = 0.8 + f.r() * 1.8; f.flat(ell(q, z * 1.3, z, f.r() * 3, 6), i % 3 ? '#4a3824' : '#7a6444', { op: 0.6 }); }
    });
    for (let i = 0; i < 7; i++) { const q = lerp(pts[6], pts[2], (i + 0.5) / 7); f.line([q, add(q, add(mul(d, 3 + f.r() * 5), mul(n, (f.r() - 0.5) * 3)))], 1, mix(col, '#000', 0.35), { op: 0.8 }); }
    T2.clipTo(f, pts, () => { for (const [u0, u1, v0, v1] of [[0.18, 0.3, 0.1, 0.72], [0.5, 0.44, 0.08, 0.9], [0.8, 0.72, 0.12, 0.8]]) { const A = lerp(lerp(pts[0], pts[1], u0), lerp(pts[6], pts[2], u0), v0), B2 = lerp(lerp(pts[0], pts[1], u1), lerp(pts[6], pts[2], u1), v1); T2.fold(f, [A, add(lerp(A, B2, 0.5), mul(n, 3)), B2], 5, mix(col, '#4a3828', 0.25), { lit: 0.45 }); } });
    f.stitches([lerp(pts[0], pts[6], 0.08), lerp(pts[1], pts[2], 0.08)], mix(col, '#000', 0.5), 0.8);
  };

  // quilted sleeve: swells over the muscle, tapers to the wrist, folds in the elbow's crook, gathered cuff; the
  // quilting channels run down the limb and follow its curve
  const sleeve = (Sx, Ex, Wx, col, w, foreshort) => {
    f.part(limb(Sx, Ex, W(0.5 * w), W(0.4 * w), { p: [[0.45, 0.16, 0.25]], q: [[0.4, 0.1, 0.25]] }), { fill: col, tex: 'quilt1201', texOp: 0.45 });
    for (const o of [-0.3, 0.05, 0.38]) f.line([lp(Sx, Ex, 0.08, W(o * 0.5 * w)), lp(Sx, Ex, 0.5, W(o * 0.56 * w)), lp(Sx, Ex, 0.92, W(o * 0.42 * w))], 1, mix(col, '#000', 0.45), { op: 0.65 });
    f.part(limb(Ex, Wx, W(0.42 * w), W(0.29 * w), { p: [[0.22, 0.2, 0.22]], q: [[0.25, 0.14, 0.2]] }), { fill: col, tex: 'quilt1201', texOp: 0.45 });
    for (const o of [-0.25, 0.1]) f.line([lp(Ex, Wx, 0.1, W(o * 0.42 * w)), lp(Ex, Wx, 0.35, W(o * 0.48 * w)), lp(Ex, Wx, 0.8, W(o * 0.3 * w))], 1, mix(col, '#000', 0.45), { op: 0.6 });
    // stuffed channels: each a lit ridge between its stitched valleys, puckering where the arm bends and at the cuff
    const chan = (a, b, wa, wb, p, q) => T2.clipTo(f, limb(a, b, W(wa * w), W(wb * w), { p, q }), () => {
      const h = t => W(wa + (wb - wa) * t) * w / 2 * 1.14, us = [-0.95, -0.5, -0.08, 0.34, 0.74, 1.1];
      for (let i = 0; i < us.length - 1; i++) { const m = (us[i] + us[i + 1]) / 2, lit = m > 0.1 ? 0.6 : m > -0.3 ? 0.4 : 0.14; f.stroke([0.02, 0.3, 0.62, 0.98].map(t => lp(a, b, t, h(t) * (m + 0.04))), W(0.075) * w, mix(col, '#ffeec4', 0.38), { op: lit }); }
      for (const u of us.slice(1, -1)) { const l = [0, 0.25, 0.5, 0.75, 1].map(t => lp(a, b, t, h(t) * u)); f.line(l, 2.2, mix(col, '#1a0e08', 0.66), { op: 0.75 }); for (let k = 0; k < 9; k++) { const t = 0.06 + k * 0.11; f.line([lp(a, b, t, h(t) * u - 3), lp(a, b, t + 0.012, h(t) * u), lp(a, b, t, h(t) * u + 3)], 1, mix(col, '#1a0e08', 0.6), { op: 0.6 }); } }
    });
    if (!foreshort) { chan(Sx, Ex, 0.5, 0.4, [[0.45, 0.16, 0.25]], [[0.4, 0.1, 0.25]]); chan(Ex, Wx, 0.42, 0.29, [[0.22, 0.2, 0.22]], [[0.25, 0.14, 0.2]]);
      T2.clipTo(f, limb(Ex, Wx, W(0.44 * w), W(0.31 * w), { p: [[0.22, 0.2, 0.22]], q: [[0.25, 0.14, 0.2]] }), () => { for (const [t, s2] of [[0.12, 1], [0.2, -1], [0.8, 1]]) T2.fold(f, T2.wrap(Ex, Wx, t, s2 * W(0.2 * w), -s2 * W(0.08 * w), 0.04, 0.04 * s2), 3.6, col); }); }
    const crook = E.norm(add(E.norm(sub(Sx, Ex)), E.norm(sub(Wx, Ex))));
    const cn = [-crook[1], crook[0]];   // two soft folds in the crook, curved, faint (sharp ones read as numerals)
    for (const k of [0.7, 1.0]) f.line([add(Ex, add(mul(crook, W(0.1 * k)), mul(cn, W(-0.04)))), add(Ex, add(mul(crook, W(0.18 * k)), mul(cn, W(0.05)))), add(Ex, add(mul(crook, W(0.26 * k)), mul(cn, W(0.07)))), add(Ex, add(mul(crook, W(0.32 * k)), mul(cn, W(0.03))))], 1, INK, { op: 0.35 });
    f.part(limb(lerp(Ex, Wx, 0.86), lerp(Ex, Wx, 0.97), W(0.32 * w), W(0.31 * w), { steps: 3, capA: false, capB: false }), { fill: mix(col, '#000', 0.12), shade: 0.4, inkW: 1 });
  };
  // ================= BREAKER: a war hammer (Cole's ref 7: beak and hammer, top spike, long langets, leather grip)
  // slung across his back on a leather sling. 3D: it hangs behind the shoulders, haft running down from behind the
  // right shoulder to the left hip, so the head (above and behind the right shoulder) and the butt show past the body.
  // Haft about 0.9 m (3.6h); the beak points back, away from his head; the hammer face points toward it.
  if (BREAK) {
    f.bone('torso');
    const MH = add(SN, [-W(0.72), -W(1.05)]), MB = add(Pv, [W(0.7), W(0.5)]), md = E.norm(sub(MH, MB));
    f.part(limb(MB, MH, 9, 9.5, { steps: 8, capK: 0.4 }), { fill: '#5a3424', tex: 'wood1201', texOp: 0.6, shade: 0.45 });
    const MF = frame(MH, Math.atan2(md[1], md[0]), 1);
    // langets: two steel strips nailed down the haft from the head, most of its length
    for (const y of [-4, 4]) { f.part(MF([[-150, y - 1.8], [-10, y - 2], [-10, y + 2], [-150, y + 1.8]]), { fill: '#9aa0a6', shade: 0.4, inkW: 0.9, sharp: true }); for (let i = 0; i < 3; i++) f.rivet(MF([[-130 + i * 50, y]])[0], 1.4, '#c8ccd0'); }
    // leather grip and butt cap at the bottom
    const MG0 = lerp(MB, MH, 0.04), MG1 = lerp(MB, MH, 0.24);
    f.part(limb(MG0, MG1, 11, 11, { steps: 4 }), { fill: '#3a2a20', shade: 0.4, inkW: 1 });
    for (let i = 0; i < 9; i++) { const q = lerp(MG0, MG1, (i + 0.5) / 9); f.line([add(q, mul([-md[1], md[0]], -5.5)), add(add(q, mul([-md[1], md[0]], 5.5)), mul(md, 4))], 1, '#1c140e', { op: 0.8 }); }
    f.part(limb(add(MB, mul(md, -3)), add(MB, mul(md, 8)), 13, 12, { steps: 3 }), { fill: '#8a9096', shade: 0.45, inkW: 1 });
    // the head: square socket, top spike, curved beak (back), flared crowned hammer (front)
    f.part(MF([[8, -8], [4, -26], [-4, -42], [-16, -56, 1], [-9, -40], [-5, -24], [-8, -8]]), { fill: '#a9afb5', shade: 0.4, k: 0.8, noHatch: true });
    f.line(MF([[6, -10], [2, -26], [-5, -41], [-15, -54]]), 1.3, '#eef1f2', { op: 0.9 });
    f.part(MF([[-6, 8], [6, 8], [5, 18], [-5, 18]]), { fill: '#8e949a', shade: 0.4, inkW: 1, sharp: true });
    // the hammer: a flared bell two-thirds the beak's length, its face crowned with four pyramid teeth (as ref 7)
    f.part(MF([[-7, 14], [7, 14], [14, 34, 1], [-14, 34, 1]]), { fill: '#a9afb5', shade: 0.4, inkW: 1.1, sharp: true, noHatch: true });
    f.line(MF([[5, 16], [11, 32]]), 1.2, '#eef1f2', { op: 0.85 });
    for (let i = 0; i < 4; i++) f.part(MF([[-14 + i * 7, 34], [-7 + i * 7, 34], [-10.5 + i * 7, 39, 1]]), { fill: '#8e949a', shade: 0.4, inkW: 0.9, sharp: true, noHatch: true });
    f.part(MF([[12, -6], [54, 0, 1], [12, 6]]), { fill: '#a9afb5', shade: 0.4, inkW: 1.1, sharp: true, noHatch: true });
    f.part(MF([[-14, -9], [14, -9], [14, 9], [-14, 9]]), { fill: '#7d838a', shade: 0.45, inkW: 1.2, sharp: true });
    f.rivet(MF([[-6, 0]])[0], 2); f.rivet(MF([[6, 0]])[0], 2);
    f.line(MF([[-13, -7], [13, -7]]), 1, '#c8ccd0', { op: 0.7 });
    // the sling: a leather loop round the haft under the head, its strap running down behind the right shoulder
    const LP = lerp(MB, MH, 0.86);
    f.part(limb(add(LP, mul(md, -5)), add(LP, mul(md, 5)), 14, 14, { steps: 3, capA: false, capB: false }), { fill: '#3a2a1c', shade: 0.4, inkW: 1.1 });
    f.line([add(LP, mul(md, -4)), add(LP, mul(md, 4))], 1, '#7a5a3c', { op: 0.6 });
    f.line([LP, onBody(brigP, -122, 0.04, 0.08, 1.04)], 5.5, '#2e2016');   // (the brigandine's profile)
  }

  // ================= FAR (LEFT) ARM: from the chest's front edge, reaching forward to the lead grip
  // back of the linen skirt: hangs between the parted legs, behind both
  f.bone('pelvis');
  {
    const a = add(HN, [-10, 0.1 * h]), b = add(HF, [10, 0.1 * h]);
    const bk = [a, b, add(lerp(HF, KF, 0.72), [-8, 0]), add(Pv, [10, 1.15 * h]), add(Pv, [-8, 1.22 * h]), add(Pv, [-26, 1.12 * h]), add(lerp(HN, KN, 0.72), [10, 0])];
    f.part(bk, { fill: mix(P.linen, '#000', 0.3), tex: 'quilt1201', texOp: 0.45, shade: 0.35 });
    for (let i = 1; i < 5; i++) { const t = i / 5; f.line([lerp(a, b, t), lerp(bk[6], bk[2], t)], 1, '#1f1a14', { op: 0.55 }); }
    f.flat([bk[2], bk[3], bk[4], bk[5], bk[6], lerp(bk[6], a, 0.12), lerp(bk[2], b, 0.12)], '#4a3420', { op: 0.3 });
  }
  // the far arm is one garment in one value, a step darker than the near arm (it is turned from the light)
  const farCol = mix(P.jackD, '#000', HOOK ? 0.2 : 0.12);
  T2.setSleeve(f, SF, EF, WF, [W(0.52), W(0.48), W(0.4), W(0.42), W(0.3)], farCol, ['upperarm_f', 'forearm_f'], split, side, { tex: 'quilt', full: 0.35, after: ({ pu, pv, h, dk, lt }) => {   // the stuffed channels, running down the arm and round the elbow
    for (const x of [-0.62, -0.18, 0.28, 0.72]) for (const [g, a, b, m, n2] of [[pu, 0.0, 0.94, h[0], h[2]], [pv, 0.08, 1.0, h[3], h[4]]]) { const a2 = g === pv && x < 0 ? 0.32 : a, b2 = g === pu && x < 0 ? 0.68 : b, l = [0, 0.33, 0.66, 1].map(k => g(a2 + (b2 - a2) * k, x * (m + (n2 - m) * k))); f.line(l, 2.2, dk, { op: 0.7 }); f.line(l.map(q => add(q, [-2.6, 0])), 2.4, lt, { op: 0.3 }); } } });
  f.bone('forearm_f');
  if (!HOOK) jointArmour(SF, EF, WF, mix(P.steelD, '#000', 0.1), 0.95, false);

  // ================= FAR (LEFT) LEG, the lead leg, and the linen panel that hangs over it
  f.bone('thigh_f');
  f.part(limb(HF, KF, W(0.694), W(0.47), { q: [[0.3, 0.16, 0.2]], folds: [[0.86, 'p', 0.3]] }), { fill: hoseF, tex: 'weave1201', texOp: 0.45 });
  f.bone('shin_f');
  f.part(limb(KF, AF, W(0.47), W(0.302), { p: [[0.25, 0.25, 0.16]] }), { fill: hoseF, tex: 'weave1201', texOp: 0.45 });
  T2.shinCloth(f, KF, AF, W(0.47), W(0.302), hoseF);
  split(f, () => ankleBoot(AF, mix(P.boot, '#000', 0.12)), [['shin_f', side(AF, mul(ankle(KF, AF), -1), 17)], ['foot_f', side(AF, ankle(KF, AF), 17)]]);
  f.bone('shin_f');
  f.line([lp(KF, AF, 0.72, -W(0.17)), lp(KF, AF, 0.74, W(0.17))], 2.6, P.leather, { straight: true });   // garter above the boot
  if (!HOOK) jointArmour(HF, KF, AF, P.steelD, 1.15, false);
  f.bone('thigh_f');
  linenPanel(HF, KF, W(0.82), W(0.98), 1.12 * h, true);

  // ================= NEAR (RIGHT) LEG, the rear leg, in front of the lead leg where they cross; its linen panel
  f.bone('thigh_n');
  f.part(limb(HN, KN, W(0.717), W(0.47), { q: [[0.3, 0.14, 0.2]], folds: [[0.84, 'p', 0.3]] }), { fill: P.hose, tex: 'weave1201', texOp: 0.45 });
  f.bone('shin_n');
  f.part(limb(KN, AN, W(0.47), W(0.302), { p: [[0.26, 0.24, 0.16]] }), { fill: P.hose, tex: 'weave1201', texOp: 0.45 });
  T2.shinCloth(f, KN, AN, W(0.47), W(0.302), P.hose);
  split(f, () => ankleBoot(AN, P.boot), [['shin_n', side(AN, mul(ankle(KN, AN), -1), 17)], ['foot_n', side(AN, ankle(KN, AN), 17)]]);
  f.bone('shin_n');
  f.line([lp(KN, AN, 0.72, -W(0.17)), lp(KN, AN, 0.74, W(0.17))], 2.6, P.leather, { straight: true });   // garter above the boot
  if (!HOOK) jointArmour(HN, KN, AN, P.steel, 1.2, true);
  f.spatter(lerp(KN, AN, 0.5), 12, 10, '#3b2a1a');
  f.bone('thigh_n');
  linenPanel(HN, KN, W(0.86), W(1.02), 1.12 * h, false);

  // ================= TORSO
  f.bone('torso');
  f.part([S.at(-0.5, -0.02), S.at(-0.26, -0.13), S.at(0.12, -0.14), S.at(0.22, -0.02)], { fill: mix(P.mail, '#000', 0.25), tex: 'mail1201', texOp: 0.85 }); // back of the collar ring, behind the neck
  // athletic torso: the chest stands out past the belly, the waist pulls in front and back, the hips flare a little
  const jackP = [[-0.1, 0.37, 0.28], [0.03, 0.84, 0.72], [0.18, 0.8, 0.82], [0.3, 0.74, 0.83], [0.44, 0.6, 0.7], [0.58, 0.52, 0.59], [0.72, 0.51, 0.57], [0.88, 0.6, 0.64], [1.0, 0.66, 0.68]];
  f.part(S.shape(jackP), { fill: P.jack, tex: 'quilt1201', texOp: 0.6 });
  if (!HOOK) {
  f.part(S.shape(brigP), { fill: P.russet, tex: 'weave1201', texOp: 0.5, shade: 0.42 });
  const wAt = v => {
    for (let i = 0; i < brigP.length - 1; i++) { const a = brigP[i], b = brigP[i + 1]; if (v >= a[0] && v <= b[0]) { const t = (v - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } }
    return [brigP[brigP.length - 1][1], brigP[brigP.length - 1][2]];
  };
  f.flat([S.at(-0.78, 0.06), S.at(-0.46, 0.06), S.at(-0.32, 0.5), S.at(-0.3, 0.76), S.at(-0.48, 0.76), S.at(-0.5, 0.5)], '#1d0f0a', { op: 0.28 }); // right flank turned from the light
  // the step under the chest: the belly plane sits back and in shadow, the chest catches the light
  f.flat([S.at(0.86, 0.32), S.at(0.6, 0.4), S.at(0.2, 0.43), S.at(-0.2, 0.44), S.at(-0.2, 0.7), S.at(0.58, 0.7), S.at(0.72, 0.44)], '#1d0f0a', { op: 0.26 });
  f.line([S.at(0.86, 0.33), S.at(0.62, 0.41), S.at(0.3, 0.44), S.at(0.0, 0.45)], 1.4, '#1d0f0a', { op: 0.55 });
  f.flat([S.at(0.2, 0.16), S.at(0.7, 0.2), S.at(0.8, 0.3), S.at(0.5, 0.34), S.at(0.2, 0.3)], mix(P.russet, '#e0b090', 0.3), { op: 0.22 });
  // plate rows: each row a line round the body; plates every 24 deg, three rivets each; only what faces us is drawn,
  // so the rows crowd together where the chest turns away
  for (let r = 0; r < 6; r++) {
    const v = 0.14 + r * 0.105, row = [];
    for (let th = -150; th <= 80; th += 6) if (seen(th)) row.push(onBody(brigP, th, v + 0.075));
    f.line(row, 1.6, P.russetD, { op: 0.75 });
    f.line(row.map(q => add(q, [0, -2.2])), 1, mix(P.russet, '#e0b090', 0.25), { op: 0.35 });
    for (let th = -144; th <= 76; th += 24) for (const dth of [-6, 0, 6]) if (seen(th + dth)) f.rivet(onBody(brigP, th + dth, v + 0.035 + (dth === 0 ? -0.012 : 0)), 1.9, P.brass);
  }
  // closure down the centre front: three straps across the opening at the breastbone, buckles on his right of it
  for (let i = 0; i < 3; i++) {
    const v = 0.2 + i * 0.17, L0 = l => onChest(brigP, l, v), L1 = l => onChest(brigP, l, v + 0.05);
    f.part([L0(-0.18), L0(0.16), L1(0.16), L1(-0.18)], { fill: P.leather, shade: 0.4, inkW: 1.1, sharp: true });
    f.part([onChest(brigP, -0.14, v - 0.012), onChest(brigP, -0.05, v - 0.012), onChest(brigP, -0.05, v + 0.067), onChest(brigP, -0.14, v + 0.067)], { fill: '#5a5c5f', shade: 0.45, inkW: 1, sharp: true });
  }
  if (!SHIELD && !BREAK) {
  // livery patch on the breast: a square of faded linen sewn on, the abbey's door worked in brown: flat sill, round
  // arch, two iron hinge straps. Square, so it can never read as an eye at game size.
  // laid flat on the right breast (centred 0.42h to his right of the breastbone) and projected with the chest's turn
  const LQ = q => onChest(brigP, -0.42 + q[0] * 1.25 / h, 0.3 + q[1] * 1.25 / L.torso);
  f.part([[-16, -16], [16, -17], [17, 16], [-16, 17]].map(LQ), { fill: '#bdb092', shade: 0.4, tex: 'weave1201', texOp: 0.4, inkW: 1.1, sharp: true });
  f.part([[-8, 12, 1], [-8, -2], [-6, -8], [0, -11], [6, -8], [8, -2], [8, 12, 1]].map(LQ), { fill: '#5a4430', shade: 0.3, inkW: 1, inkHeavy: 1.4, cast: false });
  f.line([[-11, 12.5], [11, 12.5]].map(LQ), 2.2, '#3a2a1c', { straight: true });
  for (const y of [-2, 7]) f.line([[-8, y], [4, y]].map(LQ), 1.6, '#1c1c1c', { straight: true });
  f.line([[0, -10], [0, 12]].map(LQ), 0.8, '#2a1d14', { op: 0.7 });
  f.stitches([[-14, -14], [14, -15], [15, 14], [-14, 15], [-14, -14]].map(LQ), '#d9cba8', 0.8);
  f.flat([[9, -17], [16, -17], [17, -9]].map(LQ), P.russetD, { op: 0.85 });
  }
  f.flat(ell(S.at(-0.3, 0.66), 16, 9, 0.2, 12), '#2a120c', { op: 0.35 });
  f.stitches([S.at(0.36, 0.16), S.at(0.5, 0.2), S.at(0.64, 0.27)], '#c8b896', 1);
  f.scratches(S.at(0.3, 0.5), 20, 5, '#c9a690');


  // BREAKER: the brigandine has been hacked once, hard: a single long diagonal cut across the chest with the plates bared
  // and a light edge on them, threads at both lips, and one flap of cloth hanging from its lower lip
  if (BREAK) {
    const [tb2, tf2] = wAt(0.44), tu2 = u => -tb2 * 0.85 + (tf2 * 0.85 + tb2 * 0.85) * u;
    const A = [-0.1, 0.46], Bc = [0.9, 0.7], N2 = 14, up2 = [], lo2 = [];
    for (let i = 0; i <= N2; i++) { const t = i / N2, u = tu2(A[0] + (Bc[0] - A[0]) * t), v = A[1] + (Bc[1] - A[1]) * t, w = 0.035 * Math.sin(Math.PI * t) + 0.006; up2.push(S.at(u, v - w)); lo2.push(S.at(u, v + w)); }
    f.part([...up2, ...lo2.slice().reverse()], { fill: '#1c120c', shade: 0.2, inkW: 1.4, cast: false });            // the gap: dark
    for (const [i0, i1] of [[3, 6], [7, 10]]) {                                                                  // two plates show in it
      const pl = [lerp(up2[i0], lo2[i0], 0.3), lerp(up2[i1], lo2[i1], 0.3), lerp(up2[i1], lo2[i1], 0.85), lerp(up2[i0], lo2[i0], 0.85)];
      f.part(pl, { fill: '#6a6e74', shade: 0.4, inkW: 1, sharp: true, cast: false });
      f.line([pl[0], pl[1]], 1.1, P.steelL, { op: 0.85 }); f.rivet(lerp(pl[0], pl[2], 0.5), 1.5, '#9a9a96');
    }
    for (let i = 1; i < N2; i++) for (const [lip, sg] of [[up2, 1], [lo2, -1]]) { const q = lip[i]; f.line([q, add(q, [(f.r() - 0.5) * 4, sg * (2 + f.r() * 3)])], 1.6, mix(P.russet, '#000', 0.3), { op: 0.95 }); }   // frayed russet lips
    const fl = [lo2[4], lo2[8], add(lo2[8], [2, 0.34 * h]), add(lo2[7], [-2, 0.3 * h]), add(lo2[6], [-1, 0.38 * h]), add(lo2[5], [-3, 0.3 * h]), add(lo2[4], [-1, 0.33 * h])];   // hangs straight, ragged
    f.part(fl, { fill: P.russetD, tex: 'weave1201', texOp: 0.5, shade: 0.4 });
    f.part([fl[0], fl[1], add(fl[1], [0, 5]), add(fl[0], [0, 5])], { fill: '#8a7a5c', shade: 0.4, inkW: 0.9, cast: false });   // its lining, where it folds over
    for (let i = 0; i < 2; i++) f.rivet(lerp(fl[6], fl[2], 0.35 + i * 0.3), 1.7, P.brass);
    for (let i = 2; i < 7; i++) f.line([fl[i], add(fl[i], [(f.r() - 0.5) * 3, 3 + f.r() * 3])], 1.2, mix(P.russet, '#000', 0.4));
  }
  // SHIELDMATE: a sleeveless livery tabard over the brigandine, belted at the waist: a pale front panel bearing the
  // abbey's door large (brown, never a red cross), dark edging, the brigandine showing at the shoulders and the flank
  if (SHIELD) {
    // the tabard's front panel hangs over the chest from 0.62h to his right of the breastbone round to the far edge
    const tb = [onChest(brigP, -0.62, 0.02), ...[0.02, 0.3, 0.5, 0.72].map(v => onBody(brigP, 75, v)), onChest(brigP, -0.6, 0.72), onChest(brigP, -0.64, 0.4)];
    f.part(tb, { fill: '#c7bc9e', tex: 'weave1201', texOp: 0.45, shade: 0.28 });
    f.line([...tb, tb[0]], 2.4, '#4a3a2a', { op: 0.9 });
    // the abbey door is the Shieldmate's cross: centred on the breastbone, laid on the chest, turning away with it
    const DQ = q => onChest(brigP, q[0] * 3.4 / h, 0.34 + q[1] * 3.4 / L.torso);
    // the emblem, like a Templar cross on a surcoat: a flat shape of dark umber cloth sewn on, an arched doorway with
    // its threshold, edged with stitching. No planks, hinges or handle: it is a sign, not a door.
    const door = [[-8.5, 14, 1], [-8.5, -2], [-6.5, -10], [0, -13.5], [6.5, -10], [8.5, -2], [8.5, 14, 1]];
    f.part(door.map(DQ), { fill: '#7a5236', shade: 0.15, inkW: 1.6, cast: false, tex: 'weave1201', texOp: 0.25 });     // the arch, a warm umber cloth
    const inner = [[-3.8, 14, 1], [-3.8, 0], [-2.8, -4.8], [0, -6.6], [2.8, -4.8], [3.8, 0], [3.8, 14, 1]];
    f.part(inner.map(DQ), { fill: '#2e1d12', shade: 0.1, inkW: 0.9, cast: false });                                // the doorway, a step darker
    f.part([[-11, 14], [11, 14], [11, 17.5], [-11, 17.5]].map(DQ), { fill: '#54361f', shade: 0.15, inkW: 1.4, cast: false, sharp: true });   // the threshold, a little wider than the door
    f.stitches([[-10, 14.6], [10, 14.6]].map(DQ), '#efe2bf', 1.2);
    f.stitches([...door, door[0]].map(q => DQ([q[0] * 0.9, q[1] * 0.94 + 0.5])), '#efe2bf', 1.4);
    f.flat(ell(S.at(-0.05, 0.62), 12, 7, 0.2, 10), '#3b2a1a', { op: 0.3 });
    f.stitches([S.at(0.5, 0.08), S.at(0.7, 0.26)], '#8a7a5a', 1);
  }
  } else {
  // HOOKMAN: no brigandine. A padded jack (Ref 6): quilting channels that wrap round the body, laced up the centre
  // front with a crossed cord, chains sewn down the sleeves (see the arms)
  const wAtJ = v => { for (let i = 0; i < jackP.length - 1; i++) { const a = jackP[i], b = jackP[i + 1]; if (v >= a[0] && v <= b[0]) { const t = (v - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } } return [0.6, 0.6]; };
  f.flat([S.at(-0.78, 0.06), S.at(-0.46, 0.06), S.at(-0.32, 0.5), S.at(-0.3, 0.9), S.at(-0.5, 0.9), S.at(-0.5, 0.5)], '#1d0f0a', { op: 0.25 });
  f.flat([S.at(0.8, 0.32), S.at(0.6, 0.4), S.at(0.2, 0.43), S.at(-0.2, 0.44), S.at(-0.2, 0.72), S.at(0.58, 0.72), S.at(0.7, 0.44)], '#1d0f0a', { op: 0.22 });
  for (let r = 0; r < 9; r++) {
    const v = 0.1 + r * 0.095, row = [];
    for (let th = -150; th <= 80; th += 6) if (seen(th)) row.push(onBody(jackP, th, v));
    f.line(row, 1.5, P.jackD, { op: 0.85 }); f.line(row.map(q => add(q, [0, -2])), 1, mix(P.jack, '#fff', 0.3), { op: 0.4 });
  }
  // laced closed at the breastbone
  f.line([0.0, 0.3, 0.6, 0.85].map(v => onChest(jackP, 0, v)), 1.4, P.jackD, { op: 0.9 });
  for (let i = 0; i < 7; i++) { const v = 0.06 + i * 0.11; f.line([onChest(jackP, -0.07, v), onChest(jackP, 0.07, v + 0.055)], 1.3, '#a8987a'); f.line([onChest(jackP, 0.07, v), onChest(jackP, -0.07, v + 0.055)], 1.3, '#a8987a'); }
  f.flat(ell(S.at(-0.28, 0.64), 15, 9, 0.2, 12), '#2a120c', { op: 0.3 });
  }

  // ================= NECK: 0.18h shows below the jaw; its base disappears into the collar ring on the trapezius
  f.bone('head');
  const NB = S.at(0.04, -0.04), NT = add(HC, [-4, 0.3 * HH]);
  f.part(limb(NB, NT, W(0.52), W(0.45)), { fill: '#b8866a', shade: 0.5, tex: 'mottle1201', texOp: 0.3 });
  f.flat(limb(lerp(NB, NT, 0.3), NT, W(0.44), W(0.4), { steps: 3 }), '#2a1712', { op: 0.3 });
  f.line([add(HC, [-0.1 * HH, 0.3 * HH]), add(NB, [6, -2])], 1.1, mix('#b8866a', '#000', 0.45), { op: 0.6 });
  // ================= COLLAR ring: front half over the neck's base, top at the trapezius line (0.17h above the shoulders)
  f.bone('torso');
  if (SHIELD) {
    // GORGET: two lames of plate round the neck, rolled top edge, buckled at the near side, riveted to a leather lining
    const g1 = [S.at(-0.52, 0.06), S.at(-0.4, -0.06), S.at(-0.2, -0.1), S.at(0.2, -0.1), S.at(0.44, -0.05), S.at(0.58, 0.06), S.at(0.52, 0.15), S.at(0.2, 0.12), S.at(-0.2, 0.13), S.at(-0.5, 0.15)];
    f.part(g1, { fill: P.steel, shade: 0.5, k: 0.85 });
    f.part([S.at(-0.42, -0.02), S.at(-0.2, -0.13), S.at(0.2, -0.13), S.at(0.46, -0.03), S.at(0.42, 0.03), S.at(0.2, -0.04), S.at(-0.2, -0.04), S.at(-0.4, 0.04)], { fill: P.steelD, shade: 0.45, inkW: 1.2 });
    f.line([S.at(-0.42, -0.025), S.at(-0.2, -0.135), S.at(0.2, -0.135), S.at(0.46, -0.035)], 2.6, P.steel);
    f.line([S.at(-0.48, 0.1), S.at(-0.2, 0.09), S.at(0.2, 0.08), S.at(0.54, 0.1)], 1.2, P.steelL, { op: 0.7 });
    for (let i = 0; i < 4; i++) f.rivet(S.at(-0.36 + i * 0.26, 0.12), 1.9, P.brass);
    f.part([S.at(-0.5, 0.0), S.at(-0.4, -0.02), S.at(-0.38, 0.07), S.at(-0.48, 0.09)], { fill: P.leather, shade: 0.4, inkW: 1, sharp: true });
    f.part(ell(S.at(-0.44, 0.04), 3.4, 3, 0, 6), { fill: '#5a5c5f', shade: 0.4, inkW: 0.8 });
  } else if (BREAK) {
    // BREAKER GORGET (Cole's refs): a plate collar closed round the neck, and a V-shaped plate on the upper chest
    // centred on the breastbone, laid on the real chest; brass rivets along its rolled edge
    const gv = [onChest(brigP, -0.62, 0.0), onChest(brigP, -0.3, -0.04), onChest(brigP, 0.3, -0.04), onBody(brigP, 70, 0.0), onBody(brigP, 70, 0.1), onChest(brigP, 0.0, 0.34), onChest(brigP, -0.6, 0.12)];
    f.part(gv, { fill: P.steel, shade: 0.5, k: 0.7 });
    f.line([onChest(brigP, -0.56, 0.12), onChest(brigP, 0.0, 0.33), onBody(brigP, 68, 0.1)], 2.8, P.steelD);
    f.line([onChest(brigP, -0.54, 0.09), onChest(brigP, 0.0, 0.29), onBody(brigP, 66, 0.08)], 1.2, P.steelL, { op: 0.8 });
    for (const [l, v] of [[-0.42, 0.13], [-0.2, 0.22], [0.0, 0.29], [0.2, 0.2]]) f.rivet(onChest(brigP, l, v), 1.9, P.brass);
    const gc = [S.at(-0.46, 0.02), S.at(-0.36, -0.1), S.at(-0.14, -0.15), S.at(0.2, -0.14), S.at(0.42, -0.06), S.at(0.5, 0.04), S.at(0.2, -0.02), S.at(-0.2, -0.02)];
    f.part(gc, { fill: P.steelD, shade: 0.45, k: 0.7 });
    f.line([S.at(-0.36, -0.105), S.at(-0.14, -0.155), S.at(0.2, -0.145), S.at(0.42, -0.065)], 2.6, P.steel);
  } else if (HOOK) {
    // HOOKMAN: the jack's own standing collar, quilted, open at the throat, laced
    const qc = [S.at(-0.5, 0.06), S.at(-0.38, -0.08), S.at(-0.18, -0.13), S.at(0.06, -0.13), S.at(0.28, -0.07), S.at(0.32, 0.05), S.at(0.1, 0.03), S.at(-0.2, 0.04), S.at(-0.48, 0.12)];
    f.part(qc, { fill: P.jack, tex: 'quilt1201', texOp: 0.6, shade: 0.45 });
    for (let i = 1; i < 4; i++) f.line([S.at(-0.48 + i * 0.18, -0.1), S.at(-0.48 + i * 0.18, 0.05)], 1, P.jackD, { op: 0.8 });
  } else {
  const cr = [S.at(-0.88, 0.07), S.at(-0.6, -0.04), S.at(-0.3, -0.085), S.at(0.1, -0.09), S.at(0.42, -0.07), S.at(0.7, 0.0), S.at(0.9, 0.08), S.at(0.8, 0.19), S.at(0.3, 0.16), S.at(-0.3, 0.18), S.at(-0.9, 0.17)];
  f.part(cr, { fill: P.mail, tex: 'mail1201', texOp: 0.85, shade: 0.45 });
  f.line([S.at(-0.88, 0.17), S.at(-0.3, 0.19), S.at(0.3, 0.17), S.at(0.8, 0.2)], 1.2, '#222', { op: 0.7 });
  f.line([S.at(-0.5, -0.06), S.at(-0.2, -0.075), S.at(0.2, -0.08), S.at(0.55, -0.05)], 1.2, mix(P.mail, '#fff', 0.35), { op: 0.6 });

  }
  // ================= PELVIS: a SHORT mail skirt (to the upper thigh) over the linen; belt, purse, badge, dagger
  f.bone('pelvis');
  const hip = v => S.at(0, v);
  const msk = [S.at(-0.58, 0.83), S.at(0.64, 0.81), add(S.at(0.84, 1.0), [6, 0.16 * h]), add(Pv, [70, 0.28 * h]), add(Pv, [46, 0.36 * h]), add(Pv, [22, 0.29 * h]), add(Pv, [-4, 0.37 * h]), add(Pv, [-30, 0.29 * h]), add(Pv, [-54, 0.36 * h]), add(S.at(-0.72, 1.0), [-6, 0.15 * h])];   // short mail: 0.3h below the hips
  if (HOOK) {   // the jack's quilted skirt instead of mail: lighter, it stops at the hips
    const js = msk.map((q, i) => i > 1 ? add(q, [0, -0.08 * h]) : q);
    f.part(js, { fill: mix(P.jack, '#000', 0.22), tex: 'quilt1201', texOp: 0.6, shade: 0.45 });
    for (let i = 1; i < 7; i++) f.line([lerp(js[0], js[1], i / 7), lerp(js[9], js[2], i / 7)], 1.1, P.jackD, { op: 0.8 });
  } else {
  f.part(msk, { fill: P.mail, tex: 'mail1201', texOp: 0.85, shade: 0.45 });
  f.line(msk.slice(2, 10), 1.1, '#222', { op: 0.6 });
  f.line(msk.slice(3, 9).map(q => add(q, [0, -3])), 1, mix(P.mail, '#fff', 0.3), { op: 0.4 });
  }
  if (SHIELD) {   // the tabard's skirts, split at the side, hang over the mail to mid-thigh
    const tk = [S.at(-0.36, 0.72), S.at(0.62, 0.7), add(S.at(0.7, 1.0), [8, 0.5 * h]), add(Pv, [10, 0.62 * h]), add(Pv, [-W(0.36), 0.5 * h])];
    f.part(tk, { fill: '#c7bc9e', tex: 'weave1201', texOp: 0.45, shade: 0.42 });
    f.line([tk[2], tk[3], tk[4]], 2.4, '#4a3a2a', { op: 0.9 });
    f.flat([lerp(tk[4], tk[0], 0.12), lerp(tk[2], tk[1], 0.12), tk[2], tk[3], tk[4]], '#4a3420', { op: 0.3 });
  }
  // belt over the brigandine's hem, iron buckle, long tongue
  f.part([S.at(-0.56, 0.75), S.at(0.62, 0.74), S.at(0.64, 0.83), S.at(-0.58, 0.84)], { fill: HOOK ? '#2a1c12' : P.leather, shade: 0.4 });
  f.part([S.at(0.2, 0.735), S.at(0.34, 0.735), S.at(0.34, 0.835), S.at(0.2, 0.835)], { fill: '#4b4d50', shade: 0.4, inkW: 1.1, sharp: true });
  f.line([S.at(0.23, 0.76), S.at(0.31, 0.76), S.at(0.31, 0.81), S.at(0.23, 0.81), S.at(0.23, 0.76)], 1, '#1a1a1a', { straight: true });
  f.part([S.at(0.34, 0.77), S.at(0.44, 0.77), S.at(0.43, 0.99), S.at(0.36, 0.99)], { fill: P.leather, shade: 0.4, inkW: 1 });
  f.part([S.at(0.5, 0.86), S.at(0.7, 0.86), S.at(0.72, 1.02), S.at(0.6, 1.08), S.at(0.5, 1.02)], { fill: P.leatherL, shade: 0.42, tex: 'mottle1201', texOp: 0.5 });
  f.line([S.at(0.52, 0.89), S.at(0.7, 0.89)], 1.2, INK, { op: 0.7 });
  f.line([S.at(0.58, 0.89), S.at(0.56, 0.95), S.at(0.6, 0.98)], 1, P.linen);
  f.line([S.at(0.06, 0.84), S.at(0.08, 0.92), S.at(0.05, 0.97)], 1.2, '#2b2119');
  G.badge(f, S.at(0.05, 0.97), 9, '#74777b', 0.06);
  const DM = S.at(-0.52, 0.8), DT = add(DM, [-34, 0.95 * h]);
  f.part(limb(DM, DT, 15, 9, { steps: 6, capK: 0.7 }), { fill: P.leather, tex: 'mottle1201', texOp: 0.5, shade: 0.4 });
  f.part(plate(DM, DT, 0.84, 1.0, 11, 10), { fill: '#4b4d50', shade: 0.4, inkW: 1 });
  const dd = E.norm(sub(DM, DT)), DH = frame(DM, Math.atan2(dd[1], dd[0]), 1);
  f.part(DH([[0, -9], [6, -11], [8, -4], [8, 4], [6, 11], [0, 9]]), { fill: '#6a5038', shade: 0.45, inkW: 1 });
  f.part(DH([[7, -4.5], [34, -4], [34, 4], [7, 4.5]]), { fill: '#5a4430', shade: 0.4, inkW: 1, tex: 'wood1201', texOp: 0.4 });
  f.part(DH([[33, -6], [39, -6], [39, 6], [33, 6]]), { fill: '#6a6c70', shade: 0.45, inkW: 1, sharp: true });
  f.line([S.at(-0.56, 0.78), DH([[5, 6]])[0]], 2, P.leather);

  // ================= PATH KIT carried on the body (drawn before the head, the bill and the near arm, which pass in front)
  if (HOOK) {
    // a coil of rope worn as a bandolier from the right shoulder to the left hip: three turns sagging round the chest,
    // gaps between them, twisted strands running along each turn, bound twice; the turns loop round at the hip
    f.bone('torso');
    // the coil's path ON the body (theta round the trunk, height v): it comes up his back on the right (we see that
    // stretch, his right side faces us), over the top of the right shoulder beside the neck, then down across the chest
    // to the left hip, where it passes round to the back out of sight. Lifted off the surface by the jack's thickness.
    // Three turns of different length, as a real coil hangs: over the shoulder they lie side by side (front to back,
    // offset round the shoulder, not stacked outward); across the chest the short turn rides high and the two long
    // ones fall lower under their weight, one crossing the other; past the left hip the long ones hang free in U-shapes
    // at staggered depths before rising again behind his back. No binding at the hip. Hemp lighter than the jack.
    const LOOPS = [{ end: [52, 0.84], sag: -0.02, wob: 0, sh: -6 }, { end: [60, 1.02], sag: 0.12, wob: 7, sh: 0 }, { end: [55, 1.12], sag: 0.2, wob: -7, sh: 6 }];
    const back = [[-160, 0.62, 0.62], [-148, 0.48, 0.48], [-138, 0.38, 0.38], [-128, 0.3, 0.3], [-118, 0.12, 0.12], [-102, -0.02, 0.06], [-80, -0.09, 0.06], [-58, -0.06, 0.06], [-42, 0.04, 0.06]];
    const loopPts = Lp => {
      const pts = back.map(([th, v, vW]) => [th + Lp.sh * (th > -125 && th < -50 ? 1 : 0.3), v, vW]);
      for (let i = 1; i <= 18; i++) { const t = i / 18; pts.push([-42 + (Lp.end[0] + 42) * t + Lp.wob * Math.sin(Math.PI * t), 0.04 + (Lp.end[1] - 0.04) * t + Lp.sag * Math.sin(Math.PI * t), Math.min(1, 0.04 + (Lp.end[1] - 0.04) * t)]); }
      // the bottom of the loop turns and starts up the far side, where the body hides it
      pts.push([Lp.end[0] + 8, Lp.end[1] + 0.02, 1], [Lp.end[0] + 18, Lp.end[1] - 0.04, 1]);
      return pts.filter(([th]) => seen(th)).map(([th, v, vW]) => onBody(jackP, th, v, vW, 1.08));
    };
    const ropes = LOOPS.map(loopPts);
    for (const k of [2, 1, 0]) {
      const pts = ropes[k];
      // laid rope: three strands twisted together. Drawn as the strands themselves: a slanted ridge every 4.5 px
      // along the rope, each a lit crest and a dark groove, so it reads as woven hemp, not a smooth noodle
      f.line(pts, 10, '#2a1d12'); f.line(pts, 7.4, k === 0 ? '#c4ad7e' : '#b79f70');
      let acc = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const A0 = pts[i], A1 = pts[i + 1], L0 = E.len(sub(A1, A0)), dd3 = E.norm(sub(A1, A0)), nn = [-dd3[1], dd3[0]];
        for (let d = (4.5 - acc % 4.5) % 4.5; d < L0; d += 4.5) {
          const q = add(A0, mul(dd3, d));
          f.line([add(add(q, mul(nn, -3.5)), mul(dd3, -2.2)), add(add(q, mul(nn, 3.5)), mul(dd3, 2.2))], 1.4, '#4a3820', { op: 0.9 });    // groove
          f.line([add(add(q, mul(nn, -2.6)), mul(dd3, -0.2)), add(add(q, mul(nn, 1.2)), mul(dd3, 2.2))], 1.2, '#eadcb4', { op: 0.85 });   // lit crest
        }
        acc += L0;
      }
      f.line(pts.map(q => add(q, [1.4, 1.8])), 1.6, '#5a4630', { op: 0.55 });                  // shadow side
    }
    // one cord binds the turns together where they cross the front of the shoulder
    { const q = ropes[1][9], q2 = ropes[1][10], dd3 = E.norm(sub(q2, q)), nn = [-dd3[1], dd3[0]]; for (let j = -1; j <= 1; j++) f.line([add(add(q, mul(nn, -15)), mul(dd3, j * 3)), add(add(q, mul(nn, 15)), mul(dd3, j * 3))], 1.8, '#3a2a1c', { straight: true }); }
    const r1 = ropes[0][ropes[0].length - 1];
    // the free end runs round the belt to the grapnel tied at the right hip; the grapnel hangs behind the haft
    f.bone('pelvis');
    // the free end runs round the belt (on the body: from the left hip, across the front, round to the back of the right
    // hip), is knotted there, and the grapnel hangs from it PLUMB, clear of the haft
    const Wg = x => W(x) * 1.5;
    const KN0 = S.at(-0.8, 0.82), RING = add(KN0, [0, 24]), GQ = add(RING, [0, Wg(0.24)]);
    const belt = []; for (let th = 44; th >= -150; th -= 8) if (seen(th)) belt.push(onBody(jackP, th, 0.8 + 0.02 * Math.sin((th + 150) / 194 * Math.PI), 0.8, 1.1));
    laidRope([r1, ...belt, KN0], 4.6, '#c4ad7e');
    laidRope([KN0, add(KN0, [0.5, 12]), RING], 4.6, '#c4ad7e');
    f.part(ell(KN0, 6, 5, 0.3, 10), { fill: '#b39c6e', shade: 0.45, inkW: 1.1 });                 // the knot on the belt
    f.line([add(KN0, [-3, -2]), add(KN0, [3, 2])], 1.1, '#4a3820', { op: 0.8 });
    f.part(ell(RING, 7, 7, 0, 12), { fill: '#a9afb5', shade: 0.4, inkW: 1.2, noHatch: true });
    f.part(ell(RING, 3, 3, 0, 8), { fill: '#2a2a2a', shade: 0.3, inkW: 0.6, cast: false });
    f.part(limb(add(RING, [0, 4]), add(GQ, [0, Wg(0.16)]), 8, 8), { fill: '#a9afb5', shade: 0.4, inkW: 1.2, noHatch: true });
    for (const sg of [-1, 1]) { const tine = [[0, Wg(0.14)], [sg * Wg(0.12), Wg(0.2)], [sg * Wg(0.24), Wg(0.12)], [sg * Wg(0.26), -Wg(0.02), 1], [sg * Wg(0.2), Wg(0.08)], [sg * Wg(0.1), Wg(0.12)], [0, Wg(0.08)]];
      f.part(tine.map(q => add(GQ, q)), { fill: '#a9afb5', shade: 0.4, inkW: 1.3, noHatch: true });
      f.line([add(GQ, [sg * Wg(0.1), Wg(0.17)]), add(GQ, [sg * Wg(0.22), Wg(0.12)]), add(GQ, [sg * Wg(0.25), 0])], 1.4, '#eef1f2', { op: 0.9 }); }
    f.part([add(GQ, [-7, Wg(0.12)]), add(GQ, [7, Wg(0.12)]), add(GQ, [6, Wg(0.24)]), add(GQ, [0, Wg(0.38)]), add(GQ, [-6, Wg(0.24)])], { fill: '#bfc5ca', shade: 0.45, inkW: 1.3, noHatch: true });
    f.line([add(GQ, [-4, Wg(0.16)]), add(GQ, [-3, Wg(0.27)])], 1.4, '#eef1f2', { op: 0.95 });
  }
  if (SHIELD) {
    // a steel buckler (30 cm) hung from an iron hook on the belt at the right hip, the hook through the grip and over
    // the top of the rim. Seen at an angle (oblique oval), dished face, boss off centre catching the light on one side
    f.bone('pelvis');
    const bc = add(S.at(-0.6, 1.0), [-W(0.36), W(0.24)]), br = 0.6 * h, bt = 0.35;   // hung behind the right hip, clear of the forearm
    f.part(ell(bc, br * 0.56, br * 0.95, bt, 24), { fill: P.steelD, shade: 0.5, k: 0.9 });
    f.part(ell(add(bc, [1, 1]), br * 0.48, br * 0.86, bt, 22), { fill: P.steel, shade: 0.42, k: 0.9 });
    f.part(ell(add(bc, [-5, -6]), br * 0.22, br * 0.3, bt, 14), { fill: P.steel, shade: 0.55, k: 0.9 });
    { const bo = ell(add(bc, [-5, -6]), br * 0.22, br * 0.3, bt, 14);   // a raised boss: lit on its upper-left rim, shadowed lower-right
      f.line(bo.slice(1, 6), 3.2, '#2b2e33', { op: 0.55 }); f.line(bo.slice(8, 12), 2.2, '#eef1f2', { op: 0.9 }); }
    f.line(ell(bc, br * 0.56, br * 0.95, bt, 24).slice(14, 21), 1.6, P.steelL, { op: 0.85 });
    for (let i = 0; i < 6; i++) { const a = -0.4 + i * 1.05; f.rivet(add(bc, rot([Math.cos(a) * br * 0.5, Math.sin(a) * br * 0.88], bt)), 1.8, P.brass); }
    f.scratches(add(bc, [-6, 12]), 20, 5);
    const hk0 = S.at(-0.78, 0.8), hk1 = add(bc, rot([0, -br * 0.9], bt));
    f.part([add(hk0, [-7, -6]), add(hk0, [7, -6]), add(hk0, [7, 7]), add(hk0, [-7, 7])], { fill: '#55585c', shade: 0.45, inkW: 1.3, sharp: true });   // the belt plate, proud of the belt
    f.rivet(add(hk0, [-4, -3]), 1.6); f.rivet(add(hk0, [4, 3]), 1.6);
    f.line([hk0, hk1], 5.2, '#1e2023'); f.line([hk0, hk1], 3.4, '#4a4d52'); f.line([hk1, add(hk1, [6, 5]), add(hk1, [6, 12])], 5.2, '#1e2023'); f.line([hk1, add(hk1, [6, 5]), add(hk1, [6, 12])], 3.4, '#4a4d52');
    f.line([add(hk1, [-1, -1]), add(hk1, [5, 3])], 1.4, '#c8ccd0', { op: 0.9 });        // light where it passes over the rim
  }

  // ================= HEAD
  f.bone('head');
  const hF = face(f, HC, HH, 0.04);
  f.line(hF([[-0.2, -0.16], [-0.12, 0.16], [0.04, 0.44], [0.18, 0.5]]), 2.4, P.leather);
  f.line(hF([[-0.2, -0.16], [-0.12, 0.16], [0.04, 0.44]]), 0.8, mix(P.leather, '#fff', 0.3), { op: 0.5 });
  if (BREAK) {
    // BREAKER: a sallet, its tail sweeping down over the nape, brow edge above the eyes. No bevor (Cole's
    // refs, 2026-12-16): the neck is guarded by a plate gorget and the pauldron's tall haute-piece, so the face shows
    const sF = frame(add(HC, [-2, 2]), 0.07, HH);
    // (2026-12-22: a long-tailed German sallet of about 1480: keeled skull, tail drawn out to a point in two sliding lames, half-visor thrown up on its pivot)
    const sk = sF([[0.43, -0.17], [0.43, -0.4], [0.32, -0.6], [0.1, -0.74], [-0.14, -0.78], [-0.36, -0.68], [-0.52, -0.46], [-0.6, -0.2], [-0.74, 0.0], [-0.88, 0.15], [-1.02, 0.24, 1], [-0.84, 0.25], [-0.58, 0.18], [-0.38, 0.08], [-0.24, -0.04], [0.0, -0.14], [0.26, -0.17]]);
    f.part(sk, { fill: P.steel, shade: 0.42, k: 0.85 });
    T2.clipTo(f, sk, () => {
      f.flat(sF([[-0.5, -0.4], [-0.34, -0.62], [-0.12, -0.72], [-0.02, -0.7], [-0.16, -0.5], [-0.3, -0.24], [-0.46, -0.04], [-0.62, -0.04]]), P.steelL, { op: 0.4 });
      for (const l of [[[-0.62, -0.18], [-0.5, -0.04], [-0.38, 0.1]], [[-0.8, 0.02], [-0.7, 0.12], [-0.62, 0.22]]]) { f.line(sF(l), 2.6, INK, { op: 0.9 }); f.line(sF(l.map(q => [q[0] - 0.025, q[1]])), 1.3, P.steelL, { op: 0.9 }); }   // the tail's sliding lames
    });
    f.line(sF([[0.38, -0.44], [0.27, -0.58], [0.08, -0.69], [-0.14, -0.725], [-0.33, -0.635], [-0.48, -0.44], [-0.56, -0.2]]), 1.6, INK, { op: 0.75 });   // the medial ridge, just inside the outline
    f.line(sF([[0.08, -0.715], [-0.14, -0.75], [-0.345, -0.655], [-0.5, -0.45]]), 1.4, '#e2e6e8', { op: 0.9 });
    f.line(sF([[-0.97, 0.22], [-0.82, 0.22], [-0.57, 0.145], [-0.37, 0.045], [-0.22, -0.075], [0.0, -0.175], [0.4, -0.2]]), 2, P.steelL, { op: 0.75 });   // its turned lower edge
    const vs = sF([[-0.2, -0.24], [-0.06, -0.36], [0.16, -0.41], [0.38, -0.4], [0.55, -0.34, 1], [0.57, -0.5], [0.51, -0.66], [0.38, -0.76], [0.2, -0.75], [0.0, -0.6], [-0.18, -0.42], [-0.27, -0.3]]);
    f.part(vs, { fill: mix(P.steel, '#fff', 0.08), shade: 0.4, k: 0.85, inkW: 1.6 });
    f.flat(sF([[-0.08, -0.45], [0.04, -0.58], [0.2, -0.7], [0.36, -0.71], [0.3, -0.63], [0.12, -0.58], [0.0, -0.47]]), P.steelL, { op: 0.5 });
    f.flat(sF([[0.06, -0.5], [0.3, -0.555], [0.555, -0.52], [0.555, -0.475], [0.3, -0.505], [0.07, -0.465]]), '#0e0c0d'); f.line(sF([[0.07, -0.45], [0.3, -0.49], [0.545, -0.45]]), 1.3, P.steelL, { op: 0.9 });   // the eye slit
    f.part(ell(sF([[-0.18, -0.29]])[0], 4.6, 4.6, 0, 10), { fill: P.brass, shade: 0.4, inkW: 1.3, cast: false }); f.flat(ell(sF([[-0.18, -0.29]])[0], 1.4, 1.4, 0, 6), INK);   // the pivot
    f.rivet(sF([[-0.4, -0.12]])[0], 1.9); f.rivet(sF([[0.02, -0.225]])[0], 1.9); f.rivet(sF([[0.24, -0.25]])[0], 1.9);
    f.scratches(sF([[-0.34, -0.36]])[0], 14, 5);
  } else {
  // kettle hat, c.1470: a skull forged in two halves with a raised comb that rises to a soft point; a narrow brim (0.12h
  // past the skull) that slopes down 12 deg at front and back, its edge rolled over a wire (no rivet band)
  const kF = frame(add(HC, [-2, 3]), 0.07, HH);
  f.part(kF([[-0.43, -0.2], [-0.42, -0.44], [-0.3, -0.62], [-0.1, -0.74], [0.04, -0.83, 1], [0.16, -0.73], [0.34, -0.58], [0.44, -0.38], [0.45, -0.2]]), { fill: P.steel, shade: 0.5, k: 0.85 });
  f.part(kF([[0.06, -0.8], [0.16, -0.73], [0.34, -0.58], [0.44, -0.38], [0.45, -0.2], [0.3, -0.2], [0.3, -0.44], [0.16, -0.64]]), { fill: P.steelD, shade: 0.4, inkW: 1 });
  f.line(kF([[-0.4, -0.4], [-0.24, -0.64], [0.04, -0.83], [0.3, -0.62], [0.42, -0.38]]), 3.4, INK, { op: 0.5 });
  f.line(kF([[-0.38, -0.42], [-0.22, -0.66], [0.02, -0.85]]), 1.5, P.steelL, { op: 0.9 });
  const brim = [[-0.56, -0.05], [-0.48, -0.17], [-0.2, -0.27], [0.2, -0.27], [0.48, -0.17], [0.57, -0.04], [0.51, -0.01], [0.3, -0.13], [0.0, -0.18], [-0.3, -0.13], [-0.5, -0.02]];
  f.part(kF(brim), { fill: P.steelD, shade: 0.5, k: 0.9 });
  f.line(kF([[-0.54, -0.03], [-0.3, -0.12], [0.0, -0.17], [0.3, -0.12], [0.54, -0.02]]), 3, P.steel, { op: 1 });       // rolled edge
  f.line(kF([[-0.52, -0.045], [-0.3, -0.135], [0.0, -0.185], [0.3, -0.135], [0.52, -0.035]]), 1.1, P.steelL, { op: 0.9 });
  f.line(kF([[-0.44, -0.2], [0.0, -0.25], [0.44, -0.2]]), 1.2, INK, { op: 0.5 });                                      // where skull meets brim
  f.flat(hF([[-0.02, -0.16], [0.37, -0.12], [0.37, -0.04], [0.14, -0.06], [-0.02, -0.08]]), '#2a1712', { op: 0.4 });
  f.flat(kF(ell([0.12, -0.5], 0.08, 0.05, -0.4, 10)), '#2b2e33', { op: 0.45 });
  f.line(kF([[0.06, -0.55], [0.18, -0.45]]), 1.1, P.steelL, { op: 0.7 });
  f.flat(kF([[-0.3, -0.3], [-0.2, -0.32], [-0.22, -0.26]]), P.rust, { op: 0.6 });
  f.scratches(kF([[-0.15, -0.46]])[0], 16, 6);

  }

  // ================= THE BILL
  f.bone('bill');
  f.part(limb(BUTT, SOCK, 11.5, 12, { steps: 10, capK: 0.4 }), { fill: P.ash, tex: 'wood1201', texOp: 0.6, shade: 0.4 });
  f.line([lp(BUTT, SOCK, 0.02, -2.5), lp(BUTT, SOCK, 0.98, -2.5)], 1, mix(P.ash, '#fff', 0.35), { straight: true, op: 0.6 });
  for (let i = 0; i < 6; i++) f.line([lp(BUTT, SOCK, 0.08 + i * 0.012, -6.5), lp(BUTT, SOCK, 0.086 + i * 0.012, 6.5)], 1.2, '#55575a', { straight: true });
  f.line([lp(BUTT, SOCK, 0.05, 1), lp(BUTT, SOCK, 0.15, -1.5)], 0.9, INK, { straight: true, op: 0.8 });
  const BF = frame(BUTT, bA, 1);
  f.part(BF([[-2, -6.5], [20, -6.5, 1], [20, 6.5, 1], [-2, 6.5], [-18, 0, 1]]), { fill: P.steelD, shade: 0.45, inkW: 1.1, inkHeavy: 1.6, cast: false });
  f.flat(BF([[-18, 0], [-2, -6], [4, 0]]), mix(P.steelD, '#000', 0.3));
  const HD = frame(SOCK, bA, HDS);
  for (const y of [-6, 6]) { f.part(HD([[-64, y - 2], [2, y - 2.5], [2, y + 2.5], [-64, y + 2]]), { fill: P.steelD, shade: 0.4, inkW: 1, sharp: true }); for (let i = 0; i < 3; i++) f.rivet(HD([[-54 + i * 22, y]])[0], 1.6, '#8a8a86'); }
  f.part(HD([[70, -6], [92, -6], [102, -31, 1], [95, -33, 1]]), { fill: P.steelD, shade: 0.45, inkW: 1.2, sharp: true });
  // the hook curls up into a crescent beside the spike (as the approved v3 mock-up); under it the edge is cut concave,
  // so the beak stands proud of the blade
  let blade = [[10, 6, 1], [100, 6], [112, 14], [122, 26], [136, 33], [154, 34], [176, 29, 1], [174, 42], [166, 56], [150, 66], [130, 68], [114, 60], [106, 49, 1], [94, 48], [78, 52], [62, 50], [46, 42], [28, 36], [14, 24], [10, 6, 1]];
  if (HOOK)   // the Hookman's bill: the beak is half again as deep and curls further round, for pulling men down
    blade = [[10, 6, 1], [100, 6], [112, 14], [122, 28], [140, 38], [160, 40], [184, 32], [194, 22, 1], [195, 40], [187, 58], [170, 74], [146, 80], [124, 72], [108, 54, 1], [94, 50], [78, 53], [62, 50], [46, 42], [28, 36], [14, 24], [10, 6, 1]];
  if (BREAK)  // the Breaker's: notched and chipped along the edge from hacking at plate
    blade = [[10, 6, 1], [100, 6], [112, 14], [122, 26], [136, 33], [154, 34], [176, 29, 1], [174, 42], [166, 56], [150, 66], [138, 67, 1], [131, 57, 1], [124, 65, 1], [114, 60], [106, 49, 1], [94, 48], [80, 52, 1], [73, 42, 1], [66, 51, 1], [62, 50], [46, 42], [28, 36], [14, 24], [10, 6, 1]];
  f.part(HD(blade), { fill: '#b9bfc4', shade: 0.3, k: 0.75, noHatch: true });
  if (BREAK) for (const [a1, m, a2] of [[[138, 66], [131, 58], [124, 64]], [[80, 51], [73, 43], [66, 50]]]) { f.line(HD([a1, m, a2]), 1.8, '#ffffff', { op: 0.95 }); f.flat(HD([a1, m, a2]), '#dfe3e6', { op: 0.7 }); }
  f.line(HD([[172, 40], [164, 53], [148, 62], [130, 64], [116, 57], [108, 47]]), 2.6, '#eef1f2', { op: 1 });
  f.line(HD([[92, 44], [78, 47.5], [62, 45.5], [46, 37.5], [30, 33]]), 2.6, '#eef1f2', { op: 1 });
  f.line(HD([[114, 17], [124, 29], [138, 36], [156, 37], [174, 32]]), 1.6, P.steelL, { op: 0.85 });
    f.line(HD([[20, 12], [92, 16], [118, 26]]), 1, INK, { op: 0.4 });
  f.flat(HD([[70, 49], [76, 49], [73, 54]]), '#14100c');
  f.flat(HD([[12, 7], [30, 7], [26, 18], [14, 18]]), P.rust, { op: 0.5 });
  f.flat(HD([[116, 56], [134, 62], [136, 66], [120, 62]]), '#4e0d09', { op: 0.6 });
  f.spatter(HD([[126, 60]])[0], 8, 6, '#4e0d09');
  f.part(HD([[106, -7], [150, -4.5], [214, 0, 1], [150, 4.5], [106, 7]]), { fill: '#a4aab0', shade: 0.4, inkW: 1.2, sharp: true, noHatch: true });
  f.line(HD([[110, -1], [206, 0]]), 1.2, P.steelL, { op: 0.8, straight: true });
  f.part(HD([[-4, -8.5], [112, -7], [114, 7], [-4, 8.5]]), { fill: '#4a4e54', shade: 0.45, inkW: 1.3, sharp: true });
  f.line(HD([[0, -2], [110, -1]]), 1, INK, { op: 0.7, straight: true });
  for (const x of [14, 48, 90]) f.rivet(HD([[x, 0.5]])[0], 2.1, '#8a8a86');

  // ================= FAR (LEFT) FIST, the lead grip
  f.bone('hand_f');
  B.grip(f, WF, EF, bA, 21, P.leatherL, { plate: !HOOK, cuff: true, maxBend: 52, name: 'billman lead hand' });

  // ================= NEAR (RIGHT) ARM
  { const i0 = f.out.length; sleeve(SN, EN, WN, HOOK ? mix(P.jack, '#000', 0.16) : P.jack, 1.06); const body = f.out.splice(i0).join('\n');
    f.bone('upperarm_n'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EN, E.norm(sub(SN, EN)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); }
    f.bone('forearm_n'); { const id = f.id('rk'); f.defs.push(`<clipPath id="${id}"><path d="${side(EN, E.norm(sub(WN, EN)), W(0.2))}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); } }
  f.bone('forearm_n');
  if (!HOOK) jointArmour(SN, EN, WN, P.steel, 1.0, true);
  else for (const [A0, A1] of [[SN, EN], [EN, WN]]) {   // chain splints: lengths of chain sewn down the outside of the sleeve
    const n = Math.round(E.len(sub(A1, A0)) / 7); for (let i = 0; i < n; i++) { const c = lerp(add(A0, [0, 0]), A1, (i + 0.5) / n), dd2 = E.norm(sub(A1, A0)); f.part(ell(add(c, mul([-dd2[1], dd2[0]], 2)), 4.2, 2.6, Math.atan2(dd2[1], dd2[0]) + (i % 2 ? 0 : 0), 6), { fill: i % 2 ? '#7d838a' : '#5b5e62', shade: 0.4, inkW: 0.8, cast: false }); } }
  f.line([lp(EN, WN, 0.2, -W(0.18)), lp(EN, WN, 0.22, W(0.17))], 2.4, P.leather, { straight: true });
  if (SHIELD) {
    // SHIELDMATE spaulder: ONE shaped plate (not the Bulwark's stack of lames): a dome over the shoulder with a sharp
    // medial ridge and a turned, roped edge, brass-headed rivets holding its leather lining, laced to the collar
    f.bone('torso');
    const sA2 = Math.atan2(EN[1] - SN[1], EN[0] - SN[0]) - Math.PI / 2, SQ = frame(add(SN, [0, -2]), sA2, 1.12);
    const pl = [[-36, 14], [-32, -10], [-16, -26], [8, -28], [28, -16], [38, 6], [34, 30, 1], [14, 36], [-10, 36], [-30, 30, 1]];
    f.part(SQ(pl), { fill: P.steel, shade: 0.5, k: 0.8 });
    f.line(SQ([[-34, 28], [-10, 34], [14, 34], [32, 28]]), 3, P.steel); f.line(SQ([[-32, 31], [-10, 37], [14, 37], [32, 31]]), 1, INK, { op: 0.6 });
    f.line(SQ([[-30, 12], [-2, -24], [30, 6]]), 1.6, INK, { op: 0.55 }); f.line(SQ([[-28, 9], [-4, -22]]), 1.4, P.steelL, { op: 0.9 });
    for (let i = 0; i < 4; i++) f.rivet(SQ([[-24 + i * 16, 26 + (i % 2)]])[0], 2.1, P.brass);
    f.line(SQ([[-8, 34], [-10, 40]]), 3, '#3d2a1c');                              // the leather lining shows at the edge
    // its arming point: from an eyelet at the plate's rim beside the neck, tied to the gorget's leather lining
    const ta = SQ([[24, -19]])[0], tb3 = S.at(0.06, 0.02); f.line([ta, lerp(ta, tb3, 0.5), tb3], 2.2, P.leather);
    f.part(ell(ta, 2.6, 2.2, 0, 8), { fill: '#2a1d14', shade: 0.3, inkW: 0.8, cast: false });
    f.line([tb3, add(tb3, [3, 6])], 1.4, P.leather); f.line([tb3, add(tb3, [-2, 7])], 1.4, P.leather);
    f.scratches(SQ([[6, 0]])[0], 12, 4);
  } else if (BREAK) {
    // BREAKER PAULDRON (Cole's refs: Milanese/Gothic): built where it really sits on his RIGHT shoulder, which faces us.
    //  - the cop wraps the shoulder: from the upper chest in front, over the top, back over the shoulder blade;
    //  - three lames below it, each a band curved round the upper arm, down to just above the arm strap;
    //  - the HAUTE-PIECE: a tall plate standing up from the cop's top edge beside the neck, running front to back across
    //    the shoulder and flaring outward at the top. Its face is turned to his right, so we see it almost face-on,
    //    rising beside the jaw; the neck and the back of the jaw are behind it.
    f.bone('torso');
    // the hammer's sling ON the body: up the right side of the back, over the shoulder (under the pauldron), down
    // across the chest to the left hip and round behind; buckled on the chest
    { const sp = [[-122, 0.04, 0.08], [-100, -0.04, 0.06], [-78, -0.08, 0.06], [-56, -0.04, 0.06], [-40, 0.06, 0.08]];
      for (let i = 1; i <= 12; i++) { const t = i / 12; sp.push([-40 + 100 * t, 0.06 + 0.84 * t, 0.06 + 0.84 * t]); }
      const vis = sp.filter(([th]) => seen(th)).map(([th, v, vW]) => onBody(brigP, th, v, vW, 1.05));
      f.line(vis, 5.5, '#2e2016'); f.line(vis.map(q => add(q, [0, -1.5])), 1.2, '#7a5a3c', { op: 0.7 });
      const bq = onBody(brigP, 2, 0.5, 0.5, 1.05); f.part([add(bq, [-5, -6]), add(bq, [5, -6]), add(bq, [5, 6]), add(bq, [-5, 6])], { fill: '#5a5c5f', shade: 0.4, inkW: 1, sharp: true }); f.line([add(bq, [-2.5, -3.5]), add(bq, [2.5, -3.5]), add(bq, [2.5, 3.5]), add(bq, [-2.5, 3.5]), add(bq, [-2.5, -3.5])], 0.9, '#1a1a1a', { straight: true }); }
    const Q = (x, y) => add(SN, [x, y]);
    const ad = E.norm(sub(EN, SN)), an = [-ad[1], ad[0]];
    f.line([add(lp(SN, EN, 0.66), mul(an, -W(0.27))), add(lp(SN, EN, 0.66), mul(an, W(0.27)))], 3.4, P.leather, { straight: true });
    f.part(ell(add(lp(SN, EN, 0.66), mul(an, W(0.12))), 3.8, 3.2, 0, 6), { fill: '#5a5c5f', shade: 0.4, inkW: 0.9 });
    for (let i = 2; i >= 0; i--) {
      const c = lp(SN, EN, 0.36 + i * 0.09), hw = W(0.33 - i * 0.015), bend = 6;
      const lam = [add(c, mul(an, -hw)), add(add(c, mul(an, -hw * 0.5)), mul(ad, -bend)), add(add(c, mul(an, hw * 0.5)), mul(ad, -bend)), add(c, mul(an, hw)), add(add(c, mul(an, hw)), mul(ad, 11)), add(add(c, mul(an, hw * 0.5)), mul(ad, 11 - bend)), add(add(c, mul(an, -hw * 0.5)), mul(ad, 11 - bend)), add(add(c, mul(an, -hw)), mul(ad, 11))];
      f.part(lam, { fill: i % 2 ? P.steelD : P.steel, shade: 0.5, inkW: 1.3 });
      f.rivet(add(add(c, mul(an, -hw * 0.75)), mul(ad, 5)), 1.6); f.rivet(add(add(c, mul(an, hw * 0.75)), mul(ad, 5)), 1.6);
    }
    const cop = [Q(46, -16), Q(14, -26), Q(-14, -24), Q(-40, -12), Q(-52, 14), Q(-44, 34, 1), Q(-14, 42), Q(18, 40), Q(42, 30, 1), Q(54, 8)];
    f.part(cop, { fill: P.steel, shade: 0.5, k: 0.75 });
    f.line([Q(-42, 30), Q(-14, 38), Q(18, 36), Q(40, 27)], 2.6, P.steel); f.line([Q(-44, 34), Q(-14, 42), Q(18, 40), Q(42, 30)], 1.1, INK, { op: 0.6 });
    f.line([Q(-36, 0), Q(-8, -18), Q(28, -14)], 1.6, P.steelL, { op: 0.9 });
    f.line([Q(-30, 22), Q(-2, 4), Q(34, 10)], 1.2, INK, { op: 0.4 });
    f.flat(ell(Q(4, 14), 9, 6, 0.3, 10), '#2b2e33', { op: 0.5 }); f.line([Q(-2, 9), Q(10, 19)], 1.1, P.steelL, { op: 0.8 });
    for (let i = 0; i < 4; i++) f.rivet(Q(-36 + i * 24, 34 + (i % 2) * 3), 2.1);
    { const sm = [Q(20, 4), Q(27, 3), Q(33, 9), Q(31, 16), Q(34, 22), Q(29, 25), Q(30, 31), Q(27, 29), Q(24, 20), Q(26, 13), Q(21, 10)];   // a wiped smear, ragged, one thin drip run downhill
      f.flat(sm, '#5a110b', { op: 0.6 }); f.flat([Q(23, 6), Q(29, 6), Q(30, 12), Q(26, 14)], '#3a0805', { op: 0.55 });
      f.line([Q(29, 29), Q(29.5, 36), Q(29, 41)], 1.3, '#4e0d09', { op: 0.85 }); f.flat(ell(Q(29, 42), 1.6, 2, 0, 6), '#3a0805', { op: 0.9 }); }
    // the hammer's sling, visibly continuous: from the loop on the haft (behind his shoulder) over the rear of the cop,
    // across its top below the haute-piece and down onto the chest, where its front run continues to the left hip
    { const MH2 = add(SN, [-W(0.72), -W(1.05)]), MB2 = add(Pv, [W(0.7), W(0.5)]), LP2 = lerp(MB2, MH2, 0.86);
      const sl = [LP2, Q(-46, -4), Q(-24, -14), Q(6, -14), Q(34, -6), Q(50, 10), onBody(brigP, -36, 0.1, 0.1, 1.05)];
      f.line(sl, 5.5, '#2e2016'); f.line(sl.map(q => add(q, [0, -1.5])), 1.2, '#7a5a3c', { op: 0.7 }); }
    // (2026-12-22: no tall haute-piece; it stood free behind the jaw and joined nothing. The cop's top edge is turned up against the gorget in a low roll)
    { const l = [Q(-30, -16), Q(-8, -25), Q(16, -26), Q(42, -17)]; f.line(l, 6.4, INK); f.line(l, 4, P.steel); f.line(l.map(q => add(q, [0, -1.2])), 1.3, P.steelL, { op: 0.95 }); }
  } else if (!HOOK) {
  // near spaulder: NOT steel lames. A brigandine spaulder: the same russet cloth over small riveted plates, cut as a
  // rounded cap with a scalloped hem, bound in leather, tied to the collar with a point. It hangs off the shoulder and
  // flexes with it, so it lives on the torso bone.
  f.bone('torso');
  const sA = Math.atan2(EN[1] - SN[1], EN[0] - SN[0]) - Math.PI / 2, SP = frame(add(SN, [0, -4]), sA, 1.1);
  const cap = [[-34, 8], [-30, -12], [-14, -26], [8, -28], [26, -18], [36, 2], [34, 22], [24, 30, 1], [14, 24], [4, 34, 1], [-6, 26], [-16, 34, 1], [-26, 24], [-34, 26, 1]];
  f.part(SP(cap), { fill: P.russet, tex: 'weave1201', texOp: 0.5, shade: 0.5, k: 0.85 });
  f.line(SP([[-34, 25], [-26, 23], [-16, 32], [-6, 25], [4, 32], [14, 23], [24, 28], [34, 21]]), 2.6, P.leather);
  f.line(SP([[-30, 8], [-20, 0], [0, -6], [22, 0], [32, 10]]), 1.4, P.russetD, { op: 0.8 });
  f.line(SP([[-28, -6], [-12, -16], [10, -18], [26, -10]]), 1, mix(P.russet, '#e0b090', 0.3), { op: 0.5 });
  for (const [y, n] of [[-12, 4], [4, 5], [16, 5]]) for (let i = 0; i < n; i++) f.rivet(SP([[-24 + i * (48 / (n - 1)), y + (i % 2) * 1.5]])[0], 1.9, P.brass);
  // its arming point runs from the cap's crown onto the collar and through a lace hole there
  const tieA = SP([[22, -20]])[0], tieB = S.at(0.06, 0.0);
  f.line([tieA, lerp(tieA, tieB, 0.5), tieB], 2.2, P.leather);
  f.part(ell(tieB, 3.6, 3, 0, 8), { fill: '#2a1d14', shade: 0.3, inkW: 1, cast: false });
  f.line([tieB, add(tieB, [4, 7])], 1.6, P.leather); f.line([tieB, add(tieB, [-3, 8])], 1.6, P.leather);
  f.flat(SP(ell([14, 8], 7, 4, 0.3, 8)), '#2a120c', { op: 0.35 });
  }
  f.bone('hand_n');
  B.grip(f, WN, EN, bA, 21, P.leatherL, { plate: !HOOK, cuff: true, maxBend: 40, name: 'billman rear hand' });
  return f;
}

module.exports = { heroes: ['base', 'hookman', 'shieldmate', 'breaker'].map(p => ({ key: p === 'base' ? 'billman' : 'billman_' + p, w: 740, h: 820, build: () => billman(p) })) };
