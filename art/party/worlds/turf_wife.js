// World II, the Turf-Wife, redrawn (2026-12-23). "She cut turf for the village fires and carried it home on her back. The load has taken root." A
// short, thick, bow-legged woman under a willow frame of cut peat taller than herself. The strap across her brow takes half the weight, her hips the
// rest; she leans so that all of it stands over her feet, and props the front of herself on a stick with both hands. Where the lowest sods lie
// against her back there is no longer a line between them: roots have come over the shoulder and gone in. Built facing right, seen on her right
// side: near = her right arm, lower on the stick; far = her left, above it. Weight over the near foot. Layers: far leg, stack behind her, far arm,
// near leg, skirt and apron, body, roots, head and scarf, strap, stick, hands, near arm.
'use strict';
const H5 = require('./kit_hand5');
const B = require('./kit_mireB');
const { M, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;

function turfWife() {
  const f = B.fig(2323, { groundY: GY }), FL = (p, c, op) => f.flat(p, c, { op });
  const sk = pal('#9d8060', { d: '#604939', dd: '#2c201c', l: '#d2b488' }), skF = M.skinF, wl = pal('#6a5745', { d: '#403329', dd: '#1e1815', l: '#9f8668' }), wlF = pal('#4d3f33', { d: '#2e2620', dd: '#161210', l: '#766250' }), skt = pal('#5a4c3c', { d: '#352d25', dd: '#191613', l: '#8a775c' }), sack = pal('#8f8160', { d: '#564c3a', dd: '#28231c', l: '#c4b48a' }), scarf = pal('#7d7350', { d: '#4a4431', dd: '#23201a', l: '#b2a678' }), stock = pal('#554e42', { d: '#332f29', dd: '#191715', l: '#857b66' });
  const PV = [232, 528], TO = [236, 500], N = [334, 404], SN = [308, 426], EN = [350, 540], WN = [462, 584], SF = [346, 430], EF = [390, 500], WF = [452, 500];
  const HN = [250, 540], KN = [340, 646], AN = [318, 744], HF = [226, 536], KF = [206, 650], AF = [166, 744];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('stack', [246, 440], 'torso').joint('stick', WN, 'hand_n').joint('skirt', PV, 'pelvis').joint('cup', [282, 540], 'pelvis');
  const Q0 = [474, 424], Q1 = [566, GY - 2], qa = Math.atan2(Q1[1] - Q0[1], Q1[0] - Q0[0]), st = y => [Q0[0] + (Q1[0] - Q0[0]) * (y - Q0[1]) / (Q1[1] - Q0[1]), y], CN = st(590), CF = st(502);

  f.bone('root'); B.mud(f, [262, GY - 3], 200, 13, { n: 20 }); B.mud(f, [562, GY - 3], 44, 7, { n: 4, weed: 8 });

  // =========== a leg below the kilted skirt: thick stockings, a leather shoe strapped on a patten that keeps it out of the mud
  const leg = (s, H, K, A, near) => {
    const P = near ? stock : pal('#403b33', { d: '#282520', dd: '#141210', l: '#645c4e' });
    f.bone('foot_' + s); const F = q => q.map(z => [A[0] + z[0], GY + z[1], z[2]]), wd = near ? M.wood : pal('#54452f', { d: '#30271c', dd: '#17120e', l: '#7f6b4a' });
    for (const [x, w] of [[-24, 20], [34, 22]]) { f.part(F([[x, -14, 1], [x + w, -14, 1], [x + w - 2, -1, 1], [x + 2, -1, 1]]), { fill: M.iron.c, shadow: M.iron.dd, light: M.iron.l, shade: 0.4, maxShade: 4, inkW: 1.6, inkHeavy: 2.8, hatch: false }); f.line(F([[x + 3, -11], [x + w - 5, -11]]), 1.3, '#7a4a2a'); }
    form(f, F([[-34, -24, 1], [72, -22], [82, -17], [76, -11, 1], [-34, -12, 1]]), { fill: wd.c, shadow: wd.d, light: wd.l, shade: 0.4, maxShade: 5, inkW: 1.7, inkHeavy: 3, hatch: false }, () => B.grain(f, F([[-34, -17]])[0], F([[80, -16]])[0], 13, wd, 10, 1.6));
    const sh = F([[-27, -56], [18, -58], [30, -46], [52, -39], [70, -31], [74, -23], [-28, -23], [-31, -38]]); form(f, sh, B.LE(f, near ? M.leather : pal('#43301f', { d: '#281c14', dd: '#130e0b', l: '#6e5338' }), { inkHeavy: 3.6 }), () => { FL(F([[-40, -60], [-8, -60], [0, -34], [40, -27], [80, -24], [80, -16], [-40, -16]]), M.leather.d, 0.75); FL(F([[22, -50], [48, -38], [64, -31], [44, -32], [24, -40]]), M.leather.l, 0.5); for (const v of [[[22, -46], [16, -36], [20, -26]], [[34, -42], [28, -34], [30, -26]]]) f.stroke(F(v), 2.6, M.leather.dd, { op: 0.75 }); });
    B.band(f, F([[-32, -30], [-6, -40], [22, -50], [34, -36], [36, -22]]), 7.5, M.leather, { stitch: false, cast: false });
    B.caked(f, [A[0], GY - 60], [A[0] + 18, GY - 4], 44, 0.3, { n: 46, k: 1.1, max: GY - 3 });
    const T = G.leg(f, H, K, [A[0], A[1] - 4], near ? [90, 62, 40] : [80, 56, 37], P, ['thigh_' + s, 'shin_' + s], { after: T => { for (let i = 0; i < 9; i++) f.line([T.at(1.2 + i * 0.09, -1), T.at(1.23 + i * 0.09, 0), T.at(1.2 + i * 0.09, 1)], 1.2, i % 2 ? P.dd : P.l, { op: 0.5 }); B.caked(f, K, A, 24, 0.4, { n: 40 }); } });
    if (near) { f.bone('shin_n'); const c = [T.at(1.14, 1.06), T.at(1.2, 0.3), T.at(1.18, -0.4), T.at(1.1, -1.06)]; for (const d of [9, 0]) { const l = c.map(q => add(q, [0, d])); f.line(l, 13, INK); f.line(l, 9.6, M.linen.c); f.line(l.map(q => add(q, [0, 2.4])), 2.6, M.linen.d, { op: 0.9 }); f.line(l.map(q => add(q, [1, -2.4])), 1.8, M.linen.l, { op: 0.8 }); } B.knot(f, add(c[2], [6, 6]), 6, M.linen.c); } };
  leg('f', HF, KF, AF, false);

  // =========== the frame and what is on it. Its own space: x behind her (0 at the rail against her back), y up the load
  const S0 = [240, 552], sa = 0.15, SF_ = frame(S0, sa, 1), U = q => SF_(q.map(z => [-z[0], -z[1], z[2] || 0]));
  const PC = ['#4b392b', '#3f3025', '#5a4534', '#4f3b2a', '#463628'];
  f.bone('stack');
  { // far rails and the dark between the sods
    for (const [x, y1] of [[14, 440], [140, 470]]) { const l = U([[x, -14], [x + 4, 200], [x - 2, y1]]); f.line(l, 15, INK); f.line(l, 11, '#4a3b28'); }
    FL(U([[6, 4, 1], [150, 2, 1], [148, 396, 1], [12, 396, 1]]), '#120e0c', 1);
    // sods: cut with one spade but no two alike: ends and long sides by turns, some slumped, some split
    let y = 8; const rows = []; while (y < 404) { const h = rnd(f, 27, 38); rows.push([y, h]); y += h - 2; }
    rows.forEach(([y0, h], r) => { let x = -2 - f.r() * 10, k = 0; const end = 150 + rnd(f, 0, 14), L = []; while (x < end) { const w = (r + k) % 2 ? rnd(f, 34, 46) : rnd(f, 58, 82); L.push([x, Math.min(w, Math.max(26, end - x + 6))]); x += w - 1; k++; }
      for (const [x0, w] of L.sort(() => f.r() - 0.5)) { const a = rnd(f, -0.06, 0.06), sag = rnd(f, -2, 3), c = U([[x0 + w / 2, y0 + h / 2 + sag]])[0], F = frame(c, sa + a, 1), hw = w / 2, hh = h / 2, n = Math.max(3, Math.round(w / 13)), o = [];
        for (let i = 0; i <= n; i++) o.push([-hw + w * i / n, -hh + rnd(f, -2, 2.4), i === 0 || i === n ? 1 : 0]); o.push([hw + rnd(f, -3, 2), rnd(f, -4, 4)]); for (let i = n; i >= 0; i--) o.push([-hw + w * i / n, hh + rnd(f, -2.4, 2.4), i === 0 || i === n ? 1 : 0]); o.push([-hw + rnd(f, -2, 3), rnd(f, -4, 4)]);
        const col = PC[Math.floor(f.r() * 5)], lt = mix(col, '#c9a87a', 0.42), dk = mix(col, '#0f0b0a', 0.62);
        form(f, F(o), { fill: col, shadow: dk, light: lt, shade: 0.2, maxShade: 5, inkW: 1.7, inkHeavy: 3.2, hatch: false, cast: true, castOp: 0.5, k: 0.7 }, () => {
          FL(F([[-hw - 4, -hh - 4], [-hw * 0.5, -hh - 4], [-hw * 0.6, hh + 4], [-hw - 4, hh + 4]]), dk, 0.55); FL(F([[-hw - 4, hh * 0.4], [hw + 4, hh * 0.52], [hw + 4, hh + 4], [-hw - 4, hh + 4]]), dk, 0.5); FL(F([[-hw * 0.4, -hh], [hw, -hh], [hw, -hh * 0.45], [-hw * 0.2, -hh * 0.6]]), lt, 0.42);
          for (let i = 0; i < w / 3.2; i++) { const p = [rnd(f, -hw, hw), rnd(f, -hh, hh)], l = rnd(f, 5, 14); f.stroke(F([p, add(p, [l * 0.5, rnd(f, -1.6, 1.6)]), add(p, [l, rnd(f, -1, 1)])]), 1.5, i % 3 ? dk : i % 2 ? '#a98a5c' : lt, { op: 0.7 }); }
          if (f.r() < 0.5) { const x = rnd(f, -hw * 0.5, hw * 0.6); f.line(F([[x, -hh], [x + 3, -hh * 0.3], [x - 2, hh * 0.1], [x + 4, hh]]), 2, '#0f0b0a', { op: 0.85 }); f.line(F([[x + 2, -hh], [x + 5, -hh * 0.3], [x, hh * 0.1]]), 1.1, lt, { op: 0.6 }); } });
        for (let i = 0; i < 2; i++) if (f.r() < 0.5) { const p = F([[rnd(f, -hw * 0.8, hw * 0.8), hh]])[0]; f.line([p, add(p, [rnd(f, -3, 3), 5]), add(p, [rnd(f, -5, 5), rnd(f, 8, 15)])], 1.2, '#8f7750', { op: 0.85 }); } } });
    // the top course: living turf, laid grass up
    const tt = U([[2, 424], [34, 434], [78, 431], [116, 438], [150, 427]]); form(f, [...tt, ...U([[152, 388, 1], [112, 393], [72, 387], [30, 392], [0, 388, 1]])], { fill: '#43382a', shadow: '#1c1712', light: '#77643f', shade: 0.2, maxShade: 5, inkW: 1.8, inkHeavy: 3.2, hatch: false }, () => { for (let i = 0; i < 70; i++) { const p = U([[rnd(f, 0, 152), rnd(f, 388, 436)]])[0]; f.stroke([p, add(p, [rnd(f, -3, 3), 5]), add(p, [rnd(f, -5, 5), 12])], 1.6, i % 3 ? '#1c1712' : i % 2 ? '#9a8152' : '#5a6030', { op: 0.75 }); } }); for (let i = 0; i < 46; i++) { const t = f.r(), p = add(lerp(tt[0], tt[4], t), [0, -4 + Math.sin(t * 9) * 3]), l = rnd(f, 10, 27), d = rnd(f, -9, 9); f.stroke([add(p, [0, 6]), add(p, [d * 0.3, -l * 0.5]), add(p, [d, -l])], 3, i % 3 ? '#5a6030' : i % 2 ? '#8c8a4c' : '#a39858', { op: 0.95 }); } B.moss(f, tt, 13, { hang: 0.45 });
    for (const [x, y, l] of [[64, 430, 46], [74, 430, 62], [88, 430, 38]]) { const p = U([[x, y]])[0], e = add(p, [rnd(f, -12, 12), -l]); f.line([p, add(lerp(p, e, 0.5), [3, 0]), e], 1.8, '#7a7448'); for (let i = 0; i < 9; i++) { const a = -1.57 + rnd(f, -1.3, 1.3), r = rnd(f, 7, 12); f.stroke([e, add(e, rot([r * 0.6, 0], a)), add(e, add(rot([r, 0], a), [0, 2]))], 4.4, i % 3 ? '#ded7bd' : '#a9a189', { op: 0.95 }); } }
    // what grows on it
    B.moss(f, [U([[152, 330]])[0], U([[158, 300]])[0], U([[152, 268]])[0]], 9, { hang: 0.6 }); B.moss(f, U([[120, 232], [96, 236], [70, 230]]), 8, { hang: 0.5 }); B.moss(f, U([[60, 116], [36, 120], [10, 112]]), 9, { hang: 0.4 });
    B.caps(f, [[...U([[92, 236]])[0], 0.06, 0.62, '#a58a58'], [...U([[78, 236]])[0], 0.3, 0.44, '#93794a'], [...U([[108, 234]])[0], -0.3, 0.36, '#b39c68'], [...U([[158, 206]])[0], -0.7, 0.5, '#93794a'], [...U([[160, 196]])[0], -1.0, 0.34, '#a58a58']]);
    for (const [x, y, a, z] of [[156, 128, 3.1, 24], [158, 116, 3.3, 18], [152, 356, 3.0, 20]]) B.bracket(f, U([[x, y]])[0], a, z, { up: -1, moss: true });
    // the near rails, the shelf they stand on, the lacing
    for (const [x, y1] of [[4, 446], [146, 462]]) { const R = W3.rib(U([[x, -22], [x + 3, 120], [x - 2, 300], [x + 2, y1]]), [8, 7.6, 7, 5.6], 10), b = R.band(0, 1, 1, -1, 30); form(f, b, { fill: '#7d6844', shadow: '#40321f', light: '#b89f6c', shade: 0.4, maxShade: 4, inkW: 1.9, inkHeavy: 3.4, hatch: false }, () => { for (let i = 0; i < 40; i++) { const u = f.r(), v = rnd(f, -0.8, 0.8); f.stroke([R.on(u, v), R.on(u + 0.02, v), R.on(u + 0.05, v)], 1.5, i % 3 ? '#2f2417' : '#cdb682', { op: 0.65 }); } for (const u of [0.24, 0.53, 0.8]) { f.stroke([R.on(u, 1), R.on(u + 0.008, 0), R.on(u, -1)], 3, '#2f2417', { op: 0.8 }); f.stroke([R.on(u + 0.012, 1), R.on(u + 0.02, 0), R.on(u + 0.012, -1)], 2, '#cdb682', { op: 0.6 }); } }); }
    for (const y of [-4, 140, 290, 420]) { const R = W3.rib(U([[-10, y - 3], [70, y + 2], [162, y + 1]]), [6.4, 6, 6], 8); form(f, R.band(0, 1, 1, -1, 16), { fill: '#6d5a3b', shadow: '#382b1b', light: '#a89060', shade: 0.4, maxShade: 4, inkW: 1.8, inkHeavy: 3, hatch: false }, () => { for (let i = 0; i < 16; i++) { const u = f.r(), v = rnd(f, -0.7, 0.7); f.stroke([R.on(u, v), R.on(u + 0.04, v), R.on(u + 0.1, v)], 1.4, i % 3 ? '#2a2014' : '#cdb682', { op: 0.65 }); } }); for (const x of [4, 146]) { const p = U([[x, y]])[0], F = frame(p, sa, 1); for (const s of [1, -1]) B.F2.rope(f, F([[-10, -8 * s], [0, 0], [10, 8 * s]]), 5.4, '#9c875a'); } }
    B.F2.rope(f, U([[4, 418], [80, 366], [146, 300], [76, 214], [4, 148], [84, 80], [146, 4]]), 6.6, '#a08b5e');
    // the turf spade, slung across the load: a long shaft, a T for the hands, the narrow blade with its one wing
    { const a = U([[176, 330]])[0], b = U([[112, 24]])[0], an = Math.atan2(b[1] - a[1], b[0] - a[0]), F = frame(a, an, 1), L = E.len(sub(b, a)); f.stroke([a, lerp(a, b, 0.5), b].map(q => add(q, [-5, 8])), 13, '#0d0a0a', { op: 0.4 }); form(f, F([[-6, -6.4], [L, -7.4], [L, 7.4], [-6, 6.4]].map(z => [...z, 1])), { fill: '#8a7049', shadow: '#483622', light: '#c4a872', shade: 0.4, maxShade: 4, inkW: 1.8, inkHeavy: 3.2, hatch: false }, () => B.grain(f, a, b, 12, pal('#8a7049', { dd: '#33261a', l: '#d3ba84' }), 22, 1.6)); f.part(F([[-15, -25], [-5, -26], [-4, 26], [-15, 25]]), { fill: '#8a7049', shadow: '#483622', light: '#c4a872', shade: 0.4, maxShade: 4, inkW: 1.8, inkHeavy: 3.2, hatch: false });
      const I = M.iron, bl = [[L - 26, -7, 1], [L - 8, -9], [L + 4, -19, 1], [L + 92, -17], [L + 106, -14, 1], [L + 108, 13, 1], [L + 60, 17], [L + 44, 19], [L + 40, 48, 1], [L + 24, 46, 1], [L + 4, 20], [L - 8, 9], [L - 26, 7, 1]]; form(f, F(bl), { fill: I.c, shadow: I.d, light: I.l, shade: 0.3, maxShade: 6, inkW: 1.8, inkHeavy: 3.2, hatch: false, k: 0.7 }, () => { FL(F([[L, 2], [L + 110, 3], [L + 110, 20], [L, 24]]), I.dd, 0.5); for (let i = 0; i < 12; i++) { const p = [L + rnd(f, 0, 96), rnd(f, -16, 26)]; FL(F(ell(p, rnd(f, 3, 11), rnd(f, 2, 5), 0.1, 7)), i % 2 ? '#74452a' : '#4b2c1c', 0.7); } FL(F([[L + 78, -20], [L + 112, -18], [L + 112, 16], [L + 88, 18]]), '#3a2c21', 0.6); f.line(F([[L + 100, -12], [L + 104, 12]]), 2.2, '#c9c6ba', { op: 0.8 }); }); G.rivets(f, F([[L - 16, 0], [L - 2, 0]]), 2.8, I);
      for (const t of [0.24, 0.72]) for (const d of [0, 8]) { const p = add(lerp(a, b, t), rot([d, 0], an)), n = rot([0, 11], an); B.F2.rope(f, [sub(p, n), p, add(p, n)], 5.4, '#9c875a'); } } }

  // =========== the far arm to the stick
  F3.sleeve(f, SF, EF, lerp(EF, WF, 0.3), [66, 62, 54, 50, 46], wlF, ['upperarm_f', 'forearm_f'], { full: 0.5 });
  { f.bone('forearm_f'); B.flesh(f, W3.rib([lerp(EF, WF, 0.22), lerp(EF, WF, 0.6), lerp(EF, WF, 1.2)], [20, 19, 14], 7), skF, () => {}); const R = W3.rib([lerp(EF, WF, 0.14), lerp(EF, WF, 0.42)], [24, 23], 5); form(f, R.band(0, 1, 1, -1, 6), B.CL(f, wlF), () => f.line([R.on(0.6, 1.1), R.on(0.66, 0), R.on(0.6, -1.1)], 1.6, wlF.dd)); }

  leg('n', HN, KN, AN, true);

  // =========== the skirt: thick brown wool kilted into the belt, short in front, dragging behind; over it a sackcloth apron
  f.bone('skirt');
  { const hm = B.hem(f, [[366, 684], [300, 702], [226, 700], [152, 690]], 22, [-0.04, 1]), g = [[300, 504], [250, 500], [196, 512], [164, 548], [148, 610], ...hm.slice().reverse(), [386, 650], [376, 610], [340, 556]];
    form(f, g, B.CL(f, skt, { inkHeavy: 4.4, maxShade: 14 }), () => {
      FL([[130, 720], [150, 600], [170, 536], [204, 520], [196, 580], [190, 640], [196, 720]], skt.dd, 0.55); FL([[196, 720], [190, 640], [200, 570], [230, 520], [246, 560], [244, 640], [262, 720]], skt.d, 0.65); FL([[262, 556], [320, 590], [368, 632], [372, 656], [336, 652], [290, 610]], skt.l, 0.36);
      for (const [l, w] of [[[[204, 520], [184, 600], [172, 694]], 15], [[[232, 516], [222, 610], [216, 700]], 16], [[[262, 520], [262, 610], [258, 700]], 15], [[[288, 540], [308, 620], [300, 696]], 14], [[[340, 650], [336, 674], [330, 694]], 10]]) fo(f, l, w, skt, { open: 1, grow: 0.7 }); for (const [l, w] of [[[[250, 540], [300, 580], [356, 626]], 10], [[[270, 520], [316, 552], [360, 604]], 9]]) fo(f, l, w, skt);
      B.rot_(f, 140, 390, 654, 716, { op: 0.62, spots: 50 }); });
    B.hole(f, 236, 676, 7); B.hole(f, 190, 662, 6); B.mould(f, [214, 688], 16, 8, { k: 0.8 }); B.patch(f, [190, 606], 0.14, 14, 17, M.linen);
    const ah = B.hem(f, [[388, 662], [362, 680], [330, 676], [304, 682]], 18, [0, 1]), a = [[342, 508], [320, 516], [296, 540], [290, 590], [298, 640], ...ah.slice().reverse(), [392, 640], [382, 600], [360, 552]];
    form(f, a, B.CL(f, sack, { inkHeavy: 3.8, maxShade: 9, tex: 'weave2323', texOp: 0.7 }), () => { FL([[280, 540], [312, 530], [314, 600], [322, 690], [280, 690]], sack.d, 0.75); FL([[336, 540], [372, 610], [384, 646], [362, 646], [336, 590]], sack.l, 0.42); for (const [l, w] of [[[[318, 524], [326, 590], [330, 676]], 11], [[[334, 520], [352, 590], [360, 676]], 11]]) fo(f, l, w, sack, { open: 1 }); FL([[290, 640], [330, 632], [400, 628], [400, 700], [290, 700]], '#231c16', 0.55); for (let i = 0; i < 26; i++) FL(ell([rnd(f, 300, 384), rnd(f, 560, 680)], rnd(f, 2, 7), rnd(f, 1.5, 4), 0, 7), i % 2 ? '#3a2d22' : '#4d3c2c', 0.6); }); B.hole(f, 344, 650, 6, sack.l); }

  // =========== the body: a thick back bent like a yoke, wool bodice, sleeves shoved up
  f.bone('torso');
  { const g = [[366, 404], [334, 392], [296, 396], [256, 420], [224, 458], [204, 500], [200, 530], [260, 542], [330, 530], [346, 508], [354, 474], [372, 444], [376, 420]];
    form(f, g, B.CL(f, wl, { inkHeavy: 4.4, maxShade: 14 }), () => { FL([[190, 540], [212, 480], [250, 424], [286, 400], [284, 440], [256, 490], [250, 545]], wl.dd, 0.5); FL([[284, 400], [310, 396], [300, 450], [280, 500], [276, 545], [240, 545], [252, 480]], wl.d, 0.55); FL([[330, 420], [364, 420], [366, 446], [346, 470], [326, 460]], wl.l, 0.38); for (const [l, w] of [[[[270, 430], [264, 480], [280, 530]], 11], [[[350, 450], [318, 484], [296, 530]], 11], [[[340, 420], [320, 470], [312, 526]], 9]]) fo(f, l, w, wl); });
    // the belt: rope, twice round
    const l = [[204, 512], [250, 530], [304, 530], [346, 514]]; f.stroke(l.map(q => add(q, [0, 10])), 11, '#0d0a0a', { op: 0.45 }); B.F2.rope(f, l, 9, '#9c875a'); B.F2.rope(f, l.map(q => add(q, [0, 10])), 8.4, '#8a764c'); B.knot(f, [322, 532], 7, '#9c875a');
    // the ridge along her spine, under the frame: knots of fungus, the oldest at the nape
    for (const [x, y, r] of [[212, 494, 8], [220, 474, 10], [232, 454, 11.5], [247, 435, 12.5], [264, 418, 12], [282, 405, 10]]) B.blister(f, [x, y], r, wl, { c: { c: '#8a7a50', d: '#524630', l: '#c4b684' } }); for (const [x, y, a, z] of [[208, 508, 3.3, 20], [216, 486, 3.0, 23], [230, 462, 3.4, 18]]) B.bracket(f, [x, y], a, z, { up: -1 }); }
  // shoulder ropes of the frame, and the roots that came over with them
  { const l = [[262, 420], [296, 396], [330, 410], [334, 450], [306, 496], [256, 520]]; f.stroke(l.map(q => add(q, [-3, 6])), 14, '#0d0a0a', { op: 0.4 }); B.F2.rope(f, l, 11, '#a08b5e'); }
  { const sod = B.wob(f, [[240, 402], [262, 384], [294, 380], [314, 392], [306, 412], [282, 422], [256, 428], [240, 420]], 5); form(f, sod, { fill: '#463628', shadow: '#1f1713', light: '#7d634a', shade: 0.35, maxShade: 8, inkW: 1.8, inkHeavy: 3.6, hatch: false }, () => { for (let i = 0; i < 40; i++) { const p = [rnd(f, 238, 314), rnd(f, 380, 428)]; f.stroke([p, add(p, [6, 1]), add(p, [12, -1])], 1.6, i % 3 ? '#1f1713' : '#94774f', { op: 0.7 }); } }); B.moss(f, [[246, 396], [270, 382], [298, 380], [316, 392]], 11, { hang: 0.5 }); B.caps(f, [[266, 384, -0.12, 0.6, '#a58a58'], [284, 380, 0.16, 0.44, '#93794a'], [252, 394, -0.5, 0.36, '#b39c68']]);
    for (const [l, w] of [[[[304, 404], [326, 424], [330, 452], [342, 474]], 7], [[[292, 416], [302, 440], [296, 466], [304, 488]], 6], [[[310, 396], [338, 404], [356, 420]], 5.4]]) { f.stroke(l, w + 3.4, INK); f.stroke(l, w, '#7a6242'); f.stroke(l.map(q => add(q, [1, -1])), w * 0.36, '#b99b68', { op: 0.85 }); } }

  // =========== the cup on its string
  f.bone('cup'); { B.cord(f, [[284, 536], [282, 552], [284, 566]], 2.8); form(f, [[270, 566], [298, 566], [295, 590], [287, 604], [278, 602], [272, 588]], { fill: '#a08c62', shadow: '#54452f', light: '#dcca9a', shade: 0.4, maxShade: 6, inkW: 1.7, inkHeavy: 3, hatch: false }, () => { f.flat([[268, 580], [298, 576], [298, 584], [270, 590]], '#5d4a32', { op: 0.6 }); f.stroke([[290, 570], [288, 586], [284, 598]], 3.4, '#efe2b8', { op: 0.7 }); }); f.flat(ell([284, 566], 14, 4, 0, 12), '#1a1410', { stroke: INK, sw: 1.7 }); f.line(ell([284, 566], 14, 4, 0, 12).slice(0, 7), 1.6, '#dcca9a', { op: 0.8 }); }

  // =========== the head: broad, weathered, thrust forward against the strap, the scarf dragged back by it
  f.bone('head');
  B.flesh(f, W3.rib([[318, 420], [340, 402], [368, 380]], [27, 25, 25], 7), sk, () => { for (const l of [[[344, 380], [356, 398], [352, 420]], [[358, 374], [370, 392], [366, 410]]]) f.stroke(l, 4.4, sk.dd, { op: 0.65 }); });
  const HC = [394, 356], HA = 0.42, H = 108, hF = frame(HC, HA, H);
  F2.head(f, hF, sk, { gaunt: 0.35, old: 1, lid: 0.6, eye: '#c9c1a2', pupil: '#17130f', mouth: 'shut', ear: false, browCol: '#4b3b2c', browW: 5, lip: '#7d5446', out: { fore: [0.3, -0.44], brow: [0.42, -0.13], bridge: [0.435, 0.03], tip: [0.525, 0.14], under: [0.5, 0.2], sept: [0.41, 0.2], ulip: [0.42, 0.25], chin: [0.44, 0.42], chin2: [0.38, 0.5], jaw: [0.2, 0.53], angle: [-0.04, 0.46], angle2: [-0.16, 0.36] },
    under: (L, S) => { S([[0.16, 0.06], [0.34, 0.08], [0.34, 0.24], [0.2, 0.26]], '#8d4a38', 0.3); for (const v of [[[0.3, 0.2], [0.24, 0.3], [0.27, 0.42]], [[0.23, 0.18], [0.17, 0.3], [0.19, 0.42]]]) L(v, 2.2, sk.dd, 0.6); for (const x of [0.32, 0.35, 0.38]) L([[x, 0.215], [x + 0.004, 0.25]], 1.4, INK, 0.5); } });
  B.blister(f, hF([[0.12, 0.34]])[0], 5, sk);
  { const c = [[0.35, -0.3], [0.3, -0.47], [0.1, -0.62], [-0.16, -0.64], [-0.42, -0.5], [-0.58, -0.22], [-0.6, 0.1], [-0.5, 0.38], [-0.3, 0.5], [-0.12, 0.5], [0.02, 0.6], [0.16, 0.6], [0.06, 0.44], [-0.04, 0.24], [-0.02, 0.0], [0.08, -0.18], [0.24, -0.27]];
    form(f, hF(c), B.CL(f, scarf, { inkHeavy: 4.2, maxShade: 10 }), () => { FL(hF([[-0.7, -0.5], [-0.38, -0.5], [-0.36, 0.1], [-0.24, 0.4], [0.02, 0.66], [-0.7, 0.66]]), scarf.dd, 0.5); FL(hF([[0.0, -0.56], [0.22, -0.48], [0.28, -0.34], [0.06, -0.3], [-0.12, -0.4]]), scarf.l, 0.4); for (const [v, w] of [[[[0.2, -0.24], [-0.1, -0.08], [-0.26, 0.3]], 10], [[[0.06, -0.16], [-0.14, 0.1], [-0.2, 0.42]], 9], [[[0.2, -0.3], [-0.2, -0.24], [-0.5, 0.06]], 10], [[[-0.06, 0.2], [-0.14, 0.36], [-0.04, 0.52]], 8]]) fo(f, hF(v), w, scarf); for (let i = 0; i < 24; i++) { const p = hF([[rnd(f, -0.55, 0.26), rnd(f, -0.6, 0.45)]])[0]; f.flat(ell(p, 2, 1.6, 0, 5), i % 2 ? '#d3c795' : '#3d3828', { op: 0.6 }); } });
    // knotted under the chin; a hank of grey hair out of it
    form(f, hF([[0.1, 0.52], [0.2, 0.5], [0.24, 0.58], [0.2, 0.66], [0.1, 0.64]]), B.CL(f, scarf, { cast: false, inkHeavy: 2.8 })); for (const v of [[[0.12, 0.62], [0.04, 0.72], [-0.02, 0.9], [0.08, 0.86], [0.18, 0.68]], [[0.18, 0.62], [0.24, 0.76], [0.32, 0.86], [0.36, 0.76], [0.26, 0.6]]]) form(f, hF(v), B.CL(f, scarf, { inkHeavy: 2.8, maxShade: 5 }));
    for (const v of [[[0.24, -0.27], [0.14, -0.16], [0.08, 0.02]], [[0.3, -0.3], [0.24, -0.2], [0.16, -0.1]]]) F3.lock(f, hF(v), 8, { c: '#8a8370', d: '#524d42', dd: '#282520', l: '#c9c1a6' }, { inkW: 1.1 }); }
  // the strap: its groove, the leather over the brow, both ends going back to the frame
  { const sx = [hF([[0.395, -0.205]])[0], hF([[0.33, -0.235]])[0], hF([[0.12, -0.3]])[0], hF([[-0.24, -0.33]])[0], hF([[-0.58, -0.25]])[0], [306, 312]]; f.stroke([hF([[0.41, -0.115]])[0], hF([[0.3, -0.15]])[0], hF([[0.14, -0.21]])[0]], 6, sk.dd, { op: 0.75 }); const R = B.band(f, sx, 15, M.leather, {}); B.F2.rope(f, [R.on(0.99, 0), [288, 304], U([[4, 262]])[0]], 7.4, '#a08b5e'); void R; }

  // =========== the stick: a thorn pole, bark left on below the hands
  f.bone('stick');
  { const R = W3.rib([Q0, st(520), st(660), Q1], [8.4, 8.6, 8.4, 7], 9), b = R.band(0, 1, 1, -1, 26); f.part(B.wob(f, ell(add(Q0, [-2, -2]), 14, 11, 0.4, 10), 3), { fill: '#7a6240', shadow: '#3b2d1d', light: '#b89c68', shade: 0.4, inkW: 1.8, inkHeavy: 3.2, hatch: false }); form(f, b, { fill: '#7a6240', shadow: '#3b2d1d', light: '#b89c68', shade: 0.4, maxShade: 5, inkW: 1.9, inkHeavy: 3.6, hatch: false }, () => { FL(R.band(0.5, 1, 1.2, -1.2), '#3d2f22', 0.75); for (let i = 0; i < 44; i++) { const u = f.r(), v = rnd(f, -0.8, 0.8); f.stroke([R.on(u, v), R.on(u + 0.03, v), R.on(u + 0.07, v)], 1.7, i % 3 ? '#271d13' : '#cbb17c', { op: 0.65 }); } FL(R.band(0.86, 1, 1.2, -1.2), '#191310', 0.7); }); for (const [u, s] of [[0.1, 1], [0.38, -1], [0.56, 1], [0.72, -1]]) { const p = R.on(u, s * 0.9), q = R.at(u), e = add(p, add(mul(q.n, s * 9), mul(q.d, -6))); f.flat([add(p, mul(q.d, -7)), [...e, 1], add(p, mul(q.d, 6))], '#5d4930', { stroke: INK, sw: 1.7 }); } B.caked(f, R.on(0.84, 0), Q1, 8, 0, { n: 16, max: GY - 2 }); }

  f.bone('hand_f'); H5.re(f, () => B.grasp(f, CF, qa, WF, 44, skF, { ts: -1 }), () => H5.around(f, CF, qa, WF, 42, skF, { E: EF, bar: 8 }));
  // =========== the near arm: bare from the elbow, thick, brown
  { f.bone('forearm_n'); const R = W3.rib([lerp(EN, WN, -0.02), lerp(EN, WN, 0.32), lerp(EN, WN, 0.7), lerp(EN, WN, 1.16)], [25, 30, 21, 16.5], 8); B.flesh(f, R, sk, () => { for (const v of [-0.4, 0.05, 0.4]) f.stroke([R.on(0.34, v), R.on(0.66, v), R.on(1, v * 0.8)], 2.8, sk.dd, { op: 0.55 }); for (let i = 0; i < 18; i++) { const z = R.on(rnd(f, 0.2, 0.9), rnd(f, -0.7, 0.6)); FL(ell(z, rnd(f, 1, 4), rnd(f, 0.8, 2), 0.4, 6), '#4a3728', 0.6); } }); for (const [u, v, r] of [[0.4, 0.4, 5], [0.5, 0.1, 3.6], [0.72, 0.5, 4]]) B.blister(f, R.on(u, v), r, sk);
    F3.sleeve(f, SN, EN, lerp(EN, WN, 0.2), [84, 78, 68, 66, 62], wl, ['upperarm_n', 'forearm_n'], { full: 0.6 });
    f.bone('forearm_n'); const C = W3.rib([lerp(EN, WN, 0.05), lerp(EN, WN, 0.27)], [33, 31], 5); form(f, C.band(0, 1, 1, -1, 6), B.CL(f, wl, { inkHeavy: 3.4 }), () => { fo(f, [C.on(0.3, 1), C.on(0.5, 0), C.on(0.4, -1)], 6, wl); }); }
  f.bone('hand_n'); B.grasp(f, CN, qa, WN, 49, sk, { ts: -1 });
  // moss and a root crossing onto the sleeve
  f.bone('upperarm_n'); { const l = [[304, 398], [318, 420], [312, 448], [326, 474], [322, 494]]; f.stroke(l, 9.6, INK); f.stroke(l, 6.4, '#7a6242'); f.stroke(l.map(q => add(q, [1, -1])), 2.4, '#b99b68', { op: 0.85 }); const l2 = [[318, 420], [338, 438], [342, 458]]; f.stroke(l2, 7, INK); f.stroke(l2, 4.2, '#7a6242'); B.moss(f, [[284, 408], [300, 394], [322, 398]], 10, { hang: 0.4 }); B.bracket(f, [286, 432], 3.2, 15, { up: -1 }); }
  return W3.tidy(f);
}
module.exports = { build: turfWife, heroes: [{ key: 'turf_wife', name: 'Turf-Wife', tier: 'human', w: 600, h: 820, flip: true, build: turfWife }] };
