'use strict';
// Fever (SC, 2026-12-23). The warm room of the Baths, a seat in a tiled niche. The Elementalist has sunk down on it, head back, hands lying on his thighs where they fell -> the heat of the place is inside him now: his cheek and brow burn red, sweat runs down them, steam goes up out of his own hood -> the wet linen folded on his brow steams and drips.
// Whole figure, seated on a marble block in profile. Anchor: his face. Layers: wall, niche -> seat, jug -> steam behind -> lap -> him -> flush, sweat, shut eye -> towel -> steam before.
const K = require('../r2kit'), M2 = require('../parts_el2'), PV = require('../parts_pv'), A = require('../parts_al'), X = require('../parts_sh3'), H2 = require('../parts_sh2'), E = require('../parts_fxe'), { H, G, G1 } = X, { hy } = K;
const N23 = require('../parts_el23'), E6 = require('../parts_el6'), E9 = require('../parts_el9'); // EP, 23 Dec: whole hands at rest, folded wet linen, a clean bench, shadows on the floor
module.exports = () => { const C = hy.card('aff_baths', { land: [300, 200], course: 'fire' }), z = 0.86;
  X.bathNiche(C, { n: [150, 906, 196, -70, 640] }); E.bathFloor(C, 536); const s = 1.32, at = [336, 474], lit = { dx: -5, dy: 4, rim: '#ffd8b0' }, T = (x, y) => [136 + x * z, 12 + y * z];
  { const [x1, yt] = T(446, 518); N23.block23(C, [T(120, 0)[0], x1], yt, 600); for (const [x, y, rx, ry, op] of [[610, 604, 96, 11, 0.6], [586, 603, 58, 6, 0.75], [650, 601, 52, 6, 0.65], [806, 604, 66, 9, 0.6], [802, 603, 34, 5, 0.7]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity="${op}" filter="url(#soft)"/>`); }
  C.raw(`<g transform="translate(136,12) scale(${z})">`);
  // a jug and a bowl of water boiled dry beside him
  { const J = A.lathe(C, [776, 690], [[0, 26], [14, 40], [48, 46], [84, 34], [106, 20], [128, 19], [142, 26]], { e: 0.2, col: '#b06a34', dark: '#3a180a', lite: '#ffd49a', lx: 1, top: 'open' }); G.line(C, [[800, 562], [834, 576], [836, 618], [818, 644]], 13, '#1c0c06'); G.line(C, [[800, 562], [834, 576], [836, 618], [818, 644]], 7, '#b8743c'); void J; }
  G.shade(C, 776, 688, 80, 12, 0.7); G.shade(C, 330, 520, 120, 10, 0.6); G.shade(C, 540, 688, 110, 12, 0.75); X.steamUp(C, [[306, 110], [296, 50], [322, 0], [300, -70]], [30, 60, 84, 100], { seed: 5, op: 0.72, thin: 0.42 });
  const m = M2.mage(C, { torso: -4, head: -8 }, { at, scale: s, rot: -15, legs: null, bag: false, lit }, { n: { to: [470, 446], open: true, curl: 0.5, bend: 1, wrist: 10, flip: true }, f: { to: [552, 424], open: true, curl: 0.5, bend: 1, wrist: 40 } });
  X.halo(C, 0.3, () => X.clip(C, `M-60,-60H1140V${at[1] + 6}H-60Z`, () => m.draw({ far: false, near: false })));
  G.path(C, X.S([[300, 402], [312, 397], [334, 402], [344, 426], [300, 430]], true, 0.6), '#544c3e'); // the paper slip at his belt is folded away under the coat
  // the coat's skirt behind him, spread on the seat
  X.body(C, X.S([[226, 404], [262, 412], [312, 440], [316, 524], [204, 524], [182, 518], [186, 506], [210, 470]], true, 0.5), { col: '#4c4438', dark: '#120d08', lite: '#d8c098', w: 5, r: 14, sh: [6, 6], inside: () => { for (const q of [[[238, 424], [232, 470], [214, 514]], [[256, 432], [254, 476], [244, 520]]]) G.line(C, q, 4, '#120d08', 0.7, 0.5); G.line(C, [[192, 514], [250, 517]], 2, '#d8c098', 0.5, 0.4); } });
  H2.seatedRobe(C, [at[0] + 2, at[1] + 6], { k: [486, 486], a: [494, 648] }, { k: [520, 474], a: [560, 640] }, s, 1);
  { // his hands, whole and slack: the far one on the far knee, the near one on the near thigh, fingers hanging over the cloth
    const hand = (s2, w, a, k, side, fg) => { const HH = E6.hand6(C, w, a, k, { course: 'fire', light: 0.12, side, sk: '#b08a72', fg }), S = E6.sleeve6(C, m['el_' + s2], w, a, 34 * k, {}); X.halo(C, 0, () => m.top(s2, s2 === 'f' ? ['mouth', 'sleeve'] : ['mouth', 'fore', 'sleeve'], true)); C.raw(`<ellipse cx="${w[0] + 34}" cy="${w[1] + 20}" rx="44" ry="10" transform="rotate(${a} ${w[0]} ${w[1]})" fill="#0c0806" opacity="0.45" filter="url(#soft)"/>`); E9.graded(C, () => { S.back(); HH.draw(); S.front(); }); m.top(s2, ['sleeve']); };
    hand('f', [524, 428], 50, 0.42, -1, { thumb: { d: -34, b: [-10] }, index: { d: 6, b: [-12, -14] }, middle: { d: 0, b: [-14, -14] }, ring: { d: -6, b: [-12, -12] }, little: { d: -12, b: [-10, -8] } });
    hand('n', [462, 440], 20, 0.46, 1, { thumb: { d: -34, b: [24] }, index: { d: -4, b: [14, 14] }, middle: { d: 2, b: [16, 14] }, ring: { d: 8, b: [16, 14] }, little: { d: 16, b: [14, 12] } }); }
  // the fever: a flush over cheek, nose and brow, sweat, the eye shut
  const fc = X.S([[306, 100], [312, 84], [334, 79], [351, 94], [356, 113], [370, 136], [352, 143], [355, 152], [349, 185], [330, 181], [311, 148]], true, 0.6);
  X.clip(C, fc, () => { C.raw(`<ellipse cx="327" cy="140" rx="17" ry="11" fill="#c83c20" opacity="0.62" ${X.blur(C, 6)}/><ellipse cx="361" cy="133" rx="8" ry="7" fill="#c83c20" opacity="0.6" ${X.blur(C, 4)}/><ellipse cx="338" cy="104" rx="20" ry="6" fill="#c83c20" opacity="0.5" ${X.blur(C, 5)}/>`); });
  G.shutEye(C, [324, 119], 25, 4, { skin: '#a05a40', dark: '#1c0c08' }); G.openMouth(C, [349, 161], 9, 7, 1, { lip: '#7a3a28' });
  for (const [x, y, r] of [[313, 134, 3], [334, 160, 3.4], [342, 116, 2.4]]) C.raw(`<path d="M${x},${y - r * 2.4}q${r * 1.3},${r * 2.2} 0,${r * 3.4}q${-r * 1.3},${-r * 1.2} 0,${-r * 3.4}" fill="#fff0e4" stroke="#7a2c18" stroke-width="1.2"/>`);
  // a wet linen cloth, folded in three, laid over his brow; it steams and drips
  N23.brow23(C, [354, 86], 0.86, { a: -4 });
  for (const [q, w0, w1, sd] of [[[[350, 54], [362, 30], [344, 4], [360, -40]], 7, 24, 3], [[[318, 40], [306, 16], [326, -4], [308, -50]], 9, 30, 5], [[[290, 50], [266, 30], [274, 4], [246, -40]], 9, 32, 8], [[[372, 92], [392, 66], [386, 34], [406, -10]], 5, 17, 6]]) PV.steamJet(C, q, w0, w1, { op: 0.85, seed: sd, col: '#fff2e8', cool: '#d8b8ac' });
  C.raw('</g>'); return C.svg(); };
