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
  const EN = CA ? [334, 366] : R([317, 395]), WN = CA ? [392, 286] : c === 'stars' ? [374, 350] : R([368, 318]);   // star-gazer: the hand lowered from the face to the chest, reaching toward the sphere
  const EF = CA ? [346, 410] : R([350, 425]), WF = CA ? [418, 364] : R([396, 416]);
  const AF = [356, 752], AN = [214, 754], KF = [326, 628], KN = [228, 630], HF = S.at(0.3, 1.0), HN = S.at(-0.2, 1.0);
  const WB = S.at(0, 0.82);
  // the star-gazer casts through his staff: an ash staff held upright in the far hand, an armillary sphere at its head
  // whose heart glows in the attuned course (the 'sign' bone sits there, a child of the far hand)
  const SD = [Math.cos(-1.38), Math.sin(-1.38)], SF0 = add(WF, mul(SD, -377)), STOP = add(WF, mul(SD, 271)), SPH = add(STOP, mul(SD, 42));
  const SG = c === 'stars' ? SPH : CA ? add(WN, [26, -48]) : R([394, 270]);
  const BK = c === 'ward' ? [356, 522] : c === 'scribe' ? S.at(0.7, 0.66) : R([412, 410]);
  const rotP = (q, cc, a) => add(cc, rot(sub(q, cc), a));
  const AFr = c === 'scribe' ? rotP(AF, [AF[0] + 44 * 1.1, 788], 24 * Math.PI / 180) : AF;   // (Cole: the living ward stands flat-footed)
  f.joint('pelvis', P).joint('torso', S.at(0, 0.85), 'pelvis').joint('head', S.at(0.15, -0.05), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('book', c === 'stars' ? WF : BK, CA ? 'torso' : 'hand_f');   // (the star-gazer carries no book; the bone stays, empty, so the shared motions still resolve)
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('sign', SG, c === 'stars' ? 'hand_f' : 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('skirt', WB, 'pelvis');
  if (AC || PR) f.joint('back', S.at(-0.7, 0.3), 'torso');

  const HC = AC ? add(R([338, 232]), [-4, 6]) : R([338, 232]), hA = CA ? 0.04 : c === 'stars' ? 0.14 : 0.4 + th + (AC ? -0.06 : 0);
  const cF = frame(HC, hA, H);

  // ---------------------------------------------------------------- the living ward's vocabulary of wards
  // (Cole: the Catalyst is the most infused; get creative with the runes, and build them on the real 3D body)
  // a course mark written in strokes alone (no ring, so nothing reads as an eye)
  const mark = (q, r, col, k, w = 1.6, o = {}) => {
    const X = (dx, dy) => add(q, [dx * r, dy * r]);
    const m = [[[X(-0.6, 0.5), X(0, -0.7), X(0.6, 0.5)], [X(-0.3, 0.1), X(0.3, 0.1)]], [[X(0, -0.8), X(0, 0.8)], [X(-0.7, 0), X(0.7, 0)], [X(-0.45, -0.45), X(0.45, 0.45)]], [[X(-0.3, -0.8), X(0.25, -0.1), X(-0.25, 0.1), X(0.3, 0.8)]], [[X(-0.7, -0.15), X(-0.25, 0.25), X(0.2, -0.25), X(0.7, 0.15)], [X(-0.5, 0.45), X(0, 0.6), X(0.5, 0.45)]], [[X(-0.5, -0.6), X(0.5, 0.6)], [X(-0.1, 0.5), X(0.5, -0.1)], [X(-0.6, -0.1), X(-0.2, -0.5)]], [[X(-0.6, 0), X(0.6, 0)], [X(0, -0.6), X(0, -0.2)], [X(0, 0.2), X(0, 0.6)]]][k];
    for (const l of m) f.line(l, w, col, Object.assign({ straight: true }, o));
  };
  // a band of dense script wound round a limb at t: its two edges bow round the limb (it wraps a cylinder seen from the
  // side), the strokes crowd toward the turning edges
  const scriptBand = (a, b, t, w, ht, i, lit) => {
    const L = (dt, o) => lp(a, b, t + dt + 0.035 * (1 - (o / w) ** 2), o), n = 9;
    const e0 = [], e1 = []; for (let k = 0; k <= n; k++) { const o = -w + 2 * w * k / n; e0.push(L(0, o)); e1.push(L(ht, o)); }
    if (lit) glowLine(e0.map((q, k) => lerp(q, e1[k], 0.5)), 8, GLOW6[i], 0.55);
    f.line(e0, 1.5, ink6[i], { op: 0.95 }); f.line(e1, 1.5, ink6[i], { op: 0.95 });
    for (let k = 1; k < 11; k++) { const u = -1 + 2 * k / 11, o = Math.sin(u * Math.PI / 2) * w * 0.94, sl = (k % 3) * 0.004; f.line([L(ht * 0.2 + sl, o), L(ht * 0.8 - sl, o + (k % 2 ? 1.2 : -1))], 0.9, mix(ink6[i], '#000', 0.25), { op: 0.9, straight: true }); }
  };
  // an old ward scarred in: a pale raised line with a darker edge, no light left in it
  const scar = (pts) => { f.line(pts.map(q => add(q, [0.6, 0.8])), 2.2, '#8a6a58', { op: 0.5 }); f.line(pts, 1.4, '#f0dccb', { op: 0.85 }); };
  // an old ward healed into a raised scar: a small ring with three short rays, a shade paler than the skin, a faint dark edge
  const scarGlyph = (q, r, a = 0) => { const e = ell(q, r, r * 0.8, a, 12); f.line(e.concat([e[0]]).map(z => add(z, [0.5, 0.7])), 1.8, mix(skinL, '#3a2018', 0.35), { op: 0.4 }); f.line(e.concat([e[0]]), 1.1, mix(skinL, '#fff', 0.35), { op: 0.7 });
    for (let k = 0; k < 3; k++) { const d = rot([1, 0], a + k * 2.1); f.line([add(q, mul(d, r * 1.2)), add(q, mul(d, r * 1.9))], 1, mix(skinL, '#fff', 0.35), { op: 0.7, straight: true }); } };
  // the great seal over the breastbone: six rays from a lozenge heart, a course mark at each ray's end, a short bar
  // across each ray (no hexagram, no ring); laid on the chest so its far half compresses as the chest turns away
  const seal = (q, sz, sq) => {
    const P2 = (pts) => pts.map(([x, y]) => add(q, [x * sz * sq, y * sz])), order = [0, 2, 3, 1, 4, 5];
    glow(q, sz * 0.5, gcol, 0.45);
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 3, d = [Math.cos(a), Math.sin(a)], nn = [-d[1], d[0]];
      const [r0, r1, tip] = P2([mul(d, 0.28), mul(d, 0.92), mul(d, 1.24)]), [b0, b1] = P2([add(mul(d, 0.62), mul(nn, 0.16)), add(mul(d, 0.62), mul(nn, -0.16))]);
      glowLine([r0, r1], 6, gcol, 0.55); f.line([r0, r1], 2.8, mix(gcol, '#3a1a10', 0.55), { straight: true }); f.line([r0, r1], 1, mix(gcol, '#fff', 0.6), { straight: true }); f.line([b0, b1], 2.2, '#2a1a34', { straight: true });
      mark(tip, 3.2, ink6[order[k]], order[k], 1.3);
    }
    const hz = P2([[0, -0.24], [0.2, 0], [0, 0.24], [-0.2, 0]]); f.part(hz.map(z => [...z, 1]), { fill: mix(gcol, '#fff', 0.55), shade: 0.1, inkW: 1, cast: false, hatch: false }); glow(q, 6, mix(gcol, '#fff', 0.5), 0.8);
  };

  // ---------------------------------------------------------------- shared small makers
  const split = (pts) => f.part(pts, { fill: '#4a4038', tex: T('mottle'), texOp: 0.45, shade: 0.3 });
  const hose = (hz, w = 6.4) => {
    f.line(hz, w + 2.6, INK); f.line(hz, w, '#4a3424'); f.line(hz, 1.2, '#8a6a48', { op: 0.6 });
    const L = hz.length - 1;
    for (let k = 1; k < 18; k++) { const t = k / 18, i = Math.min(L - 1, Math.floor(t * L)), q = lerp(hz[i], hz[i + 1], t * L - i), d = E.norm(sub(hz[i + 1], hz[i])), nn = [-d[1], d[0]]; f.line([add(q, mul(nn, -w * 0.62)), add(q, mul(nn, w * 0.62))], 1.3, '#c07a40', { straight: true }); }
  };
  // copper wire wound tight round a forearm over a leather cuff, brass end-caps: the coil the charge runs through
  const coil = (a, b, t0, t1, wA) => {
    f.part([lp(a, b, t0, wA), lp(a, b, t1, wA - 3), lp(a, b, t1, -wA + 2), lp(a, b, t0, -wA)], { fill: '#3a2a1c', shade: 0.25, inkW: 1.1, tex: T('mottle'), texOp: 0.3 });
    const n = 14; for (let k = 0; k <= n; k++) { const t = t0 + 0.02 + (t1 - t0 - 0.04) * k / n, w2 = wA - 1 - 3 * (t - t0) / (t1 - t0); f.line([lp(a, b, t, w2), lp(a, b, t + 0.025, 0), lp(a, b, t + 0.012, -w2 + 1)], 1.8, '#3a1e0e'); f.line([lp(a, b, t, w2 - 1), lp(a, b, t + 0.025, 1)], 1.1, '#d08a4a'); }
    for (const t of [t0, t1]) { f.line([lp(a, b, t, wA + 1), lp(a, b, t, -wA - 1)], 4.4, INK); f.line([lp(a, b, t, wA), lp(a, b, t, -wA)], 3, '#b8974e'); }
    glowLine([lp(a, b, t0 + 0.1, 0), lp(a, b, t1 - 0.1, 0)], 8, gcol, 0.18);
  };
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
  const bareFore = (a, b, wards, k0, hot) => {
    if (c === 'ward') {
      f.part([lp(a, b, -0.02, 12), lp(a, b, 0.12, 18), lp(a, b, 0.28, 17), lp(a, b, 0.5, 12.5), lp(a, b, 0.75, 8.5), lp(a, b, 0.92, 6.5), lp(a, b, 1.0, 7), lp(a, b, 1.0, -7), lp(a, b, 0.9, -6.5), lp(a, b, 0.6, -9.5), lp(a, b, 0.3, -13), lp(a, b, 0.08, -14), lp(a, b, -0.04, -17, 1), lp(a, b, -0.1, -10)], { fill: skinL, shade: 0.16, tex: T('mottle'), texOp: 0.25 });   // thickest below the elbow, a bony point at the elbow, tapering hard to a thin wrist
      f.line([lp(a, b, 0.08, 16), lp(a, b, 0.3, 14), lp(a, b, 0.55, 9)], 1, mix(skinL, '#000', 0.35), { op: 0.5 });   // the muscle's edge
      f.line([lp(a, b, 0.86, -6), lp(a, b, 0.94, -2)], 1, mix(skinL, '#000', 0.4), { op: 0.6 });   // the wrist bone
      for (const o of [-3, 2]) f.line([lp(a, b, 0.6, o), lp(a, b, 0.92, o * 0.6)], 0.9, mix(skinL, '#000', 0.3), { op: 0.45 });   // tendons running to the wrist
      f.flat(ell(lp(a, b, -0.02, -3), 5, 4, 0, 8), mix(skinL, '#000', 0.2), { op: 0.35 });   // the elbow's knob
    } else f.part([lp(a, b, 0.0, 15), lp(a, b, 0.3, 17), lp(a, b, 0.7, 12), lp(a, b, 1.0, 9), lp(a, b, 1.0, -9), lp(a, b, 0.6, -11), lp(a, b, 0.25, -14), lp(a, b, 0.0, -14)], { fill: skinL, shade: 0.16, tex: T('mottle'), texOp: 0.25 });
    if (c === 'ward') {
      scriptBand(a, b, 0.14, 16, 0.1, (k0 + 3) % 6, false);   // a cuff of script below the elbow
      scriptBand(a, b, 0.62, 10, 0.08, k0 === 0 ? 3 : 4, true);   // and one above the wrist, lit (never the near-white frost ink)
      for (let k = 0; k < 2; k++) { const q = lp(a, b, 0.36 + k * 0.14, k % 2 ? 4 : -3), i = (k0 + k * 2) % 6; glow(q, 9, GLOW6[i], 0.55); glyph(f, q, 5.2, mix(ink6[i], '#000', 0.15), i, 1.8); }
      scarGlyph(lp(a, b, 0.42, 8), 3, 0.6);
      if (hot) {   // the ward the course is passing through right now: burning white at its heart
        const q = lp(a, b, 0.72, 0); glow(q, 13, gcol, 0.55); glow(q, 9, '#ffffff', 1); f.flat(ell(q, 6, 5, 0, 10), '#ffffff', { op: 0.95 }); glyph(f, q, 5.6, mix(gcol, '#fff', 0.25), Math.max(0, COURSES.indexOf(el)), 1.6);
      }
    } else if (wards) for (let k = 0; k < wards; k++) { const q = lp(a, b, 0.22 + k * 0.16, k % 2 ? 3 : -2), i = (k0 + k) % 6; glow(q, 8, GLOW6[i], 0.45); glyph(f, q, 5.4, ink6[i], i, 1.8); }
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
    // hammered brass: a warm metal with a hard specular highlight on the upper-left shoulder, a dark band where it turns
    // away, a thin reflected light along the far edge, no cloth crosshatch (hatch off), hammer dimples, a soldered seam
    // (+y in VF is screen-left, toward the light; -y faces his back and is in shade)
    const brass = '#b48c3a', brassD = '#6e5626', RV = 58;
    // a domed cylinder, not a bottle: a riveted dome cap, straight sides, a rounded foot
    const prof = [[-150, 12], [-146, 24], [-138, 36], [-126, 46], [-110, 53], [-92, 57], [-40, 58], [20, 58], [70, 57], [86, 52], [96, 44]];
    f.part(VF([...prof.map(([x, y]) => [x, -y]), ...prof.slice().reverse().map(([x, y]) => [x, y])]), { fill: brass, shade: 0.42, tex: T('mottle'), texOp: 0.1, shadow: '#4a3412', k: 0.9, hatch: false });
    f.flat(VF([[-140, -30], [-120, -42], [-92, -50], [-40, -52], [20, -52], [70, -50], [90, -40], [96, -44], [86, -52], [70, -57], [20, -58], [-40, -58], [-92, -57], [-110, -53], [-126, -46], [-138, -36]]), '#3c3216', { op: 0.6 });   // the shaded side, an olive-brown
    f.flat(VF([[-130, -10], [-92, -24], [-40, -28], [20, -28], [80, -24], [80, -48], [20, -52], [-40, -52], [-92, -50], [-126, -40]]), '#3c3216', { op: 0.3 });
    f.line(VF([[-96, -54], [-40, -56], [20, -56], [70, -54]]), 1.4, '#c8a45a', { op: 0.5 });   // reflected light on the shaded edge
    f.flat(VF([[-126, 30], [-100, 44], [-40, 48], [30, 48], [30, 40], [-40, 40], [-100, 36], [-122, 24]]), '#fff2c8', { op: 0.3 });   // the broad sheen on the lit side
    f.line(VF([[-130, 36], [-100, 48], [-40, 51], [40, 51], [76, 48]]), 2.6, '#fff6dc', { op: 0.95 });   // one hard narrow highlight
    f.line(VF([[-104, -2], [-40, -2], [20, -2], [76, -2]]), 2, '#6a4c1c', { op: 0.9 }); f.line(VF([[-104, 0], [-40, 0], [20, 0], [76, 0]]), 0.9, '#e8c87a', { op: 0.7 });   // the soldered seam
    for (let k = 0; k < 9; k++) f.rivet(VF([[-96 + k * 20, -1]])[0], 1.8, '#e8cc80');
    for (let k = 0; k < 16; k++) { const x = -110 + f.r() * 190, y = 8 + f.r() * 44, r = 3 + f.r() * 6, q = VF([[x, y]])[0], e = ell(q, r, r * 0.7, f.r() * 3, 7); f.flat(e, '#6a4c18', { op: 0.12 + (y / 52) * 0.14 }); f.line(e.slice(0, 3), 0.9, '#fff0c4', { op: 0.25 + (y / 52) * 0.3 }); }   // irregular hammer dents, strongest on the lit side
    for (let k = 0; k < 30; k++) { const x = -110 + f.r() * 190, y = -20 + f.r() * 70, q = VF([[x, y]])[0]; f.line([q, add(q, [3, 1.2])], 1.2, '#7a5a20', { op: 0.45, straight: true }); f.line([add(q, [0.5, -1.2]), add(q, [3, -0.2])], 0.9, '#fff0c0', { op: 0.45, straight: true }); }   // hammer dimples
    // the dome cap: a riveted band where it joins the body
    { const cap = []; for (let k = 0; k <= 12; k++) { const y = -46 + k * 92 / 12; cap.push([-126 + 5 * (1 - (y / 46) ** 2), y]); } f.line(VF(cap), 4, INK); f.line(VF(cap), 2.4, '#8a6a2a'); cap.forEach((q, k) => { if (k % 2 === 0) f.rivet(VF([q])[0], 1.5, '#e8cc80'); }); }
    // iron hoops wrapped round the cylinder: each bows toward the foot in the middle and ends exactly at the outline
    for (const x of [-78, -6, 62]) {
      const bw = y => 6 * (1 - (y / RV) ** 2), top = [], bot = [];
      for (let k = 0; k <= 14; k++) { const y = -RV - 1 + k * (2 * RV + 2) / 14; top.push([x - 5 + bw(y), y]); bot.push([x + 5 + bw(y), y]); }
      const lip = top.map(([a, b]) => [a - 2, b]);
      glowLine(VF(lip.slice(1, 14)), 5, gcol, 0.45); f.line(VF(lip.slice(2, 13)), 1, mix(gcol, '#fff', 0.6), { op: 0.8 });   // the stored Focus leaking under its lip
      f.part(VF([...top, ...bot.reverse()]), { fill: '#3e3a34', shade: 0.4, inkW: 1.2, cast: false, hatch: false });
      f.line(VF(top.slice(8, 14).map(([a, b]) => [a + 2, b])), 1, '#9a968c', { op: 0.7 });   // lit on the left
      for (let k = -2; k <= 2; k++) { const y = k * 22, q = VF([[x + bw(y), y]])[0]; f.rivet(q, 2.2, '#8a8a7a'); if (k > 0) glow(q, 4, gcol, 0.35); }
    }
    // a narrow sight-slit in a riveted bezel, the Focus inside glowing in the attuned course
    f.part(VF([[-46, -34], [12, -34], [12, -16], [-46, -16]]), { fill: brassD, shade: 0.35, inkW: 1.3, sharp: true, cast: false, hatch: false });
    f.part(VF([[-40, -28], [6, -28], [6, -22], [-40, -22]]), { fill: '#1a1620', shade: 0.2, inkW: 1.2, sharp: true, cast: false, hatch: false });
    glow(VF([[-17, -25]])[0], 12, gcol, 0.7); f.line(VF([[-38, -25], [4, -25]]), 1.6, mix(gcol, '#fff', 0.55), { straight: true });
    for (const q of VF([[-43, -31], [9, -31], [9, -19], [-43, -19]])) f.rivet(q, 1.8, '#e8cc80');
    // the neck: a pewter collar, a brass valve with a T-handle, where the main hose takes off
    f.part(VF([[-160, -14], [-148, -16], [-148, 16], [-160, 14]]), { fill: '#7a7c78', shade: 0.4, inkW: 1.3, tex: T('mottle'), texOp: 0.3, hatch: false });
    f.part(VF([[-172, -10], [-160, -12], [-160, 12], [-172, 10]]), { fill: '#a07c34', shade: 0.4, inkW: 1.1, cast: false, sharp: true, hatch: false });
    { const w0 = VF([[-174, 0]])[0], w1 = VF([[-186, 0]])[0]; f.line([w0, w1], 3.4, INK, { straight: true }); f.line([w0, w1], 2, '#a07c34', { straight: true }); const tA = VF([[-186, -10]])[0], tB = VF([[-186, 10]])[0]; f.line([tA, tB], 4, INK, { straight: true }); f.line([tA, tB], 2.4, '#a07c34', { straight: true }); }
    glow(VF([[-166, 0]])[0], 6, gcol, 0.4);
    // pack lashings round the vessel and the frame
        // a braided copper earthing strap from the vessel's foot to a copper ground rod carried in loops on the frame upright,
    // to be driven into the ground when he stops and lets the overspill go (clear of the ground while he walks)
    { const a = VF([[104, 20]])[0], rail = VF([[40, 52]])[0], r0 = add(rail, [-8, 4]), r1 = add(r0, [0, 120]);   // plumb
      f.part(limb(r0, r1, 6, 4, { steps: 4 }), { fill: '#b06a34', shade: 0.35, inkW: 1.1, cast: false, hatch: false }); f.line([add(r0, [-1, 6]), add(r1, [-1, -14])], 0.9, '#f0b07a', { op: 0.7 });
      f.part([add(r1, [-3, -4]), add(r1, [3, -4]), add(r1, [0, 12])], { fill: '#4a4a46', shade: 0.3, inkW: 1, cast: false });   // its iron point
      for (const t of [0.05, 0.3]) { const q = lerp(r0, r1, t); f.line([add(q, [-5, 0]), add(q, [5, 0]), lerp(rail, add(rail, [0, 40]), t * 2)], 2.4, '#3a2a1c'); }   // the loops, tied to the frame upright
      const st = [a, add(lerp(a, r0, 0.5), [6, 14]), add(r0, [0, 10])]; f.part([add(r0, [-5, 6]), add(r0, [5, 6]), add(r0, [5, 14]), add(r0, [-5, 14])], { fill: '#8a5a30', shade: 0.3, inkW: 1, cast: false, sharp: true });   // a copper clamp on the rod
      f.line(st, 5, INK); f.line(st, 3.4, '#a0602e');
      for (let k = 1; k < 9; k++) { const q = lerp(st[k < 5 ? 0 : 1], st[k < 5 ? 1 : 2], (k % 5) / 5); f.line([add(q, [-2, -2]), add(q, [2, 2])], 1, '#e0a06a', { straight: true }); } }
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
  if (c === 'glass') {
    // a ridge of prism crystal grown out along the shoulder blade, through the robe, the cloth torn round its root
    f.bone('back');
    for (const [u, v, a, l, w] of [[-0.56, 0.08, -2.3, 74, 22], [-0.6, 0.22, -2.6, 62, 18], [-0.58, 0.36, -2.85, 48, 16], [-0.46, -0.02, -2.0, 54, 16], [-0.56, 0.48, -3.05, 34, 12]]) crystal(S.at(u, v), a + th, l, w);
  }

  // ================================================================ 2. far upper arm
  f.bone('upperarm_f');
  if (c === 'ward') f.part(limb(SF, EF, 34, 26), { fill: skinL, shade: 0.16, tex: T('mottle'), texOp: 0.25 });
  else f.part(limb(SF, EF, 36, 30), { fill: c === 'porter' ? '#3a3128' : c === 'scribe' ? '#3e3028' : c === 'hermit' ? '#6a5e4c' : woolD, tex: T('weave') });

  // ================================================================ 3. feet and legs
  f.bone('foot_f');
  { const i0 = f.out.length; B.boot(f, AF, 1, 44, c === 'hermit' ? '#6a5a46' : '#3d2d1f', { shaft: 0.3, toe: 1.15, strap: true });
    if (c === 'scribe') { const g = f.out.splice(i0).join(''), tx = AF[0] + 44 * 1.1; f.raw(`<g transform="rotate(24 ${tx} 788)">${g}</g>`); } }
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
        const wc = c === 'ward' ? '#7a6c58' : '#7a6c56';
        const W = t => t < 0.42 ? 18 + (t - 0.12) * 14 : 22.2 - (t - 0.42) * 23;   // a calf swell, then the narrowing to the ankle
        { const o1 = [], o2 = []; for (let k = 0; k <= 16; k++) { const t = 0.12 + k * 0.86 / 16, st = (k % 2) * 1.2; o1.push(lp(K0, A0, t, W(t) + 1 + st)); o2.push(lp(K0, A0, t, -W(t) - st)); } f.part([...o1, ...o2.reverse()], { fill: wc, shade: 0.3, inkW: 1, tex: T('weave'), texOp: 0.45 }); }   // the wound outline follows the calf, stepping at each turn
        for (let k = 0; k < 8; k++) { const t = 0.12 + k * 0.105; f.line([lp(K0, A0, t, W(t) - 1), lp(K0, A0, t + 0.07, 0), lp(K0, A0, t + 0.15, -W(t + 0.15) + 1)], 1.8, mix(wc, '#000', 0.55), { op: 0.9 }); f.line([lp(K0, A0, t + 0.012, W(t) - 4), lp(K0, A0, t + 0.075, 1), lp(K0, A0, t + 0.14, -W(t + 0.15) + 5)], 1.2, mix(wc, '#fff', 0.3), { op: 0.65 }); }   // each turn's edge over the one below
        const te = lp(K0, A0, 0.2, -W(0.2)); f.part([te, add(te, [-3, 6]), add(te, [3, 12]), add(te, [6, 4])], { fill: mix(wc, '#000', 0.1), shade: 0.3, inkW: 0.9, cast: false });   // the tucked end
        if (c === 'ward') for (const t of [0.16, 0.9]) { f.line([lp(K0, A0, t, W(t) + 1), lp(K0, A0, t + 0.03, 0), lp(K0, A0, t, -W(t) - 1)], 2, '#3a2a1c'); const kq = lp(K0, A0, t + 0.02, -W(t)); f.line([kq, add(kq, [-3, 8]), add(kq, [0, 13])], 1.2, '#3a2a1c'); }   // cord ties binding the wraps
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
        if (c === 'ward') {   // the outer seam, a tie at the knee, ink spattered on the thigh
          f.stitches([lp(H0, K0, 0.0, -4), lp(H0, K0, 1.0, -4)], '#2a2018', 0.9);
          const kq = lp(H0, K0, 1.07, -16); f.line([kq, add(kq, [-2, 12]), add(kq, [1, 18])], 1.4, '#3a2a1c'); f.line([kq, add(kq, [3, 10])], 1.2, '#3a2a1c');
          f.spatter(lp(H0, K0, 0.5, 6), 10, 5, hb === 'thigh_f' ? ink6[3] : ink6[5]);
          if (hb === 'thigh_f') {   // a narrow written linen strip wrapped round below the knee, its tied tails hanging soft and frayed
            f.part([lp(H0, K0, 1.02, 22), lp(H0, K0, 1.07, 22), lp(H0, K0, 1.1, -19), lp(H0, K0, 1.05, -19)], { fill: '#cfc2a2', shade: 0.25, inkW: 0.9, cast: false, tex: T('weave'), texOp: 0.5 });
            for (let k = 0; k < 4; k++) f.line([lp(H0, K0, 1.04, 14 - k * 9), lp(H0, K0, 1.06, 10 - k * 9)], 0.8, ink6[k], { op: 0.8, straight: true });
            const sq = lp(H0, K0, 1.08, -16); f.part(ell(sq, 3.4, 2.6, 0.4, 8), { fill: '#b8a884', shade: 0.3, inkW: 0.8, cast: false });
            for (const [dx, len] of [[-2, 22], [3, 16]]) { const tl = [sq, add(sq, [dx - 2, len * 0.5]), add(sq, [dx, len])]; f.line(tl, 4, INK); f.line(tl, 2.8, '#cfc2a2'); f.line([add(tl[2], [-1, 0]), add(tl[2], [-2, 3])], 0.8, '#b8a884'); f.line([add(tl[2], [1, 0]), add(tl[2], [1, 4])], 0.8, '#b8a884'); }
          }
        }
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
      f.flat([[176, 708], [404, 696], [406, 734], [174, 746]], '#2a2018', { op: 0.35 });
      for (let i = 0; i < 6; i++) { const x = 194 + i * 37, y = 722 - (i % 2) * 6, sq = 1 - 0.55 * ((i - 2.5) / 2.5) ** 2, ring = ell([x, y], 8 * sq, 8, 0, 9).concat([ell([x, y], 8 * sq, 8, 0, 9)[0]]); glow([x, y], 9, GLOW6[i], 0.28); f.line(ring, 2, i === 5 ? '#5e3a74' : ink6[i], { op: 0.95 }); f.line([[x - 6, y + 6], [x + 6, y - 6]], 1.6, i === 5 ? '#5e3a74' : ink6[i], { straight: true }); }
    }
    for (const x of [230, 300, 372]) scorch(f, hp([x, 740]), -Math.PI / 2 + (f.r() - 0.5) * 0.6, 16, '#2a1a10');
  }

  // ================================================================ 5. torso garment
  f.bone('torso');
  let plateP = null;
  if (c === 'porter') {
    // a wool cassock to mid-calf, a knee-length pleated leather jerkin over it, and over everything a brazier's heavy
    // leather bib apron studded with brass, the collector plate riveted on its bib at the breast (GUIDE 9: no long coats)
    f.bone('torso');
    const cp = [[-0.02, 0.38, 0.34], [0.1, 0.7, 0.54], [0.3, 0.74, 0.76], [0.6, 0.68, 0.74], [0.92, 0.82, 0.8]];
    f.part([...S.shape(cp).slice(0, 5), S.at(0.9, 1.06), [412, 600], [418, 690, 1], [380, 700], [330, 694, 1], [280, 702], [232, 692, 1], [190, 700], [182, 600], S.at(-0.9, 1.06), ...S.shape(cp).slice(5)], { fill: '#3a3128', tex: T('weave'), texOp: 0.5, shade: 0.3 });   // the cassock, darkest
    for (const l of [[[250, 640], [246, 700]], [[300, 640], [302, 700]], [[352, 640], [356, 698]]]) f.stroke(l, 1.6, '#2a2218');
    const jp = [[-0.02, 0.4, 0.36], [0.1, 0.72, 0.56], [0.3, 0.76, 0.78], [0.6, 0.7, 0.76], [0.92, 0.84, 0.82]];
    const jk = [...S.shape(jp).slice(0, 5), S.at(0.9, 1.06), [414, 590], [420, 640, 1], [390, 646], [360, 640, 1], [330, 648], [300, 642, 1], [270, 648], [240, 642, 1], [210, 648], [186, 640, 1], [184, 590], S.at(-0.9, 1.06), ...S.shape(jp).slice(5)];
    f.part(jk, { fill: '#7a5838', tex: T('mottle'), texOp: 0.45, shade: 0.32 });
    for (let k = 0; k < 8; k++) { const x = 198 + k * 28; f.flat([[x + 1, 566], [x + 5, 566], [x + 9, 642], [x - 5, 642]], '#2a1a0e', { op: 0.3 }); f.line([[x + 9, 566], [x + 7, 604], [x + 6, 642]], 1.6, '#b08a62', { op: 0.55 }); f.line([[x - 2, 566], [x - 3, 604], [x - 4, 642]], 1.2, '#24180e', { op: 0.8 }); }   // the skirt's pleats, each a shaded fold with a lit edge
    f.line([S.at(-0.66, 0.1), S.at(-0.72, 0.5), S.at(-0.8, 0.9)], 1.4, '#8a6a4a', { op: 0.55 });   // the lit back
    f.stitches([S.at(-0.2, 0.0), S.at(-0.3, 0.5), S.at(-0.36, 0.96)], '#2a1a10', 0.9);
    for (const u of [-0.5, -0.36, -0.22, -0.06, 0.1]) { f.flat([S.at(u, 0.5), S.at(u + 0.06, 0.5), S.at(u + 0.07, 0.8), S.at(u - 0.01, 0.8)], '#2a1a0e', { op: 0.28 }); f.line([S.at(u + 0.07, 0.52), S.at(u + 0.08, 0.8)], 1.1, '#b08a62', { op: 0.45 }); }   // pleats carried up from the waist
    for (const v of [0.2, 0.36]) f.stroke([S.at(-0.8, v), S.at(-0.6, v + 0.03), S.at(-0.4, v)], 1.6, '#2a1a0e');   // dents pressed in by the frame and its strap
    f.part([S.at(0.38, -0.08), S.at(0.0, -0.14), S.at(-0.38, -0.1), S.at(-0.4, 0.0), S.at(0.0, -0.04), S.at(0.4, 0.02)], { fill: '#4a3626', tex: T('mottle'), shade: 0.3, inkW: 1 });   // its standing collar
    // the pack frame's harness over the jerkin, under the apron's bib straps
    strapL([VF([[-60, -46]])[0], S.at(-0.6, 0.04), S.at(-0.2, 0.0), S.at(0.24, 0.12), S.at(0.16, 0.4), S.at(-0.2, 0.52), S.at(-0.7, 0.5)], 8);
    strapL([VF([[70, -46]])[0], S.at(-0.8, 0.76), S.at(-0.2, 0.78), S.at(0.6, 0.77)], 7);
    for (const q of [S.at(0.22, 0.24), S.at(-0.3, 0.78)]) { f.part([add(q, [-6, -7]), add(q, [6, -7]), add(q, [6, 7]), add(q, [-6, 7])], { fill: '#8a8a80', shade: 0.4, inkW: 1.1, cast: false, sharp: true }); f.line([add(q, [-3, 0]), add(q, [3, 0])], 1.4, INK, { straight: true }); }
    // the bib apron: thick scorched leather from the breast to below the knee, hung from a neck strap, tied at the waist
    f.bone('torso');
    const ap = [S.at(0.5, 0.06), S.at(0.8, 0.04), S.at(0.86, 0.4), S.at(0.84, 0.8), [416, 580], [422, 660, 1], [384, 672], [344, 664, 1], [330, 600], S.at(0.42, 0.82), S.at(0.44, 0.4)];
    f.part(ap, { fill: '#2e2420', tex: T('mottle'), texOp: 0.5, shade: 0.3, k: 0.7 });   // near-black, burned
    f.line([S.at(0.5, 0.06), S.at(0.3, -0.12), S.at(-0.1, -0.16)], 2.6, '#3a2618');   // its neck strap
    for (const l of [[S.at(0.79, 0.08), S.at(0.84, 0.4), S.at(0.82, 0.8), [414, 584], [419, 654]]]) { f.line(l, 3, '#6a5a4c', { op: 0.4 }); f.line(l, 1.2, '#a89a8a', { op: 0.7 }); }   // its lit edge, on its own outline
    for (let k = 0; k < 9; k++) f.rivet(k < 4 ? S.at(0.48 + 0.01 * k, 0.12 + k * 0.2) : lerp([334, 600], [348, 662], (k - 4) / 4), 2.6, '#e0c068');   // a row of brass studs down its edge
    for (const [x, y, r] of [[374, 630, 10], [398, 606, 7], [360, 604, 6]]) { const bl = ell([x, y], r * 1.3, r * 0.8, 0.5, 12).map((q, i) => add(q, mul(sub(q, [x, y]), Math.sin(i * 2.3 + x) * 0.18))); f.flat(bl.map(q => add(q, mul(sub(q, [x, y]), 0.5))), '#4a3426', { op: 0.35 }); f.flat(bl.map(q => add(q, mul(sub(q, [x, y]), 0.2))), '#5a4030', { op: 0.5 }); f.flat(bl, '#3a2418', { op: 0.75, k: 1 }); f.line(bl.slice(1, 8), 1.1, '#7a6048', { op: 0.6 }); }   // burns: a char centre, a lifted ring of raised leather, a ragged soft edge; }   // blistered burns, darker than the leather, with a lifted rim
    // the collector plate riveted on the apron at the belly, below the belt, where the bowed pose leaves it in view (the
    // breast is behind his arms in this pose); foreshortened with the body's turn
    plateP = frame(S.at(0.7, 0.98), th + 0.04, 1.1);
    const pl = plateP([[-10, -24], [10, -24], [12, -20], [12, 22], [8, 28], [-8, 28], [-11, 22], [-11, -20]]);
    f.part(pl, { fill: '#a8873e', shade: 0.35, inkW: 1.3, cast: false, tex: T('mottle'), texOp: 0.2, sharp: true, hatch: false });
    f.flat(plateP([[3, -22], [11, -18], [11, 22], [6, 26]]), '#4a3a1a', { op: 0.4 });
    f.line(plateP([[-9, -22], [-9, 20]]), 1.6, '#f0dca0', { op: 0.75 });
    for (const q of plateP([[-8, -20], [8, -20], [8, 24], [-8, 24]])) f.rivet(q, 1.8, '#e0c878');
    f.part(plateP([[-5, -6], [5, -6], [5, 10], [-5, 10]]), { fill: '#2a2230', shade: 0.2, inkW: 1, cast: false, sharp: true, hatch: false });
    glow(plateP([[0, 2]])[0], 11, gcol, 0.6); glyph(f, plateP([[0, 2]])[0], 3.6, mix(gcol, '#fff', 0.5), Math.max(0, COURSES.indexOf(el)), 1.1);   // the attuned course, as at the seams
    for (const x of [-6, 6]) f.part(plateP([[x - 4, -32], [x + 4, -32], [x + 4, -24], [x - 4, -24]]), { fill: '#7a5c26', shade: 0.3, inkW: 1, cast: false, sharp: true });   // hose sockets on top
    f.part(plateP([[-4, 28], [4, 28], [4, 34], [-4, 34]]), { fill: '#7a5c26', shade: 0.3, inkW: 1, cast: false, sharp: true });   // and one below, to the arms
    // ONE main hose: from the valve down the vessel's near side, over the shoulder, into the plate's top socket
    hose([VF([[-186, -4]])[0], VF([[-170, -40]])[0], VF([[-120, -66]])[0], S.at(-0.62, 0.0), S.at(-0.1, -0.04), S.at(0.5, 0.1), S.at(0.9, 0.4), S.at(0.92, 0.8), plateP([[-6, -32]])[0]]);   // over the near shoulder and down his front to the plate
  }
  if (c === 'ward') {
    // bare torso, written over with wards
    const tp = [[-0.02, 0.3, 0.3], [0.1, 0.6, 0.48], [0.3, 0.62, 0.66], [0.55, 0.54, 0.56], [0.92, 0.64, 0.62]];
    f.part(S.shape(tp), { fill: skinL, shade: 0.2, tex: T('mottle'), texOp: 0.3 });
    f.line([S.at(0.62, 0.32), S.at(0.4, 0.42), S.at(0.1, 0.4)], 1.4, mix(skinL, '#000', 0.4), { op: 0.7 });   // the pectoral's lower edge
    for (const l of [[S.at(0.5, 0.04), S.at(0.3, 0.07), S.at(0.06, 0.02)]]) { f.line(l, 2.4, mix(skinL, '#3a2018', 0.65), { op: 0.85 }); f.line(l.map(q => add(q, [0, -2.4])), 1.2, mix(skinL, '#fff', 0.4), { op: 0.7 }); }   // the collarbones
    f.line([S.at(0.52, 0.1), S.at(0.46, 0.36), S.at(0.38, 0.64)], 1.2, mix(skinL, '#000', 0.35), { op: 0.55 });   // the breastbone's ridge
    for (const v of [0.42, 0.52, 0.62, 0.72]) { f.line([S.at(0.54, v - 0.04), S.at(0.36, v + 0.02), S.at(0.16, v + 0.05), S.at(0.0, v + 0.07)], 1.9, mix(skinL, '#3a2018', 0.62), { op: 0.72 }); f.line([S.at(0.5, v - 0.07), S.at(0.34, v - 0.01)], 1, mix(skinL, '#fff', 0.35), { op: 0.5 }); }   // ribs over a thin frame
    f.line([S.at(0.44, -0.04), S.at(0.38, -0.12)], 1.2, mix(skinL, '#000', 0.35), { op: 0.5 });   // the neck's tendon
    for (const v of [0.5, 0.6, 0.7]) f.line([S.at(0.48, v), S.at(0.3, v + 0.02)], 1, mix(skinL, '#000', 0.35), { op: 0.5 });   // ribs over a thin frame
    f.line([S.at(0.5, 0.56), S.at(0.54, 0.86)], 1, mix(skinL, '#000', 0.35), { op: 0.5 });
    // the great seal on the breastbone, the chest turned 35 deg so it sits near the front edge and its far half narrows
    seal(S.at(0.3, 0.6), 22, 0.74);
    // lines of script laid along the ribs, curving round the side and crowding as the trunk turns away
    for (const [v, i] of [[0.82, 3], [0.9, 4]]) {
      const l = [S.at(0.5, v), S.at(0.36, v + 0.02), S.at(0.2, v + 0.02), S.at(0.06, v + 0.01)];
      f.line(l, 0.9, ink6[i], { op: 0.85 });
      for (let k = 0; k < 7; k++) { const t = k / 6, q = lerp(l[Math.min(2, Math.floor(t * 3))], l[Math.min(3, Math.floor(t * 3) + 1)], t * 3 - Math.min(2, Math.floor(t * 3))); mark(add(q, [0, -4]), 2.6 - t * 0.8, mix(ink6[i], '#000', 0.2), (k + i) % 6, 0.9, { op: 0.85 }); }
    }
    // the channels: course lines running from the seal up over the collarbone toward each arm and down to the belt,
    // lit where the course is moving through him now
    for (const l of [[S.at(0.3, 0.6), S.at(0.26, 0.36), S.at(0.3, 0.1), S.at(0.06, 0.04), S.at(-0.2, 0.08)], [S.at(0.3, 0.6), S.at(0.34, 0.74), S.at(0.3, 0.8)]]) { glowLine(l, 3.2, gcol, 0.55); f.line(l, 1.6, mix(gcol, '#3a1a10', 0.5), { op: 0.9 }); f.line(l, 0.9, mix(gcol, '#fff', 0.6), { op: 0.9 }); }
    // old wards scarred in white where they burned too hot once
    // two old wards healed into pale raised scars: deliberate sigil shapes (fire's chevron, water's wave), long burned out
    scarGlyph(S.at(0.14, 0.42), 3.6, 0.3); scarGlyph(S.at(0.5, 0.76), 3.2, 1.2);
    // the open sleeveless jerkin over it: hide outside, fleece inside showing in locks at the armhole and front edge
    const sb = S.at(-0.68, 0.16);   // the shoulder blade it hangs from, then close down the back to the belt
    const jk = [S.at(0.16, -0.1), S.at(-0.2, -0.14), S.at(-0.5, -0.06), sb, S.at(-0.7, 0.36), S.at(-0.68, 0.6), [...S.at(-0.7, 0.86), 1], S.at(-0.66, 0.8), [...S.at(-0.6, 0.9), 1], S.at(-0.6, 0.82), [...S.at(-0.48, 0.9), 1], S.at(-0.34, 0.84), [...S.at(-0.2, 0.9), 1], S.at(-0.06, 0.84), S.at(0.02, 0.88), S.at(-0.02, 0.6), S.at(0.06, 0.3), S.at(0.24, 0.02)];
    f.part(jk, { fill: '#5a4430', tex: T('mottle'), texOp: 0.45, shade: 0.35, k: 0.85 });
    for (const l of [[S.at(-0.5, 0.0), S.at(-0.6, 0.34), S.at(-0.52, 0.56), S.at(-0.6, 0.84)], [S.at(-0.24, 0.1), S.at(-0.32, 0.44), S.at(-0.28, 0.6), S.at(-0.36, 0.82)], [S.at(-0.66, 0.2), S.at(-0.7, 0.5)], [S.at(-0.6, 0.16), S.at(-0.64, 0.5), S.at(-0.62, 0.8)], [S.at(-0.42, 0.12), S.at(-0.46, 0.44), S.at(-0.44, 0.8)]]) { f.raw(`<polyline points="${l.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="none" stroke="#2a1c12" stroke-width="5" opacity="0.35" filter="url(#soft${f.o.seed})"/>`); f.line(l.map(q => add(q, [3.5, 0])), 1, '#8a6a48', { op: 0.4 }); }   // broad soft folds hanging from the shoulder blade
    f.stitches([S.at(-0.56, 0.0), S.at(-0.54, 0.4), S.at(-0.56, 0.84)], '#2a1c12', 0.9);   // its back seam
    f.line([S.at(-0.74, 0.62), S.at(-0.5, 0.58), S.at(-0.2, 0.62), S.at(0.0, 0.6)], 1.6, '#2a1c12', { op: 0.8 }); f.line([S.at(-0.72, 0.6), S.at(-0.5, 0.56), S.at(-0.2, 0.6)], 1, '#8a6a48', { op: 0.5 });   // where it breaks over the small of the back
    f.part([S.at(0.24, 0.02), S.at(0.38, 0.06), S.at(0.3, 0.2), S.at(0.1, 0.3), S.at(0.06, 0.18)], { fill: '#c8b896', tex: T('mottle'), texOp: 0.5, shade: 0.25, inkW: 1, k: 1 });   // the fleece lapel turned back at the neck
    f.line([S.at(0.36, 0.06), S.at(0.3, 0.18), S.at(0.12, 0.28)], 1.4, '#8a7a5a', { op: 0.7 });   // the lapel's soft fold
    const fe = [S.at(0.24, 0.02), S.at(0.06, 0.3), S.at(-0.02, 0.6), S.at(0.06, 0.96)];
    { const roll = []; for (let k = 0; k <= 20; k++) { const t = k / 20, i = Math.min(2, Math.floor(t * 3)), q = lerp(fe[i], fe[i + 1], t * 3 - i); roll.push(add(q, [2 + Math.sin(k * 1.7) * 1.6, 0])); }
      f.line(roll, 5, '#8a7a5c', { op: 0.9 }); for (let k = 0; k < 20; k++) { const q = add(roll[k], [((k * 13) % 5) - 2, 0]), nx = roll[Math.min(19, k + 1)], an2 = Math.atan2(nx[1] - q[1], nx[0] - q[0]) + ((k * 7) % 3 - 1) * 0.4, r = 1.6 + ((k * 11) % 7) * 0.45; if (k % 4 === 3 || k % 7 === 5) continue; f.flat(ell(add(q, [1.5, 0]), r * 1.8, r, an2 + 0.3, 8), k % 2 ? '#b8a884' : '#a8987a', { op: 0.95 }); f.line([add(q, [0, -1]), add(q, rot([r * 1.5, -1], an2 + 0.3))], 0.8, '#d8ccb0', { op: 0.6 }); }   // the fleece lining curling out at the front edge in uneven, broken locks
      }
    for (let k = 0; k < 4; k++) { const q = lerp(S.at(0.02, 0.18), S.at(-0.04, 0.8), k / 3); f.line([q, add(q, [6, 4]), add(q, [4, 12])], 1.2, '#2a1c12'); }   // hanging laces, left open
    f.line([S.at(-0.6, 0.1), S.at(-0.62, 0.5), S.at(-0.64, 0.9)], 1.2, '#8a6a48', { op: 0.5 }); f.stitches([S.at(-0.4, 0.0), S.at(-0.46, 0.5), S.at(-0.44, 0.92)], '#3a2a1c', 0.9);   // its lit back and a seam
    // a bandolier from the far shoulder to the near hip: three ink-horns, a quill case, a pen-knife
    const bd = [S.at(0.42, -0.02), S.at(0.1, 0.3), S.at(-0.36, 0.66), S.at(-0.6, 0.8)];   // it goes round his back under the jerkin's edge
    strapL(bd, 6, '#3a2618');
    [[0.28, ink6[3]], [0.46, ink6[0]], [0.64, ink6[4]]].forEach(([t, col], k) => {
      const i = Math.min(2, Math.floor(t * 3)), q = lerp(bd[i], bd[i + 1], t * 3 - i), J = frame(q, 0.25 + k * 0.1, 1);
      f.part(J([[-6, -2], [6, -2], [8, 10], [7, 20], [3, 28], [-1, 32, 1], [-1, 26], [-4, 16], [-7, 8]]), { fill: '#b8a27a', shade: 0.3, inkW: 1.1, cast: false, tex: T('mottle'), texOp: 0.3, k: 0.8 });   // the horn, curving to its tip
      f.line(J([[4, 2], [5, 14], [2, 24]]), 1, '#e8dcc0', { op: 0.6 }); f.line(J([[-5, 6], [6, 6]]), 1, '#6a5a3a', { op: 0.6 }); f.line(J([[-5, 14], [6, 14]]), 1, '#6a5a3a', { op: 0.5 });   // its growth rings
      f.part(J([[-5, -9], [5, -9], [6, -2], [-6, -2]]), { fill: '#6a4a2a', shade: 0.3, inkW: 1, cast: false, tex: T('wood'), texOp: 0.5 });   // the wooden stopper
      f.line([J([[0, -2]])[0], add(q, [-4, -4]), add(q, [4, -4]), J([[0, -2]])[0]], 1.2, '#3a2a1c');   // its cord loop over the bandolier
      f.flat(J([[-2, 24], [2, 24], [0, 31]]), col, { op: 0.8 });   // ink at the tip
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
      const mC = '#262634', mant = [S.at(0.42, -0.04), S.at(0.0, -0.14), S.at(-0.5, -0.12), S.at(-0.98, 0.08), [176, 430], [158, 560], [140, 700], [136, 760, 1], [160, 774], [184, 762], [212, 778, 1], [238, 764], [262, 772], [286, 760], [304, 770, 1], [306, 700], [296, 600], [292, 500], [302, 420], S.at(0.4, 0.18)];
      f.part(mant, { fill: mC, tex: T('weave'), texOp: 0.45, shade: 0.35, k: 0.85 });
      for (const l of [[S.at(-0.5, 0.0), [196, 400], [176, 560], [166, 700], [160, 768]], [S.at(-0.2, 0.0), [236, 420], [222, 600], [212, 700], [212, 772]], [S.at(0.1, 0.02), [270, 430], [262, 600], [260, 700], [262, 766]]]) f.stroke(l, 2, '#12121a');
      for (const l of [[S.at(-0.8, 0.2), [186, 440], [170, 600], [150, 740]], [S.at(-0.36, 0.1), [226, 470], [210, 640], [196, 750]], [[288, 440], [280, 600], [284, 740]]]) f.stroke(l, 1.6, '#181824');   // more folds falling
      for (const l of [[[200, 300], [180, 420], [166, 560], [152, 700]], [[214, 330], [198, 470], [186, 620], [176, 740]]]) { f.stroke(l, 2.2, '#12121a'); f.line(l.map(q => add(q, [3, 0])), 1, '#4a4a5c', { op: 0.5 }); }   // long folds down the back of the mantle
      for (const [x0, x1] of [[150, 176], [196, 224], [244, 274]]) f.line([[x0, 744], [(x0 + x1) / 2, 728], [x1, 744]], 1.4, '#3a3a4c', { op: 0.7 });   // the folds breaking where they meet the ground
      { const m = S.at(0.36, 0.16), e0 = S.at(-0.1, 0.06); f.line([e0, lerp(e0, m, 0.5), m], 3, INK); f.line([e0, lerp(e0, m, 0.5), m], 1.8, '#b8a46a'); f.rivet(e0, 2, '#a8873e'); f.part([add(m, [-5, -5]), add(m, [5, -5]), add(m, [5, 5]), add(m, [-5, 5])], { fill: '#a8873e', shade: 0.3, inkW: 1.1, cast: false, sharp: true }); f.line([add(m, [-3, 0]), add(m, [3, 0])], 1.2, '#5a4418', { straight: true }); }   // the square clasp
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
  const bu0 = c === 'stars' ? 0.3 : -0.8;   // star-gazer: the belt is under the mantle, only its front shows
  const belt = [[bu0, 0.775], [(bu0 + 0.76) / 2 - 0.2, 0.79], [(bu0 + 0.76) / 2, 0.8], [(bu0 + 0.76) / 2 + 0.2, 0.8], [0.76, 0.785], [0.76, 0.845], [(bu0 + 0.76) / 2 + 0.2, 0.86], [(bu0 + 0.76) / 2, 0.86], [(bu0 + 0.76) / 2 - 0.2, 0.85], [bu0 - 0.01, 0.835]].map(([u, v]) => S.at(u, v));
  const beltC = c === 'porter' || c === 'scribe' ? '#3a2618' : c === 'ward' ? '#4a3a5a' : '#8a7552';
  if (c === 'ward') {
    const sash = [[-0.62, 0.79], [-0.3, 0.8], [0.0, 0.81], [0.3, 0.8], [0.62, 0.78], [0.6, 0.86], [0.3, 0.88], [0.0, 0.89], [-0.3, 0.88], [-0.6, 0.86]].map(([u, v]) => S.at(u, v));
    f.part(sash, { fill: beltC, shade: 0.35, tex: T('weave'), texOp: 0.5, k: 0.9 });
    for (const u of [-0.4, -0.1, 0.2]) f.line([S.at(u, 0.8), S.at(u + 0.06, 0.88)], 1, '#2a1e34', { op: 0.6 });   // its twists
    const kn = S.at(0.46, 0.83); f.part(ell(kn, 6, 5, 0.3, 10), { fill: mix(beltC, '#000', 0.15), shade: 0.35, inkW: 1, cast: false, tex: T('weave'), texOp: 0.4 });
    for (const [dx, len] of [[-3, 30], [4, 22]]) { const tl = [kn, add(kn, [dx - 2, len * 0.5]), add(kn, [dx + 1, len])]; f.line(tl, 6, INK); f.line(tl, 4.4, beltC); f.line([add(tl[2], [-2, 0]), add(tl[2], [-2, 4])], 0.8, beltC); f.line([add(tl[2], [1, 0]), add(tl[2], [2, 4])], 0.8, beltC); }   // the knot and its hanging tails
  } else f.part(belt.map((q, i) => (i === 0 || i === 4 || i === 5 || i === 9) ? [...q, 1] : q), { fill: beltC, shade: 0.4, tex: T('hatch'), texOp: 0.4, k: 0.6 });
  if (c === 'porter' || c === 'scribe') { const bq = S.at(0.5, 0.82); f.part([add(bq, [-6, -7]), add(bq, [6, -7]), add(bq, [6, 7]), add(bq, [-6, 7])], { fill: '#8a8a80', shade: 0.3, inkW: 1, cast: false, sharp: true }); f.part([add(bq, [-3, -4]), add(bq, [3, -4]), add(bq, [3, 4]), add(bq, [-3, 4])], { fill: beltC, shade: 0.3, inkW: 0.8, cast: false, sharp: true }); }
  else if (c !== 'ward') for (let i = 0; i < 14; i++) f.line([S.at(-0.76 + i * 0.11, 0.785), S.at(-0.71 + i * 0.11, 0.85)], 1, INK, { op: 0.55, straight: true });
  rubric(c === 'stars' ? S.at(0.42, 0.84) : R([212, 468]));
  { const bq = c === 'stars' ? 0.56 : -0.28; f.line([S.at(bq, 0.85), S.at(bq + 0.02, 0.92)], 1.2, '#2b2119'); G.badge(f, S.at(bq + 0.02, 0.92), 10, '#74777b', -0.06); }
  astrolabe(c === 'porter' ? [300, 540] : c === 'scribe' ? [250, 560] : [296, c === 'hermit' ? 540 : 528], S.at(0.2, 0.84));   // hung near the hip, as belt gear was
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
  if (false) {   // (scrying glass dropped in round 6: hidden behind the arm in this pose, it only confused the read): a squared slab of polished obsidian in a carved frame
    const m = S.at(0.72, 0.74), J = (pts) => frame(m, 0.1, 1)(pts.map(([x, y]) => [x * 0.45, y]));   // turned edge-on, so it narrows
    f.line([S.at(0.44, -0.02), S.at(0.6, 0.3), add(m, [0, -22])], 1.4, '#3a3428'); f.line(ell(add(m, [0, -21]), 2.4, 2.4, 0, 8).concat([add(m, [2.4, -21])]), 1.2, '#a8873e');   // its cord and loop
    f.part(J([[-14, -18], [14, -18], [16, 18], [-12, 20]]), { fill: '#5a4630', tex: T('wood'), shade: 0.35, inkW: 1.2, sharp: true });
    f.part(J([[-10, -14], [10, -14], [12, 14], [-8, 16]]), { fill: '#0e0c12', shade: 0.15, inkW: 1, cast: false, sharp: true, hatch: false });
    for (const q of J([[-14, -18], [14, -18], [16, 18], [-12, 20]])) f.rivet(q, 1.4, '#a8873e');
    f.line(J([[-6, -10], [6, -4]]), 1.2, '#8a92b0', { op: 0.7, straight: true }); f.line(J([[-4, 4], [0, 6]]), 0.9, '#5a6280', { op: 0.6, straight: true });
    f.flat(J(ell([4, -6], 1.4, 1.4, 0, 5)), '#e8dcb0'); glow(J([[4, -6]])[0], 5, '#e8dcb0', 0.5);   // a star caught in it
  }

  // ================================================================ 7. head and headwear
  f.bone('torso');
  if (c === 'glass') {   // the hood's fall over the shoulders
    f.part([S.at(-0.6, -0.04), S.at(0.0, -0.1), S.at(0.5, 0.0), S.at(0.6, 0.16), S.at(0.3, 0.26), S.at(0.0, 0.22), S.at(-0.4, 0.32), S.at(-0.8, 0.26), S.at(-0.85, 0.08)], { fill: c === 'stars' ? '#34303e' : '#5a5046', tex: T('weave'), k: 0.7 });
  }
  if (c === 'glass') hoodShell(true);
  f.bone('head');
  const neckC = c === 'ward' || c === 'scribe' ? skinL : skin;
  f.part(limb(S.at(0.15, -0.05), add(HC, [-6, 28]), 26, 24), { fill: neckC, shade: 0.4 });
  if (c === 'ward') { const n0 = cF([[-0.12, 0.3]])[0], n1 = S.at(0.12, -0.02); f.line([n0, n1], 1.3, '#4b2a5c', { op: 0.9 }); mark(lerp(n0, n1, 0.3), 4.4, ink6[4], 4, 1.6); mark(lerp(n0, n1, 0.72), 4.4, ink6[3], 3, 1.6); }
  const hair = c === 'ward' ? null
    : c === 'scribe' ? [[-0.42, 0.12], [-0.42, -0.24], [-0.24, -0.5], [0.06, -0.56], [0.28, -0.46], [0.32, -0.34], [0.16, -0.36], [0.04, -0.3], [-0.06, -0.2], [-0.12, -0.1], [-0.2, -0.16], [-0.3, -0.06], [-0.32, 0.12]]
    : c === 'porter' ? [[-0.42, 0.04], [-0.44, -0.18], [-0.38, -0.26], [-0.32, -0.2], [-0.32, -0.04], [-0.36, 0.06]]
    : c === 'stars' ? [[-0.5, 0.62, 1], [-0.46, 0.74], [-0.54, 0.7, 1], [-0.58, 0.2], [-0.5, -0.3], [-0.3, -0.52], [0.0, -0.58], [0.26, -0.5], [0.34, -0.36], [0.14, -0.4], [0.0, -0.34], [-0.1, -0.2], [-0.12, -0.04], [-0.2, 0.2], [-0.26, 0.5], [-0.3, 0.7, 1], [-0.38, 0.6], [-0.42, 0.76, 1]]
    : c === 'hermit' ? [[-0.44, 0.4], [-0.5, 0.0], [-0.4, -0.36], [-0.14, -0.57], [0.14, -0.57], [0.33, -0.42], [0.3, -0.3], [0.1, -0.34], [-0.06, -0.2], [-0.16, 0.0], [-0.22, 0.3], [-0.3, 0.5]]
    : [[-0.42, 0.0], [-0.38, -0.36], [-0.14, -0.57], [0.14, -0.57], [0.33, -0.42], [0.31, -0.3], [0.12, -0.36], [0.0, -0.3], [-0.06, -0.12], [-0.04, 0.12], [-0.02, 0.36], [-0.12, 0.42], [-0.3, 0.36], [-0.42, 0.2]];
  B.head(f, HC, H, hA, {
    skin: neckC, jaw: 0.92, chin: -0.01, nose: 1.12, hook: 0.3, mouth: CA ? 'grim' : 'set', squint: CA ? 0.0 : PR ? 0.2 : 0.05, browDown: CA ? -0.05 : -0.02, gaunt: true, age: true, glint: !PR,
    iris: PR ? '#b4b0a6' : '#2a1d10', eyeWhite: PR ? '#a89e8c' : undefined, hairCol: c === 'porter' ? '#5a524a' : c === 'stars' ? '#a8a296' : c === 'hermit' ? '#9a948a' : c === 'scribe' ? '#6a6052' : c === 'ward' ? '#a89a88' : CA ? '#8d8272' : '#8a8170', beard: c === 'hermit' ? 'full' : 'stubble', beardCol: c === 'hermit' ? '#9a948a' : '#6a6258', browCol: '#5a544a', noEar: !(CA || c === 'hermit' || c === 'stars' || c === 'porter'),
    hair,
  });
  if (c === 'ward') {   // the shorn scalp, its stubble grain, the wards written up over it
    for (let i = 0; i < 60; i++) { const u = -0.4 + f.r() * 0.62, v = -0.5 + f.r() * 0.42; if (u * u * 1.6 + (v + 0.12) * (v + 0.12) > 0.17) continue; const q = cF([[u, v]])[0]; f.line([q, add(q, rot([2.2, 0], hA + 2.4 + u))], 0.8, '#2e2a24', { op: 0.7, straight: true }); }
    // a band of script written round the skull from the brow over the crown, bowing with the skull's curve
    const e0 = cF([[0.18, -0.26], [0.06, -0.38], [-0.12, -0.42], [-0.3, -0.36]]), e1 = cF([[0.19, -0.22], [0.07, -0.34], [-0.12, -0.38], [-0.3, -0.33]]);
    glowLine(e0.map((q, k) => lerp(q, e1[k], 0.5)), 3, GLOW6[5], 0.3); f.line(e0, 0.9, ink6[5]); f.line(e1, 0.9, ink6[5]);
    { const back = cF([[-0.3, -0.36], [-0.36, -0.28], [-0.3, -0.33]]); f.line(back, 0.9, ink6[5], { op: 0.6 }); }   // the band closing round the back of the head
    for (let k = 0; k < 14; k++) { const t = k / 13 * 3, j = Math.min(2, Math.floor(t)), a = lerp(e0[j], e0[j + 1], t - j), b = lerp(e1[j], e1[j + 1], t - j), sq = 1 - (k / 13) * 0.5; f.line([lerp(a, b, 0.15), lerp(a, b, 0.85)], 0.8 * sq + 0.3, '#2a1a34', { straight: true, op: 0.9 }); if (k % 3 === 1) f.line([lerp(a, b, 0.5), add(lerp(a, b, 0.5), rot([1.6 * sq, 0], hA))], 0.7, '#2a1a34', { straight: true }); }   // tiny script ticks, crowding as the band turns round the back of the skull
    { const q = cF([[0.22, -0.12]])[0]; glow(q, 8, gcol, 0.6); mark(q, 4.4, mix(gcol, '#fff', 0.3), Math.max(0, COURSES.indexOf(el)), 1.5); }   // the attuned mark on the brow, lit
    for (let k = 0; k < 3; k++) f.line(cF([[0.08 + k * 0.05, 0.04], [0.1 + k * 0.05, 0.1]]), 1.3, ink6[3], { straight: true });
  }
  if (c === 'stars') {   // long grey hair: strands following the skull, uneven ends over the shoulder
    for (let k = 0; k < 6; k++) { const u = -0.5 + k * 0.06, ln = 0.62 + (k % 3) * 0.1, l = [[u + 0.2, -0.36], [u - 0.02, 0.0], [u - 0.06 - (k % 2) * 0.03, ln]];   // clumped locks, each a tapering mass with a lit edge and a dark parting
      f.part(cF([[l[0][0] + 0.04, l[0][1]], [l[1][0] + 0.05, l[1][1]], l[2], [l[1][0] - 0.03, l[1][1]], [l[0][0] - 0.03, l[0][1]]]), { fill: k % 2 ? '#b4aea2' : '#a29c90', shade: 0.12, inkW: 0.7, cast: false, hatch: false });
      f.line(cF([l[0], l[1], l[2]].map(([x, y]) => [x + 0.02, y])), 0.9, '#d8d2c6', { op: 0.6 }); }
    f.line(cF([[0.06, 0.5], [0.04, 0.66], [0.0, 0.8]]), 1, '#9a948a', { op: 0.8 }); f.line(cF([[0.12, 0.5], [0.1, 0.68], [0.08, 0.78]]), 1, '#9a948a', { op: 0.8 });   // the thin beard's long strands
  }
  if (c === 'scribe') {   // a goose quill behind the ear, a smear of ink up the temple
    f.line(cF([[-0.32, 0.12], [-0.12, -0.1], [0.06, -0.34]]), 2.2, INK); f.line(cF([[-0.32, 0.12], [-0.12, -0.1], [0.06, -0.34]]), 1.4, '#e8e0d0');
    for (let k = 0; k < 5; k++) f.line(cF([[-0.08 + k * 0.03, -0.16 - k * 0.04], [-0.02 + k * 0.03, -0.12 - k * 0.04]]), 0.8, '#c8c0b0', { straight: true });
    f.line(cF([[0.14, -0.2], [0.2, -0.32]]), 2, ink6[3], { op: 0.6 });
  }
  if (c === 'porter') {
    // a skullcap of brown leather panels, riveted along its seams to a brass brow-band, cut above the ear and tied under
    // the chin (a cap, not a hood: Cole, no more cowls); a smith's slit eyeshade of riveted brass pushed up on the band
    // against the vessel's flashes (period, no lenses, no rings)
    const cap = [[0.34, -0.34, 1], [0.32, -0.5], [0.12, -0.64], [-0.2, -0.66], [-0.42, -0.5], [-0.46, -0.32], [-0.4, -0.27, 1], [-0.24, -0.3], [-0.2, -0.34], [0.0, -0.36]];   // stops above the ear: no flap
    f.part(cF(cap), { fill: '#6a4a30', tex: T('mottle'), texOp: 0.45, shadow: '#2a1a10', hatch: false });
    for (const l of [[[0.1, -0.62], [0.0, -0.46], [-0.02, -0.36]], [[-0.22, -0.64], [-0.26, -0.44], [-0.26, -0.24]]]) { f.line(cF(l), 1.3, '#2a1a10', { op: 0.85 }); for (let k = 0; k < 3; k++) f.rivet(lerp(cF(l)[0], cF(l)[2], 0.2 + k * 0.3), 1.3, '#d8b860'); }   // panel seams, riveted
    f.line(cF([[-0.36, -0.5], [-0.1, -0.62], [0.2, -0.56]]), 1.4, '#a07a58', { op: 0.6 });   // the leather's lit crown
    f.line(cF([[-0.38, -0.3], [-0.26, 0.1], [-0.06, 0.46], [0.12, 0.6]]), 1.4, '#3a2a1c', { op: 0.9 });   // the chin tie
    const band = [[-0.4, -0.38], [0.34, -0.42], [0.34, -0.33], [-0.38, -0.29]];
    f.part(cF(band), { fill: '#a8873e', shade: 0.3, inkW: 1, cast: false, sharp: true, hatch: false });
    for (const x of [-0.26, -0.06, 0.14, 0.3]) f.rivet(cF([[x, -0.36]])[0], 1.3, '#f0d890');
    // the eyeshade: a curved brass plate with a narrow sight slit, hinged on the band, pushed up
    for (const x of [0.02, 0.24]) { const q = cF([[x, -0.42]])[0], hx = [0, 1, 2, 3, 4, 5].map(k => add(q, rot([7.5, 0], hA + k * Math.PI / 3 + 0.5)));   // smoked hex lenses pushed up on the band
      f.part(hx.map(z => [...z, 1]), { fill: '#8a6a2a', shade: 0.3, inkW: 1.1, cast: false, hatch: false });
      const hi = hx.map(z => lerp(z, q, 0.3)); f.part(hi.map(z => [...z, 1]), { fill: '#2a2a34', shade: 0.1, inkW: 0.8, cast: false, hatch: false }); f.line([hi[3], hi[5]], 1, '#9aa4c8', { op: 0.75, straight: true }); }
    f.line(cF([[0.08, -0.42], [0.18, -0.42]]), 2, '#7a5c26', { straight: true });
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
  if (c === 'glass') hoodFront(true);
  if (c === 'stars') {
    // a tall pointed felt hat, grounded in the period's sugarloaf hats and the astrologers of the woodcuts (Cole: toward
    // the wizard, not cartoon): a modest brim turned up at the back, a tall tapering crown slumped a little and leaning
    // back, its blunt point never bent over; its band worked with the six course sigils, lit: the six-sigil halo
    f.bone('head');
    const felt = '#2e2b36';
    f.part(cF([[-0.36, -0.42], [-0.56, -0.46], [-0.66, -0.56], [-0.6, -0.62], [-0.44, -0.58], [-0.36, -0.52]]), { fill: mix(felt, '#000', 0.25), tex: T('mottle'), texOp: 0.4, shade: 0.3, k: 0.9 });   // the brim turned up behind, one piece with the brim
    f.part(cF([[-0.36, -0.44], [0.2, -0.5], [0.58, -0.46], [0.7, -0.36], [0.6, -0.3], [0.44, -0.33], [0.26, -0.28], [0.1, -0.31], [-0.1, -0.29], [-0.36, -0.34]]), { fill: mix(felt, '#000', 0.15), tex: T('mottle'), texOp: 0.4, shade: 0.35, k: 0.9 });   // the brim in front
    f.line(cF([[-0.34, -0.35], [0.1, -0.31], [0.5, -0.32], [0.66, -0.37]]), 1.4, '#5a5668', { op: 0.7 });   // its lit near edge
    // smaller and swept back; built from a curved centreline with an evenly tapering width, so the point thins steadily
    // to a rounded end and nothing pinches where it bends
    const cl = [], cn = 12; for (let k = 0; k <= cn; k++) { const t = k / cn; cl.push([-0.04 - 0.22 * t - 0.46 * t * t, -0.46 - 0.92 * t + 0.14 * t * t]); }
    const cw = t => 0.35 * (1 - t) ** 0.9 + 0.045 * t, L1 = [], L2 = [];
    cl.forEach((q, k) => { const a = cl[Math.max(0, k - 1)], b = cl[Math.min(cn, k + 1)], d = E.norm(sub(b, a)), nn = [-d[1], d[0]], w = cw(k / cn); L1.push(add(q, mul(nn, w))); L2.push(add(q, mul(nn, -w))); });
    const tipC = cl[cn], tipD = E.norm(sub(cl[cn], cl[cn - 1]));
    const cone = [...L2, add(tipC, mul(tipD, 0.05)), ...L1.reverse()];
    f.part(cF(cone), { fill: felt, tex: T('mottle'), texOp: 0.45, shade: 0.35, k: 0.9 });
    f.line(cF([[-0.38, -0.52], [-0.44, -0.8], [-0.56, -1.02], [-0.72, -1.16]]), 1.3, '#5a5668', { op: 0.6 }); f.line(cF([[-0.44, -0.9], [-0.5, -0.98], [-0.6, -1.03]]), 1, '#15121a', { op: 0.6 });   // the lit flank; a soft fold where it bends
    for (const l of [[[-0.1, -0.58], [-0.16, -0.74], [-0.26, -0.86]], [[0.08, -0.56], [0.02, -0.66]]]) f.stroke(cF(l), 1.5, '#15121a');   // soft dents in the felt
    f.stitches(cF([[-0.26, -0.6], [-0.36, -0.82], [-0.56, -1.04]]), '#4a4658', 0.9);   // the cone's seam
    for (const [x, y] of [[0.56, -0.36], [0.3, -0.32], [-0.1, -0.31]]) f.line(cF([[x, y], [x + 0.03, y + 0.04], [x + 0.06, y + 0.01]]), 1, '#14121a', { op: 0.8 });   // the brim's worn, nicked edge
    f.flat(cF([[-0.12, -0.6], [0.0, -0.66], [-0.06, -0.76], [-0.16, -0.7]]), '#3e3a48', { op: 0.45 });   // a rubbed, faded patch of the felt
    f.part(cF([[-0.38, -0.46], [-0.1, -0.5], [0.12, -0.5], [0.3, -0.46], [0.27, -0.58], [0.1, -0.62], [-0.1, -0.62], [-0.39, -0.58]]), { fill: '#3e2e22', shade: 0.3, inkW: 1, cast: false, tex: T('mottle'), texOp: 0.3 });
    [[-0.3, 0.55], [-0.12, 1], [0.08, 0.9], [0.24, 0.5]].forEach(([x, sq], k) => {   // four of the six face us; the others are round behind his head
      const q = cF([[x, -0.54]])[0], r = 4.2;
      glow(q, 6, GLOW6[k + 1], 0.3);
      const i = k + 1, X = (dx, dy) => add(q, rot([dx * r * sq, dy * r], hA)), e = [];
      for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI * 2; e.push(X(Math.cos(a), Math.sin(a))); }
      f.line(e, 1.3, mix(GLOW6[i], ink6[i], 0.4)); f.line([X(-0.5, 0.5), X(0.5, -0.5)], 1.1, mix(GLOW6[i], ink6[i], 0.4), { straight: true });   // foreshortened toward the edges
    });
    // stars stitched up the cone in gilt thread
    for (const [x, y, r] of [[-0.16, -0.7, 2.6], [-0.44, -0.92, 2.1], [0.04, -0.6, 1.9]]) { const q = cF([[x, y]])[0]; for (let j = 0; j < 3; j++) { const d = rot([r, 0], j * Math.PI / 3 + 0.3); f.line([sub(q, d), add(q, d)], 0.9, '#c8a858', { straight: true, dash: '1.4 0.8' }); } }   // small six-point stars, stitched
  }
  if (c === 'glass') {   // the big growth on the near shoulder, bursting out through the torn hood and robe
    f.bone('torso');
    f.flat([S.at(-0.5, -0.06), S.at(-0.1, -0.12), S.at(0.0, 0.1), S.at(-0.3, 0.2), S.at(-0.6, 0.12)], '#2a2420', { op: 0.6 });   // the torn hole
    for (const [u, v, a, l, w] of [[-0.3, 0.04, -2.0, 64, 20], [-0.16, 0.02, -1.5, 50, 17], [-0.42, 0.08, -2.5, 46, 16], [-0.06, 0.08, -1.1, 34, 12], [-0.24, 0.12, -2.9, 30, 11]]) crystal(S.at(u, v), a + th, l, w);
    for (let k = 0; k < 6; k++) { const q = S.at(-0.5 + k * 0.1, 0.0 + (k % 2) * 0.12); f.line([q, add(q, [f.r() * 6 - 3, 8 + f.r() * 6])], 1, '#3a3028', { op: 0.8 }); }   // torn threads
  }

  // ================================================================ 8. far forearm, book, far hand
  if (false) {   // (the living ward needs no book: Cole, Dec 16)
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
    const sc = c === 'porter' ? '#3a3128' : c === 'hermit' ? '#6a5e4c' : woolD;
    f.part(limb(EF, WF, 32, 24, { folds: [[0.3, 'q', 0.25]] }), { fill: sc, tex: T('weave') });
    f.part(limb(lp(EF, WF, 0.7), add(WF, [2, -1]), 18, 16), { fill: mix(skin, '#2f4f8f', 0.25), shade: 0.45, tex: T('mottle'), cast: false });
    if (c === 'stars') {
      // the ash staff, iron-shod at the foot, its head a brass armillary sphere: crossed bands (tilted ecliptic, equator,
      // edge-on meridian, never concentric rings) round a heart that glows in the attuned course
      f.bone('hand_f');
      f.part(limb(SF0, STOP, 11, 9, { steps: 10 }), { fill: '#5a4630', tex: T('wood'), shade: 0.3, inkW: 1.3 });
      f.line([lp(SF0, STOP, 0.05, -2), lp(SF0, STOP, 0.95, -2)], 1.1, '#8a7050', { op: 0.6 });
      f.part([lp(SF0, STOP, -0.01, 6), lp(SF0, STOP, 0.04, 6), lp(SF0, STOP, 0.04, -6), lp(SF0, STOP, -0.01, -5)], { fill: '#4a4a46', shade: 0.3, inkW: 1, cast: false, sharp: true });
      for (const t of [0.62, 0.66]) f.line([lp(SF0, STOP, t, 6), lp(SF0, STOP, t + 0.01, -6)], 2.4, '#3a2a1c');
      for (let k = 0; k < 5; k++) { const q = lp(SF0, STOP, 0.74 + k * 0.045, 0); f.line([add(q, [-6, 2]), add(q, [6, -2])], 1, ink6[k], { op: 0.8, straight: true }); }
      const sc = SPH, RA = 30, ax = SD, an = Math.atan2(SD[1], SD[0]), sideV = [-ax[1], ax[0]];
      const band = (rx, ry, a, w, front) => {   // a flat brass band: dark edges, a lit face, engraved ticks; front half drawn after the light
        const e = ell(sc, rx, ry, a, 40), half = front ? e.slice(0, 21) : e.slice(20).concat([e[0]]);
        f.line(half, w + 2.4, INK); f.line(half, w, front ? '#a8873e' : '#6e5420'); f.line(half, 1, front ? '#f0d890' : '#8a6a2e', { op: 0.7 });
        for (let k = 2; k < half.length - 1; k += 3) { const q = half[k]; f.line([add(q, [-1, -1.4]), add(q, [1, 1.4])], 0.8, '#3a2a10', { straight: true }); }
      };
      const pS = add(sc, mul(ax, -RA - 4)), pN = add(sc, mul(ax, RA + 4));
      for (const sg of [1, -1]) { const l = [STOP, add(lerp(STOP, pS, 0.5), mul(sideV, sg * 10)), add(sc, mul(sideV, sg * (RA + 8))), add(pN, mul(sideV, sg * 3)), pN]; f.line(l, 5.4, INK); f.line(l, 3.2, '#7a5a26'); f.line(l, 1, '#d8b870', { op: 0.6 }); }   // the fork, holding both poles
      f.line([STOP, pS], 4.4, INK); f.line([STOP, pS], 2.8, '#9a7a3a');
      band(RA, RA, 0, 3.4, false); band(RA + 2, RA * 0.4, an + Math.PI / 2 + 0.5, 3, false);   // back halves of the meridian and ecliptic
      glow(sc, RA * 0.55, gcol, 0.4); glow(sc, 10, gcol, 0.85);   // a radial falloff from the bead; the outer cage stays open   // light strongest at the bead, falling off toward the bands
      band(RA, RA, 0, 3.4, true); band(RA + 2, RA * 0.4, an + Math.PI / 2 + 0.5, 3, true);   // front halves barring it
      f.line([add(sc, mul(ax, -RA - 4)), add(sc, mul(ax, RA + 4))], 1.8, '#6e5626', { straight: true });
      for (const q of [pS, pN]) f.rivet(q, 2.4, '#c8a858');
    }
    if (c === 'porter') { coil(EF, WF, 0.2, 0.68, 15); hose([plateP([[0, 34]])[0], add(plateP([[0, 34]])[0], [6, 20]), lp(EF, WF, 0.2, 16)], 4.4); f.rivet(lp(EF, WF, 0.2, 16), 2, '#b8974e'); }
    if (c !== 'stars') grimoire();
    // the grimoire chained to the belt
    const st = R([388, 410]), hk = S.at(0.55, 0.82);
    const n = 9; if (c !== 'stars') for (let k = 0; k < n; k++) { const p0 = add(lerp(st, hk, k / n), [0, 14 * 4 * (k / n) * (1 - k / n)]), p1 = add(lerp(st, hk, (k + 1) / n), [0, 14 * 4 * ((k + 1) / n) * (1 - (k + 1) / n)]); if (k % 2) { f.line([p0, p1], 2.6, '#2a2a28', { straight: true }); f.line([p0, p1], 1.2, '#7a7a72', { straight: true }); } else { const e = ell(lerp(p0, p1, 0.5), 4, 2.4, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), 10); f.line(e.concat([e[0]]), 1.6, '#2a2a28'); } }
  }
  f.bone('hand_f');
  if (CA) B.hand(f, WF, -0.85, 21, mix(skinL, '#2f4f8f', 0.15), { spread: 0.85, curl: 0.12, fingerCols: [mix(skinL, ink6[5], 0.4), mix(skinL, ink6[4], 0.4), mix(skinL, ink6[3], 0.4), mix(skinL, ink6[2], 0.4)], tipCols: [ink6[5], ink6[4], ink6[3], ink6[2]], thumbTip: ink6[1] });
  else if (c === 'stars') B.grip(f, WF, EF, -1.38, 20, skin, { name: 'star-gazer staff' });
  else B.hand(f, R([412, 414]), -0.22 + th, 20, skin, { spread: 0.15, curl: -0.55, tipCols: [ink6[3], ink6[4], ink6[5], ink6[5]] });

  // ================================================================ 9. near arm, the sign
  f.bone('upperarm_n');
  if (c === 'ward') {   // bare upper arm: deltoid cap, biceps swell, wards
    f.part([lp(SN, EN, -0.2, 6), lp(SN, EN, -0.16, 18), lp(SN, EN, 0.0, 25), lp(SN, EN, 0.22, 25), lp(SN, EN, 0.3, 22), lp(SN, EN, 0.36, 15), lp(SN, EN, 0.58, 15), lp(SN, EN, 0.84, 12), lp(SN, EN, 1.02, 11), lp(SN, EN, 1.1, 2, 1), lp(SN, EN, 1.02, -12), lp(SN, EN, 0.78, -14), lp(SN, EN, 0.5, -18), lp(SN, EN, 0.24, -20), lp(SN, EN, -0.04, -20), lp(SN, EN, -0.18, -12)], { fill: skinL, shade: 0.16, tex: T('mottle'), texOp: 0.25 });   // the deltoid's swell, a dip where it inserts, the arm narrowing to a bony elbow
    { const sh = [lp(SN, EN, -0.12, 14), lp(SN, EN, 0.04, 23), lp(SN, EN, 0.22, 24), lp(SN, EN, 0.4, 16), lp(SN, EN, 0.62, 15), lp(SN, EN, 0.9, 11), lp(SN, EN, 1.0, 9), lp(SN, EN, 0.96, -1), lp(SN, EN, 0.6, 1), lp(SN, EN, 0.3, 3), lp(SN, EN, 0.0, 2)];
      f.raw(`<path d="M${sh.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L')} Z" fill="#7a5a48" opacity="0.8" filter="url(#soft${f.o.seed})"/>`); }   // the arm's lower, back third in shadow, soft-edged
    { const cr = [lp(SN, EN, -0.14, -10), lp(SN, EN, 0.0, -19), lp(SN, EN, 0.2, -19), lp(SN, EN, 0.34, -14)]; glowLine(cr, 4, '#fff4e4', 0.35); f.line(cr, 1.6, mix(skinL, '#fff', 0.5), { op: 0.7 }); }   // one lit crescent along the deltoid's top and front
    f.line([lp(SN, EN, 0.6, -12), lp(SN, EN, 0.85, -10)], 1, mix(skinL, '#000', 0.3), { op: 0.45 });
    f.flat([lp(SN, EN, 0.98, -12), lp(SN, EN, 1.1, -6), lp(SN, EN, 1.04, 2)], mix(skinL, '#000', 0.25), { op: 0.45 });   // the elbow's point
    { const ah = [lp(SN, EN, -0.22, -16), lp(SN, EN, -0.2, 2), lp(SN, EN, -0.12, 18), lp(SN, EN, 0.02, 24)];   // the jerkin's armhole round the back of the shoulder
      f.bone('torso'); const rl = ah.map((q, k) => add(q, [-5 + (k % 2) * 1.5, -2]));
      f.line(rl, 6, '#6a5c44'); f.line(rl.map(q => add(q, [-1, -0.5])), 3, '#a8987a');   // the roll, darker on its inner side
      for (let k = 0; k < 7; k++) { const t = k / 6, i = Math.min(rl.length - 2, Math.floor(t * (rl.length - 1))), q = add(lerp(rl[i], rl[i + 1], t * (rl.length - 1) - i), [-2.5, -1]), r = 1.8 + (k % 3) * 0.7; f.flat(ell(q, r * 1.5, r, 0.8 + (k % 2) * 0.5, 7), k % 2 ? '#cfc2a0' : '#b8a884'); }   // broken into locks along its outer edge
      for (let k = 1; k < rl.length; k++) { const q = lerp(rl[k - 1], rl[k], 0.5); f.line([q, add(q, [-3, 2])], 1, '#8a7a5c', { op: 0.7 }); }   // one soft, uneven fleece roll with broken tufts
      f.line(ah.map(q => add(q, [-1, 1])), 2, '#3a2a1c', { op: 0.8 }); f.bone('upperarm_n'); }   // the jerkin's cut edge over it
    scriptBand(SN, EN, 0.62, 19, 0.08, 5, false);
    scar([lp(SN, EN, 0.3, 12), lp(SN, EN, 0.38, 4), lp(SN, EN, 0.44, 12), lp(SN, EN, 0.5, 4)]);
    glyph(f, lp(SN, EN, 0.82, -2), 5.6, ink6[2], 2, 1.8); glow(lp(SN, EN, 0.82, -2), 8, GLOW6[2], 0.4);
    // a strip of written linen wound three times round the upper arm, its tied end hanging
    { const bw = (dt, o) => lp(SN, EN, 0.2 + dt + 0.03 * (1 - (o / 22) ** 2), o);   // one band of undyed linen wound round the arm, bowing round it
      const top = [], bot = []; for (let k = 0; k <= 8; k++) { const o = -21 + k * 42 / 8; top.push(bw(0, o)); bot.push(bw(0.12, o)); }
      f.part([...top, ...bot.reverse()], { fill: '#d8ccac', shade: 0.06, inkW: 1, cast: false, tex: T('weave'), texOp: 0.4, hatch: false });
      f.line(bot.map((q, k) => lerp(q, top[8 - k], 0.5)).reverse(), 0.6, '#a89878', { op: 0.6 });
      for (let k = 1; k < 8; k++) { const q = lerp(top[k], bot[8 - k], 0.5); mark(q, 2.2, '#3a2a20', k % 6, 0.8, { op: 0.8 }); } }   // tiny script along it
    { const q = lp(SN, EN, 0.28, -20); f.part(ell(q, 3.4, 2.6, 0.4, 8), { fill: '#c4b694', shade: 0.2, inkW: 0.8, cast: false }); for (const [dx, len] of [[-2, 18], [3, 13]]) { const tl = [q, add(q, [dx - 2, len * 0.5]), add(q, [dx, len])]; f.line(tl, 4, INK); f.line(tl, 2.8, '#d8ccac'); } }   // its knotted end
  } else {
    const uc = c === 'porter' ? '#3a3128' : c === 'scribe' ? '#d8cfb8' : c === 'hermit' ? '#6a5e4c' : wool;
    if (c === 'porter') f.part([lp(SN, EN, -0.16, 10), lp(SN, EN, -0.08, 22), lp(SN, EN, 0.12, 25), lp(SN, EN, 0.4, 22), lp(SN, EN, 0.7, 18), lp(SN, EN, 0.96, 16), lp(SN, EN, 1.06, 4), lp(SN, EN, 1.0, -15), lp(SN, EN, 0.66, -17), lp(SN, EN, 0.3, -21), lp(SN, EN, 0.0, -22), lp(SN, EN, -0.14, -12)], { fill: uc, tex: T('weave'), shade: 0.3 });   // a sleeve over a real shoulder: wide at the deltoid, narrowing to the elbow
    else f.part(limb(SN, EN, 40, 36, { p: [[0.5, 0.18, 0.2]], q: [[0.3, 0.1, 0.2]], folds: [[0.85, 'q', 0.3], [0.45, 'p', 0.2]] }), { fill: uc, tex: T('weave'), shade: c === 'scribe' ? 0.25 : undefined });
    if (c === 'scribe') {   // the coat's elbow sleeve over the shirt
      f.part([lp(SN, EN, -0.1, 23), lp(SN, EN, 0.5, 23), lp(SN, EN, 0.62, 21), lp(SN, EN, 0.62, -21), lp(SN, EN, 0.5, -22), lp(SN, EN, -0.12, -20)], { fill: '#3e3028', tex: T('weave'), shade: 0.3 });
      f.line([lp(SN, EN, 0.6, 21), lp(SN, EN, 0.62, -21)], 2, '#1e1612');
      slip(lp(SN, EN, 0.28, 0), 0.4, 5, false, 1); pin(lp(SN, EN, 0.24, -4));
    }
    f.stroke([lp(SN, EN, 0.6, -14), lp(SN, EN, 0.72, -2), lp(SN, EN, 0.86, 8)], 2);
    if (c === 'porter') {
      f.part([lp(SN, EN, -0.18, 14), lp(SN, EN, -0.1, 26), lp(SN, EN, 0.06, 27), lp(SN, EN, 0.1, 8), lp(SN, EN, 0.06, -22), lp(SN, EN, -0.14, -14)], { fill: '#7a5838', tex: T('mottle'), texOp: 0.45, shade: 0.3, inkW: 1.2 });   // the jerkin's shoulder over the sleeve's head
      for (const [t, o] of [[0.78, 15], [0.86, 12], [0.92, -12]]) { const l = [lp(SN, EN, t, o), lp(SN, EN, t + 0.05, o * 0.2), lp(SN, EN, t + 0.03, -o * 0.4)]; f.line(l, 2.2, '#0e0a08'); f.line(l.map(q => add(q, [1, -1.5])), 1, '#8a7a64', { op: 0.75 }); }   // drag folds at the elbow bend
      f.line([lp(SN, EN, 0.2, -19), lp(SN, EN, 0.6, -16)], 1.4, '#7a6c58', { op: 0.75 });   // its lit edge
    }   // the shoulder seam, sleeve folds, a lit edge
  }
  if (c === 'hermit') {   // the blanket over the near shoulder
    f.bone('torso');
    f.part([S.at(-0.6, -0.12), S.at(-0.2, -0.16), lp(SN, EN, 0.1, 26), lp(SN, EN, 0.36, 24), lp(SN, EN, 0.42, 0), lp(SN, EN, 0.36, -24), S.at(-0.7, 0.2)], { fill: '#7a6a50', tex: T('weave'), texOp: 0.6, shade: 0.3, k: 0.8 });
    f.line([lp(SN, EN, 0.2, 25), lp(SN, EN, 0.3, 0), lp(SN, EN, 0.24, -25)], 3.4, '#4a3a28', { op: 0.55 });
  }
  if (c === 'glass') {   // the hood's fall lies over the near shoulder
    f.bone('torso');
    f.part([S.at(-0.6, -0.08), S.at(-0.1, -0.14), lp(SN, EN, 0.08, 24), lp(SN, EN, 0.22, 20), lp(SN, EN, 0.24, -6), lp(SN, EN, 0.16, -24), S.at(-0.7, 0.16)], { fill: c === 'stars' ? '#34303e' : '#5a5046', tex: T('weave'), shade: 0.3, k: 0.8 });
  }
  f.bone('forearm_n');
  if (CA) {
    bareFore(EN, WN, 4, 1, true);
    if (c === 'ward') { f.part([lp(SN, EN, 0.86, 12), lp(EN, WN, 0.1, 14), lp(EN, WN, 0.12, -12), lp(SN, EN, 1.04, -12), lp(SN, EN, 1.12, 0, 1)], { fill: skinL, shade: 0.1, inkW: 0, cast: false, hatch: false, tex: T('mottle'), texOp: 0.25 }); f.line([lp(SN, EN, 1.0, -13), lp(SN, EN, 1.12, 0), lp(EN, WN, 0.12, -13)], 1.4, INK, { op: 0.8 }); f.flat(ell(lp(SN, EN, 1.06, -4), 4, 3, 0, 8), mix(skinL, '#3a2018', 0.35), { op: 0.4 }); }   // one outline running through the elbow, its bony point at the back of the bend
    if (c === 'scribe') sleeveRoll(EN, WN, '#d8cfb8');
  } else {
    const sc = c === 'porter' ? '#3a3128' : c === 'hermit' ? '#6a5e4c' : wool;
    if (c === 'porter') {
      // a fitted doublet sleeve to the wrist, the brass-banded bracer over it; the hose plugs into its fitting
      f.part(limb(EN, WN, 32, 24, { folds: [[0.3, 'q', 0.25]] }), { fill: sc, tex: T('weave') });
      f.part(limb(lp(EN, WN, 0.86), WN, 20, 18), { fill: mix(skin, '#2f4f8f', 0.35), shade: 0.45, tex: T('mottle'), cast: false });
      coil(EN, WN, 0.28, 0.84, 17);
      const fq = lp(EN, WN, 0.3, -16); f.part([add(fq, [-6, -6]), add(fq, [6, -6]), add(fq, [6, 6]), add(fq, [-6, 6])], { fill: '#8a6a3a', shade: 0.3, inkW: 1.1, cast: false, sharp: true }); f.rivet(fq, 2, '#d8bc70');
      // sparks jumping from the bracer to the stained fingers
      for (const [o, s2] of [[-4, 1], [6, -1]]) { const a = lp(EN, WN, 0.84, o), b = add(WN, [o * 0.5, -6]), l = [a, add(lerp(a, b, 0.35), [s2 * 5, -3]), add(lerp(a, b, 0.65), [-s2 * 4, 2]), b]; glowLine(l, 3.4, '#bfe4f4', 0.55); f.line(l, 0.9, '#f0fbff', { op: 0.9, straight: true }); }
      // the wire-bound leather hose: from the valve on the vessel, over the shoulder, down the arm to the fitting
      f.bone('upperarm_n');
      hose([plateP([[6, -32]])[0], add(plateP([[6, -32]])[0], [10, -10]), lp(EN, WN, 0.16, -20), fq], 4.6); f.rivet(fq, 2.2, '#b8974e');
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
  if (c === 'stars') { glow(SG, 8, mix(gcol, '#fff', 0.3), 0.9); f.flat(ell(SG, 6, 6, 0, 12), mix(gcol, '#fff', 0.45)); f.flat(ell(add(SG, [-1.5, -1.5]), 2.4, 2.4, 0, 8), mix(gcol, '#fff', 0.85)); }   // a solid bead of the attuned course at its heart
  else if (el === 'fire') fireSign(f, SG, ink6); else sign(f, SG, el, ink6);
  f.bone('hand_n');
  B.hand(f, WN, CA ? -0.95 : c === 'stars' ? -0.95 : -0.78 + th, 24, CA ? skinL : skin, { spread: CA ? 0.75 : c === 'stars' ? 1.3 : 0.45, curl: CA ? 0.3 : c === 'stars' ? -0.4 : 0.5, fingerCols: [mix(skin, ink6[0], 0.5), mix(skin, ink6[1], 0.5), mix(skin, ink6[2], 0.5), mix(skin, ink6[3], 0.5)], tipCols: [ink6[0], ink6[1], ink6[2], ink6[3]], thumbTip: ink6[4] });
  if (c === 'stars') { const tip = add(WN, rot([30, 0], -0.95)); glow(tip, 6, gcol, 0.7); f.flat(ell(tip, 1.6, 1.6, 0, 6), mix(gcol, '#fff', 0.6)); for (const t of [0.3, 0.55]) { const q = lerp(tip, SG, t); glow(q, 4, gcol, 0.5); f.flat(ell(q, 1.2, 1.2, 0, 6), mix(gcol, '#fff', 0.5)); } }   // motes drawn from the fingertip toward the sphere (no beam)   // a mote of the course passing from the hand to the sphere
  if (CA) {   // course-slips torn loose and turning off the warding hand
    f.bone('hand_f');
    if (c === 'scribe') for (let k = 0; k < 5; k++) { const [dx, dy, a, i] = [[30, -36, 0.5, 3], [44, 4, -0.4, 4], [24, 34, 0.9, 1], [62, -20, 0.2, 0], [58, 30, -0.7, 2]][k]; slip(add(WF, [dx, dy]), a, i, true, 1, (f.r() - 0.5) * 4); }
    else {   // the ward lifting off his skin as light: written marks peeling up off the splayed fingers and hanging in the air
      // strips of written light in the attuned course, unpeeling from the fingertips and trailing off in curls, the
      // script still legible along them
      const ii = Math.max(0, COURSES.indexOf(el));
      // written flakes of the ward lifting off the fingertips: separate hooked strokes and letter fragments in the attuned
      // course, rising and fading within a hand's breadth; nothing joins them
      for (const [dx, dy, r, op, k] of [[22, -26, 4.2, 0.95, 0], [34, -40, 3.6, 0.8, 1], [14, -44, 3.2, 0.65, 2], [40, -18, 3.8, 0.85, 3], [28, -58, 2.6, 0.45, 4], [48, -46, 2.8, 0.5, 5]]) {
        const q = add(WF, [dx, dy]); glow(q, r * 2.2, gcol, 0.45 * op);
        mark(q, r, mix(gcol, '#fff', 0.55), (k + ii) % 6, 1.4, { op });
      }
    }
  }
  return f;
}

const CONCEPTS = [['porter', 7120], ['hermit', 7121], ['ward', 7122], ['scribe', 7123], ['glass', 7124], ['stars', 7125]];
module.exports = {
  heroes: CONCEPTS.map(([c, seed]) => ({ key: `el_${c}`, name: c, tier: 'human', w: 600, h: 820, flip: false, build: () => concept(c, seed) })),
  concept,
};
