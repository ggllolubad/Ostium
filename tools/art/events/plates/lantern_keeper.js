'use strict';
// The Lantern Keeper (Drowned Kingdom): an old woman on a sunken pier, bent under her shawl, reaching up with a hooked
// pole to a lantern on its post; more lanterns hang along the pier into the dark over the black water.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('lantern_keeper', { room: 'belfry', crop: { cx: 0.5, zoom: 1.2, cy: 0.5, dim: 0.35 }, light: '#ffc070' });
  // the black water
  C.raw(`<rect x="0" y="560" width="1200" height="520" fill="#06090a"/>`);
  for (let i = 0; i < 26; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(580 + C.r() * 480)}q20,-5 40,0" stroke="#4a5a5a" stroke-width="2" fill="none" opacity="0.5"/>`);
  // the pier: planks running from the near left out to the right and away, posts down into the water
  const near = [[-10, 900], [620, 760]], far = [[-10, 1040], [700, 840]];
  C.cel(poly([[-10, 860], [1210, 600], [1210, 640], [-10, 960]]), '#3a2e22', { w: 6, rim: [-3, -3] });
  for (let i = 0; i < 18; i++) { const x = i * 72; C.raw(`<path d="M${x},${f(860 - x * 0.215)}L${x + 10},${f(960 - x * 0.265)}" stroke="#1a120a" stroke-width="3"/>`); }
  // the lantern posts along it, each light smaller as the pier goes out
  const posts = [[170, 0.95], [520, 0.75], [800, 0.58], [1010, 0.46], [1150, 0.38]];
  for (const [x, s] of posts) { const y = 860 - x * 0.215;
    C.raw(`<path d="M${x},${f(y + 60 * s)}L${x},${f(y - 420 * s)}" stroke="${INK}" stroke-width="${f(24 * s)}"/><path d="M${x},${f(y + 60 * s)}L${x},${f(y - 420 * s)}" stroke="#3a2c20" stroke-width="${f(14 * s)}"/><path d="M${x},${f(y - 400 * s)}l${f(70 * s)},0" stroke="${INK}" stroke-width="${f(12 * s)}"/>`);
    const L = [x + 70 * s, y - 330 * s];
    C.lightPool(L[0], L[1], 220 * s, '#ffb04a', 0.45);
    C.raw(`<path d="M${L[0]},${f(L[1] - 70 * s)}l0,${f(16 * s)}" stroke="${INK}" stroke-width="3"/>`);
    C.cel(poly([[L[0] - 22 * s, L[1] - 50 * s], [L[0] + 22 * s, L[1] - 50 * s], [L[0] + 26 * s, L[1] + 30 * s], [L[0] - 26 * s, L[1] + 30 * s]]), '#ffd070', { w: 4, hatch: 0, tone: 0 });
    C.glow(L[0], L[1], 50 * s, '#ffe0a0', 0.9);
    C.raw(`<path d="M${L[0] - 30 * s},${f(L[1] - 52 * s)}l${f(60 * s)},0M${L[0] - 30 * s},${f(L[1] + 32 * s)}l${f(60 * s)},0" stroke="${INK}" stroke-width="${f(10 * s)}"/>`);
    C.raw(`<path d="M${f(L[0] - 40 * s)},${f(1080 - (1080 - y) * 0.3)}l${f(80 * s)},0" stroke="#ffc070" stroke-width="3" opacity="0.4"/>`); }
  // the old woman at the first post: bent, shawled, reaching up with her hooked pole to the lantern
  const W = [360, 840];
  C.cel(smooth([[W[0] - 90, W[1]], [W[0] - 100, W[1] - 160], [W[0] - 60, W[1] - 280], [W[0] + 20, W[1] - 320], [W[0] + 80, W[1] - 280], [W[0] + 90, W[1] - 140], [W[0] + 80, W[1]]], true, 0.6), '#3a3230', { w: 6, shadow: T.shR([W[0] - 10, W[1] - 320]), rim: [-4, -4], rimCol: '#ffc070', rimW: 7 });
  C.cel(smooth([[W[0] - 90, W[1] - 230], [W[0] - 30, W[1] - 330], [W[0] + 60, W[1] - 320], [W[0] + 100, W[1] - 220], [W[0] + 30, W[1] - 200], [W[0] - 50, W[1] - 180]], true, 0.6), '#5a3e30', { w: 5.5, rim: [-4, -4], rimCol: '#ffc070' });
  T.hood(C, [W[0] - 30, W[1] - 350], 92, { col: '#5a3e30', turn: -1, tilt: -30 });
  const P0 = [W[0] - 60, W[1] - 140], P1 = [235, 860 - 170 * 0.215 - 300];
  T.arm(C, [W[0] - 40, W[1] - 280], [W[0] - 120, W[1] - 400], { el: [W[0] - 120, W[1] - 300], w: 30, col: '#3a3230', skin: '#a8927a', fist: true });
  C.raw(`<path d="M${P0[0]},${P0[1]}L${P1[0] + 10},${P1[1] - 40}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${P0[0]},${P0[1]}L${P1[0] + 10},${P1[1] - 40}" stroke="#6a5038" stroke-width="7" stroke-linecap="round"/><path d="M${P1[0] + 10},${P1[1] - 40}q14,-10 6,-24" stroke="${INK}" stroke-width="6" fill="none"/>`);
  C.safe('keeper', W[0], W[1] - 300);
  return C.svg();
};
