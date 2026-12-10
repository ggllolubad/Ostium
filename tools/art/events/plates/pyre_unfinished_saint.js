'use strict';
// The Unfinished Saint (Black Pyre): a woman bound to a tall stake, burned black from the waist down and untouched
// above it, her head lifted; a thin gold halo (she is holy, so gold is allowed); a cold woodpile at her feet.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('pyre_unfinished_saint', { room: 'pyre_stake', crop: { cx: 0.56, zoom: 1.25, cy: 0.5, dim: 0.72 }, light: '#e8e0cc' });
  C.floor(900, '#1a1614');
  const X = 640;
  // the stake
  C.cel(poly([[X - 26, 40], [X + 26, 34], [X + 32, 960], [X - 32, 960]]), '#3a2e24', { w: 6, shadow: T.shR([X + 4, 40]), rim: [-4, -3] });
  C.raw(`<path d="M${X - 10},60L${X - 6},940M${X + 12},80L${X + 16},900" stroke="#1a120c" stroke-width="2.5" opacity="0.7"/>`);
  // her robe: linen above the waist, burned black below with a ragged, flaking line between
  const body = smooth([[X - 70, 330], [X - 40, 300], [X + 40, 300], [X + 74, 336], [X + 80, 520], [X + 90, 700], [X + 100, 860], [X - 100, 860], [X - 90, 700], [X - 80, 520]], true, 0.5);
  C.cel(body, '#d4c8b0', { w: 6, shadow: T.shR([X + 20, 300]), rim: [-5, -4], rimW: 8 });
  const burnt = smooth([[X - 84, 560], [X - 50, 540], [X - 30, 570], [X, 545], [X + 30, 565], [X + 56, 540], [X + 86, 560], [X + 96, 700], [X + 104, 862], [X - 104, 862], [X - 94, 700]], true, 0.35);
  C.cel(burnt, '#1a1412', { w: 6, hatch: 0, tone: 0.1 });
  for (let i = 0; i < 14; i++) C.raw(`<path d="M${f(X - 80 + C.r() * 160)},${f(580 + C.r() * 260)}l${f((C.r() - 0.5) * 20)},${f(10 + C.r() * 30)}" stroke="#4a4240" stroke-width="2" opacity="0.7"/>`);
  C.raw(`<path d="M${X - 84},560Q${X - 50},540 ${X - 30},570T${X},545T${X + 30},565T${X + 86},560" stroke="#6a5a4a" stroke-width="4" fill="none" opacity="0.8"/>`);
  for (let i = 0; i < 10; i++) C.raw(`<circle cx="${f(X - 80 + C.r() * 160)}" cy="${f(540 + C.r() * 40)}" r="${f(2 + C.r() * 3)}" fill="#8a7a6a"/>`);
  // the ropes binding her to the stake
  for (const y of [380, 470, 640, 780]) C.raw(`<path d="M${X - 88},${y}Q${X},${y + 18} ${X + 90},${y - 4}" stroke="${INK}" stroke-width="13" fill="none"/><path d="M${X - 88},${y}Q${X},${y + 18} ${X + 90},${y - 4}" stroke="${y > 560 ? '#3a2e24' : '#9a8462'}" stroke-width="7" fill="none"/>`);
  // the halo, a thin ring of gold behind her lifted head
  C.raw(`<ellipse cx="${X - 12}" cy="214" rx="96" ry="88" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="${X - 12}" cy="214" rx="96" ry="88" fill="none" stroke="#d4a84a" stroke-width="4.5"/>`);
  C.glow(X - 12, 214, 140, '#e8c870', 0.35);
  // the neck and the head lifted and turned to her right, face to the sky in profile, a linen veil over her hair
  C.cel(poly([[X - 22, 300], [X + 18, 300], [X + 10, 250], [X - 22, 250]]), '#b8a48e', { w: 5 });
  const face = smooth([[X - 50, 230], [X - 54, 196], [X - 44, 166], [X - 18, 150], [X + 14, 160], [X + 26, 200], [X + 18, 246], [X - 18, 262], [X - 44, 252]], true, 0.6);
  C.cel(face, '#c4ae96', { w: 5.5, shadow: T.shR([X - 10, 150]), rim: [-4, -4] });
  // the profile edge: brow, nose, lips and chin turned up to the left, the eye only a shadow under the brow
  C.raw(`<path d="M${X - 44},166L${X - 58},176L${X - 54},186L${X - 62},196L${X - 56},202L${X - 58},212L${X - 50},224" fill="#c4ae96" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${X - 40},178q8,-4 14,2" stroke="#6a5444" stroke-width="3" fill="none"/>`);
  C.cel(smooth([[X - 40, 158], [X - 20, 136], [X + 20, 140], [X + 44, 176], [X + 46, 240], [X + 40, 300], [X + 6, 290], [X + 14, 220], [X + 4, 170], [X - 22, 162]], true, 0.6), '#e0d8c8', { w: 5.5, shadow: T.shR([X + 20, 140]), rim: [-4, -4] });
  // the cold woodpile about her feet: logs stacked round the stake, the inner ends charred
  const log = (a, b, r, col) => { C.cel(require('../plate').capsule(a, b, r, r), col, { w: 5, rim: [-3, -3] }); C.raw(`<ellipse cx="${b[0]}" cy="${b[1]}" rx="${r}" ry="${r}" fill="#8a7a62" stroke="${INK}" stroke-width="4"/><circle cx="${b[0]}" cy="${b[1]}" r="${r * 0.5}" fill="none" stroke="#5a4a36" stroke-width="2"/>`); };
  // bundles of sticks and split logs heaped round the foot of the stake, grey and cold
  C.cel(smooth([[X - 300, 1000], [X - 240, 900], [X - 120, 850], [X + 120, 846], [X + 250, 900], [X + 310, 1000], [X, 1030]], true, 0.6), '#2a2420', { w: 6, hatch: 0.35 });
  for (let i = 0; i < 40; i++) { const t = C.r(), x = X - 260 + 520 * t, y = 880 + Math.abs(t - 0.5) * 120 + C.r() * 80, a = (C.r() - 0.5) * 70, l = 70 + C.r() * 120;
    const p0 = [x - Math.cos(a * Math.PI / 180) * l / 2, y - Math.sin(a * Math.PI / 180) * l / 2], p1 = [x + Math.cos(a * Math.PI / 180) * l / 2, y + Math.sin(a * Math.PI / 180) * l / 2];
    C.raw(`<path d="M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}" stroke="${INK}" stroke-width="${f(14 + C.r() * 8)}" stroke-linecap="round"/><path d="M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}" stroke="${C.r() < 0.3 ? '#2a2220' : '#5a4e40'}" stroke-width="${f(8 + C.r() * 6)}" stroke-linecap="round"/>`); }
  for (const [a, b, r] of [[[X - 240, 990], [X - 90, 950], 28], [[X + 250, 1000], [X + 100, 956], 28]]) log(a, b, r, '#4a3e32');
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(X - 180 + C.r() * 360)},${f(880 + C.r() * 100)}l${f(30 + C.r() * 40)},${f((C.r() - 0.5) * 20)}" stroke="#141010" stroke-width="5" opacity="0.6"/>`);
  C.safe('head', X - 10, 200);
  return C.svg();
};
