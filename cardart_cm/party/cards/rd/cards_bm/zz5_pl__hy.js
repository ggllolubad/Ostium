const K = require('../r2kit'), { hy } = K;
module.exports = () => { const [m, n] = process.env.PL.split(':'), C = hy.card('bm_thrust', { land: [600, 260] }); require('../parts_' + m)[n](C, {}); C.raw(`<text x="20" y="60" font-size="60" fill="#fff" stroke="#000" stroke-width="2">${n}</text>`); return C.svg(); };
