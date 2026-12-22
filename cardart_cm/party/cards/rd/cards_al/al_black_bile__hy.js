'use strict';
// Black Bile (repair 2026-12-21). A barn floor: the foe is down on its hands and knees in the straw, back arched, head up, choking. He stands
// over it and upends a tarred bucket: one heavy glossy rope of black bile, thick as tar, folding where it lands, spreading over the back, running
// off both sides and pooling. (Damage per Toxin.)
// 3D: the foe lies across in front of him, facing left; he is behind it, facing left, so its back hides his legs.
// Layers: barn, straw -> pool -> him -> bucket -> foe -> bile on its back -> the falling rope -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_black_bile', { land: [420, 200] }), L = [250, 60], lit = '#f0e0b0', r = PV.rng11(4);
  PV.barn(C, { L: [300, 160], seed: 11, posts: [986], rails: [84, 372], shafts: [120, 300, 470], slant: -120, base: [92, 86, 62] });
  C.def('<linearGradient id="bbf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e4226"/><stop offset="1" stop-color="#241c0e"/></linearGradient>'); C.raw('<rect x="-10" y="472" width="1140" height="160" fill="url(#bbf)"/><rect x="-10" y="452" width="1140" height="44" fill="#000" opacity="0.55" filter="url(#soft)"/>');
  const straw = (n, y0, y1, op) => { for (let i = 0; i < n; i++) { const x = r() * 1140, y = y0 + r() * (y1 - y0), a = (r() - 0.5) * 1, l = 16 + r() * 46; C.raw(`<path d="M${f(x)},${f(y)}q${f(l / 2)},${f(-4 + r() * 8)} ${f(Math.cos(a) * l)},${f(Math.sin(a) * l * 0.5)}" stroke="${['#c8a860', '#8a7038', '#e8d090', '#5a4824'][Math.floor(r() * 4)]}" stroke-width="${f(1.6 + r() * 2)}" fill="none" stroke-linecap="round" opacity="${f(op * (0.5 + r() * 0.5))}"/>`); } }; straw(190, 484, 610, 0.8);
  // him
  const o = { at: [842, 372], scale: 0.98, mirror: true, hide: ['flask', 'apron'] }, bk = [612, 160], lip = [bk[0] - 60, bk[1] + 40], R = A.fig(C, { torso: 16, head: 6 }, o, { n: [bk[0] + 62, bk[1] + 2], f: [bk[0] + 4, bk[1] + 62] });
   K.lit(C, () => R.draw());
  // the bucket: staves and hoops, tarred black inside, tipped right over
  const ba = -112; C.g(`translate(${bk[0]},${bk[1]}) rotate(${ba})`, C2 => { const v = A.lathe(C2, [0, 62], [[0, 40], [60, 50], [124, 60]], { e: 0.42, col: '#7a5a3a', dark: '#1c1208', lite: '#d8b480', lx: 1, top: 'open', inside: '#050404', w: 4 }); for (const u of [-0.75, -0.45, -0.12, 0.22, 0.55, 0.82]) C2.raw(`<path d="M${v.at(2, u).map(f)}L${v.at(120, u).map(f)}" stroke="#1a0f06" stroke-width="2.6" opacity="0.7"/>`); for (const h of [22, 92]) { C2.raw(`<path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#14120f" stroke-width="15" fill="none"/><path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#5a564e" stroke-width="10" fill="none"/><path d="M${v.ring(h + 3).map(p => p.map(f).join(',')).join('L')}" stroke="#d8d0bc" stroke-width="2" fill="none" opacity="0.6"/>`); } });
  // the foe on hands and knees, arched, gagging
  const F = { spine: [[812, 600], [772, 506], [676, 448], [540, 444], [446, 420], [392, 386]], w: [96, 94, 84, 80, 74, 42], k: 0.88, face: -1, head: -34, L, lit, eyes: 'wide', seed: 17, glow: 0.34, near: { el: [430, 512], wr: [410, 574], hand: 'open', sh: [464, 452] }, far: { el: [372, 494], wr: [330, 556], hand: 'open', sh: [430, 440] } }, M = PV.cloakAt(C, F);
  C.raw('<ellipse cx="620" cy="590" rx="270" ry="22" fill="#000" opacity="0.6" filter="url(#soft)"/>'); PV.halo(C, [560, 330], 220, 0.4, '#e8d8a0'); PV.cloak(C, F);
  // the bile: over the back, off both sides
  const top = PV.cloakAt(C, F).outline, yAt = x => Math.min(...top.filter(p => Math.abs(p[0] - x) < 34).map(p => p[1])), hit = [548, yAt(548) + 6];
  const body = smooth([[450, yAt(450) + 16], [476, yAt(476) - 4], [506, yAt(506) - 12], [544, hit[1] - 26], [584, hit[1] - 24], [622, yAt(622) - 14], [668, yAt(668) - 8], [706, yAt(706) - 2], [738, yAt(738) + 16], [712, 434], [664, 446], [622, 446], [588, 436], [552, 450], [512, 440], [478, 426]], true, 0.9), bl = { col: '#060506', rim: '#a8a878', lite: '#f4f4e0' };
  C.raw(`<path d="${smooth([[470, 594], [540, 576], [640, 574], [716, 586], [742, 602], [660, 616], [540, 616], [462, 608]], true, 0.9)}" fill="#060506" stroke="#a8a878" stroke-width="2.6" stroke-opacity="0.7"/><path d="M510,594q70,-12 150,-4M560,604q60,-4 110,0" stroke="#f0f0dc" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>`);
  A.meltRopes(C, [{ p: [500, 424], L: 116, w: 50, dx: -4 }, { p: [540, 436], L: 150, w: 64 }, { p: [588, 430], L: 104, w: 46, dx: 2 }, { p: [630, 436], L: 148, w: 60, dx: 6 }, { p: [668, 430], L: 86, w: 40, dx: 8 }, { p: [712, 424], L: 60, w: 34, dx: 10 }, { p: [464, 410], L: 54, w: 32, dx: -8 }], Object.assign({ join: body, seed: 12, drops: false, lw: 2.2 }, bl));
  // the falling rope, thick, twisting; its folds heaped where it lands
  { const q = PV.curve([[bk[0] - 44, bk[1] + 24], [bk[0] - 72, bk[1] + 44], [bk[0] - 84, bk[1] + 84], [bk[0] - 78, bk[1] + 140], [hit[0] - 14, hit[1] - 70], [hit[0], hit[1] - 10]], 40), U = [], V = []; q.forEach((p, i) => { const t = i / 40, z = (19 + 20 * Math.sin(Math.min(1, t * 2.4 + 0.12) * Math.PI) * (t < 0.37 ? 1 : 0) + 3 * Math.sin(t * 9)) * (0.86 + 0.16 * Math.sin(t * 12)) ; U.push([p[0] - z, p[1]]); V.unshift([p[0] + z, p[1] + 3]); }); const d = smooth([...U, ...V], true, 0.8);
    for (const [dy, rx, ry, dx] of [[2, 62, 17, 4], [-15, 48, 14, -8], [-31, 36, 12, 6]]) C.raw(`<ellipse cx="${hit[0] + dx}" cy="${f(hit[1] + dy - 12)}" rx="${rx}" ry="${ry}" fill="#060506" stroke="#a8a878" stroke-width="2.6"/><path d="M${hit[0] + dx - rx * 0.74},${f(hit[1] + dy - 14)}q${rx * 0.5},${ry * 0.75} ${rx * 1.1},${ry * 0.5}" stroke="#f4f4e0" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.8"/>`);
    C.raw(`<path d="${d}" fill="#060506" stroke="#a8a878" stroke-width="2.8"/><path d="${smooth(U.slice(4, 38).map((p, i) => [p[0] + 9 + 4 * Math.sin(i / 5), p[1]]), false)}" stroke="#f8f8e8" stroke-width="4.6" fill="none" stroke-linecap="round" opacity="0.85"/><path d="${smooth(V.slice(6, 34).map((p, i) => [p[0] - 10, p[1]]), false)}" stroke="#8a8a60" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.6"/>`); }
  for (const [x, y, w] of [[498, 430, 44], [604, 432, 50], [656, 428, 24]]) C.raw(`<path d="M${x},${y - 20}q${w * 0.5},${-10} ${w},-2" stroke="#f4f4e0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.65"/>`);
  R.top(['hand_f']); R.top(['forearm_n', 'hand_n']); straw(40, 592, 612, 0.9);
  return C.svg();
};
