'use strict';
// The Wreckers' Table (Stormwrack Coast): "Three wreckers have laid a drowned captain's goods out on a hatch cover and
// are dicing for them. They look up. One pushes the dice toward you." A hatch cover set on two barrels on the shingle,
// seen from our side of it: a sword, a sextant and a sea-coat laid out, the bone dice in the middle. Behind it the one
// facing us in a sou'wester, his face under the brim, shoving the dice our way with one hand; one either side crouched
// in oilskins and turned to look at us, one with a hand on his knife. Grey surf breaking behind them.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('coast_wreckers_table', { room: 'coast_cove', crop: { cx: 0.5, zoom: 1.35, cy: 0.5, dim: 0.5 }, light: '#d8e0e4' });
  // the sea behind: grey water, a line of surf breaking white, spray
  C.raw(`<path d="M-10,300L1210,290L1210,520L-10,530Z" fill="#3a4448" opacity="0.85"/>`);
  for (let i = 0; i < 3; i++) { const y = 340 + i * 60; C.raw(`<path d="M-10,${y}Q150,${y - 20} 300,${y}T600,${y}T900,${y}T1210,${y}" stroke="#e0e8ea" stroke-width="${8 - i * 2}" fill="none" opacity="${0.8 - i * 0.2}"/>`); }
  T.puffs(C, 200, 360, 140, 80, { op: 0.35, n: 8, col: '#eef2f4' }); T.puffs(C, 960, 350, 160, 90, { op: 0.35, n: 8, col: '#eef2f4' });
  // the shingle
  C.raw(`<path d="M-10,520L1210,510L1210,1090L-10,1090Z" fill="#3a3632"/>`);
  for (let i = 0; i < 160; i++) { const x = C.r() * 1200, y = 530 + C.r() * 560, r = 4 + (y - 520) / 560 * 12 * C.r(); C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.6)}" fill="${C.r() < 0.5 ? '#5a5650' : '#26221e'}"/>`); }
  const oil = '#6a6030', oilD = '#4a4422', L = [-1, -0.8];
  // the one facing us, behind the table: a sou'wester, his face in the shadow of its brim, a beard below
  const M = [540, 470];
  const tors = [[M[0] - 150, M[1] + 260], [M[0] - 140, M[1] + 80], [M[0] - 90, M[1] + 30], [M[0] + 90, M[1] + 30], [M[0] + 140, M[1] + 80], [M[0] + 150, M[1] + 260]];
  C.cel(smooth(tors, true, 0.6), oil, { w: 6, shadow: F.crescent(tors, 50), hatch: 0.3, rim: [-4, -4], rimW: 5 });
  C.line(`M${M[0]},${M[1] + 40}L${M[0] + 4},${M[1] + 250}`, { w: 3, op: 0.6 });
  const face = [[M[0] - 50, M[1] - 40], [M[0] + 50, M[1] - 40], [M[0] + 56, M[1] + 10], [M[0] + 30, M[1] + 50], [M[0] - 30, M[1] + 50], [M[0] - 56, M[1] + 10]];
  C.cel(smooth(face, true, 0.7), '#a08070', { w: 5 });
  C.fill(`M${M[0] - 60},${M[1] - 40}L${M[0] + 60},${M[1] - 40}L${M[0] + 56},${M[1] + 8}Q${M[0]},${M[1] + 20} ${M[0] - 56},${M[1] + 8}Z`, '#0a0706', 0.92);
  C.cel(smooth([[M[0] - 46, M[1] + 10], [M[0], M[1] + 22], [M[0] + 46, M[1] + 10], [M[0] + 30, M[1] + 70], [M[0], M[1] + 86], [M[0] - 30, M[1] + 70]], true, 0.7), '#3a2e24', { w: 4 });
  C.cel(smooth([[M[0] - 60, M[1] - 40], [M[0] - 50, M[1] - 110], [M[0], M[1] - 124], [M[0] + 50, M[1] - 110], [M[0] + 60, M[1] - 40]], true, 0.6), oil, { w: 5.5, shadow: F.crescent([[M[0] - 60, M[1] - 40], [M[0], M[1] - 124], [M[0] + 60, M[1] - 40]], 20) });
  C.cel(smooth([[M[0] - 120, M[1] - 30], [M[0], M[1] - 60], [M[0] + 120, M[1] - 30], [M[0] + 110, M[1] - 10], [M[0], M[1] - 30], [M[0] - 110, M[1] - 10]], true, 0.6), oilD, { w: 5.5 });
  // the side ones, crouched at the ends of the table, turned toward us
  const J1 = F.pose('kneel', [170, 880], 560, { mod: { el1: [30, -30], ha1: [150, -40], head: [-10, 0] } });
  F.fig(C, J1, { top: oil, legs: '#2a2620', robe: { hem: 0.5 }, cloak: { col: oilD, len: 0.8 }, hood: { col: oilD }, hands: ['limp', 'open'], rimCol: '#d8e0e4' });
  const J2 = F.pose('stand', [1010, 880], 640, { face: -1, mod: { el1: [0, 10], ha1: [30, 30], head: [-6, 0] } });
  F.fig(C, J2, { top: '#5a5430', legs: '#2a2620', robe: { hem: 0.55 }, cloak: { col: '#4a4428', len: 0.9, open: true }, hood: { col: '#3a3620' }, hands: ['grip', 'grip'], rimCol: '#d8e0e4', belt: '#1a1612' });
  // his knife, half drawn at his hip, hand on the hilt
  C.raw(`<path d="M${f(J2.ha[1][0])},${f(J2.ha[1][1])}L${f(J2.ha[1][0] + 10)},${f(J2.ha[1][1] + 70)}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${f(J2.ha[1][0])},${f(J2.ha[1][1])}L${f(J2.ha[1][0] + 10)},${f(J2.ha[1][1] + 70)}" stroke="#c8ccc8" stroke-width="7" stroke-linecap="round"/>`);
  // the table: a ship's hatch cover on two barrels, seen from our side, its planks and iron straps
  for (const x of [380, 820]) { T.boxAt(C, [[x - 70, 830], [x + 70, 830], [x + 74, 1000], [x - 74, 1000]], [30, -20], { col: '#4a3624', top: '#5a4430', side: '#2a1e14' }); for (const y of [870, 960]) C.line(`M${x - 72},${y}L${x + 72},${y}`, { w: 7, col: '#2a2826' }); }
  const top = [[220, 720], [980, 710], [1060, 840], [140, 852]];
  C.raw(`<path d="${poly(top)}" fill="#5a4630" stroke="${INK}" stroke-width="7"/><path d="M140,852L1060,840L1060,872L140,884Z" fill="#2e2216" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 1; i < 6; i++) { const t = i / 6; C.raw(`<path d="M${f(220 + 760 * t)},${f(720 - 10 * t)}L${f(140 + 920 * t)},${f(852 - 12 * t)}" stroke="#2a1e14" stroke-width="4"/>`); }
  for (const t of [0.2, 0.8]) C.raw(`<path d="M${f(220 + 760 * t - 10)},${f(724)}L${f(140 + 920 * t - 14)},${f(850)}" stroke="#2a2826" stroke-width="12"/>`);
  // the goods: a sword in its scabbard across the left, a sextant, a sea-coat folded on the right
  C.raw(`<path d="M250,810L600,742" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M250,810L600,742" stroke="#2a2018" stroke-width="16" stroke-linecap="round"/><path d="M600,742L690,724" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M600,742L690,724" stroke="#6a5a48" stroke-width="7"/><path d="M596,716L610,770" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M596,716L610,770" stroke="#8a8a82" stroke-width="8" stroke-linecap="round"/><circle cx="702" cy="722" r="14" fill="#8a8a82" stroke="${INK}" stroke-width="5"/>`);
  const SX = [800, 770];
  C.raw(`<path d="M${SX[0] - 70},${SX[1]}A80,80 0 0,1 ${SX[0] + 70},${SX[1]}L${SX[0]},${SX[1] - 110}Z" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/><path d="M${SX[0] - 70},${SX[1]}A80,80 0 0,1 ${SX[0] + 70},${SX[1]}L${SX[0]},${SX[1] - 110}Z" fill="none" stroke="#9a8a62" stroke-width="6" stroke-linejoin="round"/><path d="M${SX[0]},${SX[1] - 110}L${SX[0] + 30},${SX[1] - 8}" stroke="#9a8a62" stroke-width="6"/><circle cx="${SX[0]}" cy="${SX[1] - 110}" r="10" fill="#9a8a62" stroke="${INK}" stroke-width="4"/><path d="M${SX[0] - 30},${SX[1] - 50}l40,-8" stroke="${INK}" stroke-width="10"/>`);
  C.cel(smooth([[880, 760], [900, 720], [1010, 716], [1040, 770], [1030, 830], [900, 834]], true, 0.4), '#2a3040', { w: 5, shadow: F.crescent([[880, 760], [900, 720], [1010, 716], [1040, 770], [1030, 830], [900, 834]], 20), rim: [-3, -3] });
  for (const y of [740, 780]) C.raw(`<circle cx="960" cy="${y}" r="7" fill="#8a8a82" stroke="${INK}" stroke-width="3"/>`);
  // the dice, bone-white, and the hand pushing them to our edge
  for (const [x, y, a] of [[540, 812, 12], [596, 830, -18]]) { C.raw(`<g transform="rotate(${a} ${x} ${y}) translate(${x} ${y}) scale(1.35) translate(${-x} ${-y})"><rect x="${x - 18}" y="${y - 18}" width="36" height="36" rx="6" fill="#e8e0cc" stroke="${INK}" stroke-width="4"/><circle cx="${x - 7}" cy="${y - 7}" r="4" fill="${INK}"/><circle cx="${x + 7}" cy="${y + 7}" r="4" fill="${INK}"/><circle cx="${x}" cy="${y}" r="4" fill="${INK}"/></g>`); }
  const arm = F.limb([M[0] + 90, M[1] + 90], [M[0] + 40, M[1] + 260], 34, 28), fore = F.limb([M[0] + 40, M[1] + 260], [M[0] + 10, M[1] + 320], 28, 24);
  for (const p of [arm, fore]) C.cel(smooth(p, true, 0.7), oil, { w: 5.5, shadow: F.crescent(p, 16), rim: [-4, -4], rimW: 5 });
  F.hand(C, [M[0] + 10, M[1] + 320], [-0.3, 1], 70, { mode: 'open', skin: '#a08070', face: 1 });
  C.safe('dice', 590, 820); C.safe('head', M[0], M[1]);
  return C.svg();
};
