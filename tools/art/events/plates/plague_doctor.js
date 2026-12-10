'use strict';
// The Barrow Physician (Hollow Barrow): a dead physician slumped against the barrow wall in his long waxed coat and
// beaked mask, the lenses of the mask dark and dull (glass, not eyes); his bag of cures still clutched in his lap, a
// stoppered bottle and his notes spilled beside him.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('plague_doctor', { room: 'barrow_hall', crop: { cx: 0.3, zoom: 1.5, cy: 0.5, dim: 0.45 }, light: '#c8d0c0' });
  T.blockWall(C, -10, -10, 1210, 880, { col: '#2e2c26', course: 90 });
  C.floor(860, '#16140e');
  // the physician, sitting slumped, legs out, the coat spread on the floor
  const S = [560, 860];
  C.cel(smooth([[S[0] - 260, S[1] + 60], [S[0] - 200, S[1] - 40], [S[0] - 140, S[1] - 300], [S[0] - 40, S[1] - 400], [S[0] + 90, S[1] - 380], [S[0] + 160, S[1] - 260], [S[0] + 220, S[1] - 40], [S[0] + 300, S[1] + 60]], true, 0.6), '#2a2622', { w: 7, shadow: T.shR([S[0] + 20, S[1] - 400]), rim: [-4, -4], rimW: 8 });
  for (let i = 0; i < 5; i++) C.line(`M${S[0] - 120 + i * 60},${S[1] - 300}q${(i - 2) * 20},200 ${(i - 2) * 50},${340}`, { w: 3, col: '#0a0808', op: 0.7 });
  // the bag in his lap, hands on it
  C.cel(smooth([[S[0] - 110, S[1] - 120], [S[0] - 90, S[1] - 220], [S[0] + 90, S[1] - 220], [S[0] + 120, S[1] - 120], [S[0] + 80, S[1] - 80], [S[0] - 80, S[1] - 80]], true, 0.4), '#4a3020', { w: 6, rim: [-3, -3] });
  C.raw(`<path d="M${S[0] - 70},${S[1] - 220}q70,-60 140,0" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${S[0] - 70},${S[1] - 220}q70,-60 140,0" stroke="#5a3e28" stroke-width="6" fill="none"/>`);
  for (const [x, d] of [[S[0] - 120, [-1, 0.3]], [S[0] + 110, [1, 0.4]]]) T.handAt(C, [x, S[1] - 180], d, 46, { skin: '#2a2622', fist: false });
  // the head slumped forward on his chest, the broad hat, the long beak of the mask, its round dull lenses
  const H = [S[0] - 10, S[1] - 440];
  C.cel(smooth([[H[0] - 60, H[1] + 40], [H[0] - 56, H[1] - 30], [H[0], H[1] - 56], [H[0] + 56, H[1] - 30], [H[0] + 60, H[1] + 40], [H[0], H[1] + 70]], true, 0.7), '#3a3028', { w: 6 });
  C.cel(smooth([[H[0] - 20, H[1] + 10], [H[0] + 40, H[1] + 6], [H[0] + 150, H[1] + 150], [H[0] + 130, H[1] + 166], [H[0] - 10, H[1] + 70]], true, 0.4), '#6a5a42', { w: 6, shadow: T.shR([H[0] + 40, H[1]]), rim: [-3, -3] });
  for (const dx of [-30, 26]) C.raw(`<circle cx="${H[0] + dx}" cy="${H[1] + 2}" r="20" fill="#1e2420" stroke="${INK}" stroke-width="7"/><circle cx="${H[0] + dx}" cy="${H[1] + 2}" r="20" fill="none" stroke="#6a6450" stroke-width="3"/><path d="M${H[0] + dx - 10},${H[1] - 6}l10,-4" stroke="#a8b0a0" stroke-width="3" opacity="0.6"/>`);
  C.cel(smooth([[H[0] - 140, H[1] - 30], [H[0] - 60, H[1] - 70], [H[0] + 70, H[1] - 74], [H[0] + 150, H[1] - 34], [H[0] + 60, H[1] - 44], [H[0] - 60, H[1] - 40]], true, 0.5), '#1e1c1a', { w: 6, rim: [-3, -4] });
  C.cel(smooth([[H[0] - 60, H[1] - 56], [H[0] - 40, H[1] - 150], [H[0] + 50, H[1] - 150], [H[0] + 70, H[1] - 60]], true, 0.4), '#1e1c1a', { w: 6, rim: [-3, -4] });
  // a stoppered bottle and his notes spilled on the floor
  C.cel(smooth([[S[0] + 340, S[1] + 40], [S[0] + 340, S[1] - 40], [S[0] + 356, S[1] - 70], [S[0] + 372, S[1] - 40], [S[0] + 372, S[1] + 40]], true, 0.3), '#3a5a4a', { w: 4.5, rim: [-2, -2] });
  for (const [x, y, a] of [[S[0] - 380, S[1] + 70, -12], [S[0] - 300, S[1] + 110, 8]]) C.raw(`<g transform="translate(${x},${y}) rotate(${a})"><rect x="-60" y="-40" width="120" height="80" fill="#c8bea0" stroke="${INK}" stroke-width="4"/><path d="M-48,-24l90,0M-48,-10l80,0M-48,4l92,0M-48,18l60,0" stroke="#4a4030" stroke-width="2.5"/></g>`);
  C.safe('mask', H[0], H[1]);
  return C.svg();
};
