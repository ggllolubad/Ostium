'use strict';
const K=require('../r2kit'),M=require('../parts_ve4');const {hy}=K;
module.exports=()=>{const C=hy.card('ve_open_hand',{land:[420,330]});C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#5a6068"/>');
const pole=(a,b)=>C.raw(`<path d="M${a}L${b}" stroke="#14100c" stroke-width="16"/><path d="M${a}L${b}" stroke="#8a6a3c" stroke-width="10"/>`);
let R=M.monk(C,{torso:18,head:-6},{at:[190,370],scale:.95,mirror:true,legs:{n:{a:[290,570]},f:{a:[110,570]}}},{n:{to:[120,300],grip:-60},f:{to:[60,340],grip:-60}});R.draw({near:false});pole([30,360],[190,262]);R.top('f',['hand']);R.top('n');
R=M.monkBack(C,{at:[450,360],scale:.85},{n:{to:[320,250],open:true,view:'back',bend:-1},f:{to:[590,270],open:true,view:'back',bend:1,flip:true}});R.draw();
R=M.monk(C,{torso:-6,head:-10},{at:[690,340],scale:.9},{n:{to:[770,120],grip:-90,bend:1},f:{to:[800,330],flat:true}});R.draw();
R=M.monk(C,{torso:14,head:10},{at:[950,400],scale:.95,legs:{n:{k:[950,560],a:[850,575]},f:{k:[1000,560],a:[900,575]}}},{n:{to:[1050,400],flat:true,point:-10},f:{to:[1060,300],open:true,point:-80}});R.draw();
return C.svg();};
