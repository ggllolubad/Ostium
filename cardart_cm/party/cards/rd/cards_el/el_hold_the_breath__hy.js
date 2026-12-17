'use strict';
// Gourd. Stooped over the gourd where it stands on a stone flag: his far fist pressed down on its stopper, his near
// palm steadying its bulb.
// Chain: the gourd stands on the flag, a held breath of frost sealed inside -> the cold pushes the stopper up out of
// the neck -> the elementalist leans his fist on it and holds it in -> one breath escapes sideways from under his
// fist, thinning as it goes, and frost has glazed the neck where the cold seeps (Retain; Focus held; Bank).
// Anchors: the gourd stands on the flag by its own foot (image point); frost lies between the neck's two traced edges
// (trace/el__el_hold_the_breath.json); the stopper is the cut-out's own, lifted along the neck; his far fist is solved onto
// the stopper's top and his near palm onto the bulb's near edge (both image points through the gourd's placement).
// Layers: flag; contact shadow; hero; gourd; frost on its neck; the dark throat; the lifted stopper; his two hands over
// the gourd; the escaping breath.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_hold_the_breath', C = hy.card(id, { land: [640, 260], course: 'frost' });
  P.inkDefs(C);
  const footI = [350, 1140], gh = 340, M = K.meta(id), s = gh / M.h, foot = [640, 556], G = q => P.pinAt(footI, foot, 0, s, q), lift = 13;
  S.slab(C, 150, 1080, foot[1] - 70, foot[1] + 36, { col: '#6a665e', inset: 70 });
  C.raw(`<ellipse cx="${f(foot[0] + 14)}" cy="${f(foot[1] - 4)}" rx="${f(330 * s)}" ry="${f(52 * s)}" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  // the hero: stooped; the near palm onto the stopper's top, the far fist onto the waist's near edge
  const sc = 1.08, at = [352, 474], o = { hide: ['sign', 'book'], hand: 'hand_f' }, top = G([415, 44]);
  let pose = { torso: 26, head: -14, thigh_n: -42, shin_n: 48, thigh_f: 28, shin_f: 8, hand_n: 30, hand_f: 40 };
  // (the far arm is the one that reaches up to the stopper, so it passes behind his head and his face stays clear)
  pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [top[0] - 4, top[1] - lift + 4], { sh: [-150, -40], el: [0, 110] }).pose;
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), G([214, 640]), { sh: [-80, 20], el: [30, 130] }).pose;
  const R = EL.hero(C, pose, at, sc, o);
  P.ground(C, 340, 170, 604);
  R.put();
  // the gourd, its cut-out stopper left out (it is drawn lifted below)
  EL.pinPart(C, id, footI, foot, 0, s, [[292, 114], [679, 114], [679, 1156], [0, 1156], [0, 640], [196, 570], [250, 420], [282, 300]]);
  // frost grown down the neck, between its own traced edges: heavy at the throat, thinning as it goes down the bulb
  const T2 = S.feats('el__' + id), nl = T2.lines.neckL.map(q => G([q[0] + 9, q[1]])), nr = T2.lines.neckR.map(q => G([q[0] - 9, q[1]]));
  S.frostBand(C, nl.slice(0, 13), nr.slice(0, 13), { op: 0.72, n: 0.7 });
  S.frostBand(C, nl.slice(12, 26), nr.slice(12, 26), { op: 0.36, n: 0.35 });
  S.iciclesOn(C, [G([300, 232]), G([262, 300])], 16); S.iciclesOn(C, [G([500, 250]), G([540, 330])], 14);
  // the stopper pushed up out of the neck (the cut-out's own stopper, moved up the neck's axis), the dark throat under it
  const nk = G([415, 118]);
  C.raw(`<ellipse cx="${f(nk[0])}" cy="${f(nk[1])}" rx="${f(62 * s)}" ry="${f(18 * s)}" fill="#0a0806" stroke="#140a06" stroke-width="2.5"/>`);
  EL.pinPart(C, id, footI, [foot[0], foot[1] - lift], 0, s, [[320, 30], [510, 30], [510, 128], [320, 128]]);
  R.over(['hand_f', 'hand_n']);
  // the one breath escaping from the gap under his palm: out sideways and up, thinning to nothing
  { const b0 = [nk[0] + 62 * s, nk[1] - 5], path = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; path.push([b0[0] + t * 190 + Math.sin(t * 5.5) * 20 * t, b0[1] - t * t * 120 + Math.cos(t * 4) * 10 * t]); }
    const Pp = CK.catmull(path, 6), N = CK.normals(Pp), A = [], B = []; Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = 5 + 30 * Math.sin(Math.PI * Math.min(1, t * 1.4)) * (1 - t * 0.55) + 7 * Math.sin(t * 9) * (1 - t); A.push([q[0] + N[i][0] * w, q[1] + N[i][1] * w]); B.push([q[0] - N[i][0] * w * 0.8, q[1] - N[i][1] * w * 0.8]); });
    const d = CK.pathD([...A, ...B.reverse()], true), gid = 'br' + C.id_();
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(b0[0])}" y1="${f(b0[1])}" x2="${f(b0[0] + 200)}" y2="${f(b0[1] - 120)}"><stop offset="0" stop-color="#f2f8fb" stop-opacity="0.92"/><stop offset="1" stop-color="#e4f0f6" stop-opacity="0.05"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="url(#${gid})" filter="url(#soft)"/><path d="${d}" fill="url(#${gid})" opacity="0.7"/>`);
    P.dry(C, Pp.slice(0, Math.floor(Pp.length * 0.6)).map((q, i) => [q[0] + N[i][0] * 10, q[1] + N[i][1] * 10]), 3, '#6a8a9a', { dry: 1, op: 0.45, body: false, bristles: 2 }); }
  return C.svg();
};
