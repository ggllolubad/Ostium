'use strict';
// The Paymaster's Chest (Icebound Fleet): a frozen officer seated on an iron-bound chest at a folding desk, quill raised
// over the open muster book, a hanging lantern above him rimed with ice.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('fleet_paymaster', { room: 'fleet_hold', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.5 }, light: '#c8dce8' });
  C.floor(880, '#140e0a');
  // the hanging lantern, iced over, giving a cold weak light
  const LX = 640, LY = 160;
  C.raw(`<path d="M${LX},-10L${LX},${LY - 40}" stroke="${INK}" stroke-width="7"/><path d="M${LX},-10L${LX},${LY - 40}" stroke="#4a4642" stroke-width="3"/>`);
  C.lightPool(LX, LY + 200, 420, '#a8c8dc', 0.35);
  C.cel(poly([[LX - 34, LY - 40], [LX + 34, LY - 40], [LX + 40, LY + 50], [LX - 40, LY + 50]]), '#8ab0c4', { w: 5, hatch: 0 });
  C.cel(poly([[LX - 46, LY - 56], [LX + 46, LY - 56], [LX + 30, LY - 40], [LX - 30, LY - 40]]), '#3a3632', { w: 5 });
  C.cel(poly([[LX - 46, LY + 50], [LX + 46, LY + 50], [LX + 40, LY + 70], [LX - 40, LY + 70]]), '#3a3632', { w: 5 });
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${LX - 40 + i * 16},${LY + 70}l4,${22 + (i % 3) * 14}l4,${-22 - (i % 3) * 14}" fill="#e0f0f8" stroke="${INK}" stroke-width="2.5"/>`);
  T.iceOver(C, poly([[LX - 42, LY - 44], [LX + 42, LY - 44], [LX + 46, LY + 56], [LX - 46, LY + 56]]), { op: 0.35 });
  // the chest he sits on, iron-bound
  T.boxAt(C, [[420, 700], [700, 720], [700, 890], [420, 880]], [70, -40], { col: '#3e2a1c', top: '#4e3624', side: '#2a1c12' });
  for (const x of [470, 640]) C.raw(`<path d="M${x},${703 + (x - 420) * 0.07}L${x},${882 + (x - 420) * 0.03}" stroke="${INK}" stroke-width="16"/><path d="M${x},${703 + (x - 420) * 0.07}L${x},${882 + (x - 420) * 0.03}" stroke="#4a4846" stroke-width="9"/>`);
  // the folding desk before him, the muster book open on it, its lines only texture
  C.cel(poly([[640, 560], [980, 600], [960, 630], [620, 590]]), '#4a3424', { w: 5.5, rim: [-3, -3] });
  for (const [a, b] of [[[660, 594], [880, 880]], [[940, 628], [720, 880]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="14"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#3a2a1c" stroke-width="8"/>`);
  C.cel(poly([[680, 556], [800, 548], [812, 576], [690, 586]]), '#d8d0bc', { w: 4, hatch: 0 });
  C.cel(poly([[800, 548], [930, 560], [936, 592], [812, 576]]), '#ccc4ae', { w: 4, hatch: 0 });
  for (let i = 0; i < 5; i++) C.raw(`<path d="M${692 + i * 2},${562 + i * 4.5}l${100 - i * 4},-3M${818},${560 + i * 5}l${100},${6}" stroke="#4a3e30" stroke-width="1.6" opacity="0.7"/>`);
  C.raw(`<path d="M${806},${550}l6,28" stroke="${INK}" stroke-width="3"/>`);
  // the officer: a long coat, a bicorne hat whose brim shades his face, frost all over him; the quill raised
  const S = [560, 700];
  C.cel(smooth([[S[0] - 110, S[1] + 20], [S[0] - 120, S[1] - 120], [S[0] - 90, S[1] - 260], [S[0] - 10, S[1] - 300], [S[0] + 70, S[1] - 270], [S[0] + 90, S[1] - 150], [S[0] + 80, S[1] + 20]], true, 0.6), '#3a4652', { w: 6, shadow: T.shR([S[0], S[1] - 300]), rim: [-4, -4], rimW: 8 });
  C.cel(smooth([[S[0] + 40, S[1] - 20], [S[0] + 200, S[1] - 30], [S[0] + 220, S[1] + 40], [S[0] + 210, S[1] + 160], [S[0] + 170, S[1] + 160], [S[0] + 170, S[1] + 50], [S[0] + 40, S[1] + 40]], true, 0.4), '#2e3842', { w: 5.5, rim: [-3, -3] });
  C.cel(smooth([[S[0] + 160, S[1] + 150], [S[0] + 230, S[1] + 150], [S[0] + 236, S[1] + 186], [S[0] + 156, S[1] + 186]], true, 0.4), '#141012', { w: 5 });
  T.arm(C, [S[0] + 50, S[1] - 240], [S[0] + 260, S[1] - 180], { el: [S[0] + 170, S[1] - 130], w: 38, col: '#3a4652', skin: '#b8c4cc' });
  const Q = [S[0] + 276, S[1] - 196];
  C.raw(`<path d="M${Q[0]},${Q[1]}L${Q[0] + 80},${Q[1] - 120}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${Q[0] + 30},${Q[1] - 44}C${Q[0] + 40},${Q[1] - 100} ${Q[0] + 90},${Q[1] - 140} ${Q[0] + 100},${Q[1] - 150}C${Q[0] + 90},${Q[1] - 100} ${Q[0] + 70},${Q[1] - 60} ${Q[0] + 30},${Q[1] - 44}Z" fill="#e8e4dc" stroke="${INK}" stroke-width="3"/>`);
  const H = [S[0] - 10, S[1] - 330];
  C.cel(smooth([[H[0] - 46, H[1] + 20], [H[0] - 40, H[1] - 30], [H[0] + 10, H[1] - 46], [H[0] + 50, H[1] - 26], [H[0] + 52, H[1] + 24], [H[0] + 10, H[1] + 50]], true, 0.6), '#a8b4bc', { w: 5 });
  C.cel(smooth([[H[0] - 110, H[1] - 10], [H[0] - 40, H[1] - 80], [H[0] + 50, H[1] - 90], [H[0] + 120, H[1] - 20], [H[0] + 20, H[1] - 30], [H[0] - 30, H[1] - 26]], true, 0.5), '#1e2228', { w: 6, rim: [-3, -4] });
  C.raw(`<path d="M${H[0] - 100},${H[1] - 14}Q${H[0]},${H[1] - 40} ${H[0] + 112},${H[1] - 22}" stroke="#e8f0f4" stroke-width="5" fill="none" opacity="0.7"/><path d="M${H[0] - 34},${H[1] + 6}q40,10 80,0" stroke="#0e0c0e" stroke-width="22" fill="none" opacity="0.6"/>`);
  for (let i = 0; i < 50; i++) C.raw(`<circle cx="${f(S[0] - 120 + C.r() * 240)}" cy="${f(S[1] - 330 + C.r() * 360)}" r="${f(1.5 + C.r() * 3)}" fill="#f0f6fa" opacity="0.6"/>`);
  C.safe('quill', Q[0], Q[1]);
  return C.svg();
};
