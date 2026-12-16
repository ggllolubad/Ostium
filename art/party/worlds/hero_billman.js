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
  mail: '#5b5e62', hose: '#4a3828', boot: '#3b2b1f', leather: '#3d2a1c', leatherL: '#5a3e28',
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
  // HOUSE STATURE (Cole, 2026-12-16): the cast's stylised 6.4-head figure with the same 96 px head as every hero;
  // the Billman stands 95% of the Duelist's height (6.25 heads) and is thick-set. Within that, segments stay measured:
  //   chin-shoulder 0.33h (short thick neck)  shoulder-hip 1.85h  thigh 1.45h  shin 1.35h  ankle-sole 0.27h  = 5.25h
  //   upper arm 1.3h, forearm to centre of fist 1.22h; widths: shoulders 2.05h > hips 1.65h > waist 1.5h
  //   bill 6 ft against a man of about 168 cm = 6.8h: butt 1.3h behind the rear hand, hands 2.6h apart, head 1.86h
  const HH = 96, h = HH * 1.055, GY = 790;
  const L = { neck: 0.33 * h, torso: 1.85 * h, thigh: 1.45 * h, shin: 1.35 * h, ank: 0.27 * h, ua: 1.3 * h, fa: 1.22 * h };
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
  const SN = add(N, [-42, 8]), SF = add(N, [42, 4]);          // shoulder joints 1.45h apart in 3D, 0.8h on screen
  const HC = add(N, [20, -(L.neck + 0.5 * HH)]);              // chin 0.37h above the shoulder line, head a little forward
  // the bill: 6 ft. Rear fist at the right hip's front, lead fist 3h up the haft at 45 deg
  // Hands 3h (70 cm) apart on a 45 deg haft; the lead arm reaches forward and the lead wrist turns along the haft (a
  // forward guard is held that way: the lead hand rides the haft, the rear hand steers), so its fist is allowed a
  // larger wrist turn than the default square grip.
  const bd = E.norm([1, -1]), bA = Math.atan2(bd[1], bd[0]);
  const WN = add(Pv, [38, -8]), WF = add(WN, mul(bd, 2.6 * h));
  const BUTT = add(WN, mul(bd, -1.3 * h)), SOCK = add(WF, mul(bd, 1.04 * h)), HDS = 1.86 * h / 214;
  const EN = ik(SN, WN, L.ua, L.fa, back), EF = ik(SF, WF, L.ua, L.fa, (a, b) => (a[1] > b[1] ? a : b));

  f.joint('pelvis', Pv).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.06, -0.06), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('bill', WN, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  const ankle = (Kn, A) => add(E.norm(sub(A, Kn)), [0.6, 0]);
  const hoseF = mix(P.hose, '#000', 0.15);
  const W = x => x * h;                                         // widths in head units

  // couter: a cup of plate over the point of the elbow, aimed along the bisector away from both bones, with a ridge,
  // a rolled rim on the upper-arm side and its strap round the forearm. Small: the joint is 0.36h across.
  const couter = (Sh, El, Wr, col, colD) => {
    const t = E.norm(add(E.norm(sub(El, Sh)), E.norm(sub(El, Wr)))), F = frame(El, Math.atan2(t[1], t[0]), 1);
    f.part(F([[-12, -15], [4, -14], [15, -5], [17, 0, 1], [15, 5], [4, 14], [-12, 15], [-8, 0]]), { fill: col, shade: 0.5, k: 0.7 });
    f.line(F([[-9, 0], [16, 0]]), 1.3, INK, { op: 0.6 });
    f.line(F([[-8, -4], [12, -3]]), 1, mix(col, '#fff', 0.45), { op: 0.7 });
    f.line(F([[-12, -15], [-8, 0], [-12, 15]]), 1.6, colD, { op: 0.9 });
    f.rivet(F([[-3, -9]])[0], 1.6); f.rivet(F([[-3, 9]])[0], 1.6);
  };
  // quilted linen skirt panel hanging from the hip over a thigh: vertical quilting channels, dirty frayed hem, a little
  // flare. It follows its thigh (drawn on the thigh bone), so the panels part where the legs part, as in Ref C.
  const linenPanel = (Hp, K, wTop, wHem, len, dark) => {
    const d = E.norm(sub(K, Hp)), n = [-d[1], d[0]];
    const top = add(Hp, mul(d, -0.12 * h)), hem = add(Hp, mul(d, len));
    const pts = [add(top, mul(n, -wTop / 2)), add(top, mul(n, wTop / 2)), add(hem, mul(n, wHem / 2 + 4)), add(hem, mul(n, wHem * 0.25)), add(add(hem, mul(d, 5)), mul(n, 0)), add(hem, mul(n, -wHem * 0.3)), add(hem, mul(n, -wHem / 2 - 4))];
    const col = dark ? mix(P.linen, '#000', 0.22) : P.linen;
    f.part(pts, { fill: col, tex: 'quilt1201', texOp: 0.45, shade: 0.42 });
    for (let i = 1; i < 5; i++) { const t = i / 5; f.line([lerp(pts[0], pts[1], t), lerp(pts[6], pts[2], t)], 1.1, mix(col, '#000', 0.4), { op: 0.7 }); }
    f.flat([lerp(pts[6], pts[0], 0.18), lerp(pts[2], pts[1], 0.18), pts[2], pts[3], pts[4], pts[5], pts[6]], '#3b2a1a', { op: 0.35 }); // mud at the hem
    for (let i = 0; i < 7; i++) { const q = lerp(pts[6], pts[2], (i + 0.5) / 7); f.line([q, add(q, add(mul(d, 3 + f.r() * 5), mul(n, (f.r() - 0.5) * 3)))], 1, mix(col, '#000', 0.35), { op: 0.8 }); }
    f.stitches([lerp(pts[0], pts[6], 0.08), lerp(pts[1], pts[2], 0.08)], mix(col, '#000', 0.5), 0.8);
  };

  // ================= FAR (LEFT) ARM: from the chest's front edge, reaching forward to the lead grip
  // back of the linen skirt: hangs between the parted legs, behind both
  f.bone('pelvis');
  {
    const a = add(HN, [-10, 0.1 * h]), b = add(HF, [10, 0.1 * h]);
    const bk = [a, b, add(lerp(HF, KF, 0.72), [-8, 0]), add(Pv, [10, 1.15 * h]), add(Pv, [-8, 1.22 * h]), add(Pv, [-26, 1.12 * h]), add(lerp(HN, KN, 0.72), [10, 0])];
    f.part(bk, { fill: mix(P.linen, '#000', 0.38), tex: 'quilt1201', texOp: 0.45, shade: 0.35 });
    for (let i = 1; i < 5; i++) { const t = i / 5; f.line([lerp(a, b, t), lerp(bk[6], bk[2], t)], 1, '#1f1a14', { op: 0.55 }); }
    f.flat([bk[2], bk[3], bk[4], bk[5], bk[6], lerp(bk[6], a, 0.2), lerp(bk[2], b, 0.2)], '#3b2a1a', { op: 0.35 });
  }
  f.bone('upperarm_f');
  f.part(limb(SF, EF, W(0.493), W(0.403), { p: [[0.4, 0.14, 0.2]] }), { fill: P.jackD, tex: 'quilt1201', texOp: 0.6 });
  for (let i = 1; i < 4; i++) f.line([lp(SF, EF, i * 0.24, -W(0.2)), lp(SF, EF, i * 0.24 + 0.02, W(0.2))], 1, INK, { op: 0.4 });
  f.bone('forearm_f');
  f.part(limb(EF, WF, W(0.414), W(0.325), { q: [[0.3, 0.14, 0.2]] }), { fill: P.jackD, tex: 'quilt1201', texOp: 0.6 });
  for (let i = 1; i < 3; i++) f.line([lp(EF, WF, i * 0.3, -W(0.17)), lp(EF, WF, i * 0.3 + 0.02, W(0.15))], 1, INK, { op: 0.4 });
  couter(SF, EF, WF, P.steelD, mix(P.steelD, '#000', 0.3));

  // ================= FAR (LEFT) LEG, the lead leg, and the linen panel that hangs over it
  f.bone('thigh_f');
  f.part(limb(HF, KF, W(0.694), W(0.47), { q: [[0.3, 0.16, 0.2]], folds: [[0.86, 'p', 0.3]] }), { fill: hoseF, tex: 'weave1201', texOp: 0.45 });
  f.bone('shin_f');
  f.part(limb(KF, AF, W(0.47), W(0.302), { p: [[0.25, 0.25, 0.16]] }), { fill: hoseF, tex: 'weave1201', texOp: 0.45 });
  split(f, () => B.boot(f, AF, 1, 56, mix(P.boot, '#000', 0.12), { tex: 'mottle1201', knee: lerp(KF, AF, 0.58), kneeW: W(0.36), strap: true }), [['shin_f', side(AF, mul(ankle(KF, AF), -1), 17)], ['foot_f', side(AF, ankle(KF, AF), 17)]]);
  f.bone('shin_f');
  f.line([lp(KF, AF, 0.14, -W(0.2)), lp(KF, AF, 0.16, W(0.2))], 3.2, P.leather, { straight: true });
  G.poleyn(f, add(KF, [3, 2]), Math.atan2(AF[0] - KF[0], AF[1] - KF[1]) * -1, 24, P.steelD, mix(P.steelD, '#000', 0.25));
  f.flat(limb(lerp(KF, AF, 0.5), lerp(KF, AF, 0.9), W(0.34), W(0.3), { steps: 3 }), '#3b2a1a', { op: 0.4 });
  f.bone('thigh_f');
  linenPanel(HF, KF, W(0.82), W(0.98), 1.05 * h, true);

  // ================= NEAR (RIGHT) LEG, the rear leg, in front of the lead leg where they cross; its linen panel
  f.bone('thigh_n');
  f.part(limb(HN, KN, W(0.717), W(0.47), { q: [[0.3, 0.14, 0.2]], folds: [[0.84, 'p', 0.3]] }), { fill: P.hose, tex: 'weave1201', texOp: 0.45 });
  f.bone('shin_n');
  f.part(limb(KN, AN, W(0.47), W(0.302), { p: [[0.26, 0.24, 0.16]] }), { fill: P.hose, tex: 'weave1201', texOp: 0.45 });
  split(f, () => B.boot(f, AN, 1, 56, P.boot, { tex: 'mottle1201', knee: lerp(KN, AN, 0.6), kneeW: W(0.36), strap: true }), [['shin_n', side(AN, mul(ankle(KN, AN), -1), 17)], ['foot_n', side(AN, ankle(KN, AN), 17)]]);
  f.bone('shin_n');
  f.line([lp(KN, AN, 0.14, -W(0.2)), lp(KN, AN, 0.16, W(0.2))], 3.4, P.leather, { straight: true });
  f.line([lp(KN, AN, -0.04, -W(0.22)), lp(KN, AN, -0.02, W(0.22))], 2.6, P.leather, { straight: true });
  G.poleyn(f, add(KN, [0, 2]), Math.atan2(AN[0] - KN[0], AN[1] - KN[1]) * -1, 25, P.steel, P.steelD);
  f.flat(limb(lerp(KN, AN, 0.55), lerp(KN, AN, 0.92), W(0.32), W(0.28), { steps: 3 }), '#3b2a1a', { op: 0.38 });
  f.spatter(lerp(KN, AN, 0.5), 12, 10, '#3b2a1a');
  f.bone('thigh_n');
  linenPanel(HN, KN, W(0.86), W(1.02), 1.05 * h, false);

  // ================= TORSO
  f.bone('torso');
  f.part([S.at(-0.5, -0.02), S.at(-0.26, -0.13), S.at(0.12, -0.14), S.at(0.22, -0.02)], { fill: mix(P.mail, '#000', 0.25), tex: 'mail1201', texOp: 0.85 }); // back of the collar ring, behind the neck
  const jackP = [[-0.1, 0.4, 0.3], [0.03, 0.92, 0.78], [0.2, 0.84, 0.92], [0.4, 0.74, 0.86], [0.6, 0.68, 0.82], [0.8, 0.72, 0.82], [1.0, 0.76, 0.82]];
  f.part(S.shape(jackP), { fill: P.jack, tex: 'quilt1201', texOp: 0.6 });
  const brigP = [[0.04, 0.88, 0.76], [0.2, 0.82, 0.9], [0.4, 0.72, 0.84], [0.6, 0.66, 0.8], [0.78, 0.69, 0.8]];
  f.part(S.shape(brigP), { fill: P.russet, tex: 'weave1201', texOp: 0.5, shade: 0.42 });
  const wAt = v => {
    for (let i = 0; i < brigP.length - 1; i++) { const a = brigP[i], b = brigP[i + 1]; if (v >= a[0] && v <= b[0]) { const t = (v - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } }
    return [brigP[brigP.length - 1][1], brigP[brigP.length - 1][2]];
  };
  f.flat([S.at(-0.82, 0.06), S.at(-0.48, 0.06), S.at(-0.36, 0.5), S.at(-0.36, 0.76), S.at(-0.58, 0.76), S.at(-0.6, 0.5)], '#1d0f0a', { op: 0.28 }); // right flank turned from the light
  for (let r = 0; r < 6; r++) {
    const v = 0.14 + r * 0.105, [bk, fr] = wAt(v + 0.05);
    const row = []; for (let k = 0; k <= 8; k++) row.push(S.at(-bk * 0.95 + (fr * 0.95 + bk * 0.95) * k / 8, v + 0.075 + 0.014 * Math.sin(k / 8 * Math.PI)));
    f.line(row, 1.6, P.russetD, { op: 0.75 });
    f.line(row.map(p => add(p, [0, -2.2])), 1, mix(P.russet, '#e0b090', 0.25), { op: 0.35 });
    for (let k = 0; k < 5; k++) {
      if (r === 3 && k === 0) continue;
      const u0 = -bk * 0.85 + (fr * 0.85 + bk * 0.85) * (k + 0.5) / 5;
      for (const du of [-0.08, 0, 0.08]) f.rivet(S.at(u0 + du, v + 0.035 + (du === 0 ? -0.012 : 0)), 1.9, P.brass);
    }
  }
  for (let i = 0; i < 3; i++) {
    const v = 0.2 + i * 0.17, [, fr] = wAt(v);
    f.part([S.at(fr - 0.3, v), S.at(fr - 0.08, v - 0.005), S.at(fr - 0.08, v + 0.05), S.at(fr - 0.3, v + 0.055)], { fill: P.leather, shade: 0.4, inkW: 1.1, sharp: true });
    f.part([S.at(fr - 0.26, v - 0.012), S.at(fr - 0.19, v - 0.012), S.at(fr - 0.19, v + 0.067), S.at(fr - 0.26, v + 0.067)], { fill: '#5a5c5f', shade: 0.45, inkW: 1, sharp: true });
  }
  // livery patch on the breast: big enough to read (0.36h), the abbey door in brown thread
  const LB = S.at(0.2, 0.3), lz = 1.3;
  f.part([[-14, -13], [14, -14], [15, 8], [0, 18], [-14, 8]].map(q => add(LB, mul(q, lz))), { fill: '#b9ac8e', shade: 0.4, tex: 'weave1201', texOp: 0.4, inkW: 1.1 });
  f.part([[-6, 11], [-6, -1], [0, -8], [6, -1], [6, 11]].map(q => add(LB, mul(q, lz))), { fill: '#5a4430', shade: 0.3, inkW: 0.9, inkHeavy: 1.3, cast: false });
  f.line([[0, -6], [0, 10]].map(q => add(LB, mul(q, lz))), 0.9, '#2a1d14', { op: 0.8 });
  f.stitches([[-12, -10], [12, -11], [13, 6], [0, 15], [-12, 6], [-12, -10]].map(q => add(LB, mul(q, lz))), '#d9cba8', 0.8);
  f.flat([[7, -14], [14, -14], [15, -5]].map(q => add(LB, mul(q, lz))), P.russetD, { op: 0.85 });
  f.flat(ell(S.at(-0.3, 0.66), 16, 9, 0.2, 12), '#2a120c', { op: 0.35 });
  f.stitches([S.at(0.36, 0.16), S.at(0.5, 0.2), S.at(0.64, 0.27)], '#c8b896', 1);
  f.scratches(S.at(0.3, 0.5), 20, 5, '#c9a690');

  // ================= NECK: 0.18h shows below the jaw; its base disappears into the collar ring on the trapezius
  f.bone('head');
  const NB = S.at(0.04, -0.04), NT = add(HC, [-4, 0.3 * HH]);
  f.part(limb(NB, NT, W(0.52), W(0.45)), { fill: '#b8866a', shade: 0.5, tex: 'mottle1201', texOp: 0.3 });
  f.flat(limb(lerp(NB, NT, 0.3), NT, W(0.44), W(0.4), { steps: 3 }), '#2a1712', { op: 0.3 });
  f.line([add(HC, [-0.1 * HH, 0.3 * HH]), add(NB, [6, -2])], 1.1, mix('#b8866a', '#000', 0.45), { op: 0.6 });
  // ================= COLLAR ring: front half over the neck's base, top at the trapezius line (0.17h above the shoulders)
  f.bone('torso');
  const cr = [S.at(-0.88, 0.07), S.at(-0.6, -0.04), S.at(-0.3, -0.085), S.at(0.1, -0.09), S.at(0.42, -0.07), S.at(0.7, 0.0), S.at(0.9, 0.08), S.at(0.8, 0.19), S.at(0.3, 0.16), S.at(-0.3, 0.18), S.at(-0.9, 0.17)];
  f.part(cr, { fill: P.mail, tex: 'mail1201', texOp: 0.85, shade: 0.45 });
  f.line([S.at(-0.88, 0.17), S.at(-0.3, 0.19), S.at(0.3, 0.17), S.at(0.8, 0.2)], 1.2, '#222', { op: 0.7 });
  f.line([S.at(-0.5, -0.06), S.at(-0.2, -0.075), S.at(0.2, -0.08), S.at(0.55, -0.05)], 1.2, mix(P.mail, '#fff', 0.35), { op: 0.6 });

  // ================= PELVIS: a SHORT mail skirt (to the upper thigh) over the linen; belt, purse, badge, dagger
  f.bone('pelvis');
  const hip = v => S.at(0, v);
  const msk = [S.at(-0.64, 0.84), S.at(0.8, 0.82), add(S.at(0.84, 1.0), [6, 0.26 * h]), add(Pv, [70, 0.4 * h]), add(Pv, [46, 0.52 * h]), add(Pv, [22, 0.42 * h]), add(Pv, [-4, 0.54 * h]), add(Pv, [-30, 0.42 * h]), add(Pv, [-54, 0.52 * h]), add(S.at(-0.72, 1.0), [-6, 0.24 * h])];
  f.part(msk, { fill: P.mail, tex: 'mail1201', texOp: 0.85, shade: 0.45 });
  f.line(msk.slice(2, 10), 1.1, '#222', { op: 0.6 });
  f.line(msk.slice(3, 9).map(q => add(q, [0, -3])), 1, mix(P.mail, '#fff', 0.3), { op: 0.4 });
  // belt over the brigandine's hem, iron buckle, long tongue
  f.part([S.at(-0.62, 0.76), S.at(0.78, 0.75), S.at(0.79, 0.84), S.at(-0.64, 0.85)], { fill: P.leather, shade: 0.4 });
  f.part([S.at(0.24, 0.745), S.at(0.38, 0.745), S.at(0.38, 0.845), S.at(0.24, 0.845)], { fill: '#4b4d50', shade: 0.4, inkW: 1.1, sharp: true });
  f.line([S.at(0.27, 0.77), S.at(0.35, 0.77), S.at(0.35, 0.82), S.at(0.27, 0.82), S.at(0.27, 0.77)], 1, '#1a1a1a', { straight: true });
  f.part([S.at(0.38, 0.78), S.at(0.48, 0.78), S.at(0.47, 1.0), S.at(0.4, 1.0)], { fill: P.leather, shade: 0.4, inkW: 1 });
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

  // ================= HEAD
  f.bone('head');
  const hF = face(f, HC, HH, 0.04);
  f.line(hF([[-0.2, -0.16], [-0.12, 0.16], [0.04, 0.44], [0.18, 0.5]]), 2.4, P.leather);
  f.line(hF([[-0.2, -0.16], [-0.12, 0.16], [0.04, 0.44]]), 0.8, mix(P.leather, '#fff', 0.3), { op: 0.5 });
  const kF = frame(add(HC, [-2, 3]), 0.07, HH);
  f.part(kF([[-0.43, -0.22], [-0.42, -0.45], [-0.29, -0.65], [-0.04, -0.74], [0.2, -0.71], [0.38, -0.55], [0.45, -0.35], [0.45, -0.22]]), { fill: P.steel, shade: 0.5, k: 0.9 });
  f.part(kF([[0.08, -0.74], [0.2, -0.71], [0.38, -0.55], [0.45, -0.35], [0.45, -0.22], [0.3, -0.22], [0.3, -0.46], [0.18, -0.66]]), { fill: P.steelD, shade: 0.4, inkW: 1 });
  f.line(kF([[-0.36, -0.57], [-0.1, -0.74], [0.16, -0.73], [0.36, -0.57]]), 3, INK, { op: 0.45 });
  f.line(kF([[-0.36, -0.59], [-0.1, -0.76], [0.14, -0.75]]), 1.3, P.steelL, { op: 0.85 });
  f.part(kF([[-0.55, -0.16], [-0.46, -0.25], [-0.2, -0.28], [0.2, -0.28], [0.47, -0.25], [0.56, -0.15], [0.5, -0.12], [0.3, -0.17], [0.0, -0.19], [-0.3, -0.18], [-0.5, -0.13]]), { fill: P.steelD, shade: 0.5, k: 0.9 });
  f.line(kF([[-0.51, -0.18], [-0.3, -0.24], [0.2, -0.25], [0.51, -0.17]]), 1.2, P.steelL, { op: 0.8 });
  f.flat(hF([[-0.02, -0.2], [0.37, -0.17], [0.37, -0.1], [0.14, -0.11], [-0.02, -0.13]]), '#2a1712', { op: 0.4 });
  for (let i = 0; i < 6; i++) f.rivet(kF([[-0.38 + i * 0.15, -0.245 - (i === 0 || i === 5 ? 0 : 0.012)]])[0], 2);
  f.flat(kF(ell([0.12, -0.5], 0.08, 0.05, -0.4, 10)), '#2b2e33', { op: 0.45 });
  f.line(kF([[0.06, -0.55], [0.18, -0.45]]), 1.1, P.steelL, { op: 0.7 });
  f.flat(kF([[-0.3, -0.3], [-0.2, -0.32], [-0.22, -0.26]]), P.rust, { op: 0.6 });
  f.scratches(kF([[-0.15, -0.46]])[0], 16, 6);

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
  const blade = [[10, 6, 1], [100, 6], [110, 12], [124, 30], [140, 38], [166, 41, 1], [161, 50], [153, 57], [130, 59], [96, 57, 1], [80, 42], [66, 29], [48, 24], [28, 28], [14, 22], [10, 6, 1]];
  f.part(HD(blade), { fill: P.steel, shade: 0.42, k: 0.75 });
  f.line(HD([[152, 54], [130, 55.5], [99, 54]]), 2.2, P.steelL, { op: 0.9 });
  f.line(HD([[113, 15], [126, 32], [148, 38.5], [163, 41]]), 1.8, P.steelL, { op: 0.85 });
  f.line(HD([[64, 26], [48, 21], [28, 25]]), 1.6, P.steelL, { op: 0.7 });
  f.line(HD([[20, 12], [92, 16], [118, 26]]), 1, INK, { op: 0.4 });
  f.flat(HD([[120, 55], [126, 54], [124, 59.5]]), '#14100c');
  f.flat(HD([[12, 7], [30, 7], [26, 18], [14, 18]]), P.rust, { op: 0.5 });
  f.flat(HD([[104, 40], [128, 44], [130, 54], [106, 52]]), '#4e0d09', { op: 0.55 });
  f.spatter(HD([[118, 48]])[0], 10, 7, '#4e0d09');
  f.part(HD([[108, -5], [214, 0, 1], [108, 5]]), { fill: P.steel, shade: 0.42, inkW: 1.2, sharp: true });
  f.line(HD([[110, -1], [206, 0]]), 1.2, P.steelL, { op: 0.8, straight: true });
  f.part(HD([[-4, -8.5], [112, -7], [114, 7], [-4, 8.5]]), { fill: P.steelD, shade: 0.45, inkW: 1.3, sharp: true });
  f.line(HD([[0, -2], [110, -1]]), 1, INK, { op: 0.7, straight: true });
  for (const x of [14, 48, 90]) f.rivet(HD([[x, 0.5]])[0], 2.1, '#8a8a86');

  // ================= FAR (LEFT) FIST, the lead grip
  f.bone('hand_f');
  B.grip(f, WF, EF, bA, 21, P.leatherL, { plate: true, cuff: true, maxBend: 70, name: 'billman lead hand' });

  // ================= NEAR (RIGHT) ARM
  f.bone('upperarm_n');
  f.part(limb(SN, EN, W(0.538), W(0.426), { p: [[0.35, 0.18, 0.2]], q: [[0.4, 0.12, 0.2]] }), { fill: P.jack, tex: 'quilt1201', texOp: 0.6 });
  for (let i = 1; i < 4; i++) f.line([lp(SN, EN, i * 0.24, -W(0.21)), lp(SN, EN, i * 0.24 + 0.02, W(0.21))], 1, INK, { op: 0.4 });
  f.bone('forearm_n');
  f.part(limb(EN, WN, W(0.437), W(0.336), { q: [[0.3, 0.16, 0.2]], folds: [[0.1, 'p', 0.3]] }), { fill: P.jack, tex: 'quilt1201', texOp: 0.6 });
  f.line([lp(EN, WN, 0.45, -W(0.18)), lp(EN, WN, 0.47, W(0.16))], 1, INK, { op: 0.4 });
  couter(SN, EN, WN, P.steel, P.steelD);
  f.line([lp(EN, WN, 0.2, -W(0.18)), lp(EN, WN, 0.22, W(0.17))], 2.4, P.leather, { straight: true });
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
  f.line(SP([[-6, -26], [-8, -38], [2, -46]]), 2.2, P.leather);
  f.line(SP([[2, -46], [8, -40]]), 1.6, P.leather);
  f.flat(SP(ell([14, 8], 7, 4, 0.3, 8)), '#2a120c', { op: 0.35 });
  f.bone('hand_n');
  B.grip(f, WN, EN, bA, 21, P.leatherL, { plate: true, cuff: true, maxBend: 40, name: 'billman rear hand' });
  return f;
}

module.exports = { heroes: [{ key: 'billman', w: 740, h: 820, build: () => billman('base') }] };
