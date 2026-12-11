'use strict';
// A Lingering Guest (Boiling Baths): "A bather still sits in a pool that has been boiling for a century. He beckons
// you in." Seen from the tiled edge: the pool runs away to the right at a slant, its water at a rolling boil. He sits
// back against the far rim at ease, arms along it, a towel over his head shading all but a wide smile; one hand lifted
// and curling its fingers toward you, a ring on it. His clothes are folded on a bench on our side of the water.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('drowned_guest', { room: 'baths_pool', crop: { cx: 0.5, zoom: 1.35, cy: 0.5, dim: 0.45 }, light: '#ffd8b0' });
  // the far rim of the pool, a slanting band of tile; the wall behind it
  C.raw(`<path d="M260,470L1210,380L1210,450L300,540Z" fill="#8a7a6a" stroke="${INK}" stroke-width="6"/>`);
  for (let i = 0; i < 12; i++) { const t = i / 12, x = 270 + t * 940, y = 470 - t * 90; C.raw(`<path d="M${f(x)},${f(y)}L${f(x + 30)},${f(y + 70)}" stroke="#4a3e34" stroke-width="3"/>`); }
  // the water: dark green-grey, lighter where it rolls
  C.raw(`<path d="M300,540L1210,450L1210,1090L560,1090Z" fill="#2e4644" stroke="${INK}" stroke-width="6"/>`);
  // our side: wet tiles in a wedge at the left, the pool's near edge running down to the bottom
  C.raw(`<path d="M-10,500L260,470L300,540L560,1090L-10,1090Z" fill="#4a4038"/><path d="M300,540L560,1090" stroke="#9a8a78" stroke-width="10"/><path d="M300,540L560,1090" stroke="${INK}" stroke-width="4" transform="translate(8 0)"/>`);
  for (let i = 1; i < 7; i++) { const y = 500 + i * 90; C.raw(`<path d="M-10,${y + 10}L${f(300 + (y - 540) * 0.47)},${y}" stroke="#2a221c" stroke-width="3"/>`); }
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${i * 90 - 30},500L${i * 120 - 120},1090" stroke="#2a221c" stroke-width="3"/>`);
  // the boil: domes of water breaking into rings and foam, densest near him
  // the boil: the whole surface chopped into little lit crests, with domes heaving up where it boils hardest; steam
  // lying on all of it
  let ch = ''; for (let i = 0; i < 200; i++) { const y = 560 + C.r() * 520, x0 = 300 + (y - 540) * 0.5, x = x0 + 20 + C.r() * (1190 - x0), w = 8 + (y - 500) / 500 * 22;
    ch += `M${f(x - w)},${f(y)}q${f(w)},${f(-w * 0.6)} ${f(w * 2)},0`; }
  C.raw(`<path d="${ch}" fill="none" stroke="#a8c4be" stroke-width="2.6" opacity="0.55"/>`);
  const boil = (x, y, r) => { C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 1.2)}" ry="${f(r * 0.36)}" fill="none" stroke="#c8dcd8" stroke-width="2.5" opacity="0.6"/><path d="M${f(x - r)},${f(y)}Q${f(x)},${f(y - r * 0.9)} ${f(x + r)},${f(y)}Z" fill="#5a7874" stroke="${INK}" stroke-width="3"/><path d="M${f(x - r * 0.6)},${f(y - r * 0.2)}Q${f(x - r * 0.2)},${f(y - r * 0.62)} ${f(x + r * 0.2)},${f(y - r * 0.5)}" fill="none" stroke="#eef6f2" stroke-width="4" stroke-linecap="round"/>`); };
  for (const [x, y, r] of [[560, 720, 34], [700, 860, 44], [980, 760, 40], [1100, 600, 30], [860, 980, 52], [640, 1010, 40], [1120, 920, 46], [460, 620, 26]]) { boil(x, y, r); T.puffs(C, x, y - r * 0.4, 200, r * 1.2, { op: 0.3, n: 7, drift: -20 }); }
  // the guest, sat back to the chest in it, against the far rim
  const G = [820, 620], skin = '#c49484';
  const torso = [[G[0] - 120, G[1] + 30], [G[0] - 130, G[1] - 90], [G[0] - 90, G[1] - 150], [G[0] - 30, G[1] - 166], [G[0] + 40, G[1] - 164], [G[0] + 100, G[1] - 140], [G[0] + 124, G[1] - 80], [G[0] + 116, G[1] + 30]];
  const armL = F.limb([G[0] - 96, G[1] - 132], [G[0] - 250, G[1] - 120], 34, 28), foreL = F.limb([G[0] - 250, G[1] - 120], [G[0] - 400, G[1] - 100], 28, 22);
  const armR = F.limb([G[0] + 96, G[1] - 132], [G[0] + 170, G[1] - 40], 34, 28), foreR = F.limb([G[0] + 170, G[1] - 40], [G[0] + 120, G[1] - 230], 28, 22);
  for (const pts of [armL, foreL]) C.cel(smooth(pts, true, 0.7), skin, { w: 5.5, shadow: F.crescent(pts, 18), rim: [-4, -4], rimW: 5 });
  F.hand(C, [G[0] - 400, G[1] - 100], [-1, 0.2], 70, { mode: 'limp', skin, face: -1 });
  C.cel(smooth(torso, true, 0.7), skin, { w: 6, shadow: F.crescent(torso, 60), rim: [-4, -4], rimW: 6 });
  // a century of heat: the skin loose, folded at the belly and under the arms
  for (const [a, b] of [[[G[0] - 70, G[1] - 40], [G[0] + 60, G[1] - 34]], [[G[0] - 60, G[1] - 6], [G[0] + 70, G[1] - 2]], [[G[0] - 30, G[1] - 110], [G[0] - 70, G[1] - 80]], [[G[0] + 40, G[1] - 110], [G[0] + 80, G[1] - 80]]]) C.line(`M${a[0]},${a[1]}Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 14} ${b[0]},${b[1]}`, { w: 3, op: 0.6 });
  // the head, a towel wound over it and drooping over the brow; under its shadow only the smile
  const H = [G[0] + 6, G[1] - 236];
  C.cel(`M${H[0] - 56},${H[1]}a56,64 0 1,0 112,0a56,64 0 1,0 -112,0Z`, skin, { w: 5.5, shadow: F.crescent([[H[0] - 56, H[1]], [H[0], H[1] - 64], [H[0] + 56, H[1]], [H[0], H[1] + 64]], 20) });
  C.fill(`M${H[0] - 58},${H[1] - 8}Q${H[0]},${H[1] + 34} ${H[0] + 58},${H[1] - 8}L${H[0] + 58},${H[1] - 20}L${H[0] - 58},${H[1] - 20}Z`, '#1a0c08', 0.75);
  C.cel(smooth([[H[0] - 82, H[1] + 10], [H[0] - 76, H[1] - 64], [H[0], H[1] - 96], [H[0] + 76, H[1] - 66], [H[0] + 86, H[1] + 6], [H[0] + 60, H[1] - 10], [H[0], H[1] - 2], [H[0] - 60, H[1] - 6]], true, 0.6), '#e4dac4', { w: 5.5, shadow: F.crescent([[H[0] - 82, H[1] + 10], [H[0], H[1] - 96], [H[0] + 86, H[1] + 6], [H[0], H[1] - 2]], 26), rim: [-3, -3] });
  C.raw(`<path d="M${H[0] - 40},${H[1] + 22}Q${H[0]},${H[1] + 52} ${H[0] + 40},${H[1] + 22}Q${H[0]},${H[1] + 40} ${H[0] - 40},${H[1] + 22}Z" fill="#f4ece0" stroke="${INK}" stroke-width="4"/>`);
  for (let i = -3; i <= 3; i++) C.line(`M${H[0] + i * 10},${H[1] + 28 + Math.abs(i) * -2}l0,${12 - Math.abs(i) * 2}`, { w: 2 });
  // the beckoning arm: raised from the water, fingers curling toward himself, the ring on the third finger
  for (const pts of [armR, foreR]) C.cel(smooth(pts, true, 0.7), skin, { w: 5.5, shadow: F.crescent(pts, 18), rim: [-4, -4], rimW: 5 });
  F.hand(C, [G[0] + 120, G[1] - 230], [-0.25, -1], 78, { mode: 'claw', skin, face: -1 });
  C.raw(`<circle cx="${G[0] + 106}" cy="${G[1] - 286}" r="11" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="${G[0] + 106}" cy="${G[1] - 286}" r="11" fill="none" stroke="#d8dcd8" stroke-width="5"/>`);
  C.glow(G[0] + 106, G[1] - 286, 30, '#ffffff', 0.6);
  // the water line round him, broken by the boil
  C.raw(`<path d="M${G[0] - 150},${G[1] + 24}Q${G[0]},${G[1] + 50} ${G[0] + 150},${G[1] + 20}" stroke="#d8f0ec" stroke-width="5" fill="none" opacity="0.8"/>`);
  for (const [x, y, r] of [[G[0] - 160, G[1] + 40, 34], [G[0] + 170, G[1] + 36, 30], [G[0] + 40, G[1] + 70, 40]]) boil(x, y, r);
  // the bench on our side, his clothes folded on it: shirt, breeches, boots set neatly together
  T.boxAt(C, [[40, 760], [340, 750], [340, 800], [40, 810]], [60, -40], { col: '#5a3e2a', top: '#6a4a32', side: '#3a2a1c' });
  for (const x of [70, 300]) C.cel(poly([[x, 805], [x + 24, 804], [x + 24, 940], [x, 940]]), '#3a2a1c', { w: 5 });
  C.cel(smooth([[80, 760], [92, 720], [250, 712], [276, 748]], true, 0.4), '#3a4a5a', { w: 5, rim: [-3, -3] });
  C.cel(smooth([[110, 726], [126, 690], [240, 684], [252, 716]], true, 0.4), '#d0c4a4', { w: 4.5, shadow: F.crescent([[110, 726], [126, 690], [240, 684], [252, 716]], 12) });
  for (const x of [110, 160]) C.cel(smooth([[x, 950], [x, 880], [x + 34, 876], [x + 36, 930], [x + 74, 940], [x + 74, 956]], true, 0.4), '#2a1e14', { w: 5 });
  C.shadowAt(200, 960, 200, 20, 0.6);
  // steam rolling off the water toward us
  T.puffs(C, 600, 900, 520, 170, { op: 0.28, n: 14, drift: -80 }); T.puffs(C, 1120, 820, 520, 170, { op: 0.32, n: 14, drift: -40 });
  C.haze(860, 520, 900, 140, '#f0ece4', 0.4);
  C.safe('hand', G[0] + 120, G[1] - 300);
  return C.svg();
};
