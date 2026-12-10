'use strict';
// A Frozen Campfire (White Silence): a ring of stones on the snow and in it a fire still burning, but caught inside a
// block of clear ice, its flames stopped mid-lick and lighting nothing.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('frozen_campfire', { room: 'silence_tundra', crop: { cx: 0.45, zoom: 1.35, cy: 0.42, dim: 0.75 }, light: '#f0f0ee' });
  T.snowGround(C, 560, { col: '#cfd2d6' });
  const F = [600, 820];
  // the ring of stones
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = F[0] + Math.cos(a) * 230, y = F[1] + Math.sin(a) * 66; if (Math.sin(a) > 0) continue;
    C.cel(smooth([[x - 40, y + 10], [x - 30, y - 24], [x + 30, y - 26], [x + 42, y + 8], [x, y + 24]], true, 0.6), '#5a5854', { w: 5, rim: [-3, -3] }); }
  // the logs and the fire inside the ice
  for (const [a, b] of [[[F[0] - 160, F[1] + 30], [F[0] + 100, F[1] - 40]], [[F[0] + 160, F[1] + 30], [F[0] - 100, F[1] - 40]]]) C.cel(require('../plate').capsule(a, b, 26, 22), '#3a2e22', { w: 5 });
  T.flame(C, F[0], F[1] - 20, 340, 150, {});
  // the ice: a clear rounded block over the whole fire, frosted at the edges, cracks in it
  const ice = smooth([[F[0] - 250, F[1] + 40], [F[0] - 260, F[1] - 160], [F[0] - 170, F[1] - 400], [F[0] + 20, F[1] - 450], [F[0] + 190, F[1] - 380], [F[0] + 260, F[1] - 150], [F[0] + 250, F[1] + 40], [F[0], F[1] + 70]], true, 0.6);
  C.raw(`<path d="${ice}" fill="#c8e0ec" opacity="0.42" stroke="#f0f8fc" stroke-width="4"/><path d="${ice}" fill="none" stroke="${INK}" stroke-width="5" opacity="0.7"/>`);
  C.raw(`<path d="M${F[0] - 200},${F[1] - 260}C${F[0] - 150},${F[1] - 380} ${F[0] - 60},${F[1] - 420} ${F[0] + 20},${F[1] - 430}" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.6" stroke-linecap="round"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${f(F[0] - 160 + C.r() * 320)},${f(F[1] - 380 + C.r() * 360)}l${f(30 + C.r() * 40)},${f(20 + C.r() * 30)}l${f(-10)},${f(30)}" stroke="#f0f8fc" stroke-width="2.5" fill="none"/>`);
  // the front of the ring over the ice's foot
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = F[0] + Math.cos(a) * 230, y = F[1] + Math.sin(a) * 66; if (Math.sin(a) <= 0) continue;
    C.cel(smooth([[x - 44, y + 12], [x - 34, y - 24], [x + 34, y - 26], [x + 46, y + 10], [x, y + 28]], true, 0.6), '#5e5c58', { w: 5, rim: [-3, -3] }); }
  C.safe('fire', F[0], F[1] - 160);
  return C.svg();
};
