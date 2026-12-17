const RD='/home/claude/cardart_cm/party/cards/rd/';
const X = require(RD+'parts_hx'), { rigFig } = require(RD+'rig');
module.exports = () => { const C = X.blank(); rigFig(C, 'hexweaver', {}, { at: [300, 470], scale: 1.3, only: ['poppet'] }); return C.svg(); };
