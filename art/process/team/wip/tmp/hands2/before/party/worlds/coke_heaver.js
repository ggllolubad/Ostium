// World V, the Coke-Heaver, redrawn (2026-12-23). "He fed the furnaces one basket at a time. The furnaces are still hungry." A man built
// like a gatepost, bent double under a tall wicker hod heaped with coke that has caught. It has burnt through the wicker and into his
// back, and he has not put it down. The wide coke shovel is held low across him in both fists, its pan toward us, ready to throw.
// Built facing right, chest turned to us: near = his right. Weight on the leading leg. The hod is a real basket: stakes and weavers laid
// row by row round a tapering drum, over one and under one. Layers: hod, far arm, far leg, near leg, trunk, straps, water skin, head,
// shovel, near arm, far fist. Bones as before.
'use strict';
const G = require('./kit_forge2');
const { E, INK, F2, F3, P, HOT, pal, clip } = G;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, Fig, norm } = E;
const GY = 1066;

function cokeHeaver() {
  const f = G.big(new Fig(G.foeBase(526, { groundY: GY, grimeY: 960, inkW: 2.1, inkHeavy: 4.4, shadowTint: '#1a1416', mud: '#1a1412' })), 1.25);
  G.heavy(f, 1.25, () => draw(f)); return f;
}
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op });
  const skin = pal('#b08a72', { d: '#694840', dd: '#332123', l: '#dcb898' }), far = pal('#84665a', { d: '#4d3734', dd: '#271a1d', l: '#ab8873' }), sack = pal('#8a7c62', { d: '#4b4238', dd: '#262120', l: '#bcae8c' }), brch = pal('#544b44', { d: '#2d2828', dd: '#161314', l: '#83776a' }), rag = pal('#7f745f', { d: '#443c34', dd: '#231e1d', l: '#ada085' }), wood = pal('#7b6242', { d: '#42321f', dd: '#1d1510', l: '#ab8b5e' }), hide = pal(P.hide.c, P.hide), wk = { c: '#9c7a48', d: '#5a4329', dd: '#2a1d14', l: '#cdac6e' };
  const PV = [330, 664], TO = [352, 610], N = [590, 400], SN = [510, 424], EN = [444, 570], WN = [478, 690], CN = [492, 706], SF = [596, 410], EF = [628, 540], WF = [624, 640], CF = [628, 662];
  const HN = [364, 690], KN = [474, 852], AN = [474, 1010], HF = [328, 690], KF = [264, 862], AF = [178, 1006];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('shovel', CF, 'hand_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('basket', [330, 560], 'torso').joint('waterskin', [306, 700], 'pelvis');

  f.bone('root'); G.floor(f, [330, GY - 4], 260, 15, { bits: 9 }); G.blobs(f, [[250, GY - 8, 9, 0.8], [562, GY - 6, 8, 0.7], [590, GY - 10, 6], [100, GY - 7, 7, 0.6]]);

  // ================= the hod
  f.bone('basket');
  const A = [356, 640], B = [246, 206], ax = norm(sub(B, A)), nx = [-ax[1], ax[0]], W = v => 74 + 52 * v + 7 * Math.sin(v * 3.1), Q = (u, v, k = 1) => add(add(lerp(A, B, v), mul(nx, u * W(v) * k)), mul(ax, -20 * (1 - u * u)));
  { const col = (u, v, t) => { const l = u * 0.8 + (t || 0); return l > 0.35 ? wk.l : l > -0.25 ? wk.c : l > -0.62 ? wk.d : '#3c2c1e'; };
    // the coke, heaped above the rim: black lumps on a white-hot bed; low flames where the draught gets in
    const heap = [Q(-1, 0.98), Q(-0.86, 1.05), Q(-0.6, 1.13), Q(-0.3, 1.16), Q(0.0, 1.21), Q(0.32, 1.17), Q(0.6, 1.14), Q(0.86, 1.06), Q(1, 0.98), Q(0.5, 0.94), Q(-0.5, 0.94)], c0 = Q(0.05, 1.08);
    G.aura(f, c0, 170, 0.34); for (const [u, v, l, w] of [[-0.62, 1.1, 34, 12], [-0.2, 1.15, 52, 15], [0.22, 1.18, 40, 13], [0.6, 1.11, 30, 11]]) { const p = Q(u, v), q = [p, add(p, [-5, -l * 0.45]), add(p, [3, -l])]; f.stroke(q, w * 1.5, HOT.deep, { op: 0.85, taper: 'start' }); f.stroke([p, add(p, [-3, -l * 0.35]), add(p, [1, -l * 0.7])], w, HOT.mid, { taper: 'start' }); f.stroke([p, add(p, [-1, -l * 0.25]), add(p, [0, -l * 0.45])], w * 0.55, HOT.white, { taper: 'start' }); }
    G.crust(f, heap, { size: 27, col: P.slag, heat: p => Math.max(0, 1.1 - G.dline(p, [Q(-0.34, 1.02), Q(-0.12, 1.1), Q(-0.2, 1.17)]) / 24, 0.9 - G.dline(p, [Q(0.5, 1.02), Q(0.62, 1.09)]) / 20), gapHot: 8, gap: 3, ink: 1.4, edgeW: 2.6 }); G.sparks(f, Q(0, 1.2), -1.6, 1.4, 16, 20, 120, 1.5);
    const side = []; for (let i = 0; i <= 12; i++) side.push(Q(1, i / 12)); for (let i = 0; i <= 8; i++) side.push(Q(1 - i / 4, 1)); for (let i = 12; i >= 0; i--) side.push(Q(-1, i / 12)); for (let i = 8; i >= 0; i--) side.push(Q(1 - i / 4, 0)); f.flat(side, '#1d130d', { stroke: INK, sw: 4 });
    // fire seen between the withies, low down where it has got through
    const hc = Q(0.42, 0.34); for (const [r, c] of [[88, HOT.bed], [62, HOT.deep], [40, HOT.mid]]) f.flat(Array.from({ length: 11 }, (_, i) => add(hc, rot([r * (0.8 + f.r() * 0.35), 0], i / 11 * 6.283))), c);
    const NS = 11, NR = 25, us = i => Math.sin((i / NS - 0.5) * Math.PI * 0.99); // stakes crowd toward the edges, as on a drum
    for (let i = 0; i <= NS; i++) { const u = us(i), l = [0, 0.25, 0.5, 0.75, 1].map(v => Q(u, v)); f.line(l, 7.4, INK); f.line(l, 5, col(u, 0)); }
    for (let r = 0; r < NR; r++) { const v = (r + 0.5) / NR; for (let i = 0; i < NS; i++) { if ((i + r) % 2) continue; const a = us(i), b = us(Math.min(NS, i + 2)), m = (a + b) / 2, p0 = Q(Math.max(-1, a - 0.02), v), pm = Q(m, v + 0.004), p1 = Q(Math.min(1, b + 0.02), v), d = E.len(sub(pm, hc)); if (d < 46 + f.r() * 20) continue; const ch = Math.max(0, 1 - (d - 46) / 60), c = mix(col(m, v, (f.r() - 0.5) * 0.4), '#120c0a', ch * 0.85), l = [p0, add(pm, mul(ax, -2.4)), p1]; f.line(l, 13.4, INK); f.line(l, 10.4, c); f.line(l.map(q => add(q, mul(ax, 2.6))), 2, mix(c, '#fff0cc', 0.35), { op: 0.7 }); f.line(l.map(q => add(q, mul(ax, -3))), 2, mix(c, '#120c0a', 0.5), { op: 0.6 }); if (ch > 0.7) f.line([p0, lerp(p0, pm, 0.4)], 2.4, HOT.mid); } }
    // broken ends at the burn, still alight; two plaited borders, one at the foot, one at the rim
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, p = add(hc, rot([54, 0], a)), e = add(hc, rot([40 + f.r() * 10, 0], a + 0.15)); f.line([p, e], 8, INK); f.line([p, e], 4.6, '#2b1c14'); f.line([lerp(p, e, 0.7), e], 3.6, HOT.hot); }
    for (const v of [0.015, 0.985]) for (let k = 0; k < 20; k++) { const u0 = -1 + k * 0.1, a = Q(u0, v - 0.014), b = Q(u0 + 0.13, v + 0.016), l = [a, lerp(a, b, 0.5), b]; f.line(l, 12, INK); f.line(l, 8.4, col(u0, v, 0.1)); f.line(l.map(q => add(q, mul(ax, 1.8))), 1.8, '#ecd29c', { op: 0.5 }); } }

  // ================= far arm
  F3.limb2(f, SF, EF, WF, [80, 68, 48, 54, 32], far, ['upperarm_f', 'forearm_f'], { out: [1, 0.1] });
  // the shovel: an ash haft, a socket, a pan as wide as his chest with its sides turned up
  f.bone('shovel');
  { const u = Math.atan2(CF[1] - CN[1], CF[0] - CN[0]), F = frame(CF, u, 1); f.part(F([[-262, -8], [-100, -8], [80, -9], [80, 9], [-100, 9], [-262, 8]]), { fill: '#8a6a42', shadow: '#432f1d', light: '#bd9a66', shade: 0.4, maxShade: 6, inkW: 2, inkHeavy: 3.6, hatch: false }); f.line(F([[-250, -2], [-120, -3], [60, -3]]), 1.6, '#d6b47c', { op: 0.7 }); f.part(F([[-276, -22], [-262, -24], [-258, 0], [-262, 24], [-276, 22], [-282, 0]]), { fill: '#8a6a42', shadow: '#432f1d', light: '#bd9a66', shade: 0.4, maxShade: 6, inkW: 2, inkHeavy: 3.6, hatch: false });
    const I = P.iron; f.flat(F([[92, -26], [110, -82], [140, -96], [250, -86], [262, -64], [258, 60], [240, 92], [130, 86], [106, 66], [92, 26]]), I.dd, { stroke: INK, sw: 4 }); G.bronze(f, F([[96, -22], [112, -66], [138, -78], [240, -70], [250, -50], [247, 48], [232, 72], [132, 68], [110, 52], [96, 22]]), { col: I, facet: 17, rim: 0, s: 1.2, after: c => { FL(F([[90, 0], [180, 6], [260, 0], [260, 100], [90, 100]]), c.d, 0.65); FL(F([[130, -66], [220, -60], [232, -30], [140, -30]]), c.l, 0.5); G.heatOn(f, F([[190, -72], [250, -60], [252, 60], [230, 74], [204, 20]]), 0.6, F([[226, -60], [252, -50], [250, 50], [234, 60]])); for (const l of [[[120, -30], [180, -20], [240, -34]], [[118, 20], [176, 30], [240, 18]]]) f.line(F(l), 2, c.h, { op: 0.4 }); } });
    for (const [a, b, c] of [[[112, -66], [138, -78], [240, -70]], [[110, 52], [132, 68], [232, 72]]]) { const l = F([a, b, c]); f.line(l, 13, INK); f.line(l, 9, I.c); f.line(l.map(q => add(q, [0, -2.4])), 2, I.h, { op: 0.8 }); } f.line(F([[246, -56], [252, 0], [248, 54]]), 7, INK); f.line(F([[246, -54], [252, 0], [248, 52]]), 4, HOT.hot);
    G.bronze(f, F([[64, -14, 1], [92, -20, 1], [122, -14], [130, 0], [122, 14], [92, 20, 1], [64, 14, 1]]), { col: I, facets: 0, rim: 2, s: 1.2 }); G.rivets(f, F([[74, 0], [104, 0]]), 3.6, I); G.blobs(f, [[...F([[170, -6]])[0], 15], [...F([[202, 18]])[0], 12], [...F([[150, 26]])[0], 10], [...F([[196, -30]])[0], 10]]); G.sparks(f, F([[180, 0]])[0], -1.2, 1.6, 9, 18, 70, 1.4); }

  // ================= legs: breeches burst at the seat, rags wound to the knee, clogs
  const leg = (n, H, K_, An, c, w, far2) => { G.leg(f, H, K_, An, w, c, ['thigh_' + n, 'shin_' + n], { slump: false }); f.bone('shin_' + n); const r = far2 ? pal('#5c5447', { d: '#332d29', dd: '#1a1717', l: '#837862' }) : rag; G.windings(f, lp(K_, An, 0.22), lp(K_, An, 1.14), w[1] * 0.98, w[2] * 1.06, 9, r); f.bone('foot_' + n); G.clog(f, An, 122, GY - (far2 ? 5 : 0), far2 ? pal('#5d4932', { d: '#33271a', dd: '#17110c', l: '#86704c' }) : wood); };
  leg('f', HF, KF, AF, pal('#3e3834', { d: '#231f20', dd: '#121011', l: '#625850' }), [98, 76, 52], true); leg('n', HN, KN, AN, brch, [128, 88, 58], false);
  f.bone('shin_n'); { const l = [lp(KN, AN, 0.36, 46), lp(KN, AN, 0.44, 0), lp(KN, AN, 0.36, -46)]; f.line(l, 6, INK); f.line(l, 3, '#b39a70'); }

  // ================= the trunk: bent to the load, a back like a barrel in a sackcloth smock
  f.bone('torso');
  { const t = [[298, 650], [306, 590], [338, 510], [396, 434], [470, 384], [540, 364], [592, 372], [636, 402], [652, 446], [636, 500], [596, 556], [540, 604], [494, 650], [470, 700], [462, 744], [430, 728, 1], [412, 752, 1], [384, 732, 1], [356, 756, 1], [330, 734, 1], [300, 748, 1], [290, 706]], d = f.part(t, F3.cloth(f, sack, { inkW: 2, inkHeavy: 3.6, shade: 0.06, maxShade: 6, hatch: false }));
    clip(f, d, () => { G.cel(f, [[270, 640], [330, 500], [400, 420], [440, 440], [420, 540], [400, 640], [390, 780], [260, 780]], [[270, 640], [326, 540], [364, 500], [350, 640], [340, 780], [260, 780]], [[500, 384], [580, 390], [620, 420], [610, 476], [560, 520], [500, 500], [480, 440]], sack);
      for (const l of [[[530, 380], [520, 470], [480, 590]], [[600, 400], [590, 480], [520, 590]], [[470, 400], [450, 500], [430, 640]], [[430, 640], [424, 690], [404, 742]], [[380, 620], [370, 690], [350, 744]], [[466, 610], [458, 670], [446, 724]]]) G.fold(f, l, 11, sack); FL([[270, 706], [380, 712], [470, 700], [480, 780], [270, 780]], '#1b1413', 0.42); f.stitches([[290, 712], [380, 716], [462, 706]], '#cdbf98', 1.2); });
    // where the hod sits the smock is gone and the back under it is split like a log in the grate
    const bn = [[318, 560], [342, 506], [384, 452], [420, 430], [440, 450], [430, 500], [412, 556], [386, 604], [356, 640], [326, 640]].map(q => [...q, 1]); f.flat(bn.map(q => [...add([378, 540], mul(sub(q, [378, 540]), 1.1)), 1]), '#130c0b'); G.crust(f, bn, { size: 22, col: { c: '#544642', d: '#2e2626', dd: '#141011', l: '#84716a', h: '#b8a498' }, heat: p => Math.max(0, 1 - G.dline(p, [[352, 556], [374, 520], [390, 488]]) / 15, 0.8 - G.dline(p, [[352, 616], [368, 604]]) / 14), gapHot: 6.6, edgeW: 2.4 });
    G.burnTree(f, [440, 470], 0.2, 44, 4.4, { depth: 2 }); G.burnTree(f, [420, 560], 0.7, 40, 4.4, { depth: 2 });
    // the belt: rope, twice round
    for (const dy of [0, 12]) { const l = [[296, 664 + dy], [380, 680 + dy], [478, 664 + dy]]; f.line(l, 11, INK); f.line(l, 8, '#a08a5e'); for (const q of G.alongLine(l, 22, 0.01, 0.99)) f.line([add(q, [-4, 3.6]), add(q, [4, -3.6])], 1.5, '#4a3a24'); } }
  // the carrying straps: rope over leather pads, from the rim of the hod round the shoulder and back to its foot
  { const s = [[322, 420], [420, 372], [508, 366], [560, 396], [566, 450], [520, 520], [440, 584], [340, 664]]; f.line(s, 15, INK); f.line(s, 11.4, '#a08a5e'); for (const q of G.alongLine(s, 46, 0.01, 0.99)) f.line([add(q, [-5, 4]), add(q, [5, -4])], 1.7, '#4a3a24'); f.line(s.map(q => add(q, [1, -3])), 1.6, '#d8c493', { op: 0.6 }); const pd = [[446, 354], [508, 346], [562, 362], [594, 398], [586, 440], [560, 452], [544, 420], [514, 396], [456, 392]], d = f.part(pd, F3.leather(f, hide, { inkW: 2, inkHeavy: 3.6, maxShade: 9, hatch: false })); clip(f, d, () => { FL([[440, 380], [510, 390], [544, 416], [560, 460], [440, 460]], hide.d, 0.6); FL([[500, 354], [552, 370], [576, 396], [552, 392], [510, 370]], hide.l, 0.6); }); f.stitches([[452, 362], [508, 354], [556, 370], [584, 402], [576, 436]], '#c4a478', 1.2); }
  // the water skin, wrung flat
  f.bone('waterskin'); { f.line([[312, 676], [304, 700], [302, 716]], 6, INK); f.line([[312, 676], [304, 700], [302, 716]], 3, '#b39a70'); const w = [[296, 712], [310, 712], [314, 730], [334, 760], [334, 806], [306, 830], [276, 812], [272, 768], [290, 732]], d = f.part(w, F3.leather(f, pal('#6d4a36', { d: '#3b271f', dd: '#1b1210', l: '#a0745a' }), { inkW: 2, inkHeavy: 3.6, maxShade: 12, hatch: false })); clip(f, d, () => { G.fold(f, [[302, 730], [296, 770], [306, 820]], 8, hide); G.fold(f, [[314, 740], [320, 780], [314, 816]], 7, hide); }); f.line([[292, 714], [314, 716]], 7, INK); f.line([[293, 714], [313, 716]], 4, '#b39a70'); f.line([[284, 760], [280, 780], [284, 800]], 3, '#a0745a', { op: 0.8 }); }

  // ================= the head: hung forward out of the shoulders, eyes screwed shut against the heat
  f.bone('head');
  { const HA = 0.3, HC = [656, 392], hF = frame(HC, HA, 126), hr = { c: '#4b3a30', l: '#8f745c' }; f.part([[566, 384], [596, 366], [640, 366], [668, 410], [664, 452], [624, 462], [584, 440]], F3.flesh(f, skin, { inkW: 2, inkHeavy: 3.4, maxShade: 16, hatch: false })); f.stroke([[610, 392], [632, 420], [636, 452]], 5, skin.dd, { op: 0.6 }); f.stroke([[590, 398], [608, 430], [612, 456]], 4, skin.d, { op: 0.7 }); G.fern(f, [600, 440], -0.9, 40, 2.2, { depth: 4 });
    G.shock(f, hF, HA, -3.9, -1.5, 30, 0.43, 46, hr, { lit: true, w: 5.4 });
    F2.head(f, hF, skin, { gaunt: 0.6, old: 0.7, lid: 1, eye: skin.d, mouth: 'slack', gape: 0.05, browCol: '#3b2c26', browW: 4.6, out: { jaw: [0.2, 0.52], angle: [-0.08, 0.44], tip: [0.5, 0.13], brow: [0.44, -0.13], crown: [0.06, -0.47], fore: [0.29, -0.4] } });
    clip(f, hF([[0.06, -0.47], [0.29, -0.4], [0.44, -0.13], [0.5, 0.13], [0.41, 0.3], [0.4, 0.425], [0.2, 0.52], [-0.08, 0.44], [-0.3, 0.33], [-0.45, 0]]), () => { for (const l of [[[0.12, -0.06], [0.22, -0.02], [0.34, -0.04]], [[0.14, -0.1], [0.06, -0.12], [0.0, -0.08]], [[0.14, -0.04], [0.06, -0.01], [0.0, 0.04]]]) f.stroke(hF(l), 3, skin.dd, { op: 0.8 }); FL(hF([[-0.1, 0.14], [0.2, 0.18], [0.5, 0.2], [0.44, 0.6], [-0.2, 0.6]]), '#241a1a', 0.45); FL(hF([[0.1, -0.44], [0.4, -0.36], [0.42, -0.2], [0.1, -0.24]]), '#241a1a', 0.35); }); G.fern(f, hF([[-0.14, 0.34]])[0], -0.7, 34, 2.2, { depth: 4 });
    G.shock(f, hF, HA, 0.62, 2.3, 22, 0.42, 34, hr, { lit: true, w: 5 }); // the beard, on end too
    // the rag for his mouth, slipped down round the neck
    const rg = [[586, 446], [622, 468], [668, 464], [694, 440], [700, 456], [684, 486], [664, 512, 1], [652, 494, 1], [636, 520, 1], [616, 488], [584, 464]], d = f.part(rg, F3.cloth(f, pal('#8c4a34', { d: '#4c2a22', dd: '#241513', l: '#bd7658' }), { inkW: 2, inkHeavy: 3.4, maxShade: 8, hatch: false })); clip(f, d, () => { G.fold(f, [[600, 460], [640, 480], [686, 462]], 7, pal('#8c4a34')); G.fold(f, [[620, 474], [640, 490], [644, 512]], 6, pal('#8c4a34')); }); }

  // ================= near arm: as thick as another man's thigh, sleeve torn off at the shoulder
  F3.limb2(f, SN, EN, WN, [104, 88, 60, 70, 41], skin, ['upperarm_n', 'forearm_n'], { after: ({ pu, pv, h }) => { G.burnTree(f, pv(0.86, 0), Math.atan2(EN[1] - WN[1], EN[0] - WN[0]), 40, 4, { depth: 2 }); G.fern(f, pu(0.86, 0), Math.atan2(SN[1] - EN[1], SN[0] - EN[0]), 50, 2.4, { depth: 4 }); for (const [t, k] of [[0.24, 0.4], [0.36, -0.1], [0.44, 0.5], [0.3, -0.5]]) f.flat(ell(pv(t, h[3] * k), 3.4, 2.6, 0.4, 7), '#6b2f26', { op: 0.8 }); } });
  f.bone('upperarm_n'); { const t = (a, x) => lp(SN, EN, a, x), s = [t(-0.3, 30), t(-0.2, 54), t(0.06, 60), t(0.3, 54), [...t(0.42, 48), 1], [...t(0.32, 30), 1], [...t(0.46, 12), 1], [...t(0.34, -8), 1], [...t(0.44, -26), 1], [...t(0.3, -50), 1], t(0.1, -56), t(-0.16, -50), t(-0.3, -26)], d = f.part(s, F3.cloth(f, sack, { inkW: 0, inkHeavy: 0, shade: 0.08, maxShade: 6, hatch: false })); clip(f, d, () => { FL([t(-0.4, 20), t(0.5, 24), t(0.5, 70), t(-0.4, 70)], sack.d, 0.7); FL([t(-0.24, -14), t(-0.1, -40), t(0.2, -42), t(0.24, -18), t(0, -8)], sack.l, 0.5); G.fold(f, [t(-0.2, 10), t(0.06, 6), t(0.3, 16)], 10, sack); G.fold(f, [t(-0.16, -24), t(0.08, -22), t(0.3, -30)], 9, sack); }); f.line(s.slice(1, 4), 3.4, INK); f.line(s.slice(3, 10), 2, INK); f.line(s.slice(9, 12), 1.8, INK); }
  f.bone('hand_n'); F2.grip(f, CN, Math.atan2(CF[1] - CN[1], CF[0] - CN[0]), WN, 45, F3.flesh(f, skin), { back: true, wrist: 18 });
  f.bone('hand_f'); F2.grip(f, CF, Math.atan2(CF[1] - CN[1], CF[0] - CN[0]), WF, 40, F3.flesh(f, far), { wrist: 15 });
}
module.exports = { cokeHeaver, heroes: [{ key: 'coke_heaver', name: 'Coke-Heaver', tier: 'large', w: 900, h: 1100, flip: true, build: cokeHeaver }] };
