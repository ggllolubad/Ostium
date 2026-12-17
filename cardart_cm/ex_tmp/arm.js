const { rigFig } = require(process.cwd()+'/rig'), Kit = require(process.cwd()+'/kit');
const cls='oracle_chronomancer', o={ at: [318, 668], scale: 2.0, hide: ['staff','hourglass','robe_front'] };
const cen = pts => pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);
for (let u=-170; u<=30; u+=20) { let row=[]; for (let a=-150; a<=150; a+=30) { const R=rigFig(new Kit.Card('x',{back:false}),cls,{torso:4,head:14,upperarm_f:u,forearm_f:a},o); const e=R.J('forearm_f'), h=R.J('hand_f'), q=cen(R.pts('hand_f')); row.push(`${a}:${q.map(Math.round)}/${Math.round(Math.atan2(h[1]-e[1],h[0]-e[0])*180/Math.PI)}`);} console.log(u, row.join(' ')); }
