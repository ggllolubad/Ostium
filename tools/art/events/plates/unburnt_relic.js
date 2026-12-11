'use strict';
// The Unburnt Hand (Black Pyre): in a heap of grey ash at the foot of a stake, one hand not burned at all, pale and
// whole, still holding its rosary (holy: a plain wooden rosary with a little gilt on its cross).
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('unburnt_relic', { room: 'pyre_stake', crop: { cx: 0.6, zoom: 1.5, cy: 0.55, dim: 0.6 }, light: '#e8e0cc' });
  C.floor(700, '#1a1614');
  // the charred stump of the stake behind
  C.cel(poly([[520, 160], [600, 150], [610, 760], [510, 760]]), '#1a1412', { w: 6, rim: [-3, -3] });
  C.raw(`<path d="M520,160l20,-30l20,24l20,-40l20,46" fill="#1a1412" stroke="${INK}" stroke-width="5"/>`);
  // the ash heap, wide and soft, with black cinders and a few bone ends in it
  C.cel(smooth([[120, 1000], [220, 820], [440, 720], [760, 710], [1000, 800], [1110, 1000], [600, 1060]], true, 0.6), '#7a7672', { w: 6, shadow: T.shO([700, 710]), hatch: 0.1, rim: [-3, -4] });
  for (let i = 0; i < 70; i++) { const x = 200 + C.r() * 820, y = 760 + C.r() * 260; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + C.r() * 6)}" fill="${C.r() < 0.6 ? '#2a2624' : '#a8a4a0'}" opacity="0.8"/>`); }
  for (const [x, y, a] of [[320, 880, -10], [880, 900, 20], [700, 960, -30]]) C.raw(`<path d="M${x},${y}l${f(Math.cos(a / 57) * 50)},${f(Math.sin(a / 57) * 50)}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x},${y}l${f(Math.cos(a / 57) * 50)},${f(Math.sin(a / 57) * 50)}" stroke="#c8beaa" stroke-width="8" stroke-linecap="round"/>`);
  // the hand, coming up out of the ash at the wrist, pale and whole, palm up, the fingers curled loosely round the
  // beads
  const H = [640, 640];
  C.lightPool(H[0], H[1], 300, '#f0e8d0', 0.4);
  const fa = F.limb([H[0] - 120, H[1] + 200], H, 44, 38, { bulge: 0.08 });
  C.cel(smooth(fa, true, 0.7), '#d4c0a8', { w: 6, shadow: F.crescent(fa, 18), rim: [-4, -4], rimW: 6 });
  F.hand(C, H, [0.5, -1], 230, { mode: 'beg', skin: '#dcc8b0', face: 1, line: 5 });
  C.raw(`<path d="M${H[0] - 210},${H[1] + 210}q90,30 170,-10" stroke="#7a7672" stroke-width="40" fill="none" stroke-linecap="round"/>`);
  // the rosary: wooden beads wound through the fingers and hanging down to a small cross lying in the ash
  const beads = []; for (let i = 0; i < 22; i++) { const t = i / 21; beads.push([H[0] + 20 + Math.sin(t * Math.PI * 1.4) * 80 + t * 150, H[1] - 130 + t * 300 - Math.sin(t * Math.PI) * 40]); }
  C.raw(`<path d="${smooth(beads, false)}" stroke="#2a1e14" stroke-width="3" fill="none"/>`);
  for (const [x, y] of beads) C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="#5a3e26" stroke="${INK}" stroke-width="3.5"/><circle cx="${f(x - 4)}" cy="${f(y - 4)}" r="3.5" fill="#a88a62"/>`);
  const X = beads[beads.length - 1];
  C.cel(poly([[X[0] - 6, X[1]], [X[0] + 6, X[1]], [X[0] + 6, X[1] + 20], [X[0] + 20, X[1] + 20], [X[0] + 20, X[1] + 32], [X[0] + 6, X[1] + 32], [X[0] + 6, X[1] + 64], [X[0] - 6, X[1] + 64], [X[0] - 6, X[1] + 32], [X[0] - 20, X[1] + 32], [X[0] - 20, X[1] + 20], [X[0] - 6, X[1] + 20]]), '#b8903a', { w: 4, rim: [-2, -2] });
  C.safe('hand', H[0], H[1] - 60);
  return C.svg();
};
