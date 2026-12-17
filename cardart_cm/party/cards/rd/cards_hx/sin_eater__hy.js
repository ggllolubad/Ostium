'use strict';
// Sin-Eater. Chain: the Duelist stands bowed under what he carries (stress, every ailment), clutching his head -> it
// leaves him: a black drift of sins, thick with flies, rises out of his chest -> and pours into the Hexweaver's open
// mouth: she stands with her head tipped back and her arms hanging, swallowing it; in her near fist hangs the bread
// she has been eating, bitten, gone black where the sins soaked into it (take his ailments onto you).
// Anchor: the Duelist's measured chest (his rig's head-to-pelvis line) and her measured mouth (just under and behind
// the rightmost point of her head's drawn outline: the nose). The drift runs from the one to the other. The loaf hangs
// from her measured near fist, pinned by its traced right end (trace/hx__sin_eater.json, the cut face) so that end is
// in the fist; the bite is cut out of its traced upper-left shoulder inside the loaf's own pixels.
// Layers: Duelist -> hero -> loaf (bitten; black soaking into it, clipped to it) -> near fist redrawn over its end ->
// the drift of sins and its flies -> the sins going into her mouth.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('sin_eater', { land: [620, 200] }); P.inkDefs(C);
  // the Duelist at the right, facing her, bowed, his near hand clutched to his head
  const od = { at: [850, 430], scale: 1.08, rot: 0, hide: ['rapier', 'dagger'], mirror: true };
  const dbase = { torso: 16, head: 20, thigh_n: 6, shin_n: 4, thigh_f: -8, shin_f: 6, upperarm_f: 10, forearm_f: 10 };
  const D0 = rigFig(X.blank(), 'duelist', dbase, od), dh = D0.J('head'), dp = D0.J('pelvis'), chest = X.lerp(dh, dp, 0.42);
  const dn = S.reach('duelist', dbase, od, '_n', [X.lerp(dh, dp, 0.32)[0] - 10, X.lerp(dh, dp, 0.32)[1] + 10], { sh: [-150, 150], el: [-150, 150], step: 6 });
  K.lit(C, () => rigFig(C, 'duelist', dn.pose, Object.assign({ filter: 'url(#fig)' }, od)));
  // her: upright at the left, head tipped back, mouth open to the drift, both arms hanging
  const sc = 1.2, o = { at: [380, 440], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -8, head: -16, thigh_n: -8, shin_n: 6, thigh_f: 12, shin_f: -4 };
  const R0 = X.probe(base, o), shN = R0.J('upperarm_n'), shF = R0.J('upperarm_f');
  const near = X.reach(base, o, 'n', [shN[0] + 34, shN[1] + 250], { sh: [-60, 120], el: [-60, 100], step: 3 });
  const far = X.reach(near.pose, o, 'f', [shF[0] - 10, shF[1] + 250], { sh: [-80, 160], el: [-80, 100], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n'), hp = R.pts('head'), nose = hp.reduce((a, q) => q[0] > a[0] ? q : a, [-1e9, 0]), mouth = [nose[0] - 10, nose[1] + 22];
  X.draw(C, pose, o);
  // the loaf hanging from her near fist by its cut end, bitten at its far shoulder, black soaking up through it
  const L = X.feats('sin_eater'), ls = 0.14, gripI = [1230, 520];
  const bi = L.points.bite, cid = 'bt' + C.id_(), bitesI = [[-40, 70, 150], [90, -10, 150], [230, -60, 120]].map(([dx, dy, r]) => [bi[0] + dx, bi[1] + dy, r]);
  const ring = r => `M${f(r[0] + r[2])},${f(r[1])}a${f(r[2])},${f(r[2])} 0 1,0 ${f(-2 * r[2])},0a${f(r[2])},${f(r[2])} 0 1,0 ${f(2 * r[2])},0Z`;
  C.def(`<clipPath id="${cid}"><path clip-rule="evenodd" d="M-200,-200H1600V1200H-200Z${bitesI.map(ring).join('')}"/></clipPath>`);
  const la = 14, lp = X.pinPlan('sin_eater', gripI, [fn[0] + 2, fn[1] + 4], la, ls, { flip: true });
  X.pin(C, 'sin_eater', gripI, [fn[0] + 2, fn[1] + 4], la, ls, { clipIn: cid, flip: true });
  const outl = X.region(lp, 'out'), lcid = 'lf' + C.id_(), bites = bitesI.map(b => { const c = lp.at([b[0], b[1]]); return [c[0], c[1], b[2] * ls]; }), cutC = 'bc' + C.id_();
  C.def(`<clipPath id="${lcid}"><path d="${X.D(outl, true)}"/></clipPath><clipPath id="${cutC}"><path clip-rule="evenodd" d="M-50,-50H1200V700H-50Z${bites.map(ring).join('')}"/></clipPath>`);
  // the crumb along the bite, then the black of the sins soaking out from the bite into the bread
  const sid = 'sn' + C.id_(), bc = lp.at([bi[0] + 120, bi[1] + 120]);
  C.def(`<radialGradient id="${sid}" gradientUnits="userSpaceOnUse" cx="${f(bc[0])}" cy="${f(bc[1])}" r="${f(560 * ls)}"><stop offset="0" stop-color="#0c0810" stop-opacity="0.9"/><stop offset="0.5" stop-color="#1c1222" stop-opacity="0.45"/><stop offset="1" stop-color="#1c1222" stop-opacity="0"/></radialGradient>`);
  C.raw(`<g clip-path="url(#${lcid})"><g clip-path="url(#${cutC})">` + bites.map(b => `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(b[2] + 4)}" fill="none" stroke="#e4d2a6" stroke-width="7"/>`).join('')
    + `<circle cx="${f(bc[0])}" cy="${f(bc[1])}" r="${f(560 * ls)}" fill="url(#${sid})"/></g></g>`);
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the drift of sins: out of his chest, rising and arcing across, narrowing into her mouth
  const src = [chest[0] - 20, chest[1] + 4];
  const pts = [[src[0] - 6, src[1] + 8], [src[0] - 100, src[1] - 10], [(src[0] + mouth[0]) / 2 - 10, Math.min(src[1], mouth[1]) - 50], [mouth[0] + 60, mouth[1] - 20], mouth];
  X.darkCloud(C, pts, 70, 18, { n: 56 });
  { const r = C.r; for (let i = 0; i < 10; i++) { const t = 0.1 + 0.8 * r(), k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)), p = X.lerp(pts[j], pts[j + 1], k - j), q = [p[0] + (r() - 0.5) * 60, p[1] + (r() - 0.5) * 44], a = r() * 360;
    C.raw(`<g transform="translate(${f(q[0])},${f(q[1])}) rotate(${f(a)})"><ellipse cx="-3.5" cy="-3" rx="5" ry="2.4" fill="#c8c0d8" opacity="0.6" transform="rotate(-30)"/><ellipse cx="3.5" cy="-3" rx="5" ry="2.4" fill="#c8c0d8" opacity="0.6" transform="rotate(30)"/><ellipse cx="0" cy="0" rx="2.8" ry="4.2" fill="#0a080c"/></g>`); } }
  if (process.env.HXDBG) console.warn('  HY sin_eater: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' duelist hand ' + dn.d.toFixed(1) + ' chest ' + chest.map(Math.round) + ' mouth ' + mouth.map(Math.round) + ' fist ' + fn.map(Math.round));
  return C.svg();
};
