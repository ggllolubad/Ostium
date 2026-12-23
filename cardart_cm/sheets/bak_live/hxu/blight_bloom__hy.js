'use strict';
// Blight Bloom. Chain: the Hexweaver lays her knuckles on the foe's chest and snatches the fist back -> where she
// touched, a black flower bursts open on the foe, its heart glowing toxin-green -> green poison veins run out from it
// through the foe's body; she leans back from it ("Rot and nothing, together. Nothing grows back.": Toxin, then Void).
// Anchor: the foe's measured chest (hy.foe chest point, a little toward its front); the flower is centred there, the
// veins start from it and are clipped to the foe's own outline. Her near fist is solved to a point just short of the
// flower (drawn back from the touch); a few spores drift between the two.
// Layers: foe -> veins (clipped to it) -> the flower -> hero (leaning back) -> spores between her fist and the bloom.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('blight_bloom', { land: [760, 300] }); P.inkDefs(C);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  const F = hy.foe(C, 'recoil', { at: [770, 690], h: 580, near: [[-122, -336], [-66, -282]], far: [[118, -400], [150, -500]], farHand: 'fist' });
  const c = [F.chest[0] - 6, F.chest[1] + 10];
  const cl = 'bo' + C.id_(); C.def(`<clipPath id="${cl}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`);
  X.veins(C, c, 150, { n: 8, clip: cl });
  C.glow(c[0], c[1], 120, '#9a70d0', 0.55);
  X.bloom(C, c, 78, { n: 7, a0: -100 });
  // her: close crop, leaning back from it; near arm forward and down, its fist just drawn back from the foe's body;
  // far arm flung up and back behind her head (she flinches from what she has made)
  const sc = 1.6, o = { at: [300, 560], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -10, head: -12, thigh_n: -10, shin_n: 6, thigh_f: 12, shin_f: -2, hand_n: -10, hand_f: 20 };
  const nt = [c[0] - 190, c[1] + 190], near = X.reach(base, o, 'n', nt, { sh: [-140, 60], el: [-60, 90], step: 3 });
  const shf = X.probe(near.pose, o).J('upperarm_f');
  const far = X.reachPick(near.pose, o, 'f', [shf[0] - 70, shf[1] + 150], R2 => R2.J('forearm_f')[0], { sh: [-200, 200], el: [-160, 160], step: 4, tol: 14 }), pose = far.pose;
  // her throwing hand is open (2026-12-22): the rig's fist is left out, a bare open palm at the same wrist
  { const o2 = { ...o, hide: [...o.hide, 'hand_n'] }, Q = X.probe(pose, o), e = Q.J('forearm_n'), h = Q.J('hand_n'), a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI; X.draw(C, pose, o2); require('../parts_or2').palm(C, [h[0] - Math.cos(a / 57.3) * 14, h[1] - Math.sin(a / 57.3) * 14], a - 8, 1.75, { skin: '#c2a183', spread: 0.6, curl: 0.12 }); }
  // spores: a few dark-green motes drifting from her knuckles toward the bloom
  const fn = X.fist(X.probe(pose, o), 'n'), r = C.r;
  for (let i = 0; i < 9; i++) { const t = 0.15 + 0.75 * i / 8, p = X.lerp([fn[0] + 30, fn[1] - 10], [c[0] - 30, c[1] + 40], t), q = [p[0] + (r() - 0.5) * 30, p[1] + (r() - 0.5) * 26 - 10 * Math.sin(Math.PI * t)];
    C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(2.5 + r() * 2.5)}" fill="#2a3a14" stroke="#b8e878" stroke-width="1.2" opacity="${f(0.55 + 0.4 * t)}"/>`); }
  if (process.env.HXDBG) console.warn('  HY blight_bloom: ' + ['near', near.d.toFixed(1), 'far', far.d.toFixed(1), 'c', c.map(Math.round), 'fist', fn.map(Math.round)].join(' '));
  return C.svg();
};
