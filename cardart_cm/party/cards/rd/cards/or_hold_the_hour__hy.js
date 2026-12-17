'use strict';
// Hold the Hour (hybrid): the oracle's hand presses flat on a great clock face and pins its minute hand against its
// travel; on the right a foe is caught mid-stride, cleaver up, held still with no blur, and the dust hangs in the air.
const hy = require('../hy');
const P = require('../parts');
const { smooth, capsule, f } = require('../kit');
module.exports = () => {
  const C = hy.card('or_hold_the_hour', { land: [520, 330] }), pal = C.pal;
  const O = [410, 318], RR = 236, deg = Math.PI / 180, on = (a, r) => [O[0] + Math.cos(a * deg) * r, O[1] + Math.sin(a * deg) * r];
  hy.foe(C, 'raise', { at: [950, 610], h: 470 });
  C.raw('<g filter="url(#fig)">');
  // the clock: a brass bezel, a bone face with a chapter ring, twelve hour bars and the minute ticks
  C.cel(`M${O[0] - RR},${O[1]}a${RR},${RR} 0 1,0 ${2 * RR},0a${RR},${RR} 0 1,0 ${-2 * RR},0Z`, '#8a6a2c', { w: 5, light: `M${O[0] - RR},${O[1]}a${RR},${RR} 0 0,1 ${2 * RR},0l-14,0a${RR - 14},${RR - 14} 0 0,0 ${-2 * RR + 28},0Z`, li: 'rgba(255,230,170,0.4)' });
  const r1 = RR - 24;
  C.cel(`M${O[0] - r1},${O[1]}a${r1},${r1} 0 1,0 ${2 * r1},0a${r1},${r1} 0 1,0 ${-2 * r1},0Z`, '#d8cbb0', { w: 4, shadow: `M${O[0] - r1},${O[1]}a${r1},${r1} 0 0,0 ${2 * r1},0a${r1 * 0.9},${r1 * 0.75} 0 0,1 ${-2 * r1},0Z`, sh: 'rgba(40,20,50,0.3)' });
  C.raw(`<circle cx="${O[0]}" cy="${O[1]}" r="${r1 - 30}" fill="none" stroke="#3a2a30" stroke-width="2.5" opacity="0.8"/><circle cx="${O[0]}" cy="${O[1]}" r="${r1 - 62}" fill="none" stroke="#3a2a30" stroke-width="2" opacity="0.6"/>`);
  for (let m = 0; m < 60; m++) { const a = m * 6 - 90, big = m % 5 === 0, p = on(a, r1 - 6), q = on(a, r1 - (big ? 40 : 18));
    C.line(`M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}`, { w: big ? 9 : 2.5, col: '#2a1c22', cap: big ? 'butt' : 'round' }); }
  // the hands: the hour hand toward ten, the minute hand toward ten past, both of blackened iron
  const hand = (a, len, w, tail) => { const u = [Math.cos(a * deg), Math.sin(a * deg)], n = [-u[1], u[0]], at = (k, s) => [O[0] + u[0] * k + n[0] * s, O[1] + u[1] * k + n[1] * s];
    return smooth([at(-tail, 0), at(-tail * 0.6, w * 0.8), at(len * 0.55, w), at(len * 0.7, w * 1.8), at(len, 0), at(len * 0.7, -w * 1.8), at(len * 0.55, -w), at(-tail * 0.6, -w * 0.8)], true, 0.3); };
  C.cel(hand(-150, 120, 9, 26), '#241a20', { w: 3.5, rough: false });
  const MA = -38, ML = 196;
  C.cel(hand(MA, ML, 6, 34), '#241a20', { w: 3.5, rough: false });
  C.raw(`<circle cx="${O[0]}" cy="${O[1]}" r="15" fill="#8a6a2c" stroke="#140a10" stroke-width="3.5"/>`);
  C.raw('</g>');
  // the oracle's arm in from the lower right: a wide dark sleeve with a gilt cuff, the hand laid flat on the face, two
  // fingers pinning the minute hand from the side it turns toward, so the iron runs on past the fingertips
  const mp = on(MA, ML * 0.52), fa = -128 * deg, fu = [Math.cos(fa), Math.sin(fa)], fn = [-fu[1], fu[0]];
  const palm = [mp[0] - fu[0] * 70 + fn[0] * 8, mp[1] - fu[1] * 70 + fn[1] * 8], wrist = [palm[0] - fu[0] * 44, palm[1] - fu[1] * 44];
  const SK = '#cdb9a6', SK2 = '#b8a08c', ROBE = '#2c2238';
  C.raw('<g filter="url(#fig)">');
  C.fill(capsule([wrist[0] - fu[0] * 420, wrist[1] - fu[1] * 420], [wrist[0] - fu[0] * 36, wrist[1] - fu[1] * 36], 96, 58), ROBE, 1, 'stroke="#0a060e" stroke-width="5" stroke-linejoin="round"');
  C.fill(capsule([wrist[0] - fu[0] * 420 + fn[0] * 40, wrist[1] - fu[1] * 420 + fn[1] * 40], [wrist[0] - fu[0] * 50 + fn[0] * 30, wrist[1] - fu[1] * 50 + fn[1] * 30], 40, 20), '#1a1424', 0.8);
  const bd = (k, w) => [wrist[0] - fu[0] * k + fn[0] * w, wrist[1] - fu[1] * k + fn[1] * w];
  C.cel(smooth([bd(26, -52), bd(30, 0), bd(26, 52), bd(46, 58), bd(50, 0), bd(46, -58)], true, 0.6), '#8a6a2c', { w: 4, rough: false });
  C.cel(capsule([wrist[0] - fu[0] * 22, wrist[1] - fu[1] * 22], palm, 28, 40), SK, { w: 4, rough: false, shadow: capsule([wrist[0] - fu[0] * 22 + fn[0] * 22, wrist[1] - fu[1] * 22 + fn[1] * 22], [palm[0] + fn[0] * 30, palm[1] + fn[1] * 30], 14, 18), sh: 'rgba(60,30,40,0.3)' });
  for (let i = 0; i < 4; i++) { const off = (i - 1.5) * 19, len = [70, 80, 74, 58][i];
    const a = [palm[0] + fn[0] * off + fu[0] * 24, palm[1] + fn[1] * off + fu[1] * 24], b = [a[0] + fu[0] * len, a[1] + fu[1] * len];
    C.cel(capsule(a, b, 10.5, 9), i % 2 ? SK2 : SK, { w: 3.5, rough: false });
    if (i < 2) C.raw(`<ellipse cx="${f(b[0] - fu[0] * 4)}" cy="${f(b[1] - fu[1] * 4)}" rx="6" ry="4" fill="#efe2d4" opacity="0.7" transform="rotate(${f(fa / deg)} ${f(b[0] - fu[0] * 4)} ${f(b[1] - fu[1] * 4)})"/>`); }
  C.cel(capsule([palm[0] - fn[0] * 34 - fu[0] * 6, palm[1] - fn[1] * 34 - fu[1] * 6], [palm[0] - fn[0] * 62 + fu[0] * 28, palm[1] - fn[1] * 62 + fu[1] * 28], 11, 9), SK2, { w: 3.5, rough: false });
  C.raw('</g>');
  // the strain where the iron is held: the minute hand's tip trembling against the hold, short tick marks
  const tip = on(MA, ML);
  const tu = [Math.cos(MA * deg), Math.sin(MA * deg)], tn = [-tu[1], tu[0]];
  for (const k of [-1, 1]) C.line(`M${f(tip[0] + tn[0] * k * 14 + tu[0] * 6)},${f(tip[1] + tn[1] * k * 14 + tu[1] * 6)}l${f(tn[0] * k * 12 + tu[0] * 4)},${f(tn[1] * k * 12 + tu[1] * 4)}`, { w: 3, col: pal[3], op: 0.85 });
  // the dust held still in the air, each grain sharp, none trailing
  for (let i = 0; i < 34; i++) { const x = 60 + ((i * 271) % 1000), y = 40 + ((i * 157) % 540), r = 1.6 + (i % 4) * 0.9;
    C.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="${pal[3]}" opacity="${0.45 + (i % 3) * 0.15}"/>`); }
  return C.svg();
};
