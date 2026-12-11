'use strict';
// The Bog Offering (Rotmire): "A bog body with a gold torc around its neck. It has been there a thousand years."
// A turf cutter's bank sliced open at our feet: in the black peat face, half out of the brown water, a body curled on
// its side, its skin tanned to dark leather, ribs and knees showing through, a tuft of red hair, the face pressed into
// the peat away from us. Round its neck a twisted torc of dull gold, the one bright thing. The cutter's spade left
// standing in the bank; turves stacked to dry; the bog going off into mist.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('bog_offering', { room: 'mire_bog', crop: { cx: 0.5, zoom: 1.5, cy: 0.45, dim: 0.5 }, light: '#c8c0a0' });
  C.haze(600, 430, 1400, 200, '#c8c8b8', 0.45);
  // the bog's surface, rough with tussock, then the cut: a straight black face dropping to water
  C.raw(`<path d="M-10,470Q600,440 1210,470L1210,560L-10,580Z" fill="#3a3a26" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 40; i++) { const x = C.r() * 1200, y = 470 + C.r() * 90; C.raw(`<path d="M${f(x)},${f(y)}l-8,-${f(10 + C.r() * 18)}M${f(x)},${f(y)}l2,-${f(14 + C.r() * 20)}M${f(x)},${f(y)}l10,-${f(8 + C.r() * 14)}" stroke="#6a6a42" stroke-width="2.4"/>`); }
  C.raw(`<path d="M-10,580L1210,560L1210,1090L-10,1090Z" fill="#1a120c" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 9; i++) { const y = 600 + i * 30; C.raw(`<path d="M-10,${y + 6}Q600,${y - 10 + (i % 2) * 14} 1210,${y}" stroke="#2c2016" stroke-width="${4 + (i % 3)}" fill="none" opacity="0.8"/>`); }
  // spade cuts down the face
  for (let i = 0; i < 12; i++) { const x = 40 + i * 100 + C.r() * 30; C.raw(`<path d="M${f(x)},575L${f(x + 6)},800" stroke="#0a0604" stroke-width="3" opacity="0.6"/>`); }
  // the water in the bottom of the cut
  C.raw(`<path d="M-10,830Q600,812 1210,826L1210,1090L-10,1090Z" fill="#2e2414"/>`);
  // the body, curled on its side along the foot of the face, half in the water: dark leather skin, knees to chest
  const skin = '#6a4428';
  // drawn as one shrunken shape, not a jointed figure: the trunk curled like a comma, the near leg folded up against
  // it, the near arm crooked to the face
  C.raw('<g transform="translate(-330,-560) scale(1.62)">');
  const L = '#d8c8a0', cel = (pts, col, k, t = 0.7) => C.cel(smooth(pts, true, t), col, { w: 5.5, shadow: F.crescent(pts, k, undefined, t), hatch: 0.28, rim: [-4, -4], rimW: 5, rimCol: L });
  const trunk = [[300, 790], [350, 752], [420, 748], [480, 750], [600, 724], [720, 738], [810, 776], [868, 838], [856, 884], [760, 900], [540, 906], [440, 888], [360, 890], [296, 868], [282, 826]];
  cel(trunk, '#5a3a22', 40);
  // the spine standing out along the back, the ribs down the flank
  for (let i = 0; i < 9; i++) { const x = 480 + i * 38, y = 748 - Math.sin(i / 8 * Math.PI) * 26 + i * 3; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="9" ry="5" fill="#7a5434" opacity="0.8"/><path d="M${f(x - 9)},${f(y + 4)}q9,4 18,0" stroke="${INK}" stroke-width="2" fill="none" opacity="0.6"/>`); }
  for (let i = 0; i < 6; i++) { const x = 500 + i * 34; C.line(`M${f(x)},${f(780)}q${f(-22)},40 ${f(-6)},${f(86)}`, { w: 3, op: 0.6 }); }
  // the near leg folded up: thigh forward to the knee under the chin, shin back along the ground, the foot
  const thigh = F.limb([800, 846], [500, 862], 50, 36, { bulge: 0.05 }), shin = F.limb([500, 862], [760, 892], 36, 22, { bulge: 0.1, side: -1 });
  cel(thigh, '#6a4428', 22); cel(shin, '#6a4428', 16);
  F.foot(C, [770, 892], [1, 0.1], 70, { bare: true, skin: '#6a4428' });
  C.line('M520,860q-14,-10 -10,-24', { w: 3, op: 0.6 });
  // the head, face down into the peat, a tuft of red hair on it still
  const head = [[296, 804], [330, 756], [392, 748], [432, 790], [420, 852], [360, 874], [304, 860]];
  cel(head, '#5e3c22', 24);
  C.cel(smooth([[330, 770], [356, 744], [400, 746], [420, 772], [396, 770], [370, 762], [346, 776]], true, 0.6), '#8a3e1a', { w: 4 });
  for (let i = 0; i < 5; i++) C.line(`M${356 + i * 10},${756 + (i % 2) * 4}q${-8},-6 ${-14},-12`, { w: 3, col: '#8a3e1a' });
  // the ear, shrunk flat to the skull
  cel([[372, 790], [392, 780], [404, 800], [392, 820], [376, 812]], '#6a4428', 8);
  C.line('M384,792q10,8 2,20', { w: 2.4, op: 0.7 });
  // the near arm crooked up to the face, the hand shrunk to a claw against the cheek
  const up = F.limb([470, 790], [440, 872], 30, 24), fore = F.limb([440, 872], [340, 880], 24, 18);
  cel(up, '#6a4428', 14); cel(fore, '#6a4428', 12);
  F.hand(C, [340, 880], [-1, 0.05], 62, { mode: 'claw', skin: '#6a4428', face: -1 });
  // the torc round the neck: a thick twisted rod of dull gold, its two knobbed ends at the throat
  const tc = [446, 800];
  C.raw(`<ellipse cx="${f(tc[0])}" cy="${f(tc[1])}" rx="50" ry="30" fill="none" stroke="${INK}" stroke-width="26" transform="rotate(75 ${f(tc[0])} ${f(tc[1])})"/><ellipse cx="${f(tc[0])}" cy="${f(tc[1])}" rx="50" ry="30" fill="none" stroke="#b08a3a" stroke-width="16" transform="rotate(75 ${f(tc[0])} ${f(tc[1])})"/><ellipse cx="${f(tc[0])}" cy="${f(tc[1])}" rx="50" ry="30" fill="none" stroke="#e8cc7a" stroke-width="5" stroke-dasharray="8 9" transform="rotate(75 ${f(tc[0])} ${f(tc[1])})"/>`);
  for (const d of [[-22, 44], [2, 50]]) C.raw(`<circle cx="${f(tc[0] + d[0])}" cy="${f(tc[1] + d[1])}" r="13" fill="#c8a24a" stroke="${INK}" stroke-width="4"/>`);
  C.glow(tc[0], tc[1], 110, '#e8c870', 0.5);
  C.raw('</g>');
  // the brown water lapping over the lower half of him, his outline lost under it
  C.raw(`<path d="M-10,878Q300,866 600,876T1210,872L1210,1090L-10,1090Z" fill="#3a2a16" opacity="0.78"/>`);
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(80 + C.r() * 1040)},${f(890 + C.r() * 170)}q24,-6 48,0" stroke="#8a7a52" stroke-width="2.5" fill="none" opacity="0.5"/>`);
  // the cutter's spade left in the bank at the right, its blade sunk in the turf
  C.raw(`<path d="M980,250L1010,560" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M980,250L1010,560" stroke="#7a5a3a" stroke-width="16" stroke-linecap="round"/><path d="M958,250L1004,246" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M958,250L1004,246" stroke="#7a5a3a" stroke-width="12" stroke-linecap="round"/>`);
  C.cel(poly([[984, 540], [1050, 534], [1058, 640], [994, 648]]), '#5a5a58', { w: 5, shadow: poly([[1024, 520], [1080, 520], [1080, 660], [1024, 660]]) });
  // turves stacked to dry on the bank at the left
  for (const [x, y] of [[80, 470], [150, 470], [115, 438], [220, 474]]) T.boxAt(C, [[x, y - 30], [x + 60, y - 32], [x + 60, y], [x, y + 2]], [18, -12], { col: '#3a2818', top: '#4a3420', side: '#24180e', grain: false });
  // bog cotton nodding on the bank close in front of us, white heads on thin stalks
  for (let i = 0; i < 22; i++) { const x = 40 + C.r() * 1120, yb = 1090, h = 120 + C.r() * 160, lean = (C.r() - 0.5) * 40; if (x > 300 && x < 900 && C.r() < 0.7) continue;
    C.raw(`<path d="M${f(x)},${yb}q${f(lean)},${f(-h * 0.6)} ${f(lean * 1.6)},${f(-h)}" stroke="#3a3a24" stroke-width="4" fill="none"/>`); C.raw(`<circle cx="${f(x + lean * 1.6)}" cy="${f(yb - h - 10)}" r="${f(12 + C.r() * 8)}" fill="#eeeee4" stroke="#6a6a5a" stroke-width="2"/>`); }
  C.safe('torc', tc[0], tc[1]);
  return C.svg();
};
