'use strict';
// The Paymaster's Chest (Icebound Fleet): a frozen officer seated on an iron-bound chest at a folding desk, quill raised
// over the open muster book, a hanging lantern above him rimed with ice.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('fleet_paymaster', { room: 'fleet_hold', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.5 }, light: '#c8dce8' });
  C.floor(880, '#140e0a');
  // the hanging lantern, iced over, giving a cold weak light
  const LX = 900, LY = 200;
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
  // the folding desk before him, the muster book open and big on it, columns of names (texture), the ink frozen
  C.cel(poly([[640, 600], [1100, 630], [1080, 670], [620, 636]]), '#4a3424', { w: 6, rim: [-3, -3] });
  for (const [a, b] of [[[670, 640], [960, 900]], [[1060, 668], [760, 900]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="16"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#3a2a1c" stroke-width="9"/>`);
  const pg = (pts, c) => C.cel(poly(pts), c, { w: 4.5, hatch: 0, shadow: F.crescent(pts, 6) });
  pg([[690, 590], [860, 560], [870, 610], [700, 630]], '#d8d0bc'); pg([[860, 560], [1040, 584], [1044, 632], [870, 610]], '#ccc4ae');
  C.raw(`<path d="M690,590L700,630L870,610L1044,632L1040,640L870,618L700,638Z" fill="#8a7a60" stroke="${INK}" stroke-width="3"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${706 + i * 1.5},${592 + i * 6}l${80 + (i % 2) * 30},-6M${880},${576 + i * 7}l${70 + (i % 3) * 30},${4}M${808},${586 + i * 6}l${40},-3" stroke="#3a3028" stroke-width="2.2" opacity="0.75"/>`);
  C.raw(`<path d="M866,562L872,612" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<ellipse cx="1010" cy="610" rx="20" ry="8" fill="#1a1612" stroke="${INK}" stroke-width="3"/><path d="M996,610l2,-26l24,0l2,26" fill="#2a2622" stroke="${INK}" stroke-width="3"/>`);
  // the officer, seated on the chest, turned to the desk: a long coat and a bicorne whose brim shades his face; frost
  // all over him; the quill raised over the book and stopped there
  const J = { face: 1, k: 1, head: [600, 340], neck: [580, 400], pelvis: [540, 690], sh: [[540, 420], [610, 420]], el: [[560, 560], [680, 520]], ha: [[640, 610], [760, 470]], hip: [[520, 690], [580, 690]], kn: [[700, 700], [740, 690]], ft: [[700, 880], [760, 870]] };
  F.fig(C, J, { top: '#3a4652', legs: '#2a323a', robe: { hem: 0.55, col: '#34404c' }, cloak: { col: '#2a3440', len: 0.75 }, hood: false, hat: 'brim', hatCol: '#1e2228', hair: '#4a5058', hands: ['grip', 'grip'], skin: '#b8c4cc', rimCol: '#e8f0f4', belt: '#1a1e22' });
  // the frozen fringe of an epaulette on his near shoulder, buttons down the coat front
  { const e = J.sh[1]; C.raw(`<ellipse cx="${e[0] + 6}" cy="${e[1] - 6}" rx="34" ry="12" fill="#a8a490" stroke="${INK}" stroke-width="4"/>`); for (let i = 0; i < 7; i++) C.raw(`<path d="M${e[0] - 22 + i * 8},${e[1] + 2}l-2,22" stroke="#d8d8cc" stroke-width="3.5"/>`);
    for (let i = 0; i < 4; i++) C.raw(`<circle cx="${f(J.neck[0] + 30 + i * -4)}" cy="${f(J.neck[1] + 60 + i * 50)}" r="6" fill="#a8a490" stroke="${INK}" stroke-width="2.5"/>`); }
  const Q = [J.ha[1][0] + 10, J.ha[1][1] - 6];
  C.raw(`<path d="M${Q[0]},${Q[1] + 20}L${Q[0] + 70},${Q[1] - 110}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${Q[0] + 20},${Q[1] - 26}C${Q[0] + 30},${Q[1] - 80} ${Q[0] + 80},${Q[1] - 120} ${Q[0] + 90},${Q[1] - 130}C${Q[0] + 80},${Q[1] - 80} ${Q[0] + 60},${Q[1] - 40} ${Q[0] + 20},${Q[1] - 26}Z" fill="#e8e4dc" stroke="${INK}" stroke-width="3"/>`);
  for (let i = 0; i < 70; i++) C.raw(`<circle cx="${f(470 + C.r() * 260)}" cy="${f(300 + C.r() * 420)}" r="${f(1.5 + C.r() * 3)}" fill="#f0f6fa" opacity="0.6"/>`);
  C.safe('quill', Q[0], Q[1]);
  return C.svg();
};
