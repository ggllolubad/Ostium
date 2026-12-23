'use strict';
// Superheat (B+ pass 2026-12-22, second round). A glassblower's lean-to in the open, posts and thatch, fields and evening sky behind; at his side a low charcoal pit. A foe comes at him with a cleaver up -> he meets it with a
// round flask held out in long tongs, straight off the coals and boiling hard -> the sleeve and shoulder nearest it brown, char and smoke. Layers: fields, lean-to -> foe, cleaver -> char, smoke -> pit -> him -> flask, tongs -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), HX = require('../parts_hx'), A3 = require('../parts_al3'), M4 = require('../parts_al4'), AR = require('../parts_alr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_superheat', { land: [470, 330] }); A3.leanTo(C); const B = [522, 350], Rb = 62, lit = '#ffb868', r = PV.rng11(5); PV.halo(C, B, 300, 0.45, '#ffa850');
  A2.shadow(C, 210, 600, 170, 15); const M = E3.stand(C, [170, 602], 1.02, { bend: [-40, -22, 0, 22, 34], dy: [0, 2, 8, 16, 20], face: 1, head: 6, L: B, lit, eyes: 'slit', seed: 5, glow: 0.42, far: { el: [150, -120], wr: [210, -60], hand: 'open', sh: [70, -236] } });
  const sh = [212, 384], el = [352, 404], wr = [398, 276], u = [0.12, -0.99]; HX.steelCleaver(C, [wr[0] - 3, wr[1] - 16], u, -1, 1.05, {}); const arm = X => PV.sleeve(X, sh, el, wr, 1.02, { col: '#130c08', rim: lit, op: 0.9, lw: 3.6 }); arm(C);
  const sp = 'sv' + C.id_(); C.def(`<clipPath id="${sp}">${A.handPaths(C, arm).join('')}</clipPath>`); C.raw(`<g clip-path="url(#${sp})"><path d="${smooth([[290, 380], [340, 330], [390, 260], [440, 280], [420, 400], [350, 450], [300, 430]], true, 0.7)}" fill="#6a3a1c" opacity="0.7" filter="url(#soft)"/></g>`);
  for (const [x, y, rx, ry, a, s] of [[391, 338, 13, 24, 12, 3], [372, 396, 24, 13, -20, 8], [300, 392, 15, 9, 8, 13], [408, 300, 7, 10, 0, 17]]) { PV.halo(C, [x, y], rx * 2.4, 0.6, '#ff7a20'); A2.burnHole(C, [x, y], rx, ry, { a, seed: s, inside: '#1c0c06', lip: '#ffa040' }); }
  for (const [q, w, sd] of [[[[404, 330], [434, 262], [420, 190]], 19, 3], [[[330, 392], [344, 330], [326, 286]], 12, 7]]) A3.gasMass(C, [A.ribD(q, [6, w, w * 0.8, 3], 30, 0.3, sd)], { body: '#8c7e78', shade: '#2e2628', lite: '#ffdcb0', seed: sd, tear: 17, thin: 0.46, deep: 8, fx: 0.014, fy: 0.018, op: 0.8 });
  for (let i = 0; i < 30; i++) { const t = r(), p = [el[0] + (wr[0] - el[0]) * t * 0.8 + 14, el[1] + (wr[1] - el[1]) * t * 0.8]; C.raw(`<circle cx="${f(p[0] + (r() - 0.5) * 50)}" cy="${f(p[1] + (r() - 0.4) * 44)}" r="${f(1.2 + r() * 2.2)}" fill="${i % 3 ? '#ff8a2c' : '#ffe08a'}"/>`); }
  AR.charcoalPit(C, [664, 570], 96);
  const h = [724, 232], nk0 = [B[0] + 26, B[1] - 84], ta = Math.atan2(nk0[1] - h[1], nk0[0] - h[0]) * 57.3, tg = t => [h[0] - Math.cos(ta / 57.3) * t, h[1] - Math.sin(ta / 57.3) * t], R = M4.man(C, { torso: 8, head: 4, thigh_n: 10, shin_n: 6, thigh_f: -16, shin_f: 10 }, { at: [896, 340], scale: 0.94, mirror: true, hide: ['flask'], fore: [1, 1.3], lit: { dx: -6, dy: -2, rim: '#ffc890' } }, { f: { to: tg(8), grip: ta, front: true }, n: { to: tg(82), grip: ta } });
  A2.shadow(C, 896, 602, 150, 14); R.put();
  const T = AR.tongFlask(C, tg(68), B, Rb, -72, {}), nk = T.neck; A3.gasMass(C, [A.ribD([nk, [nk[0] + 4, nk[1] - 50], [nk[0] - 26, nk[1] - 96], [nk[0] - 4, nk[1] - 146]], [9, 25, 26, 5], 30, 0.3, 4)], { body: '#f0e0cc', shade: '#8a6a50', lite: '#ffffff', seed: 9, tear: 22, thin: 0.46, deep: 11, fx: 0.012, fy: 0.016, op: 0.85 }); R.put({ arms: true });
  return C.svg();
};
