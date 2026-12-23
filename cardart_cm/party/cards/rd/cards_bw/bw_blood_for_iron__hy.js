'use strict';
// Tempering (repair 2026-12-22). A smithy, the forge burning under its brick hood: he lowers a cherry-red breastplate on long tongs into a
// stone trough of dark blood -> half in, the metal goes black from the line up -> steam bursts off the surface. Anchor: the trough's surface.
// Layers: wall, forge, anvil -> trough's back rim and blood -> him, far rein -> breastplate (clipped at the line) -> line, froth, steam -> trough front -> fists.
const K = require('../r2kit'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K, D = W.D, mix = W.mix;
module.exports = () => {
  const C = hy.card('bw_blood_for_iron', { land: [900, 300] }), r = PV.rng11(9);
  PV.stoneRoom(C, { floorY: 474, L: [900, 300], R: 640, warm: '#8a5638', cold: '#17110f', floorWarm: '#74482c' });
  // the forge: a brick hearth breast high, coals, a tapering hood
  const brick = (P, rows, base) => { const id = 'bk' + C.id_(); C.def(`<clipPath id="${id}"><path d="${D(P)}"/></clipPath>`); C.raw(`<path d="${D(P)}" fill="${base}" stroke="${INK}" stroke-width="5"/><g clip-path="url(#${id})">`); const ys = P.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys); for (let y = y0, j = 0; y < y1; y += rows, j++) for (let x = 760 + (j % 2) * 30; x < 1140; x += 60) { const l = Math.max(0, 1 - Math.hypot(x - 960, y - 330) / 330); C.raw(`<rect x="${f(x + 1.5 + r() * 2)}" y="${f(y + 1.5)}" width="${f(56 + r() * 2)}" height="${rows - 3}" rx="3" fill="${mix(mix('#4a2c22', '#1c1210', r() * 0.7), '#d07a40', l * 0.5)}"/>`); } C.raw('</g>'); };
  brick([[872, -10], [1140, -10], [1140, 214], [806, 214]], 26, '#140c0a');
  C.raw(`<rect x="826" y="214" width="320" height="150" fill="#1a0a06"/>`); PV.halo(C, [980, 330], 260, 0.9, '#ff8a30');
  PV.flames(C, [[880, 60, -84, 20], [930, 92, -96, 24], [985, 104, -86, 28], [1040, 84, -98, 24], [1086, 60, -88, 20]].map(([x, L, a, w], i) => ({ b: [x, 352], a, L, w, s: i % 2 ? 6 : -6, ph: i })), {}); PV.coalBed(C, [980, 354], 150, 22, { seed: 5, size: 17 });
  C.raw(`<path d="M800,214H1140V236H796Z" fill="#4a3426" stroke="${INK}" stroke-width="5"/><path d="M800,216H1140" stroke="#e8a868" stroke-width="3" opacity="0.7"/>`);
  brick([[826, 366], [1140, 366], [1140, 486], [826, 486]], 26, '#140c0a'); C.raw(`<path d="M812,356H1140V376H812Z" fill="#5a3e2c" stroke="${INK}" stroke-width="5"/><path d="M814,358H1140" stroke="#ffbf7a" stroke-width="3" opacity="0.8"/>`);
  W.anvil(C, [1040, 596], 0.86, -1);
  // the trough
  const back = [[548, 396], [918, 396]], fr = [[484, 506], [976, 506]], bl = [[572, 410], [896, 410], [944, 497], [518, 497]], yl = 440;
  C.raw(`<ellipse cx="730" cy="604" rx="290" ry="20" fill="#000" opacity="0.65" filter="url(#soft)"/>`);
  C.raw(`<path d="${D([back[0], back[1], fr[1], fr[0]])}" fill="#8a7a68" stroke="${INK}" stroke-width="5"/><path d="${D([[566, 405], [902, 405], [950, 500], [512, 500]])}" fill="#1a0c0a" stroke="${INK}" stroke-width="4"/>`);
  const gb = 'gb' + C.id_(); C.def(`<radialGradient id="${gb}" gradientUnits="userSpaceOnUse" cx="720" cy="448" r="190" gradientTransform="translate(0,336) scale(1,0.25)"><stop offset="0" stop-color="#f0602e"/><stop offset="0.35" stop-color="#b42a20"/><stop offset="1" stop-color="#6e1216"/></radialGradient>`); C.raw(`<path d="${D(bl)}" fill="url(#${gb})"/>`);
  // him
  const c0 = [728, 366], jaw = [712, 234], pv0 = [584, 224], gN = [392, 280], gF = [482, 252];
  const R = W.him(C, { torso: 20, head: 6 }, { at: [232, 334], scale: 0.94, feet: { n: [110, 556], f: [322, 556] }, lit: { dx: -1.6, dy: 1.6, rim: '#8e8672' } }, { n: { to: gN, grip: -16, len: 1.35, bend: 1 }, f: { to: gF, grip: -16, bend: 1, len: 1.5 } });
  R.shadow(602); R.draw(); F5.noGlow(C, () => R.draw());
  PV.steamJet(C, [[760, 440], [790, 300], [770, 160], [810, -10]], 120, 170, { seed: 6, op: 0.42, col: '#f0d8c4', cool: '#a08078', hot: '#ffc090' });
  C.raw(`<path d="${D(bl)}" fill="url(#${gb})"/><path d="M600,486q60,-6 120,0M790,478q50,-5 96,0M560,468q30,-4 52,0" stroke="#ffb090" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>`);
  // the breastplate hangs from the jaws; what is under the blood is not seen
  const IR = { col: '#57504a', dark: '#141110', lite: '#d8c0a0', lx: 1, bounce: '#ff8a40', w: 3 };
  const TG = [[[[318, 306], gN, gF, pv0, [606, 194], [636, 178], [672, 186]], 12, 10], [[[322, 318], [gN[0] + 4, gN[1] + 9], [gF[0] + 3, gF[1] + 8], pv0, [614, 236], [646, 232], [676, 212]], 12, 9]]; A.tube(C, ...TG[0], IR);
  PV.halo(C, [c0[0], c0[1] - 70], 230, 0.75, '#ff5a28');
  const cl = 'cl' + C.id_(); C.def(`<clipPath id="${cl}"><path d="M0,0H1120V${yl}H846Q720,${yl + 16} 600,${yl}H0Z"/></clipPath>`); C.raw(`<g clip-path="url(#${cl})">`);
  W.breastplate(C, c0, 21, 1.18, { sy: 0.9, heat: [[0, '#ffa45c'], [0.18, '#ff6a34'], [0.36, '#e23a1e'], [0.5, '#9a2014'], [0.64, '#331410'], [1, '#17100f']], lite: '#ffd0a0', dark: '#2a0806', inside: '#8a2410' }); C.raw('</g>');
  A.tube(C, [[322, 318], [gN[0] + 4, gN[1] + 9], [gF[0] + 3, gF[1] + 8], pv0, [614, 236], [646, 232], [676, 212]], 12, 9, IR); C.raw(`<circle cx="${pv0[0]}" cy="${pv0[1] + 2}" r="10" fill="#6a625a" stroke="${INK}" stroke-width="3"/><circle cx="${pv0[0] - 3}" cy="${pv0[1] - 1}" r="3" fill="#ffe0b0"/>`);
  // where it goes in: the blood boils up round it and climbs a little
  const ring = [], rin = []; for (let i = 0; i <= 26; i++) { const t = i / 26, x = 592 + 262 * t, y = yl + 16 * Math.sin(Math.PI * t) - 1; ring.push([x, y - 3 - 4 - 3 * Math.sin(i * 0.9 + 1) - r() * 3]); rin.unshift([x + (t - 0.5) * 26, y + 9 + r() * 5]); }
  C.raw(`<path d="${smooth([...ring, ...rin], true, 0.8)}" fill="#7a1216" stroke="#22060a" stroke-width="3"/><path d="${smooth(ring.map(q => [q[0], q[1] + 5]), false, 0.8)}" stroke="#ff9a78" stroke-width="2.6" fill="none" opacity="0.75"/>`);
  for (let i = 0; i < 15; i++) { const t = r(), x = 580 + 280 * t, y = yl + 13 * Math.sin(Math.PI * t) + 6 + r() * 6, z = 3 + r() * r() * 9; C.raw(`<path d="M${f(x - z)},${f(y)}A${f(z)},${f(z * 0.9)} 0 0 1 ${f(x + z)},${f(y)}Z" fill="#a4241e" stroke="#2a0608" stroke-width="1.8"/><path d="M${f(x - z * 0.55)},${f(y - z * 0.45)}q${f(z * 0.3)},${f(-z * 0.25)} ${f(z * 0.6)},${f(-z * 0.2)}" stroke="#ffc8a8" stroke-width="1.6" fill="none"/>`); }
  for (const [rx, op] of [[158, 0.6], [188, 0.45], [222, 0.3]]) C.raw(`<path d="M${720 - rx},${yl + 2}Q720,${yl + 32 + (rx - 158) * 0.5} ${720 + rx},${yl + 2}" stroke="#ff9a78" stroke-width="2.4" fill="none" opacity="${op}"/>`);
  // steam
  PV.steamJet(C, [[590, 440], [598, 392], [640, 120], [650, 40], [640, -20]], 14, 60, { seed: 4, op: 0.3, col: '#f4e2d4', cool: '#a08880', hot: '#ffd8b8' });
  PV.steamJet(C, [[872, 440], [916, 384], [914, 300], [890, 190], [926, 50]], 22, 96, { seed: 8, op: 0.5, col: '#f4e2d4', cool: '#a08880', hot: '#ffd8b8' });
  for (const [q, w0, w1, sd] of [[[[856, 440], [910, 420], [960, 420], [1030, 370]], 16, 60, 9]]) PV.steamJet(C, q, w0, w1, { seed: sd, op: 0.34, col: '#f8e8dc', cool: '#a88e84', hot: '#ffe0c4' });
  // the tongs and both fists over all of it, clear and inked: the lower arm of the tongs, his far hand, his near hand
  F5.inked(C, () => R.top('f', ['fore'])); for (const q of TG) A.tube(C, q[0], q[1], q[2], IR); C.raw(`<circle cx="${pv0[0]}" cy="${pv0[1] + 2}" r="10" fill="#6a625a" stroke="${INK}" stroke-width="3"/><circle cx="${pv0[0] - 3}" cy="${pv0[1] - 1}" r="3" fill="#ffe0b0"/>`); F5.inked(C, () => R.top('f', ['hand'])); F5.inked(C, () => R.top('n', null)); F5.inked(C, () => R.only(['head']));
  // the trough's front, thick stone, blood slopped over the lip
  const F = [[484, 506], [976, 506], [956, 606], [504, 606]], fg = 'fg' + C.id_(); C.def(`<linearGradient id="${fg}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#4e443c"/><stop offset="0.5" stop-color="#7a6452"/><stop offset="1" stop-color="#8e6a4a"/></linearGradient><clipPath id="${fg}c"><path d="${D(F)}"/></clipPath>`);
  C.raw(`<path d="${D([[484, 506], [512, 498], [950, 498], [976, 506]])}" fill="#c09a74"/><path d="${D(F)}" fill="url(#${fg})" stroke="${INK}" stroke-width="5"/><path d="M486,508H974" stroke="#ffd0a0" stroke-width="4" opacity="0.75"/><g clip-path="url(#${fg}c)">`);
  for (let i = 0; i < 90; i++) { const x = 500 + r() * 460, y = 514 + r() * 90; C.raw(`<path d="M${f(x)},${f(y)}l${f(8 + r() * 12)},${f(-4 - r() * 8)}" stroke="${r() < 0.5 ? '#2c2420' : '#b89878'}" stroke-width="${f(1.5 + r() * 1.6)}" opacity="0.5"/>`); } C.raw(`<rect x="480" y="572" width="500" height="40" fill="#000" opacity="0.4" filter="url(#soft)"/></g>`);
  for (const [x, L, w] of [[600, 48, 7], [622, 30, 5], [822, 66, 8], [846, 40, 5], [716, 24, 5]]) { C.raw(`<path d="M${x - w * 2.4},498Q${x},516 ${x + w * 2.4},498Z" fill="#7a1418"/>`); PV.bleed(C, [x, 504], L, w, x); }
  return C.svg();
};
