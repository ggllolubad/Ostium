'use strict';
// The Pilgrim's Corpse (anywhere): a pilgrim lying face-down in the silt, his pack still on his back and his broad hat
// fallen beside him with its shell badge; his outflung hand closed round something that glints between the fingers.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('pilgrim_corpse', { room: 'ossuary', crop: { cx: 0.5, zoom: 1.4, cy: 0.45, dim: 0.6 }, light: '#c8d4d0' });
  C.raw(`<path d="M-10,560L1210,540L1210,1090L-10,1090Z" fill="#2e2c26" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(580 + C.r() * 480)}q${f(60 + C.r() * 80)},${f(-6)} ${f(140 + C.r() * 120)},0" stroke="#4a463c" stroke-width="3" fill="none" opacity="0.7"/>`);
  C.raw(`<path d="M120,900Q400,860 700,880T1150,860" stroke="#1a1814" stroke-width="40" fill="none" opacity="0.5"/>`);
  // the body, lying from the lower left (feet) up toward the right (head), face down
  C.shadowAt(640, 840, 420, 60, 0.6);
  for (const dy of [0, 40]) { C.cel(require('../plate').capsule([180, 900 + dy], [440, 830 + dy * 0.6], 38, 34), '#3e3830', { w: 6, rim: [-3, -3] });
    C.cel(smooth([[140, 880 + dy], [190, 860 + dy], [210, 920 + dy], [150, 940 + dy]], true, 0.5), '#2a2018', { w: 5 }); }
  C.cel(smooth([[400, 780], [560, 720], [760, 690], [880, 720], [900, 800], [760, 860], [560, 890], [420, 890]], true, 0.6), '#4a4236', { w: 6, shadow: poly([[380, 820], [960, 760], [960, 920], [380, 920]]), rim: [-4, -4] });
  // the pack still strapped on, the bedroll across its top
  C.cel(smooth([[560, 700], [740, 650], [800, 700], [790, 780], [620, 820], [560, 790]], true, 0.4), '#5a4028', { w: 6, shadow: T.shR([700, 650]), rim: [-4, -4] });
  C.cel(require('../plate').capsule([540, 700], [790, 640], 30, 30), '#6a6450', { w: 5, rim: [-3, -3] });
  for (const x of [600, 720]) C.raw(`<path d="M${x},${700 - (x - 560) * 0.3}l20,120" stroke="${INK}" stroke-width="10"/><path d="M${x},${700 - (x - 560) * 0.3}l20,120" stroke="#3a2a18" stroke-width="5"/>`);
  // the head, face down in the silt: the back of a hood
  T.hood(C, [930, 770], 110, { col: '#3e382e', turn: 0, tilt: -80 });
  // the hat fallen beside him, the scallop badge on its brim
  C.cel(smooth([[960, 620], [1040, 580], [1150, 590], [1180, 640], [1100, 680], [990, 676]], true, 0.6), '#3a3024', { w: 6, rim: [-3, -3] });
  C.cel(smooth([[1020, 610], [1060, 560], [1120, 566], [1130, 620]], true, 0.6), '#4a3e30', { w: 5 });
  C.raw(`<path d="M1060,620a18,16 0 0,1 36,0l-18,18Z" fill="#9a9c9e" stroke="${INK}" stroke-width="3"/><path d="M1066,618l12,16M1078,604l0,30M1090,618l-12,16" stroke="${INK}" stroke-width="1.6"/>`);
  // the far arm flung out, the hand closed, something glinting between the fingers
  T.arm(C, [840, 780], [1030, 900], { el: [960, 860], w: 38, col: '#4a4236', skin: '#8a7a66', fist: true });
  C.glow(1046, 916, 40, '#e8e0c0', 0.9);
  C.raw(`<path d="M1040,908l8,-4l4,10l-8,4Z" fill="#e8e4d4" stroke="${INK}" stroke-width="2"/>`);
  C.safe('hand', 1040, 910);
  return C.svg();
};
