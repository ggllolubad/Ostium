const { rigFig } = require(process.cwd()+'/rig'), Kit = require(process.cwd()+'/kit');
const cls='oracle_chronomancer', o={ at: [904, 520], scale: 1.42, mirror: true, hide: ['staff','hourglass','robe_front','upperarm_f','forearm_f','hand_f'] };
const cen = pts => pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);
let best=[]; for (let u=-170; u<=170; u+=10) for (let a=-170; a<=170; a+=10) { const R=rigFig(new Kit.Card('x',{back:false}),cls,{torso:2,head:-6,upperarm_n:u,forearm_n:a},o); const q=cen(R.pts('hand_n')); best.push([Math.hypot(q[0]-840,q[1]-354),u,a,q.map(Math.round)]); }
best.sort((a,b)=>a[0]-b[0]); console.log(best.slice(0,6));
const R=rigFig(new Kit.Card('x',{back:false}),cls,{},o); console.log('shoulder', R.J('upperarm_n').map(Math.round), 'elbow', R.J('forearm_n').map(Math.round));
