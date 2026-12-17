'use strict';
// Bezoar (al_draw_the_venom). Chain (close crop: the alchemist's goggled face at the left edge, the foe's hood at the
// right, the stone between them): the foe stands close at the right, a
// swollen green sore on the front of its shoulder -> the alchemist leans in from the left, his near arm raised and
// bent, and presses a bezoar (a polished, banded stone in a silver claw) onto the sore with his fist ->
// the venom is drawn up out of the sore into the stone: green beads rising from the sore's split into the stone,
// whose lower half has gone green with what it has taken; the sore has gone slack (Remove all Toxin from the target;
// it takes 1, a hero heals per stack).
// Stance MACRO (new): an extreme close crop; only his face, shoulder and the far fist (pressing the stone on the
// other figure) are in frame; the arms' silhouette is out of frame.
// Anchors: the sore sits on the foe's measured front edge; the near fist is solved to a point just short of the sore
// (the stone between them); the stone is drawn from the measured fist to the sore; the chain hangs from the mount
// below the fist.
// Layers: backdrop -> the foe -> the sore -> the rising venom -> the alchemist -> the stone and its claw -> his far
// fist again over the stone's back -> the foe's eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const VEN = { body: '#6aa83a', core: '#e0f6a0', shade: '#1e3a10' };
module.exports = () => {
  const C = hy.card('al_draw_the_venom', { land: [640, 260] });
  P.inkDefs(C);
  // a close crop: everything below is drawn at twice size about the stone (Z = the zoom; the press point lands at
  // (600, 320))
  const Z = 2, ZC = [744, 330];
  C.raw(`<g transform="translate(${600 - ZC[0] * Z},${320 - ZC[1] * Z}) scale(${Z})">`);
  // the foe, close at the right, cropped at the thighs
  C.raw(`<radialGradient id="dvg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#b8c070" stop-opacity="0.45"/><stop offset="1" stop-color="#b8c070" stop-opacity="0"/></radialGradient><ellipse cx="730" cy="320" rx="260" ry="280" fill="url(#dvg)"/>`);
  const F = hy.foe(C, 'recoil', { at: [740, 740], h: 560 });
  const fe = A.frontAt(F, F.head[1] + 70), sore = [fe.p[0] + 26, fe.p[1]];
  const B = A.bubo(C, sore, 30, { ripe: 1, lx: -1, sq: 0.8, a: -70 });
  // the alchemist: leaning in, the near fist solved to just short of the sore
  const scale = 1.08, base = { newRest: true, torso: 16, head: -8 }, o0 = { at: [400, 560], scale, hand: 'hand_f', hide: ['flask'] };
  const sh0 = A.hero(C, base, o0).J('upperarm_f'), o = Object.assign({}, o0, { at: [400 + (sore[0] - 190) - sh0[0], 560 + (sore[1] + 60) - sh0[1]] });
  const press = [B.head[0] - 46, B.head[1] + 4];
  const bn = A.reach(C, base, 'f', press, Object.assign({ bend: [-150, -60] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('f');
  // the stone: from the fist to the sore, an egg of polished concretion, banded, its lower half gone green
  const u0 = [B.head[0] - nf[0], B.head[1] - nf[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul], sc = [nf[0] + u[0] * (ul * 0.62), nf[1] + u[1] * (ul * 0.62)];
  const ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  // the venom drawn up out of the sore toward the stone: short beads rising off the split
  for (const [dx, dy, r] of [[-4, -18, 5], [8, -30, 4], [-10, -38, 3.4], [2, -48, 2.8]]) A.bead(C, [B.head[0] + dx, B.head[1] + dy], r, [-u[0], -u[1] - 0.6], VEN);
  R.put();
  A.inImg(C, [0, 0], sc, ang, 1.3, C2 => {
    const egg = smooth([[-30, 0], [-24, -22], [0, -28], [26, -20], [34, 0], [26, 20], [0, 28], [-24, 22]], true, 0.6);
    C2.def(`<radialGradient id="bzg" cx="0.38" cy="0.3" r="0.75"><stop offset="0" stop-color="#c8b48a"/><stop offset="0.45" stop-color="#7a6444"/><stop offset="1" stop-color="#2e2416"/></radialGradient><linearGradient id="bzv" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#6aa83a" stop-opacity="0.8"/><stop offset="0.3" stop-color="#6aa83a" stop-opacity="0.3"/><stop offset="0.45" stop-color="#6aa83a" stop-opacity="0"/><stop offset="1" stop-color="#6aa83a" stop-opacity="0"/></linearGradient><clipPath id="bzc"><path d="${egg}"/></clipPath>`);
    C2.raw(`<path d="${egg}" fill="url(#bzg)" stroke="${INK}" stroke-width="2.6"/><g clip-path="url(#bzc)">`
      + [16, 22, 28].map(r => `<ellipse cx="4" cy="2" rx="${r * 1.15}" ry="${r}" fill="none" stroke="#3a2c18" stroke-width="1.3" opacity="0.6"/>`).join('')
      + `<rect x="-40" y="-40" width="80" height="80" fill="url(#bzv)"/></g>`
      + `<ellipse cx="-6" cy="-14" rx="9" ry="4" fill="#fff8e8" opacity="0.9" transform="rotate(-20 -6 -14)"/>`);
    // the silver claw: three prongs from a collar at the fist's end up over the stone's back
    for (const y of [-14, 0, 14]) C2.raw(`<path d="M-34,${y * 0.4}Q-26,${y * 1.3} -10,${y * 1.6}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-34,${y * 0.4}Q-26,${y * 1.3} -10,${y * 1.6}" stroke="#c8ccd4" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
    C2.cel(poly([[-44, -8], [-32, -8], [-32, 8], [-44, 8]]), '#a8acb4', { w: 2.2, hatch: 0 });
  });
  R.over(['hand_f']);
  A.foeEyes(C, F);
  C.raw('</g>');
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `bezoar bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} sore ${B.head.map(Math.round)} head ${R.bbox('head').map(Math.round)} foehead ${F.head.map(Math.round)}\n`);
  return C.svg();
};
