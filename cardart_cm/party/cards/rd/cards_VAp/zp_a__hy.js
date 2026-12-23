'use strict';
const K=require('../r2kit'),M=require('../parts_ve4');const {hy}=K;
module.exports=()=>{const C=hy.card('ve_open_hand',{land:[420,330]});C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#5a6068"/>');
let R=M.monk(C,{torso:0,head:0},{at:[170,330],scale:.9},{n:{to:[300,240],open:true},f:{to:[290,330],grip:90}});R.draw();
R=M.monk(C,{torso:8,head:0},{at:[440,350],scale:.9,legs:{n:{a:[380,560]},f:{a:[540,560]}}},{n:{to:[600,250],grip:90},f:{to:[560,170],open:true,bend:1}});R.draw();
R=M.monk(C,{torso:4,head:4},{at:[790,400],scale:.9,legs:{n:{k:[790,545],a:[690,560]},f:{a:[870,560]}}},{n:{to:[900,430],flat:true},f:{to:[930,330],grip:60}});R.draw();
R=M.monk(C,{torso:0,head:0},{at:[1010,330],scale:.9,legs:null},{n:{to:[1000,180],open:true,fold:[2,3],bend:1},f:{to:[1080,430],grip:0}});R.draw();
return C.svg();};
