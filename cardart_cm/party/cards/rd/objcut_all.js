'use strict';
// NOFX=1 node rd/objcut_all.js <part> <parts> : every cut-out of float_cards (bare object), missing or failing ids are skipped.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');const sharp=require('sharp');
const OUT='/home/claude/ostium/build/emblem2/_objcut';
(async()=>{const SCN=require('../float_cards');const[p,n]=process.argv.slice(2).map(Number);const only=process.env.ONLY?new Set(fs.readFileSync(process.env.ONLY,'utf8').split(/\s+/)):null;const ids=Object.keys(SCN).filter(k=>!only||only.has(k)).filter((k,i)=>i%n===p&&typeof SCN[k]==='function'&&!fs.existsSync(path.join(OUT,k+'.png')));
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1120,height:612},deviceScaleFactor:2});let ok=0;
for(const id of ids){try{const svg=SCN[id]();if(!/<svg/.test(svg)||!/id="kObj"/.test(svg)){console.log('NOOBJ '+id);continue;}
await pg.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
await pg.evaluate(()=>{const sv=document.querySelector('svg');const g=document.getElementById('kObj');for(const ch of [...sv.children]){if(ch.tagName==='defs')continue;ch.style.display=ch.contains(g)?'':'none';}if(g)g.parentElement.removeAttribute('filter');});
const buf=await pg.screenshot({omitBackground:true,clip:{x:0,y:0,width:1120,height:612}});
const {data,info}=await sharp(buf).ensureAlpha().raw().toBuffer({resolveWithObject:true});let x0=1e9,y0=1e9,x1=-1,y1=-1;
for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
if(x1<0){console.log('EMPTY '+id);continue;}
await sharp(buf).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).png().toFile(path.join(OUT,id+'.png'));ok++;}catch(e){console.log('FAIL '+id+' '+e.message.split('\n')[0]);}}
console.log('done',ok);await b.close();})();
