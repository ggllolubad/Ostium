'use strict'; const K=require('../r2kit'),PV=require('../parts_pv'),{hy}=K; const q=n=>require('../parts_'+n);
module.exports=()=>{const C=hy.card('w_drowned_undertow',{land:[560,330]}); C.raw('<rect width="1120" height="612" fill="#334"/>');q('fix2').bigWave(C,[[-10,300],[300,120],[600,80],[900,200],[1130,340]]); return C.svg();};
