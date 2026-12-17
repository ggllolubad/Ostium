'use strict';
// Gourd. Standing upright, both hands on it. Chain: the elementalist holds the gourd up in front of him, its waist in his
// fist and its round foot resting in his other palm -> sealed inside is a held breath of frost, pushing its stopper up out
// of the neck -> one breath of cold escapes round the stopper and curls up and away, thinning as it rises, and rime has grown down the neck where
// the cold seeps (Retain: he keeps the rest in; Focus held).
// Anchors: the gourd is placed FROM his hands (waist in the far fist, foot on the near palm); the frost lies between the
// neck's own two edges (trace/el_hold_the_breath.json); the stopper is the cut-out's own, lifted along the neck's axis.
// Layers: hero; gourd; frost on its neck; the dark throat; the lifted stopper; his hands over the gourd; the breath.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_hold_the_breath', C = hy.card(id, { land: [600, 200], course: 'frost' });
  P.inkDefs(C);
  const pose = { torso: -4, head: -6, upperarm_f: -90, forearm_f: 20, upperarm_n: -20, forearm_n: 100, hand_n: 0, thigh_n: -4, shin_n: 4, thigh_f: 4 };
  const R = EL.hero(C, pose, [430, 530], 1.0, { hide: ['sign', 'book'], hand: 'hand_f' });
  const g = R.grip(), pl = R.palm(), M = K.meta(id), nI = [372, 506], bI = [350, 1120];   // his fist closes round the gourd's waist; its foot rests on his palm
  const s = Math.hypot(pl[0] - g[0], pl[1] - g[1]) / Math.hypot(bI[0] - nI[0], bI[1] - nI[1]), a = Math.atan2(pl[1] - g[1], pl[0] - g[0]) * 180 / Math.PI - Math.atan2(bI[1] - nI[1], bI[0] - nI[0]) * 180 / Math.PI;
  const G = q => P.pinAt(nI, g, a, s, q), oat = G([M.w / 2, M.h / 2]), oh = M.h * s;
  P.ground(C, 480, 160, 600);
  R.put();
  // the gourd, its cut-out stopper left out (it is drawn lifted below)
  EL.pinPart(C, id, nI, g, a, s, [[292, 114], [679, 114], [679, 1156], [0, 1156], [0, 640], [196, 570], [250, 420], [282, 300]]);
  // frost grown down the neck, between its own traced edges: heavy at the throat, thinning as it goes down the bulb
  const T2 = S.feats('el__' + id), nl = T2.lines.neckL.map(q => G([q[0] + 9, q[1]])), nr = T2.lines.neckR.map(q => G([q[0] - 9, q[1]]));
  S.frostBand(C, nl.slice(0, 13), nr.slice(0, 13), { op: 0.7, n: 0.7 });
  S.frostBand(C, nl.slice(12, 26), nr.slice(12, 26), { op: 0.34, n: 0.35 });
  // the stopper pushed up out of the neck (the cut-out's own stopper, moved along the neck's axis), the dark throat
  // showing under it, two short strokes where it jumped
  const nk = G([415, 118]), up = [Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)], lift = 20;
  P.at(C, nk, a, 1, C2 => C2.raw(`<ellipse cx="0" cy="0" rx="${f(62 * s)}" ry="${f(18 * s)}" fill="#0a0806" stroke="#140a06" stroke-width="2.5"/>`));
  EL.pinPart(C, id, nI, [g[0] + up[0] * lift, g[1] + up[1] * lift], a, s, [[320, 30], [510, 30], [510, 128], [320, 128]]);
  const plug = [nk[0] + up[0] * lift, nk[1] + up[1] * lift];
  for (const k of [-1, 1]) P.dry(C, [[nk[0] + k * 22 - up[1] * 0, nk[1] - 2], [nk[0] + k * 30 + up[0] * 12, nk[1] + up[1] * 14]], 3, C.pal[3], { dry: 1, op: 0.6, bristles: 2, body: false });
  R.over(['hand_f', 'hand_n']);
  // the one breath escaping: a soft billow of cold rolling up and away off the gap
  { const CK = require('../../card_kit'), b0 = [plug[0] + 4, plug[1] - 10], path = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; path.push([b0[0] + t * 170 + Math.sin(t * 5.5) * 24 * t, b0[1] - t * 84 + Math.cos(t * 4) * 12 * t]); }
    const Pp = CK.catmull(path, 6), N = CK.normals(Pp), A = [], B = []; Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = 32 * (1 - t * 0.7) + 9 * Math.sin(t * 9) * (1 - t); A.push([q[0] + N[i][0] * w, q[1] + N[i][1] * w]); B.push([q[0] - N[i][0] * w * 0.8, q[1] - N[i][1] * w * 0.8]); });
    const d = CK.pathD([...A, ...B.reverse()], true), gid = 'br' + C.id_();
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(b0[0])}" y1="${f(b0[1])}" x2="${f(b0[0] + 190)}" y2="${f(b0[1] - 100)}"><stop offset="0" stop-color="#f2f8fb" stop-opacity="0.9"/><stop offset="1" stop-color="#e4f0f6" stop-opacity="0.05"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="url(#${gid})" filter="url(#soft)"/><path d="${d}" fill="url(#${gid})" opacity="0.7"/>`);
    P.dry(C, Pp.slice(0, Math.floor(Pp.length * 0.6)).map((q, i) => [q[0] + N[i][0] * 14, q[1] + N[i][1] * 14]), 3, '#6a8a9a', { dry: 1, op: 0.45, body: false, bristles: 2 });
  }
  return C.svg();
};
