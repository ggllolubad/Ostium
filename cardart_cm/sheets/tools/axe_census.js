// logs every blade drawn by each card: marker path in the SVG, then real screen position by chromium
process.env.RD_STYLE='grit';
const Module=require('module'),path=require('path'),fs=require('fs');const RD='/home/claude/cardart_cm/party/cards/rd';
const M=(c0,c1,k)=>` try { C.raw('<path data-ax="${k}" d="M'+(${c0}).map(v=>(+v).toFixed(1)).join(',')+'L'+(${c1}).map(v=>(+v).toFixed(1)).join(',')+'" fill="none" stroke="none"/>'); } catch (e) {}`;
const H=[
 [/(function battleAxe\([^\n]*?id = 'ax' \+ C\.id_\(\);)/, M('P(0,0)','P(0,1.1)','axe').replace(/^/," if (part !== 'haft')")],
 [/(function steelCleaver\([^\n]*?;)/, M('q(70,0)','q(70,60)','clv')],
 [/(function cleaver\(C, F, sh, el, wr, a, side = 1, k = 1\)[^\n]*?y \* k\], )/, null],
 [/(function tinyCleaver\([^\n]*?y \* c\) \* k\];)/, M('Q(12,0)','Q(12,40)','tiny')],
 [/(function beardedAxe\([^\n]*?y \* z\];)/, M('Q(0,0)','Q(0,1.1)','beard')],
 [/(function bigAxe\([^\n]*?y\) \* Wd\];)/, M('Pt(0,0)','Pt(0,1.1)','big')]];
const oc=Module.prototype._compile;let hits={};
Module.prototype._compile=function(src,fn){ if(fn.includes('/party/cards/rd/')) for(const [re,ins] of H) if(ins&&re.test(src)){ src=src.replace(re,(m)=>m+ins); hits[path.basename(fn)+re.source.slice(1,24)]=1;} else if(!ins&&re.test(src)){ src=src.replace(/(function cleaver\(C, F, sh, el, wr, a, side = 1, k = 1\) \{)/, "$1 { const u9=[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)],n9=[u9[1]*side,-u9[0]*side],q9=(x,y)=>[wr[0]+(u9[0]*x+n9[0]*y)*k,wr[1]+(u9[1]*x+n9[1]*y)*k];"+M('q9(70,0)','q9(70,60)','clv')+" }"); hits.ve4a=1;} return oc.call(this,src,fn); };
const {chromium}=require('playwright');
(async()=>{ const list=fs.readFileSync(process.argv[2],'utf8').trim().split('\n'),out=process.argv[3]; const b=await chromium.launch({args:['--disable-gpu']}),pg=await b.newPage({viewport:{width:1120,height:612}}); console.warn=()=>{};
 const res={}; for(const l of list){ const [B,id]=l.split(':'),[n,c]=id.split('@'); try{ const f=`${RD}/cards_${B}/${n}__hy.js`; const svg=require(f)(c); delete require.cache[f];
   // keep only structure: transforms + markers
   if(!svg.includes('data-ax')){res[l]=[];continue;}
   const lean=svg.replace(/<defs[\s\S]*?<\/defs>/g,'').replace(/<(path|ellipse|circle|rect|line|text|image|polygon|use)\b(?![^>]*data-ax)[^>]*?\/>/g,'').replace(/(filter|clip-path|mask)="[^"]*"/g,'');
   await pg.setContent('<body style="margin:0">'+lean+'</body>'); res[l]=await pg.evaluate(()=>{const s=document.querySelector('svg').getBoundingClientRect();return [...document.querySelectorAll('[data-ax]')].map(e=>{const m=e.getScreenCTM(),q=[e.getPointAtLength(0),e.getPointAtLength(e.getTotalLength())].map(p=>p.matrixTransform(m)).map(p=>[Math.round(p.x),Math.round(p.y)]);return [e.dataset.ax,...q];});}); }catch(e){res[l]='ERR '+e.message.slice(0,80);} }
 fs.writeFileSync(out,JSON.stringify(res)); fs.writeFileSync(out+'.hits',JSON.stringify(Object.keys(hits))); await b.close(); })();
