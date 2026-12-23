// World XIII, the Scold, redrawn (2026-12-23). "He cried out in the nave that the saint was innocent. They gave him a mask with an iron tongue. He is
// still trying to say it." A lay brother locked in two things at once. The mask: sheet iron hammered over a block into a jeering face, ass's ears, a yard of
// nose with a bell on it, spectacles for the learned man, a grin with bars. The fiddle: a black oak board, two leaves hinged at one end and
// padlocked at the other, his neck through the back hole and his wrists through the front two, one behind the other. A broken lead still hangs off its end.
// Sides: faces right, his right side to us. The board drags his head and arms forward and down; he follows it. Weight on the near, forward leg.
// Behind to front: far arm, far leg, trunk, near leg, shift, girdle, neck, board's top, head and mask, hands, near arm, board's near half, placard, bell.
// Bones, parents as before; chain (on the board) is new. The hands come up through the board: they are drawn between its two halves.
'use strict';
const K = require('./kit_pyreB');
const { B, Y, Q, T, VH, G, W3, F2, F3, E, INK, pal, clip, split, side, rnd, form, fo } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
const IR = { c: '#55545d', d: '#2f2e37', dd: '#15141b', l: '#8f8f99', h: '#dcdce4' };
function scold() {
  const f = K.fig(1328, GY), FL = K.FLof(f), sk = T.skin, skF = T.skinF, ch = pal('#5d5054', { d: '#352c33', dd: '#17131a', l: '#94858330'.slice(0, 7) }), chF = pal('#453b40', { d: '#282127', dd: '#121015', l: '#6e6264' });
  const sh = pal('#857a67', { d: '#4c453f', dd: '#262124', l: '#b9ad92' });
  const PV = [240, 494], TO = [244, 462], N = [322, 336], HC = [366, 226], H = 102, HA = 0.1;
  const SN = [290, 356], EN = [404, 428], WN = [500, 330], SF = [338, 354], EF = [396, 424], WF = [446, 324];
  const HN = [258, 500], KN = [326, 634], AN = [310, 750], HF = [226, 500], KF = [212, 638], AF = [158, 750];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  const O = [284, 304], da = 0.1, bd = [Math.cos(da), Math.sin(da)], bw = u => 3.5 * Math.cos(u / 256 * Math.PI * 4) - 1, X = (u, v = 0, z = 0, s) => { const p = add(add(O, mul(bd, u)), [v * 9, -v * 25 + z + (1 - v) * bw(u) - v * bw(u) * 0.6]); return s ? [...p, 1] : p; };
  const hf = frame(HC, HA, H), h = q => hf([q])[0], nose = h([1.02, 0.02]);
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('fiddle', [334, 318], 'head').joint('bell', nose, 'head').joint('skirt', TO, 'pelvis').joint('chain', X(264, 0.5, 8), 'fiddle');

  f.bone('root'); Y.floor(f, [244, GY - 3], 170, 11, { drifts: 3, bits: 10 }); for (const [x, y] of [[96, GY - 2], [62, GY + 1]]) { for (const [a, b, r] of [[0, 0, 9], [15, -3, 3.4], [18, 0, 3], [17, 3, 2.6]]) f.flat(ell([x + a, y + b * 0.6], r, r * 0.4, 0, 8), '#8a8284', { op: 0.75 }); }

  // ================= far arm, up behind the board; far leg, dragged
  F3.limb2(f, SF, EF, WF, [48, 42, 31, 33, 21], skF, ['upperarm_f', 'forearm_f'], {});
  f.bone('forearm_f'); { const X2 = (t, u) => lp(EF, WF, t, u); FL([X2(0.4, -17), X2(0.56, -4), X2(0.44, 8), X2(0.5, 17), X2(1.1, 14), X2(1.1, -14)], chF.c, 0.9); FL([X2(0.6, 3), X2(0.55, 17), X2(1.1, 14), X2(1.1, 2)], chF.dd, 0.6); K.crack(f, X2(0.5, -4), -0.9, 36, 1.7); }
  K.leg(f, HF, KF, AF, [70, 58, 42, 43, 25], skF, ['thigh_f', 'shin_f', 'foot_f'], { foot: { s: 0.94 } });

  // ================= the trunk: a rounded back, every knob of the spine through the sack
  f.bone('torso'); { const g = [[328, 340], [296, 322], [256, 326], [222, 350], [202, 392], [196, 436], [204, 480], [250, 488], [296, 482], [312, 448], [334, 414], [348, 376], [346, 352]];
    form(f, g, B.CL(f, sh, { inkHeavy: 4.4, maxShade: 12 }), () => { FL([[190, 490], [198, 400], [224, 344], [262, 324], [246, 370], [232, 430], [232, 490]], sh.dd, 0.55); FL([[262, 324], [286, 322], [274, 380], [262, 440], [264, 490], [232, 490], [232, 430], [246, 370]], sh.d, 0.5); FL([[316, 384], [340, 380], [328, 420], [308, 450], [302, 420]], sh.l, 0.42); for (const [l, w] of [[[[250, 350], [234, 410], [238, 476]], 12], [[[276, 390], [262, 440], [270, 482]], 11], [[[336, 390], [308, 436], [290, 480]], 11], [[[322, 390], [296, 430], [282, 470]], 9]]) fo(f, l, w, sh);
      for (const [x, y] of [[212, 372], [224, 350], [240, 334], [260, 325]]) { f.stroke([[x - 3, y + 9], [x + 4, y + 1], [x + 12, y + 1]], 4, sh.dd, { op: 0.6 }); f.stroke([[x, y + 3], [x + 6, y - 3], [x + 12, y - 2]], 3, sh.l, { op: 0.65 }); } });
    B.hole(f, 226, 424, 8, sh.l); B.patch(f, [250, 452], 0.12, 13, 13, T.woolF, '#bdb196'); K.ashOn(f, [[212, 372], [230, 344], [262, 324]], 5); }

  // ================= the near leg, forward, taking the weight; the feet blistered on the nave's hot stones
  K.leg(f, HN, KN, AN, [78, 62, 45, 46, 27], sk, ['thigh_n', 'shin_n', 'foot_n'], { foot: { s: 1 } });
  f.bone('shin_n'); K.char(f, [[326, 662], [340, 670], [342, 700], [330, 716], [318, 700], [318, 676]], [[[330, 668], [332, 706]]], { rag: 0.6, crust: { size: 8 } }); f.bone('foot_n'); for (const [x, y, r] of [[336, 772, 5], [352, 776, 4], [322, 780, 3.6]]) B.blister(f, [x, y], r, sk, { c: { c: '#a87f78', d: '#6b4a52', l: '#dcbcb0' } });

  // ================= the shift's foot
  f.bone('skirt'); { const hm = B.hem(f, [[366, 604], [312, 620], [248, 616], [178, 622]], 17, [-0.04, 1]), g = [[298, 464], [248, 474], [200, 466], [184, 520], [172, 580], ...hm.slice().reverse(), [364, 580], [350, 546], [322, 502]];
    form(f, g, B.CL(f, sh, { inkHeavy: 4.4, maxShade: 13 }), () => { FL([[150, 640], [174, 560], [196, 466], [224, 470], [214, 550], [204, 640]], sh.dd, 0.6); FL([[204, 640], [214, 550], [230, 474], [252, 476], [244, 550], [240, 640]], sh.d, 0.6); FL([[290, 510], [320, 530], [350, 570], [352, 592], [322, 580], [300, 550]], sh.l, 0.42); for (const [l, w] of [[[[212, 480], [198, 550], [190, 618]], 14], [[[236, 482], [228, 550], [226, 616]], 13], [[[260, 482], [260, 550], [258, 614]], 13], [[[284, 560], [290, 590], [288, 616]], 11], [[[336, 584], [334, 600], [330, 612]], 9]]) fo(f, l, w, sh, { open: 1 }); for (const [l, w] of [[[[256, 482], [296, 520], [340, 560]], 11], [[[276, 484], [310, 512], [346, 556]], 10]]) fo(f, l, w, sh); });
    K.scorch(f, g, hm, 22, { hot: 0.4 }); B.hole(f, 236, 590, 7, sh.l); B.patch(f, [306, 556], -0.5, 13, 14, T.hide, '#c9bb98'); Y.creep(f, [[344, 616], [358, 610], [366, 602]], 16, 5, {}); Y.creep(f, [[182, 622], [198, 624], [212, 620]], 14, 5, {}); }
  f.bone('pelvis'); { const l = [[198, 468], [244, 480], [286, 478], [304, 468]]; f.stroke(l.map(q => add(q, [0, 9])), 9, '#0d0a0d', { op: 0.45 }); F2.rope(f, l, 8.4, '#93815c'); F2.rope(f, l.map(q => add(q, [0, 8])), 7.6, '#7d6c4e'); F2.rope(f, [[272, 484], [278, 512], [274, 546], [278, 574]], 6, '#93815c', { fray: true }); B.knot(f, [272, 484], 8, '#93815c', 0); }

  // ================= neck; the board's far half with its holes; then the head over it
  f.bone('head'); Q.neck(f, [318, 352], HC, H, HA, Object.assign({}, K.FACE, { gaunt: 1, age: 0.6 }), 38);
  const wd = pal('#46383a', { d: '#272022', dd: '#110e11', l: '#7a6662' });
  f.bone('fiddle');
  { const top = [X(0, 0, 0, 1), X(0, 1, 0, 1)]; for (let u = 24; u < 256; u += 24) top.push(X(u, 1)); top.push(X(262, 1, 0, 1), X(262, 0, 0, 1)); for (let u = 240; u > 0; u -= 24) top.push(X(u, 0));
    form(f, top, { fill: '#5d4b48', shadow: wd.d, light: wd.l, shade: 0.16, maxShade: 4, inkW: 1.7, inkHeavy: 2.6, hatch: false }, () => { for (let i = 0; i < 30; i++) { const u = rnd(f, 0, 230), v = f.r(), l = rnd(f, 14, 50); f.stroke([X(u, v), X(u + l * 0.5, v + 0.03), X(u + l, v)], 1.6, i % 3 ? wd.dd : '#917b74', { op: 0.6 }); } f.line([X(6, 0.5), X(120, 0.5), X(258, 0.5)], 2.6, INK); f.line([X(6, 0.44), X(120, 0.44), X(258, 0.44)], 1.2, '#a28c84', { op: 0.6 }); FL([X(0, 1), X(100, 1), X(120, 0.6), X(60, 0.4), X(0, 0.3)], wd.dd, 0.5); });
    for (const [u, r] of [[52, 27], [163, 17], [217, 18]]) { const c = X(u, 0.5); f.flat(ell(c, r, r * 0.46, da, 18), '#0a080b', { stroke: INK, sw: 1.8 }); f.line(ell(c, r + 1.4, r * 0.46 + 1.4, da, 18).slice(9, 17), 1.4, '#a28c84', { op: 0.6 }); } K.ashOn(f, [X(84, 0.8), X(110, 0.86), X(140, 0.8)], 3, { op: 0.7 }); }
  // the neck where it comes up through the hole
  f.bone('head'); { const c = X(52, 0.5), g = [add(c, [-17, 5]), add(c, [0, 9]), add(c, [18, 5]), h([0.12, 0.42]), h([-0.32, 0.26])]; form(f, g, B.SK(f, pal(K.FACE.skin, { d: K.FACE.shade, dd: '#2a2230', l: K.FACE.light }), { inkW: 1.6, inkHeavy: 3, cast: false }), () => { FL([add(c, [-30, 14]), add(c, [0, 14]), h([-0.1, 0.4]), h([-0.5, 0.2])], '#574a53', 0.7); FL([h([-0.4, 0.2]), h([0.2, 0.3]), h([0.2, 0.46]), h([-0.4, 0.38])], '#2a2230', 0.6); for (const u of [-0.1, 0.02]) f.stroke([h([u, 0.4]), add(c, [u * 90 + 4, 4])], 2, '#2a2230', { op: 0.7 }); }); f.stroke([add(c, [-19, 1]), add(c, [0, 6]), add(c, [19, 2])], 3, '#6d3a3c', { op: 0.6 }); }

  // ================= his own head: what the iron leaves bare at the back. The tonsure's ring, scorched; an ear
  { const v = Object.assign({}, K.FACE, { gaunt: 1, age: 0.6 }), k = H / 98, sk0 = f.part(hf([[0.2, -0.5], [-0.06, -0.55], [-0.28, -0.5], [-0.42, -0.34], [-0.47, -0.12], [-0.44, 0.06], [-0.36, 0.2], [-0.26, 0.28], [-0.1, 0.36], [0.1, 0.3]]), B.SK(f, pal(v.skin, { d: v.shade, dd: '#2a2230', l: v.light }), { inkW: 2, inkHeavy: 4 })); clip(f, sk0, () => FL(hf([[-0.6, -0.6], [-0.3, -0.4], [-0.28, 0.0], [-0.2, 0.4], [-0.6, 0.4]]), v.shade, 0.6));
    Q.locks(f, hf, [[0.0, -0.36], [-0.16, -0.36], [-0.32, -0.26], [-0.42, -0.1]], [[-0.06, -0.12], [-0.2, 0.06], [-0.36, 0.18], [-0.5, 0.2]], 24, '#41383a', { k, w: 0.05, jit: 0.5 }); Q.stubble(f, hf, '#3a3234', { k, n: 20 }); K.crack(f, h([-0.2, -0.48]), 2.4, 26, 1.6); }

  // ================= the mask
  // the ears: cut from one sheet, folded down their length; the far one stands, the near one has been bent and beaten straight again
  const ear = (P, shade) => { const r0 = P[0][0], t = shade ? -0.42 : -0.2; P = P.map(l => l.map(q => { const z = add(r0, rot(sub(q, r0), t)); return q[2] ? [...z, 1] : z; })); const c = shade ? { c: '#3f3e47', d: '#25242c', dd: '#121118', l: '#6a6974', h: '#a9a9b4' } : IR; G.bronze(f, hf(P[0]), { col: c, facet: 13, rim: 2.4, maxShade: 8 }); FL(hf(P[1]), '#131117', 0.88); f.line(hf(P[2]), 2, c.l, { op: 0.85 }); };
  ear([[[0.03, -0.46], [0.07, -0.68], [0.04, -0.92], [-0.08, -1.12], [-0.3, -1.3, 1], [-0.34, -1.08], [-0.32, -0.84], [-0.22, -0.62], [-0.13, -0.44]], [[-0.03, -0.56], [0.0, -0.76], [-0.06, -0.98], [-0.24, -1.18], [-0.22, -0.96], [-0.14, -0.72]], [[-0.15, -0.52], [-0.26, -0.8], [-0.29, -1.14]]], true);
  { const m = [[-0.13, -0.5], [0.1, -0.555], [0.29, -0.45], [0.385, -0.28], [0.41, -0.14], [0.4, 0.0], [0.42, 0.16], [0.41, 0.3], [0.44, 0.4], [0.36, 0.5], [0.2, 0.565], [0.02, 0.53], [-0.12, 0.42], [-0.19, 0.22], [-0.17, 0.02], [-0.22, -0.2]];
    G.bronze(f, hf(m), { col: IR, facet: 12, rim: 3, soot: 0.5, maxShade: 14, after: () => {
      FL(hf([[-0.3, -0.6], [-0.04, -0.6], [-0.02, -0.2], [-0.04, 0.1], [0.04, 0.4], [0.14, 0.62], [-0.3, 0.6]]), IR.dd, 0.5); FL(hf([[0.08, -0.5], [0.24, -0.44], [0.32, -0.3], [0.2, -0.3], [0.08, -0.38]]), IR.l, 0.5);
      // the brow: a ridge raised from behind, jeering, higher in the middle. The apple of the cheek, the chin's knob
      f.stroke(hf([[-0.08, -0.16], [0.04, -0.29], [0.18, -0.3], [0.3, -0.24], [0.38, -0.3]]), 8, IR.dd, { op: 0.8 }); f.stroke(hf([[-0.09, -0.2], [0.03, -0.33], [0.18, -0.345], [0.3, -0.28], [0.38, -0.34]]), 6, IR.l, { op: 0.85 });
      FL(hf([[0.02, 0.02], [0.14, 0.0], [0.24, 0.06], [0.22, 0.16], [0.1, 0.18], [0.02, 0.12]]), IR.l, 0.6); FL(hf([[0.06, 0.03], [0.15, 0.02], [0.19, 0.07], [0.1, 0.09]]), IR.h, 0.5); f.stroke(hf([[-0.02, 0.1], [0.06, 0.2], [0.2, 0.2], [0.28, 0.12]]), 5, IR.dd, { op: 0.75 }); FL(hf([[0.26, 0.42], [0.36, 0.38], [0.4, 0.42], [0.32, 0.48]]), IR.l, 0.7);
      for (const [x, y, a, b] of [[0.3, 0.44, 9, 6], [-0.08, -0.34, 12, 7], [0.02, 0.34, 11, 8], [-0.12, 0.12, 7, 10]]) FL(B.wob(f, ell(h([x, y]), a, b, 0.4, 9), 4), '#6d3f2c', 0.5); } });
    // the grin: a slot sawn out, turned up at its end, five bars across it, and behind them the plate that lies on his tongue
    const mo = hf([[0.08, 0.2], [0.14, 0.27], [0.24, 0.31], [0.34, 0.31], [0.43, 0.28], [0.43, 0.36], [0.33, 0.395], [0.22, 0.39], [0.12, 0.34], [0.06, 0.25]]); f.flat(mo, '#07050a', { stroke: INK, sw: 2.6 }); clip(f, mo, () => { FL(hf([[0.2, 0.36], [0.44, 0.33], [0.44, 0.42], [0.2, 0.42]]), VH.deep, 0.9); FL(hf([[0.16, 0.34], [0.44, 0.345], [0.44, 0.37], [0.18, 0.38]]), '#6a3a3c', 0.9); FL(hf([[0.2, 0.325], [0.44, 0.318], [0.44, 0.34], [0.2, 0.35]]), IR.d, 1); f.line(hf([[0.2, 0.325], [0.44, 0.318]]), 1.4, VH.hot); }); f.line(hf([[0.07, 0.19], [0.13, 0.255], [0.24, 0.295], [0.34, 0.295], [0.43, 0.265]]), 2, IR.h, { op: 0.7 });
    Y.fire(f, hf([[0.12, 0.31], [0.24, 0.35], [0.38, 0.34]]), 38, { n: 5, w: 6, lean: -14, licks: 3, ash: 6, glow: 0, s: 0.8 }); for (const [x, y] of [[0.14, 0.3], [0.21, 0.345], [0.29, 0.352], [0.37, 0.34]]) { const l = hf([[x - 0.005, y - 0.075], [x + 0.004, y + 0.075]]); f.line(l, 6.4, INK, { straight: true }); f.line(l, 3.6, IR.c, { straight: true }); f.line(l.map(q => add(q, [0.8, 0])), 1.2, IR.h, { straight: true, op: 0.85 }); }
    // the jaw's joint
    f.line(hf([[-0.17, 0.2], [-0.04, 0.2], [0.05, 0.225]]), 2.6, INK); f.line(hf([[-0.17, 0.225], [-0.05, 0.225], [0.04, 0.25]]), 1.3, IR.l, { op: 0.7 }); G.rivets(f, [h([-0.15, 0.21])], 5, IR); G.rivets(f, hf([[-0.17, -0.34], [-0.13, 0.02], [0.18, -0.48], [0.0, 0.47]]), 3, IR);
    // spectacles: a doctor's, two hoops of wire riveted to the brow and nose. Under each a slot, and he is looking out of it
    const eye = (c, w, hh, near) => { const s = hf([[c[0] - w, c[1] + 0.014], [c[0] - w * 0.5, c[1] - hh * 0.8], [c[0] + w * 0.4, c[1] - hh], [c[0] + w, c[1] - 0.004], [c[0] + w * 0.4, c[1] + hh * 0.7], [c[0] - w * 0.4, c[1] + hh * 0.7]]); f.flat(s, '#0a070b', { stroke: INK, sw: 2.2 }); clip(f, s, () => { FL(hf([[c[0] - w * 0.8, c[1] + 0.012], [c[0] - w * 0.2, c[1] - hh * 0.36], [c[0] + w * 0.6, c[1] - hh * 0.4], [c[0] + w * 0.86, c[1] + 0.004], [c[0] + w * 0.2, c[1] + hh * 0.5]]), '#b9a69a'); f.stroke(hf([[c[0] - w * 0.8, c[1] + 0.022], [c[0], c[1] + hh * 0.56], [c[0] + w * 0.8, c[1] + 0.014]]), near ? 2.6 : 1.8, '#8c3a34'); FL(ell(h([c[0] + w * 0.34, c[1] - 0.004]), near ? 3.4 : 2.2, near ? 3.6 : 2.6, 0, 10), '#1a1013'); if (near) { f.line(hf([[c[0] - w * 0.6, c[1] + 0.004], [c[0] - w * 0.1, c[1] + 0.01]]), 0.9, '#8c3a34'); FL(ell(h([c[0] + w * 0.42, c[1] - 0.018]), 0.9, 0.9, 0, 6), '#fff'); } FL(hf([[c[0] - w * 1.2, c[1] - hh * 1.3], [c[0] + w * 1.2, c[1] - hh * 1.3], [c[0] + w * 1.1, c[1] - hh * 0.5], [c[0] - w, c[1] - hh * 0.36]]), '#0a070b', 0.85); }); };
    eye([0.33, -0.12], 0.045, 0.036, false); eye([0.13, -0.11], 0.085, 0.048, true);
    const hoop = (c, rx, ry) => { const e = ell(h(c), rx * H, ry * H, HA, 26), l = [...e, e[0], e[1]]; f.line(l.map(q => add(q, [-1.6, 2.4])), 4, '#0c0a0e', { op: 0.5 }); f.line(l, 5.8, INK); f.line(l, 3, IR.c); f.line(e.slice(15, 25), 1.4, IR.h, { op: 0.9 }); }; hoop([0.335, -0.12], 0.07, 0.105); hoop([0.12, -0.105], 0.122, 0.12); f.line(hf([[0.236, -0.14], [0.255, -0.17], [0.275, -0.14]]), 5.6, INK); f.line(hf([[0.236, -0.14], [0.255, -0.17], [0.275, -0.14]]), 2.8, IR.l); f.line(hf([[0.0, -0.12], [-0.1, -0.13], [-0.19, -0.12]]), 5.4, INK); f.line(hf([[0.0, -0.12], [-0.1, -0.13], [-0.19, -0.12]]), 2.6, IR.l); G.rivets(f, [h([-0.17, -0.12])], 2.4, IR);
    // the nose: a cone rolled from sheet, seamed underneath, hooked over at the end
    const sn = [[0.3, -0.05], [0.4, -0.08], [0.58, -0.13], [0.78, -0.13], [0.94, -0.06], [1.05, 0.04], [1.07, 0.14, 1], [0.98, 0.1], [0.86, 0.06], [0.7, 0.06], [0.54, 0.12], [0.42, 0.2], [0.32, 0.16]];
    G.bronze(f, hf(sn), { col: IR, facet: 11, rim: 0, maxShade: 9, after: () => { FL(hf([[0.3, 0.06], [0.54, 0.0], [0.78, -0.03], [1.0, 0.06], [1.1, 0.2], [0.3, 0.3]]), IR.dd, 0.55); FL(hf([[0.42, -0.07], [0.6, -0.11], [0.78, -0.11], [0.9, -0.055], [0.76, -0.07], [0.6, -0.06], [0.44, -0.03]]), IR.h, 0.6); for (const x of [0.52, 0.66, 0.8]) { f.stroke(hf([[x, -0.12], [x + 0.03, -0.03], [x + 0.01, 0.08]]), 2.4, IR.dd, { op: 0.7 }); f.stroke(hf([[x + 0.02, -0.12], [x + 0.05, -0.04]]), 1.6, IR.h, { op: 0.6 }); } FL(B.wob(f, ell(h([0.6, 0.05]), 12, 5, -0.1, 9), 3), '#6d3f2c', 0.6); } });
    f.stroke(hf([[0.34, -0.06], [0.37, 0.04], [0.36, 0.16]]), 3.4, INK, { op: 0.9 }); G.rivets(f, hf([[0.41, -0.02], [0.41, 0.1]]), 2.6, IR); FL(hf([[0.9, 0.04], [0.95, 0.03], [0.99, 0.07], [0.95, 0.085]]), '#08060a', 0.95); }
  ear([[[-0.03, -0.38], [-0.08, -0.6], [-0.2, -0.78], [-0.34, -0.9], [-0.5, -0.92], [-0.66, -0.84, 1], [-0.56, -0.72], [-0.44, -0.56], [-0.3, -0.42], [-0.18, -0.32]], [[-0.1, -0.46], [-0.19, -0.66], [-0.34, -0.8], [-0.5, -0.84], [-0.4, -0.68], [-0.26, -0.52]], [[-0.17, -0.4], [-0.3, -0.52], [-0.44, -0.68], [-0.6, -0.8]]], false); f.stroke(hf([[-0.23, -0.82], [-0.3, -0.7], [-0.36, -0.56]]), 4, IR.dd, { op: 0.85 }); f.stroke(hf([[-0.26, -0.83], [-0.33, -0.71]]), 2, IR.h, { op: 0.7 }); G.rivets(f, hf([[-0.09, -0.41], [-0.14, -0.36]]), 2.6, IR);
  // the strap over the crown and the one round the nape, and the lock where they meet
  for (const l of [[[-0.12, -0.5], [-0.28, -0.52], [-0.43, -0.36], [-0.48, -0.1], [-0.46, 0.06]], [[-0.17, 0.12], [-0.3, 0.12], [-0.46, 0.06]]]) { f.line(hf(l), 13, INK); f.line(hf(l), 9.4, IR.d); f.line(hf(l).map(q => add(q, [1, -2.4])), 1.8, IR.l, { op: 0.75 }); } G.rivets(f, hf([[-0.28, -0.515], [-0.45, -0.28], [-0.3, 0.12]]), 2.4, IR);
  const lock = (p, s, a = 0) => { const F = frame(p, a, s), b = [[-0.3, 0.1], [-0.32, -0.3], [0, -0.56], [0.32, -0.3], [0.3, 0.1]]; f.line(F(b), s * 0.3 + 2.4, INK); f.line(F(b), s * 0.26, IR.l); G.bronze(f, F([[-0.52, 0, 1], [0.52, 0, 1], [0.6, 0.5], [0.44, 0.96], [0, 1.1], [-0.44, 0.96], [-0.6, 0.5]]), { col: IR, facet: 9, rim: 2 }); FL(F(ell([0, 0.44], 0.13, 0.13, 0, 9)), '#060508'); FL(F([[-0.06, 0.46], [0.06, 0.46], [0.09, 0.8], [-0.09, 0.8]]), '#060508'); }; lock(h([-0.5, 0.12]), 18, 0.12);

  // ================= the hands: burnt from the board up, one clawed, one begging
  const char = (r, W, a, L) => { for (const i of [0, 1, 2, 3]) { const j = r.J[i], p = r.S(j.k3), q = r.S(j.k2); if (i !== 2) K.tipBurn(f, p, Math.atan2(p[1] - q[1], p[0] - q[0]), 3.8, { h: 6, lick: i === 1 }); } K.crack(f, add(W, rot([L * 0.16, 2], a)), a - 0.2, L * 0.4, 1.7); K.crack(f, add(W, rot([L * 0.3, -6], a)), a + 0.4, L * 0.2, 1.3, 0); };
  f.bone('hand_f'); { const W = add(WF, [1, -4]), a = -1.2, r = F3.hand(f, W, a, 66, chF, { view: 'palm', fl: 1, sq: 0.9, curls: [0.62, 0.7, 0.8, 0.9], cdir: 1, spread: 0.16, thumb: [-0.7, 0.7] }); char(r, W, a, 60); }
  f.bone('hand_n'); { const W = add(WN, [2, -4]), a = -1.08, r = F3.hand(f, W, a, 74, ch, { view: 'back', fl: -1, sq: 0.92, curls: [0.3, 0.42, 0.55, 0.7], cdir: 1, spread: 0.2, thumb: [-0.8, 0.5] }); char(r, W, a, 72); Y.ash(f, add(W, [14, -50]), 24, 60, 9, 0.9); }

  // ================= the near arm: bare from the shoulder, hanging its weight on the board
  F3.limb2(f, SN, EN, WN, [58, 50, 36, 39, 24], sk, ['upperarm_n', 'forearm_n'], {});
  f.bone('forearm_n'); { const X2 = (t, u) => lp(EN, WN, t, u), g = [X2(0.42, -18), X2(0.5, -8), X2(0.42, 0), X2(0.56, 6), X2(0.46, 18), X2(1.08, 14), X2(1.08, -14)]; FL(g, '#241c24', 0.4); FL(g.map((q, i) => i < 5 ? add(q, mul(norm(sub(WN, EN)), 7)) : q), ch.c, 0.95); FL([X2(0.62, 4), X2(0.56, 18), X2(1.08, 14), X2(1.08, 3)], ch.dd, 0.6); FL([X2(0.6, -12), X2(0.62, -5), X2(1.02, -4), X2(1.02, -9)], ch.l, 0.45); K.crack(f, X2(0.44, -3), -0.86, 46, 2); K.crack(f, X2(0.62, 7), -0.6, 26, 1.5, 0); }
  f.bone('upperarm_n'); K.hole(f, [303, 362], 12, 11, 0.4); K.crack(f, [322, 376], 0.7, 26, 1.6);
  // the armhole of the shift, its edge in threads
  f.bone('torso'); { const g = B.wob(f, [[290, 322], [268, 326], [253, 344], [252, 364], [260, 384], [272, 396], [278, 389], [268, 376], [262, 360], [264, 346], [274, 335], [292, 330]], 2.4); form(f, g, B.CL(f, sh, { inkW: 1.5, inkHeavy: 2.6, cast: false }), () => FL([[250, 390], [256, 340], [262, 340], [262, 366], [274, 396]], sh.dd, 0.5)); B.threads(f, [[274, 392, 13], [262, 376, 9], [280, 330, 8], [268, 384, 16]], sh.l); }

  // ================= the board's near half: over the forearms and the neck
  f.bone('fiddle');
  { const fr = []; for (let u = 0; u <= 262; u += 21.8) fr.push(X(u, 0.34 + 0.0 * u)); const lo = []; for (let u = 262; u >= 0; u -= 21.8) lo.push(X(u, 0, 25)); fr[0].push(1); fr[fr.length - 1] = [...fr[fr.length - 1].slice(0, 2), 1]; lo[0].push(1); lo[lo.length - 1] = [...lo[lo.length - 1].slice(0, 2), 1];
    // the strip of the top that lies nearer than the holes, then the thick edge
    const hol = []; form(f, [...fr, ...lo], { fill: wd.c, shadow: wd.d, light: wd.l, shade: 0.16, maxShade: 5, inkW: 2, inkHeavy: 4.2, hatch: false }, () => { const e = []; for (let u = 0; u <= 262; u += 21.8) e.push(X(u, 0)); FL([...fr.map(q => q.slice(0, 2)), ...e.slice().reverse()], '#5d4b48'); for (let i = 0; i < 26; i++) { const u = rnd(f, 0, 230), z = rnd(f, 2, 24), l = rnd(f, 20, 60); f.stroke([X(u, 0, z), X(u + l * 0.5, 0, z + 1), X(u + l, 0, z)], 1.7, i % 3 ? wd.dd : wd.l, { op: 0.65 }); } FL([...e.map(q => add(q, [0, 15])), ...e.slice().reverse().map(q => add(q, [0, 34]))], wd.dd, 0.6); f.line(e, 2, INK, { op: 0.8 }); f.line(e.map(q => add(q, [0, -1.6])), 2, '#a58f86', { op: 0.75 }); K.crack(f, X(96, 0, 6), 0.16, 60, 2.2); void hol; });
    // iron: straps shrunk round it at both ends and between the wrists, hinge, lock
    for (const [u, w] of [[14, 13], [112, 12], [244, 13]]) { const b = [X(u - w / 2, 0.36, 0, 1), X(u + w / 2, 0.36, 0, 1), X(u + w / 2, 0, 0), X(u + w / 2, 0, 27, 1), X(u - w / 2, 0, 27, 1), X(u - w / 2, 0, 0)]; G.bronze(f, b, { col: IR, facet: 9, rim: 1.6, maxShade: 4 }); G.rivets(f, [X(u, 0, 8), X(u, 0, 19)], 2.6, IR); }
    lock(X(266, 0.3, 24), 20, 0.06);
    Y.creep(f, [X(66, 0, 25), X(76, 0, 26), X(88, 0, 25)], 13, 4, {}); }
  // his offence, nailed on
  { const c = X(168, 0, 48), F = q => frame(c, da + 0.05, 1)(q); K.placard(f, c, da + 0.05, 74, 50, { rows: 4, w: 1.7, st: 0.034 }); for (const x of [-29, 27]) { const p = F([[x, -18]])[0]; f.flat(ell(p, 3.4, 3.2, 0, 9), IR.c, { stroke: INK, sw: 1.4 }); f.line([add(p, [0, -1.4]), add(p, [1.6, -0.6])], 1.3, IR.h); } }
  // what they led him by
  f.bone('chain'); { const p = X(264, 0.5, 8); G.links(f, [add(p, [2, 2]), add(p, [8, 30]), add(p, [7, 64]), add(p, [10, 96])], 9, IR, { rust: 1 }); f.line([add(p, [10, 98]), add(p, [6, 108]), add(p, [12, 114])], 6, INK); f.line([add(p, [10, 98]), add(p, [6, 108]), add(p, [12, 114])], 3, IR.c); }
  // the bell on the nose
  f.bone('bell'); { const p = nose, F = frame(p, 0, 1); f.line(F([[0, 0], [1.5, 8], [0, 14]]), 4.6, INK); f.line(F([[0, 0], [1.5, 8], [0, 14]]), 2, IR.l); G.bronze(f, F([[-4, 13], [0, 10.5], [4, 13], [8, 20], [10, 30], [14, 35, 1], [0, 38], [-14, 35, 1], [-10, 30], [-8, 20]]), { col: G.P.sootbronze, facet: 9, rim: 1.8 }); f.flat(ell(F([[0, 35.6]])[0], 11, 2.6, 0, 12), '#0a080a'); f.flat(ell(F([[1, 39]])[0], 3.4, 3.4, 0, 9), IR.d, { stroke: INK, sw: 1.4 }); f.line(F([[4, 17], [6.4, 28]]), 1.8, '#f0dca8', { op: 0.85 }); }
  return W3.tidy(f);
}
module.exports = { build: scold, heroes: [{ key: 'scold', name: 'The Scold', tier: 'human', w: 700, h: 820, flip: true, build: scold }] };
