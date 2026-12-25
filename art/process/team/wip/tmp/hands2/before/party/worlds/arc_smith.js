// World V, the Arc-Smith, redrawn (2026-12-23). "It welds with its hammer. It welds with you, too." A journeyman, still young, lean and
// quick, caught at the top of the blow with the other hand out to hold the work still: us. The hammer's head has run down over its
// copper-bound haft and will not come off it; the storm sits on it. He has shoved the smoked glass up on his brow to see better.
// Built facing right, chest turned to us: near = his right. Near arm up and back over the shoulder, far hand reaching ahead. A long
// stride: near leg forward and bent, far leg driven straight behind. Layers: copper rod, far arm, far leg, trunk, near leg, apron,
// belt, head and mask, hammer, near arm. Bones as before.
'use strict';
const G = require('./kit_forge2'), FX = require('./kit_foefix');
const { E, INK, F2, F3, P, HOT, pal, clip } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig, norm } = E;
const GY = 788;

function arcSmith() {
  const f = new Fig(G.foeBase(505, { shadowTint: '#1a1518', mud: '#1a1412', grimeY: 720 }));
  const FL = (p, c, op) => f.flat(p, c, { op });
  const skin = pal('#c09a80', { d: '#76534a', dd: '#3a2527', l: '#ebccaa' }), far = pal('#8f7262', { d: '#553d39', dd: '#2b1d20', l: '#b9987e' }), hide = pal(P.hide.c, P.hide), glove = pal('#5c4231', { d: '#33231b', dd: '#17100d', l: '#8f6c4e' }), shirt = pal('#8b8576', { d: '#4c4844', dd: '#262326', l: '#bfb8a2' }), brch = pal('#4b4a4c', { d: '#29292d', dd: '#141417', l: '#77767a' }), boot = pal('#4d3526', { d: '#2b1d16', dd: '#140d0b', l: '#7c5a40' });
  const PV = [286, 482], TO = [290, 456], N = [346, 274], SN = [298, 302], EN = [222, 224], WN = [262, 128], CN = [270, 112], SF = [378, 304], EF = [416, 392], WF = [470, 330];
  const HN = [306, 490], KN = [384, 602], AN = [382, 734], HF = [262, 484], KF = [214, 616], AF = [140, 732];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('hammer', CN, 'hand_n').joint('arc', [206, 56], 'hammer').joint('rod', [232, 452], 'pelvis').joint('apron', [326, 452], 'pelvis').joint('mask', [352, 186], 'head');

  // ---- the earthing rod at his hip: copper, bound with tarred cord, its foot trailing
  f.bone('root'); G.floor(f, [272, GY - 3], 176, 10, { bits: 8 });
  f.bone('rod'); { const l = [[238, 448], [222, 540], [200, 640]]; G.bar(f, l, 7.6, P.copper); for (const t of [0.1, 0.16, 0.22, 0.28]) { const q = lp(l[0], l[2], t, 0); f.line([add(q, [-6, -2]), add(q, [6, 3])], 4.6, INK); f.line([add(q, [-5, -2]), add(q, [5, 3])], 2.4, '#8a7752'); } f.flat(ell([199, 645], 6.4, 8, 0.2, 9), '#231817', { stroke: INK, sw: 1.6 }); G.fern(f, [204, 620], -1.4, 20, 2, { metal: true, depth: 3 }); }

  // ---- far arm: reaching, bare to the glove
  FX.limbR(f, SF, EF, WF, [48, 40, 29, 34, 21], far, ['upperarm_f', 'forearm_f'], { after: ({ pv, h }) => { G.fern(f, pv(0.86, 0), Math.atan2(EF[1] - WF[1], EF[0] - WF[0]), 22, 1.5, { depth: 4 }); } });
  f.bone('forearm_f'); { const A = -Math.PI / 2 + Math.atan2(WF[1] - EF[1], WF[0] - EF[0]), t = (a, x) => lp(EF, WF, a, x), q = [t(0.6, 21), t(0.8, 16), t(1.04, 14), t(1.04, -14), t(0.8, -16), t(0.58, -20)]; f.part(q, F3.leather(f, glove, { inkW: 1.7, inkHeavy: 3, maxShade: 7, hatch: false })); const l = [t(0.6, 21), t(0.63, 0), t(0.58, -20)]; f.line(l, 7, INK); f.line(l, 4, glove.l); }
  f.bone('hand_f'); F3.hand(f, WF, -0.72, 66, glove, { view: 'palm', fat: 1.24, spread: 0.24, curls: [0.24, 0.3, 0.4, 0.5], thumb: [-1.0, 0.5], cdir: 1 }); G.sparks(f, [498, 292], -0.8, 2, 7, 14, 40, 0.8);

  // ---- far leg, driven back
  G.leg(f, HF, KF, [139, 744], [72, 52, 38], pal('#3d3c40', { d: '#222226', dd: '#111114', l: '#616066' }), ['thigh_f', 'shin_f'], { slump: false }); f.bone('foot_f'); G.boot(f, AF, 0.95, pal('#3d2a20', { d: '#231712', dd: '#110b09', l: '#634735' }), GY - 4);

  // ---- the trunk: a sleeveless shirt gone at the shoulders, burnt in holes, wet to the back
  f.bone('torso');
  { const t = [[320, 276], [292, 288], [274, 316], [268, 360], [264, 410], [254, 462], [264, 496], [330, 500], [350, 466], [372, 420], [392, 372], [398, 330], [386, 300], [364, 284]], d = f.part(t, F3.cloth(f, shirt, { inkW: 1.9, inkHeavy: 3.5, shade: 0.08, maxShade: 5, hatch: false }));
    clip(f, d, () => { G.cel(f, [[250, 280], [300, 300], [302, 370], [296, 430], [290, 500], [250, 500]], [[250, 300], [280, 316], [282, 390], [276, 500], [250, 500]], [[344, 300], [380, 312], [386, 344], [366, 384], [342, 366]], shirt); for (const l of [[[300, 300], [322, 350], [330, 400]], [[284, 330], [310, 400], [322, 470]], [[276, 390], [296, 440], [300, 494]], [[384, 380], [358, 420], [330, 440]]]) G.fold(f, l, 8, shirt); });
    // the neck of it burnt open: collarbone and breast, the ferns running down from the near shoulder
    const v = [[322, 276], [348, 282], [370, 286], [372, 312], [360, 340], [346, 352], [334, 330], [324, 304]], vd = f.part(v.map((q, i) => (i > 3 ? [...q, 1] : q)), F3.flesh(f, skin, { inkW: 1.6, inkHeavy: 2.6, maxShade: 6, hatch: false, cast: false })); clip(f, vd, () => { f.stroke([[328, 292], [350, 300], [372, 298]], 3, skin.d, { op: 0.8 }); f.stroke([[352, 306], [354, 330], [348, 350]], 3, skin.d, { op: 0.8 }); FL([[356, 304], [370, 306], [366, 326], [357, 330]], skin.l, 0.6); G.fern(f, [328, 290], 1.1, 24, 1.6, { depth: 4 }); }); }

  // ---- near leg, thrown forward
  G.leg(f, HN, KN, [381, 742], [82, 58, 44], brch, ['thigh_n', 'shin_n'], { after: T => { const c = T.at(0.5, 0.1); const q = [[-15, -12], [13, -15], [16, 12], [-12, 15]].map(z => [...add(c, rot(z, -0.5)), 1]); f.flat(q, '#6b5c48', { stroke: INK, sw: 1.5 }); f.line([...q, q[0]].map(z => lerp(z, c, 0.18)), 1.3, '#c9b78e', { dash: '4 3', straight: true }); } }); f.bone('foot_n'); G.boot(f, AN, 1.02, boot, GY, { toe: true });
  f.bone('pelvis'); f.part([[256, 470], [300, 480], [346, 474], [348, 510], [312, 530], [262, 520]], F3.cloth(f, brch, { inkW: 0, inkHeavy: 0, hatch: false }));

  // ---- the apron: split at the front for the stride, swinging with it; burnt, patched at the lap
  // the bib goes with his chest, the skirt with his hips (2026-12-23: the straps used to stand off his shoulder when he bent)
  { const i0 = f.out.length; const a = [[322, 334], [352, 356], [382, 346], [388, 384], [372, 428], [356, 466], [378, 520], [402, 574], [410, 630], [392, 622, 1], [382, 640, 1], [368, 620, 1], [350, 634, 1], [330, 610], [308, 566], [294, 520], [290, 470], [302, 420], [314, 376]], d = f.part(a, F3.leather(f, hide, { inkW: 1.9, inkHeavy: 3.6, shade: 0.12, maxShade: 6, hatch: false })); clip(f, d, () => { G.cel(f, [[280, 330], [332, 346], [322, 420], [314, 480], [332, 560], [356, 640], [280, 640]], [[280, 400], [306, 420], [300, 480], [312, 560], [330, 640], [280, 640]], [[360, 362], [378, 358], [378, 386], [360, 420], [350, 400]], hide); FL([[350, 480], [372, 530], [392, 580], [396, 612], [378, 606], [360, 550], [344, 500]], hide.l, 0.42); for (const l of [[[338, 476], [350, 540], [374, 622]], [[318, 480], [326, 548], [350, 616]], [[346, 370], [338, 410], [328, 452]]]) G.fold(f, l, 9, hide); FL([[320, 596], [370, 600], [420, 590], [420, 650], [320, 650]], '#120c0a', 0.62); f.line([[334, 604], [364, 606], [404, 596]], 2, HOT.deep, { dash: '9 7 3 8' }); });
    for (const s of [[[324, 338], [326, 306], [338, 280]], [[380, 350], [382, 318], [372, 288]]]) { f.line(s, 9.4, INK); f.line(s, 6.4, '#4b3524'); f.line(s.map(q => add(q, [1.4, 0])), 1.4, '#94704c', { op: 0.8 }); } G.rivets(f, [[325, 342], [379, 353]], 2.8, P.brass);
    const all = f.out.splice(i0).join('\n'); for (const [b, y0, y1] of [['apron', 452, 700], ['torso', 240, 470]]) { const id = f.id('bib'); f.defs.push(`<clipPath id="${id}"><path d="M200 ${y0}H480V${y1}H200Z"/></clipPath>`); f.bone(b); f.raw(`<g clip-path="url(#${id})">${all}</g>`); }
    f.bone('apron');
    f.part([[320, 500], [358, 494], [366, 524], [344, 534], [324, 530]], F3.leather(f, hide, { fill: '#5b3e28', inkW: 1.5, inkHeavy: 2.6, maxShade: 6, hatch: false })); f.stitches([[322, 504], [327, 527], [344, 531], [363, 522], [356, 497]], '#c4a478', 1); G.bar(f, [[334, 508], [328, 476]], 4, P.iron); G.bar(f, [[346, 506], [350, 480]], 5, { c: '#8a6a42', dd: '#3a2818', h: '#cba873' }); }
  f.bone('pelvis'); { const b = [[256, 462], [300, 478], [354, 462]]; f.line(b, 13, INK); f.line(b, 9.6, '#45301f'); f.line(b.map(q => add(q, [0, -2.8])), 1.5, '#8c6a48', { op: 0.8 }); f.part([[312, 466], [330, 464], [331, 484], [313, 486]].map(q => [...q, 1]), { fill: P.iron.c, light: P.iron.l, shadow: P.iron.dd, shade: 0.3, inkW: 1.5, inkHeavy: 2.4, hatch: false, cast: false }); f.flat([[317, 471], [326, 470], [326, 479], [318, 480]].map(q => [...q, 1]), '#1b120d'); G.links(f, [[262, 466], [266, 496], [280, 510]], 5.6, P.iron); f.line([...ell([284, 520], 10, 12, 0, 12), [294, 520]], 6, INK); f.line([...ell([284, 520], 10, 12, 0, 12), [294, 520]], 3.4, P.copper.c); }

  // ---- the head
  f.bone('head');
  const HA = 0.04, HC = [373, 221], hF = frame(HC, HA, 90), hr = { c: '#4a372c', l: '#8a6a50' };
  { f.part([[308, 294], [324, 284], [331, 262], [340, 238], [374, 246], [378, 266], [383, 282], [394, 294], [374, 306], [350, 312], [328, 304]], F3.flesh(f, skin, { inkW: 0, inkHeavy: 0, shade: 0.12, maxShade: 6, hatch: false, cast: false })); FL([[340, 240], [354, 246], [350, 272], [342, 300], [318, 296], [328, 280]], skin.d, 0.6); f.stroke([[308, 294], [324, 284], [331, 262], [340, 238]], 4.4, INK); f.stroke([[374, 246], [378, 266], [383, 282], [394, 292]], 3, INK); f.stroke([[350, 250], [359, 274], [358, 302]], 3.4, skin.dd, { op: 0.6 }); f.stroke([[356, 250], [366, 274], [363, 300]], 2.6, skin.l, { op: 0.7 }); f.stroke([[354, 300], [360, 308], [368, 301]], 2.6, skin.dd, { op: 0.6 }); f.stroke([[366, 302], [378, 300], [388, 294]], 2.4, skin.dd, { op: 0.5 }); f.stroke([[322, 296], [338, 302], [352, 304]], 2.4, skin.dd, { op: 0.5 }); G.fern(f, [336, 290], -1.3, 22, 1.6, { depth: 4 });
    G.shock(f, hF, HA, -4.3, -1.7, 30, 0.42, 30, hr, { lit: true }); F2.head(f, hF, skin, { gaunt: 0.7, old: 0.25, lid: 0.62, eye: '#c9bd9f', pupil: '#20150f', mouth: 'slack', gape: 0.05, browCol: '#3a2a22' });
    // teeth set, stubble, soot in the shape the glass left: a clean band across the eyes
    const cut = hF([[0.06, -0.51], [0.29, -0.43], [0.42, -0.125], [0.525, 0.125], [0.41, 0.3], [0.4, 0.425], [0.2, 0.5], [-0.05, 0.4], [-0.26, 0.33], [-0.4, 0.1]]); clip(f, cut, () => { FL(hF([[-0.3, 0.08], [0.1, 0.06], [0.3, 0.1], [0.56, 0.1], [0.5, 0.6], [-0.3, 0.6]]), '#2a1f20', 0.42); FL(hF([[0.0, -0.5], [0.4, -0.44], [0.44, -0.24], [0.0, -0.24]]), '#2a1f20', 0.36); for (let i = 0; i < 46; i++) { const p = hF([[-0.06 + f.r() * 0.48, 0.26 + f.r() * 0.24]])[0]; f.line([p, add(p, [1.6 + f.r() * 1.6, 2.6])], 1.2, hr.c, { straight: true, op: 0.8 }); } }); G.fern(f, hF([[-0.08, 0.36]])[0], -1.0, 20, 1.6, { depth: 4 }); }
  f.bone('mask');
  { // the smoked glass in its leather frame, pushed up; the strap round the back of the skull
    const st = hF([[-0.46, 0.02], [-0.4, -0.2], [-0.16, -0.36], [0.06, -0.4]]); f.line(st, 9.4, INK); f.line(st, 6.4, '#4b3524'); f.line(st.map(q => add(q, [0.5, -1.6])), 1.3, '#94704c'); G.shock(f, hF, HA, -2.6, -1.5, 7, 0.36, 22, hr);
    const m = hF([[0.0, -0.36], [0.02, -0.58], [0.16, -0.7], [0.36, -0.68], [0.52, -0.52], [0.54, -0.36], [0.4, -0.28], [0.2, -0.3]]); f.part(m, F3.leather(f, glove, { inkW: 1.8, inkHeavy: 3.2, maxShade: 7, hatch: false })); const gl = hF([[0.1, -0.42], [0.12, -0.54], [0.22, -0.6], [0.35, -0.58], [0.45, -0.48], [0.44, -0.4], [0.3, -0.36]]); f.flat(gl, '#1c2326', { stroke: INK, sw: 2.2 }); clip(f, gl, () => { FL(hF([[0.24, -0.62], [0.36, -0.6], [0.28, -0.34], [0.16, -0.34]]), '#5c6d70', 0.6); f.line(hF([[0.36, -0.58], [0.34, -0.48], [0.42, -0.42]]), 1.3, '#d6e2de', { straight: true }); }); f.line([...gl, gl[0]], 1.3, P.brass.l, { op: 0.8 }); G.rivets(f, hF([[0.05, -0.4], [0.08, -0.6], [0.27, -0.66], [0.47, -0.55], [0.48, -0.36]]), 1.9, P.brass); }

  // ---- the hammer, run together with its haft
  f.bone('hammer');
  { const ha = -2.22, F = frame(CN, ha, 1); f.part(F([[-52, -5.4], [0, -5], [86, -6], [86, 6], [0, 5], [-52, 6]]), { fill: '#7a5a36', shadow: '#3a2818', light: '#b08a56', shade: 0.4, maxShade: 5, inkW: 1.7, inkHeavy: 3, hatch: false }); for (let i = 0; i < 6; i++) { const x = 30 + i * 6.4; f.line(F([[x, -6.6], [x + 2.4, 6.6]]), 6.4, INK); f.line(F([[x, -5.8], [x + 2.4, 5.8]]), 4, P.copper.c); f.line(F([[x + 0.6, -5.4], [x + 1.6, -0.6]]), 1.2, P.copper.h); }
    G.bronze(f, F([[74, -44, 1], [106, -46, 1], [110, -20], [108, 20], [102, 44, 1], [78, 42, 1], [70, 16], [70, -18]]), { col: P.iron, facet: 10, rim: 2.6, after: c => { FL(F([[60, 10], [120, 12], [116, 60], [60, 60]]), HOT.deep, 0.6); FL(F([[60, 28], [120, 30], [116, 60], [60, 60]]), HOT.mid, 0.75); G.fern(f, F([[90, 24]])[0], ha - 1.6, 26, 2.4, { metal: true, depth: 4 }); } }); f.line(F([[78, 42], [102, 44]]), 4.6, HOT.hot, { straight: true }); f.line(F([[82, 42.6], [99, 43.6]]), 2, HOT.white, { straight: true });
    G.crust(f, F([[74, -12], [68, -14], [54, -8], [50, 2], [56, 10], [68, 13], [78, 10], [84, 0]]), { size: 8, col: P.iron, heat: p => Math.max(0, 1 - G.dline(p, F([[56, 2], [80, 0]])) / 7), gapHot: 2.6, edgeW: 1.8 }); G.drips(f, [[...F([[62, -10]])[0], 16, 4, 1]], { col: P.iron }); }
  f.bone('arc'); { const c = add(CN, rot([90, 44], -2.22)); G.aura(f, c, 46, 0.5, HOT.hot); G.sparks(f, c, 2.4, 3.4, 18, 8, 58, 1); }

  // ---- near arm, raised: bare, scarred from the wrist down like the inside of a leaf
  FX.limbR(f, SN, EN, WN, [62, 52, 36, 42, 26], skin, ['upperarm_n', 'forearm_n'], { after: ({ pu, pv, h }) => { const a1 = Math.atan2(EN[1] - WN[1], EN[0] - WN[0]), a2 = Math.atan2(SN[1] - EN[1], SN[0] - EN[0]); G.fern(f, pv(0.84, 0), a1, 34, 1.9, { depth: 4 }); G.fern(f, pu(0.94, 0), a2, 34, 1.9, { depth: 4 }); G.fern(f, pu(0.5, h[1] * 0.2), a2 + 0.2, 26, 1.7, { depth: 4 }); for (const [t, k] of [[0.3, 0.4], [0.44, -0.2], [0.5, 0.5]]) f.flat(ell(pv(t, h[3] * k), 2.4, 1.9, 0.4, 7), '#6b2f26', { op: 0.85 }); } });
  // the shoulder of the shirt, torn round the head of the arm
  f.bone('torso'); { const s = [[318, 280], [298, 282], [280, 294], [270, 316], [276, 330, 1], [286, 322, 1], [292, 338, 1], [302, 326, 1], [312, 336, 1], [320, 318], [326, 296]], d = f.part(s, F3.cloth(f, shirt, { inkW: 1.8, inkHeavy: 3, maxShade: 7, hatch: false })); clip(f, d, () => { FL([[264, 290], [290, 304], [290, 344], [264, 344]], shirt.d, 0.7); G.fold(f, [[308, 284], [298, 304], [300, 330]], 5, shirt); }); }
  f.bone('forearm_n'); { const t = (a, x) => lp(EN, WN, a, x), q = [t(0.56, 24), t(0.8, 18), t(1.04, 16), t(1.04, -16), t(0.8, -18), t(0.52, -24)]; const d = f.part(q, F3.leather(f, glove, { inkW: 1.8, inkHeavy: 3.4, maxShade: 9, hatch: false })); clip(f, d, () => { G.fold(f, [t(0.6, -20), t(0.74, 0), t(0.9, 10)], 6, glove); G.fold(f, [t(0.58, 14), t(0.7, 8), t(0.84, -8)], 5, glove); }); const l = [t(0.56, 24), t(0.6, 0), t(0.52, -24)]; f.line(l, 8.4, INK); f.line(l, 5, glove.l); }
  f.bone('hand_n'); F2.grip(f, CN, -2.22, WN, 30, F3.leather(f, glove, {}), { back: true, wrist: 14, nails: false });
  return f;
}
module.exports = { arcSmith, heroes: [{ key: 'arc_smith', name: 'Arc-Smith', tier: 'human', w: 600, h: 820, flip: true, build: arcSmith }] };
