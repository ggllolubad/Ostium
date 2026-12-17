'use strict';
// Find Your Feet (Duelist; takes every Overreach out, Block per card, Momentum). Chain: his lunges have carried him far
// out -> the dust of the floor still shows it: long scuffs where his front foot slid out ahead -> he has drawn his
// feet back under him, knees bent, and settles side-on: the rear foot just set down in a puff of dust, the blade
// coming back up into line before him. Wide, low; no foe.
// Anchor: the floor (y FL); his feet stand on it, and the scuffs run from his front foot out to where it had been.
// Layers: floor -> scuffs in the dust -> him -> the settling dust at his feet.
const K = require('../r2kit'), P = require('../r2parts'), Du = require('../parts_du'), { hy, f } = K;
const FL = 548;
module.exports = () => {
  const C = hy.card('du_find_your_feet', { land: [600, 300] });
  const base0 = { torso: -2, head: 4, thigh_n: -22, shin_n: 40, thigh_f: -14, shin_f: 36, cape: 6 };
  let o = { at: [400, 360], scale: 0.84, hide: [] };
  const pr = hy.heroProbe(C, 'duelist', base0, o);
  o = Object.assign({}, o, { at: [o.at[0], o.at[1] + FL - (Math.max(pr.J('foot_n')[1], pr.J('foot_f')[1]) + 22)] });
  // the blade coming back into line: forward and a little up, the elbow bent (not an arm thrust out straight)
  let best = null; const want = [o.at[0] + 300, o.at[1] - 150];
  for (let u = -90; u <= 30; u += 3) for (let a = -90; a <= 30; a += 3) { const p = Object.assign({}, base0, { upperarm_n: u, forearm_n: a }), Rq = hy.heroProbe(C, 'duelist', p, o), t = Rq.tip('rapier'), g = Rq.J('rapier'), e = Rq.J('forearm_n');
    const ang = Math.atan2(t[1] - g[1], t[0] - g[0]) * 180 / Math.PI, d = Math.hypot(t[0] - want[0], t[1] - want[1]) + Math.abs(ang + 28) * 2 + Math.max(0, g[1] - e[1] + 20) * 0; if (!best || d < best.d) best = { d, p }; }
  const base = best.p;
  const R = hy.heroProbe(C, 'duelist', base, o), fn = R.J('foot_n'), ff = R.J('foot_f');
  // the floor: boards seen low, a dusting of grit over them
  const FM = require('../surf').floorFade(C, FL, { col: '#4e3c2a', op: 0.8, band: 110 }); C.raw(`<g mask="url(#${FM})">`);   // no ruled horizon (Cole, 2026-12-17)
  for (const [y, op] of [[FL + 12, 0.45], [FL + 26, 0.4]]) C.raw(`<path d="M0,${y}L1120,${y}" stroke="#1a120c" stroke-width="2" opacity="${op}"/>`); C.raw('</g>');
  // the scuffs: two long pale drag marks in the dust from his front toe out to where the lunge had put it, ending in a
  // smudged heel-print; a shorter one behind where the rear foot was drawn in
  const toe = [fn[0] + 40, FL + 4], out = [toe[0] + 420, FL + 8];
  C.raw(`<g mask="url(#${FM})"><path d="M0,${FL + 2}L1120,${FL + 2}L1120,612L0,612z" fill="#cdb894" opacity="0.18"/></g>`);   // a film of dust on the boards, under the same fade
  // each scuff: a dark groove where the boot wiped the dust off, with the pushed dust lying pale along its edges
  const scuff = (a, b, w, k) => { const d = `M${f(a[0])},${f(a[1])}C${f(a[0] + (b[0] - a[0]) * 0.35)},${f(a[1] + 3)} ${f(a[0] + (b[0] - a[0]) * 0.7)},${f(b[1] - 3)} ${f(b[0])},${f(b[1])}`;
    C.raw(`<path d="${d}" fill="none" stroke="#e2d0ac" stroke-width="${w + 6}" stroke-linecap="round" opacity="${0.5 * k}"/><path d="${d}" fill="none" stroke="#24180e" stroke-width="${w}" stroke-linecap="round" opacity="${0.75 * k}"/>`); };
  scuff([toe[0], FL + 10], [out[0], FL + 16], 7, 1); scuff([toe[0] + 10, FL + 26], [out[0] - 40, FL + 36], 5, 0.8);
  C.raw(`<ellipse cx="${f(out[0] + 20)}" cy="${f(FL + 18)}" rx="40" ry="9" fill="#e2d0ac" opacity="0.5"/><ellipse cx="${f(out[0] + 18)}" cy="${f(FL + 18)}" rx="26" ry="5" fill="#24180e" opacity="0.6"/>`);
  scuff([ff[0] - 190, FL + 30], [ff[0] - 30, FL + 12], 6, 0.85);
  P.ground(C, o.at[0], 320, FL + 3, 0.55);
  K.lit(C, () => R.draw());
  // the rear foot just set down: a low puff of dust off the boards round it
  Du.dust(C, [ff[0] - 10, FL - 2], [-1, -0.1], { w: 70, h: 44 });
  Du.dust(C, [fn[0] + 30, FL - 2], [1, -0.05], { w: 40, h: 26 });
  console.error('  feet: at', o.at.map(Math.round), 'feet', fn.map(Math.round), ff.map(Math.round), JSON.stringify(base), 'tip', R.tip('rapier').map(Math.round), 'head', R.bbox('head').map(Math.round));
  return C.svg();
};
