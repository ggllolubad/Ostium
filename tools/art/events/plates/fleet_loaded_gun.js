'use strict';
// The Loaded Gun (Icebound Fleet): a cannon run out at an open gunport, primed; the gunner frozen white over it with the
// smouldering linstock held an inch from the touch-hole; through the port, another hull locked in the ice.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('fleet_loaded_gun', { room: 'fleet_ice', crop: { cx: 0.78, zoom: 1.6, cy: 0.42, dim: 0.8, blur: 1 }, light: '#e0e8ee' });
  // the gun deck all round the port: dark planking, the port's opening showing the ice and the other ship
  const PX0 = 640, PX1 = 1060, PY0 = 230, PY1 = 560;
  const wallD = `M-10,-10L1210,-10L1210,1090L-10,1090Z M${PX0},${PY0}L${PX1},${PY0}L${PX1},${PY1}L${PX0},${PY1}Z`;
  C.raw(`<path d="${wallD}" fill="#2a2018" fill-rule="evenodd"/>`);
  for (let y = -10; y < 1090; y += 70) if (y < PY0 || y > PY1) C.raw(`<path d="M-10,${y}L1210,${y + 6}" stroke="#120c08" stroke-width="4"/>`); else { C.raw(`<path d="M-10,${y}L${PX0},${y + 2}M${PX1},${y + 4}L1210,${y + 6}" stroke="#120c08" stroke-width="4"/>`); }
  for (const x of [120, 470, 1140]) C.cel(poly([[x - 26, -10], [x + 26, -10], [x + 26, 900], [x - 26, 900]]), '#3a2c20', { w: 5, shadow: T.shR([x + 6, 0]) });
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
  C.cel(poly([[360, 760], [760, 700], [770, 820], [360, 880]]), '#3a2c20', { w: 6, shadow: T.shR([560, 700]), rim: [-3, -3], rimCol: '#e0e8ee' });
  for (const [x, y] of [[420, 880], [700, 830]]) { C.cel(`M${x - 46},${y}a46,46 0 1,0 92,0a46,46 0 1,0 -92,0Z`, '#2e2218', { w: 6 }); C.raw(`<circle cx="${x}" cy="${y}" r="12" fill="#4a4642" stroke="${INK}" stroke-width="3"/>`); }
  const gun = smooth([[300, 700], [330, 640], [420, 620], [880, 470], [930, 462], [946, 500], [940, 540], [890, 548], [440, 720], [340, 742]], true, 0.4);
  C.cel(gun, '#2e2c2a', { w: 7, shadow: poly([[300, 690], [960, 500], [960, 600], [300, 800]]), rim: [-4, -5], rimCol: '#e0e8ee', rimW: 9 });
  for (const t of [0.25, 0.55, 0.85]) { const x = 360 + 560 * t, y = 690 - 220 * t; C.raw(`<path d="M${f(x)},${f(y - 50)}l${f(10)},${f(90)}" stroke="${INK}" stroke-width="12"/><path d="M${f(x)},${f(y - 50)}l${f(10)},${f(90)}" stroke="#4a4846" stroke-width="5"/>`); }
  C.raw(`<path d="M340,650C400,632 520,600 880,480" stroke="#e8f0f4" stroke-width="5" opacity="0.6" fill="none"/>`);
  // the vent, a little powder heaped on it
  const V = [420, 628];
  C.raw(`<ellipse cx="${V[0]}" cy="${V[1]}" rx="12" ry="6" fill="#0a0806"/><path d="M${V[0] - 10},${V[1] - 2}q10,-8 20,0" fill="#3a3632" stroke="${INK}" stroke-width="2"/>`);
  // the gunner, frozen white, bent over the breech, the linstock held out with its match just short of the vent
  const G = [230, 900];
  C.cel(smooth([[G[0] - 100, G[1]], [G[0] - 120, G[1] - 200], [G[0] - 70, G[1] - 360], [G[0] + 40, G[1] - 420], [G[0] + 130, G[1] - 380], [G[0] + 120, G[1] - 250], [G[0] + 60, G[1] - 140], [G[0] + 60, G[1]]], true, 0.6), '#a8b4bc', { w: 6, shadow: T.shR([G[0] + 20, G[1] - 400]), rim: [4, -4], rimCol: '#ffffff', rimW: 8 });
  const head = [G[0] + 110, G[1] - 430];
  T.hood(C, head, 110, { col: '#b8c4cc', turn: 1, tilt: 30 });
  C.raw(`<path d="M${head[0] - 70},${head[1] - 30}q70,-40 140,0" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${head[0] - 70},${head[1] - 30}q70,-40 140,0" stroke="#5a5450" stroke-width="7" fill="none"/>`);
  // the linstock: a staff with the slow-match wound at its head, smouldering
  const L0 = [G[0] - 40, G[1] - 80], L1 = [V[0] - 12, V[1] - 44];
  T.arm(C, [G[0] + 70, G[1] - 340], [G[0] + 100, G[1] - 220], { el: [G[0] + 120, G[1] - 280], w: 46, col: '#b0bcc4', skin: '#c8d4dc', fist: true });
  C.raw(`<path d="M${L0[0]},${L0[1]}L${L1[0]},${L1[1]}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${L0[0]},${L0[1]}L${L1[0]},${L1[1]}" stroke="#6a5a48" stroke-width="9" stroke-linecap="round"/>`);
  C.raw(`<path d="M${L1[0] - 8},${L1[1] - 4}q14,-4 16,10q-2,12 -10,16" stroke="#3a2e22" stroke-width="7" fill="none"/>`);
  C.glow(L1[0] + 6, L1[1] + 22, 36, '#ff7a2a', 1); C.raw(`<circle cx="${L1[0] + 6}" cy="${L1[1] + 22}" r="6" fill="#ffb060"/>`);
  T.smoke(C, [L1[0] + 6, L1[1] + 16], 200, { col: '#a8a49c', op: 0.6, w: 3 });
  T.arm(C, [G[0] + 40, G[1] - 300], [G[0] + 140, G[1] - 170], { el: [G[0] + 70, G[1] - 200], w: 46, col: '#b0bcc4', skin: '#c8d4dc', fist: true });
  // rime on him: icicles from his arms and hat
  for (let i = 0; i < 7; i++) { const x = G[0] - 40 + i * 30, y = G[1] - 150 + (i % 3) * 20; C.raw(`<path d="M${x - 5},${y}L${x},${y + 24 + (i % 2) * 14}L${x + 5},${y}Z" fill="#e8f4fa" stroke="${INK}" stroke-width="2"/>`); }
  C.safe('vent', V[0], V[1]);
  return C.svg();
};
