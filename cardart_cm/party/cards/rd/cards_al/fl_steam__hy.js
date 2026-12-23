'use strict';
// Steam Flask (AB, 2026-12-23). A stone wash house. A flask of two bellies, red fire below, clear water above, has cracked at the waist between them -> the two have met -> the blast of steam that comes out of the crack has the foe by the
// breast and has lifted it off its feet, its axe gone from its hand. Layers: arches, basin, linen, floor -> steam behind the foe -> foe -> steam round its breast -> flask on the kerb, shards.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), PV = require('../parts_pv'), Z = require('../parts_al6'), W = require('../parts_al7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_steam', { land: [760, 270] }), r = Z.rng(5), c = W.washHouse(C); void c;
  C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="#0a1418" opacity="0.26"/>`); Z.shade(C, 810, 588, 130, 12, 0.7);
  const p = [226, 570], k = 1.12, wt = [226 + 14, 570 - 172 * k], hit = [812, 296];
  // steam: narrow and hard at the crack, tearing wide, broken round the foe
  const S = { body: '#dfe8e8', shade: '#8ea4ac', lite: '#ffffff', deep: 16, fx: 0.009, fy: 0.02 }, mid = [[wt[0] + 6, wt[1]], [360, 356], [500, 332], [640, 310], [hit[0], hit[1]]];
  PV.halo(C, [560, 310], 330, 0.5, '#e8fcff');
  A3.gasMass(C, [A.ribD([...mid, [920, 220], [1010, 130]], [10, 34, 62, 84, 104, 80, 24], 60, 0.3, 4), A.ribD([[760, 300], [880, 380], [980, 400], [1060, 360]], [60, 70, 46, 14], 50, 0.3, 7), A.ribD([[700, 260], [740, 150], [830, 70], [900, 40]], [60, 62, 44, 12], 50, 0.3, 9), A.ribD([[420, 330], [470, 250], [560, 190], [600, 130]], [20, 36, 30, 8], 40, 0.3, 11)], { ...S, seed: 6, tear: 52, thin: 0.44, op: 0.96 });
  // the foe: bent round the blast, its feet off the floor
  const lit = '#f0fcff', sp = [[726, 484], [772, 420], [832, 350], [866, 268], [852, 194]], FO = { k: 0.86, w: [92, 90, 84, 80, 42], face: -1, head: 6, L: [420, 330], lit, glow: 0.34, eyes: 'wide', seed: 6, shadow: false };
  const boot = (x, y, a) => C.g(`translate(${x},${y}) rotate(${a})`, X => { X.raw(`<path d="M-17,-34H15L17,2Q18,14 4,16L-34,18Q-48,16 -44,5Q-32,2 -20,-6Z" fill="#17110d" stroke="${lit}" stroke-width="3" stroke-linejoin="round"/><path d="M-46,18Q-10,24 18,14" stroke="${lit}" stroke-width="3" fill="none" opacity="0.7"/>`); }); boot(690, 508, 26); boot(752, 524, 10);
  const M = PV.cloak(C, { spine: sp, ...FO }); A5.foeArm(C, M, [910, 234], [970, 300], [1012, 224], 0.86, { hand: 'open', a: -14 }); const M2 = PV.cloak(C, { spine: sp, ...FO }); void M;
  A5.foeArm(C, M2, M2.at(24.4, 0.2), [762, 340], [690, 392], 0.86, { hand: 'open', a: 10 });
  // the axe, out of its hand
  { const { battleAxe } = require('../parts_bw'); battleAxe(C, [1046, 440], [1000, 352], { sd: -1, W: 54 }); }
  // the front of the blast: over its breast, not its face
  A3.gasMass(C, [A.ribD([...mid.slice(0, 4), [hit[0] - 6, hit[1] + 6]], [9, 24, 40, 52, 34], 60, 0.32, 14), A.ribD([[770, 300], [830, 330], [900, 336]], [36, 26, 6], 40, 0.3, 16), A.ribD([[748, 300], [706, 246], [712, 196]], [26, 24, 5], 40, 0.3, 18)], { ...S, seed: 16, tear: 38, thin: 0.4, deep: 20, op: 0.97 });
  C.raw(`<path d="${A.ribD(mid.slice(0, 4), [5, 12, 15, 4], 40)}" fill="#ffffff" opacity="0.9" ${Z.blur(C, 7)}/>`); for (const [q, w] of [[[[270, 366], [380, 332], [520, 292], [640, 262]], 4], [[[272, 384], [390, 366], [530, 346], [660, 330]], 4], [[[268, 374], [360, 352], [450, 330]], 5]]) Z.line(C, q, w, '#ffffff', 0.7);
  // the kerb it stands on, the flask in two, the red still running up into the clear
  Z.poly(C, [[-10, 560], [392, 552], [428, 582], [428, 640], [-10, 640]], '#6c6c60', 6); Z.poly(C, [[-10, 548], [386, 542], [428, 576], [-10, 584]], '#a4a290', 5); Z.line(C, [[-10, 581], [424, 573]], 3, '#fff8e0', 0.6); for (const x of [120, 300]) Z.line(C, [[x, 584], [x + 6, 640]], 4, INK);
  Z.shade(C, p[0], p[1] - 6, 96, 10, 0.6); PV.halo(C, [p[0], 480], 170, 0.45, '#ff7a40'); W.gemel(C, p, k, 'low'); W.gemel(C, p, k, 'top');
  PV.halo(C, [wt[0] - 4, wt[1] - 4], 64, 0.95, '#ffffff'); for (const [a, l, w, col] of [[-24, 74, 9, '#fff4d8'], [2, 64, 8, '#ffb060'], [22, 58, 8, '#ff8a40'], [-46, 48, 7, '#e8fbff']]) C.raw(`<path d="${A2.tongue(wt, a, l, w, 10, 3)}" fill="${col}" opacity="0.92"/>`);
  for (const [x, y, a, z, v] of [[330, 300, 20, 24, 1], [392, 428, 70, 20, 2], [300, 442, 130, 18, 3], [440, 270, 200, 17, 4], [352, 250, 260, 15, 5]]) A.bottleShard(C, [x, y], a, z, { v, tint: '#a4c8c4', dark: '#16302e', lite: '#ffffff' });
  for (let i = 0; i < 46; i++) { const t = r(), x = 280 + t * 520, y = 370 - t * 90 + (r() - 0.5) * (90 + t * 260), z = 1.6 + r() * 3.4; if (Math.hypot(x - 810, y - 150) < 96) continue; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(z)}" fill="${i % 6 ? '#f4ffff' : '#ff9a50'}" stroke="#3a5a64" stroke-width="1.4"/>`); }
  return C.svg(); };
