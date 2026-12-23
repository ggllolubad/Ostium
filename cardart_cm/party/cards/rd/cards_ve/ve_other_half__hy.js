'use strict';
// Diptych. In a merchant's counting room he snaps open a painted panel of two leaves on the table: in the left leaf a painted foe stands in painted flames, and the real foe before it burns in just that shape.
// Anchor: the panel; the foe is drawn twice by one function, so the shapes agree. Layers: room -> foe (fire, foe, fire) -> table -> panel -> him, hands on the right leaf.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K;
// the burning foe, feet at (300, 560) of its own frame, 430 tall, facing right: axe swung up behind it, the other arm thrown out
const O = [300, 560], burning = (C, lit, real) => { const [x, y] = O, bl = (a, b, c, h, n, seed) => C6.blaze(C, x + a, x + b, y + c, h, { n, seed }); const fire = () => { bl(-88, -14, -300, 150, 5, 4); bl(10, 84, -276, 120, 4, 7); bl(-112, 108, -4, 230, 8, 9); bl(96, 150, -262, 92, 4, 12); }; if (real) B.noWash(C, fire, 60, 0.5); else fire();
  const F = B.foe(C, O, 430, 1, { bend: [-6, -2, 0, -4, -14], head: -10, L: [x + 60, y - 300], lit, eyes: 'wide', seed: 5, far: null }); V.axe(C, F, F.sh(-1), [x - 118, y - 330], [x - 128, y - 420], -78, 76, 68, 1, 56, 13); V.foeArm(C, F, F.sh(1), [x + 78, y - 226], [x + 128, y - 266], { open: true }, 0.68);
  B.noWash(C, () => { bl(-72, -34, -150, 90, 3, 15); bl(20, 62, -96, 100, 3, 18); bl(-90, 84, 8, 84, 7, 21); }, 30, 0.4); };
module.exports = () => { const C = hy.card('ve_other_half', { land: [250, 300] }), lit = '#ffb868', G = H.countingRoom(C, {});
  PV.halo(C, [214, 360], 330, 0.6, '#ff9438'); V.shade(C, 214, 600, 130, 14, 0.6); C.g('translate(-112,4) scale(1.06)', () => burning(C, lit, true));
  H.countTable(C, G.ty, 440); 
  const lt = { dx: 4, rim: '#e4b878' }, R = M.monk(C, { torso: 6, head: 6 }, { at: [1014, 452], scale: 1.06, mirror: true, lit: lt }, { n: { to: [822, 398], open: true, view: 'back', point: 182, flip: false, thumb: [-0.9, 0.5], curls: [0.4, 0.44, 0.5, 0.56], bend: 1, drop: 44 }, f: { to: [766, 128], grip: -176, bend: 1, drop: 34, len: 1.06 } });
  C6.inked(C, () => R.farArm(), { k: 1.02, tint: [1.05, 1, 0.92], w: 4 });
  const H0 = [664, 128], H1 = [664, 462], A0 = [440, 84], A1 = [452, 520], B0 = [812, 104], B1 = [806, 500]; V.shade(C, 620, 512, 210, 12, 0.6);
  H.diptych(C, H0, H1, A0, A1, B0, B1, () => { C.raw(`<rect width="200" height="300" fill="${H.grad(C, [[0, '#d8a840'], [0.6, '#f4d070'], [1, '#a87428']], { y1: 0, y2: 300 })}"/>`); for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) C.raw(`<circle cx="${i * 25 + (j % 2) * 12}" cy="${j * 20}" r="2.2" fill="#8c5c1c" opacity="0.5"/>`); H.P(C, 'M0,268H200V300H0Z', '#4c5c34'); H.asPaint(C, () => C.g('translate(-48,14) scale(0.46)', () => burning(C, '#f0b060', false))); H.crackle(C, 200, 300, 34, 5); },
    () => { C.raw(`<rect width="200" height="300" fill="${H.grad(C, [[0, '#24486c'], [1, '#5c88a0']], { y1: 0, y2: 300 })}"/>`); H.P(C, 'M0,262Q100,244 200,262V300H0Z', '#4c6438'); for (let i = 0; i < 16; i++) C.raw(`<path d="M${12 + (i * 47) % 190},${14 + (i * 31) % 120}l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2Z" fill="#f0cc6c"/>`); H.asPaint(C, () => { const R2 = M.monk(C, { torso: 4, head: 2 }, { at: [112, 160], scale: 0.4, mirror: true, lit: { rim: '#fff0c0' } }, { f: { to: [44, 104], open: true, view: 'palm', point: 250, bend: 1 }, n: { to: [84, 142], open: true, view: 'back', point: 190, bend: 1 } }); R2.draw(); }); H.crackle(C, 200, 300, 30, 8); });
  for (const [x, y, n] of [[486, 556, 4], [520, 562, 2], [716, 548, 6], [752, 556, 3]]) H.coinStack(C, [x, y], 17, n, x);
  H.hooked(C, [760, 114], -8, 1.1, { col: '#b69378' });
  C6.inked(C, () => R.draw({ far: false }), { k: 1.12, tint: [1.05, 1, 0.92], w: 4 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
