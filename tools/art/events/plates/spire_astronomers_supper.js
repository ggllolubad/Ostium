'use strict';
// The Astronomers' Supper (Stilled Spire): a long table laid for twelve, a bowl and a silver spoon at each place; the
// steam over every bowl stopped in the air like curls of glass; the chairs pushed back and empty; frost on the cloth.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('spire_astronomers_supper', { room: 'spire_orrery', crop: { cx: 0.5, zoom: 1.3, cy: 0.45, dim: 0.6 }, light: '#dce8f0' });
  C.floor(760, '#16141a');
  // the table runs from the near left corner back to the right; two edges, a cloth over it hanging at the near side
  const A = [60, 820], B = [1150, 470], W = [-150, -150];   // near edge from A to B; the far edge is the near edge moved by W (back and up)
  const near = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], far = t => [near(t)[0] + W[0] * (1 - t * 0.5), near(t)[1] + W[1] * (1 - t * 0.55)];
  // chairs on the far side, pushed back, before the table
  const chair = (p, s, a, flip) => { C.g(`translate(${f(p[0])},${f(p[1])}) rotate(${a}) scale(${flip ? -s : s},${s})`, C2 => {
    C2.cel(poly([[-40, -170], [40, -176], [44, -40], [-40, -36]]), '#3a2a22', { w: 6, rim: [-3, -3], rimCol: '#c8dce8' });
    C2.cel(poly([[-44, -40], [52, -44], [60, -20], [-50, -16]]), '#4a362a', { w: 6 });
    for (const x of [-44, 52]) C2.cel(poly([[x - 6, -20], [x + 6, -20], [x + 8, 70], [x - 4, 70]]), '#2e2018', { w: 5 }); }); };
  for (let i = 0; i < 6; i++) { const t = 0.12 + i * 0.15, q = far(t); chair([q[0] - 30, q[1] - 10], 1.05 - t * 0.5, -6 + i * 3, false); }
  // the tabletop and the cloth
  C.cel(poly([near(0), near(1), far(1), far(0)]), '#d8dcde', { w: 6, shadow: poly([near(0), near(1), [near(1)[0], near(1)[1] - 30], [near(0)[0], near(0)[1] - 40]]), hatch: 0.12 });
  C.cel(poly([near(0), near(1), [near(1)[0], near(1)[1] + 70], [near(0)[0], near(0)[1] + 110]]), '#c4c8cc', { w: 6, shadow: T.shR([600, 600]), rim: [-3, -4] });
  for (let i = 1; i < 9; i++) { const q = near(i / 9); C.line(`M${f(q[0])},${f(q[1])}l${f(-4)},${f(110 - i * 5)}`, { w: 2.4, col: '#6a7076', op: 0.6 }); }
  // frost on the cloth: pale crystal feathers
  for (let i = 0; i < 40; i++) { const t = C.r(), u = C.r(), q = [near(t)[0] + (far(t)[0] - near(t)[0]) * u, near(t)[1] + (far(t)[1] - near(t)[1]) * u], l = 8 + C.r() * 18, a = C.r() * Math.PI;
    C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(Math.cos(a) * l)},${f(Math.sin(a) * l * 0.5)}M${f(q[0])},${f(q[1])}l${f(-Math.cos(a + 0.6) * l * 0.6)},${f(Math.sin(a + 0.6) * l * 0.3)}" stroke="#ffffff" stroke-width="1.8" opacity="0.8"/>`); }
  // the places: a bowl and a spoon at each, two rows, the steam above each stopped like glass
  const place = (q, s) => {
    const b = T.bowl(C, q, 46 * s, 26 * s, { col: '#5a5e66', inner: '#3a2a1e' });
    C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1] + 2 * s)}" rx="${f(30 * s)}" ry="${f(8 * s)}" fill="#8a6a42" opacity="0.8"/>`);
    C.raw(`<path d="M${f(q[0] + 56 * s)},${f(q[1] + 6 * s)}l${f(40 * s)},${f(-8 * s)}" stroke="${INK}" stroke-width="${f(8 * s)}" stroke-linecap="round"/><path d="M${f(q[0] + 56 * s)},${f(q[1] + 6 * s)}l${f(40 * s)},${f(-8 * s)}" stroke="#c8ccd0" stroke-width="${f(4 * s)}" stroke-linecap="round"/><ellipse cx="${f(q[0] + 54 * s)}" cy="${f(q[1] + 7 * s)}" rx="${f(10 * s)}" ry="${f(6 * s)}" fill="#c8ccd0" stroke="${INK}" stroke-width="3"/>`);
    // the frozen steam: three glassy curls standing up out of the bowl
    for (const [dx, h, c] of [[-12, 120, 1], [8, 150, -1], [20, 100, 1]]) { const x = q[0] + dx * s, y = q[1] - 4 * s, H = h * s, d = `M${f(x)},${f(y)}C${f(x + c * 30 * s)},${f(y - H * 0.3)} ${f(x - c * 30 * s)},${f(y - H * 0.6)} ${f(x + c * 10 * s)},${f(y - H)}`;
      C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${f(12 * s)}" fill="none" stroke-linecap="round" opacity="0.7"/><path d="${d}" stroke="#d8ecf4" stroke-width="${f(8 * s)}" fill="none" stroke-linecap="round" opacity="0.85"/><path d="${d}" stroke="#ffffff" stroke-width="${f(2.5 * s)}" fill="none" stroke-linecap="round" transform="translate(${f(-2 * s)} 0)"/>`); }
  };
  for (let i = 5; i >= 0; i--) { const t = 0.1 + i * 0.155, q = far(t), n = near(t), s = 1.1 - t * 0.55; place([q[0] + (n[0] - q[0]) * 0.3, q[1] + (n[1] - q[1]) * 0.3], s * 0.92); }
  for (let i = 5; i >= 0; i--) { const t = 0.1 + i * 0.155, q = far(t), n = near(t), s = 1.1 - t * 0.55; place([q[0] + (n[0] - q[0]) * 0.72, q[1] + (n[1] - q[1]) * 0.72], s); }
  // two chairs on the near side, pushed out from the table into the room
  chair([210, 980], 1.3, -14, true); chair([660, 860], 1.0, 10, true);
  C.safe('first bowl', near(0.1)[0], near(0.1)[1] - 60);
  return C.svg();
};
