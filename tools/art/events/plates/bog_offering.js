'use strict';
// The Bog Offering (Rotmire): a bog body lying half out of the black peat where the cutters found it, a thousand years
// old, skin gone to brown leather, curled on its side with its face turned down into the peat; a twisted torc round its
// neck, dull gold under the muck.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('bog_offering', { room: 'mire_bog', crop: { cx: 0.5, zoom: 1.5, cy: 0.55, dim: 0.5 }, light: '#c8c0a0' });
  // the cut face of the peat and the black water in the cutting
  C.raw(`<path d="M-10,600L1210,580L1210,1090L-10,1090Z" fill="#2a1e14" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 10; i++) C.raw(`<path d="M-10,${620 + i * 46}Q600,${600 + i * 46} 1210,${614 + i * 46}" stroke="#1a120a" stroke-width="3" fill="none" opacity="0.7"/>`);
  C.raw(`<path d="M-10,980Q600,960 1210,990L1210,1090L-10,1090Z" fill="#0a0806" opacity="0.9"/>`);
  // a peat spade left standing in the cut
  C.raw(`<path d="M1000,420L960,820" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M1000,420L960,820" stroke="#6a5038" stroke-width="10" stroke-linecap="round"/>`);
  C.cel(poly([[930, 800], [990, 806], [984, 900], [924, 894]]), '#4a4642', { w: 5 });
  // the bog body, curled on its side, leathered dark brown, the face turned down into the peat
  const B = [520, 760];
  C.cel(smooth([[B[0] - 300, B[1] + 40], [B[0] - 280, B[1] - 40], [B[0] - 160, B[1] - 100], [B[0] + 40, B[1] - 110], [B[0] + 200, B[1] - 60], [B[0] + 240, B[1] + 20], [B[0] + 160, B[1] + 70], [B[0] - 100, B[1] + 80]], true, 0.6), '#4a3220', { w: 6, shadow: poly([[B[0] - 320, B[1]], [B[0] + 260, B[1]], [B[0] + 260, B[1] + 100], [B[0] - 320, B[1] + 100]]), rim: [-4, -4], hatch: 0.2 });
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${B[0] - 160 + i * 50},${B[1] - 90 + Math.abs(i - 2.5) * 6}q10,40 -4,80" stroke="#2a1a0e" stroke-width="3" fill="none"/>`);
  // the knees drawn up, the shin folded back under, the foot; the near arm bent with the hand by the face
  const cap = require('../plate').capsule;
  C.cel(cap([B[0] + 120, B[1] - 20], [B[0] + 40, B[1] - 170], 52, 42), '#4a3220', { w: 6, rim: [-3, -3] });
  C.cel(cap([B[0] + 40, B[1] - 170], [B[0] + 230, B[1] - 150], 40, 32), '#4a3220', { w: 6, rim: [-3, -3] });
  C.cel(smooth([[B[0] + 220, B[1] - 190], [B[0] + 280, B[1] - 180], [B[0] + 290, B[1] - 130], [B[0] + 230, B[1] - 120]], true, 0.5), '#3a2618', { w: 5 });
  C.cel(cap([B[0] - 160, B[1] - 70], [B[0] - 60, B[1] - 160], 30, 24), '#4a3220', { w: 5.5, rim: [-3, -3] });
  C.cel(cap([B[0] - 60, B[1] - 160], [B[0] - 200, B[1] - 130], 24, 20), '#4a3220', { w: 5.5, rim: [-3, -3] });
  T.handAt(C, [B[0] - 210, B[1] - 128], [-1, 0.2], 40, { skin: '#4a3220' });
  // the head, the back of it toward us, the scalp's dark hair matted, the face down in the peat
  const H = [B[0] - 320, B[1] - 20];
  C.cel(smooth([[H[0] - 70, H[1] + 40], [H[0] - 76, H[1] - 30], [H[0] - 20, H[1] - 74], [H[0] + 50, H[1] - 60], [H[0] + 70, H[1]], [H[0] + 40, H[1] + 50]], true, 0.7), '#3a2618', { w: 6, rim: [-3, -3] });
  for (let i = 0; i < 8; i++) C.raw(`<path d="M${H[0] - 60 + i * 14},${H[1] - 40 + (i % 2) * 8}q6,30 -2,60" stroke="#1e1208" stroke-width="3" fill="none"/>`);
  // the torc: a twisted ring round the neck, dull gold under the muck
  C.raw(`<path d="M${H[0] + 40},${H[1] - 60}C${H[0] + 110},${H[1] - 40} ${H[0] + 120},${H[1] + 40} ${H[0] + 60},${H[1] + 70}" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${H[0] + 40},${H[1] - 60}C${H[0] + 110},${H[1] - 40} ${H[0] + 120},${H[1] + 40} ${H[0] + 60},${H[1] + 70}" stroke="#a8843a" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${H[0] + 40},${H[1] - 60}C${H[0] + 110},${H[1] - 40} ${H[0] + 120},${H[1] + 40} ${H[0] + 60},${H[1] + 70}" stroke="#5a4418" stroke-width="13" fill="none" stroke-dasharray="6 8"/>`);
  for (const [x, y] of [[H[0] + 40, H[1] - 60], [H[0] + 60, H[1] + 70]]) C.raw(`<circle cx="${x}" cy="${y}" r="14" fill="#a8843a" stroke="${INK}" stroke-width="4"/>`);
  C.raw(`<path d="M${H[0] + 90},${H[1] - 10}q16,20 0,40" stroke="#2a1e14" stroke-width="12" fill="none" opacity="0.8"/>`);
  C.safe('torc', H[0] + 90, H[1]);
  return C.svg();
};
