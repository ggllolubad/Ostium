const K = require('../cover/paint/kit')(5, { W: 2400, H: 1000, HZ: 500 });
const E = require('./elev')(K);
K.raw(`<rect width="2400" height="1000" fill="#3a4258"/>`);
let x = 260;
for (const k of ['church', 'smithy', 'almonry', 'cellarium', 'infirmarium', 'guesthouse', 'scriptorium', 'sacristy', 'chapter', 'well']) {
  const b = E.B[k](); const sc = k === 'church' ? 0.42 : 0.5;
  K.raw(`<g transform="translate(${x} 950) scale(${sc})">${b.svg}</g>`); x += b.w * sc + 40;
}
K.write(process.argv[2]);
