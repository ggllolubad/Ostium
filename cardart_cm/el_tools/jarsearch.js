const hy=require('/home/claude/cardart_cm/party/cards/rd/hy'),EL=require('/home/claude/cardart_cm/party/cards/rd/parts_el'),P=require('/home/claude/cardart_cm/party/cards/rd/r2parts');const C=hy.card('el_spark',{});
const at=[220,470], sc=1.0; let best=[];
for (const a of [100,115,130]) for (const H of [170,200,230]) { const js=H/1112;
for (const uf of [-90,-75,-60,-45]) for (const ff of [-40,-20,0,20]) for (const hf of [-30,0,30])
for (const un of [-80,-60,-40,-20]) for (const fn of [20,50,80]) for (const hn of [-30,0,30]) {
  const pose={torso:8,head:-6,upperarm_f:uf,forearm_f:ff,hand_f:hf,upperarm_n:un,forearm_n:fn,hand_n:hn};
  const R=EL.hero(C,pose,at,sc,{hide:['sign','book']}); const g=R.grip(); const base=P.pinAt([25,290],g,a,js,[461,1085]); const pal=R.palm();
  const d=Math.hypot(base[0]-pal[0],base[1]-pal[1]); const cen=P.pinAt([25,290],g,a,js,[461,556]); const hd=R.J('head');
  const clear = cen[0]-hd[0];
  best.push({d,clear,a,H,pose,g:g.map(Math.round),cen:cen.map(Math.round)}); } }
best=best.filter(b=>b.clear>40).sort((x,y)=>x.d-y.d); console.log(JSON.stringify(best.slice(0,6),null,0));
