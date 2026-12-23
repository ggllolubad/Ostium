'use strict';
// Calx (B+ pass 2026-12-22). A dressing tent behind the field, its flap tied back. Close: the duelist's bare forearm lies across a keg, laid open;
// the Alchemist lets white calx run out of his fist, from the bowl in his other hand -> a fine sift falls straight on the cut and crusts along it,
// drinking the blood. The duelist takes it through his teeth, head turned away.
// Layers: tent -> duelist -> keg -> bare arm, cut -> heap -> Alchemist -> bowl -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), G = require('../parts_sh1'), Y = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_calx', { land: [560, 400] }); { const raw = C.raw; C.raw = x => raw.call(C, /^<path d="M405,354q19/.test(x) ? '' : x); A2.fieldTent(C); C.raw = raw; } const r = PV.rng11(4);
  const el = [352, 470], fs = [588, 448], oD = { cls: 'duelist', at: [172, 690], scale: 1.86, hide: ['rapier', 'dagger', 'upperarm_n', 'forearm_n', 'hand_n'] }, D = A.fig(C, { torso: 12, head: -10 }, oD, { n: fs, f: [330, 640] }); PV.log('al_calx', `D ${D.dn} el ${D.J('forearm_n').map(Math.round)} hand ${D.J('hand_n').map(Math.round)} head ${D.bbox('head').map(Math.round)}`); K.lit(C, () => D.draw(), { dx: 7, dy: 3, rim: '#f0e0b8' });
  // the keg
  const v = A.lathe(C, [480, 640], [[0, 150], [70, 164], [150, 156]], { e: 0.17, col: '#7a5636', dark: '#1e1209', lite: '#d8b080', w: 4.4, top: 'flat', lx: 1 }); for (const h of [34, 118]) A.seam(C, v, h, { nr: 0 });
  // sleeve rolled above the elbow, the forearm bare to the glove
  const SK = { col: '#b0866a', dark: '#3a2018', lite: '#e8c4a0' }, B = A2.bareArm(C, [392, 414], [544, 446], 42, 31), at = B.at;
  G.slackHand(C, [546, 447], 17, 0.7, { ...SK, nails: '#d8b494', flip: 1, curl: 0.5, w0: 41, shadow: true });
  Y.duArm(C, [[176, 340], [226, 350], [310, 384], [404, 415]], [46, 60, 52, 47], { k: 1.86, fade: [0.02, 0.24], seam: 0.13, cuts: [0.36, 0.66], cuff: 0.085, lit: '#f0e0b8' });
  U.rent(C, [at(0.13, -0.3), at(0.5, -0.04), at(0.98, 0.02)], 14, [], { seed: 4, lit: '#f0c0a0', cloth: '#6a3a2c', flap: 0.4 }); for (const [t, o, l, w] of [[0.25, 0.1, 74, 5.5], [0.9, 0.2, 40, 4]]) U.blood(C, at(t, o), l, w, Math.round(t * 20));
  // the crust: thin, along the cut, drinking red at its edge
  { const q = [at(0.36, -0.1), at(0.5, -0.06), at(0.66, 0), at(0.86, 0.03)], id = 'cr' + C.id_(); C.def(`<filter id="${id}" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="13" xChannelSelector="R" yChannelSelector="G"/></filter>`); C.raw(`<g filter="url(#${id})"><path d="${A.ribD(q, [7, 19, 22, 18, 6], 40, 0.2, 4)}" fill="#8a4a40"/><path d="${A.ribD(q, [5, 16, 19, 15, 4], 40, 0.25, 4)}" fill="#a8a294"/><path d="${A.ribD(q.map(p => [p[0], p[1] - 4]), [3, 12, 15, 11, 3], 40, 0.25, 6)}" fill="#ece8dc"/></g>`); for (let i = 0; i < 420; i++) { const t = 0.36 + r() * 0.52, o = (r() + r() + r() - 1.5) * 0.62, p = at(t, o); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.5 + r() * 1.1)}" fill="${['#ffffff', '#d4d0c4', '#8a8478', '#f0ece0'][i % 4]}"/>`); } }
  // the keg's top under it is dusted
  for (let i = 0; i < 420; i++) { const a = r() * 6.28, k = Math.sqrt(r()); C.raw(`<circle cx="${f(498 + Math.cos(a) * k * 74)}" cy="${f(498 + Math.sin(a) * k * 11)}" r="${f(0.5 + r() * 1)}" fill="#f0ece0" opacity="0.85"/>`); }
  // near fist over the wound, sifting; the bowl of calx on his far palm, thumb at its rim
  const bw = [722, 550], bowl = X => {  const b = bw, w = A.lathe(X, b, [[0, 26], [8, 40], [30, 58], [46, 62]], { e: 0.28, col: '#7a6a58', dark: '#1c150e', lite: '#e0ccaa', top: 'open', inside: '#2a2018', w: 4, lx: -1 }); X.raw(`<path d="${smooth([[b[0] - 54, b[1] - 46], [b[0] - 30, b[1] - 62], [b[0], b[1] - 70], [b[0] + 30, b[1] - 62], [b[0] + 54, b[1] - 46], [b[0], b[1] - 34]], true, 0.9)}" fill="#e4e0d4" stroke="${INK}" stroke-width="3"/><path d="M${b[0] - 30},${b[1] - 44}Q${b[0]},${b[1] - 36} ${b[0] + 34},${b[1] - 46}" stroke="#8a8478" stroke-width="12" fill="none" opacity="0.6" filter="url(#soft)"/>`);  }, R0 = M4.man(C, { torso: 12, head: 20 }, { at: [846, 640], scale: 1.6, mirror: true, hide: ['flask'], fore: [1, 1.3], lit: { dx: -7, dy: 3, rim: '#f0e0b8' } }, { n: { to: [540, 384], grip: 100 }, f: { to: [bw[0] + 44, bw[1] + 18], hand: 'under', front: true, turn: -48, held: bowl } }); R0.put();
  // the sift: fine, straight down out of the bottom of the fist
  const X0 = 522; C.raw(`<path d="M${X0 - 7},396L${X0 - 24},446H${X0 + 22}L${X0 + 8},396Z" fill="#f4f0e4" opacity="0.38" filter="url(#soft)"/>`); for (let i = 0; i < 620; i++) { const t = r(), w = 6 + t * 17, x = X0 + (r() + r() + r() - 1.5) / 1.5 * w, y = 390 + t * 56; C.raw(`<path d="M${f(x)},${f(y)}v${f(1 + r() * 3.4)}" stroke="${['#ffffff', '#f0ece0', '#d4d0c4'][i % 3]}" stroke-width="${f(0.8 + r() * 0.9)}" opacity="0.85"/>`); }
  R0.put({ arms: true });
  A2.zoom(C, 1.2, [520, 420], [540, 392]);
  return C.svg();
};
