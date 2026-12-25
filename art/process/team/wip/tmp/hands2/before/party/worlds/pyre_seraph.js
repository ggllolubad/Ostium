// World XIII, the Pyre Seraph, redrawn (2026-12-23). "An angel sent to put out the pyre. It went in to look."
// It came with a ewer of water. The ewer still hangs from its hand, cracked and dry. What the fire left is a body of ash that keeps its shape because
// it has been told to: robe, arms, breast, all one grey, crazed like dried clay, letting go at the hem. Of the head there is a face, a calm and lovely one, and
// behind the face nothing: the skull is open from brow to nape and the black fire stands out of it where the hair was. The six wings are bones and quills, each
// feather burnt back to its shaft with rags of vane on it: the upper pair up over the head, the middle pair spread, the lower pair let down over the feet.
// The halo is broken, its gold gone black. Faces right, breast turned to us; it hangs in the air. Behind to front: far wings, halo, far arm, far leg, near leg,
// robe, near wings from the shoulder blade, near arm and ewer, neck and head.
'use strict';
const A = require('./kit_pyreA');
const N = require('./kit_pits2');
const { limbR } = require('./kit_foefix');
const { Q, G, E, INK, F2, F3, V2, C, pal, clip, split, side, rnd, vfire, flakes, vcrack, vtree, eaten, man, shadow, COLD } = A;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const GY = 1370;
// a burnt feather from p along a: L long, W the half width it had, bend how it curves. What is left of the vane clings to the shaft in rags
function quill(f, p, a, L, W, bend, far, o = {}) {
  const c = t => add(p, rot([L * t, bend * L * Math.pow(t, 1.8)], a)), nn = t => { const d = norm(sub(c(Math.min(1, t + 0.03)), c(Math.max(0, t - 0.03)))); return [-d[1], d[0]]; }, n = 16, pr = t => W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.92)), 0.6), gone = f.r() * 5;
  const side_ = s => { const o = []; for (let i = 3; i <= n; i++) { const t = i / n, bite = Math.sin(i * 1.7 + gone) + Math.sin(i * 0.9 + gone * 2.3) > 0.55 ? 0.22 : rnd(f, 0.7, 1.12); o.push([...add(c(t - 0.02 + (i % 2) * 0.035), mul(nn(t), s * pr(t) * bite * (s > 0 ? 1 : 0.66))), i % 2]); } return o; };
  const u = side_(1), l = side_(-1), body = far ? '#1b191f' : '#262229', li = far ? '#36323a' : '#4d4650', tip = [...c(1.02), 1];
  f.flat([c(0.16), ...u, tip, ...l.slice().reverse()], body, { stroke: INK, sw: 1.5 });
  f.flat([c(0.2), ...l.map(q => lerp(c(0.5), q, 1)).slice(0, -1), c(0.96)], mix(body, li, 0.4), { op: 0.8 });
  for (let i = 0; i < n * 1.4; i++) { const t = rnd(f, 0.22, 0.94), s = i % 2 ? 1 : -1, k = pr(t) * rnd(f, 0.4, 0.8) * (s > 0 ? 1 : 0.6); f.line([c(t), add(c(Math.min(1, t + 0.07)), mul(nn(t), s * k))], 1.2, i % 3 ? li : '#0d0b10', { op: 0.85 }); }
  const sp = [0, 0.25, 0.5, 0.75, 1].map(c); f.line(sp, 5, INK); f.line(sp.slice(0, 4), 2.8, far ? '#5d5553' : '#938882'); f.line(sp.slice(3), 1.6, far ? '#4c4648' : '#7d7470');
  const e = (f.r() < 0.5 ? u : l), i0 = Math.floor(rnd(f, 3, 8)); f.line(e.slice(i0, i0 + 5).map(q => q.slice(0, 2)), 1.5, COLD.edge, { op: far ? 0.55 : 0.9, straight: true });
  if (o.fire) vfire(f, [add(c(0.9), [0, 4])], L * o.fire, { n: 2, w: 8, lean: -L * 0.05, licks: 1, ash: 0, s: 1.3 });
}
const BC = { c: '#544c4e', d: '#302b30', dd: '#141116', l: '#968b87' }, BF = { c: '#39343a', d: '#221f25', dd: '#0e0c11', l: '#665e60' };
// a wing: k its name, r root, e elbow, w wrist, h the hand's end; prim [from, to] angles of the primaries, sec of the secondaries, their lengths; flip: which way they bend
function wing(f, k, far, r, e, w, h, prim, Lp, sec, Ls, bend, o = {}) {
  const b = ['wing_' + k, 'wing_' + k + '_2', 'wing_' + k + '_3'], P = far ? BF : BC, np = o.np || 9, ns = o.ns || 8, W = o.W || 17;
  f.bone(b[2]); const ord = [...Array(np).keys()]; for (const i of ord) { const t = i / (np - 1), q = lerp(h, w, Math.pow(t, 0.8)), a = prim[0] + (prim[1] - prim[0]) * t; if ((i * 7 + k.length + (far ? 2 : 0)) % 11 === 4) { f.line([q, add(q, rot([Lp * 0.24, 0], a))], 5, INK); f.line([q, add(q, rot([Lp * 0.23, 0], a))], 2.6, P.l); continue; } quill(f, q, a, Lp * (1 - 0.32 * Math.pow(t, 1.4)) * (0.92 + (i * 5 % 4) * 0.045), W, bend, far, { fire: i % 4 === 1 ? 0.24 : 0 }); }
  f.bone(b[1]); for (let i = 0; i < ns; i++) { const t = i / (ns - 1), q = lerp(w, e, 0.04 + t * 0.92), a = sec[0] + (sec[1] - sec[0]) * t; if ((i * 5 + (far ? 1 : 3)) % 9 === 2) continue; quill(f, q, a, Ls * (1 - 0.2 * Math.abs(t - 0.3)) * (0.9 + (i * 3 % 5) * 0.05), W * 0.95, bend * 0.8, far, { fire: i % 5 === 3 ? 0.2 : 0 }); }
  f.bone(b[0]); for (let i = 0; i < 4; i++) { const q = lerp(e, r, 0.12 + i * 0.2), a = sec[1] + (o.ter ?? 0.12) * i; quill(f, q, a, Ls * (0.72 - i * 0.1), W * 0.85, bend * 0.7, far); }
  // small coverts, singed to stubs along the leading edge
  for (const [bn, p0, p1, n, a0, a1] of [[b[1], w, e, 13, sec[0], sec[1]], [b[2], h, w, 9, prim[0] + (prim[1] - prim[0]) * 0.3, prim[1]]]) { f.bone(bn); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, q = lerp(p0, p1, t), a = a0 + (a1 - a0) * t + rnd(f, -0.2, 0.2); const l = rnd(f, 24, 46), X = (x, y, z) => [...add(q, rot([x * l, y * l], a)), z]; f.flat([X(-0.1, -0.16), X(0.4, -0.24), X(0.8, -0.14, 1), X(0.66, 0), X(1, 0.08, 1), X(0.6, 0.2), X(-0.1, 0.16)], i % 3 ? (far ? '#242127' : '#322d34') : (far ? '#2f2a31' : '#453f47'), { stroke: INK, sw: 1.4 }); f.line([X(0, 0).slice(0, 2), X(0.7, 0.02).slice(0, 2)], 1.2, P.l, { op: 0.7 }); } }
  const bn = (a, c, wd) => F2.longBone(f, a, c, wd, { c: P }); f.bone(b[2]); bn(w, h, 15); { const d = norm(sub(h, w)), m = [-d[1], d[0]], s = o.th || 1; const p = lerp(w, h, 0.1); f.part([add(p, mul(m, -4 * s)), add(add(p, mul(d, 20)), mul(m, -20 * s)), [...add(add(p, mul(d, 48)), mul(m, -28 * s)), 1], add(add(p, mul(d, 34)), mul(m, -8 * s))], { fill: P.c, shadow: P.d, light: P.l, shade: 0.4, inkW: 1.6, inkHeavy: 2.8, hatch: false, cast: false }); }
  f.bone(b[1]); { const d = norm(sub(w, e)), m = [-d[1], d[0]]; bn(add(e, mul(m, 9)), add(w, mul(m, 4)), 11); bn(add(e, mul(m, -7)), add(w, mul(m, -4)), 17); }
  f.bone(b[0]); bn(r, e, 23); for (const [q, bo] of [[e, b[1]], [w, b[2]]]) { f.bone(bo); f.part(ell(q, 15, 13, 0.4, 10), { fill: P.c, shadow: P.d, light: P.l, shade: 0.4, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, hatch: false }); }
  f.bone(b[0]); vtree(f, lerp(r, e, 0.4), Math.atan2(e[1] - r[1], e[0] - r[0]), 50, 4, 1);
}
function pyreSeraph() {
  const f = G.big(new Fig(Q.foe(1302, { groundY: GY, inkW: 2.2, inkHeavy: 4.4 })), 1.2), FL = (p, c, op) => f.flat(p, c, { op });
  const as = pal('#938c89', { d: '#5b545b', dd: '#2b272f', l: '#d3ccc5' }), asF = pal('#6e686a', { d: '#454049', dd: '#211e26', l: '#a09896' }), rb = V2.dye('#85807f', { d: '#565058', dd: '#29252d', l: '#c6c0ba' });
  const HC = [612, 370], H = 142, hA = 0.12, hf = frame(HC, hA, H), h1 = q => hf([q])[0];
  const SN = [534, 516], EN = [494, 690], WN = [500, 838], SF = [646, 510], EF = [722, 622], WF = [836, 580], HN = [534, 790], KN = [540, 1000], AN = [536, 1176], HF = [606, 790], KF = [616, 990], AF = [614, 1160];
  man(f, { P: [566, 790], T: [566, 742], N: [590, 470], SN, EN, WN, SF, EF, WF, HN, KN, AN, HF, KF, AF }); f.joint('halo', h1([-0.1, -0.1]), 'head').joint('robe', [566, 736], 'pelvis').joint('ewer', [502, 872], 'hand_n');
  const D = Math.PI / 180, W = {
    n1: [[508, 500], [414, 366], [342, 236], [362, 150]], n2: [[506, 530], [376, 596], [262, 524], [180, 538]], n3: [[514, 566], [430, 776], [372, 948], [388, 1040]],
    f1: [[606, 496], [700, 362], [786, 240], [780, 156]], f2: [[612, 520], [756, 532], [880, 450], [952, 466]], f3: [[606, 560], [700, 770], [724, 936], [700, 1024]] };
  for (const [k, [r, e, w]] of Object.entries(W)) f.joint('wing_' + k, r, 'torso').joint('wing_' + k + '_2', e, 'wing_' + k).joint('wing_' + k + '_3', w, 'wing_' + k + '_2');
  f.bone('root'); shadow(f, [560, GY - 2], 170, 11); A.drift(f, 470, 640, GY + 4, 18);

  wing(f, 'f1', true, ...W.f1, [-74 * D, 6 * D], 180, [10 * D, 48 * D], 190, 0.14, { np: 8, ns: 7 });
  wing(f, 'f2', true, ...W.f2, [12 * D, 78 * D], 172, [84 * D, 98 * D], 210, 0.12, { np: 8, ns: 7 });
  wing(f, 'f3', true, ...W.f3, [84 * D, 128 * D], 230, [104 * D, 122 * D], 170, -0.1, { np: 7, ns: 6 });

  // ================= the halo: a broken ring of gold burnt black, a length of it hanging by a splinter
  f.bone('halo'); { const c = h1([-0.12, -0.12]), R = 158, a = (t, k = 1) => [c[0] + Math.cos(t) * R * k, c[1] + Math.sin(t) * R * k * 0.97], arc = (t0, t1, o = [0, 0], tw = 0) => { const n = 26, u = [], v = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; u.push(a(t, 1.07)); v.push(a(t, 0.91)); } const mv = q => add(add(a(t0), o), rot(sub(q, a(t0)), tw)), P = [...u.map((p, i) => [...mv(p), i === 0 || i === n ? 1 : 0]), ...v.reverse().map((p, i) => [...mv(p), i === 0 || i === n ? 1 : 0])]; const d = f.part(P, { fill: '#4a3f31', shadow: '#1a1512', light: '#7d6a48', shade: 0.24, maxShade: 9, inkW: 2.2, inkHeavy: 4.6, hatch: false, tex: 'mottle' + f.o.seed, texOp: 0.5 }); clip(f, d, () => { for (const [k, w, col, op] of [[1.03, 3, '#0f0c0c', 0.8], [0.95, 3, '#0f0c0c', 0.8], [1.045, 1.6, '#a08856', 0.6]]) { const l = []; for (let i = 0; i <= n; i++) l.push(mv(a(t0 + (t1 - t0) * i / n, k))); f.line(l, w, col, { op }); } for (let i = 0; i < (t1 - t0) * 5; i++) { const t = rnd(f, t0, t1), k = rnd(f, 0.93, 1.05), b = rnd(f, 0.05, 0.16); f.stroke([mv(a(t, k)), mv(a(t + b * 0.5, k + 0.012)), mv(a(t + b, k))], rnd(f, 4, 9), i % 3 ? '#17120f' : '#6b5a3c', { op: 0.6 }); } if (t1 - t0 > 1) for (const t of [t0 + 0.6, t0 + 2.1, t0 + 3.4]) if (t < t1) vtree(f, mv(a(t, 1.06)), t + Math.PI, 26, 4, 1); }); };
    arc(-2.35, 1.35); arc(1.44, 3.3); arc(-2.95, -2.5, [-22, 14], -0.5); flakes(f, a(-2.6), 26, 40, 7, 1.3); }

  // ================= the far arm, held out to whoever is there; the far foot
  limbR(f, SF, EF, WF, [54, 48, 35, 38, 24], asF, ['upperarm_f', 'forearm_f'], { root: 4, after: q => { vtree(f, q.pu(0.4, 6), 0.8, 60, 4, 2); vtree(f, q.pv(0.3, 4), 0.1, 70, 4, 2); FL([q.pv(0.62, 6), q.pv(0.7, 16), q.pv(0.82, 10), q.pv(0.78, -2)], COLD.black, 0.9); } });
  f.bone('hand_f'); F3.hand(f, [838, 580], -0.2, 116, asF, { view: 'palm', fl: 1, spread: 0.17, curls: [0.08, 0.16, 0.26, 0.42], cdir: -1, thumb: [-1.0, 0.3], fat: 0.86 }); flakes(f, [948, 540], 26, 60, 7, 1.2);
  const foot = (An, p, s, sx) => { const X = (x, y, z) => [An[0] + x * sx, An[1] + y, z]; f.bone('foot_' + s); const o = [X(-19, -26), X(17, -28), X(22, 8), X(30, 44), X(33, 78), X(27, 100), X(19, 112, 1), X(10, 106), X(-2, 82), X(-12, 50), X(-24, 22), X(-27, 2)]; const d = f.part(o, F3.flesh(f, p, { inkW: 1.9, inkHeavy: 3.8, hatch: false, maxShade: 9 })); clip(f, d, () => { FL([X(-30, -30), X(-4, -30), X(-6, 30), X(10, 80), X(16, 116), X(-30, 116)].map(q => q.slice(0, 2)), p.d, 0.7); f.stroke([X(6, -20), X(12, 20), X(22, 70)].map(q => q.slice(0, 2)), 4, p.l, { op: 0.6 }); for (const x of [14, 20, 26]) f.line([X(x - 3, 84), X(x, 108)].map(q => q.slice(0, 2)), 1.7, INK, { op: 0.8 }); FL([X(-14, 98), X(40, 92), X(40, 120), X(-14, 120)].map(q => q.slice(0, 2)), '#1b181e', 0.65); vtree(f, X(4, 0).slice(0, 2), 1.4, 50, 3.6, 1); }); f.flat(ell(X(-4, -4).slice(0, 2), 7, 6, 0, 8), p.l, { op: 0.6 }); flakes(f, X(22, 176).slice(0, 2), 16, 60, 6, 1.2); };
  foot(AF, asF, 'f', 0.94); limbR(f, HF, KF, lerp(KF, AF, 0.96), [92, 80, 56, 58, 34], asF, ['thigh_f', 'shin_f'], { leg: true });
  foot(AN, as, 'n', 1); limbR(f, HN, KN, lerp(KN, AN, 0.96), [96, 84, 60, 62, 36], as, ['thigh_n', 'shin_n'], { leg: true, after: q => { vtree(f, q.pv(0.6, 4), 1.4, 60, 4, 2); } });

  // ================= the robe of ash: bound under the breast, clinging to the hip and the forward knee, blown back and coming apart at the foot
  { const hm = [[404, 1096], [420, 1126], [440, 1104], [452, 1150], [474, 1122], [490, 1166], [512, 1128], [530, 1150], [548, 1110], [570, 1142], [592, 1104], [610, 1128], [630, 1086], [650, 1100], [660, 1060]].map((p, i) => [...p, i % 2 ? 1 : 0]);
    const R = [[560, 470], [526, 484], [506, 510], [502, 560], [514, 620], [524, 676], [518, 740], [498, 800], [478, 880], [452, 960], [422, 1030], ...hm, [668, 1000], [664, 920], [652, 840], [636, 770], [624, 700], [640, 640], [662, 590], [672, 540], [660, 500], [628, 480]];
    split(f, () => N.cloth(f, R, rb, { look: { maxShade: 22, shade: 0.2, inkW: 2.2, inkHeavy: 4.8, tex: 'mottle' + f.o.seed, texOp: 0.3 } }, h => {
      h.dark([[400, 1160], [470, 900], [510, 760], [510, 640], [494, 520], [530, 490], [534, 640], [540, 760], [510, 920], [470, 1170]], 0.42); h.lit([[590, 500], [644, 510], [656, 550], [636, 598], [600, 604], [580, 560]], 0.4); h.lit([[590, 780], [624, 790], [642, 880], [650, 1000], [626, 1060], [606, 960], [596, 860]], 0.36); h.lit([[540, 800], [566, 800], [566, 900], [548, 1010], [520, 1050], [532, 920]], 0.24);
      h.F([[580, 482], [570, 540], [576, 622]], 14, { op: 0.8 }); h.F([[640, 520], [620, 580], [596, 626]], 14, { op: 0.8 }); h.F([[530, 510], [548, 570], [572, 624]], 13, { op: 0.8 }); h.F([[604, 494], [612, 552], [600, 612]], 11, { op: 0.6 }); for (const [a, b, w, m] of [[540, 430, 20, 900], [558, 490, 22, 920], [580, 552, 20, 910], [600, 612, 20, 900], [616, 648, 16, 900]]) h.F([[a, 656], [(a + b) / 2 + 12, m - 60], [b, 1130]], w, { open: 1 }); h.F([[646, 830], [600, 868], [548, 874]], 12, { grow: 0, op: 0.7 }); h.F([[654, 930], [610, 972], [560, 980]], 12, { grow: 0, op: 0.7 });
      // the ash has dried and split; where a scale has fallen there is nothing behind it
      for (const [x, y, a, l] of [[600, 520, 1.7, 90], [540, 740, 1.2, 120], [620, 860, 1.8, 110], [500, 940, 1.5, 100], [580, 1010, 1.3, 90], [650, 560, 2.4, 60]]) vtree(f, [x, y], a, l, 5, 2); for (const [x, y, s] of [[612, 900, 15], [488, 1040, 20], [566, 1070, 17], [628, 1030, 9], [574, 1040, 8]]) { const q = Array.from({ length: 7 }, (_, i) => { const t = i / 7 * 6.28; return [x + Math.cos(t) * s * rnd(f, 0.5, 1.1), y + Math.sin(t) * s * rnd(f, 0.9, 2.1), 1]; }); f.flat(q.map(p => add([x, y], mul(sub(p, [x, y]), 1.35))), rb.l, { op: 0.4 }); f.flat(q, COLD.black, { stroke: INK, sw: 1.6 }); f.line(q.slice(2, 5).map(p => p.slice(0, 2)), 1.6, COLD.edge, { straight: true }); }
      FL([...hm.map(p => p.slice(0, 2)), [660, 1040], [600, 1070], [540, 1090], [480, 1080], [410, 1070]], '#3b363d', 0.45); }), [['torso', side([570, 706], [0, -1])], ['robe', side([570, 706], [0, 1])]]);
    f.bone('robe'); for (const [x, y] of hm.filter((_, i) => i % 2)) flakes(f, [x - 8, y + 60], 18, 60, 5, 1.5);
    f.bone('torso'); const cd = [[514, 640], [540, 650], [576, 654], [610, 648], [636, 634]]; Q.D2.rope(f, cd, 9, { col: '#6d6462', dk: '#2a242a', lt: '#a89d96', ink: 4 }); f.bone('robe'); Q.D2.rope(f, [[596, 654], [600, 700], [594, 756]], 7, { col: '#6d6462', dk: '#2a242a', lt: '#a89d96', ink: 3.6 }); f.bone('torso'); f.part([[584, 644], [598, 638], [610, 646], [608, 660], [594, 664], [584, 658]], F3.cloth(f, pal('#7a706c'), { inkW: 1.8, inkHeavy: 3, cast: false })); }

  // ================= the near wings, out of the shoulder blade behind the arm
  wing(f, 'n3', false, ...W.n3, [96 * D, 52 * D], 236, [80 * D, 62 * D], 178, 0.1, { np: 8, ns: 7, th: -1 });
  wing(f, 'n2', false, ...W.n2, [160 * D, 98 * D], 178, [100 * D, 82 * D], 226, -0.12, { np: 9, ns: 9, th: 1 });
  wing(f, 'n1', false, ...W.n1, [-108 * D, -190 * D], 184, [172 * D, 132 * D], 200, -0.14, { np: 9, ns: 8, th: -1 });
  f.bone('torso'); { const p = [[498, 492], [524, 484], [544, 500], [540, 548], [524, 592], [506, 576], [494, 530]]; f.part(p, V2.wool(f, rb, { inkW: 0, inkHeavy: 0, cast: false, maxShade: 6 })); f.line([[498, 490], [492, 530], [506, 578], [522, 594]], 3, INK); V2.fold(f, [[520, 492], [514, 536], [520, 584]], 11, rb, {}); }

  // ================= the near arm, let down, and the ewer
  limbR(f, SN, EN, WN, [58, 52, 38, 41, 25], as, ['upperarm_n', 'forearm_n'], { root: 5, after: q => { vtree(f, q.pu(0.5, 4), 1.6, 80, 4.6, 2); vtree(f, q.pv(0.12, 6), 1.4, 90, 4.4, 2); const p = [q.pu(0.62, 4), q.pu(0.68, 20), q.pu(0.78, 16), q.pu(0.82, 2), q.pu(0.72, -8)]; f.flat(p.map(z => [...z, 1]), COLD.black, { stroke: INK, sw: 1.6 }); f.line(p.slice(1, 4), 1.6, COLD.edge, { straight: true }); } });
  f.bone('ewer'); { const T = pal('#6b6670', { d: '#403c46', dd: '#1b1920', l: '#b3adb8' }), X = (x, y, z) => { const q = add([486, 886], rot([x, y], 0.24)); return z ? [...q, 1] : q; };
    const hd = [X(26, 8), X(46, -8), X(54, 28), X(44, 66), X(26, 84)]; f.line([X(-6, -12), X(20, -14), X(44, -6), X(54, 28), X(44, 66), X(28, 86)], 13, INK); f.line([X(-6, -12), X(20, -14), X(44, -6), X(54, 28), X(44, 66), X(28, 86)], 8, T.c); f.line([X(20, -16), X(44, -9), X(55, 26)], 2, T.l);
    const o = [X(-34, -8, 1), X(-46, -22), X(-22, -16), X(6, -14, 1), X(4, 6), X(-2, 26), X(18, 46), X(34, 76), X(34, 108), X(18, 134), X(4, 142), X(10, 154, 1), X(24, 162, 1), X(-34, 162, 1), X(-20, 154, 1), X(-14, 142), X(-32, 132), X(-46, 106), X(-46, 76), X(-32, 46), X(-18, 26), X(-24, 4)], d = f.part(o, { fill: T.c, shadow: T.dd, light: T.l, shade: 0.3, maxShade: 16, inkW: 2.2, inkHeavy: 4.4, hatch: false, tex: 'mottle' + f.o.seed, texOp: 0.4 });
    clip(f, d, () => { FL([X(-50, 40), X(-22, 40), X(-28, 90), X(-14, 140), X(-24, 170), X(-60, 170)], T.dd, 0.6); FL([X(8, 50), X(24, 72), X(24, 104), X(14, 116), X(6, 84)], T.l, 0.65); f.stroke([X(12, 56), X(20, 80), X(18, 104)], 4, '#e6e2ec', { op: 0.8 }); for (const y of [30, 60, 122]) { const l = [X(-50, y - 4), X(-6, y + 5), X(40, y - 4)]; f.line(l, 4, T.dd, { op: 0.8 }); f.line(l.map(p => add(p, [0, -2.4])), 1.4, T.l, { op: 0.8 }); } for (let i = 0; i < 6; i++) { const p = X(-32 + i * 12, 92 + 3 * Math.sin(i)); f.stroke([add(p, [-6, 4]), add(p, [0, -5]), add(p, [6, 3])], 2.6, T.dd, { op: 0.8 }); } FL([X(-60, 118), X(-20, 126), X(20, 116), X(50, 126), X(50, 170), X(-60, 170)], '#121016', 0.6); vtree(f, X(-20, 50), 1.2, 80, 5, 2); }); f.flat([X(-42, -19), X(-22, -14), X(4, -12), X(-14, -6), X(-32, -8)], '#0a080d', { stroke: INK, sw: 1.8 }); flakes(f, X(-60, 30), 20, 60, 6, 1.2); }
  f.bone('hand_n'); F3.fist(f, [510, 872], 0.2, WN, 47, as, { view: 'back', r: 6, fat: 0.94 });

  // ================= the head: a face, and nothing behind it
  f.bone('head'); { const v = Object.assign({}, N.SKIN, { skin: '#b0a8a4', shade: '#5f5860', light: '#ece6df', warm: '#8d7f80', cool: '#4a4552', lip: '#7d6c70', lid: 1, gaunt: 0.12, age: 0.04, brow: -0.006, chin: -0.012, chinL: -0.01, jaw: -0.02, mouth: 'firm', nose: { l: -0.012, d: -0.008, h: -0.004, b: -0.012 }, iris: '#8e88b8', browCol: '#5d5558', browW: 0.55, browLift: 0.8, look: [0.5, 0.9], ear: false });
    vfire(f, hf([[-0.12, 0.3], [-0.26, 0.1], [-0.3, -0.16], [-0.2, -0.4], [0.0, -0.52], [0.14, -0.5]]), 176, { n: 9, w: 17, lean: -60, licks: 5, ash: 8, s: 1.5, base: false, prof: t => 0.5 + 0.5 * Math.sin(Math.PI * (0.15 + 0.8 * t)), dirs: t => norm([-1 + t * 0.7, -0.3 - t * 0.7]) });
    N.neck(f, [584, 480], HC, H, hA, v, 54); N.face(f, HC, H, hA, v);
    // the skull's edge: from the hairline down before the ear to the hinge of the jaw, broken like an egg
    const ed = hf([[0.19, -0.6, 1], [0.13, -0.5], [0.16, -0.42, 1], [0.09, -0.36], [0.1, -0.27, 1], [0.02, -0.21], [0.0, -0.13], [0.02, -0.06, 1], [-0.05, 0.02], [-0.07, 0.12, 1], [-0.12, 0.17], [-0.11, 0.26], [-0.08, 0.33, 1], [-0.14, 0.41, 1]]);
    // the inside of the shell: the far wall of the skull, a thin curve of it, and then the dark that the fire comes out of
    const inn = hf([[0.12, -0.56], [0.0, -0.46], [-0.09, -0.3], [-0.14, -0.1], [-0.19, 0.1], [-0.21, 0.28], [-0.16, 0.42]]); f.flat([...ed, ...inn.slice().reverse()], '#2f2a33', { stroke: INK, sw: 2.4 }); f.flat([...ed.map(p => p.slice(0, 2)), ...inn.map((p, i) => lerp(p, ed[Math.round(i * 13 / 6)], 0.45)).reverse()], '#0d0b11'); f.line(inn, 3.4, INK); f.line(inn.map(p => add(p, [1.6, 0])), 1.6, '#8d858c', { op: 0.8 });
    f.line(ed, 4.2, INK); f.line(ed.map(p => add(p.slice(0, 2), [2.2, 0])), 2, '#f0eae4', { op: 0.85 });
    for (const [x, y, a, l] of [[0.15, -0.42, 0.5, 22], [-0.09, 0.16, 1.25, 26]]) vtree(f, h1([x, y]), a + hA, l, 3.2, 1);
    vfire(f, hf([[-0.1, 0.34], [-0.13, 0.14], [-0.08, -0.12], [0.0, -0.34], [0.1, -0.5]]), 150, { n: 9, w: 14, lean: -92, licks: 2, ash: 0, base: false, s: 1.5, dirs: t => norm([-1 + t * 0.8, -0.35 - t * 0.6]) });
    // soot wept from the lids
    f.stroke(hf([[0.13, -0.01], [0.14, 0.09], [0.125, 0.2]]), 4, '#2b262e', { op: 0.8 }); f.stroke(hf([[0.29, -0.03], [0.3, 0.06]]), 2.6, '#2b262e', { op: 0.7 }); }
  f.bone('torso'); { const V = [[546, 484], [562, 520], [592, 548], [622, 524], [640, 486]], ch = [[550, 480], [566, 470], [596, 480], [624, 470], [638, 484], ...V.slice().reverse()]; f.part(ch, F3.flesh(f, as, { inkW: 0, inkHeavy: 0, cast: false, hatch: false, maxShade: 5 })); clip(f, ch, () => { FL([[540, 470], [576, 480], [586, 550], [540, 540]], as.d, 0.7); f.stroke([[556, 494], [580, 502], [594, 512]], 5, as.l, { op: 0.8 }); f.stroke([[634, 492], [614, 500], [600, 512]], 5, as.l, { op: 0.8 }); f.stroke([[594, 514], [594, 530], [592, 548]], 3, as.dd, { op: 0.7 }); f.stroke([[556, 500], [580, 508], [592, 516]], 2.6, as.dd, { op: 0.8 }); vtree(f, [606, 508], 1.8, 30, 3.4, 1); });
    f.line(V.map(p => add(p, [0, 5])), 9, rb.c); f.line(V, 3.4, INK); f.line(V.map(p => add(p, [0, 4])), 2.4, rb.l, { op: 0.9 }); f.line(V.map(p => add(p, [0, 9])), 1.6, rb.dd, { op: 0.7 }); }
  flakes(f, [560, 260], 300, 200, 16, 1.6);
  return Q.F4.tidy(f);
}
module.exports = { pyreSeraph, quill, heroes: [{ key: 'pyre_seraph', name: 'Pyre Seraph', tier: 'elite', w: 1100, h: 1400, flip: true, build: pyreSeraph }] };
