// A quick look with a file named, so that another calling's unfinished file cannot stop it, and the standing figure taken apart:
//   node kit_draft.js ./bulwark.js <id> <out.jpg> <scale> [x0,y0,x1,y1] [--stand]     GRID=1 before it lays the drawing's own units over the picture
//   node kit_draft.js --sheet ./bulwark.js <id> <out.jpg>     every numbered run of the standing figure by itself, with its joints
'use strict';
const path=require('path'),E=require('/home/claude/ostium/art/party/engine');let A=process.argv.slice(2);
const T='';
const get=(f,k)=>require(T+f).heroes.find(h=>h.key===k);
async function shot(html,w,h,out){const {chromium}=require('playwright');const b=await chromium.launch(),p=await b.newPage({viewport:{width:Math.ceil(w),height:Math.ceil(h)}});await p.setContent(`<html><body style="margin:0;background:#706f6c">${html}</body></html>`);await p.screenshot({path:out,type:'jpeg',quality:92});await b.close();}
(async()=>{
 if(A[0]==='--sheet'){const h=get(A[1],A[2]),g=h.standing(),R=g.runs(),d=g.sharedDefs()+g.defs.join('\n');const cols=6,s=0.5,W=h.w||600;let x=0,y=0,o='',n=0;const cw=W*s,ch=820*s;
  const only=A[4]?A[4].split(',').map(Number):R.map((_,i)=>i);
  for(const i of only){o+=`<svg x="${(n%cols)*cw}" y="${Math.floor(n/cols)*ch}" width="${cw}" height="${ch}" viewBox="0 0 ${W} 820"><rect width="${W}" height="820" fill="none" stroke="#444"/>${R[i].body}<text x="8" y="40" font-size="34" fill="#fff">${i} ${R[i].bone}</text></svg>`;n++;}
  const hh=Math.ceil(n/cols)*ch;await shot(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw*cols}" height="${hh}"><defs>${d}</defs>${o}</svg>`,cw*cols,hh,A[3]);
  console.log(R.map((r,i)=>i+':'+r.bone).join(' '));for(const[k,j]of Object.entries(g.joints))console.log(k,j.pivot.join(','),'<',j.parent);return;}
 const st=A.includes('--stand');A=A.filter(a=>a!=='--stand');const [f,k,out,sc,cr]=A,h=get(f,k),s=+sc,c=cr?cr.split(',').map(Number):[0,0,h.w,h.h||820],w=c[2]-c[0],t=c[3]-c[1];
 const g=st?h.standing():h.build();const v=g.svg();
 const grid=process.env.GRID?(()=>{let o='';for(let x=Math.ceil(c[0]/50)*50;x<c[2];x+=50)o+=`<path d="M${x} ${c[1]}V${c[3]}" stroke="#0ff" stroke-width=".4" opacity=".5"/><text x="${x}" y="${c[1]+9}" font-size="9" fill="#0ff">${x}</text>`;for(let y=Math.ceil(c[1]/50)*50;y<c[3];y+=50)o+=`<path d="M${c[0]} ${y}H${c[2]}" stroke="#0ff" stroke-width=".4" opacity=".5"/><text x="${c[0]}" y="${y}" font-size="9" fill="#0ff">${y}</text>`;return o;})():'';
 await shot(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*s}" height="${t*s}" viewBox="${c.slice(0,2).join(' ')} ${w} ${t}"><defs>${v.defs}</defs>${v.body}${grid}</svg>`,w*s,t*s,path.resolve(out));console.log(out,w*s,t*s);
})().catch(e=>{console.error(e);process.exit(1)});
