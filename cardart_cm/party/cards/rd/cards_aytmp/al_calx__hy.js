const K = require('../r2kit'), BM = require('../parts_bm'), M4 = require('../parts_al4'), {hy}=K;
module.exports = () => { const C = hy.card('al_calx', { land: [600, 420] }); C.raw('<rect width="1120" height="612" fill="#7a6a58"/>');
 [[2,14],[14,0],[-10,14],[-22,10]].forEach(([t,h],i)=>{ const x=170+i*265; const B = BM.man(C, { at: [x, 560], scale: 1.1, mirror: true, pose: { torso: t, head: h }, noBill: true, n: [x-130,520], f: [x-170, 520], feet: { n: [x-150, 760], f: [x-180, 760] }, dx: -5, lit:'#ffb060' }); B.put(); });
 return C.svg(); };
