'use strict';
const K=require('../r2kit'),Kit=require('../kit'),{rigFig}=require('../rig'),{hy}=K;
module.exports=()=>{const C=hy.card('ve_censer',{land:[560,260]});C.raw('<rect width="1120" height="612" fill="#556"/>');const P={newRest:true};
rigFig(C,'vessel',P,{at:[150,330],scale:0.85});rigFig(C,'vessel',P,{at:[430,330],scale:0.85,hide:['sleeve_n','sleeve_f']});
rigFig(C,'vessel',P,{at:[720,330],scale:0.85,only:['upperarm_n','forearm_n','hand_n']});rigFig(C,'vessel',P,{at:[960,330],scale:0.85,only:['upperarm_f','forearm_f','hand_f']});
const X=rigFig(new Kit.Card('x',{back:false}),'vessel',P,{at:[0,0],scale:1});
require('fs').writeFileSync('/tmp/bones.txt',X.bones().map(b=>b+' J'+X.J(b).map(Math.round)+' bb'+X.bbox(b).map(v=>Math.round(v))).join('\n'));return C.svg();};
