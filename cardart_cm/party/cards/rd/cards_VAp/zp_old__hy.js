'use strict';
const K=require('../r2kit'),M=require('../parts_vs2'),CK=require('../../card_kit');const {hy}=K;
module.exports=()=>{const C=hy.card('ve_open_hand',{land:[420,330]});C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#4a5058"/>');
const h=CK.hero('worlds/hero_vessel','vessel',{newRest:true},'heroes',{});C.def(h.defs);C.raw(`<g transform="translate(-20,-20) scale(0.8)">${h.body}</g>`);
const R=M.monk(C,{torso:4,head:0},{at:[560,330],scale:.95},{n:{to:[720,250],open:true},f:{to:[700,330],grip:90}});R.draw();
const R2=M.monk(C,{torso:4,head:0},{at:[900,330],scale:.95},{n:{to:[960,360],grip:0},f:{to:[1010,200],open:true,bend:1}});R2.draw();
return C.svg();};
