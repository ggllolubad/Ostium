'use strict';
// A Lingering Guest (Boiling Baths): a bather sitting at ease in a pool that has boiled for a century, steam rolling off
// the water; his towel round his head shades his face; one arm along the pool's rim, the other hand beckoning you in.
// His clothes folded on a bench at the edge.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('drowned_guest', { room: 'baths_pool', crop: { cx: 0.5, zoom: 1.35, cy: 0.5, dim: 0.5 }, light: '#ffd8b0' });
  // the pool's tiled rim and the boiling water filling the lower half
  C.cel(poly([[-10, 560], [1210, 540], [1210, 600], [-10, 620]]), '#8a7a6a', { w: 6, rim: [-3, -3] });
  C.raw(`<path d="M-10,620L1210,600L1210,1090L-10,1090Z" fill="#3a5a5a"/>`);
  for (let i = 0; i < 40; i++) { const x = C.r() * 1200, y = 640 + C.r() * 440, r = 6 + C.r() * 16; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#6a8a88" stroke="#1a2a2a" stroke-width="2.5"/><path d="M${f(x - r * 0.4)},${f(y - r * 0.4)}a${f(r * 0.5)},${f(r * 0.5)} 0 0,1 ${f(r * 0.5)},${f(-r * 0.1)}" stroke="#d8f0ec" stroke-width="2" fill="none"/>`); }
  // the bench at the left edge with his clothes folded on it
  T.boxAt(C, [[60, 470], [330, 466], [330, 560], [60, 564]], [40, -20], { col: '#5a3e2a', top: '#6a4a32', side: '#3a2a1c' });
  C.cel(smooth([[90, 470], [110, 430], [290, 426], [300, 466]], true, 0.4), '#3a4a5a', { w: 5, rim: [-3, -3] });
  C.cel(smooth([[150, 440], [170, 404], [270, 404], [276, 434]], true, 0.4), '#c8b898', { w: 4.5 });
  C.cel(smooth([[230, 404], [240, 380], [300, 382], [300, 410]], true, 0.4), '#2a1e14', { w: 4.5 });
  // the guest, sitting in the water to the chest, at ease; skin flushed red with the heat; a towel wound round his head
  // and drooping over his brow so the face is in its shade
  const G = [700, 640];
  C.cel(smooth([[G[0] - 130, G[1] + 20], [G[0] - 120, G[1] - 80], [G[0] - 60, G[1] - 130], [G[0] + 60, G[1] - 130], [G[0] + 120, G[1] - 80], [G[0] + 130, G[1] + 20]], true, 0.6), '#c08070', { w: 6, shadow: T.shR([G[0] + 20, G[1] - 130]), rim: [-4, -4], rimW: 7 });
  C.raw(`<path d="M${G[0] - 140},${G[1] + 18}Q${G[0]},${G[1] + 30} ${G[0] + 140},${G[1] + 16}" stroke="#d8f0ec" stroke-width="4" fill="none" opacity="0.7"/>`);
  const H = [G[0], G[1] - 190];
  C.cel(`M${H[0] - 50},${H[1]}a50,58 0 1,0 100,0a50,58 0 1,0 -100,0Z`, '#b07060', { w: 5, shadow: T.shR([H[0] + 10, H[1] - 50]) });
  C.cel(smooth([[H[0] - 66, H[1] - 6], [H[0] - 56, H[1] - 64], [H[0], H[1] - 82], [H[0] + 60, H[1] - 62], [H[0] + 70, H[1] - 4], [H[0] + 40, H[1] + 10], [H[0] - 40, H[1] + 12]], true, 0.6), '#e0d4bc', { w: 5.5, rim: [-3, -3] });
  C.raw(`<path d="M${H[0] - 44},${H[1] + 12}Q${H[0]},${H[1] + 34} ${H[0] + 44},${H[1] + 12}L${H[0] + 40},${H[1] + 26}Q${H[0]},${H[1] + 44} ${H[0] - 40},${H[1] + 26}Z" fill="#2a1410" opacity="0.6"/><path d="M${H[0] - 14},${H[1] + 40}q14,8 28,0" stroke="${INK}" stroke-width="3.5" fill="none"/>`);
  // one arm laid along the rim, the other hand lifted, beckoning
  T.arm(C, [G[0] + 100, G[1] - 110], [G[0] + 330, G[1] - 80], { el: [G[0] + 220, G[1] - 30], w: 42, col: '#c08070', skin: '#c08070' });
  T.arm(C, [G[0] - 100, G[1] - 110], [G[0] - 220, G[1] - 260], { el: [G[0] - 210, G[1] - 100], w: 42, col: '#c08070', skin: '#c08070' });
  // the steam rolling off the water
  T.puffs(C, 300, 720, 360, 150, { op: 0.3, n: 14, drift: -60 }); T.puffs(C, 1050, 720, 380, 160, { op: 0.3, n: 14, drift: 60 });
  C.haze(600, 640, 1300, 160, '#f0ece4', 0.5);
  C.safe('hand', G[0] - 220, G[1] - 260);
  return C.svg();
};
