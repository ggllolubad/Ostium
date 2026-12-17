const { rigFig } = require(process.cwd()+'/rig'), Kit = require(process.cwd()+'/kit');
const cls='oracle_chronomancer', o={ at: [330, 488], scale: 1.36, hide: ['staff','hourglass','robe_front'] };
const cen = pts => pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);
for (const side of ['n','f']) { let mx=[0,0]; const R0=rigFig(new Kit.Card('x',{back:false}),cls,{},o); console.log(side,'shoulder',R0.J('upperarm_'+side).map(Math.round), 'head', R0.bbox('head').map(Math.round));
 for (let u=-170; u<=60; u+=10) for (let a=-150; a<=150; a+=10) { const R=rigFig(new Kit.Card('x',{back:false}),cls,{torso:6,['upperarm_'+side]:u,['forearm_'+side]:a},o); const q=cen(R.pts('hand_'+side)); if (q[1]>300 && q[1]<520 && q[0]>mx[0]) mx=[q[0],q[1],u,a]; }
 console.log(side,'max x reach between y300..520', mx.map(Math.round)); }
