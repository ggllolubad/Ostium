'use strict';
// Glass Globe. Leaning forward from the waist, both hands clasped behind his back, face close to the globe. Seen from
// the knees up; the foes small in the distance beyond the globe.
// Chain: the foes beyond carry four different inks between them (fire, frost, toxin, void) -> the clouded glass globe
// hangs on its cord between him and them, and its cloud has taken up their colours, four threads of colour turning
// in the grey -> he leans in and reads them (Focus for each different course on the foes; draw one more next round).
// Anchors: the globe hangs from its top ring (image point) on a cord run up out of the frame, its centre set at his
// measured eye's height a little before his face; the cloud is clipped to the globe's traced ellipse
// (trace/el__el_clouded_sight.json); the marks on the foes are on their measured bodies and clipped to them; the
// colour threads in the cloud are the same four inks.
// Layers: foes and marks; hero; cord; globe; cloud and colour threads in it; glass light.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_clouded_sight', C = hy.card(id, { land: [640, 250], course: 'void' });
  P.inkDefs(C);
  const MARK = [['fire', 0.62, 0.4, 20], ['frost', 0.6, 0.5, 18], ['toxin', 0.58, 0.45, 18], ['void', 0.6, 0.42, 17]];
  [[800, 330], [890, 310], [975, 300], [1060, 290]].forEach(([x, h], i) => { const F = hy.foe(C, 'stand', { at: [x, 520 - i * 4], h }); const [k, v, u, r] = MARK[i];
    EL.inFoe(C, F, () => { const q = EL.onFoe(F, v, u); EL.glow(C, q, r * 2.2, k, 0.7); EL.inkBlot(C, q, r, k, { runs: 1, a: i * 50 }); }); });
  P.ground(C, 930, 230, 522, 0.35);
  const o = { hide: ['sign', 'book'] }, sc = 1.18, at = [300, 520];
  const pose = { torso: 28, head: 6, upperarm_n: 60, forearm_n: 20, hand_n: 0, upperarm_f: 60, forearm_f: 30, thigh_n: -14, shin_n: 14, thigh_f: 14 };
  const R = EL.hero(C, pose, at, sc, o), eye = R.eye();
  R.put();
  // the globe: hung by its top ring, its centre level with his eye and just before his face
  const M = K.meta(id), s = 0.27, topI = [339, 2], cI = [315, 687], gr = 318 * s, gc = [eye[0] + gr + 46, eye[1] + 8], top = [gc[0] + (topI[0] - cI[0]) * s, gc[1] - (cI[1] - topI[1]) * s];
  EL.cord(C, [[top[0], top[1] + 4], [top[0] + 1, top[1] * 0.5], [top[0] + 2, -10]], 5);
  EL.pin(C, id, topI, top, 0, s, { filter: 'url(#fig)' });
  const TR = S.feats('el__' + id), G = TR.regions.globe.map(q => [top[0] + (q[0] - topI[0]) * s, top[1] + (q[1] - topI[1]) * s]), gcx = G.reduce((a, q) => a + q[0], 0) / G.length, gcy = G.reduce((a, q) => a + q[1], 0) / G.length;
  const inner = G.map(q => [gcx + (q[0] - gcx) * 0.9, gcy + (q[1] - gcy) * 0.9]), cid = 'gl' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${CK.pathD(inner, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  // the cloud: grey mist filling the glass, heavier below, in soft lumps
  C.raw(`<path d="${CK.pathD(inner, true)}" fill="#5a5e64" opacity="0.72"/>`);
  for (let k = 0; k < 7; k++) { const a = k * 0.9, q = [gcx + Math.cos(a) * gr * 0.45, gcy + Math.sin(a) * gr * 0.4 + gr * 0.15]; C.raw(`<path d="${CK.pathD(CK.blob(C.r, q, gr * (0.35 + (k % 3) * 0.08), 10, 0.5, 0.8), true)}" fill="${k % 2 ? '#c8ccd0' : '#9aa0a8'}" opacity="0.45"/>`); }
  // the four colours turning in it: threads of each ink wound round the middle, each its own path
  [['fire', 0], ['frost', 1.6], ['toxin', 3.1], ['void', 4.6]].forEach(([k, ph], i) => { const pts = []; for (let j = 0; j <= 14; j++) { const t = j / 14, a = ph + t * 3.6, rr = gr * (0.22 + 0.5 * t); pts.push([gcx + Math.cos(a) * rr, gcy + Math.sin(a) * rr * 0.7]); }
    EL.glow(C, pts[8], gr * 0.5, k, 0.55); EL.ribbon(C, pts, t => 5.5 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05)) + 1, k, { seed: 4 + i, ends: 'taper', streaks: 1, edge: 0.6, op: 0.8 }); });
  // the cloud drifting over them again in places, so they turn inside it rather than lie on the glass
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + 0.4, q = [gcx + Math.cos(a) * gr * 0.42, gcy + Math.sin(a) * gr * 0.36]; C.raw(`<path d="${CK.pathD(CK.blob(C.r, q, gr * (0.22 + (k % 2) * 0.08), 9, 0.55, 0.8), true)}" fill="#b8bcc2" opacity="0.42"/>`); }
  C.raw('</g>');
  // the glass: a curved light across its upper left, its own glow on his face
  C.raw(`<path d="M${f(gcx - gr * 0.66)},${f(gcy - gr * 0.2)}A${f(gr * 0.75)},${f(gr * 0.75)} 0 0,1 ${f(gcx - gr * 0.1)},${f(gcy - gr * 0.72)}" fill="none" stroke="#ffffff" stroke-width="${f(gr * 0.08)}" stroke-linecap="round" opacity="0.55"/>`);
  C.glow(eye[0] + 10, eye[1] + 10, 70, '#c8b0e8', 0.45);
  return C.svg();
};
