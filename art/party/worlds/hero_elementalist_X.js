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
const { sign, COURSES, split: splitB, side: sideB } = require('../dirAC');
const { glyph, fireSign, scorch } = require('./hero_paths_A');
const F3 = require('./kit_flesh3');   // the newest sleeve (2026-12-23)
const T2 = require('./kit_touch2');   // second-look modelling (2026-12-22)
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
  const EF = CA ? [372, 398] : R([350, 425]), WF = CA ? [453, 374] : R([396, 416]);   // catalyst: the far elbow carried forward of the chest, so his upper arm shows
  const AF = [356, 752], AN = [214, 754], KF = c === 'ward' ? [354, 622] : [326, 628], KN = c === 'ward' ? [221, 630] : [228, 630],   // (the living ward stands on his rear leg, the leading knee bent, 2026-12-22)
    HF = S.at(0.3, 1.0), HN = S.at(-0.2, 1.0);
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
  // the bracer the charge runs through (redrawn 2026-12-23): a hide cuff laced over the sleeve, so cloth shows at both its ends;
  // brass hoops that wrap the round of the arm; copper wire wound between them, each turn lit on top and lost in shade below.
  // w0, w1: half widths at t0 and t1
  const bracer = (a, b, t0, t1, w0, w1, turns) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), W = t => w0 + (w1 - w0) * (t - t0) / (t1 - t0), P = (t, x) => lp(a, b, t + 3.2 / L * (1 - x * x), W(t) * x), ring = (t, k = 1) => [-1, -0.6, 0, 0.6, 1].map(x => P(t, x * k));
    const lit = (() => { const n = sub(lp(a, b, 0.5, 1), lp(a, b, 0.5, 0)); return n[0] * -0.6 + n[1] * -0.8 > 0 ? 1 : -1; })(), tw = 5 / L;
    const cuff = [P(t0 - tw, 1.12), P(t0 + tw, 1.0), P(t1 - tw, 1.0), P(t1 + tw, 1.14), P(t1 + tw, 0.4), P(t1 + tw, -0.4), P(t1 + tw, -1.14), P(t1 - tw, -1.0), P(t0 + tw, -1.0), P(t0 - tw, -1.12), P(t0 - tw, -0.4), P(t0 - tw, 0.4)];
    f.part(cuff, { fill: '#4a3222', shade: 0.3, maxShade: 6, inkW: 1.6, inkHeavy: 2.8, tex: T('mottle'), texOp: 0.35, castOp: 0.5, k: 0.8 });
    T2.clipTo(f, cuff, () => {
      const a0 = t0 + tw * 1.7, a1 = t1 - tw * 1.7;
      f.flat([...ring(a0, 1.05), ...ring(a1, 1.05).reverse()], '#54290f');
      for (let k = 0; k < turns; k++) { const t = a0 + (a1 - a0) * (k + 0.5) / turns, h = (a1 - a0) / turns * L; const r = [-1.05, -0.6, 0, 0.6, 1.05].map(x => P(t + 0.012 * x, x)); f.line(r, h * 0.78, '#8a4c24'); f.line(r.slice(lit > 0 ? 2 : 0, lit > 0 ? 5 : 3), h * 0.44, '#d08a50'); f.line([P(t + 0.004 * lit, lit * 0.36), P(t + 0.008 * lit, lit * 0.7)], h * 0.26, '#ffd8a4'); }
      T2.plane(f, [P(t0 - tw, -lit * 0.34), P(t1 + tw, -lit * 0.3), P(t1 + tw, -lit * 1.4), P(t0 - tw, -lit * 1.4)], '#160c0c', 0.46);
    });
    for (const [t, o2] of [[t0 + tw * 0.6, 1.08], [t1 - tw * 0.6, 1.09]]) { const r = ring(t, o2); f.line(r, 6.4, INK); f.line(r, 4.2, '#8c6a30'); f.line(r.slice(lit > 0 ? 2 : 0, lit > 0 ? 5 : 3).map(q => add(q, [-0.4, -0.7])), 1.7, '#ecca7c'); }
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
  const written = far => ({ pu, pv, h }) => {   // the wards wound up the arm like a lashing, each course in its own ink, the one he is casting lit
    const LU = E.len(sub(EN, SN)), LF = E.len(sub(WN, EN)), K = [ink6[0], '#5f88a8', '#b08a24', ink6[3], '#6a862c', '#5a3470'];
    if (!far) T2.inkBand(f, pu, 0.42, h[1] * 0.98, 0.1, K[5], { slant: 0.22 });
    T2.inkBand(f, pu, far ? 0.6 : 0.66, h[1] * 0.86, 0.085, K[2], { slant: 0.2 }); T2.inkMark(f, pu, 0.58, h[1], 0.1, 5, 4, K[4], LU);
    T2.inkBand(f, pv, 0.16, h[3] * 1.0, 0.1, K[4], { slant: -0.16 }); T2.inkMark(f, pv, 0.36, h[3], -0.1, 6, far ? 0 : 3, far ? K[0] : K[3], LF);
    T2.inkBand(f, pv, 0.46, h[3] * 0.84, 0.1, far ? K[0] : K[3], { slant: -0.16 }); T2.inkBand(f, pv, 0.68, h[3] * 0.62, 0.1, mix(gcol, '#4a1c10', 0.45), { slant: -0.16, lit: gcol, op: 0.75 });
    f.flat([pv(0.86, h[4] * 1.2), pv(1.1, h[4] * 1.3), pv(1.1, -h[4] * 1.3), pv(0.84, -h[4] * 1.2)], '#2f4f8f', { op: 0.3 });
  };
  if (c === 'ward') T2.bareArm(f, SF, EF, WF, [38, 34, 26, 31, 16], mix(skinL, '#3a2438', 0.14), ['upperarm_f', 'forearm_f'], splitB, sideB, { swell: true, after: written(true) });
  else f.part(limb(SF, EF, 36, 30), { fill: c === 'porter' ? '#3a3128' : c === 'scribe' ? '#3e3028' : c === 'hermit' ? '#6a5e4c' : woolD, tex: T('weave') });

  // ================================================================ 3. feet and legs
  f.bone('foot_f');
  { const i0 = f.out.length; B.boot(f, AF, 1, 44, c === 'hermit' ? '#6a5a46' : '#3d2d1f', { shaft: 0.3, toe: 1.15, strap: true });
    T2.footWear(f, AF, 44, '#3d2d1f', { toe: 1.15 });
    if (c === 'scribe') { const g = f.out.splice(i0).join(''), tx = AF[0] + 44 * 1.1; f.raw(`<g transform="rotate(24 ${tx} 788)">${g}</g>`); } }
  f.bone('foot_n');
  B.boot(f, AN, 1, 44, c === 'hermit' ? '#5e4e3c' : '#35271b', { shaft: 0.3, toe: 1.15 });
  T2.footWear(f, AN, 44, '#35271b', { toe: 1.15 });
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
      if (c === 'ward') {   // wide linen-and-wool breeches: one garment with a seat and hips in it, the rear leg bearing him, the leading knee pushed forward in its cloth
        f.bone(hb); const bc = hb === 'thigh_f' ? '#54463a' : '#665644', F = (l, w) => T2.fold(f, l, w, bc), lt = mix(bc, '#fff3d8', 0.36), fr = hb === 'thigh_f';
        const lg = fr ? [[288, 462], [328, 464], [342, 500], [358, 546], [374, 590], [380, 618], [374, 640], [366, 652], [352, 657], [336, 655], [327, 642], [321, 612], [308, 580], [290, 552], [272, 520]]
          : [[212, 462], [200, 488], [194, 516], [198, 548], [195, 584], [190, 616], [194, 642], [203, 657], [222, 662], [240, 658], [249, 644], [255, 614], [266, 582], [282, 552], [296, 520], [298, 464]];
        f.part(lg, { fill: bc, tex: T('weave'), texOp: 0.5, shade: 0.3, maxShade: 15, k: 0.9 });
        T2.clipTo(f, lg, () => { if (fr) {
            T2.plane(f, [[316, 500], [334, 534], [350, 578], [358, 612], [344, 620], [332, 588], [314, 552], [304, 520]], lt, 0.34); T2.plane(f, [[340, 596], [358, 594], [370, 612], [366, 630], [350, 632], [340, 618]], lt, 0.42);   // thigh, and the kneecap under the cloth
            F([[322, 478], [312, 514], [292, 548]], 6); F([[338, 504], [336, 544], [320, 582]], 6); F([[360, 556], [356, 584], [334, 606]], 5); F([[376, 632], [358, 640], [332, 632]], 6); F([[322, 616], [338, 624], [348, 622]], 4.6);
          } else {
            T2.plane(f, [[212, 478], [226, 482], [230, 524], [220, 566], [212, 610], [202, 612], [204, 570], [204, 520]], lt, 0.36);
            F([[212, 520], [236, 534], [270, 528]], 6); F([[200, 548], [224, 566], [262, 564]], 6.4); F([[262, 584], [240, 604], [206, 608]], 6); F([[196, 618], [214, 634], [244, 634]], 6.6); F([[252, 622], [240, 642], [216, 648]], 5);
          }
          for (const x of fr ? [336, 344, 353, 362] : [204, 213, 222, 232, 241]) f.stroke([[x, 660], [x + (fr ? -1 : 1), 646], [x + (fr ? -3 : 2), 632 + (x % 3) * 4]], 3, mix(bc, '#0c0810', 0.6), { op: 0.8 }); });   // gathered into the knee band
        { const b = fr ? [[331, 648], [352, 655], [371, 647], [372, 657], [352, 665], [331, 658]] : [[196, 650], [221, 659], [246, 650], [246, 660], [221, 669], [196, 660]]; f.part(b, { fill: fr ? '#cfc2a2' : '#43362a', shade: 0.35, maxShade: 4, inkW: 1.3, inkHeavy: 2, tex: T('weave'), texOp: 0.4 }); if (fr) for (let k = 0; k < 5; k++) f.line([[337 + k * 6.6, 653 + (k === 2 ? 2 : 0)], [339 + k * 6.6, 659 + (k === 2 ? 2 : 0)]], 1.3, ink6[k], { straight: true }); const q = fr ? [333, 655] : [198, 656]; for (const [dx, l] of [[-5, 20], [1, 15]]) { const tl = [q, add(q, [dx - 1, l * 0.5]), add(q, [dx, l])]; f.line(tl, 4.4, INK); f.line(tl, 2.6, fr ? '#cfc2a2' : '#5a4a3a'); } }   // the leading knee tied with a strip of written linen
        if (!fr) { T2.patch(f, [228, 596], -0.1, 24, 22, '#7c6c54', { tex: 'weave' });
          // the hips: the seat rounding behind, the belly of the cloth hung from the sash, a dark hollow at the fork
          f.bone('pelvis'); const hp = [[210, 448], [328, 446], [336, 478], [337, 498], [318, 508], [296, 516], [283, 546], [262, 530], [232, 522], [206, 520], [196, 500], [200, 472]], hc = '#665644';
          f.part(hp, { fill: hc, tex: T('weave'), texOp: 0.5, shade: 0.26, maxShade: 14, inkW: 0, inkHeavy: 0, cast: false, k: 0.9 });
          T2.clipTo(f, hp, () => { T2.plane(f, [[212, 462], [236, 466], [240, 492], [222, 508], [206, 500]], mix(hc, '#fff3d8', 0.36), 0.36); T2.plane(f, [[292, 474], [318, 474], [326, 494], [304, 502], [290, 494]], mix(hc, '#fff3d8', 0.36), 0.26); for (const l of [[[226, 450], [222, 474], [208, 498]], [[250, 452], [252, 480], [244, 508]], [[272, 452], [276, 488], [283, 530]], [[298, 452], [298, 482], [290, 512]], [[318, 452], [320, 474], [330, 494]]]) T2.fold(f, l, 5.4, hc); });
          f.line([[208, 450], [199, 474], [195, 500], [194, 520]], 2.2, INK); f.line([[327, 448], [336, 478], [342, 502]], 3.2, INK); f.stroke([[300, 510], [290, 524], [283, 548], [280, 560]], 3.4, INK); }
      }
      if (c === 'porter') {   // full breeches gathered at the knee
        f.bone(hb);
        const bc = c === 'porter' ? '#3e3a34' : '#5a4a3a';
        f.part([lp(H0, K0, -0.1, 30), lp(H0, K0, 0.5, 32), lp(H0, K0, 0.95, 26), lp(H0, K0, 1.12, 20), lp(H0, K0, 1.12, -18), lp(H0, K0, 0.95, -24), lp(H0, K0, 0.5, -28), lp(H0, K0, -0.1, -28)], { fill: bc, tex: T('weave'), texOp: 0.5, shade: 0.3, k: 0.8 });
        T2.thighCloth(f, H0, lp(H0, K0, 1.05), 58, 44, bc, { seam: false, patch: c === 'ward' && hb === 'thigh_n' ? [0.72, 0.12, '#6e6250'] : null });
        for (const u of [-16, -8, 1, 10, 18]) T2.fold(f, [lp(H0, K0, 1.07, u), lp(H0, K0, 0.99, u * 1.12), lp(H0, K0, 0.9, u * 1.2 + 2)], 3, bc);   // gathered into the knee band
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
    if (c === 'stars') T2.skirtForm(f, robe, [208, 330, S.at(0, 0.86)[1]], [352, 632], 746, wool);   // a man walking under it
    else for (const [a, b2, c2] of [[[300, 520], [320, 640], [312, 740]], [[250, 540], [232, 650], [236, 740]], [[350, 560], [378, 660], [386, 740]], [[205, 600], [198, 700], [192, 750]]]) f.line([a, b2, c2].map(hp), 1.5, INK, { op: 0.65 });
    if (c === 'hermit') {   // patches sewn over the worn places, each a different cloth
      for (const [q, w, h, col] of [[[220, 520], 34, 30, '#7a6e58'], [[330, 590], 30, 24, '#5a4a3a'], [[262, 600], 26, 30, '#6e5a44'], [[372, 520], 24, 22, '#5e5648']]) {
        const pp = [add(q, [-w / 2, -h / 2]), add(q, [w / 2, -h / 2 + 2]), add(q, [w / 2 - 2, h / 2]), add(q, [-w / 2 + 1, h / 2 - 1])];
        f.part(pp, { fill: col, tex: T('weave'), texOp: 0.6, shade: 0.25, inkW: 1, cast: false, sharp: true });
        f.stitches(pp.concat([pp[0]]).map(z => lerp(z, q, 0.14)), '#b8a888', 0.9);
      }
    }
    if (c === 'stars') {   // the hem's sigil band (base robe)
      T2.clipTo(f, robe, () => { f.flat([[150, 710, 1], [430, 694, 1], [430, 734, 1], [150, 748, 1]], '#2a2018', { op: 0.35 }); for (let i = 0; i < 24; i++) { const q = [290 + f.r() * 120, 712 + f.r() * 44], z = 0.8 + f.r() * 1.8; f.flat(ell(q, z * 1.3, z, f.r() * 3, 6), i % 3 ? '#3e2e1c' : '#6a563a', { op: 0.7 }); } });
      T2.hemRings(f, robe, ink6);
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
    const cas = f.part([...S.shape(cp).slice(0, 5), S.at(0.9, 1.06), [412, 600], [418, 690, 1], [380, 700], [330, 694, 1], [300, 706], [272, 700], [250, 708, 1], [226, 696], [204, 704], [180, 696, 1], [176, 610], S.at(-0.9, 1.06), ...S.shape(cp).slice(5)], { fill: '#3a3128', tex: T('weave'), texOp: 0.5, shade: 0.3 });   // the cassock, darkest
    const V3 = require('./kit_vessel2'), cW = V3.dye('#443a2f'), jW = V3.dye('#7a5838');
    { const F = (l, w, q) => V3.fold(f, l, w, cW, q); T2.clipTo(f, cas, () => { F([[204, 630], [198, 668], [192, 712]], 11, { open: 1 }); F([[236, 636], [232, 672], [226, 712]], 13, { open: 1 }); F([[268, 630], [274, 670], [284, 714]], 14, { open: 1 }); F([[318, 636], [316, 670], [312, 712]], 10, { open: 1 }); }); }
    const jp = [[-0.02, 0.4, 0.36], [0.1, 0.72, 0.56], [0.3, 0.76, 0.78], [0.6, 0.7, 0.76], [0.92, 0.84, 0.82]];
    const jk = [...S.shape(jp).slice(0, 5), S.at(0.9, 1.06), [414, 590], [420, 640, 1], [390, 646], [360, 640, 1], [332, 650], [306, 640], [290, 656, 1], [266, 638], [250, 634], [236, 652, 1], [214, 642], [198, 654], [174, 636, 1], [174, 588], [178, 530], S.at(-0.9, 1.06), ...S.shape(jp).slice(5)];
    f.part(jk, { fill: '#7a5838', tex: T('mottle'), texOp: 0.45, shade: 0.32 });
    // (its falls are drawn below, over the thigh)
    f.line([S.at(-0.66, 0.1), S.at(-0.72, 0.5), S.at(-0.8, 0.9)], 1.4, '#8a6a4a', { op: 0.55 });   // the lit back
    T2.clipTo(f, jk, () => {   // the skirt swelling over the hip, its pleats running up into the belt
      // hung from hip and belt over the leg that bears him: the thigh and knee push the hide out, heavy falls of unlike width
      // drop from belt, hip and knee, and the hem turns to show its dark inside
      const F = (l, w, q) => V3.fold(f, l, w, jW, q);
      T2.plane(f, [[238, 488], [262, 484], [282, 516], [292, 560], [288, 590], [268, 596], [254, 566], [244, 528]], '#c89c6c', 0.3); T2.plane(f, [[266, 556], [286, 552], [296, 574], [288, 594], [270, 594]], '#d8ac7c', 0.2);
      T2.plane(f, [[184, 486], [202, 490], [196, 530], [190, 580], [178, 590], [174, 540]], '#c89c6c', 0.3);
      F([[216, 470], [200, 520], [192, 580], [198, 664]], 15, { open: 1 }); F([[236, 478], [232, 530], [218, 590], [222, 664]], 19, { open: 1 }); F([[262, 590], [248, 620], [250, 662]], 13, { open: 1 }); F([[290, 588], [296, 620], [304, 662]], 15, { open: 1 });
      F([[284, 474], [304, 520], [310, 570]], 11, { op: 0.9 }); F([[318, 480], [326, 550], [320, 660]], 12, { open: 1 });
      F([[252, 474], [256, 492], [266, 508]], 6, { op: 0.8 }); F([[200, 474], [190, 494], [184, 520]], 7, { op: 0.8 }); F([[300, 470], [310, 484], [322, 506]], 6, { op: 0.7 });
      for (const l of [[[174, 638], [198, 655], [214, 643], [236, 653]], [[250, 635], [266, 639], [290, 657], [306, 641]]]) f.stroke(l.map(q => add(q, [0, -3])), 4, '#24140a', { op: 0.7 });
    });
    f.stitches([S.at(-0.2, 0.0), S.at(-0.3, 0.5), S.at(-0.36, 0.96)], '#2a1a10', 0.9);
    for (const u of [-0.5, -0.36, -0.22, -0.06, 0.1]) { f.flat([S.at(u, 0.5), S.at(u + 0.06, 0.5), S.at(u + 0.07, 0.8), S.at(u - 0.01, 0.8)], '#2a1a0e', { op: 0.28 }); f.line([S.at(u + 0.07, 0.52), S.at(u + 0.08, 0.8)], 1.1, '#b08a62', { op: 0.45 }); }   // pleats carried up from the waist
    for (const v of [0.2, 0.36]) f.stroke([S.at(-0.8, v), S.at(-0.6, v + 0.03), S.at(-0.4, v)], 1.6, '#2a1a0e');   // dents pressed in by the frame and its strap
    f.part([S.at(0.38, -0.08), S.at(0.0, -0.14), S.at(-0.38, -0.1), S.at(-0.4, 0.0), S.at(0.0, -0.04), S.at(0.4, 0.02)], { fill: '#4a3626', tex: T('mottle'), shade: 0.3, inkW: 1 });   // its standing collar
    // the pack frame's harness over the jerkin, under the apron's bib straps
    // one harness: from the frame's head over the shoulder (drawn with the yoke, below), under the arm, and back round the
    // ribs to the foot of the frame, where it is buckled; the coat is dragged into folds where it bites
    for (const l of [[[258, 366], [252, 378], [250, 388]], [[284, 358], [280, 370], [278, 380]], [[238, 412], [240, 402], [246, 394]], [[268, 404], [266, 394], [270, 386]], [[222, 392], [226, 400], [226, 406]]]) T2.fold(f, l, 5, '#7a5838');
    T2.hideBand(f, [[320, 366], [292, 376], [252, 392], [198, 414]], 8.5, { buckle: 0.52 });
    { const q = [199, 413]; f.part(ell(q, 7, 7, 0, 12), { fill: '#6e6a62', shade: 0.4, maxShade: 3, inkW: 1.5, cast: false }); f.flat(ell(q, 3, 3, 0, 8), INK); }   // the iron ring on the lower rail
    for (const q of [S.at(0.22, 0.24)]) { f.part([add(q, [-6, -7]), add(q, [6, -7]), add(q, [6, 7]), add(q, [-6, 7])], { fill: '#8a8a80', shade: 0.4, inkW: 1.1, cast: false, sharp: true }); f.line([add(q, [-3, 0]), add(q, [3, 0])], 1.4, INK, { straight: true }); }
    // the bib apron: thick scorched leather from the breast to below the knee, hung from a neck strap, tied at the waist
    f.bone('torso');
    const ap = [S.at(0.5, 0.06), S.at(0.8, 0.04), S.at(0.86, 0.4), S.at(0.84, 0.8), [416, 580], [422, 660, 1], [384, 672], [344, 664, 1], [330, 600], S.at(0.42, 0.82), S.at(0.44, 0.4)];
    f.part(ap, { fill: '#2e2420', tex: T('mottle'), texOp: 0.5, shade: 0.3, k: 0.7 });   // near-black, burned
    f.line([S.at(0.5, 0.06), S.at(0.3, -0.12), S.at(-0.1, -0.16)], 2.6, '#3a2618');   // its neck strap
    for (const l of [[S.at(0.79, 0.08), S.at(0.84, 0.4), S.at(0.82, 0.8), [414, 584], [419, 654]]]) { f.line(l, 3, '#6a5a4c', { op: 0.4 }); f.line(l, 1.2, '#a89a8a', { op: 0.7 }); }   // its lit edge, on its own outline
    for (let k = 0; k < 9; k++) f.rivet(k < 4 ? S.at(0.48 + 0.01 * k, 0.12 + k * 0.2) : lerp([334, 600], [348, 662], (k - 4) / 4), 2.6, '#e0c068');   // a row of brass studs down its edge
    T2.clipTo(f, ap, () => {   // the apron over the forward thigh: stiff hide breaking in a few big creases, patched, scorched from its hem up
      T2.soft(f, [[372, 520], [396, 570], [404, 628]], 14, '#8a6e58', 0.3);
      for (const l of [[[344, 500], [372, 540], [404, 556]], [[340, 560], [352, 610], [356, 664]], [[386, 566], [388, 620], [394, 668]]]) T2.fold(f, l, 5, '#3a2e28', { lit: 0.3 });
      T2.soft(f, [[336, 668], [368, 672], [424, 660]], 30, '#0c0806', 0.7);   // blackened from the hem up
      for (let k = 0; k < 9; k++) { const q = [340 + k * 9.5, 668 - (k % 3)]; f.stroke([q, add(q, [(f.r() - 0.5) * 5, -10]), add(q, [(f.r() - 0.5) * 8, -20 - f.r() * 14])], 3.4, '#0e0a08', { op: 0.7 }); }
    });
    T2.patch(f, [370, 606], -0.12, 26, 24, '#6a4a32', { thread: '#c08a50' });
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
    // the trunk turned three-quarter: breast, arch of the ribs, hollow belly, each a plane with an edge; the far side in shade
    { const lt = mix(skinL, '#fff6e6', 0.55), dk = mix(skinL, '#5a2c30', 0.62), dd = mix(skinL, '#3a1820', 0.68), Q = (u, v) => S.at(u, v);
      T2.clipTo(f, S.shape(tp), () => {
        T2.plane(f, [Q(0.46, 0.0), Q(0.8, 0.0), Q(0.8, 1), Q(0.44, 1), Q(0.41, 0.8), Q(0.45, 0.66), Q(0.41, 0.52), Q(0.46, 0.36), Q(0.42, 0.2)], dk, 0.72);   // all that turns away past the breastbone
        T2.plane(f, [Q(-0.1, 0.3), Q(0.05, 0.3), Q(0.07, 0.5), Q(0.03, 0.66), Q(0.08, 0.78), Q(0.05, 1), Q(-0.1, 1)], dk, 0.66);   // the flank, under the jerkin's edge
        T2.plane(f, [Q(0.02, 0.42), Q(0.2, 0.455), Q(0.34, 0.42), Q(0.46, 0.38), Q(0.47, 0.42), Q(0.34, 0.47), Q(0.2, 0.5), Q(0.02, 0.47)], dk, 0.8); f.stroke([Q(0.0, 0.41), Q(0.18, 0.45), Q(0.31, 0.425), Q(0.45, 0.38)], 2.2, dd, { op: 0.85 });   // the breast's lower edge
        T2.plane(f, [Q(0.3, 0.545), Q(0.4, 0.6), Q(0.46, 0.7), Q(0.42, 0.79), Q(0.3, 0.8), Q(0.16, 0.79), Q(0.09, 0.71), Q(0.19, 0.62)], dk, 0.5);   // the belly, drawn in under the arch
        f.stroke([Q(0.3, 0.535), Q(0.19, 0.61), Q(0.09, 0.705), Q(0.03, 0.74)], 3.2, dd, { op: 0.95 }); f.stroke([Q(0.3, 0.535), Q(0.4, 0.595), Q(0.47, 0.69)], 2, dd, { op: 0.8 });   // the arch itself
        f.line([Q(0.27, 0.53), Q(0.17, 0.595), Q(0.07, 0.68)], 1.5, lt, { op: 0.8 });
        for (const v of [0.5, 0.57, 0.64]) { f.stroke([Q(0.0, v + 0.055), Q(0.1, v + 0.035), Q(0.17 - (v - 0.5) * 0.7, v)], 2.4, dd, { op: 0.8 }); f.line([Q(0.01, v + 0.035), Q(0.1, v + 0.015)], 1.1, lt, { op: 0.6 }); }   // ribs wrapping the near side
        f.stroke([Q(0.31, 0.6), Q(0.335, 0.7), Q(0.32, 0.8)], 2.1, dd, { op: 0.75 }); f.stroke([Q(0.16, 0.715), Q(0.25, 0.74), Q(0.32, 0.73)], 2.1, dd, { op: 0.75 });   // the middle line, a crease across
        f.flat(ell(Q(0.325, 0.755), 2.2, 3.2, 0.1, 8), dd, { op: 0.9 });
      }); }
    // the great seal on the breastbone, the chest turned 35 deg so it sits near the front edge and its far half narrows
    seal(S.at(0.3, 0.6), 22, 0.74);
    // lines of script laid along the ribs, curving round the side and crowding as the trunk turns away
    for (const [v, i] of [[0.66, 3], [0.74, 4]]) {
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
    // its far front, hanging from the far shoulder down the edge of the chest into the sash: hide without, a fleece edge within
    { const ff = [S.at(0.36, -0.04), S.at(0.52, 0.0), S.at(0.7, 0.12), S.at(0.76, 0.3), S.at(0.68, 0.56), S.at(0.68, 0.84), S.at(0.5, 0.86), S.at(0.5, 0.58), S.at(0.52, 0.32), S.at(0.4, 0.12)], hc = '#4a3626';
      f.part(ff, { fill: hc, tex: T('mottle'), texOp: 0.45, shade: 0.34, maxShade: 9, k: 0.9 }); T2.clipTo(f, ff, () => { T2.fold(f, [S.at(0.58, 0.04), S.at(0.65, 0.3), S.at(0.6, 0.6)], 4.4, hc); T2.fold(f, [S.at(0.62, 0.6), S.at(0.58, 0.72), S.at(0.6, 0.86)], 4, hc); });
      const ed = [S.at(0.37, -0.02), S.at(0.42, 0.13), S.at(0.52, 0.32), S.at(0.5, 0.58), S.at(0.5, 0.84)]; for (let k = 0; k < 26; k++) { const t = k / 25 * 4, i = Math.min(3, Math.floor(t)), q = lerp(ed[i], ed[i + 1], t - i), e = add(q, [((k * 7) % 5) - 3.5, 3 + (k * 5) % 3]); f.line([q, e], 3.8, INK); } for (let k = 0; k < 26; k++) { const t = k / 25 * 4, i = Math.min(3, Math.floor(t)), q = lerp(ed[i], ed[i + 1], t - i), e = add(q, [((k * 7) % 5) - 3.5, 3 + (k * 5) % 3]); f.line([q, e], 2.3, k % 3 ? '#a8987a' : '#c8b896'); } }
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
      T2.clipTo(f, mant, () => {   // heavy felt falling from the shoulders in deep pipes
        T2.soft(f, [S.at(-0.62, 0.06), [198, 380], [184, 520], [172, 700]], 20, '#50526e', 0.36);
        for (const [l, w] of [[[S.at(-0.5, 0.0), [214, 400], [200, 560], [190, 768]], 8], [[S.at(-0.2, 0.0), [244, 420], [232, 600], [226, 768]], 9], [[S.at(0.1, 0.02), [276, 430], [264, 600], [262, 766]], 9], [[S.at(-0.8, 0.2), [184, 440], [168, 600], [158, 768]], 7], [[[296, 440], [286, 600], [290, 760]], 7]]) T2.fold(f, l, w, mC, { lit: 0.2 });
      });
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
    // the sash: a long cloth wound twice round the waist, dipping in front, cut square where it turns out of sight, tied
    // over the near hip with its two ends hanging. It holds the jerkin shut against his back and the breeches up
    const up = u => 0.79 + 0.028 * (1 - (u * u) / 0.5), sP = (u, k) => S.at(u, up(u) + k * 0.15), us = [-0.71, -0.45, -0.15, 0.15, 0.42, 0.67];
    const sash = [...us.map((u, i) => [...sP(u, 0), i % 5 ? 0 : 1]), ...us.slice().reverse().map((u, i) => [...sP(u, 1), i % 5 ? 0 : 1])];
    f.part(sash, { fill: beltC, shade: 0.3, maxShade: 11, tex: T('weave'), texOp: 0.45, k: 0.9 });
    T2.clipTo(f, sash, () => { const lt = mix(beltC, '#fff0e0', 0.4), dk = mix(beltC, '#0c0612', 0.65);
      T2.plane(f, [sP(-0.6, 0.06), sP(-0.2, 0.06), sP(0.2, 0.08), sP(0.1, 0.26), sP(-0.25, 0.3), sP(-0.58, 0.28)], lt, 0.4); T2.plane(f, [sP(-0.6, 0.56), sP(-0.25, 0.6), sP(0.06, 0.6), sP(0.0, 0.74), sP(-0.3, 0.78), sP(-0.58, 0.74)], lt, 0.32);
      f.flat([sP(0.5, -0.1), sP(0.75, -0.1), sP(0.75, 1.1), sP(0.44, 1.1)], dk, { op: 0.45 }); f.flat([sP(-0.8, -0.1), sP(-0.62, -0.1), sP(-0.6, 1.1), sP(-0.8, 1.1)], dk, { op: 0.4 });   // turning away at both sides
      f.stroke([sP(-0.75, 0.46), sP(-0.3, 0.5), sP(0.1, 0.52), sP(0.33, 0.42)], 3.2, dk, { op: 0.9 }); f.line([sP(-0.75, 0.44), sP(-0.3, 0.48), sP(0.1, 0.5), sP(0.33, 0.4)], 1.5, INK);   // where the second turn lies over the first
      for (const l of [[[-0.55, 0.2], [-0.2, 0.32], [0.3, 0.3]], [[-0.7, 0.72], [-0.3, 0.86], [0.1, 0.84]], [[-0.2, 0.66], [0.1, 0.66], [0.32, 0.5]], [[0.67, 0.2], [0.52, 0.34], [0.36, 0.44]], [[0.67, 0.75], [0.52, 0.62], [0.38, 0.52]]]) f.stroke(l.map(([u, k]) => sP(u, k)), 2.2, dk, { op: 0.8 }); });   // creases drawn in to the knot
    const kn = sP(0.34, 0.46);
    for (const [dx, len, w] of [[13, 40, 5.4], [-3, 58, 6.6]]) { const a = add(kn, [0, 4]), b = add(kn, [dx * 0.5, len * 0.5]), e = add(kn, [dx, len]), tl = [add(a, [-w * 0.5, 0]), add(b, [-w * 0.8, 0]), [...add(e, [-w, -3]), 1], add(e, [-w * 0.3, 2]), [...add(e, [w, 1]), 1], add(b, [w * 0.8, 2]), add(a, [w * 0.5, 0])];
      f.part(tl, { fill: mix(beltC, '#000', dx > 0 ? 0.2 : 0.02), shade: 0.36, maxShade: 5, inkW: 1.3, inkHeavy: 2.2, tex: T('weave'), texOp: 0.45 }); f.stroke([add(a, [0, 6]), add(b, [1, 0]), add(e, [0, -8])], 1.6, mix(beltC, '#0c0612', 0.65), { op: 0.8 }); for (let k = -2; k < 3; k++) f.line([add(e, [k * w * 0.36, 0]), add(e, [k * w * 0.4, 5])], 1, INK, { op: 0.8 }); }
    f.part([[-9, -5], [-2, -9], [7, -7], [10, 1], [6, 8], [-3, 9], [-9, 5]].map(q => add(kn, q)), { fill: mix(beltC, '#fff', 0.06), shade: 0.36, maxShade: 6, inkW: 1.5, inkHeavy: 2.4, tex: T('weave'), texOp: 0.4 }); f.stroke([add(kn, [-6, -3]), add(kn, [0, 1]), add(kn, [7, 5])], 1.8, INK, { op: 0.85 }); f.line([add(kn, [-4, -5]), add(kn, [4, -4])], 1.4, mix(beltC, '#fff0e0', 0.45), { op: 0.7 });
  } else f.part(belt.map((q, i) => (i === 0 || i === 4 || i === 5 || i === 9) ? [...q, 1] : q), { fill: beltC, shade: 0.4, tex: T('hatch'), texOp: 0.4, k: 0.6 });
  if (c === 'porter' || c === 'scribe') { const bq = S.at(0.5, 0.82); f.part([add(bq, [-6, -7]), add(bq, [6, -7]), add(bq, [6, 7]), add(bq, [-6, 7])], { fill: '#8a8a80', shade: 0.3, inkW: 1, cast: false, sharp: true }); f.part([add(bq, [-3, -4]), add(bq, [3, -4]), add(bq, [3, 4]), add(bq, [-3, 4])], { fill: beltC, shade: 0.3, inkW: 0.8, cast: false, sharp: true }); }
  else if (c !== 'ward') for (let i = 0; i < 14; i++) f.line([S.at(-0.76 + i * 0.11, 0.785), S.at(-0.71 + i * 0.11, 0.85)], 1, INK, { op: 0.55, straight: true });
  rubric(c === 'stars' ? S.at(0.42, 0.84) : R([212, 468]));
  { const bq = c === 'stars' ? 0.56 : -0.28; f.line([S.at(bq, 0.85), S.at(bq + 0.02, 0.92)], 1.2, '#2b2119'); G.badge(f, S.at(bq + 0.02, 0.92), 10, '#74777b', -0.06); }
  astrolabe(c === 'ward' ? [326, 534] : c === 'porter' ? [300, 540] : c === 'scribe' ? [250, 560] : [296, c === 'hermit' ? 540 : 528], S.at(c === 'ward' ? 0.4 : 0.2, 0.84));   // hung near the hip, as belt gear was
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
  f.part(limb(S.at(0.15, -0.05), add(HC, [-6, 28]), 26, 24), { fill: neckC, shade: c === 'ward' ? 0.2 : 0.4 });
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
  if (c === 'ward' || c === 'porter') T2.litFace(f, cF, gcol);   // the sign lights what faces it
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
  const starHair = () => {   // long grey hair: strands following the skull, uneven ends over the shoulder
    for (let k = 0; k < 6; k++) { const u = -0.5 + k * 0.06, ln = 0.62 + (k % 3) * 0.1, l = [[u + 0.2, -0.36], [u - 0.02, 0.0], [u - 0.06 - (k % 2) * 0.03, ln]];   // clumped locks, each a tapering mass with a lit edge and a dark parting
      f.part(cF([[l[0][0] + 0.04, l[0][1]], [l[1][0] + 0.05, l[1][1]], l[2], [l[1][0] - 0.03, l[1][1]], [l[0][0] - 0.03, l[0][1]]]), { fill: k % 2 ? '#b4aea2' : '#a29c90', shade: 0.12, inkW: 0.7, cast: false, hatch: false });
      f.line(cF([l[0], l[1], l[2]].map(([x, y]) => [x + 0.02, y])), 0.9, '#d8d2c6', { op: 0.6 }); }
    f.line(cF([[0.06, 0.5], [0.04, 0.66], [0.0, 0.8]]), 1, '#9a948a', { op: 0.8 }); f.line(cF([[0.12, 0.5], [0.1, 0.68], [0.08, 0.78]]), 1, '#9a948a', { op: 0.8 });   // the thin beard's long strands
  };
  if (c === 'stars') starHair();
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
  // the charge-porter's near sleeve: one doublet sleeve from the yoke over the elbow and on under the bracer. It hangs from the shoulder in
  // two long drags that run down to the point of the elbow, is pinched once in the crook, and is gathered again where the bracer bites
  const porterSleeve = () => {
    const col = F3.pal('#75624c', { d: '#42352c', dd: '#1f1716', l: '#ad9470' }), u = E.norm(sub(SN, EN)), v = E.norm(sub(WN, EN)), bi = E.norm(add(u, v)), out = mul(bi, -1), nu = [-u[1], u[0]], nv = [-v[1], v[0]], su = nu[0] * out[0] + nu[1] * out[1] > 0 ? 1 : -1, sv = nv[0] * out[0] + nv[1] * out[1] > 0 ? 1 : -1;
    const U = (t, x) => add(lerp(SN, EN, t), mul(nu, su * x)), V = (t, x) => add(lerp(EN, WN, t), mul(nv, sv * x));
    const O = [U(-0.12, 20), U(0.1, 26), U(0.34, 24.5), U(0.58, 22), U(0.82, 19), add(EN, add(mul(out, 18.5), mul(u, 7))), add(EN, add(mul(out, 18), mul(v, 8))), V(0.2, 19), V(0.36, 18.5), V(0.5, 16)], I = [V(0.5, -15), V(0.36, -17), V(0.24, -16), [...add(EN, mul(bi, 17)), 1], U(0.76, -17.5), U(0.52, -22), U(0.28, -25), U(0.04, -24), U(-0.14, -17)], poly = [...O, ...I], r = 27;
    splitB(f, () => {
      f.part(poly, F3.cloth(f, col, { inkW: 0, inkHeavy: 0, shade: 0.12, maxShade: 6, hatch: false, texOp: 0.2 }));
      T2.clipTo(f, poly, () => {
        // the side turned from the light: one plane with an edge that swells over the muscle, darker again under the forearm
        T2.plane(f, [U(-0.2, -8), U(0.14, -9), U(0.4, -5), U(0.7, -8), U(0.98, -4), U(1.1, -40), U(-0.2, -40)], col.d, 0.75); T2.plane(f, [V(-0.06, 3), V(0.2, 5), V(0.54, 4), V(0.54, 30), V(-0.1, 30)], col.d, 0.85); T2.plane(f, [V(-0.02, 12), V(0.54, 11), V(0.54, 30), V(-0.1, 30)], col.dd, 0.45);
        T2.plane(f, [U(-0.1, 6), U(0.1, 20), U(0.36, 19), U(0.6, 16), U(0.5, 7), U(0.2, 3)], col.l, 0.42); T2.plane(f, [V(0.12, -13), V(0.36, -13), V(0.5, -11), V(0.5, -4), V(0.2, -4)], col.l, 0.4);
        const F = (l, w) => T2.fold(f, l, w, col.c, { lit: 0.26 });
        F([U(0.0, 12), U(0.4, 11), U(0.74, 13), add(EN, mul(out, 12))], 5); F([U(0.02, -6), U(0.34, -2), U(0.66, 5), U(0.94, 9)], 5.4); F([U(0.2, -22), U(0.42, -15), U(0.62, -8)], 4.4);
        f.stroke([add(EN, mul(bi, 17)), add(EN, add(mul(bi, 8), mul(v, 2))), add(EN, add(mul(out, 3), mul(v, 5)))], 4.2, col.dd, { op: 0.8 });
        for (const x of [-10, -3, 5, 12]) f.stroke([V(0.52, x * 0.9), V(0.38, x), V(0.26, x * 1.1)], 2.6, col.dd, { op: 0.7 });
        T2.plane(f, [add(EN, add(mul(out, 14), mul(u, 6))), add(EN, mul(out, 19)), add(EN, add(mul(out, 14), mul(v, 7))), add(EN, mul(out, 9))], col.l, 0.5);
        T2.plane(f, [V(0.3, -19), V(0.52, -18), V(0.52, -12.5), V(0.34, -13)], '#e08a3c', 0.5);   // the flame in his hand on the top of the sleeve
      });
      f.line(O, 3.1, INK); f.line(I, 1.9, INK);
    }, [['upperarm_n', sideB(EN, u, r)], ['forearm_n', sideB(EN, v, r)]]);
  };
  // the charge-porter's far forearm, whole down to the hand under the book: the sleeve comes out from behind the near elbow, the
  // bracer sits on it, and his bare wrist runs on into the heel of the hand (bookHand leaves its palm open there)
  const farWrist = () => {
    const sl = [lp(EF, WF, -0.3, 18), lp(EF, WF, 0.1, 16), lp(EF, WF, 0.36, 13), lp(EF, WF, 0.36, -13), lp(EF, WF, 0.1, -16), lp(EF, WF, -0.3, -18)]; f.part(sl, { fill: '#4a4036', tex: T('weave'), texOp: 0.4, shade: 0.34, maxShade: 8 });
    const top = [lp(EF, WF, 0.2, -11), lp(EF, WF, 0.5, -8), R([381, 408.5]), R([388, 408.5]), R([396, 407.5])], low = [R([396, 427]), R([388, 424.5]), R([380, 422]), lp(EF, WF, 0.5, 8), lp(EF, WF, 0.2, 11)], w = [...top, ...low];
    f.part(w, { fill: skin, shade: 0.42, maxShade: 7, inkW: 0, inkHeavy: 0, cast: false, tex: T('mottle'), texOp: 0.35 });
    T2.clipTo(f, w, () => { T2.plane(f, [lp(EF, WF, 0.4, -7), R([382, 409.5]), R([396, 409]), R([396, 414]), R([382, 413]), lp(EF, WF, 0.4, -1)], '#fff0d8', 0.26); f.line([R([381, 410]), R([384, 413]), R([383, 417])], 1.1, mix(skin, '#24140f', 0.55), { op: 0.7 }); for (const y of [415, 419]) f.line([R([376, y - 1]), R([390, y]), R([398, y - 0.5])], 1, mix(skin, '#24140f', 0.5), { op: 0.55 }); T2.plane(f, [lp(EF, WF, 0.36, 5), R([380, 419]), R([394, 421]), R([394, 430]), lp(EF, WF, 0.36, 14)], '#3a2030', 0.4); });
    f.line(top, 1.7, INK); f.line(low, 2.9, INK);
    bracer(EF, WF, -0.12, 0.28, 17.5, 15, 5);
  };
  f.bone('forearm_f');
  if (c === 'ward') veins(EF, WF, 1, 0.8);
  else if (CA) {
    bareFore(EF, WF, 3, 0);
    if (c === 'scribe') sleeveRoll(EF, WF, '#b4a88e');
    else f.line([lp(EF, WF, 0.0, 14), lp(EF, WF, 0.04, -12)], 1, mix(skinL, '#000', 0.3), { op: 0.5 });
  } else {
    const sc = c === 'porter' ? '#3a3128' : c === 'hermit' ? '#6a5e4c' : woolD;
    if (c === 'porter') farWrist();
    else { f.part(limb(EF, WF, 32, 24, { folds: [[0.3, 'q', 0.25]] }), { fill: sc, tex: T('weave') });
      f.part(limb(lp(EF, WF, 0.7), add(WF, [2, -1]), 18, 16), { fill: mix(skin, '#2f4f8f', 0.25), shade: 0.45, tex: T('mottle'), cast: false }); }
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
    if (c === 'porter') { hose([plateP([[0, 34]])[0], add(plateP([[0, 34]])[0], [6, 20]), lp(EF, WF, 0.2, 16)], 4.4); f.rivet(lp(EF, WF, 0.2, 16), 2, '#b8974e'); }
    if (c !== 'stars') grimoire();
    // the grimoire chained to the belt
    const st = R([388, 410]), hk = S.at(0.55, 0.82);
    const n = 9; if (c !== 'stars') for (let k = 0; k < n; k++) { const p0 = add(lerp(st, hk, k / n), [0, 14 * 4 * (k / n) * (1 - k / n)]), p1 = add(lerp(st, hk, (k + 1) / n), [0, 14 * 4 * ((k + 1) / n) * (1 - (k + 1) / n)]); if (k % 2) { f.line([p0, p1], 2.6, '#2a2a28', { straight: true }); f.line([p0, p1], 1.2, '#7a7a72', { straight: true }); } else { const e = ell(lerp(p0, p1, 0.5), 4, 2.4, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), 10); f.line(e.concat([e[0]]), 1.6, '#2a2a28'); } }
  }
  f.bone('hand_f');
  if (CA) T2.cupHand(f, q => add(WF, rot(mul(q, 0.9), -0.05)), mix(skinL, '#2f4f8f', 0.15), [ink6[5], ink6[4], ink6[3], ink6[2], ink6[1]], { open: 1, elbow: EF });
  else if (c === 'stars') B.grip(f, WF, EF, -1.38, 20, skin, { name: 'star-gazer staff' });
  else T2.bookHand(f, R, skin, [ink6[5], ink6[4], ink6[3], ink6[2]]);

  // ================================================================ 9. near arm, the sign
  const mantleFall = () => {
    f.bone('torso');
    const mC = '#2c2c3e', fall = [S.at(-0.66, -0.02), S.at(-0.4, -0.12), S.at(-0.04, -0.13), S.at(0.14, -0.02), S.at(0.15, 0.12), S.at(0.06, 0.24), S.at(0.0, 0.37), S.at(-0.14, 0.42), S.at(-0.3, 0.52), S.at(-0.5, 0.54), S.at(-0.72, 0.6), S.at(-0.84, 0.3)];
    f.part(fall, { fill: mC, tex: T('weave'), texOp: 0.45, k: 0.85, shade: 0.34, maxShade: 13 });
    T2.clipTo(f, fall, () => {
      T2.soft(f, [S.at(-0.56, 0.02), S.at(-0.3, 0.08), S.at(-0.12, 0.2)], 15, '#5c5e80', 0.4);
      for (const l of [[[-0.5, -0.06], [-0.58, 0.2], [-0.62, 0.56]], [[-0.3, -0.1], [-0.36, 0.18], [-0.38, 0.5]], [[-0.1, -0.1], [-0.12, 0.14], [-0.14, 0.38]]]) T2.fold(f, l.map(z => S.at(...z)), 5.4, mC, { lit: 0.26 });
      const hm = [S.at(-0.8, 0.52), S.at(-0.5, 0.47), S.at(-0.3, 0.455), S.at(-0.15, 0.36), S.at(-0.03, 0.31), S.at(0.1, 0.12), S.at(0.1, -0.02)]; f.line(hm, 3, '#1a1a24', { op: 0.8 }); f.line(hm, 1, '#b8a46a', { op: 0.8, dash: '5 3' });
      const cn = [S.at(-0.6, 0.12), S.at(-0.44, 0.26), S.at(-0.24, 0.2), S.at(-0.1, 0.3)]; f.line(cn, 0.8, '#a89c7a', { op: 0.6, straight: true }); cn.forEach((q, k) => { const z = k % 2 ? 2.6 : 3.4; for (const d of [[z, 0], [0, z]]) f.line([sub(q, d), add(q, d)], 1.2, k % 2 ? '#e8dcb0' : '#d8b860', { straight: true }); });
    });
    f.bone('head'); T2.clipTo(f, cF([[-1.4, 0.0, 1], [1, 0.0, 1], [1, 2, 1], [-1.4, 2, 1]]), starHair);   // his hair falls outside the mantle
    f.bone('upperarm_n');
  };
  f.bone('upperarm_n');
  if (c === 'ward') {   // the near arm: bare, whole from the shoulder, coming out through the jerkin's armhole
    T2.bareArm(f, SN, EN, WN, [54, 47, 34, 38, 18], skinL, ['upperarm_n', 'forearm_n'], splitB, sideB, { swell: true, after: written(false) });
    f.bone('torso'); const hide = '#5a4430', yk = [S.at(0.14, -0.13), S.at(-0.1, -0.16), S.at(-0.42, -0.1), S.at(-0.62, 0.04), S.at(-0.7, 0.24), lp(SN, EN, -0.1, 30), lp(SN, EN, 0.06, 27), lp(SN, EN, 0.17, 14), lp(SN, EN, 0.2, 0), lp(SN, EN, 0.17, -14), lp(SN, EN, 0.06, -26), S.at(0.12, 0.0)];
    f.part(yk, { fill: hide, tex: T('mottle'), texOp: 0.45, shade: 0.3, maxShade: 10, k: 0.85 });   // the jerkin's shoulder, lying over the head of the arm
    T2.clipTo(f, yk, () => { T2.plane(f, [S.at(-0.44, -0.06), S.at(-0.16, -0.1), S.at(-0.04, 0.0), S.at(-0.2, 0.08), S.at(-0.44, 0.08)], '#a07c56', 0.34); for (const l of [[S.at(-0.06, -0.13), S.at(-0.14, 0.02), S.at(-0.14, 0.14)], [S.at(-0.34, -0.1), S.at(-0.36, 0.06), S.at(-0.3, 0.2)], [S.at(-0.54, 0.0), S.at(-0.56, 0.12), S.at(-0.5, 0.26)]]) T2.fold(f, l, 5, hide); });
    { const e = [lp(SN, EN, -0.1, 30), lp(SN, EN, 0.06, 27), lp(SN, EN, 0.17, 14), lp(SN, EN, 0.2, 0), lp(SN, EN, 0.17, -14), lp(SN, EN, 0.06, -26)], ad = E.norm(sub(EN, SN)); f.line(e, 6.5, INK); f.line(e, 4, '#8a7a5c');   // fleece at the armhole, in locks that fall down the arm
      for (const row of [1, 0]) for (let k = 0; k < 30; k++) { const t = Math.min(4.99, k / 29 * 5), i = Math.min(4, Math.floor(t)), q = add(lerp(e[i], e[i + 1], t - i), mul(ad, row * 3 - 1)), l = 3.4 + f.r() * 5, d2 = rot(ad, (f.r() - 0.5) * 1.3), z = 2.2 + f.r() * 1.8; f.stroke([sub(q, mul(d2, 2)), add(q, mul(d2, l * 0.5)), add(q, mul(d2, l))], z + 1.5, '#3a2c1c'); f.stroke([sub(q, mul(d2, 2)), add(q, mul(d2, l * 0.5)), add(q, mul(d2, l - 1))], z, ['#a59574', '#8c7c5c', '#b8a884', '#7c6c50'][k % 4]); } }
    f.bone('upperarm_n');
  } else {
    const uc = c === 'porter' ? '#3a3128' : c === 'scribe' ? '#d8cfb8' : c === 'hermit' ? '#6a5e4c' : wool;
    if (c === 'porter') porterSleeve();   // a full doublet sleeve set in under the jerkin
    else if (c === 'stars') {   // the robe's sleeve hanging from the shoulder, the mantle's front fall lying over the head of it
      T2.drapedSleeve(f, SN, EN, 44, wool); mantleFall();
    } else f.part(limb(SN, EN, 40, 36, { p: [[0.5, 0.18, 0.2]], q: [[0.3, 0.1, 0.2]], folds: [[0.85, 'q', 0.3], [0.45, 'p', 0.2]] }), { fill: uc, tex: T('weave'), shade: c === 'scribe' ? 0.25 : undefined });
    if (c === 'scribe') {   // the coat's elbow sleeve over the shirt
      f.part([lp(SN, EN, -0.1, 23), lp(SN, EN, 0.5, 23), lp(SN, EN, 0.62, 21), lp(SN, EN, 0.62, -21), lp(SN, EN, 0.5, -22), lp(SN, EN, -0.12, -20)], { fill: '#3e3028', tex: T('weave'), shade: 0.3 });
      f.line([lp(SN, EN, 0.6, 21), lp(SN, EN, 0.62, -21)], 2, '#1e1612');
      slip(lp(SN, EN, 0.28, 0), 0.4, 5, false, 1); pin(lp(SN, EN, 0.24, -4));
    }
    if (c !== 'stars' && c !== 'porter') f.stroke([lp(SN, EN, 0.6, -14), lp(SN, EN, 0.72, -2), lp(SN, EN, 0.86, 8)], 2);
    if (c === 'porter') {
      f.bone('torso'); const hide = '#7a5838', yk = [S.at(0.1, -0.14), S.at(-0.16, -0.17), S.at(-0.44, -0.08), S.at(-0.6, 0.06), S.at(-0.6, 0.26), lp(SN, EN, 0.1, 31), lp(SN, EN, 0.24, 24), lp(SN, EN, 0.3, 4), lp(SN, EN, 0.27, -16), lp(SN, EN, 0.14, -29), S.at(0.14, 0.02)];
      f.part(yk, { fill: hide, tex: T('mottle'), texOp: 0.45, shade: 0.3, maxShade: 11, k: 0.85 });   // the jerkin's shoulder: one hide with the back, running down over the head of the sleeve
      T2.clipTo(f, yk, () => { T2.plane(f, [S.at(-0.4, -0.04), S.at(-0.14, -0.1), S.at(-0.02, 0.02), lp(SN, EN, 0.1, 4), lp(SN, EN, 0.02, 20)], '#b88c5e', 0.32); for (const l of [[S.at(-0.02, -0.14), lp(SN, EN, 0.0, -10), lp(SN, EN, 0.24, -8)], [S.at(-0.3, -0.12), lp(SN, EN, -0.02, 10), lp(SN, EN, 0.26, 12)], [S.at(-0.5, 0.0), S.at(-0.5, 0.14), lp(SN, EN, 0.16, 28)]]) T2.fold(f, l, 5, hide);
        const hm = [lp(SN, EN, 0.06, 29), lp(SN, EN, 0.2, 22), lp(SN, EN, 0.25, 4), lp(SN, EN, 0.22, -15), lp(SN, EN, 0.1, -26)]; f.stitches(hm, '#d8b888', 1); for (const q of hm.slice(1, 4)) f.rivet(add(q, [0, -6]), 2, '#c8a458'); });
      for (const l of [[[330, 276], [338, 270], [346, 276]], [[352, 296], [360, 292], [366, 300]], [[386, 288], [380, 296], [380, 306]], [[388, 310], [382, 314], [378, 322]]]) T2.fold(f, l, 4.4, hide);
      T2.hideBand(f, [[293, 240], [318, 252], [346, 268], [368, 288], [377, 312], [374, 338]], 9);
      { const q = [294, 240]; f.part(ell(q, 7, 7, 0, 12), { fill: '#6e6a62', shade: 0.4, maxShade: 3, inkW: 1.5, cast: false }); f.flat(ell(q, 3, 3, 0, 8), INK); }   // hooked to a ring on the top band
      f.bone('upperarm_n');
    }
    if (false) {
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
  if (c === 'ward') veins(EN, WN, 1, 0.84);
  else if (CA) {
    bareFore(EN, WN, 4, 1, true);
    if (c === 'scribe') sleeveRoll(EN, WN, '#d8cfb8');
  } else {
    const sc = c === 'porter' ? '#3a3128' : c === 'hermit' ? '#6a5e4c' : wool;
    if (c === 'porter') {
      // a fitted doublet sleeve to the wrist, the brass-banded bracer over it; the hose plugs into its fitting
      f.part(limb(lp(EN, WN, 0.84), WN, 20, 18), { fill: skin, shade: 0.42, maxShade: 6, tex: T('mottle'), texOp: 0.35, cast: false });
      bracer(EN, WN, 0.4, 0.78, 19, 15, 8);
      const fq = lp(EN, WN, 0.4, -17); f.part([add(fq, [-6, -6]), add(fq, [6, -6]), add(fq, [6, 6]), add(fq, [-6, 6])], { fill: '#8a6a3a', shade: 0.3, inkW: 1.1, cast: false, sharp: true }); f.rivet(fq, 2, '#d8bc70');
      // sparks jumping from the bracer to the stained fingers
      for (const [o, s2] of [[-4, 1], [6, -1]]) { const a = lp(EN, WN, 0.84, o), b = add(WN, [o * 0.5, -6]), l = [a, add(lerp(a, b, 0.35), [s2 * 5, -3]), add(lerp(a, b, 0.65), [-s2 * 4, 2]), b]; glowLine(l, 3.4, '#bfe4f4', 0.55); f.line(l, 0.9, '#f0fbff', { op: 0.9, straight: true }); }
      // the wire-bound leather hose: from the valve on the vessel, over the shoulder, down the arm to the fitting
      f.bone('upperarm_n');
      { const h0 = lp(SN, EN, 0.24, -20); hose([h0, lp(SN, EN, 0.5, -27), lp(SN, EN, 0.78, -26), add(fq, [-1, -2])], 4.6); f.part([add(h0, [-6, -7]), add(h0, [6, -5]), add(h0, [5, 5]), add(h0, [-7, 3])], { fill: '#a8823e', shade: 0.35, inkW: 1.3, cast: false, hatch: false, sharp: true }); f.rivet(fq, 2.2, '#b8974e'); }   // one hose, from a brass union at the shoulder straight down the front of the arm to the bracer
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
  T2.cupHand(f, q => add(WN, rot(q, CA ? -0.12 : c === 'stars' ? -0.2 : th)), CA ? skinL : skin, [ink6[0], ink6[1], ink6[2], ink6[3], ink6[4]], { lit: gcol, elbow: EN, open: CA ? 0.4 : c === 'stars' ? 0.8 : 0 });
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
