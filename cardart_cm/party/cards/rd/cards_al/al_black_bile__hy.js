'use strict';
// Black Bile (repair 2, 2026-12-21). A barn floor: the foe is down, half sitting in the straw, leaning back from him on one hand, the other arm flung up. He stands facing
// it, a clear step off, and upends a tarred bucket over its shoulders: one heavy glossy rope of black bile, thick as tar, folding where it lands, over both shoulders,
// running down its breast and pooling. (Damage per Toxin.) 3D: they face each other across a gap, he at the right, the foe's knees toward him, its back to the empty barn at the left.
// Layers: barn, straw -> pool -> him -> bucket -> foe -> bile on it -> the falling rope -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), PV = require('../parts_pv'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_black_bile', { land: [420, 200] }), L = [250, 60], lit = '#f0e0b0', r = PV.rng11(4);
  PV.barn(C, { L: [300, 160], seed: 11, posts: [986], rails: [84, 372], shafts: [120, 300, 470], slant: -120, base: [92, 86, 62] });
  C.def('<linearGradient id="bbf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e4226"/><stop offset="1" stop-color="#241c0e"/></linearGradient>'); C.raw('<rect x="-10" y="472" width="1140" height="160" fill="url(#bbf)"/><rect x="-10" y="452" width="1140" height="44" fill="#000" opacity="0.55" filter="url(#soft)"/>');
  const straw = (n, y0, y1, op) => { for (let i = 0; i < n; i++) { const x = r() * 1140, y = y0 + r() * (y1 - y0), a = (r() - 0.5) * 1, l = 16 + r() * 46; C.raw(`<path d="M${f(x)},${f(y)}q${f(l / 2)},${f(-4 + r() * 8)} ${f(Math.cos(a) * l)},${f(Math.sin(a) * l * 0.5)}" stroke="${['#c8a860', '#8a7038', '#e8d090', '#5a4824'][Math.floor(r() * 4)]}" stroke-width="${f(1.6 + r() * 2)}" fill="none" stroke-linecap="round" opacity="${f(op * (0.5 + r() * 0.5))}"/>`); } }; straw(190, 484, 610, 0.8);
  // him
  const o = { at: [880, 372], scale: 0.98, mirror: true, hide: ['flask', 'apron'] }, bk = [640, 156], lip = [bk[0] - 60, bk[1] + 40], ba = -112;
  // the bucket: staves and hoops, tarred black inside, tipped right over
  const bucket = C0 => C0.g(`translate(${bk[0]},${bk[1]}) rotate(${ba})`, C2 => { const v = A.lathe(C2, [0, 62], [[0, 40], [60, 50], [124, 60]], { e: 0.42, col: '#7a5a3a', dark: '#1c1208', lite: '#d8b480', lx: 1, top: 'open', inside: '#050404', w: 4 }); for (const u of [-0.75, -0.45, -0.12, 0.22, 0.55, 0.82]) C2.raw(`<path d="M${v.at(2, u).map(f)}L${v.at(120, u).map(f)}" stroke="#1a0f06" stroke-width="2.6" opacity="0.7"/>`); for (const h of [22, 92]) { C2.raw(`<path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#14120f" stroke-width="15" fill="none"/><path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#5a564e" stroke-width="10" fill="none"/><path d="M${v.ring(h + 3).map(p => p.map(f).join(',')).join('L')}" stroke="#d8d0bc" stroke-width="2" fill="none" opacity="0.6"/>`); } });
  M4.man(C, { torso: 16, head: 6 }, o, { n: { to: [bk[0] + 58, bk[1] + 6], hand: 'clasp', span: 1.5, turn: 10 }, f: { to: [bk[0] + 6, bk[1] + 58], hand: 'clasp', span: 1.4, front: true }, both: bucket }).put();
  // the foe, half sitting, leaning back
  const F = { spine: [[716, 604], [620, 590], [514, 566], [470, 490], [462, 414], [430, 352]], w: [46, 72, 96, 92, 82, 42], k: 0.94, face: 1, head: -16, L, lit, eyes: 'wide', seed: 17, glow: 0.34, far: { sh: [520, 440], el: [640, 440], wr: [622, 344], hand: 'open' } }, M = PV.cloakAt(C, F);
  C.raw('<ellipse cx="560" cy="596" rx="250" ry="20" fill="#000" opacity="0.6" filter="url(#soft)"/>'); PV.halo(C, [500, 330], 220, 0.4, '#e8d8a0'); const MM = PV.cloak(C, F); PV.sleeve(C, [430, 446], [342, 508], [306, 580], 0.96, { col: MM.col, rim: MM.rim, op: 0.9, hand: 'open', lw: 3.2 });
  // the bile: over the shoulder and breast, down into the lap, off its near side
  const hit = [522, 398], bl = { col: '#060506', rim: '#a8a878', lite: '#f4f4e0' }, a_ = 0;
  C.raw(`<path d="${smooth([[446, 598], [520, 580], [630, 578], [716, 590], [742, 604], [660, 616], [520, 617], [440, 609]], true, 0.9)}" fill="#060506" stroke="#a8a878" stroke-width="2.6" stroke-opacity="0.7"/><path d="M500,597q70,-12 150,-4M560,607q60,-4 110,0" stroke="#f0f0dc" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>`);
  // the falling rope, thick, twisting; its folds heaped where it lands
  { const th = ba * Math.PI / 180, mp = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 6.2832, x = 60 * Math.cos(a), y = -62 + 25 * Math.sin(a); return [bk[0] + x * Math.cos(th) - y * Math.sin(th), bk[1] + x * Math.sin(th) + y * Math.cos(th)]; }), lo = mp.reduce((b, p, i) => p[1] - p[0] * 0.45 > mp[b][1] - mp[b][0] * 0.45 ? i : b, 0), arcp = Array.from({ length: 21 }, (_, i) => mp[(lo - 10 + i + 72) % 72]).sort((a, b) => a[0] - b[0]), l0 = arcp[0], l1 = arcp[20], cm = [(l0[0] + l1[0]) / 2, (l0[1] + l1[1]) / 2];
    // what lies in the bucket's mouth, running to the lip; then the stream, as wide as the lip at its top, over it and down
    const inn = 'M' + Array.from({ length: 37 }, (_, i) => mp[(lo - 18 + i + 72) % 72]).map(p => p.map(f).join(',')).join('L') + 'Z'; C.raw(`<path d="${inn}" fill="#060506"/><path d="${inn}" fill="none" stroke="#a8a878" stroke-width="2" opacity="0.5"/>`);
    const hw0 = (l1[0] - l0[0]) / 2, rb = (q, w, j = 0.06, sd = 3) => A.ribD(q, w, 44, j, sd), at = (i, o2) => MM.at(i, o2), T0 = { body: '#0d0c0a', low: '#040403', lite: '#b4ae84', deep: '#000000', r: 7, gloss: 1.0 };
    // it lands on the shoulder and lies over it as the cloth does: down the breast in one broad run and a narrow one, down the back in a rag, no two alike
    PV.halo(C, [hit[0], hit[1] - 60], 130, 0.25, '#e8d8a0');
    A3.wetMass(C, [rb([at(26, 0.95), at(25, 0.3), at(25, -0.5), at(23, -0.98)], [4, 25, 22, 5]), rb([at(25, 0.55), at(20, 0.62), at(15, 0.7), at(10, 0.74), at(6, 0.7)], [26, 24, 17, 12, 4], 0.08, 5), rb([at(24, 0), at(19, 0.08), at(14, 0.2)], [22, 13, 3], 0.08, 7), rb([at(24, -0.6), at(20, -0.72), at(17, -0.66)], [18, 11, 3], 0.08, 9), A3.drip(at(15, 0.68), 58, 6, 2), A3.drip(at(19.5, -0.7), 44, 5, -1)], Object.assign({ tear: 4, seed: 5 }, T0));
    // the pour: as wide as the lip where it goes over, then two ropes twisting round one another, thinner as they fall, one of them breaking up
    const c1 = [cm[0] - 14, cm[1] + 56], c2 = [(cm[0] + hit[0]) / 2 + 4, (cm[1] + hit[1]) / 2 + 30];
    A3.wetMass(C, [rb([[cm[0], cm[1] - 6], [cm[0] - 8, cm[1] + 18], c1, c2, [hit[0] - 6, hit[1] - 26], [hit[0] - 10, hit[1] + 8]], [hw0, 17, 11, 7, 6, 15], 0.05, 4), rb([[cm[0] + 12, cm[1] + 2], [cm[0] + 8, cm[1] + 40], [c1[0] - 12, c1[1] + 34], [c2[0] + 10, c2[1] - 6], [c2[0] + 14, c2[1] + 18]], [10, 7, 6, 4.5, 2], 0.05, 6), rb([[c2[0] + 12, c2[1] + 30], [c2[0] + 8, c2[1] + 46], [c2[0] + 4, c2[1] + 58]], [2, 5, 2], 0, 2), rb([[hit[0] - 46, hit[1] + 2], [hit[0] - 8, hit[1] - 10], [hit[0] + 36, hit[1] + 4]], [2, 15, 2], 0.05, 8)], Object.assign({ tear: 1.6, seed: 3 }, T0));
    A.gobs(C, [[c2[0] + 22, c2[1] + 6, 5, 1.7, 1.6], [c2[0] + 2, c2[1] + 74, 4, 1.7, 1.6], [hit[0] + 50, hit[1] - 26, 5, -0.7, 1.4], [hit[0] - 56, hit[1] - 22, 4, -2.4, 1.4], [hit[0] + 26, hit[1] - 44, 3.4, -1.2, 1.4]], { body: '#0d0c0a', lite: '#e4dfba', deep: '#6a6648' }); }
  straw(40, 592, 612, 0.9);
  return C.svg();
};
