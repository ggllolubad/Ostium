'use strict';
// The Storm Jar (Storm Foundry): a glass jar the height of a man on a copper-bound base, a storm caught inside it, cloud
// churning and lit from within; the copper fittings scorched in branching burns (lightning is shown as burns on a
// surface, never as bolts in the air).
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('storm_capacitor', { room: 'foundry_roof', crop: { cx: 0.5, zoom: 1.2, cy: 0.45, dim: 0.45 }, light: '#c8e0f8' });
  C.floor(900, '#120e0c');
  const J = [600, 520], rx = 210, top = 140, bot = 830;
  C.lightPool(J[0], J[1], 520, '#a8c8f0', 0.4);
  // the copper base and the copper cap with its terminal
  C.cel(poly([[J[0] - 270, bot], [J[0] + 270, bot], [J[0] + 300, 920], [J[0] - 300, 920]]), '#8a5a30', { w: 6, shadow: T.shR([J[0] + 60, bot]), rim: [-4, -4] });
  // the jar: glass, the storm inside: dark cloud masses, a lit heart
  const jar = `M${J[0] - rx},${bot}L${J[0] - rx},${top + 90}Q${J[0] - rx},${top + 30} ${J[0] - 110},${top + 20}L${J[0] + 110},${top + 20}Q${J[0] + rx},${top + 30} ${J[0] + rx},${top + 90}L${J[0] + rx},${bot}Z`;
  const cid = 'jar' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${jar}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})"><rect x="0" y="0" width="1200" height="1080" fill="#1a2230"/>`);
  for (let i = 0; i < 16; i++) { const x = J[0] - 180 + C.r() * 360, y = top + 60 + C.r() * 640, r = 60 + C.r() * 90; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.6)}" fill="${C.r() < 0.5 ? '#2a3444' : '#3a4658'}" opacity="0.85"/>`); }
  C.glow(J[0] + 20, J[1] + 40, 200, '#d8ecff', 0.9);
  C.raw(`<ellipse cx="${J[0] + 20}" cy="${J[1] + 40}" rx="60" ry="40" fill="#e8f4ff" opacity="0.7"/></g>`);
  C.raw(`<path d="${jar}" fill="#c8dce8" opacity="0.12" stroke="${INK}" stroke-width="7"/><path d="M${J[0] - rx + 30},${top + 120}L${J[0] - rx + 30},${bot - 60}" stroke="#ffffff" stroke-width="10" opacity="0.4"/>`);
  // the copper bands round the jar and the cap
  for (const y of [top + 220, bot - 160]) C.raw(`<path d="M${J[0] - rx - 6},${y}L${J[0] + rx + 6},${y}" stroke="${INK}" stroke-width="26"/><path d="M${J[0] - rx - 6},${y}L${J[0] + rx + 6},${y}" stroke="#9a6a3a" stroke-width="17"/>`);
  C.cel(poly([[J[0] - 130, top + 26], [J[0] + 130, top + 26], [J[0] + 110, top - 30], [J[0] - 110, top - 30]]), '#8a5a30', { w: 6, rim: [-3, -3] });
  C.raw(`<path d="M${J[0]},${top - 30}L${J[0]},${top - 110}" stroke="${INK}" stroke-width="18"/><path d="M${J[0]},${top - 30}L${J[0]},${top - 110}" stroke="#9a6a3a" stroke-width="10"/><circle cx="${J[0]}" cy="${top - 120}" r="22" fill="#9a6a3a" stroke="${INK}" stroke-width="5"/>`);
  // the burns: branching dark scars spreading over the copper cap and base, as lightning leaves on metal
  const burn = (x, y, a, L) => { let d = '', pts = [[x, y]]; for (let k = 0; k < 5; k++) { const p = pts[pts.length - 1], b = a + (C.r() - 0.5) * 1.2, q = [p[0] + Math.cos(b) * L / 5, p[1] + Math.sin(b) * L / 5]; pts.push(q); if (C.r() < 0.6) d += `M${f(q[0])},${f(q[1])}l${f(Math.cos(b + 0.9) * L / 7)},${f(Math.sin(b + 0.9) * L / 7)}`; }
    C.raw(`<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}${d}" stroke="#1a0e08" stroke-width="5" fill="none" stroke-linecap="round"/>`); };
  for (const [x, y, a] of [[J[0] - 200, bot + 30, 0.2], [J[0] + 160, bot + 40, 2.9], [J[0] - 80, top - 10, 0.4], [J[0] + 90, top, 2.7], [J[0] - 40, bot + 60, 0]]) burn(x, y, a, 220);
  C.safe('jar', J[0], J[1]);
  return C.svg();
};
