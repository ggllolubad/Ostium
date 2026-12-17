// Elementalist path CONCEPTS (Cole, Dec 16 2026): "they all read as a dude in robes with some colored fingers"; he wants
// the creativity and difference the Billman, Bulwark and Duelist paths have. Two role ideas per path, shown side by side
// so he can pick; the picks get folded back into hero_paths_A.js elementalist() and polished through review.
// Same man in all: face, build, stance rig of his path, the six-ink stained hands, the raised sign hand. The scroll
// satchel is dropped (Cole: "hands only"); each concept carries its own kit. MAGIC: the course light comes out of real
// things, small, soft and course-coloured.
//   porter   Accumulator as a charge-porter: leather jerkin, breeches, scorched apron; the brass vessel bigger on a
//            pedlar's pack frame, a wire-bound leather hose over the shoulder into a brass-banded bracer on the casting arm
//   hermit   Accumulator as a hoarding hermit: layered patched rags, a blanket tied round the shoulders, a wide straw hat;
//            a rack of small brass jars and stoppered flasks of stored Focus on the back, more hung round the waist
//   ward     Catalyst as a living ward: stripped to the waist under an open fleece-lined jerkin, wards inked over chest,
//            arms, neck and shorn scalp; a bandolier of ink-horns and quills; breeches and wound shin wraps
//   scribe   Catalyst as a ward-scribe: a short scrivener's coat pasted over with written wards, a writing desk hung at
//            the chest, quill behind the ear, ink-horns at the belt; slips tearing loose and flying off the warding hand
//   glass    Prismatic as the glass-touched: prism crystal grown out of the near shoulder, neck and cheek round the
//            clouded eye, a ridge of it down the back; the hood torn round the growths; a hex lens on a brass arm
//   stars    Prismatic as the star-gazer: pointed sigil hood, a floor mantle painted with star charts, a brass armillary
//            sphere on a pole on the back, a black scrying glass hung at the breast
'use strict';
const { E, B, G, INK, base } = require('../kit');
const { sign, COURSES } = require('../dirAC');
const { glyph, fireSign, scorch } = require('./hero_paths_A');
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;

