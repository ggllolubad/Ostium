'use strict';
// A Frozen Campfire (White Silence): a ring of stones on the snow and in it a fire still burning, but caught inside a
// block of clear ice, its flames stopped mid-lick and lighting nothing.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('frozen_campfire', { room: 'silence_tundra', crop: { cx: 0.45, zoom: 1.35, cy: 0.42, dim: 0.75 }, light: '#f0f0ee' });
  T.darkSky(C, 560, { col: '#141820', op: 0.75 });
  T.snowGround(C, 560, { col: '#b8c2cc' });
  const F = [600, 820];
  C.shadowAt(F[0], F[1] + 60, 420, 50, 0.4);
  C.raw(`<g transform="translate(${F[0]} ${F[1] + 60}) scale(1.4) translate(${-F[0]} ${-F[1] - 60})">`);
  // the ring of stones
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = F[0] + Math.cos(a) * 230, y = F[1] + Math.sin(a) * 66; if (Math.sin(a) > 0) continue;
    C.cel(smooth([[x - 40, y + 10], [x - 30, y - 24], [x + 30, y - 26], [x + 42, y + 8], [x, y + 24]], true, 0.6), '#5a5854', { w: 5, rim: [-3, -3] }); }
  // the logs and the fire inside the ice
  for (const [a, b] of [[[F[0] - 160, F[1] + 30], [F[0] + 100, F[1] - 40]], [[F[0] + 160, F[1] + 30], [F[0] - 100, F[1] - 40]]]) C.cel(require('../plate').capsule(a, b, 26, 22), '#3a2e22', { w: 5 });
  C.lightPool(F[0], F[1] - 120, 420, '#ffb060', 0.4); { const iceP = [[F[0] - 250, F[1] + 40], [F[0] - 270, F[1] - 120], [F[0] - 220, F[1] - 250], [F[0] - 200, F[1] - 360], [F[0] - 120, F[1] - 330], [F[0] - 80, F[1] - 470], [F[0] - 10, F[1] - 400], [F[0] + 40, F[1] - 500], [F[0] + 110, F[1] - 380], [F[0] + 180, F[1] - 420], [F[0] + 210, F[1] - 280], [F[0] + 270, F[1] - 170], [F[0] + 250, F[1] + 40], [F[0], F[1] + 70]]; const ci = 'ci' + C.id_(); C.def(`<clipPath id="${ci}"><path d="${poly(iceP)}"/></clipPath>`); C.raw(`<g clip-path="url(#${ci})">`); require('../../cards/rd/elem').burst(C, 'fire', [F[0], F[1] - 120], 190, [0, -1]); C.raw('</g>'); }
  // the ice: a rough block grown up round the fire, not a dome: broken facets, a jagged crown where the flames' tips
  // stood, cracks and trapped bubbles, frosted white at its foot
  const ice = [[F[0] - 250, F[1] + 40], [F[0] - 270, F[1] - 120], [F[0] - 220, F[1] - 250], [F[0] - 200, F[1] - 360], [F[0] - 120, F[1] - 330], [F[0] - 80, F[1] - 470], [F[0] - 10, F[1] - 400], [F[0] + 40, F[1] - 500], [F[0] + 110, F[1] - 380], [F[0] + 180, F[1] - 420], [F[0] + 210, F[1] - 280], [F[0] + 270, F[1] - 170], [F[0] + 250, F[1] + 40], [F[0], F[1] + 70]];
  C.raw(`<path d="${poly(ice)}" fill="#b8d8e8" opacity="0.4"/>`);
  // facets: planes of the block, each catching the light a little differently
  const ctr = [F[0] - 20, F[1] - 200];
  for (let i = 0; i < ice.length; i++) { const a = ice[i], b = ice[(i + 1) % ice.length]; C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}L${f(ctr[0] + (a[0] - ctr[0]) * 0.4)},${f(ctr[1] + (a[1] - ctr[1]) * 0.4)}Z" fill="${i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#8ab0c4' : '#d8ecf4'}" opacity="${i % 3 === 0 ? 0.22 : 0.14}" stroke="#f0f8fc" stroke-width="2" stroke-opacity="0.5"/>`); }
  C.raw(`<path d="${poly(ice)}" fill="none" stroke="#f0f8fc" stroke-width="5"/><path d="${poly(ice)}" fill="none" stroke="${INK}" stroke-width="5" opacity="0.6" transform="translate(3 3)"/>`);
  for (let i = 0; i < 7; i++) { let x = F[0] - 180 + C.r() * 360, y = F[1] - 380 + C.r() * 340, d = `M${f(x)},${f(y)}`; for (let j = 0; j < 3; j++) { x += (C.r() - 0.5) * 70; y += 20 + C.r() * 40; d += `L${f(x)},${f(y)}`; } C.raw(`<path d="${d}" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.8"/>`); }
  for (let i = 0; i < 18; i++) C.raw(`<circle cx="${f(F[0] - 200 + C.r() * 400)}" cy="${f(F[1] - 400 + C.r() * 420)}" r="${f(2 + C.r() * 5)}" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.7"/>`);
  const fg = 'fg' + C.id_(); C.def(`<linearGradient id="${fg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.6"/></linearGradient>`);
  C.raw(`<path d="${poly(ice)}" fill="url(#${fg})"/>`);
  // the front of the ring over the ice's foot
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = F[0] + Math.cos(a) * 230, y = F[1] + Math.sin(a) * 66; if (Math.sin(a) <= 0) continue;
    C.cel(smooth([[x - 44, y + 12], [x - 34, y - 24], [x + 34, y - 26], [x + 46, y + 10], [x, y + 28]], true, 0.6), '#5e5c58', { w: 5, rim: [-3, -3] }); }
  C.raw('</g>');
  C.safe('fire', F[0], F[1] - 160);
  return C.svg();
};
