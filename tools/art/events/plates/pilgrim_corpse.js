'use strict';
// The Pilgrim's Corpse (anywhere): a pilgrim lying face-down in the silt, his pack still on his back and his broad hat
// fallen beside him with its shell badge; his outflung hand closed round something that glints between the fingers.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('pilgrim_corpse', { room: 'ossuary', crop: { cx: 0.5, zoom: 1.4, cy: 0.45, dim: 0.5 }, light: '#c8d4d0' });
  C.raw(`<path d="M-10,560L1210,540L1210,1090L-10,1090Z" fill="#2e2c26" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(580 + C.r() * 480)}q${f(60 + C.r() * 80)},${f(-6)} ${f(140 + C.r() * 120)},0" stroke="#4a463c" stroke-width="3" fill="none" opacity="0.7"/>`);
  C.raw(`<path d="M120,900Q400,860 700,880T1150,860" stroke="#1a1814" stroke-width="40" fill="none" opacity="0.5"/>`);
  // the body, face down in the silt, feet at the lower left, head toward the right, one arm flung out past the head
  C.shadowAt(640, 880, 480, 60, 0.6);
  const J = F.pose('lie', [430, 900], 940, { face: -1, mod: { ha1: [190, -40], el1: [90, -30], ha0: [-60, 10], el0: [-40, 0], kn0: [0, 10], ft0: [30, 20] } });
  J.el[1] = [J.head[0] + 10, J.head[1] + 60]; J.ha[1] = [J.head[0] + 120, J.head[1] + 70];
  F.fig(C, J, { top: '#4a4236', legs: '#3a342c', robe: { hem: 0.7, ragged: 20 }, hood: { col: '#3e382e', turn: 0 }, hands: ['limp', 'grip'], skin: '#8a7a66', rimCol: '#c8d4d0' });
  // the pack still strapped on his back, the bedroll across its top
  const bk = [J.neck[0] + (J.pelvis[0] - J.neck[0]) * 0.3 + 90, J.neck[1] - 46], pk = [[bk[0] - 220, bk[1] + 30], [bk[0] - 210, bk[1] - 70], [bk[0] - 20, bk[1] - 90], [bk[0] + 20, bk[1] - 20], [bk[0] - 10, bk[1] + 30]];
  C.cel(smooth(pk, true, 0.4), '#5a4028', { w: 6, shadow: F.crescent(pk, 30), rim: [-4, -4] });
  C.cel(require('../plate').capsule([bk[0] - 230, bk[1] - 80], [bk[0] - 10, bk[1] - 100], 30, 30), '#6a6450', { w: 5, rim: [-3, -3] });
  for (const dx of [-160, -60]) C.raw(`<path d="M${bk[0] + dx},${bk[1] - 80}l10,110" stroke="${INK}" stroke-width="10"/><path d="M${bk[0] + dx},${bk[1] - 80}l10,110" stroke="#3a2a18" stroke-width="5"/>`);
  // something glinting between the fingers of the flung-out hand
  const G = J.ha[1];
  C.glow(G[0] + 20, G[1], 80, '#f0e8c8', 0.9);
  C.raw(`<path d="M${f(G[0] + 14)},${f(G[1] - 16)}l14,-6l8,16l-14,6Z" fill="#f0ecd8" stroke="${INK}" stroke-width="3"/><path d="M${f(G[0] + 30)},${f(G[1] - 30)}l6,-14M${f(G[0] + 40)},${f(G[1] - 14)}l14,-4" stroke="#fff8e0" stroke-width="3"/>`);
  // the hat fallen beside him, the scallop badge on its brim
  C.cel(smooth([[960, 620], [1040, 580], [1150, 590], [1180, 640], [1100, 680], [990, 676]], true, 0.6), '#3a3024', { w: 6, rim: [-3, -3] });
  C.cel(smooth([[1020, 610], [1060, 560], [1120, 566], [1130, 620]], true, 0.6), '#4a3e30', { w: 5 });
  C.raw(`<path d="M1060,620a18,16 0 0,1 36,0l-18,18Z" fill="#9a9c9e" stroke="${INK}" stroke-width="3"/><path d="M1066,618l12,16M1078,604l0,30M1090,618l-12,16" stroke="${INK}" stroke-width="1.6"/>`);
  C.safe('hand', G[0], G[1]);
  return C.svg();
};
