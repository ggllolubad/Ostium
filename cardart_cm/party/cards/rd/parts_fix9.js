'use strict';
// parts_fix9 (2026-12-22, repairer RX): helpers of the round "al_repairs5" and "live_repairs25".
const K = require('./r2kit'), A = require('./parts_al'), A3 = require('./parts_al3'), PV = require('./parts_pv'), { f, smooth, INK } = K;
// clipX: fn(C) drawn only where x0 <= x <= x1: one long rod in two passes (one part held inside a figure, the rest after it) without a joint
function clipX(C, x0, x1, fn) { const id = 'cx' + C.id_(); C.def(`<clipPath id="${id}"><rect x="${f(x0)}" y="-60" width="${f(x1 - x0)}" height="760"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); fn(C); C.raw('</g>'); }
module.exports = { clipX };
