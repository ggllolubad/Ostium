'use strict';
// The Last Canary (Sulphur Pits): a small wire cage hung from a beam in the drift, the canary inside still alive,
// throat lifted in song; low along the floor the yellow gas creeps toward it but has not reached it yet.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('canary_cage', { room: 'pits_shaft', crop: { cx: 0.5, zoom: 1.5, cy: 0.45, dim: 0.45 }, light: '#ffd890' });
  // the timbered drift: a beam across the top, props at the sides
  C.cel(poly([[-10, 80], [1210, 60], [1210, 140], [-10, 160]]), '#3a2a1c', { w: 6, rim: [-3, 3] });
  for (const x of [120, 1080]) C.cel(poly([[x - 36, 120], [x + 36, 120], [x + 40, 1090], [x - 40, 1090]]), '#3a2a1c', { w: 6, shadow: T.shR([x + 6, 120]) });
  C.floor(900, '#1e1810');
  // the gas: yellow-green, heavy, low along the floor and reaching up toward the cage, not yet there
  T.puffs(C, 200, 1040, 120, 220, { col: '#c8c060', op: 0.5, n: 10, drift: 300 });
  T.puffs(C, 1000, 1050, 110, 220, { col: '#b8b050', op: 0.5, n: 10, drift: -260 });
  C.haze(600, 980, 1300, 220, '#c8c060', 0.45);
  // the cage on its chain from the beam
  const K = [600, 500];
  T.chain(C, [K[0], 130], [K[0], 360], { step: 20, w: 5, col: '#5a5450' });
  C.raw(`<g transform="translate(600 500) scale(1.55) translate(-600 -500) translate(0 60)">`);
  C.lightPool(K[0], K[1], 260, '#ffd890', 0.35);
  C.raw(`<ellipse cx="${K[0]}" cy="${K[1] + 120}" rx="140" ry="30" fill="#3a2a1c" stroke="${INK}" stroke-width="6"/>`);
  // the canary on its perch, yellow, head back, beak open in song
  C.raw(`<path d="M${K[0] - 100},${K[1] + 30}L${K[0] + 100},${K[1] + 30}" stroke="${INK}" stroke-width="10"/><path d="M${K[0] - 100},${K[1] + 30}L${K[0] + 100},${K[1] + 30}" stroke="#6a5038" stroke-width="5"/>`);
  const B = [K[0] - 10, K[1] - 10];
  C.cel(smooth([[B[0] - 50, B[1] + 20], [B[0] - 30, B[1] - 20], [B[0] + 20, B[1] - 26], [B[0] + 46, B[1] + 6], [B[0] + 30, B[1] + 36], [B[0] - 40, B[1] + 40]], true, 0.6), '#e8c838', { w: 5, shadow: T.shR([B[0] + 6, B[1] - 26]), rim: [-3, -3] });
  C.cel(poly([[B[0] - 46, B[1] + 20], [B[0] - 100, B[1] + 40], [B[0] - 92, B[1] + 56], [B[0] - 40, B[1] + 38]]), '#c8a828', { w: 4.5 });
  C.cel(`M${B[0] + 14},${B[1] - 40}a26,24 0 1,0 52,0a26,24 0 1,0 -52,0Z`, '#f0d040', { w: 5 });
  C.raw(`<path d="M${B[0] + 62},${B[1] - 52}l26,-12l-22,6l22,6l-26,0Z" fill="#d89030" stroke="${INK}" stroke-width="3"/>`);
  for (const dx of [-10, 10]) C.raw(`<path d="M${B[0] + dx},${B[1] + 38}l0,10" stroke="${INK}" stroke-width="4"/>`);
  // the song: a few small notes of breath rising
  for (let i = 0; i < 3; i++) C.raw(`<path d="M${B[0] + 90 + i * 30},${B[1] - 70 - i * 40}q10,-14 20,0" stroke="#fff4c8" stroke-width="3" fill="none" opacity="${0.7 - i * 0.2}"/>`);
  // the cage's wires over the bird
  let wires = ''; for (let i = 0; i <= 12; i++) { const x = K[0] - 130 + i * (260 / 12), bow = Math.cos((i / 12) * Math.PI) * 30; wires += `M${f(x)},${K[1] + 120}C${f(x)},${K[1] - 40} ${f(K[0] + bow * 0.2)},${K[1] - 150} ${K[0]},${K[1] - 150}`; }
  C.raw(`<path d="${wires}" stroke="${INK}" stroke-width="5" fill="none"/><path d="${wires}" stroke="#8a8478" stroke-width="2.4" fill="none"/>`);
  C.raw(`<ellipse cx="${K[0]}" cy="${K[1] + 40}" rx="134" ry="26" fill="none" stroke="${INK}" stroke-width="6"/><ellipse cx="${K[0]}" cy="${K[1] + 40}" rx="134" ry="26" fill="none" stroke="#8a8478" stroke-width="3"/>`);
  C.raw('</g>');
  C.safe('canary', B[0], B[1]);
  return C.svg();
};
