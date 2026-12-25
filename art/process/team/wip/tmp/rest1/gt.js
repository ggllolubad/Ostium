const P='/home/claude/ostium/art/party/';const K=require(P+'worlds/hero_billman.js');const {Fig}=require(P+'engine');const B=require(P+'kit').base;const S=require(P+'rest/kit_soldier');const {held}=require(P+'rest/kit_hands');
module.exports={heroes:[{key:'g',w:900,h:500,standing:null,build(){const f=new Fig(B(77));f.bone('a');let i=0;
 for(const [s,fo,th,b] of [['R',-35,-95,0],['R',-60,-95,0],['R',10,-95,0],['L',-122,-95,180],['L',-60,-95,180],['L',-90,-95,180],['L',-20,-95,180],['L',-150,-95,180]]){const g=S.grip(s,fo,th,{back:b});const c=[110+(i%4)*210,130+Math.floor(i/4)*240];console.log(s,fo,JSON.stringify(g));
  const d=(-95)*Math.PI/180,u=[Math.cos(d)*100,Math.sin(d)*100];const bar=()=>{f.line([[c[0]-u[0],c[1]-u[1]],[c[0]+u[0],c[1]+u[1]]],15,'#1a120c');f.line([[c[0]-u[0],c[1]-u[1]],[c[0]+u[0],c[1]+u[1]]],12,'#5e4429')};
  const h=S.glove(f,c,Object.assign({side:s,bar:0.08,dry:true},g));const w=h.wrist,a=fo*Math.PI/180;f.line([[w[0]-Math.cos(a)*80,w[1]-Math.sin(a)*80],w],26,'#97703c');S.cuffOn(f,[w[0]-Math.cos(a)*80,w[1]-Math.sin(a)*80],w,34);
  S.glove(f,c,Object.assign({side:s,bar:0.08,thing:bar},g));i++;}
 return f;}}]};
