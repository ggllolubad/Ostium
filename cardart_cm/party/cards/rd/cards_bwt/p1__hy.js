'use strict';
const K=require('../r2kit'),Kit=require('../kit'),{rigFig}=require('../rig'),{hy}=K;
module.exports=()=>{const C=hy.card('bw_blood_for_iron',{land:[560,260]});C.raw('<rect width="1120" height="612" fill="#777"/>');const P={newRest:true};
const show=(x,hide,p=P,extra={})=>{const R=rigFig(C,'bulwark',p,Object.assign({at:[x,330],scale:0.85,hide},extra));return R;};
const R=show(150,[]);show(430,['door']);show(700,['door','mace']);show(960,['door','mace','upperarm_f','forearm_f','hand_f']);
const X=rigFig(new Kit.Card('x',{back:false}),'bulwark',P,{at:[0,0],scale:1});
const out=X.bones().map(b=>b+' J'+X.J(b).map(Math.round)+' bb'+X.bbox(b).map(v=>Math.round(v)));require('fs').writeFileSync('/tmp/bones.txt',out.join('\n'));
const Y=rigFig(new Kit.Card('x',{back:false}),'bulwark',P,{at:[0,0],scale:1,hide:['door']});require('fs').appendFileSync('/tmp/bones.txt','\nNODOOR '+Y.bones().map(b=>b+Y.bbox(b).map(v=>Math.round(v))).join(' '));
return C.svg();};
