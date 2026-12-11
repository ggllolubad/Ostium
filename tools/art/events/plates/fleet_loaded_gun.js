'use strict';
// The Loaded Gun (Icebound Fleet): a cannon run out at an open gunport, primed; the gunner frozen white over it with the
// smouldering linstock held an inch from the touch-hole; through the port, another hull locked in the ice.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('fleet_loaded_gun', { room: 'fleet_ice', crop: { cx: 0.78, zoom: 1.6, cy: 0.42, dim: 0.8, blur: 1 }, light: '#e0e8ee' });
  // the gun deck all round the port: dark planking, the port's opening showing the ice and the other ship
  const PX0 = 640, PX1 = 1060, PY0 = 230, PY1 = 560;
  const wallD = `M-10,-10L1210,-10L1210,1090L-10,1090Z M${PX0},${PY0}L${PX1},${PY0}L${PX1},${PY1}L${PX0},${PY1}Z`;
  // through the port: grey sky, the far ship's hull dark against it, its gunports in a row, masts rising out of the top
  // of the opening, all locked in white ice
  C.raw(`<rect x="${PX0}" y="${PY0}" width="${PX1 - PX0}" height="${PY1 - PY0}" fill="#b8c4cc"/>`);
  C.raw(`<path d="M${PX0},${PY0 + 170}L${PX1},${PY0 + 150}L${PX1},${PY0 + 250}Q${(PX0 + PX1) / 2},${PY0 + 290} ${PX0},${PY0 + 250}Z" fill="#2a2420" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<rect x="${PX0 + 30 + i * 64}" y="${PY0 + 190 - i * 3}" width="26" height="22" fill="#0a0806" stroke="#5a5048" stroke-width="2"/>`);
  for (const x of [PX0 + 120, PX0 + 300]) C.raw(`<path d="M${x},${PY0 + 170}L${x - 6},${PY0 - 10}" stroke="${INK}" stroke-width="14"/><path d="M${x},${PY0 + 170}L${x - 6},${PY0 - 10}" stroke="#3a322c" stroke-width="8"/><path d="M${x - 70},${PY0 + 60}L${x + 60},${PY0 + 50}" stroke="${INK}" stroke-width="8"/>`);
  C.raw(`<path d="M${PX0},${PY0 + 250}Q${(PX0 + PX1) / 2},${PY0 + 230} ${PX1},${PY0 + 246}L${PX1},${PY1}L${PX0},${PY1}Z" fill="#e0eaee" stroke="${INK}" stroke-width="4"/>`);
  C.raw(`<path d="${wallD}" fill="#2a2018" fill-rule="evenodd"/>`);
  for (let y = -10; y < 1090; y += 70) if (y < PY0 || y > PY1) C.raw(`<path d="M-10,${y}L1210,${y + 6}" stroke="#120c08" stroke-width="4"/>`); else { C.raw(`<path d="M-10,${y}L${PX0},${y + 2}M${PX1},${y + 4}L1210,${y + 6}" stroke="#120c08" stroke-width="4"/>`); }
  for (const x of [120, 470, 1140]) C.cel(poly([[x - 26, -10], [x + 26, -10], [x + 26, 900], [x - 26, 900]]), '#3a2c20', { w: 5, shadow: T.shO([x + 6, 0]) });
  C.raw(`<path d="M${PX0 - 30},${PY0 - 30}L${PX1 + 30},${PY0 - 30}L${PX1 + 30},${PY1 + 30}L${PX0 - 30},${PY1 + 30}Z M${PX0},${PY0}L${PX1},${PY0}L${PX1},${PY1}L${PX0},${PY1}Z" fill="#4a3a2a" fill-rule="evenodd" stroke="${INK}" stroke-width="6"/>`);
  // the port lid hinged up above it
  C.cel(poly([[PX0 - 20, PY0 - 40], [PX1 + 20, PY0 - 40], [PX1 + 40, PY0 - 150], [PX0 - 10, PY0 - 140]]), '#3a2c20', { w: 6, rim: [-3, 3] });
  // cold light through the port onto the deck
  C.raw(`<path d="M${PX0},${PY1}L${PX1},${PY1}L1150,940L380,940Z" fill="#c8dce8" opacity="0.12"/>`);
  // frost on everything
  for (let i = 0; i < 60; i++) C.raw(`<circle cx="${f(C.r() * 1200)}" cy="${f(C.r() * 1080)}" r="${f(1 + C.r() * 3)}" fill="#e8f0f4" opacity="0.4"/>`);
  // the deck
  C.raw(`<path d="M-10,900L1210,880L1210,1090L-10,1090Z" fill="#1e1610" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 8; i++) C.raw(`<path d="M${-200 + i * 220},1090L${300 + i * 130},890" stroke="#0e0a06" stroke-width="3" opacity="0.8"/>`);
  // the carriage and the gun, run out at the port, its muzzle in the opening
  C.cel(poly([[340, 740], [800, 560], [810, 780], [360, 880]]), '#3a2c20', { w: 6, shadow: poly([[560, 500], [900, 500], [900, 900], [560, 900]]), rim: [-3, -3], rimCol: '#e0e8ee' });
  for (const [x, y] of [[420, 880], [730, 810]]) { C.cel(`M${x - 46},${y}a46,46 0 1,0 92,0a46,46 0 1,0 -92,0Z`, '#2e2218', { w: 6 }); C.raw(`<circle cx="${x}" cy="${y}" r="12" fill="#4a4642" stroke="${INK}" stroke-width="3"/>`); }
  const gun = smooth([[300, 700], [330, 640], [420, 620], [880, 470], [930, 462], [946, 500], [940, 540], [890, 548], [440, 720], [340, 742]], true, 0.4);
  C.cel(gun, '#2e2c2a', { w: 7, shadow: poly([[300, 690], [960, 500], [960, 600], [300, 800]]), rim: [-4, -5], rimCol: '#e0e8ee', rimW: 9 });
  for (const t of [0.25, 0.55, 0.85]) { const x = 360 + 560 * t, y = 690 - 220 * t; C.raw(`<path d="M${f(x)},${f(y - 50)}l${f(10)},${f(90)}" stroke="${INK}" stroke-width="12"/><path d="M${f(x)},${f(y - 50)}l${f(10)},${f(90)}" stroke="#4a4846" stroke-width="5"/>`); }
  C.raw(`<path d="M340,650C400,632 520,600 880,480" stroke="#e8f0f4" stroke-width="5" opacity="0.6" fill="none"/>`);
  // the vent, a little powder heaped on it
  const V = [420, 628];
  C.raw(`<ellipse cx="${V[0]}" cy="${V[1]}" rx="12" ry="6" fill="#0a0806"/><path d="M${V[0] - 10},${V[1] - 2}q10,-8 20,0" fill="#3a3632" stroke="${INK}" stroke-width="2"/>`);
  // the gunner, frozen white, bent over the breech with the linstock in both hands, its match an inch from the vent
  const frost = '#b4c0c8';
  const J = F.pose('bend', [170, 900], 640, { mod: { head: [-20, 10], ha: [-40, 10], el: [-20, 0] } });
  const L1 = [V[0] - 8, V[1] - 26], L0 = [J.ha[0][0] - 120, J.ha[0][1] + 110];
  C.raw(`<path d="M${f(L0[0])},${f(L0[1])}L${L1[0]},${L1[1]}" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M${f(L0[0])},${f(L0[1])}L${L1[0]},${L1[1]}" stroke="#7a6a58" stroke-width="10" stroke-linecap="round"/>`);
  F.fig(C, J, { top: frost, legs: '#8a96a0', robe: { hem: 0.45 }, cloak: { col: '#a8b4bc', len: 0.9 }, hood: false, hat: 'brim', hatCol: '#5a5450', hair: '#c8d0d6', skin: '#d0dae0', hands: ['grip', 'grip'], rimCol: '#ffffff' });
  for (let i = 0; i < 6; i++) { const p = [J.pelvis[0] - 60 + i * 26, J.pelvis[1] + 130 + (i % 2) * 8]; C.raw(`<path d="M${f(p[0] - 4)},${f(p[1])}L${f(p[0])},${f(p[1] + 18 + (i % 2) * 12)}L${f(p[0] + 4)},${f(p[1])}Z" fill="#eef6fa" stroke="${INK}" stroke-width="2"/>`); }
  // the match: a coil of slow-match at the staff's head, its end a live red coal, smoke curling off it
  C.raw(`<path d="M${L1[0] - 16},${L1[1] - 10}q20,-10 26,8q-4,14 -14,20" stroke="#3a2e22" stroke-width="8" fill="none"/>`);
  C.lightPool(L1[0] + 10, L1[1] + 16, 150, '#ff8a3a', 0.5); C.glow(L1[0] + 10, L1[1] + 16, 60, '#ff7a2a', 1);
  C.raw(`<circle cx="${L1[0] + 10}" cy="${L1[1] + 16}" r="11" fill="#ffcf80" stroke="#c8501a" stroke-width="4"/>`);
  T.smoke(C, [L1[0] + 10, L1[1] + 6], 220, { col: '#b8b4ac', op: 0.6, w: 3, n: 2 });
  C.safe('vent', V[0], V[1]);
  return C.svg();
};
