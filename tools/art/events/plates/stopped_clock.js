'use strict';
// The Stopped Clock (Stilled Spire): a great clock face set in the tower wall, its hands frozen at one minute to twelve;
// frost in the joints of the stone round it and on the hands; the winding key hanging from its hook below.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('stopped_clock', { room: 'spire_stair', crop: { cx: 0.5, zoom: 1.4, cy: 0.42, dim: 0.5 }, light: '#dce8f0' });
  T.blockWall(C, -10, -10, 1210, 1090, { col: '#34323a', course: 96 });
  const K = [560, 480], R = 330;
  C.cel(`M${K[0] - R - 40},${K[1]}a${R + 40},${R + 40} 0 1,0 ${2 * R + 80},0a${R + 40},${R + 40} 0 1,0 ${-2 * R - 80},0Z`, '#4a4640', { w: 7, shadow: T.shR([K[0] + 80, K[1] - R]), rim: [-4, -4] });
  C.cel(`M${K[0] - R},${K[1]}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0Z`, '#cfc6ac', { w: 6, hatch: 0, shadow: T.shR([K[0] + 120, K[1] - R]) });
  C.raw(`<circle cx="${K[0]}" cy="${K[1]}" r="${R - 70}" fill="none" stroke="#6a6250" stroke-width="3"/>`);
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - Math.PI / 2, r0 = i % 5 ? R - 30 : R - 60; C.raw(`<path d="M${f(K[0] + Math.cos(a) * r0)},${f(K[1] + Math.sin(a) * r0)}L${f(K[0] + Math.cos(a) * (R - 14))},${f(K[1] + Math.sin(a) * (R - 14))}" stroke="${INK}" stroke-width="${i % 5 ? 3 : 9}"/>`); }
  // the hands at one minute to twelve: the hour hand just short of twelve, the minute hand one tick shy of it
  const hand = (a, L, w) => { const t = [K[0] + Math.cos(a) * L, K[1] + Math.sin(a) * L]; C.raw(`<path d="M${K[0]},${K[1]}L${f(t[0])},${f(t[1])}" stroke="${INK}" stroke-width="${w + 7}" stroke-linecap="round"/><path d="M${K[0]},${K[1]}L${f(t[0])},${f(t[1])}" stroke="#2a2622" stroke-width="${w}" stroke-linecap="round"/><path d="M${f(t[0] - Math.cos(a + 0.5) * 30)},${f(t[1] - Math.sin(a + 0.5) * 30)}L${f(t[0])},${f(t[1])}L${f(t[0] - Math.cos(a - 0.5) * 30)},${f(t[1] - Math.sin(a - 0.5) * 30)}" fill="#2a2622" stroke="${INK}" stroke-width="3"/>`); };
  hand(-Math.PI / 2 - (1 / 60) * Math.PI * 2 / 12, R * 0.5, 14);
  hand(-Math.PI / 2 - (1 / 60) * Math.PI * 2, R * 0.82, 8);
  C.raw(`<circle cx="${K[0]}" cy="${K[1]}" r="18" fill="#2a2622" stroke="${INK}" stroke-width="5"/>`);
  // frost on the hands and the stone round the face
  T.iceOver(C, `M${K[0] - 20},${K[1] - R + 20}L${K[0] + 20},${K[1] - R + 20}L${K[0] + 26},${K[1] + 10}L${K[0] - 26},${K[1] + 10}Z`, { op: 0.35 });
  for (let i = 0; i < 30; i++) { const a = C.r() * Math.PI * 2, r = R + 40 + C.r() * 60; C.raw(`<path d="M${f(K[0] + Math.cos(a) * r)},${f(K[1] + Math.sin(a) * r)}l${f(10 + C.r() * 14)},${f((C.r() - 0.5) * 10)}" stroke="#eef6fa" stroke-width="2.5" opacity="0.8"/>`); }
  // the winding key hanging on its hook below
  C.raw(`<path d="M${K[0] + 420},880l0,40" stroke="${INK}" stroke-width="6"/>`);
  C.cel(smooth([[K[0] + 400, 920], [K[0] + 440, 920], [K[0] + 450, 950], [K[0] + 420, 970], [K[0] + 390, 950]], true, 0.6), '#5a5450', { w: 5 });
  C.raw(`<path d="M${K[0] + 420},970l0,80" stroke="${INK}" stroke-width="14"/><path d="M${K[0] + 420},970l0,80" stroke="#5a5450" stroke-width="7"/>`);
  C.safe('clock', K[0], K[1]);
  return C.svg();
};
