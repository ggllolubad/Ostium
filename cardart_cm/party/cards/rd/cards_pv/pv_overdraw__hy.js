'use strict';
// Overdraw (BLOCKOUT). Close crop on the bow at the moment of loosing (his fists at the edges, no head). Chain: the
// prod bent far past safe (its tips swept back much further than spanned) -> the string snapping forward -> the tiller
// splitting at the prod's lashing: a long crack, a splinter flying off, the bridle fraying (shuffle a Fouled Bolt).
const K = require('../r2kit'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_overdraw', { land: [760, 200] });
  A.blk(C, [[60, 380], [900, 260], [910, 300], [70, 420]], '#5c412e', 'tiller (close)');
  A.blk(C, [[860, 40], [930, 280], [860, 580]], '#7f868d', 'prod bent far back', { close: false, w: 30 });
  A.blk(C, [[760, 300], [900, 250]], '#2a1a0e', 'crack', { close: false, w: 6 });
  A.blk(C, [[930, 200], [1000, 150], [1010, 170], [940, 215]], '#d6b88c', 'splinter flying');
  A.blk(C, A.ellP([250, 430], 60, 50), '#3a2a22', 'his fist (rig, cropped)');
  return C.svg();
};
