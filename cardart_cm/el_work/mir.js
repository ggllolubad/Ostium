const RD='/home/claude/cardart_cm/party/cards/rd/';
const K=require(RD+'r2kit'),EL=require(RD+'parts_el'),{hy,f}=K;
module.exports=()=>{const C=hy.card('el_glass_halo',{});
 [[{torso:-6,head:-6,upperarm_f:-150,forearm_f:20,upperarm_n:10,forearm_n:100,hand_n:20},200],[{torso:-6,head:-6,upperarm_f:-120,forearm_f:60,upperarm_n:10,forearm_n:100,hand_n:20},480],[{torso:-4,head:8,upperarm_f:-100,forearm_f:70,upperarm_n:-20,forearm_n:60},760]].forEach(([p,x])=>{const A=EL.ally(C,'elementalist',p,[x,470],0.9,{mirror:true,hide:['sign','book']}); A.put(); const g=A.grip(),e=A.eye(); C.raw(`<circle cx="${f(g[0])}" cy="${f(g[1])}" r="6" fill="#ff0"/><circle cx="${f(e[0])}" cy="${f(e[1])}" r="5" fill="#0f0"/>`);});
 return C.svg();};
