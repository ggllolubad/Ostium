'use strict';
// Penitent's Lash (interim, 2026-12-22): the knotted cord alone, no foe near it (a cord round or beside a foe is never drawn: Cole's ruling).
const hy = require('../hy');
module.exports = () => { const C = hy.card('w_pyre_penitent_lash', { land: [560, 260] }); hy.V.rise(C, 'w_pyre_penitent_lash', { at: [560, 300], h: 380, rot: 62 }); return C.svg(); };
