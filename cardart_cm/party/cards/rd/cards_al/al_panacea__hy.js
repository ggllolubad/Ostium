'use strict';
// Panacea (B+ pass 2026-12-22). A lord's feast by candlelight. The duelist has been handed a poisoned cup; he reaches over the table and dips the tip of a long unicorn's horn in it -> where the horn touches, the green
// goes out of the wine in a widening ring -> the last of it lifts off as a thin breath. Layers: hall -> duelist -> him -> table, dishes -> cup, drink -> breath -> horn -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { line } = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_panacea', { land: [590, 420] }); A3.feastHall(C); const lit = '#ffd48c';
  const CP = [600, 540], W = 92, H = 150, cg = { c: [CP[0], CP[1] - H] }, tip = [CP[0] - 6, CP[1] - H + 14];
  const od = { cls: 'duelist', at: [900, 604], scale: 1.36, mirror: true, hide: ['rapier', 'dagger'] }, D = A.fig(C, { torso: -4, head: 4 }, od, { n: [CP[0] + W * 1.42, CP[1] - H * 0.64], f: [1000, 470] }); PV.log('al_pan', `D dn ${D.dn} head ${D.bbox('head').map(Math.round)}`); K.lit(C, () => D.draw(), { dx: -7, dy: 4, rim: lit });
  const HT = [432, 170], o = { at: [196, 590], scale: 1.36, hide: ['flask'] }, R = A.fig(C, { torso: 10, head: 14 }, o, { f: [470, 226], n: [300, 420] }); PV.log('al_pan', `R dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  A3.feastTable(C, 450, 572);
  A3.candleBranch(C, [748, 474], 0.86); A3.loaf(C, [104, 500], 62); A3.fowlDish(C, [262, 526], 0.98); A3.fruitBowl(C, [1012, 544], 0.95);
  const fill = (C2, c, a, b) => { const el = (k, fl, x = '') => C.raw(`<ellipse cx="${f(c[0] - 6 * (1 - k))}" cy="${f(c[1])}" rx="${f(a * k)}" ry="${f(b * k)}" fill="${fl}" ${x}/>`); el(1, '#4e8a24', 'stroke="#1c2c0c" stroke-width="3"'); el(0.9, '#6fae30'); el(0.62, '#e8f0a0'); el(0.55, '#f0c878'); el(0.36, '#fae0a4'); };
  A3.pewterCup(C, CP, W, H, { fill });
  A3.unicornHorn(C, HT, tip, 40); R.top(['hand_f']); D.top(['upperarm_n', 'forearm_n', 'hand_n']);
  A3.gasMass(C, [A.ribD([[620, 392], [650, 340], [628, 280], [664, 216]], [16, 22, 15, 3], 30, 0.3, 4)], { body: '#8fc03c', shade: '#3c5c18', lite: '#e8fca0', seed: 6, tear: 16, thin: 0.42, deep: 8, fx: 0.015, fy: 0.018, op: 0.85 });
  return C.svg();
};
