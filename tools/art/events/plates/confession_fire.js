'use strict';
// The Confession Fire (Black Pyre): a black-iron brazier of black flame; nailed to a post beside it a board with words
// burned into it (shown as burned marks, not readable lettering); scraps of paper curling in the fire.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('confession_fire', { room: 'pyre_nave', crop: { cx: 0.5, zoom: 1.3, cy: 0.45, dim: 0.5 }, light: '#c8bce0' });
  C.floor(880, '#16121a');
  // the brazier: a deep iron bowl on three legs
  const B = [560, 640];
  for (const [a, b] of [[[B[0] - 140, B[1] + 40], [B[0] - 200, 900]], [[B[0] + 140, B[1] + 40], [B[0] + 200, 900]], [[B[0], B[1] + 80], [B[0] + 10, 920]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#2a2626" stroke-width="13" stroke-linecap="round"/>`);
  // the black flame, giving no light
  T.flame(C, B[0], B[1] - 10, 420, 200, { core: '#0a0608', body: '#1a1220', tip: '#3a2a4a', edge: '#8a7aaa', inner: '#2e2238' });
  // scraps of paper curling in it, burning at their edges
  for (const [x, y, a] of [[B[0] - 60, B[1] - 160, -20], [B[0] + 50, B[1] - 260, 30], [B[0] - 10, B[1] - 340, 10]]) C.raw(`<g transform="translate(${x},${y}) rotate(${a})"><path d="M-20,-14q20,-8 40,0l-4,26q-16,6 -32,0Z" fill="#c8bca0" stroke="${INK}" stroke-width="2.5"/><path d="M-16,-6l28,0M-14,2l24,0" stroke="#4a4030" stroke-width="1.5"/><path d="M14,-12l4,24" stroke="#1a1010" stroke-width="5"/></g>`);
  C.cel(smooth([[B[0] - 200, B[1] - 20], [B[0] + 200, B[1] - 20], [B[0] + 170, B[1] + 60], [B[0] + 100, B[1] + 100], [B[0] - 100, B[1] + 100], [B[0] - 170, B[1] + 60]], true, 0.5), '#2a2626', { w: 7, rim: [-4, -4], rimCol: '#8a7aaa', rimW: 9 });
  C.raw(`<ellipse cx="${B[0]}" cy="${B[1] - 20}" rx="200" ry="34" fill="#0a0808" stroke="${INK}" stroke-width="6"/>`);
  // the post and its board, words burned into it as black marks
  C.cel(poly([[910, 240], [950, 236], [960, 920], [920, 920]]), '#3a2a1c', { w: 6 });
  C.cel(poly([[820, 300], [1080, 290], [1090, 460], [826, 470]]), '#6a5038', { w: 6, rim: [-3, -3] });
  for (let r = 0; r < 4; r++) { let x = 846; while (x < 1050) { const w = 14 + C.r() * 30; C.raw(`<path d="M${f(x)},${f(330 + r * 36)}l${f(w)},${f(-1)}" stroke="#140c08" stroke-width="7" stroke-linecap="round"/>`); x += w + 12; } }
  C.safe('brazier', B[0], B[1]);
  return C.svg();
};
