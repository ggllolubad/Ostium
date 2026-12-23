'use strict';
// Black Death (AA, 2026-12-23). The gate of an empty town at dusk, its bell still. In a beaked mask, lantern in hand, he stands quite still in the way through -> past him the sickness goes from foe to foe by touch: the first is black and green with it
// from hood to hem, its hand on the next, who has it down one side and clutches at the last -> who is clean yet and backs off with its hands up. Layers: sky, wall, gate -> foes, last to first, the black on them -> him, mask, lantern.
const K = require('../r2kit'), A = require('../parts_al'), A5 = require('../parts_al5'), PV = require('../parts_pv'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_black_death', { land: [560, 300] }), lit = '#ffd0a0', r = Z.rng(7), gx = 268;
  Z.sky(C, 300, ['#2c2638', '#6a4250', '#d8845c'], { cl: '#e0a088', op: 0.3, seed: 8 });
  Z.archWall(C, { gx, gw: 124, gy: 250, y0: 88, y1: 474, L: [gx, 280], R: 980, col: '#94806e', dark: '#2c2222', warm: '#ffb880', through: () => {
    C.raw(`<rect x="100" y="60" width="340" height="420" fill="${Z.lin(C, [0, 90], [0, 420], [[0, '#4a3448'], [0.5, '#b0604c'], [0.8, '#ffb87c']])}"/>`); PV.halo(C, [gx, 370], 180, 0.8, '#ffd090');
    [[120, 66, 260, 3], [174, 50, 190, 6], [330, 54, 200, 9], [374, 70, 270, 12]].forEach(([x, w, h, s], i) => Z.canalHouse(C, x, w, 440, h, { k: 0.72, fog: '#c87c5c', seed: s, step: i % 2 === 0, col: '#4a3438', lit: 0 })); C.raw(`<path d="M100,480L226,428H312L440,480Z" fill="#8a5c48"/>`); for (let i = 0; i < 7; i++) Z.line(C, [[110 + i * 50, 480], [230 + i * 13, 430]], 2, '#3a2420', 0.6);
    // the grating drawn up into the head of the arch: only its points show
    for (let i = 0; i < 8; i++) { const x = gx - 112 + i * 32, y = 250 - Math.sqrt(Math.max(0, 124 * 124 - (x - gx) ** 2)); Z.poly(C, [[x - 6, y - 10], [x + 6, y - 10], [x + 6, 176], [x, 196], [x - 6, 176]], '#2a2424', 3); } C.raw(`<rect x="110" y="150" width="320" height="9" fill="#3a3230" stroke="${INK}" stroke-width="3"/>`); } });
  // the bell in its cote on the wall, hanging straight down
  Z.poly(C, [[566, 84], [566, 8], [621, -22], [676, 8], [676, 84], [656, 84], [656, 30], [586, 30], [586, 84]], '#7a6858', 4); const BL = [621, 74]; C.raw(`<path d="M${BL[0]},28V40" stroke="${INK}" stroke-width="7"/><path d="M${BL[0] - 6},36C${BL[0] - 22},42 ${BL[0] - 18},64 ${BL[0] - 30},76H${BL[0] + 30}C${BL[0] + 18},64 ${BL[0] + 22},42 ${BL[0] + 6},36Z" fill="${Z.lin(C, [590, 0], [652, 0], [[0, '#ffd08c'], [0.4, '#a87434'], [1, '#3a2210']])}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><circle cx="${BL[0]}" cy="80" r="6" fill="#5a4020" stroke="${INK}" stroke-width="3.4"/>`);
  // cobbles
  C.raw(`<rect x="-10" y="466" width="1140" height="180" fill="${Z.lin(C, [0, 466], [0, 612], [[0, '#7a6454'], [1, '#2a201c']])}"/><rect x="-10" y="460" width="1140" height="24" fill="#120c0c" opacity="0.5" ${Z.blur(C, 7)}/>`); { let s = ''; for (let j = 0; j < 12; j++) { const t = j / 11, y = 474 + 136 * Math.pow(t, 1.25), w = 26 + 46 * t, h = 5 + 13 * t; for (let x = -20 - (j % 2) * w * 0.5; x < 1140; x += w) { const q = Math.max(0.2, 1 - Math.hypot(x - 400, (y - 520) * 2) / 900), c = Z.mix('#241a18', ['#a08470', '#8a7060', '#b0947c'][Math.floor(r() * 3)], q); s += `<ellipse cx="${f(x + w / 2)}" cy="${f(y)}" rx="${f(w * 0.46)}" ry="${f(h * 0.5)}" fill="${c}" stroke="#140e0c" stroke-width="${f(1 + 2 * t)}"/>`; } } C.raw(s); }
  // light off the lantern on the wall behind the first foes
  PV.halo(C, [600, 330], 400, 0.4, '#d89060');
  // the foes: last (clean), middle (half), first (all of it)
  const FO = { L: [430, 330], lit, glow: 0.24, shadow: true, rimW: 3.6 };
  const M3 = Z.foe(C, [986, 598], 452, { ...FO, k: 0.66, face: -1, bend: [26, 18, 8, 6, 8], head: -8, eyes: 'wide', seed: 9, back: { sh: [1016, 262], el: [1058, 286], wr: [1066, 204], a: -84, kind: 'cleaver', side: -1 }, armN: [[886, 322], [894, 238], { hand: 'open', flip: true }] }); void M3;
  const M2 = Z.foe(C, [774, 602], 462, { ...FO, k: 0.68, face: 1, bend: [-10, -6, 0, 10, 22], head: 10, eyes: 'wide', seed: 6, armF: [[704, 292], [688, 214], { hand: 'open', flip: true }] });
  const rb = M => smooth(M.outline, true, 0.7), arm = (el, wr, sh, o) => [sh, el, wr, 0.68, o], paths = a => A.handPaths(C, Q => A5.foeArm(Q, { col: '#000', rim: '#000' }, ...a));
  Z.blackDeath(C, [rb(M2)], [[[660, 640], [660, 250], [742, 236], [764, 290], [752, 350], [784, 400], [770, 470], [800, 530], [786, 640]]], [[756, 330, 8, -0.5], [782, 420, 9, -0.7], [778, 500, 8, -0.4], [796, 570, 6, -1.1], [764, 280, 5, -0.7]], { seed: 6 });
  const a2 = arm([846, 372], [886, 330], M2.at(24.4, 0.1), { hand: 'open', a: 26 }); A5.foeArm(C, M2, ...a2); Z.blackDeath(C, paths(a2), [[[760, 230], [800, 260], [836, 330], [868, 350], [862, 400], [800, 390], [740, 300]]], [[858, 366, 7, -0.8], [866, 350, 5, -0.5]], { seed: 8 });
  const M1 = Z.foe(C, [540, 606], 470, { ...FO, k: 0.7, face: 1, bend: [-6, -6, -2, 12, 30], head: 24, eyes: 'slit', seed: 5, armF: [[486, 330], [470, 432], { hand: 'open', col: '#0a1206', rim: '#a8c84c' }] });
  Z.blackDeath(C, [rb(M1)], [[[440, 640], [450, 240], [520, 200], [600, 220], [640, 300], [640, 640]]], [], { seed: 3 }); const hp = [[-46, 28], [-66, -18], [-74, -66], [-74, -112], [-66, -152], [-46, -178], [-22, -170], [10, -152], [16, -120], [0, -88], [-2, -40], [14, 2], [0, 38]].map(p => M1.H(...p)); Z.blackDeath(C, [smooth(hp, true, 0.7)], [hp.map(p => [p[0] - 6, p[1]])], [], { seed: 7 });
  const a1 = arm([606, 380], [676, 346], M1.at(24.4, 0.1), { hand: 'open', a: 6 }); A5.foeArm(C, M1, ...a1); Z.blackDeath(C, paths(a1), [[[520, 220], [560, 260], [620, 330], [690, 320], [740, 330], [740, 380], [600, 420], [520, 340]]], [], { seed: 11 });
  // sores that catch the light on the first one
  Z.blackDeath(C, [rb(M1)], [], [[500, 616, 15, -1.4], [590, 612, 13, -1.8], [548, 612, 11, -1.5], [470, 470, 11, -0.6], [604, 440, 11, -2.5], [500, 330, 10, -0.7], [530, 380, 10, 1.2]], { seed: 13 });
  // him
  let R; const g = [398, 340]; R = Z.al(C, { torso: 0, head: 4, thigh_f: -8, shin_f: 6, thigh_n: 6, shin_n: 2 }, { foot: [252, 600], scale: 0.86, lit: { dx: -6, dy: 4, rim: lit } }, { f: { to: g, hand: 'fist', grip: -90, front: true, held: X => Z.boxLantern(X, [g[0], g[1] - 8], 0.92, { glow: 0 }) }, n: {}, last: X => Z.beakMask(X, R) });
  PV.halo(C, [g[0], g[1] + 62], 250, 0.7, '#ffc460'); R.put(); PV.halo(C, [g[0], g[1] + 64], 60, 0.6, '#ffe0a0'); return C.svg(); };
