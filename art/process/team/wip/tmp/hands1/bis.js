const { chromium } = require('playwright');const W='/home/claude/ostium/art/party/worlds/',fs=require('fs');
(async()=>{const [k]=process.argv.slice(2);const D=require(W+k),h=D.heroes[0],f=h.build();const defs=f.sharedDefs()+f.defs.join('\n');const L=require('/home/claude/ostium/art/party/layers_fast.js');
const runs=f.runs();const br=await chromium.launch({args:['--disable-gpu']});
for(let z=0;z<runs.length;z++){  const p=await br.newPage({viewport:{width:h.w,height:h.h}});p.setDefaultTimeout(40000);const t=Date.now();try{fs.writeFileSync('/tmp/_b.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${h.w}" height="${h.h}"><defs>${defs}</defs>${runs[z].body}</svg>`);await p.goto('file:///tmp/_b.svg');await p.screenshot({path:'/tmp/_b.png'});console.log(z,runs[z].bone,runs[z].body.length,Date.now()-t)}catch(e){console.log(z,runs[z].bone,runs[z].body.length,'HANG',e.message.slice(0,60));fs.copyFileSync('/tmp/_b.svg','/tmp/_hang.svg')}; p.close().catch(()=>0)}
process.exit(0)})()
