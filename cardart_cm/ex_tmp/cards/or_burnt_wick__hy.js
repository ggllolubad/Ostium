const RD='/home/claude/cardart_cm/party/cards/rd/';
const K = require(RD+'r2kit'), P = require(RD+'r2parts'), X = require(RD+'parts_ex'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_burnt_wick', { land: [560, 300] }); P.inkDefs(C);
  const R = X.fig(C, 'oracle_chronomancer', {}, { at: [400, 560], scale: 2.6, hide: ['upperarm_n','forearm_n','hand_n'] }); R.draw();
  const R2 = X.fig(C, 'oracle_chronomancer', {}, { at: [700, 1100], scale: 2.2, hide: [] }); R2.draw();
  return C.svg();
};
