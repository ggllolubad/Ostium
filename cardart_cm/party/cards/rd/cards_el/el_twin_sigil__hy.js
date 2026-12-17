'use strict';
// Twin Glyphs. Chain: the elementalist has thrown his two rune stones one after the other -> the first, fire's rune cut
// in it and glowing, strikes the recoiling foe's breast and flame bursts out round it where it hits -> the second, frost's
// rune cut in it, rime crusting its top and its cord trailing, flies close behind on the same line -> two courses on the
// one foe, the second about to land (2 of the attuned course, then 2 Volatile of another).
// Anchors: the fire stone strikes a measured point of the foe's breast; the frost stone lies back along the same line of
// flight, which runs out from his thrown hand. Layers: foe; hero; the frost stone's wake, stone, face and rime; the fire
// stone's flame, stone and face.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
// a stone's face redrawn inside its own outline: grey grain lit upper left, specks, and the rune cut into it
function stoneFace(C, c, rx, ry, rot, rune, glow) { const cid = 'st' + C.id_(), gid = 'sg' + C.id_();
  C.def(`<clipPath id="${cid}"><ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${rot} ${f(c[0])} ${f(c[1])})"/></clipPath><radialGradient id="${gid}" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#8a867c"/><stop offset="0.55" stop-color="#55514a"/><stop offset="1" stop-color="#26221e"/></radialGradient>`);
  C.raw(`<g clip-path="url(#${cid})"><rect x="${f(c[0] - rx * 1.5)}" y="${f(c[1] - ry * 1.5)}" width="${f(rx * 3)}" height="${f(ry * 3)}" fill="url(#${gid})"/>`);
  for (let i = 0; i < 26; i++) { const q = [c[0] + (C.r() - 0.5) * rx * 2, c[1] + (C.r() - 0.5) * ry * 2], r = 0.8 + C.r() * 2.4; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${C.r() < 0.5 ? '#d8d4c8' : '#2a2622'}" opacity="0.7"/>`); }
  C.raw('</g>');
  if (glow) EL.glow(C, c, rx * 1.3, glow, 0.85);
  for (const st of EL.runePts(rune, c, ry * 1.6, { a: rot })) C.raw(`<path d="${CK.pathD(st, false)}" fill="none" stroke="${EL.INKC[glow].glow}" stroke-width="${f(ry * 0.42)}" stroke-linecap="round" opacity="0.55"/>`);
  EL.runeCut(C, rune, c, ry * 1.6, { a: rot, groove: glow ? EL.INKC[glow].dark : '#1a1612', lip: glow ? EL.INKC[glow].lit : '#e8e4d8', wall: '#2a2622', w: ry * 0.17 });
}
module.exports = () => {
  const id = 'el_twin_sigil', C = hy.card(id, { land: [780, 300], course: 'fire' });
  P.inkDefs(C);
  const F = hy.foe(C, 'recoil', { at: [880, 608], h: 450 });
  const hit = EL.onFoe(F, 0.46, 0.22), dir = [0.94, 0.34], s = 0.34;   // the fire stone strikes its measured breast
  // the elementalist, small at the left, his throwing arm (the far one, clear of his face) still high from the second throw, the other back for balance
  const R = EL.hero(C, { torso: 14, head: -12, upperarm_f: -112, forearm_f: 8, hand_f: 30, upperarm_n: 34, forearm_n: 64, hand_n: 20, thigh_n: -30, shin_n: 34, thigh_f: 26, shin_f: 6 }, [110, 470], 0.86, { hide: ['sign', 'book'] });
  P.ground(C, 140, 120, 600); R.put();
  // the frost stone, behind on the same line, turning, its cord flying back; the cold streaming off it as pale streaks
  const vb = [hit[0] - dir[0] * 330, hit[1] - dir[1] * 330 - 30];
  for (let k = 0; k < 4; k++) P.dry(C, [[vb[0] - 260 + k * 10, vb[1] - 50 + k * 26], [vb[0] - 120, vb[1] - 20 + k * 14], [vb[0] - 40, vb[1] - 8 + k * 8]], 10 - k * 1.5, '#dceaf2', { dry: 1, op: 0.5, bristles: 4, body: false, profile: t => 0.2 + t * 0.8 });
  C.streaks({ from: [vb[0] - 60, vb[1]], dir: [-dir[0], -dir[1]], n: 5, len: 160, spread: 70, col: C.pal[3], op: 0.4 });
  const va = -64; EL.pinPart(C, id, [705, 380], vb, va, s, [[490, -10], [925, -10], [925, 585], [490, 585]]);
  stoneFace(C, vb, 186 * s, 168 * s, va + 10, 'frost', 'frost');
  { const pts = []; for (let i = 0; i <= 8; i++) { const t = (200 + i * 17) * Math.PI / 180; pts.push([vb[0] + Math.cos(t) * 196 * s, vb[1] + Math.sin(t) * 180 * s]); } P.rime(C, pts, 9); }
  // the fire stone at the foe's breast: its flight streaks, the flame bursting out round it where it strikes
  C.streaks({ from: [hit[0] - 90, hit[1] - 20], dir: [-dir[0], -dir[1]], n: 6, len: 200, spread: 80, col: C.pal[3], op: 0.45 });
    C.raw(FX.impact(C.r, 'fire', [hit[0] + 10, hit[1] - 10], 84, { dir: [0.4, 1] }));
  const ap = [hit[0] - 40, hit[1] + 6], aa = -18;
  EL.pinPart(C, id, [245, 610], ap, aa, s, [[-10, 395], [500, 395], [500, 815], [-10, 815]]);
  stoneFace(C, [ap[0] - 4, ap[1] - 2], 218 * s, 170 * s, aa - 14, 'fire', 'fire');
  C.raw(FX.impact(C.r, 'fire', [ap[0] + 50, ap[1] - 70], 46, { dir: [0.6, -1] }));
  for (const [dx, dy, a] of [[-30, -60, 20], [-50, 50, 140], [-14, 80, 200]]) P.chip(C, [hit[0] + dx, hit[1] + dy], a, 0.45, '#2a1a10');
  return C.svg();
};
