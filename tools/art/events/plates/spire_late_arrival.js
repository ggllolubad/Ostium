'use strict';
// The Late Arrival (Stilled Spire): "Footprints in the frost lead up the stair ahead of you. They are your own, and
// they are older than you are." From the foot of a spiral stair: wedge-shaped treads winding up and round a central
// column, every tread white with frost, and up them one line of bootprints, sharp on the first steps and fading as
// they climb. In the curved wall a clock face, iced over, its hands stopped under the ice.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('spire_late_arrival', { room: 'spire_stair', crop: { cx: 0.55, zoom: 1.4, cy: 0.42, dim: 0.42 }, light: '#dce8f0' });
  // the curved wall of the stairwell
  C.raw(`<rect x="0" y="0" width="1200" height="1080" fill="#20262c" opacity="0.7"/>`);
  for (let j = 0; j < 12; j++) { const y = j * 96; C.raw(`<path d="M-10,${y}Q600,${y + 40} 1210,${y}" stroke="#0e1216" stroke-width="4" fill="none"/>`);
    for (let i = 0; i < 9; i++) { const x = (i + (j % 2) * 0.5) * 150; C.raw(`<path d="M${x},${y + 4 + 40 * (1 - Math.pow((x - 600) / 620, 2)) * 0.9}l0,90" stroke="#0e1216" stroke-width="3"/>`); } }
  // the clock in the wall at the upper right, iced over
  const K = [940, 250];
  C.raw(`<circle cx="${K[0]}" cy="${K[1]}" r="118" fill="#3a3430" stroke="${INK}" stroke-width="8"/><circle cx="${K[0]}" cy="${K[1]}" r="96" fill="#c8c0a8" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; C.raw(`<path d="M${f(K[0] + Math.cos(a) * 80)},${f(K[1] + Math.sin(a) * 80)}L${f(K[0] + Math.cos(a) * 92)},${f(K[1] + Math.sin(a) * 92)}" stroke="${INK}" stroke-width="${i % 3 ? 3 : 6}"/>`); }
  C.raw(`<path d="M${K[0]},${K[1]}L${K[0] - 40},${K[1] - 50}M${K[0]},${K[1]}L${K[0] + 66},${K[1] + 10}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="${K[0]}" cy="${K[1]}" r="9" fill="${INK}"/>`);
  C.raw(`<circle cx="${K[0]}" cy="${K[1]}" r="100" fill="#d8eef8" opacity="0.5" stroke="#f0faff" stroke-width="4"/><path d="M${K[0] - 70},${K[1] - 50}L${K[0] - 10},${K[1] + 10}L${K[0] + 50},${K[1] - 20}M${K[0] - 10},${K[1] + 10}L${K[0] + 10},${K[1] + 80}" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.8"/>`);
  for (let i = 0; i < 7; i++) { const x = K[0] - 80 + i * 26; C.raw(`<path d="M${x - 6},${K[1] + 104 + Math.sin(i) * 6}L${x + 6},${K[1] + 104}L${x},${K[1] + 116 + ((i * 7) % 5) * 9}Z" fill="#e8f4fa" stroke="${INK}" stroke-width="2.5"/>`); }
  // the stair: treads round a central column, climbing a step at a time
  const N = [520, 0], ry = 0.36, r0 = 70, R = 560, h = 66, dA = -26 * Math.PI / 180, A0 = 118 * Math.PI / 180, base = 1080;
  const P = (r, a, i) => [N[0] + r * Math.cos(a), base - i * h + r * Math.sin(a) * ry];
  const steps = [];
  for (let i = 0; i < 11; i++) { const a0 = A0 + i * dA, a1 = a0 + dA; steps.push({ i, a0, a1, front: Math.sin((a0 + a1) / 2) > -0.05 }); }
  const drawStep = s => {
    const { i, a0, a1 } = s, arc = (r, from, to, k) => { const out = []; for (let j = 0; j <= 6; j++) { const a = from + (to - from) * j / 6; out.push(P(r, a, k)); } return out; };
    const tread = arc(R, a0, a1, i + 1).concat(arc(r0, a1, a0, i + 1));
    const fade = Math.max(0, 1 - i / 11);
    // the riser at the leading edge, where it faces us
    if (Math.cos(a0) < 0.3) { const q = [P(r0, a0, i + 1), P(R, a0, i + 1), P(R, a0, i), P(r0, a0, i)]; C.raw(`<path d="${poly(q)}" fill="#3a4048" stroke="${INK}" stroke-width="4"/>`); }
    // the outer edge's face, curving under the tread
    const ed = arc(R, a0, a1, i + 1).concat(arc(R, a1, a0, i).map(p => [p[0], p[1]]));
    if (Math.sin((a0 + a1) / 2) > 0) C.raw(`<path d="${poly(ed)}" fill="#2a3038" stroke="${INK}" stroke-width="3"/>`);
    C.raw(`<path d="${poly(tread)}" fill="${i < 6 ? '#c8d4dc' : '#a8b4bc'}" stroke="${INK}" stroke-width="4"/>`);
    C.raw(`<path d="${poly(arc(R, a0, a1, i + 1).concat([P(R - 30, a1, i + 1), P(R - 30, a0, i + 1)]))}" fill="#e8f4fa" opacity="0.6"/>`);
    // a bootprint pressed through the frost to the dark stone, sharp low down, faint by the top
    const am = (a0 + a1) / 2, rm = i % 2 ? 230 : 340, c = P(rm, am, i + 1), tg = [-Math.sin(am) * Math.sign(dA), Math.cos(am) * ry * Math.sign(dA)], ang = Math.atan2(tg[1], tg[0]) * 180 / Math.PI;
    const sc = 0.8 + 0.7 * (1 - i / 11), op = (0.95 * fade).toFixed(2);
    if (fade > 0.05) C.raw(`<g transform="translate(${f(c[0])},${f(c[1])}) rotate(${f(ang)}) scale(${f(sc)},${f(sc * 0.55)})" opacity="${op}"><ellipse cx="22" cy="0" rx="34" ry="20" fill="#3a3e44"/><ellipse cx="-34" cy="0" rx="20" ry="16" fill="#3a3e44"/><path d="M10,-12l0,24M24,-14l0,28M38,-12l0,24" stroke="#5a6068" stroke-width="4"/></g>`);
  };
  for (const s of steps.filter(s => !s.front).reverse()) drawStep(s);
  // the column the stair winds round
  C.raw(`<path d="M${N[0] - r0},-10L${N[0] - r0},${base}L${N[0] + r0},${base}L${N[0] + r0},-10Z" fill="#4a5058" stroke="${INK}" stroke-width="6"/><path d="M${N[0] + 20},-10L${N[0] + 20},${base}L${N[0] + r0},${base}L${N[0] + r0},-10Z" fill="#2a3036" opacity="0.8"/><path d="M${N[0] - r0 + 10},-10L${N[0] - r0 + 10},${base}" stroke="#a8b8c4" stroke-width="5" opacity="0.6"/>`);
  for (const s of steps.filter(s => s.front).reverse()) drawStep(s);
  // frost breathing off the steps, the cold light from above
  C.haze(700, 700, 1000, 300, '#e8f0f4', 0.2);
  C.lightPool(700, 300, 500, '#dce8f0', 0.25);
  C.safe('clock', K[0], K[1]);
  return C.svg();
};
