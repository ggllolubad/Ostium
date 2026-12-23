'use strict';
// Rough Cut (repair 2026-12-21). A leaning still-shed at night, rain beyond the open side. Close on him: he has swigged the raw green spirit and
// blows it out across a torch held up before his mouth -> it catches there and rolls out sick yellow-green -> over the foe's arms, thrown up before
// its hood. The filthy bottle is in his other fist. (Toxin and Fire.)
// Layers: shed, rain -> foe -> him -> bottle -> spray, torch, flame -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
const GR = ['#4a6a16', '#94b428', '#e4f070', '#fdffdc'];
module.exports = () => {
  const C = hy.card('al_rough_cut', { land: [640, 260] }), L = [620, 260], r = PV.rng11(5), lit = '#d8ec88';
  A.stillShed(C, {}); PV.halo(C, [680, 270], 460, 0.6, '#a8c040');
  const F = { spine: [[986, 690], [990, 560], [984, 440], [1000, 330], [1030, 282]], k: 1.16, face: -1, head: -4, L, lit, eyes: 'wide', seed: 8, glow: 0.22, nearTop: true, near: { el: [866, 430], wr: [838, 288], hand: 'open', sh: [948, 392] }, far: { el: [914, 300], wr: [884, 176], hand: 'open', sh: [990, 350] } };
  const o = { at: [170, 660], scale: 1.72, hide: ['flask', 'apron'] }, bp = { torso: 14, head: -6 }, R0 = A.fig(C, bp, o, {}), m = R0.mouth(), th = [m[0] + 118, m[1] + 6], gN = [th[0] + 6, th[1] + 150], gF = [606, 476], R = A.fig(C, bp, o, { n: gN, f: gF }); PV.log('al_rough_cut', `m ${m.map(Math.round)} dn ${R.dn} df ${R.df}`); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: '#e8f8a0' });
  // the bottle: thick green glass, half empty, scum up its side
  A.glassVessel(C, [gF[0] + 91, gF[1] + 158], -30, [[0, 40], [12, 46], [104, 46], [136, 28], [156, 17], [214, 15], [222, 21]], { tint: '#5a7a2c', far: '#141c08', rimDark: '#0a0e04', lite: '#e8ffb0', w: 4, inside: C2 => { C2.raw('<rect x="-60" y="-74" width="120" height="80" fill="#7a9a24" opacity="0.85"/>'); for (let i = 0; i < 30; i++) C2.raw(`<ellipse cx="${f((r() - 0.5) * 90)}" cy="${f(-20 - r() * 100)}" rx="${f(2 + r() * 8)}" ry="${f(2 + r() * 4)}" fill="#2a2c10" opacity="0.5"/>`); } }); R.top(['hand_f']);
  // out of his mouth as spray, into the torch, out of it as fire
  A.siftFan(C, [[m[0] + 6, m[1]], [m[0] + 50, m[1] + 2], [th[0], th[1]]], 6, 30, { seed: 4, n: 340, op: 0.4, puff: '#c8d870', cols: ['#e8f4a0', '#a8c040', '#f8ffd8'], big: 0.9, clump: 0.1 });
  { const st = [[0, GR[0], GR[1], GR[2], GR[3]], [1, '#5a7418', '#a8bc2c', '#ecf080', '#fdffdc']]; PV.halo(C, [760, 300], 300, 0.6, '#b8d838'); A.softGas(C, [[600, 200], [700, 170], [820, 150], [900, 60]], 40, 80, { seed: 8, n: 14, curls: 5, wisps: 5, op: 0.55, body: '#5a6a3a', shade: '#1c220e', lite: '#c8d888' });
    // the foe, solid against its light: far arm, body, near arm; then the fire over them, one body from the torch to its breast
    const SK = { col: '#0c0e07', rim: '#e4f49a', op: 1, hand: 'open', lw: 3.2 }; PV.sleeve(C, [1000, 352], [914, 300], [884, 176], 1.16, SK); PV.cloak(C, Object.assign({}, F, { near: undefined, far: undefined })); PV.sleeve(C, [964, 400], [862, 452], [822, 316], 1.16, SK);
    A.blazeAlong(C, [[612, 280], [700, 316], [790, 350], [872, 372]], 124, 62, { n: 15, seed: 13, lean: 86, spread: 44, stops: st }); A.blazeAlong(C, [[590, 268], [690, 300], [780, 330], [860, 352]], 205, 100, { n: 24, seed: 6, lean: 58, spread: 50, stops: st, grow: 1.35 }); A.blazeAlong(C, [[th[0] - 2, th[1] + 4], [540, 252], [620, 278]], 104, 42, { n: 14, seed: 9, lean: 70, spread: 34, stops: st }); }
  PV.fbar(C, [[gN[0] + 4, gN[1] + 120], [th[0] + 2, th[1] + 26]], 19, { pal: { base: '#5a4028', dark: '#160d06', lite: '#9a7648', edge: '#e8f0a0' }, t: 4, grain: 5, seed: 3 }); A.lathe(C, [th[0] + 2, th[1] + 48], [[0, 15], [14, 24], [44, 26], [56, 16]], { col: '#4a3a24', dark: '#0e0804', lite: '#c8b070', n: 24 }); PV.blaze(C, [th[0] + 4, th[1] + 6], 74, 24, 9, { char: false, seed: 5, lean: 26, cols: ['#a8561a', '#e2872c', '#ffd27a', '#fff3cc'] });
  PV.fleck(C, [720, 160], 3, [1, -0.6], 5); PV.fleck(C, [800, 370], 3, [1, 0.3], 5); PV.fleck(C, [600, 180], 2.4, [1, -0.5], 5); R.top(['hand_n']);
  return C.svg();
};
