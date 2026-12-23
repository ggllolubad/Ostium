'use strict';
// parts_lvd: Duelist cards fitted to the new figure (2026-12-23). R = U.fit(...). Rule: never R.bbox('head') for him (the rig files part of his sleeve under the head): use headP / headBox.
const K = require('./r2kit'), U = require('./parts_du2'), T6 = require('./parts_du6'), H8 = require('./parts_du8'), X = require('./parts_x1'), O2 = require('./parts_or2'), D9 = require('./parts_du9'), B2 = require('./parts_bm2'), { hy, f, smooth, INK } = K, { line, body } = X;
const D2 = Math.PI / 180, HC = [296, 210], ca = Math.cos(-0.1), sa = Math.sin(-0.1);
// headP: a point of his face on the card, in head heights from the middle of the skull (eye 0.115,-0.06 ; lips 0.33,0.27 ; nose tip 0.4,0.12 ; ear lobe -0.19,0.18 ; crown 0,-0.54)
const headP = (R, x, y) => R.P('head', [HC[0] + (x * ca - y * sa) * 96, HC[1] + (x * sa + y * ca) * 96]);
const headBox = R => { const q = [[-0.4, -0.2], [0, -0.56], [0.42, 0.12], [0.3, 0.5], [0.1, 0.56], [0.3, -0.4]].map(p => headP(R, ...p)); return [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]; };
const headK = R => { const a = headP(R, 0, 0), b = headP(R, 1, 0); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 96; };
// wink: his near eye squeezed shut, on his own face
function wink(C, R, { skin = '#96705a' } = {}) { const k = headK(R), Q = (x, y) => headP(R, x, y), P = q => q.map(e => Q(...e));
  K.lit(C, () => { C.raw(`<path d="${smooth(P([[0.035, -0.05], [0.07, -0.098], [0.12, -0.108], [0.175, -0.09], [0.198, -0.055], [0.15, -0.02], [0.09, -0.014]]), true, 0.8)}" fill="${skin}"/>`);
    line(C, P([[0.05, -0.066], [0.085, -0.047], [0.125, -0.041], [0.182, -0.056]]), 3 * k, '#120a07'); line(C, P([[0.06, -0.086], [0.11, -0.096], [0.17, -0.082]]), 1.2 * k, '#3a2418', 0.7); line(C, P([[0.075, -0.018], [0.12, -0.012], [0.165, -0.024]]), 1.2 * k, '#3a2418', 0.7);
    // the far eye stays open past the bridge of his nose
    C.raw(`<path d="${smooth(P([[0.248, -0.06], [0.272, -0.084], [0.305, -0.084], [0.326, -0.064], [0.3, -0.046], [0.268, -0.046]]), true, 0.8)}" fill="#e4d8bc" stroke="#120a07" stroke-width="${f(1.1 * k)}"/>`); { const e = Q(0.299, -0.065); C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(1.7 * k)}" fill="#160e0a"/>`); } line(C, P([[0.24, -0.064], [0.272, -0.09], [0.308, -0.09], [0.332, -0.066]]), 1.8 * k, '#120a07');
    for (const [y, l] of [[-0.086, 0.055], [-0.062, 0.07], [-0.036, 0.055]]) line(C, P([[0.04, y * 0.9 - 0.006], [0.04 - l, y * 1.5 + 0.034]]), 1.3 * k, '#2a1810', 0.75); }, { dx: 0, dy: 0 }); }
// noRing: runs fn (R.draw() ...) with the rig's faint earring left out ; ring: a small solid iron ring through his ear lobe (gold is for holy things only)
function noRing(C, fn) { const raw = C.raw; C.raw = q => raw.call(C, q.replace(/<(path|polyline|polygon)\b[^>]*#8a8680[^>]*\/>/g, '')); try { fn(); } finally { C.raw = raw; } }
function ring(C, R) { const k = headK(R), p = headP(R, -0.2, 0.205), r = 3.3 * k; for (const [c, w] of [['#120d0a', 2.5], ['#8d8a84', 1.2]]) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(r * 0.72)}" ry="${f(r)}" fill="none" stroke="${c}" stroke-width="${f(w * k)}"/>`); line(C, [[p[0] - r * 0.7, p[1] - r * 0.2], [p[0] - r * 0.55, p[1] + r * 0.6]], 0.8 * k, '#f4eee0', 0.9); const e = headP(R, -0.195, 0.172); C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(1.5 * k)}" fill="#6a4634"/>`); }
// held: his sword (or dagger) through a fist that is already drawn. The hand must have been turned to it: give fit aimN / aimF = a. Blade and hilt over the figure, then the bare fist (no halo, no rim) round the grip
function held(C, R, s, a, L, { w = 9, k = 1.1, wet = null, dagger = false, over } = {}) { const g = R.J('hand_' + s); (dagger ? T6.dag : T6.steel)(C, g, a, L, dagger ? { k, wet } : { w, k, wet }); if (over) over(g); K.lit(C, () => H8.foreLight(C, R, s, ['hand_' + s]), { dx: 0, dy: 0 }); return g; }
// openGlove: his dark leather glove, hand open, in the rig's own drawing: wrist w, fingers along a. Draw before R.top forearm, so the sleeve's own cuff closes over it
function openGlove(C, w, a, k = 1, { flip = false, spread = 0.42, curl = 0.18, rim = '#ffd89c', dx = 3, dy = 3 } = {}) { K.lit(C, () => O2.palm(C, w, a, k, { skin: '#54402f', spread, curl, flip }), { dx, dy, rim }); }
Object.assign(module.exports, { headP, headBox, headK, wink, noRing, ring, held, openGlove });
