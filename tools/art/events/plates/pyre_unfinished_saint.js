'use strict';
// The Unfinished Saint (Black Pyre): a woman bound to a tall stake, burned black from the waist down and untouched
// above it, her head lifted; a thin gold halo (she is holy, so gold is allowed); a cold woodpile at her feet.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('pyre_unfinished_saint', { room: 'pyre_stake', crop: { cx: 0.56, zoom: 1.25, cy: 0.5, dim: 0.72 }, light: '#e8e0cc' });
  C.floor(900, '#1a1614');
  const X = 640;
  // the stake
  C.cel(poly([[X - 26, 40], [X + 26, 34], [X + 32, 960], [X - 32, 960]]), '#3a2e24', { w: 6, shadow: poly([[X + 6, 30], [X + 40, 30], [X + 40, 970], [X + 6, 970]]), rim: [-4, -3] });
  C.raw(`<path d="M${X - 10},60L${X - 6},940M${X + 12},80L${X + 16},900" stroke="#1a120c" stroke-width="2.5" opacity="0.7"/>`);
  // her robe: linen above the waist, burned black below with a ragged, flaking line between
  const bp = [[X - 76, 330], [X - 40, 300], [X + 40, 300], [X + 80, 336], [X + 66, 450], [X + 60, 480], [X + 84, 600], [X + 100, 860], [X - 100, 860], [X - 84, 600], [X - 60, 480], [X - 66, 450]], body = smooth(bp, true, 0.5);
  // her arms raised over her head and bound at the wrists to the stake, in linen sleeves, the hands open
  for (const sx of [-1, 1]) { const sh = [X + sx * 66, 330], el = [X + sx * 120, 190], wr = [X + sx * 18, 84];
    for (const pts of [F.limb(sh, el, 30, 24), F.limb(el, wr, 24, 18)]) C.cel(smooth(pts, true, 0.7), '#d4c8b0', { w: 5.5, shadow: F.crescent(pts, 12), rim: [-4, -4], rimW: 6 });
    F.hand(C, wr, [sx * -0.15, -1], 64, { mode: 'open', skin: '#c4ae96', face: sx }); }
  C.raw(`<path d="M${X - 40},96L${X + 40},92M${X - 40},110L${X + 40},106" stroke="${INK}" stroke-width="13"/><path d="M${X - 40},96L${X + 40},92M${X - 40},110L${X + 40},106" stroke="#9a8462" stroke-width="7"/>`);
  C.cel(body, '#d4c8b0', { w: 6, shadow: F.crescent(bp, 50, undefined, 0.5), rim: [-5, -4], rimW: 8 });
  for (const [a, b] of [[[X - 30, 490], [X - 60, 560]], [[X + 10, 490], [X + 20, 560]], [[X + 40, 486], [X + 66, 560]]]) C.line(`M${a[0]},${a[1]}L${b[0]},${b[1]}`, { w: 2.6, op: 0.5 });
  const burnt = smooth([[X - 84, 560], [X - 50, 540], [X - 30, 570], [X, 545], [X + 30, 565], [X + 56, 540], [X + 86, 560], [X + 96, 700], [X + 104, 862], [X - 104, 862], [X - 94, 700]], true, 0.35);
  C.cel(burnt, '#1a1412', { w: 6, hatch: 0, tone: 0.1 });
  for (let i = 0; i < 14; i++) C.raw(`<path d="M${f(X - 80 + C.r() * 160)},${f(580 + C.r() * 260)}l${f((C.r() - 0.5) * 20)},${f(10 + C.r() * 30)}" stroke="#4a4240" stroke-width="2" opacity="0.7"/>`);
  C.raw(`<path d="M${X - 84},560Q${X - 50},540 ${X - 30},570T${X},545T${X + 30},565T${X + 86},560" stroke="#6a5a4a" stroke-width="4" fill="none" opacity="0.8"/>`);
  for (let i = 0; i < 10; i++) C.raw(`<circle cx="${f(X - 80 + C.r() * 160)}" cy="${f(540 + C.r() * 40)}" r="${f(2 + C.r() * 3)}" fill="#8a7a6a"/>`);
  // the ropes binding her to the stake
  for (const y of [400, 640, 780]) C.raw(`<path d="M${X - 88},${y}Q${X},${y + 18} ${X + 90},${y - 4}" stroke="${INK}" stroke-width="13" fill="none"/><path d="M${X - 88},${y}Q${X},${y + 18} ${X + 90},${y - 4}" stroke="${y > 560 ? '#3a2e24' : '#9a8462'}" stroke-width="7" fill="none"/>`);
  // the halo, a thin ring of gold behind her lifted head
  C.raw(`<ellipse cx="${X - 12}" cy="214" rx="96" ry="88" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="${X - 12}" cy="214" rx="96" ry="88" fill="none" stroke="#d4a84a" stroke-width="4.5"/>`);
  C.glow(X - 12, 214, 140, '#e8c870', 0.35);
  // the neck and the head lifted and turned to her right, face to the sky in profile, a linen veil over her hair
  C.cel(poly([[X - 22, 300], [X + 18, 300], [X + 10, 250], [X - 22, 250]]), '#b8a48e', { w: 5 });
  const face = smooth([[X - 50, 230], [X - 54, 196], [X - 44, 166], [X - 18, 150], [X + 14, 160], [X + 26, 200], [X + 18, 246], [X - 18, 262], [X - 44, 252]], true, 0.6);
  C.cel(face, '#c4ae96', { w: 5.5, rim: [-4, -4] });
  // the profile edge: brow, nose, lips and chin turned up to the left, the eye only a shadow under the brow
  C.raw(`<path d="M${X - 44},166L${X - 58},176L${X - 54},186L${X - 62},196L${X - 56},202L${X - 58},212L${X - 50},224" fill="#c4ae96" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${X - 40},178q8,-4 14,2" stroke="#6a5444" stroke-width="3" fill="none"/>`);
  C.cel(smooth([[X - 40, 158], [X - 20, 136], [X + 20, 140], [X + 44, 176], [X + 46, 240], [X + 40, 300], [X + 6, 290], [X + 14, 220], [X + 4, 170], [X - 22, 162]], true, 0.6), '#e0d8c8', { w: 5.5, shadow: F.crescent([[X - 40, 158], [X + 20, 140], [X + 46, 240], [X + 6, 290]], 16), rim: [-4, -4] });
  // the cold woodpile about her feet: logs stacked round the stake, the inner ends charred
  const log = (a, b, r, col) => { C.cel(require('../plate').capsule(a, b, r, r), col, { w: 5, rim: [-3, -3] }); C.raw(`<ellipse cx="${b[0]}" cy="${b[1]}" rx="${r}" ry="${r}" fill="#8a7a62" stroke="${INK}" stroke-width="4"/><circle cx="${b[0]}" cy="${b[1]}" r="${r * 0.5}" fill="none" stroke="#5a4a36" stroke-width="2"/>`); };
  // the pyre built round the stake's foot and never lit: split logs stacked crosswise, their cut ends toward us, and
  // bundles of sticks leaned in against it, all grey and cold
  for (let row = 0; row < 4; row++) { const n = 9 - row * 2, y = 1010 - row * 46, r = 26 - row; for (let i = 0; i < n; i++) { const x = X + (i - (n - 1) / 2) * r * 2.1 + (row % 2) * 6;
    C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#7a6c58" stroke="${INK}" stroke-width="5"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.6)}" fill="none" stroke="#4a3e30" stroke-width="2.5"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.25)}" fill="#4a3e30"/><path d="M${f(x - r * 0.7)},${f(y - r * 0.2)}l${f(r * 0.6)},${f(r * 0.3)}" stroke="#4a3e30" stroke-width="2"/>`); } }
  for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) { const x0 = X + sx * (210 + i * 14), y0 = 1040, x1 = X + sx * (90 + i * 6), y1 = 830 + i * 10;
    C.raw(`<path d="M${x0},${y0}L${x1},${y1}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x0},${y0}L${x1},${y1}" stroke="${i % 3 ? '#5a4e40' : '#6a5c4a'}" stroke-width="7" stroke-linecap="round"/>`); }
  for (const sx of [-1, 1]) C.raw(`<path d="M${X + sx * 150},${930}L${X + sx * 230},${950}" stroke="${INK}" stroke-width="12"/><path d="M${X + sx * 150},${930}L${X + sx * 230},${950}" stroke="#8a7a5a" stroke-width="6"/>`);
  C.safe('head', X - 10, 200);
  return C.svg();
};