function concept(c, seed, el = 'fire') {
  const f = new Fig(base(seed));
  const T = t => t + seed;
  const AC = c === 'porter' || c === 'hermit', CA = c === 'ward' || c === 'scribe', PR = c === 'glass' || c === 'stars';
  const H = 94;
  const wool = '#7c705d', woolD = '#5f5546', leather = '#4b3322', skin = '#c4a184', skinL = '#d2ae8e';
  const ink6 = ['#b8341f', '#8fb2c9', '#c9a43a', '#2f4f8f', '#7d9a3a', '#4b2a5c'];
  const GLOW6 = ['#ff8a3a', '#bfe4f4', '#ffd86a', '#6a9ae0', '#a8d860', '#9a6ac8'], gcol = GLOW6[Math.max(0, COURSES.indexOf(el))];
  const glow = (q, r, col, op) => f.raw(`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}" fill="${col}" opacity="${op}" filter="url(#soft${f.o.seed})"/>`);
  const glowLine = (pts, w, col, op) => f.raw(`<polyline points="${pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}" filter="url(#soft${f.o.seed})"/>`);
  const strapL = (pts, w, col = '#4a3020') => { f.line(pts, w + 2.4, INK); f.line(pts, w, col); f.line(pts, 1, mix(col, '#fff', 0.3), { op: 0.5, dash: '3 3' }); };

  // ---- rig (the accepted path rigs: Accumulator bowed, Catalyst drawn back with the sign raised, Prismatic the base)
  const th = AC ? 0.28 : CA ? -0.1 : 0, Q = [266, 486];
  const R = p => add(Q, rot(sub(p, Q), th)), Rp = a => a.map(R);
  const N = AC ? add(R([312, 280]), [-4, 14]) : CA ? add(R([312, 280]), [-6, -8]) : R([312, 280]), Cc = AC ? add(R([256, 362]), [-30, -6]) : CA ? add(R([256, 362]), [24, 0]) : R([256, 362]), P = [266, 486];
  const S = B.spine(N, Cc, P, H);
  const SN = S.at(-0.25, 0.14), SF = S.at(0.42, 0.12);
  const EN = CA ? [334, 366] : R([317, 395]), WN = CA ? [392, 286] : R([368, 318]);
  const EF = CA ? [346, 410] : R([350, 425]), WF = CA ? [418, 364] : R([396, 416]);
  const AF = [356, 752], AN = [214, 754], KF = [326, 628], KN = [228, 630], HF = S.at(0.3, 1.0), HN = S.at(-0.2, 1.0);
  const WB = S.at(0, 0.82);
  const SG = CA ? add(WN, [26, -48]) : R([394, 270]);
  const BK = c === 'ward' ? [356, 522] : c === 'scribe' ? S.at(0.7, 0.66) : R([412, 410]);
  const rotP = (q, cc, a) => add(cc, rot(sub(q, cc), a));
  const AFr = CA ? rotP(AF, [AF[0] + 44 * 1.1, 788], 24 * Math.PI / 180) : AF;
  f.joint('pelvis', P).joint('torso', S.at(0, 0.85), 'pelvis').joint('head', S.at(0.15, -0.05), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('book', BK, CA ? 'torso' : 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('sign', SG, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('skirt', WB, 'pelvis');
  if (AC || PR) f.joint('back', S.at(-0.7, 0.3), 'torso');

  const HC = AC ? add(R([338, 232]), [-4, 6]) : R([338, 232]), hA = CA ? 0.04 : 0.4 + th + (AC ? -0.06 : 0);
  const cF = frame(HC, hA, H);

  // ---------------------------------------------------------------- shared small makers
  // a cut-glass prism crystal: angular, six-sided in section, pale with the light split along its edges (never ice-blue,
  // never a ring)
  const crystal = (b0, ang, len, w, op = 1) => {
    const P2 = frame(b0, ang, 1), pts = P2([[0, -w * 0.5], [len * 0.82, -w * 0.42], [len, 0], [len * 0.82, w * 0.42], [0, w * 0.5]]);
    glow(P2([[len * 0.55, 0]])[0], w * 0.9, '#e8e0ff', 0.28 * op);
    f.part(pts.map(q => [...q, 1]), { fill: '#d6d0e4', shade: 0.25, inkW: 1, cast: false, hatch: false, tex: T('mottle'), texOp: 0.15 });
    f.flat(P2([[0, 0], [len * 0.82, -w * 0.1], [len, 0], [len * 0.82, w * 0.42], [0, w * 0.5]]), '#8a84a4', { op: 0.35 });
    f.line(P2([[w * 0.2, -w * 0.08], [len * 0.82, -w * 0.1], [len * 0.98, 0]]), 0.9, '#ffffff', { op: 0.85, straight: true });
    f.line(P2([[w * 0.2, -w * 0.4], [len * 0.8, -w * 0.38]]), 0.9, GLOW6[0], { op: 0.6, straight: true });
    f.line(P2([[w * 0.2, w * 0.42], [len * 0.8, w * 0.38]]), 0.9, GLOW6[3], { op: 0.6, straight: true });
  };
  // a written course-slip: parchment with a stroke-written sigil (no ring), optionally lit
  const slip = (q, a, i, lit, sc = 1, lift = 0) => {
    const P2 = frame(q, a, sc), cu = lift;
    if (lit) glow(q, 10 * sc, GLOW6[i], 0.4);
    f.part(P2([[-7, -9], [6, -10 + cu], [8 + cu, 9], [-6, 10]]), { fill: '#d8c8a0', shade: 0.2, inkW: 1, cast: false, k: 0.6 });
    f.line(P2([[-4, -5], [0, -2], [-2, 2], [3, 5]]), 1.3, ink6[i], { straight: true });
    f.line(P2([[-4, 6], [4, 4]]), 0.9, '#4a3a2a', { op: 0.6, straight: true });
  };
  const pin = q => { f.line([add(q, [-2, -2]), add(q, [2, 2])], 1, '#8a8a80', { straight: true }); f.flat(ell(q, 1.4, 1.4, 0, 6), '#cfcfc4'); };
  // the iron-bossed grimoire held open in the far hand (Accumulator, Prismatic), its pages lit along the fore-edge
  const grimoire = () => {
    const sT = R([420, 312]), sB = R([432, 398]), cT = R([380, 322]), cB = R([390, 406]);
    f.bone('book');
    f.part(Rp([[360, 330], [374, 324], [384, 408], [370, 412]]), { fill: '#3a1a10', sharp: true, inkW: 1.3 });
    f.part(Rp([[372, 324], [384, 320], [394, 406], [382, 408]]), { fill: '#dccaa0', sharp: true, shade: 0.25, inkW: 1.2 });
    for (let k = 1; k < 4; k++) f.line(Rp([[372 + k * 3, 324 - k], [382 + k * 3, 408 - k * 0.5]]), 0.8, '#7a6a48', { op: 0.75, straight: true });
    glowLine(Rp([[378, 326], [388, 404]]), 7, mix(gcol, '#fff4d0', 0.5), 0.55); f.line(Rp([[379, 330], [388, 400]]), 1.2, '#fff4d0', { op: 0.8, straight: true });
    f.part(Rp([[374, 318], [416, 308], [422, 314], [384, 322]]), { fill: '#e4d6b0', sharp: true, shade: 0.2, inkW: 1.1 });
    f.part([cT, sT, sB, cB], { fill: '#5a2a1c', sharp: true, tex: T('mottle'), shade: 0.4 });
    { const m = lerp(lerp(cT, sT, 0.5), lerp(cB, sB, 0.5), 0.5), u = rot([0, -13], th), v = rot([9, 0], th); f.part([add(m, u), add(m, v), sub(m, u), sub(m, v)], { fill: '#5a5a54', shade: 0.35, inkW: 1.1, cast: false, sharp: true }); }
    for (const [c0, sg] of [[[380, 322], 1], [[390, 406], -1]]) f.part(Rp([c0, add(c0, [10, -2]), add(c0, [11, sg * 10]), add(c0, [1, sg * 12])]), { fill: '#6e6a62', sharp: true, inkW: 1 });
    f.part(Rp([[420, 312], [430, 314], [442, 396], [432, 398]]), { fill: '#4a2216', sharp: true, shade: 0.35, inkW: 1.3 });
    for (let k = 0; k < 4; k++) { const a = lerp([420, 312], [432, 398], 0.15 + k * 0.23); f.line(Rp([a, add(a, [11, 1])]), 2.4, '#2a120a', { straight: true }); }
    f.part(Rp([[384, 318], [396, 284], [410, 278], [404, 314]]), { fill: '#e6d9b8', shade: 0.3, inkW: 1 });
  };
  // the copper astrolabe ring of six sigils, its attuned sigil lit
  const astrolabe = (q0, hang) => {
    f.line([hang, lerp(hang, q0, 0.5), add(q0, [0, -14])], 2, '#8a7552');
    f.part(ell(q0, 16, 16, 0, 14), { fill: '#a5713a', shade: 0.5, inkW: 1.3 });
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; f.part(ell(add(q0, [Math.cos(a) * 12, Math.sin(a) * 12]), 3, 3, 0, 6), { fill: ink6[i], shade: 0.3, inkW: 0.8 }); }
    f.part(ell(q0, 6, 6, 0, 8), { fill: '#6b4520', shade: 0.4, inkW: 1 });
    const i = Math.max(0, COURSES.indexOf(el)), a = i * Math.PI / 3, q = add(q0, [Math.cos(a) * 12, Math.sin(a) * 12]);
    glow(q, 9, gcol, 0.7); f.flat(ell(q, 1.6, 1.6, 0, 6), mix(gcol, '#fff', 0.6)); glow(q0, 20, gcol, 0.14);
  };
  const rubric = (rk) => {   // the company's rubric strip, knotted on
    f.part([add(rk, [-7, -6]), add(rk, [7, -9]), add(rk, [8, 4]), add(rk, [-6, 7])], { fill: '#8e1f17', shade: 0.4, inkW: 1.1, cast: false });
    f.part([add(rk, [-2, 4]), add(rk, [-10, 34]), add(rk, [-4, 38]), add(rk, [4, 6])], { fill: '#8e1f17', shade: 0.4, inkW: 1.1 });
    f.part([add(rk, [3, 4]), add(rk, [10, 26]), add(rk, [15, 24]), add(rk, [7, 3])], { fill: '#6e1610', shade: 0.4, inkW: 1.1 });
  };
  const veins = (a, b, flip, tl) => {
    for (const [o0, t1, o1, t2, o2] of [[2, 1 - (1 - tl) * 0.5, 5 * flip, tl, 3 * flip], [-3, 1 - (1 - tl) * 0.35, -6 * flip, 1 - (1 - tl) * 0.7, -9 * flip]]) {
      const l = [lp(a, b, 1.0, o0), lp(a, b, t1, o1), lp(a, b, t2, o2)];
      glowLine(l, 3.2, gcol, 0.35); f.line(l, 1.1, '#2a2440', { op: 0.75 });
    }
  };
  // bare forearm in skin, low shade (the part shader throws diagonal limbs into shadow otherwise), wards optional
  const bareFore = (a, b, wards, k0) => {
    f.part([lp(a, b, 0.0, 15), lp(a, b, 0.3, 17), lp(a, b, 0.7, 12), lp(a, b, 1.0, 9), lp(a, b, 1.0, -9), lp(a, b, 0.6, -11), lp(a, b, 0.25, -14), lp(a, b, 0.0, -14)], { fill: skinL, shade: 0.16, tex: T('mottle'), texOp: 0.25 });
    if (wards) for (let k = 0; k < wards; k++) { const q = lp(a, b, 0.22 + k * 0.16, k % 2 ? 3 : -2), i = (k0 + k) % 6; glow(q, 8, GLOW6[i], 0.45); glyph(f, q, 5.4, ink6[i], i, 1.8); }
    f.part(limb(lp(a, b, 0.84), b, 17, 16), { fill: mix(skinL, '#2f4f8f', 0.3), shade: 0.16, tex: T('mottle'), cast: false });
    veins(a, b, 1, 0.5);
  };
  const sleeveRoll = (a, b, col) => {
    f.part([lp(a, b, -0.06, 17), lp(a, b, 0.0, 19), lp(a, b, 0.13, 17), lp(a, b, 0.16, 15), lp(a, b, 0.16, -14), lp(a, b, 0.12, -16), lp(a, b, 0.0, -16), lp(a, b, -0.06, -14)], { fill: col, tex: T('weave'), texOp: 0.3, shade: 0.2, k: 0.6 });
    for (const t of [0.03, 0.08, 0.13]) f.line([lp(a, b, t - 0.01, 16), lp(a, b, t + 0.01, 0), lp(a, b, t, -15)], 1.1, '#6a5e48', { op: 0.75 });
  };
  // hood up with the six course sigils lit round the face (the Prismatic's signature); torn = ragged edge, pushed back
  const hoodShell = (torn) => {
    f.bone('head');
    const pts = torn ? [[-0.7, 0.62], [-0.84, 0.0], [-0.8, -0.56], [-0.52, -0.86, 1], [-0.4, -0.7], [-0.2, -0.84, 1], [0.1, -0.74], [0.3, -0.62, 1], [0.42, -0.4], [0.36, -0.2], [0.0, 0.2], [-0.3, 0.66]]
      : [[-0.7, 0.62], [-0.84, 0.0], [-0.84, -0.5], [-0.78, -0.86], [-0.62, -1.18, 1], [-0.34, -0.94], [0.2, -0.72], [0.46, -0.5], [0.42, -0.2], [0.0, 0.2], [-0.3, 0.66]];
    f.part(cF(pts), { fill: torn ? '#5a5046' : '#2e2b36', tex: T('weave'), k: 0.8 });
    if (!torn) { f.stroke(cF([[-0.62, -1.1], [-0.56, -0.86], [-0.6, -0.6]]), 1.8, '#15121a'); f.line(cF([[-0.8, -0.5], [-0.76, -0.86], [-0.64, -1.12]]), 1.2, '#5a5668', { op: 0.6 }); }
  };
  const hoodFront = (torn) => {
    f.bone('head');
    f.flat(cF([[-0.3, -0.44], [-0.06, -0.52], [0.24, -0.46], [0.36, -0.34], [0.12, -0.38], [-0.14, -0.34], [-0.22, 0.0], [-0.18, 0.36], [-0.32, 0.42], [-0.38, 0.0]]), '#120e0c', { op: 0.85 });
    const rim = [[0.52, -0.32, 1], [0.46, -0.52], [0.2, -0.74], [-0.22, -0.78], [-0.62, -0.54], [-0.78, 0.0], [-0.74, 0.52], [-0.62, 0.92], [-0.2, 1.02], [0.2, 0.88], [0.32, 0.7, 1], [0.16, 0.62], [-0.08, 0.5], [-0.22, 0.3], [-0.28, 0.0], [-0.24, -0.32], [-0.08, -0.5], [0.14, -0.52], [0.36, -0.4]];
    f.part(cF(rim), { fill: torn ? '#6a5e50' : '#3a3644', tex: T('weave'), texOp: 0.5, shadow: torn ? '#2a2418' : '#1a1820' });
    if (torn) for (const q of [[0.4, -0.5], [0.1, -0.76], [-0.5, -0.66]]) f.line(cF([q, [q[0] + 0.05, q[1] - 0.1], [q[0] - 0.02, q[1] - 0.16]]), 1, '#3a3028', { op: 0.8 });   // loose threads at the tears
    const hc = [0.0, -0.02], hr = 0.56, angs = [-62, -98, -134, -170, -206, -242];
    const arc = []; for (let a = -50; a >= -254; a -= 8) arc.push(cF([[hc[0] + Math.cos(a * Math.PI / 180) * hr, hc[1] + Math.sin(a * Math.PI / 180) * hr * 1.08]])[0]);
    f.line(arc, 2.6, '#3a3022', { op: 0.6 }); f.line(arc, 1.4, '#b8ab8a', { dash: '2 1.6' });
    angs.forEach((a, k) => {
      const q = cF([[hc[0] + Math.cos(a * Math.PI / 180) * hr, hc[1] + Math.sin(a * Math.PI / 180) * hr * 1.08]])[0];
      f.part(ell(q, 8.5, 8.5, 0, 14), { fill: '#24212c', shade: 0.3, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false });
      glow(q, 11, GLOW6[k], 0.5);
      glyph(f, q, 6.2, k === 5 ? '#7a4a96' : ink6[k], k, 2.2);
    });
  };

  // ================================================================ 1. BACK: things carried behind the body
  let VF = null;
  if (c === 'porter') {
    // the brass vessel, bigger, on a pedlar's pack frame (two ash uprights standing proud above and below, cross-rails, a
    // shelf it sits on, lashings)
    const ang = Math.PI / 2 + 0.3;
    VF = frame(S.at(-1.12, 0.42), ang, 1.12);
    f.bone('back');
    for (const y of [-46, 46]) f.part(limb(VF([[-196, y]])[0], VF([[132, y * 0.92]])[0], 10, 10, { steps: 6 }), { fill: '#5a4630', tex: T('wood'), shade: 0.4, inkW: 1.2 });
    for (const x of [-186, 118]) f.part(limb(VF([[x, -50]])[0], VF([[x, 50]])[0], 9, 9, { steps: 4 }), { fill: '#4e3c28', tex: T('wood'), shade: 0.4, inkW: 1.1 });
    f.part(VF([[100, -56], [116, -56], [116, 56], [100, 56]]), { fill: '#4e3c28', tex: T('wood'), shade: 0.4, inkW: 1.2, sharp: true });   // the shelf it sits on
    const brass = '#9c7c38', brassD = '#6e5626';
    const prof = [[-150, 14], [-138, 20], [-122, 22], [-104, 40], [-80, 54], [-40, 60], [10, 60], [50, 54], [76, 46], [86, 48], [96, 44]];
    f.part(VF([...prof.map(([x, y]) => [x, -y]), ...prof.slice().reverse().map(([x, y]) => [x, y])]), { fill: brass, shade: 0.42, tex: T('mottle'), texOp: 0.18, shadow: '#4a3a1a', k: 0.9 });
    f.flat(VF([[-104, 26], [-40, 40], [10, 42], [50, 36], [86, 30], [92, 40], [50, 54], [10, 60], [-40, 60], [-80, 54], [-104, 40]]), '#3a2c12', { op: 0.5 });
    f.line(VF([[-104, 6], [-40, 8], [10, 7], [76, 5]]), 1.4, brassD, { op: 0.8 });
    for (let k = 0; k < 9; k++) f.rivet(VF([[-96 + k * 20, 7]])[0], 1.6, '#d8bc70');
    for (let k = 0; k < 22; k++) { const x = -110 + f.r() * 190, y = -50 + f.r() * 100; f.line(VF([[x, y], [x + 4, y + 1.5]]), 1, f.r() < 0.5 ? '#e8d08a' : '#6a5224', { op: 0.55, straight: true }); }
    for (const x of [-78, -6, 62]) {
      f.part(VF([[x - 6, -61], [x + 6, -61], [x + 6, 61], [x - 6, 61]]).map((q, i) => i % 2 ? [...q, 1] : q), { fill: '#4a4438', shade: 0.4, inkW: 1.2, cast: false, sharp: true });
      for (let k = -2; k <= 2; k++) f.rivet(VF([[x, k * 22]])[0], 2.2, '#8a8a7a');
      glowLine(VF([[x - 7, -48], [x - 7, 4]]), 3, '#ffd890', 0.45); f.line(VF([[x - 7, -44], [x - 7, -6]]), 0.9, '#fff0c0', { op: 0.75 });
    }
    f.line(VF([[-112, -36], [-80, -50], [-30, -56], [40, -52]]), 2.6, '#f4e2a4', { op: 0.85 });
    // sight-glass in a riveted bezel
    f.part(VF([[-56, -36], [30, -36], [30, -6], [-56, -6]]), { fill: brassD, shade: 0.35, inkW: 1.3, sharp: true, cast: false, hatch: false });
    f.part(VF([[-50, -30], [24, -30], [24, -12], [-50, -12]]), { fill: '#2a2230', shade: 0.2, inkW: 1.4, sharp: true, cast: false, hatch: false });
    glow(VF([[-14, -21]])[0], 22, '#ffe2a0', 0.35);
    for (let k = 0; k < 6; k++) f.line(VF([[-46 + k * 2, -27 + k * 2.4], [-24 + k * 6, -14 - k * 1.4], [-4 + k * 4, -26 + k], [20, -16 - k * 1.6]]), 1.6, GLOW6[k], { op: 0.9 });
    // the neck: a brass valve head with a hand-wheel, where the hose takes off
    f.part(VF([[-166, -20], [-146, -24], [-146, 24], [-166, 20]]), { fill: '#7a7c78', shade: 0.4, inkW: 1.3, tex: T('mottle'), texOp: 0.4 });
    f.part(VF([[-178, -12], [-166, -14], [-166, 14], [-178, 12]]), { fill: brassD, shade: 0.4, inkW: 1.1, cast: false, sharp: true });
    { const w0 = VF([[-172, 22]])[0]; f.line([add(w0, [-8, -6]), add(w0, [8, 6])], 2.2, '#3a3a36', { straight: true }); f.line([add(w0, [-6, 6]), add(w0, [6, -6])], 2.2, '#3a3a36', { straight: true }); }
    // pack lashings round the vessel and the frame
    for (const x of [-120, 90]) f.line(VF([[x, -64], [x + 4, 0], [x, 64]]), 2.4, '#7a6648');
  }
  if (c === 'hermit') {
    // a ladder rack on his back, three shelves of small vessels lashed in: brass jars, a copper pot, stoppered glass flasks,
    // a clay bottle; each holds a little Focus, lit at its seal; his crooked staff lashed up the side
    const ang = Math.PI / 2 + 0.3;
    VF = frame(S.at(-1.42, 0.36), ang, 1);
    f.bone('back');
    f.part(limb(VF([[-250, 40]])[0], VF([[110, 40]])[0], 9, 9, { steps: 8 }), { fill: '#5a4630', tex: T('wood'), shade: 0.4, inkW: 1.2 });   // the staff, its crook above the hat
    f.line(VF([[-250, 40], [-268, 30], [-272, 14], [-262, 6]]), 9, INK); f.line(VF([[-250, 40], [-268, 30], [-272, 14], [-262, 6]]), 6.6, '#5a4630');
    for (const y of [-44, 44]) f.part(limb(VF([[-170, y]])[0], VF([[110, y]])[0], 8, 8, { steps: 6 }), { fill: '#4e3c28', tex: T('wood'), shade: 0.4, inkW: 1.1 });
    for (const x of [-150, -70, 10, 92]) f.part(limb(VF([[x, -48]])[0], VF([[x, 48]])[0], 7, 7, { steps: 4 }), { fill: '#4e3c28', tex: T('wood'), shade: 0.4, inkW: 1 });
    const jars = [[-110, -24, 'brass'], [-112, 14, 'glass'], [-30, -26, 'clay'], [-34, 6, 'brass'], [-28, 30, 'glass'], [50, -22, 'copper'], [52, 18, 'brass'], [-150, -2, 'glass']];
    jars.forEach(([x, y, kind], k) => {
      const col = kind === 'brass' ? '#9c7c38' : kind === 'copper' ? '#9a5a32' : kind === 'clay' ? '#7a5a44' : '#7a9a8a';
      const sz = 1.0 + (k % 3) * 0.15, J = frame(VF([[x, y]])[0], ang + Math.PI / 2 - 0.08, sz);
      const body = kind === 'glass' ? [[-6, -20], [6, -20], [7, -12], [14, -4], [14, 18], [-14, 18], [-14, -4], [-7, -12]] : [[-9, -16], [9, -16], [13, -8], [15, 6], [12, 18], [-12, 18], [-15, 6], [-13, -8]];
      f.part(J(body), { fill: col, shade: 0.35, inkW: 1.1, cast: false, tex: T('mottle'), texOp: 0.3, hatch: kind !== 'glass' });
      if (kind === 'glass') { glow(J([[0, 6]])[0], 10 * sz, GLOW6[k % 6], 0.55); f.flat(J([[-10, 0], [10, 0], [10, 16], [-10, 16]]), GLOW6[k % 6], { op: 0.45 }); f.line(J([[-10, -4], [-10, 14]]), 1, '#ffffff', { op: 0.6, straight: true }); }
      else { f.line(J([[-12, -4], [-8, -12]]), 1.4, mix(col, '#fff', 0.45), { op: 0.7 }); glowLine(J([[-8, -17], [8, -17]]), 3, GLOW6[(k + 2) % 6], 0.6); }
      f.part(J([[-7, -16], [7, -16], [6, -24], [-6, -24]]), { fill: kind === 'glass' ? '#6a4a2a' : '#3a2c20', shade: 0.3, inkW: 1, cast: false, sharp: true });   // stopper / waxed cover
      f.line(J([[-8, -18], [8, -18]]), 1.4, '#8f7a52');
    });
    for (const x of [-130, -50, 30]) f.line(VF([[x, -50], [x + 6, 0], [x, 50]]), 1.8, '#8f7a52', { op: 0.9 });   // cords lashing each shelf
  }
  if (c === 'stars') {
    // an armillary sphere on an ash pole lashed up his back: crossed brass bands (equator, tilted ecliptic, edge-on
    // meridian), never concentric rings; a small lit globe at its heart
    f.bone('back');
    const p0 = S.at(-0.95, 0.8), p1 = [204, 196];
    f.part(limb(p0, p1, 9, 8, { steps: 8 }), { fill: '#5a4630', tex: T('wood'), shade: 0.4, inkW: 1.2 });
    for (const v of [0.1, 0.6]) strapL([S.at(-1.2, v), S.at(-0.8, v + 0.04)], 4);
    const sc = [198, 146];
    f.line([p1, sc], 4, INK); f.line([p1, sc], 2.4, '#9a7a3a');
    const band = (rx, ry, a, col, w) => { const e = ell(sc, rx, ry, a, 32); f.line(e.concat([e[0]]), w + 2, INK, { op: 0.9 }); f.line(e.concat([e[0]]), w, col); };
    band(40, 40 * 0.22, -0.4, '#a8873e', 3.2);   // ecliptic, tilted
    band(40, 40 * 0.36, 0.12, '#9a7a3a', 3);    // equator
    band(9, 40, 0.3, '#b8974e', 2.6);           // meridian, nearly edge-on
    glow(sc, 12, '#ffe2a0', 0.6); f.part(ell(sc, 6, 6, 0, 10), { fill: '#e8d8a8', shade: 0.25, inkW: 1, cast: false, hatch: false });
    f.line([add(sc, [-10, -44]), add(sc, [10, 44])], 1.8, '#6e5626', { straight: true });   // the polar axis through it
    for (let k = 0; k < 6; k++) { const a = -0.4 + k * 1.05, q = add(sc, rot([40, 0], a)).map((v, j) => j ? sc[1] + (v - sc[1]) * 0.22 : v); f.flat(ell(q, 2.2, 2.2, 0, 6), ink6[k]); }
  }
  if (c === 'glass') {
    // a ridge of prism crystal grown out along the shoulder blade, through the robe, the cloth torn round its root
    f.bone('back');
    for (const [u, v, a, l, w] of [[-0.56, 0.08, -2.3, 74, 22], [-0.6, 0.22, -2.6, 62, 18], [-0.58, 0.36, -2.85, 48, 16], [-0.46, -0.02, -2.0, 54, 16], [-0.56, 0.48, -3.05, 34, 12]]) crystal(S.at(u, v), a + th, l, w);
  }

  // ================================================================ 2. far upper arm
  f.bone('upperarm_f');
  if (c === 'ward') f.part(limb(SF, EF, 34, 26), { fill: skinL, shade: 0.16, tex: T('mottle'), texOp: 0.25 });
  else f.part(limb(SF, EF, 36, 30), { fill: c === 'porter' ? '#4a4038' : c === 'scribe' ? '#3e3028' : c === 'hermit' ? '#6a5e4c' : woolD, tex: T('weave') });

  // ================================================================ 3. feet and legs
  f.bone('foot_f');
  { const i0 = f.out.length; B.boot(f, AF, 1, 44, c === 'hermit' ? '#6a5a46' : '#3d2d1f', { shaft: 0.3, toe: 1.15, strap: true });
    if (CA) { const g = f.out.splice(i0).join(''), tx = AF[0] + 44 * 1.1; f.raw(`<g transform="rotate(24 ${tx} 788)">${g}</g>`); } }
  f.bone('foot_n');
  B.boot(f, AN, 1, 44, c === 'hermit' ? '#5e4e3c' : '#35271b', { shaft: 0.3, toe: 1.15 });
  const longRobe = c === 'hermit' || c === 'glass' || c === 'stars';
  const hemLen = c === 'hermit' ? 0.62 : c === 'glass' ? 0.72 : 1;   // robe length below y 560 (1 = to the floor)
  if (!longRobe || hemLen < 1) {
    const hose = c === 'porter' ? '#4a4236' : c === 'ward' ? '#4a3e34' : c === 'scribe' ? '#3a3238' : c === 'hermit' ? '#5a4c3c' : '#4a4038';
    for (const [hb, kb, H0, K0, A0] of [['thigh_f', 'shin_f', HF, KF, AFr], ['thigh_n', 'shin_n', HN, KN, AN]]) {
      f.bone(hb); f.part(limb(H0, K0, 50, 34, { p: [[0.3, 0.15, 0.2]] }), { fill: hose, tex: T('weave'), texOp: 0.4 });
      const shin = [lp(K0, A0, -0.04, 15), lp(K0, A0, 0.18, 19), lp(K0, A0, 0.36, 20), lp(K0, A0, 0.62, 14), lp(K0, A0, 0.86, 9), lp(K0, A0, 1.0, 9), lp(K0, A0, 1.0, -9), lp(K0, A0, 0.8, -9), lp(K0, A0, 0.45, -13), lp(K0, A0, 0.15, -15), lp(K0, A0, -0.04, -15)];
      f.bone(kb); f.part(shin, { fill: hose, tex: T('weave'), texOp: 0.4 });
      if (c === 'porter') {   // buckled leather gaiters
        f.part([lp(K0, A0, 0.2, 21), lp(K0, A0, 0.36, 22), lp(K0, A0, 0.62, 16), lp(K0, A0, 0.86, 12), lp(K0, A0, 0.98, 13, 1), lp(K0, A0, 0.98, -12, 1), lp(K0, A0, 0.8, -11), lp(K0, A0, 0.45, -15), lp(K0, A0, 0.2, -17)], { fill: '#5a3e28', tex: T('mottle'), shade: 0.4, inkW: 1.1 });
        for (let k = 0; k < 4; k++) { const t = 0.34 + k * 0.17, a = lp(K0, A0, t, -14 + k), b = lp(K0, A0, t + 0.02, 18 - k * 2); f.line([a, b], 3.4, '#2a1c12'); f.line([a, b], 2, '#4a3020'); const bq = lp(K0, A0, t + 0.01, 2); f.part([add(bq, [-4, -3]), add(bq, [4, -3]), add(bq, [4, 3]), add(bq, [-4, 3])], { fill: '#5a5a54', shade: 0.3, inkW: 0.9, cast: false, sharp: true }); }
      } else if (c === 'ward' || c === 'hermit') {   // cloth strips wound down the shin in overlapping diagonal turns
        const wc = c === 'ward' ? '#8a7a62' : '#7a6c56';
        for (let k = 0; k < 7; k++) { const t = 0.16 + k * 0.12; f.part([lp(K0, A0, t, 20 - k * 1.4), lp(K0, A0, t + 0.07, 20 - k * 1.4), lp(K0, A0, t + 0.15, -16 + k), lp(K0, A0, t + 0.08, -16 + k)], { fill: k % 2 ? wc : mix(wc, '#000', 0.12), shade: 0.25, inkW: 0.9, cast: false, tex: T('weave'), texOp: 0.4 }); }
      } else {   // gartered hose
        f.line([lp(K0, A0, 0.12, 17), lp(K0, A0, 0.13, -15)], 3.4, INK); f.line([lp(K0, A0, 0.12, 17), lp(K0, A0, 0.13, -15)], 2.2, '#6e5c3e');
        f.line([lp(K0, A0, 0.3, 12), lp(K0, A0, 0.6, 10), lp(K0, A0, 0.85, 6)], 1.1, '#6a5c56', { op: 0.6 });
      }
      if (c === 'porter' || c === 'ward') {   // full breeches gathered at the knee
        f.bone(hb);
        const bc = c === 'porter' ? '#3e3a34' : '#5a4a3a';
        f.part([lp(H0, K0, -0.1, 30), lp(H0, K0, 0.5, 32), lp(H0, K0, 0.95, 26), lp(H0, K0, 1.12, 20), lp(H0, K0, 1.12, -18), lp(H0, K0, 0.95, -24), lp(H0, K0, 0.5, -28), lp(H0, K0, -0.1, -28)], { fill: bc, tex: T('weave'), texOp: 0.5, shade: 0.3, k: 0.8 });
        for (const [t, o] of [[0.6, 12], [0.75, -10], [0.9, 6]]) f.stroke([lp(H0, K0, t, o), lp(H0, K0, t + 0.12, o * 0.5), lp(H0, K0, t + 0.2, o * 0.2)], 1.6, mix(bc, '#000', 0.5));
        f.line([lp(H0, K0, 1.06, 22), lp(H0, K0, 1.08, -20)], 2.6, mix(bc, '#000', 0.4));
      }
    }
  }

  // ================================================================ 4. lower body garment
  const prof = [[-0.05, 0.36, 0.34], [0.08, 0.66, 0.5], [0.3, 0.7, 0.72], [0.6, 0.66, 0.72], [0.9, 0.78, 0.74]];
  if (longRobe) {
    const hy = y => y <= 560 ? y : 560 + (y - 560) * hemLen, hp = q => [q[0], hy(q[1]), q[2]];
    const rc = c === 'hermit' ? '#6a5e4c' : c === 'glass' ? '#6e6454' : wool;
    let hem = [[418, 690], [408, 748, 1], [380, 740], [350, 756, 1], [310, 742], [270, 760, 1], [230, 744], [186, 758, 1], [168, 690]];
    if (c !== 'stars') hem = [[418, 690], [412, 748, 1], [398, 728], [384, 762, 1], [366, 734], [340, 758, 1], [316, 730], [292, 764, 1], [270, 736], [244, 760, 1], [222, 732], [198, 762, 1], [176, 734], [168, 690]];   // torn, ragged
    if (c === 'hermit') {   // an older under-layer hanging lower and more ragged still
      f.bone('skirt');
      f.part([[410, 600], [404, 668, 1], [380, 652], [360, 676, 1], [330, 650], [300, 680, 1], [270, 652], [240, 678, 1], [210, 652], [184, 672, 1], [176, 600]], { fill: '#4e4436', tex: T('weave'), texOp: 0.5 });
    }
    const robe = [...S.shape(prof).slice(0, 5), [392, 560], ...hem.map(hp), [184, 560], ...S.shape(prof).slice(5)];
    f.bone('torso'); f.part(robe, { fill: rc, tex: T('weave'), texOp: 0.5 });
    f.bone('skirt');
    for (const [a, b2, c2] of [[[300, 520], [320, 640], [312, 740]], [[250, 540], [232, 650], [236, 740]], [[350, 560], [378, 660], [386, 740]], [[205, 600], [198, 700], [192, 750]]]) f.line([a, b2, c2].map(hp), 1.5, INK, { op: 0.65 });
    if (c === 'hermit') {   // patches sewn over the worn places, each a different cloth
      for (const [q, w, h, col] of [[[220, 520], 34, 30, '#7a6e58'], [[330, 590], 30, 24, '#5a4a3a'], [[262, 600], 26, 30, '#6e5a44'], [[372, 520], 24, 22, '#5e5648']]) {
        const pp = [add(q, [-w / 2, -h / 2]), add(q, [w / 2, -h / 2 + 2]), add(q, [w / 2 - 2, h / 2]), add(q, [-w / 2 + 1, h / 2 - 1])];
        f.part(pp, { fill: col, tex: T('weave'), texOp: 0.6, shade: 0.25, inkW: 1, cast: false, sharp: true });
        f.stitches(pp.concat([pp[0]]).map(z => lerp(z, q, 0.14)), '#b8a888', 0.9);
      }
    }
    if (c === 'stars') {   // the hem's sigil band (base robe)
      f.flat([[176, 704], [404, 692], [408, 742], [172, 754]], '#2a2018', { op: 0.55 });
      for (let i = 0; i < 6; i++) { const x = 194 + i * 37, y = 722 - (i % 2) * 6, ring = ell([x, y], 8, 8, 0, 9).concat([ell([x, y], 8, 8, 0, 9)[0]]); glow([x, y], 9, GLOW6[i], 0.28); f.line(ring, 2, i === 5 ? '#5e3a74' : ink6[i], { op: 0.95 }); f.line([[x - 6, y + 6], [x + 6, y - 6]], 1.6, i === 5 ? '#5e3a74' : ink6[i], { straight: true }); }
    }
    for (const x of [230, 300, 372]) scorch(f, hp([x, 740]), -Math.PI / 2 + (f.r() - 0.5) * 0.6, 16, '#2a1a10');
  }

  // ================================================================ 5. torso garment
  f.bone('torso');
  if (c === 'porter') {
    // a doublet under a sleeveless leather jerkin, its skirts to mid-thigh, laced up the front
    const jp = [[-0.02, 0.36, 0.34], [0.1, 0.68, 0.52], [0.3, 0.72, 0.74], [0.6, 0.66, 0.72], [0.92, 0.8, 0.78]];
    const jk = [...S.shape(jp).slice(0, 5), S.at(0.86, 1.06), [404, 560, 1], [372, 574], [340, 566, 1], [300, 578], [262, 568, 1], [224, 578], [196, 566, 1], S.at(-0.88, 1.06), ...S.shape(jp).slice(5)];
    f.part(jk, { fill: '#5a4030', tex: T('mottle'), texOp: 0.4, shade: 0.35 });
    f.line([S.at(0.1, -0.1), S.at(-0.3, 0.3), S.at(-0.5, 0.9)], 1.4, '#2a1c12', { op: 0.7 });   // the side seam
    f.line([S.at(-0.66, 0.1), S.at(-0.7, 0.5), S.at(-0.78, 0.92)], 1.2, '#8a6a48', { op: 0.5 });   // the lit back
    // the pack frame's harness: two broad straps over the shoulders and one round the waist, buckled
    strapL([VF([[-120, 50]])[0], S.at(-0.4, -0.08), S.at(0.1, -0.02), S.at(0.5, 0.14), S.at(0.55, 0.36), S.at(0.3, 0.55), S.at(-0.6, 0.58)], 8);
    strapL([VF([[70, 56]])[0], S.at(-0.8, 0.7), S.at(-0.2, 0.72), S.at(0.6, 0.7)], 7);
    for (const q of [S.at(0.53, 0.26), S.at(0.2, 0.71)]) { f.part([add(q, [-6, -7]), add(q, [6, -7]), add(q, [6, 7]), add(q, [-6, 7])], { fill: '#6a6a60', shade: 0.4, inkW: 1.1, cast: false, sharp: true }); f.line([add(q, [-3, 0]), add(q, [3, 0])], 1.4, INK, { straight: true }); }
    for (const [a, b] of [[S.at(0.9, 1.0), [396, 556]], [S.at(0.3, 1.0), [300, 570]], [S.at(-0.4, 1.0), [228, 570]]]) f.line([a, b], 1.4, '#2a1c12', { op: 0.8 });   // the skirt's cut panels
    for (let k = 0; k < 6; k++) { const a = S.at(0.62, 0.12 + k * 0.12), b = S.at(0.7, 0.18 + k * 0.12); f.line([a, b], 1.4, '#c8b090', { op: 0.8, straight: true }); }   // front lacing
    f.line([S.at(0.66, 0.08), S.at(0.7, 0.8)], 1.6, '#2a1c12', { op: 0.85 });
    f.part([S.at(0.36, -0.06), S.at(0.0, -0.12), S.at(-0.36, -0.08), S.at(-0.36, -0.01), S.at(0.0, -0.05), S.at(0.36, 0.0)], { fill: '#4a4038', tex: T('weave'), shade: 0.3, inkW: 1 });   // the doublet's standing collar
    // the scorched leather apron over it, from the belt to the knee, burned and splashed
    f.bone('skirt');
    const ap = [S.at(0.3, 0.8), S.at(0.82, 0.78), [404, 572], [398, 616, 1], [366, 626], [340, 620, 1], [S.at(0.3, 0.8)[0] + 10, 560]];
    f.part(ap, { fill: '#8a6a44', tex: T('mottle'), texOp: 0.5, shade: 0.3, k: 0.8 });
    for (const [x, y, a] of [[362, 612, -1.8], [388, 590, -2.2], [348, 600, -1.4]]) scorch(f, [x, y], a, 16, '#1e140c');
    f.flat(ell([372, 600], 10, 6, 0.4, 10).map((q, i) => i % 2 ? add(q, [f.r() * 3, f.r() * 3]) : q), '#2a1c12', { op: 0.55 });
    glow([372, 600], 8, gcol, 0.2);
    f.bone('torso');
  }
  if (c === 'ward') {
    // bare torso, written over with wards
    const tp = [[-0.02, 0.3, 0.3], [0.1, 0.6, 0.48], [0.3, 0.62, 0.66], [0.55, 0.54, 0.56], [0.92, 0.64, 0.62]];
    f.part(S.shape(tp), { fill: skinL, shade: 0.2, tex: T('mottle'), texOp: 0.3 });
    f.line([S.at(0.62, 0.32), S.at(0.4, 0.42), S.at(0.1, 0.4)], 1.4, mix(skinL, '#000', 0.4), { op: 0.7 });   // the pectoral's lower edge
    for (const v of [0.5, 0.6, 0.7]) f.line([S.at(0.48, v), S.at(0.3, v + 0.02)], 1, mix(skinL, '#000', 0.35), { op: 0.5 });   // ribs over a thin frame
    f.line([S.at(0.5, 0.56), S.at(0.54, 0.86)], 1, mix(skinL, '#000', 0.35), { op: 0.5 });
    const chain = [S.at(0.36, 0.0), S.at(0.3, 0.16), S.at(0.38, 0.3), S.at(0.24, 0.5), S.at(0.34, 0.66), S.at(0.2, 0.8)];
    f.line(chain, 1.3, '#4b2a5c', { op: 0.9 });
    chain.forEach((q, k) => { const i = (k + 1) % 6; glow(q, 9, GLOW6[i], 0.42); glyph(f, q, 6, ink6[i], i, 2); });
    for (const [q, i] of [[S.at(-0.1, 0.32), 2], [S.at(0.0, 0.62), 4], [S.at(-0.3, 0.5), 3]]) { glow(q, 8, GLOW6[i], 0.35); glyph(f, q, 5.2, ink6[i], i, 1.7); }
    // the open sleeveless jerkin over it: hide outside, fleece inside showing in locks at the armhole and front edge
    const jk = [S.at(0.1, -0.12), S.at(-0.36, -0.1), S.at(-0.66, 0.06), S.at(-0.68, 0.5), S.at(-0.66, 0.92), S.at(-0.2, 0.98), S.at(0.06, 0.96), S.at(-0.02, 0.6), S.at(0.06, 0.3), S.at(0.24, 0.02)];
    f.part(jk, { fill: '#5a4430', tex: T('mottle'), texOp: 0.45, shade: 0.35 });
    const fe = [S.at(0.24, 0.02), S.at(0.06, 0.3), S.at(-0.02, 0.6), S.at(0.06, 0.96)];
    for (let k = 0; k < 14; k++) { const t = k / 13, i = Math.min(2, Math.floor(t * 3)), q = lerp(fe[i], fe[i + 1], t * 3 - i), l = 6 + f.r() * 5; f.line([q, add(q, [l * 0.8, l * 0.3]), add(q, [l, l * 0.8])], 2.4, '#c8b896', { op: 0.9 }); f.line([q, add(q, [l * 0.6, l * 0.4])], 0.8, '#8a7a5a', { op: 0.7 }); }
    for (let k = 0; k < 4; k++) { const q = lerp(S.at(0.02, 0.18), S.at(-0.04, 0.8), k / 3); f.line([q, add(q, [6, 4]), add(q, [4, 12])], 1.2, '#2a1c12'); }   // hanging laces, left open
    // a bandolier from the far shoulder to the near hip: three ink-horns, a quill case, a pen-knife
    const bd = [S.at(0.42, -0.02), S.at(0.1, 0.3), S.at(-0.36, 0.66), S.at(-0.7, 0.86)];
    strapL(bd, 6, '#3a2618');
    [[0.28, ink6[3]], [0.46, ink6[0]], [0.64, ink6[4]]].forEach(([t, col], k) => {
      const i = Math.min(2, Math.floor(t * 3)), q = lerp(bd[i], bd[i + 1], t * 3 - i), J = frame(q, 0.25 + k * 0.1, 1);
      f.part(J([[-5, -2], [5, -2], [7, 18], [2, 30], [-2, 30], [-7, 18]]), { fill: '#d8c8a0', shade: 0.3, inkW: 1.1, cast: false, tex: T('mottle'), texOp: 0.3 });   // the horn
      f.part(J([[-6, -6], [6, -6], [5, 0], [-5, 0]]), { fill: '#3a2618', shade: 0.3, inkW: 1, cast: false, sharp: true });
      f.flat(J([[-3, 22], [3, 22], [1, 29], [-1, 29]]), col, { op: 0.8 });   // ink at the tip
      f.line(J([[-6, 8], [6, 8]]), 1.4, '#3a2618');
    });
    { const q = lerp(bd[2], bd[3], 0.5); f.part(frame(q, 0.9, 1)([[-4, -4], [4, -4], [4, 34], [-4, 34]]), { fill: '#4a3020', shade: 0.3, inkW: 1, cast: false });
      for (let k = 0; k < 3; k++) f.line(frame(q, 0.9, 1)([[-2 + k * 2, -4], [-4 + k * 3, -22]]), 1.2, k === 1 ? '#e8e0d0' : '#a89880'); }   // quills standing out of their case
  }
  if (c === 'scribe') {
    // a short scrivener's coat, to the thigh, elbow sleeves, buttoned; wards pasted all over it
    const jp = [[-0.02, 0.36, 0.34], [0.1, 0.68, 0.52], [0.3, 0.72, 0.74], [0.6, 0.68, 0.74], [0.92, 0.82, 0.8]];
    const ct = [...S.shape(jp).slice(0, 5), S.at(0.9, 1.06), [408, 596, 1], [360, 604], [310, 600, 1], [260, 606], [212, 598, 1], S.at(-0.9, 1.06), ...S.shape(jp).slice(5)];
    f.part(ct, { fill: '#3e3028', tex: T('weave'), texOp: 0.5, shade: 0.35 });
    f.line([S.at(0.72, 0.0), S.at(0.76, 0.5), S.at(0.84, 1.0), [404, 594]], 1.6, '#1e1612', { op: 0.85 });   // the front edge
    for (let k = 0; k < 7; k++) f.rivet(S.at(0.7, 0.06 + k * 0.12), 2, '#8a7a5a');
    f.part([S.at(0.36, -0.06), S.at(0.0, -0.12), S.at(-0.36, -0.08), S.at(-0.38, 0.06), S.at(0.0, 0.0), S.at(0.4, 0.06)], { fill: '#5a4a3e', tex: T('weave'), shade: 0.3, inkW: 1 });   // turned-down collar
    // the wards pasted on: slips at every angle, pinned; a few lifting at a corner
    for (const [u, v, a, i, lift] of [[-0.4, 0.2, -0.3, 0, 0], [0.2, 0.18, 0.2, 2, 0], [-0.1, 0.42, 0.1, 4, 4], [0.4, 0.5, -0.2, 1, 0], [-0.5, 0.62, 0.35, 5, 0], [0.1, 0.7, -0.15, 3, 5], [-0.3, 0.98, 0.2, 2, 0], [0.4, 1.0, -0.3, 0, 0], [0.1, 1.12, 0.1, 4, 6]]) {
      const q = S.at(u, v); slip(q, a + th, i, lift > 0, 1.15, lift); pin(add(q, rot([-4, -8], a)));
    }
    // the writing desk hung at the chest from a strap round the neck: a sloped box, ink-horn sockets, quills, a sheet
    const dk = frame(S.at(1.0, 0.66), -0.18, 1.3);
    strapL([dk([[-40, -16]])[0], S.at(-0.1, -0.08), S.at(0.3, -0.06), dk([[40, -22]])[0]], 3.4, '#3a2618');
    f.part(dk([[-44, -14], [44, -24], [48, 14], [-42, 18]]), { fill: '#6a4a30', tex: T('wood'), shade: 0.35, inkW: 1.3, sharp: true });
    f.part(dk([[-40, -16], [40, -25], [42, -16], [-38, -8]]), { fill: '#d8c8a0', shade: 0.2, inkW: 1, cast: false, sharp: true });   // the sheet pinned on the slope
    for (let k = 0; k < 3; k++) f.line(dk([[-30 + k * 6, -14 - k], [10 + k * 6, -19 - k]]), 0.8, '#3a3028', { op: 0.6, straight: true });
    glyph(f, dk([[24, -18]])[0], 3, ink6[2], 2, 1);
    for (const [x, col] of [[-28, ink6[3]], [-14, ink6[5]]]) { f.part(dk([[x - 5, -24], [x + 5, -25], [x + 4, -14], [x - 4, -13]]), { fill: '#2a2018', shade: 0.3, inkW: 1, cast: false, sharp: true }); f.flat(dk(ell([x, -22], 3, 1.4, 0, 6)), col); }   // ink-horn sockets
    for (const [x, a] of [[34, -0.5], [38, -0.3]]) f.line([dk([[x, -24]])[0], add(dk([[x, -24]])[0], rot([0, -30], a))], 1.4, '#e8e0d0');   // quills
    f.line(dk([[-42, 18], [48, 14]]), 1.4, '#2a1c12', { op: 0.8 });
  }
  if (c === 'hermit') {
    // a striped wool blanket wrapped round the shoulders and back, tied at the chest with cord
    const bl = [S.at(0.5, -0.02), S.at(0.1, -0.16), S.at(-0.5, -0.14), S.at(-0.95, 0.04), S.at(-1.05, 0.36), [...S.at(-1.0, 0.62), 1], S.at(-0.7, 0.56), [...S.at(-0.4, 0.66), 1], S.at(-0.1, 0.56), [...S.at(0.2, 0.6), 1], S.at(0.46, 0.4), S.at(0.58, 0.16)];
    const d = f.part(bl, { fill: '#7a6a50', tex: T('weave'), texOp: 0.6, shade: 0.35, k: 0.85 });
    for (const v of [0.12, 0.3, 0.46]) f.line([S.at(-1.04, v), S.at(-0.5, v - 0.04), S.at(0.0, v - 0.02), S.at(0.5, v + 0.02)], 3.4, '#4a3a28', { op: 0.55 });   // the stripes
    for (const l of [[S.at(-0.6, -0.06), S.at(-0.8, 0.3), S.at(-0.84, 0.56)], [S.at(-0.2, -0.08), S.at(-0.36, 0.3), S.at(-0.42, 0.6)]]) f.stroke(l, 2, '#2a2016');
    const kn = S.at(0.52, 0.2); f.part(ell(kn, 7, 6, 0.3, 8), { fill: '#8f7a52', shade: 0.4, inkW: 1, cast: false }); f.line([kn, add(kn, [-2, 20]), add(kn, [2, 30])], 1.6, '#8f7a52'); f.line([kn, add(kn, [6, 18])], 1.6, '#8f7a52');
  }
  if (c === 'glass' || c === 'stars') {
    // the base robe's upper body shows; for the star-gazer a floor-length mantle painted with star charts falls behind
    if (c === 'stars') {
      const mC = '#262634', mant = [S.at(0.42, -0.04), S.at(0.0, -0.14), S.at(-0.5, -0.12), S.at(-0.98, 0.08), [176, 430], [158, 560], [142, 700], [150, 764, 1], [210, 772], [262, 760], [302, 768, 1], [306, 700], [296, 600], [292, 500], [302, 420], S.at(0.4, 0.18)];
      f.part(mant, { fill: mC, tex: T('weave'), texOp: 0.45, shade: 0.35, k: 0.85 });
      for (const l of [[S.at(-0.5, 0.0), [196, 400], [176, 560], [168, 760]], [S.at(-0.2, 0.0), [236, 420], [222, 600], [214, 764]], [S.at(0.1, 0.02), [270, 430], [262, 600], [258, 762]]]) f.stroke(l, 2, '#12121a');
      // painted star charts: constellations as small four-point stars joined by fine lines, a few gilt; a zodiac band
      const cons = [[[190, 470], [212, 452], [236, 466], [250, 446], [276, 456]], [[176, 560], [196, 584], [224, 572], [240, 600]], [[200, 650], [226, 640], [250, 664], [276, 650], [290, 680]], [[170, 720], [190, 700], [214, 718]]];
      for (const cn of cons) { f.line(cn, 0.8, '#a89c7a', { op: 0.55, straight: true }); cn.forEach((q, k) => { const r = k % 2 ? 2.4 : 3.4; f.line([add(q, [-r, 0]), add(q, [r, 0])], 1.2, k % 3 ? '#e8dcb0' : '#d8b860', { straight: true }); f.line([add(q, [0, -r]), add(q, [0, r])], 1.2, k % 3 ? '#e8dcb0' : '#d8b860', { straight: true }); }); }
      for (let k = 0; k < 30; k++) { const q = [170 + f.r() * 120, 420 + f.r() * 330]; f.flat(ell(q, 0.9, 0.9, 0, 5), '#cfc6a4', { op: 0.6 }); }
      f.line([[150, 690], [200, 700], [250, 694], [300, 702]], 5, '#3a3426', { op: 0.6 }); f.line([[150, 690], [200, 700], [250, 694], [300, 702]], 1, '#b8a46a', { op: 0.7, dash: '6 3' });
      glow([236, 466], 12, '#e8dcb0', 0.15);
    }
    if (c === 'glass') {   // dark weeping streaks down the robe below the growths, where the glass works through
      for (const [x, l] of [[212, 70], [232, 50]]) f.line([[x, 400], [x + 2, 400 + l]], 2, '#4a4458', { op: 0.5 });
    }
  }

  // ================================================================ 6. belt and its kit
  f.bone('torso');
  const belt = [[-0.8, 0.775], [-0.4, 0.79], [0.0, 0.8], [0.4, 0.8], [0.76, 0.785], [0.76, 0.845], [0.4, 0.86], [0.0, 0.86], [-0.4, 0.85], [-0.81, 0.835]].map(([u, v]) => S.at(u, v));
  const beltC = c === 'porter' || c === 'scribe' ? '#3a2618' : c === 'ward' ? '#4a3a5a' : '#8a7552';
  f.part(belt.map((q, i) => (i === 0 || i === 4 || i === 5 || i === 9) ? [...q, 1] : q), { fill: beltC, shade: 0.4, tex: T('hatch'), texOp: 0.4, k: 0.6 });
  if (c === 'porter' || c === 'scribe') { const bq = S.at(0.5, 0.82); f.part([add(bq, [-6, -7]), add(bq, [6, -7]), add(bq, [6, 7]), add(bq, [-6, 7])], { fill: '#8a8a80', shade: 0.3, inkW: 1, cast: false, sharp: true }); f.part([add(bq, [-3, -4]), add(bq, [3, -4]), add(bq, [3, 4]), add(bq, [-3, 4])], { fill: beltC, shade: 0.3, inkW: 0.8, cast: false, sharp: true }); }
  else for (let i = 0; i < 14; i++) f.line([S.at(-0.76 + i * 0.11, 0.785), S.at(-0.71 + i * 0.11, 0.85)], 1, INK, { op: 0.55, straight: true });
  rubric(c === 'stars' ? S.at(-0.6, 0.84) : R([212, 468]));
  f.line([S.at(-0.28, 0.85), S.at(-0.26, 0.92)], 1.2, '#2b2119'); G.badge(f, S.at(-0.26, 0.92), 10, '#74777b', -0.06);
  astrolabe(c === 'porter' ? [300, 560] : c === 'scribe' ? [250, 616] : [296, c === 'hermit' ? 560 : 616], S.at(0.2, 0.84));
  if (c === 'porter') {   // tool pouches: a pliers-and-wire roll, a tinderbox
    for (const [u, w, h] of [[-0.5, 26, 34], [-0.82, 22, 28]]) { const q = add(S.at(u, 0.86), [0, h / 2]); f.part([add(q, [-w / 2, -h / 2]), add(q, [w / 2, -h / 2]), add(q, [w / 2 + 1, h / 2]), add(q, [-w / 2, h / 2 + 2])], { fill: '#4a3222', shade: 0.35, tex: T('mottle'), inkW: 1.1, k: 0.6 }); f.line([add(q, [-w / 2, -h / 2 + 8]), add(q, [w / 2, -h / 2 + 6])], 1.2, '#2a1c12'); }
  }
  if (c === 'hermit') {   // small flasks and jars hung on cords all round the waist, each lit faintly at its seal
    for (const [u, len, k] of [[-0.74, 30, 0], [-0.42, 22, 1], [-0.1, 34, 2], [0.22, 24, 3], [0.54, 28, 4]]) {
      const t0 = S.at(u, 0.85), t1 = add(t0, [0, len]); f.line([t0, t1], 1.2, '#8f7a52');
      const J = frame(add(t1, [0, 12]), 0, 0.75), glassJ = k % 2 === 0;
      f.part(J(glassJ ? [[-5, -14], [5, -14], [6, -6], [12, 0], [12, 14], [-12, 14], [-12, 0], [-6, -6]] : [[-8, -12], [8, -12], [11, -4], [12, 8], [9, 14], [-9, 14], [-12, 8], [-11, -4]]), { fill: glassJ ? '#7a9a8a' : '#9c7c38', shade: 0.3, inkW: 1, cast: false, hatch: !glassJ });
      if (glassJ) { glow(J([[0, 6]])[0], 8, GLOW6[k], 0.5); f.flat(J([[-9, 2], [9, 2], [9, 12], [-9, 12]]), GLOW6[k], { op: 0.45 }); } else glowLine(J([[-6, -13], [6, -13]]), 3, GLOW6[k], 0.6);
      f.part(J([[-5, -14], [5, -14], [4, -20], [-4, -20]]), { fill: '#3a2c20', shade: 0.3, inkW: 0.9, cast: false, sharp: true });
    }
  }
  if (c === 'scribe') {   // two ink-horns at the belt
    for (const [u, col] of [[0.2, ink6[0]], [0.36, ink6[3]]]) { const q = S.at(u, 0.88), J = frame(q, 0.1, 1); f.part(J([[-5, 0], [5, 0], [6, 16], [2, 26], [-2, 26], [-6, 16]]), { fill: '#d8c8a0', shade: 0.3, inkW: 1.1, cast: false }); f.part(J([[-6, -4], [6, -4], [5, 2], [-5, 2]]), { fill: '#3a2618', shade: 0.3, inkW: 1, cast: false, sharp: true }); f.flat(J([[-2, 20], [2, 20], [1, 25], [-1, 25]]), col); }
  }
  if (c === 'stars') {   // the black scrying glass hung at the breast: a squared slab of polished obsidian in a carved frame
    const m = S.at(0.48, 0.42), J = frame(m, 0.12, 1);
    f.line([S.at(0.44, -0.02), S.at(0.5, 0.2), add(m, [0, -16])], 1.4, '#3a3428');
    f.part(J([[-14, -18], [14, -18], [16, 18], [-12, 20]]), { fill: '#5a4630', tex: T('wood'), shade: 0.35, inkW: 1.2, sharp: true });
    f.part(J([[-10, -14], [10, -14], [12, 14], [-8, 16]]), { fill: '#0e0c12', shade: 0.15, inkW: 1, cast: false, sharp: true, hatch: false });
    f.line(J([[-6, -10], [6, -4]]), 1.2, '#8a92b0', { op: 0.7, straight: true }); f.line(J([[-4, 4], [0, 6]]), 0.9, '#5a6280', { op: 0.6, straight: true });
    f.flat(J(ell([4, -6], 1.4, 1.4, 0, 5)), '#e8dcb0'); glow(J([[4, -6]])[0], 5, '#e8dcb0', 0.5);   // a star caught in it
  }

  // ================================================================ 7. head and headwear
  f.bone('torso');
  if (c === 'glass' || c === 'stars') {   // the hood's fall over the shoulders
    f.part([S.at(-0.6, -0.04), S.at(0.0, -0.1), S.at(0.5, 0.0), S.at(0.6, 0.16), S.at(0.3, 0.26), S.at(0.0, 0.22), S.at(-0.4, 0.32), S.at(-0.8, 0.26), S.at(-0.85, 0.08)], { fill: c === 'stars' ? '#34303e' : '#5a5046', tex: T('weave'), k: 0.7 });
  }
  if (PR) hoodShell(c === 'glass');
  f.bone('head');
  const neckC = c === 'ward' || c === 'scribe' ? skinL : skin;
  f.part(limb(S.at(0.15, -0.05), add(HC, [-6, 28]), 26, 24), { fill: neckC, shade: 0.4 });
  if (c === 'ward') { const n0 = cF([[-0.12, 0.3]])[0], n1 = S.at(0.12, -0.02); f.line([n0, n1], 1.3, '#4b2a5c', { op: 0.9 }); glyph(f, lerp(n0, n1, 0.3), 4.6, ink6[4], 4, 1.6); glyph(f, lerp(n0, n1, 0.72), 4.6, ink6[2], 2, 1.6); }
  const hair = c === 'ward' ? [[-0.44, 0.14], [-0.45, -0.12], [-0.4, -0.3], [-0.32, -0.36], [-0.3, -0.24], [-0.24, -0.12], [-0.2, -0.02], [-0.24, 0.08], [-0.32, 0.18]]
    : c === 'scribe' ? [[-0.42, 0.12], [-0.42, -0.24], [-0.24, -0.5], [0.06, -0.56], [0.28, -0.46], [0.32, -0.34], [0.16, -0.36], [0.04, -0.3], [-0.06, -0.2], [-0.12, -0.1], [-0.2, -0.16], [-0.3, -0.06], [-0.32, 0.12]]
    : c === 'hermit' ? [[-0.44, 0.4], [-0.5, 0.0], [-0.4, -0.36], [-0.14, -0.57], [0.14, -0.57], [0.33, -0.42], [0.3, -0.3], [0.1, -0.34], [-0.06, -0.2], [-0.16, 0.0], [-0.22, 0.3], [-0.3, 0.5]]
    : [[-0.42, 0.0], [-0.38, -0.36], [-0.14, -0.57], [0.14, -0.57], [0.33, -0.42], [0.31, -0.3], [0.12, -0.36], [0.0, -0.3], [-0.06, -0.12], [-0.04, 0.12], [-0.02, 0.36], [-0.12, 0.42], [-0.3, 0.36], [-0.42, 0.2]];
  B.head(f, HC, H, hA, {
    skin: neckC, jaw: 0.92, chin: -0.01, nose: 1.12, hook: 0.3, mouth: CA ? 'grim' : 'set', squint: CA ? 0.0 : PR ? 0.2 : 0.05, browDown: CA ? -0.05 : -0.02, gaunt: true, age: true, glint: !PR,
    iris: PR ? '#b4b0a6' : '#2a1d10', eyeWhite: PR ? '#a89e8c' : undefined, hairCol: c === 'hermit' ? '#9a948a' : c === 'scribe' ? '#6a6052' : CA ? '#8d8272' : '#8a8170', beard: c === 'hermit' ? 'full' : 'stubble', beardCol: c === 'hermit' ? '#9a948a' : '#6a6258', browCol: '#5a544a', noEar: !(CA || c === 'hermit'),
    hair,
  });
  if (c === 'ward') {   // the shorn scalp, its stubble grain, the wards written up over it
    for (let i = 0; i < 60; i++) { const u = -0.4 + f.r() * 0.62, v = -0.5 + f.r() * 0.42; if (u * u * 1.6 + (v + 0.12) * (v + 0.12) > 0.17) continue; const q = cF([[u, v]])[0]; f.line([q, add(q, rot([2.2, 0], hA + 2.4 + u))], 0.8, '#2e2a24', { op: 0.7, straight: true }); }
    const ch = cF([[0.1, -0.3], [-0.02, -0.4], [-0.16, -0.46], [-0.3, -0.38]]); f.line(ch, 1.3, '#4b2a5c', { op: 0.9 });
    ch.forEach((q, k) => { const i = [5, 0, 3, 1][k]; glow(q, 7, GLOW6[i], 0.4); glyph(f, q, 5.2, ink6[i], i, 1.8); });
    for (let k = 0; k < 3; k++) f.line(cF([[0.08 + k * 0.05, 0.04], [0.1 + k * 0.05, 0.1]]), 1.3, ink6[3], { straight: true });
  }
  if (c === 'scribe') {   // a goose quill behind the ear, a smear of ink up the temple
    f.line(cF([[-0.32, 0.12], [-0.12, -0.1], [0.06, -0.34]]), 2.2, INK); f.line(cF([[-0.32, 0.12], [-0.12, -0.1], [0.06, -0.34]]), 1.4, '#e8e0d0');
    for (let k = 0; k < 5; k++) f.line(cF([[-0.08 + k * 0.03, -0.16 - k * 0.04], [-0.02 + k * 0.03, -0.12 - k * 0.04]]), 0.8, '#c8c0b0', { straight: true });
    f.line(cF([[0.14, -0.2], [0.2, -0.32]]), 2, ink6[3], { op: 0.6 });
  }
  if (c === 'porter') {   // the tall slumped felt hat, brim pinned up behind, chin cord
    const felt = '#4a4034';
    f.part(cF([[-0.34, -0.36], [-0.62, -0.44], [-0.74, -0.62], [-0.58, -0.6], [-0.34, -0.5]]), { fill: mix(felt, '#000', 0.25), tex: T('mottle'), texOp: 0.4, shade: 0.3, k: 0.8 });
    f.part(cF([[-0.3, -0.4], [0.2, -0.44], [0.62, -0.42], [0.86, -0.34], [0.6, -0.27], [0.1, -0.28], [-0.32, -0.32]]), { fill: mix(felt, '#000', 0.15), tex: T('mottle'), texOp: 0.4, shade: 0.35, k: 0.9 });
    f.part(cF([[-0.36, -0.4], [-0.42, -0.62], [-0.38, -0.88], [-0.2, -1.04], [0.06, -1.02], [0.2, -0.9], [0.18, -0.74], [0.28, -0.6], [0.3, -0.42]]), { fill: felt, tex: T('mottle'), texOp: 0.4, shade: 0.4, k: 0.9 });
    f.stroke(cF([[-0.14, -1.0], [-0.1, -0.84], [-0.16, -0.66]]), 1.6, '#2a2218');
    f.part(cF([[-0.38, -0.4], [0.31, -0.41], [0.29, -0.5], [-0.4, -0.5]]), { fill: '#3a2a1c', shade: 0.35, inkW: 1, cast: false });
    f.line(cF([[-0.56, -0.5], [-0.5, -0.56]]), 2, '#8a8a80', { straight: true });
    f.line(cF([[-0.2, -0.46], [-0.34, -0.9], [-0.4, -1.08]]), 1.6, '#2a3a5a');
    f.line(cF([[-0.3, -0.38], [-0.22, 0.0], [-0.06, 0.4], [0.12, 0.6]]), 1.3, '#3a2a1c', { op: 0.9 });
    // smoked-glass goggles pushed up on the band: two hex lenses (no rings) on a leather strap, for the vessel's flashes
    for (const x of [0.02, 0.2]) { const q = cF([[x, -0.5]])[0]; f.part([add(q, [-6, -3]), add(q, [-2, -6]), add(q, [4, -5]), add(q, [6, 1]), add(q, [2, 5]), add(q, [-4, 4])], { fill: '#2a2a30', shade: 0.2, inkW: 1.1, cast: false, sharp: true, hatch: false }); f.line([add(q, [-3, -3]), add(q, [2, -4])], 1, '#8a92b0', { op: 0.7, straight: true }); }
  }
  if (c === 'hermit') {   // a wide straw hat, its brim broken and ragged, tied under the chin with a strip of rag
    const st = '#a8945e';
    f.part(cF([[-1.2, -0.38], [-0.6, -0.5], [0.2, -0.52], [1.0, -0.44], [1.24, -0.36], [1.0, -0.28], [0.6, -0.26, 1], [0.48, -0.2], [0.3, -0.27], [-0.3, -0.3], [-0.8, -0.28, 1], [-0.9, -0.22], [-1.0, -0.3]]), { fill: st, tex: T('hatch'), texOp: 0.5, shade: 0.35, k: 0.9 });
    for (let k = 0; k < 16; k++) { const x = -1.1 + k * 0.15; f.line(cF([[x * 0.3, -0.48], [x, -0.33]]), 0.9, '#6a5a32', { op: 0.6, straight: true }); }   // the plaited straw radiating from the crown
    f.part(cF([[-0.36, -0.46], [-0.3, -0.7], [0.0, -0.8], [0.26, -0.7], [0.3, -0.48]]), { fill: mix(st, '#000', 0.08), tex: T('hatch'), texOp: 0.5, shade: 0.4, k: 0.9 });
    f.part(cF([[-0.35, -0.46], [0.3, -0.48], [0.31, -0.54], [-0.34, -0.53]]), { fill: '#5a4a3a', shade: 0.3, inkW: 0.9, cast: false });
    f.line(cF([[-0.3, -0.36], [-0.24, 0.0], [-0.06, 0.42], [0.12, 0.62]]), 2, '#7a6c56', { op: 0.9 });
  }
  // the attuned course in the eye (all but the Prismatic, whose visible eye is the clouded one)
  if (!PR) { glow(cF([[0.135, -0.058]])[0], 6, gcol, 0.6); f.flat(cF(ell([0.136, -0.057], 0.011, 0.008, 0, 6)), mix(gcol, '#fff', 0.45), { op: 0.9 }); }
  f.flat(cF(ell([0.12, 0.03], 0.07, 0.025, 0.1, 8)), '#3a1d24', { op: 0.35 });
  if (PR) {
    glow(cF([[0.134, -0.056]])[0], 6, '#e8f0ff', 0.45);
    f.flat(cF(ell([0.134, -0.056], 0.03, 0.017, 0, 10)), '#e2e8ea', { op: 0.95 });
    f.line(cF([[0.112, -0.062], [0.15, -0.05]]), 0.8, GLOW6[1], { op: 0.7, straight: true });
    f.line(cF([[0.1, -0.072], [0.134, -0.078], [0.168, -0.068]]), 1.3, INK, { op: 0.9 });
  }
  if (c === 'glass') {   // the glass grown through the cheek and up the neck round the clouded eye; a hex lens on a brass arm
    f.bone('head');
    for (const [x, y, a, l, w] of [[0.04, 0.14, -2.1, 22, 8], [-0.02, 0.2, -2.6, 18, 7], [0.1, 0.24, -1.6, 14, 6], [-0.14, 0.32, -2.9, 20, 8]]) crystal(cF([[x, y]])[0], a + hA, l, w, 0.8);
    f.flat(cF(ell([0.04, 0.2], 0.1, 0.06, 0.3, 10)), '#4a4458', { op: 0.35 });   // the skin bruised dark round their roots
    const arm = cF([[-0.3, -0.36], [-0.04, -0.3], [0.18, -0.16]]); f.line(arm, 3, INK); f.line(arm, 1.8, '#a8873e');
    const lq = cF([[0.2, -0.06]])[0], hex = [0, 1, 2, 3, 4, 5].map(k => add(lq, rot([10, 0], hA + k * Math.PI / 3 + 0.3)));
    f.line(hex.concat([hex[0]]), 2.6, '#7a5c26'); f.flat(hex, '#d8e4f0', { op: 0.22 }); f.line([hex[1], hex[3]], 0.8, '#ffffff', { op: 0.7, straight: true });
  }
  if (PR) hoodFront(c === 'glass');
  if (c === 'glass') {   // the big growth on the near shoulder, bursting out through the torn hood and robe
    f.bone('torso');
    f.flat([S.at(-0.5, -0.06), S.at(-0.1, -0.12), S.at(0.0, 0.1), S.at(-0.3, 0.2), S.at(-0.6, 0.12)], '#2a2420', { op: 0.6 });   // the torn hole
    for (const [u, v, a, l, w] of [[-0.3, 0.04, -2.0, 64, 20], [-0.16, 0.02, -1.5, 50, 17], [-0.42, 0.08, -2.5, 46, 16], [-0.06, 0.08, -1.1, 34, 12], [-0.24, 0.12, -2.9, 30, 11]]) crystal(S.at(u, v), a + th, l, w);
    for (let k = 0; k < 6; k++) { const q = S.at(-0.5 + k * 0.1, 0.0 + (k % 2) * 0.12); f.line([q, add(q, [f.r() * 6 - 3, 8 + f.r() * 6])], 1, '#3a3028', { op: 0.8 }); }   // torn threads
  }

  // ================================================================ 8. far forearm, book, far hand
  if (c === 'ward') {   // the girdle book at the belt
    f.bone('book');
    const BKF = frame(BK, -0.12, 1), kt = S.at(0.6, 0.82);
    const tail = [BKF([[-6, -30]])[0], lerp(BKF([[0, -34]])[0], kt, 0.5), kt];
    f.line(tail, 9, INK); f.line(tail, 6.6, '#4a2c1c');
    f.part(BKF([[-22, -28], [-8, -34], [10, -34], [24, -28], [22, 30], [-20, 32]]), { fill: '#4a2c1c', tex: T('mottle'), shade: 0.4, k: 0.7 });
    f.part(BKF([[-18, -24], [18, -26], [20, 26], [-16, 28]]), { fill: '#5a321e', sharp: true, tex: T('mottle'), shade: 0.4 });
    f.part(BKF([[20, -26], [26, -24], [28, 24], [20, 26]]), { fill: '#dccaa0', sharp: true, shade: 0.25, inkW: 1 });
    glowLine(BKF([[24, -20], [25, 20]]), 6, mix(gcol, '#fff4d0', 0.5), 0.55);
    for (const [x, y] of [[-14, -20], [14, -22], [16, 22], [-12, 24]]) { const q = BKF([[x, y]])[0]; f.part([add(q, [0, -4]), add(q, [3, 0]), add(q, [0, 4]), add(q, [-3, 0])], { fill: '#6a6a62', shade: 0.3, inkW: 0.8, cast: false, sharp: true }); }
  }
  f.bone('forearm_f');
  if (CA) {
    bareFore(EF, WF, 3, 0);
    if (c === 'scribe') sleeveRoll(EF, WF, '#b4a88e');
    else f.line([lp(EF, WF, 0.0, 14), lp(EF, WF, 0.04, -12)], 1, mix(skinL, '#000', 0.3), { op: 0.5 });
  } else {
    const sc = c === 'porter' ? '#4a4038' : c === 'hermit' ? '#6a5e4c' : woolD;
    f.part(limb(EF, WF, 32, 24, { folds: [[0.3, 'q', 0.25]] }), { fill: sc, tex: T('weave') });
    f.part(limb(lp(EF, WF, 0.7), add(WF, [2, -1]), 18, 16), { fill: mix(skin, '#2f4f8f', 0.25), shade: 0.45, tex: T('mottle'), cast: false });
    grimoire();
    // the grimoire chained to the belt
    const st = R([388, 410]), hk = S.at(0.55, 0.82);
    const n = 9; for (let k = 0; k < n; k++) { const p0 = add(lerp(st, hk, k / n), [0, 14 * 4 * (k / n) * (1 - k / n)]), p1 = add(lerp(st, hk, (k + 1) / n), [0, 14 * 4 * ((k + 1) / n) * (1 - (k + 1) / n)]); if (k % 2) { f.line([p0, p1], 2.6, '#2a2a28', { straight: true }); f.line([p0, p1], 1.2, '#7a7a72', { straight: true }); } else { const e = ell(lerp(p0, p1, 0.5), 4, 2.4, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), 10); f.line(e.concat([e[0]]), 1.6, '#2a2a28'); } }
  }
  f.bone('hand_f');
  if (CA) B.hand(f, WF, -0.85, 21, mix(skinL, '#2f4f8f', 0.15), { spread: 0.85, curl: 0.12, fingerCols: [mix(skinL, ink6[5], 0.4), mix(skinL, ink6[4], 0.4), mix(skinL, ink6[3], 0.4), mix(skinL, ink6[2], 0.4)], tipCols: [ink6[5], ink6[4], ink6[3], ink6[2]], thumbTip: ink6[1] });
  else B.hand(f, R([412, 414]), -0.22 + th, 20, skin, { spread: 0.15, curl: -0.55, tipCols: [ink6[3], ink6[4], ink6[5], ink6[5]] });

  // ================================================================ 9. near arm, the sign
  f.bone('upperarm_n');
  if (c === 'ward') {   // bare upper arm: deltoid cap, biceps swell, wards
    f.part([lp(SN, EN, -0.12, 20), lp(SN, EN, 0.2, 22), lp(SN, EN, 0.55, 18), lp(SN, EN, 1.02, 14), lp(SN, EN, 1.02, -14), lp(SN, EN, 0.6, -19), lp(SN, EN, 0.25, -21), lp(SN, EN, -0.12, -18)], { fill: skinL, shade: 0.16, tex: T('mottle'), texOp: 0.25 });
    for (let k = 0; k < 2; k++) { const q = lp(SN, EN, 0.35 + k * 0.3, k ? 4 : -3), i = 3 + k; glow(q, 8, GLOW6[i], 0.42); glyph(f, q, 5.6, ink6[i], i, 1.8); }
  } else {
    const uc = c === 'porter' ? '#4a4038' : c === 'scribe' ? '#d8cfb8' : c === 'hermit' ? '#6a5e4c' : wool;
    f.part(limb(SN, EN, 40, 36, { p: [[0.5, 0.18, 0.2]], q: [[0.3, 0.1, 0.2]], folds: [[0.85, 'q', 0.3], [0.45, 'p', 0.2]] }), { fill: uc, tex: T('weave'), shade: c === 'scribe' ? 0.25 : undefined });
    if (c === 'scribe') {   // the coat's elbow sleeve over the shirt
      f.part([lp(SN, EN, -0.1, 23), lp(SN, EN, 0.5, 23), lp(SN, EN, 0.62, 21), lp(SN, EN, 0.62, -21), lp(SN, EN, 0.5, -22), lp(SN, EN, -0.12, -20)], { fill: '#3e3028', tex: T('weave'), shade: 0.3 });
      f.line([lp(SN, EN, 0.6, 21), lp(SN, EN, 0.62, -21)], 2, '#1e1612');
      slip(lp(SN, EN, 0.28, 0), 0.4, 5, false, 1); pin(lp(SN, EN, 0.24, -4));
    }
    f.stroke([lp(SN, EN, 0.6, -14), lp(SN, EN, 0.72, -2), lp(SN, EN, 0.86, 8)], 2);
  }
  if (c === 'hermit') {   // the blanket over the near shoulder
    f.bone('torso');
    f.part([S.at(-0.6, -0.12), S.at(-0.2, -0.16), lp(SN, EN, 0.1, 26), lp(SN, EN, 0.36, 24), lp(SN, EN, 0.42, 0), lp(SN, EN, 0.36, -24), S.at(-0.7, 0.2)], { fill: '#7a6a50', tex: T('weave'), texOp: 0.6, shade: 0.3, k: 0.8 });
    f.line([lp(SN, EN, 0.2, 25), lp(SN, EN, 0.3, 0), lp(SN, EN, 0.24, -25)], 3.4, '#4a3a28', { op: 0.55 });
  }
  if (c === 'stars' || c === 'glass') {   // the hood's fall lies over the near shoulder
    f.bone('torso');
    f.part([S.at(-0.6, -0.08), S.at(-0.1, -0.14), lp(SN, EN, 0.08, 24), lp(SN, EN, 0.22, 20), lp(SN, EN, 0.24, -6), lp(SN, EN, 0.16, -24), S.at(-0.7, 0.16)], { fill: c === 'stars' ? '#34303e' : '#5a5046', tex: T('weave'), shade: 0.3, k: 0.8 });
  }
  f.bone('forearm_n');
  if (CA) {
    bareFore(EN, WN, 4, 1);
    if (c === 'scribe') sleeveRoll(EN, WN, '#d8cfb8');
  } else {
    const sc = c === 'porter' ? '#4a4038' : c === 'hermit' ? '#6a5e4c' : wool;
    if (c === 'porter') {
      // a fitted doublet sleeve to the wrist, the brass-banded bracer over it; the hose plugs into its fitting
      f.part(limb(EN, WN, 32, 24, { folds: [[0.3, 'q', 0.25]] }), { fill: sc, tex: T('weave') });
      f.part(limb(lp(EN, WN, 0.86), WN, 20, 18), { fill: mix(skin, '#2f4f8f', 0.35), shade: 0.45, tex: T('mottle'), cast: false });
      f.part([lp(EN, WN, 0.3, 17), lp(EN, WN, 0.86, 14), lp(EN, WN, 0.86, -13), lp(EN, WN, 0.3, -15)], { fill: '#4a3222', tex: T('mottle'), shade: 0.3, inkW: 1.2 });
      for (const t of [0.36, 0.58, 0.8]) { f.line([lp(EN, WN, t, 17), lp(EN, WN, t, -16)], 4.6, INK); f.line([lp(EN, WN, t, 16), lp(EN, WN, t, -15)], 3, '#b8974e'); }
      const fq = lp(EN, WN, 0.47, -14); f.part([add(fq, [-6, -6]), add(fq, [6, -6]), add(fq, [6, 6]), add(fq, [-6, 6])], { fill: '#8a6a3a', shade: 0.3, inkW: 1.1, cast: false, sharp: true }); f.rivet(fq, 2, '#d8bc70');
      // sparks jumping from the bracer to the stained fingers
      for (const [o, s2] of [[-4, 1], [6, -1]]) { const a = lp(EN, WN, 0.84, o), b = add(WN, [o * 0.5, -6]), l = [a, add(lerp(a, b, 0.35), [s2 * 5, -3]), add(lerp(a, b, 0.65), [-s2 * 4, 2]), b]; glowLine(l, 3.4, '#bfe4f4', 0.55); f.line(l, 0.9, '#f0fbff', { op: 0.9, straight: true }); }
      // the wire-bound leather hose: from the valve on the vessel, over the shoulder, down the arm to the fitting
      f.bone('upperarm_n');
      const hz = [VF([[-178, 0]])[0], add(S.at(-0.5, -0.24), [0, -10]), add(SN, [0, -22]), lp(SN, EN, 0.5, -24), lp(EN, WN, 0.2, -22), fq];
      f.line(hz, 9, INK); f.line(hz, 6.4, '#5a3e28'); f.line(hz, 1.2, '#8a6a48', { op: 0.6 });
      for (let k = 1; k < 14; k++) { const t = k / 14, i = Math.min(hz.length - 2, Math.floor(t * (hz.length - 1))), q = lerp(hz[i], hz[i + 1], t * (hz.length - 1) - i), d = E.norm(sub(hz[i + 1], hz[i])), nn = [-d[1], d[0]]; f.line([add(q, mul(nn, -4)), add(q, mul(nn, 4))], 1.3, '#b87a48', { straight: true }); }   // its copper wire binding
      f.bone('forearm_n');
    } else {
      const sleeve = [lp(EN, WN, -0.08, 18), lp(EN, WN, 0.4, 19), lp(EN, WN, 0.78, 21), [WN[0] - 10, WN[1] - 20, 1], [WN[0] - 4, WN[1] + 4], [WN[0] - 14, WN[1] + 36], [WN[0] - 26, WN[1] + 66, 1], [WN[0] - 52, WN[1] + 72], [EN[0] + 26, EN[1] + 44], [EN[0] - 2, EN[1] + 20], lp(EN, WN, -0.12, -14)];
      f.part(sleeve, { fill: sc, tex: T('weave'), k: 0.8 });
      f.flat([[WN[0] - 10, WN[1] - 16], [WN[0] - 5, WN[1] + 4], [WN[0] - 14, WN[1] + 32], [WN[0] - 20, WN[1] + 10]], '#1a1410', { op: 0.85 });
      f.stroke([[EN[0] + 20, EN[1] + 12], [EN[0] + 46, EN[1] + 40], [WN[0] - 40, WN[1] + 62]], 2.2);
      if (c === 'hermit') f.line([[WN[0] - 52, WN[1] + 72], [WN[0] - 40, WN[1] + 80], [WN[0] - 30, WN[1] + 70], [WN[0] - 26, WN[1] + 66]], 1.4, '#3a3028');   // its ragged edge
      f.part(limb(lp(EN, WN, 0.82), WN, 20, 18), { fill: mix(skin, '#2f4f8f', 0.35), shade: 0.45, tex: T('mottle'), cast: false });
      veins(EN, WN, 1, 0.84);
    }
  }
  f.bone('sign');
  if (el === 'fire') fireSign(f, SG, ink6); else sign(f, SG, el, ink6);
  f.bone('hand_n');
  B.hand(f, WN, CA ? -0.95 : -0.78 + th, 24, CA ? skinL : skin, { spread: CA ? 0.75 : 0.45, curl: CA ? 0.3 : 0.5, fingerCols: [mix(skin, ink6[0], 0.5), mix(skin, ink6[1], 0.5), mix(skin, ink6[2], 0.5), mix(skin, ink6[3], 0.5)], tipCols: [ink6[0], ink6[1], ink6[2], ink6[3]], thumbTip: ink6[4] });
  if (CA) {   // course-slips torn loose and turning off the warding hand
    f.bone('hand_f');
    const n = c === 'scribe' ? 5 : 3;
    for (let k = 0; k < n; k++) { const [dx, dy, a, i] = [[30, -36, 0.5, 3], [44, 4, -0.4, 4], [24, 34, 0.9, 1], [62, -20, 0.2, 0], [58, 30, -0.7, 2]][k]; slip(add(WF, [dx, dy]), a, i, true, 1, (f.r() - 0.5) * 4); }
  }
  return f;
}

const CONCEPTS = [['porter', 7120], ['hermit', 7121], ['ward', 7122], ['scribe', 7123], ['glass', 7124], ['stars', 7125]];
module.exports = {
  heroes: CONCEPTS.map(([c, seed]) => ({ key: `el_${c}`, name: c, tier: 'human', w: 600, h: 820, flip: false, build: () => concept(c, seed) })),
  concept,
};
