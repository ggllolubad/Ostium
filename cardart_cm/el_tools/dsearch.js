const RD='/home/claude/cardart_cm/party/cards/rd/';
const hy=require(RD+'hy');const C=hy.card('el_wet_the_nib',{});
const target=JSON.parse(process.argv[2]); let best=null;
for (const un of [-140,-120,-100,-80,-60,-40,-20,0]) for (const fn of [-60,-40,-20,0,20,40]) for (const hn of [-40,-20,0,20,40,60]) for (const x of [280,320,360,400,440]) {
  const pose={torso:14,head:6,upperarm_n:un,forearm_n:fn,hand_n:hn,upperarm_f:-20,forearm_f:-60,thigh_n:-30,shin_n:30,thigh_f:24};
  const R=hy.heroProbe(C,'duelist',pose,{at:[x,470],scale:1.05}); const t=R.tip('rapier'), h=R.J('hand_n');
  const d=Math.hypot(t[0]-target[0],t[1]-target[1]); const L=Math.hypot(t[0]-h[0],t[1]-h[1]); const dy=(t[1]-h[1])/L;
  const sc=d+ (dy<0.6?200:0); if(!best||sc<best.sc) best={sc,d,dy,pose,x,t,h}; }
console.log(JSON.stringify(best));
