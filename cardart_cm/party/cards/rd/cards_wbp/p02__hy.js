'use strict'; const K=require('../r2kit'),PV=require('../parts_pv'),{hy}=K; const q=n=>require('../parts_'+n);
module.exports=()=>{const C=hy.card('w_drowned_undertow',{land:[560,330]}); q('bw5').drownedStair(C); return C.svg();};
