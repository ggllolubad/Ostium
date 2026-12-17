'use strict';
// Corked Bottle (hybrid): the apothecary swings a heavy corked stoneware bottle by its neck like a club and cracks it
// against the foe's hood. The bottle never leaves the hand: the cork shoots out of its mouth below the fist, and the
// spirit flares out of the crack where it meets the hood.
const hy = require('../hy');
const { smooth, capsule } = require('../kit');
module.exports = () => {
  const C = hy.card('al_corked_bottle', { land: [700, 150] }), pal = C.pal;
  const pose = { torso: 12, head: -6, upperarm_n: -112, forearm_n: 36, hand_n: -10, upperarm_f: 90, forearm_f: 10, thigh_n: -50, shin_n: 50, thigh_f: 36, shin_f: 4 };
  const R = hy.heroProbe(C, 'alchemist_apothecary', pose, { at: [290, 500], scale: 0.95, hide: ['flask', 'bandage'], hand: 'hand_n', act: 'strike' });
  const el = R.J('forearm_n'), wr = R.J('hand_n'), d = [wr[0] - el[0], wr[1] - el[1]], L = Math.hypot(d[0], d[1]), fu = [d[0] / L, d[1] / L];
  // the bottle's axis: cocked up from the forearm like a club's haft, the body above the fist
  const ang = Math.atan2(fu[1], fu[0]) - 50 * Math.PI / 180, ax = [Math.cos(ang), Math.sin(ang)], nx = [-ax[1], ax[0]];
  const fist = [wr[0] + fu[0] * 22, wr[1] + fu[1] * 22], at = (k, w) => [fist[0] + ax[0] * k + nx[0] * w, fist[1] + ax[1] * k + nx[1] * w];
  // the crack is low on the body's flank, where it meets the crown of the hood; the foe is placed so its crown is there
  const K = 120, hitP = at(K, 46);
  const F = hy.foeAt(C, 'recoil', 'head', [hitP[0] + 30, hitP[1] + 56], { h: 500, feet: 610, fit: true });
  R.draw();
  const pt = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  // the bottle: a short neck in the fist, a broad shoulder, a heavy round-bottomed body in grey salt glaze with a cobalt
  // band; it carries the figures' halo so it stands off the fire's field
  C.raw('<g filter="url(#fig)">');
  const body = smooth([at(10, -12), at(40, -16), at(70, -40), at(110, -44), at(190, -42), at(214, -30), at(220, 0), at(214, 30), at(190, 42), at(110, 44), at(70, 40), at(40, 16), at(10, 12)], true, 0.5);
  C.cel(body, '#a8a496', { w: 4.5, shadow: smooth([at(70, 10), at(110, 44), at(190, 42), at(214, 30), at(220, 8), at(110, 12)], true, 0.5), light: smooth([at(80, -36), at(180, -38), at(180, -24), at(84, -22)], true, 0.5), li: 'rgba(255,250,235,0.5)' });
  C.cel(smooth([at(92, -43), at(178, -43), at(178, 43), at(92, 43)], true, 0.2), '#2c4c8c', { w: 0, tone: 0.1, op: 0.9 });
  C.cel(smooth([at(-30, -11), at(12, -12), at(12, 12), at(-30, 11)], true, 0.3), '#c8c2b0', { w: 4 });
  C.line(`M${pt([at(92, -42), at(92, 42)]).replace(' ', 'L')}`, { w: 3, col: '#3a200c', op: 0.7 });
  C.line(`M${pt([at(178, -43), at(178, 43)]).replace(' ', 'L')}`, { w: 3, col: '#3a200c', op: 0.7 });
  C.raw('</g>');
  // the crack, on the body's flank against the hood, and the spirit flaring out of it
  C.line(`M${pt([at(K + 10, 44), at(K, 30), at(K + 8, 20), at(K - 4, 6), at(K + 2, -6)]).split(' ').join('L')}`, { w: 4, col: '#1a0c04' });
  C.line(`M${pt([at(K, 30), at(K - 18, 34), at(K - 26, 26)]).split(' ').join('L')}`, { w: 3, col: '#1a0c04' });
  hy.hit(C, [hitP[0] + 4, hitP[1] - 2], 100, [0.6, -1], { on: F });
  // the cork shot out of the mouth below the fist, a spurt of spirit after it
  const mouth = at(-26, 0), cd = [-ax[0], -ax[1]], ck = [mouth[0] + cd[0] * 90 - nx[0] * 20, mouth[1] + cd[1] * 90 - nx[1] * 20];
  C.line(`M${mouth[0].toFixed(1)},${mouth[1].toFixed(1)}Q${(mouth[0] + cd[0] * 50).toFixed(1)},${(mouth[1] + cd[1] * 50).toFixed(1)} ${ck[0].toFixed(1)},${ck[1].toFixed(1)}`, { w: 2, col: pal[3], op: 0.6 });
  C.cel(capsule([ck[0] - cd[0] * 14, ck[1] - cd[1] * 14], [ck[0] + cd[0] * 14, ck[1] + cd[1] * 14], 13, 11), '#b08858', { w: 3.5, rough: false });
  C.drops([[mouth[0] + cd[0] * 34, mouth[1] + cd[1] * 34, 0.8], [mouth[0] + cd[0] * 56 + nx[0] * 10, mouth[1] + cd[1] * 56 + nx[1] * 10, 0.6], [mouth[0] + cd[0] * 46 - nx[0] * 14, mouth[1] + cd[1] * 46 - nx[1] * 14, 0.55]], '#e8c070', { r: 8, dir: cd });
  return C.svg();
};
