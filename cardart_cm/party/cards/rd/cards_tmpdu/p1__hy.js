const K=require('../r2kit'),A=require('../parts_al'),{hy}=K;
module.exports=()=>{const C=hy.card('du_parry',{land:[560,300]});C.body=[];C.raw('<rect width="1120" height="612" fill="#8a8a88"/>');
for(const [x,p,m] of [[140,{newRest:true},false],[420,{newRest:true},true]]){const R=A.fig(C,p,{cls:'duelist',at:[x,300],scale:0.85,mirror:m},{});R.draw();}
for(const [x,p,m] of [[700,{newRest:true},false],[980,{newRest:true},true]]){const R=A.fig(C,p,{cls:'hexweaver',at:[x,300],scale:0.85,mirror:m},{});R.draw();}
return C.svg();};
