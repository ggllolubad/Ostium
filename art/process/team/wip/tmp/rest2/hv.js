// hv.js out.jpg variants.json-ish js : sheet of hand variants
const path=require('path');const RR='/home/claude/ostium/art/party/';const E=require(RR+'engine');const {hand}=require(RR+'rest/kit_hands');
const {chromium}=require('playwright');
(async()=>{const V=eval('('+require('fs').readFileSync(process.argv[3],'utf8')+')');const cols=Math.min(6,V.length),C=170,s=1.8;let o='',defs='';
V.forEach((v,i)=>{const f=new E.Fig({mode:'ink',seed:300+i,ink:'#1a120c',shadowTint:'#2a1f2a',keyTint:'#fff3d8',groundY:9990,wobble:1.8,inkW:1.6,inkHeavy:3.6});
const at=[85,85];const g=hand(f,at,Object.assign({dry:true},v));if(v.fore!==undefined){const a=v.fore*Math.PI/180;f.part(E.limb(E.add(g.wrist,[-70*Math.cos(a),-70*Math.sin(a)]),g.wrist,34,v.wr||26),{fill:v.skin||'#c79a78'});}
const o2=Object.assign({},v);if(v.bar!=null){const a=g.axis*Math.PI/180,d=[Math.cos(a)*50,Math.sin(a)*50];o2.thing=()=>{f.line([E.sub(g.bar,d),E.add(g.bar,d)],v.bw||9,'#1a120c',{straight:true});f.line([E.sub(g.bar,d),E.add(g.bar,d)],(v.bw||9)-3,'#a08050',{straight:true});};}
hand(f,at,o2);const q=f.svg();defs+=q.defs;const x=(i%cols)*C,y=Math.floor(i/cols)*C;o+=`<svg x="${x}" y="${y}" width="${C}" height="${C}" viewBox="0 0 170 170">${q.body}<text x="4" y="12" font-size="10" fill="#fff">${i} ${v.n||''} ax${g.axis.toFixed(0)}</text><circle cx="85" cy="85" r="1.5" fill="#0ff"/></svg>`;});
const W=cols*C,Hh=Math.ceil(V.length/cols)*C;const b=await chromium.launch(),p=await b.newPage({viewport:{width:Math.round(W*s),height:Math.round(Hh*s)}});
await p.setContent(`<body style="margin:0;background:#706f6c"><svg xmlns="http://www.w3.org/2000/svg" width="${W*s}" height="${Hh*s}" viewBox="0 0 ${W} ${Hh}"><defs>${defs}</defs>${o}</svg>`);await p.screenshot({path:process.argv[2],type:'jpeg',quality:92});await b.close();})();
