'use strict';
// Eclipse. Chain: the Oracle (near, at the right, turned to face left, head lifted) has called the eclipse -> the black
// disc stands over the field, its corona flaring round it -> under it every foe is marked with the same thing: a small
// eclipse of void (a black disc in a violet ring) burning on each one's breast, its own corona flickering (Volatile
// Void on every foe).
// Anchor: the eclipse's centre E; each foe is placed on the floor line and its mark sits on its measured chest
// (hy.foe measure). The corona light falls on the foes from E: a violet rim along the side of each foe facing E.
// Her head is lifted toward E (the rig's head turn), her near arm hanging; the frame cuts her at the hips.
// Layers: darkened sky -> the corona -> the disc and its ring -> the floor line and shadows -> the three foes -> their
// rims of corona light -> the void marks -> the Oracle.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_eclipse';
  const C = hy.card(id, { land: [380, 150] }); P.inkDefs(C);
  const r = C.r, E = [330, 112], RE = 62, floor = 590;
  // ---- the sky darkens toward the edges; the corona round the disc: a soft glow, then long uneven streamers
  C.raw(`<rect x="0" y="0" width="1120" height="612" fill="${C.rad('rgba(10,4,16,0)', 'rgba(6,2,10,0.75)', 0.34, 0.25, 0.8)}"/>`);
  C.raw(`<circle cx="${E[0]}" cy="${E[1]}" r="${RE * 2.6}" fill="${C.rad('rgba(232,214,255,0.55)', 'rgba(120,70,200,0)', 0.5, 0.5, 0.5)}"/>`);
  for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2 + (r() - 0.5) * 0.12, L = RE * (0.5 + 1.1 * r() * r()) + (i % 7 === 0 ? 70 : 0), bend = (r() - 0.5) * 0.35, pts = [];
    for (let k = 0; k <= 8; k++) { const t = k / 8, rr = RE + L * t, aa = a + bend * t * t; pts.push([E[0] + Math.cos(aa) * rr, E[1] + Math.sin(aa) * rr]); }
    C.raw(`<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="#efe4ff" stroke-width="${f(3 + 6 * r())}" stroke-linecap="round" opacity="${f(0.07 + 0.12 * r())}"/><path d="${smooth(pts.slice(0, 5), false, 0.5)}" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="${f(0.15 + 0.2 * r())}"/>`); }
  C.raw(`<circle cx="${E[0]}" cy="${E[1]}" r="${RE * 1.5}" fill="${C.rad('rgba(250,240,255,0.6)', 'rgba(200,160,255,0)', 0.5, 0.5, 0.5)}"/>`);
  // the disc: starless black, a hard rim of light round it, one bright bead where the last of the sun shows
  C.raw(`<circle cx="${E[0]}" cy="${E[1]}" r="${RE + 3}" fill="none" stroke="#fff6ff" stroke-width="4" opacity="0.9"/><circle cx="${E[0]}" cy="${E[1]}" r="${RE}" fill="#030106"/>`);
  { const a = -2.4, b = [E[0] + Math.cos(a) * (RE + 2), E[1] + Math.sin(a) * (RE + 2)]; C.raw(`<circle cx="${f(b[0])}" cy="${f(b[1])}" r="16" fill="${C.rad('rgba(255,255,255,0.95)', 'rgba(255,240,255,0)', 0.5, 0.5, 0.5)}"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="4.5" fill="#ffffff"/>`); }
  // ---- the foes in a row under it
  const foes = [[150, 380], [470, 420], [700, 390]].map(([x, h]) => { P.ground(C, x, h * 0.3, floor + 2, 0.55); return { x, h, F: hy.foe(C, 'stand', { at: [x, floor], h }) }; });
  for (const { F } of foes) { const fp = O.foePoly(F), cid = 'ef' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${O.D(fp, true)}"/></clipPath>`);
    // the corona's light along the side that faces the disc: the outline shifted away from E, cut out of the foe
    const away = O.norm([F.head[0] - E[0], F.head[1] - E[1]]);
    C.raw(`<g clip-path="url(#${cid})"><path d="${O.D(fp, true)}" fill="none" stroke="#c8a8ff" stroke-width="7" opacity="0.55" transform="translate(${f(away[0] * 4)},${f(away[1] * 4)})"/></g>`);
    // the mark: a small eclipse of void on its breast, a black disc in a violet ring, its own little corona
    const m = [F.chest[0] + 4, F.chest[1] + 10], rm = 16 * F.s / 0.75;
    C.raw(`<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(rm * 2.4)}" fill="${C.rad("rgba(200,150,255,0.75)", "rgba(90,40,170,0)", 0.5, 0.5, 0.5)}"/>`);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + r() * 0.3, L = rm * (0.3 + 0.8 * r() * r()), bend = (r() - 0.5) * 0.5, pts = []; for (let k = 0; k <= 5; k++) { const t = k / 5, aa = a + bend * t; pts.push([m[0] + Math.cos(aa) * (rm + L * t), m[1] + Math.sin(aa) * (rm + L * t)]); } C.raw(`<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="#e8d8ff" stroke-width="${f(2 + 3 * r())}" stroke-linecap="round" opacity="${f(0.12 + 0.18 * r())}"/>`); }
    C.raw(`<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(rm + 2)}" fill="none" stroke="#d8c0ff" stroke-width="2.6"/><circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(rm)}" fill="#030106"/>`); }
  // ---- the Oracle, near, at the right, turned to face left; head lifted to the disc; near arm at her side
  const o = { at: [985, 505], scale: 1.5, mirror: true, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' }, pose = { torso: -4, head: -36, upperarm_n: 58, forearm_n: 72, hand_n: 0 };
  const R = O.hero(C, pose, o);
  R.put();
  if (process.env.OR_DBG) console.error(JSON.stringify({ head: R.bbox('head'), fist: R.fist('n'), skirt: R.bbox('skirt') }));
  C._R = R; return C.svg();
};
