'use strict';
// Magnum Opus (B+ pass 2026-12-22). An attic at night. The great chest stands open before him, crammed to the lid: flasks, rolls, a mortar, tongs, bundles bedded in straw -> with both hands he lifts one vessel
// out of it, and its gold light falls on his face, the lid and the rafters. Layers: attic -> chest's lid and inside -> him -> contents -> chest's front -> the vessel -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_magnum_opus', { land: [600, 230] }), G = [644, 214], c = A3.attic(C, { L: [0.38, 1.22, 1.5] }); PV.halo(C, G, 520, 0.75, '#ffc860');
  A3.chest(C, c, { part: 'back' });
  const o = { at: [350, 486], scale: 1.26, hide: ['flask'] }, R = M4.man(C, { torso: 10, head: 14 }, { ...o, fore: [1, 1.2], lit: { dx: 6, dy: 2, rim: '#ffd884' } }, { n: { to: [640, 308], hand: 'under', turn: 2 }, f: { to: [640, 174], hand: 'clasp', span: 1.2, front: true, fore: [0.78, 1.02] } }); R.put();
  // crammed: back row, then the front row, straw over the lip
  E3.hay(C, [[505, 424], [530, 362], [640, 350], [780, 348], [850, 372], [985, 414], [990, 440], [500, 440]], { L: G, seed: 4, n: 420, col: '#a07c3a', lite: '#ffe49a' });
  A3.roll(C, [868, 420], [810, 262], 34); A3.roll(C, [820, 420], [772, 278], 30, { col: '#b8a070', tie: '#2c4a5a' });
  const JG = { e: 0.2, lx: -1, w: 4 }; A.lathe(C, [700, 398], [[0, 30], [20, 40], [62, 40], [84, 22], [100, 15], [112, 20]], { ...JG, col: '#8c6a4a', dark: '#1e1209', lite: '#f0c890' }); A.lathe(C, [700, 288], [[0, 13], [16, 15]], { ...JG, col: '#b08050', dark: '#2a180c', lite: '#f0cc98' });
  A2.bigFlask(C, [520, 410], -8, 0.98, '#3f7a4c', { shape: 0, level: 0.75 });
  A3.waterSkin(C, [924, 446], [880, 282], 45, { col: '#7a4a30' }); A.lathe(C, [879, 280], [[0, 12], [15, 14]], { e: 0.2, lx: -1, w: 3.6, col: '#b08050', dark: '#2a180c', lite: '#f0cc98' });
  A2.bigFlask(C, [768, 424], 5, 1.12, '#a03226', { shape: 1, level: 0.8 }); 
  A.lathe(C, [640, 430], [[0, 40], [26, 47], [64, 47], [92, 40]], { ...JG, col: '#7a5230', dark: '#1c1008', lite: '#e0a868', top: 'flat' }); for (const h of [16, 74]) { const L2 = A.lathe(new (require('../kit').Card)('x', { back: false }), [640, 430], [[0, 40], [26, 47], [64, 47], [92, 40]], { ...JG, draw: false }).ring(h); C.raw(`<path d="${A2.PL(L2, false)}" stroke="${INK}" stroke-width="12" fill="none"/><path d="${A2.PL(L2, false)}" stroke="#8a8078" stroke-width="7" fill="none"/>`); }
  for (const [z, k] of [[7, INK], [3.6, '#d8c8a0']]) C.raw(`<path d="M640,338q4,-20 18,-22t22,-14" stroke="${k}" stroke-width="${z}" fill="none" stroke-linecap="round"/>`);
  { const I = { col: '#6e6862', dark: '#141210', lite: '#f0d8b0', w: 3.4 }; A.tube(C, [[962, 440], [968, 350], [958, 286]], 12, 10, I); A.tube(C, [[940, 440], [956, 356], [980, 288]], 12, 10, I); PV.rivet(C, [960, 366], 6, '#c8b8a0'); }
  A2.bigFlask(C, [842, 436], -4, 0.86, '#3a6a94', { shape: 2, level: 0.8 });
  A3.chest(C, c, { part: 'front' }); { const r = PV.rng11(8); let a = '', b = ''; for (let i = 0; i < 64; i++) { const u = r(), x = 492 + [40, 118, 250, 330, 480][Math.floor(r() * 5)] + (u - 0.5) * 74, y = 420 + r() * 6, l = 14 + r() * 42, d = `M${f(x)},${f(y - 4)}q${f((r() - 0.5) * 24)},${f(4 + r() * 6)} ${f((r() - 0.5) * 40)},${f(l * 0.7)}`; a += d; if (r() < 0.6) b += d; } C.raw(`<path d="${a}" stroke="#2a1c0a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${a}" stroke="#a8843e" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="${b}" stroke="#ffe8a8" stroke-width="1.3" fill="none" stroke-linecap="round"/>`); }
  PV.halo(C, G, 210, 0.75, '#ffd060');
  A2.bigFlask(C, [644, 292], 4, 1.6, '#f0a828', { shape: 0, level: 0.8 }); 
  { const id = 'gl' + C.id_(); C.def(`<radialGradient id="${id}"><stop offset="0" stop-color="#fffbe0"/><stop offset="0.4" stop-color="#ffe07c" stop-opacity="0.95"/><stop offset="0.8" stop-color="#ffb030" stop-opacity="0.55"/><stop offset="1" stop-color="#ff9a20" stop-opacity="0"/></radialGradient>`); C.raw(`<ellipse cx="648" cy="248" rx="50" ry="44" fill="url(#${id})"/>`); for (const [x, y, z] of [[630, 262, 4], [658, 236, 5], [646, 276, 3], [672, 258, 3.4], [636, 230, 3]]) C.raw(`<circle cx="${x}" cy="${y}" r="${z}" fill="#fffef0" opacity="0.9"/>`); R.put({ arms: true }); PV.halo(C, [520, 170], 86, 0.4, '#ffd884'); }
  return C.svg();
};
