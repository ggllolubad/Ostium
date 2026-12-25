// draft: node d.js out.jpg rig zoom|full key... ; the painted figure under and over the weapon is drawn once and kept
process.chdir('/home/claude/ostium/art/party');
const {chromium}=require('playwright'),fs=require('fs');
const T='/home/claude/team/tmp/weapons/',W=640,H=820,S=2;
const [out,rig,mode,...keys]=process.argv.slice(2);
const D=require('/home/claude/ostium/art/party/worlds/weapons_bulwark.js');
const svg=(f,b)=>`<svg style="position:absolute;left:0;top:0;overflow:visible" width="${W}" height="${H}"><defs>${f.sharedDefs()+f.defs.join('')}</defs>${b}</svg>`;
(async()=>{
 const br=await chromium.launch({args:['--disable-gpu']});const p=await br.newPage({deviceScaleFactor:S,viewport:{width:W,height:H}});p.setDefaultTimeout(0);
 const shoot=async(h,o,x)=>{fs.writeFileSync(T+'_d.html',`<body style="margin:0">${h}</body>`);await p.goto('file://'+T+'_d.html');await p.screenshot({path:o,omitBackground:true})};
 if(!fs.existsSync(T+rig+'_a.png')){
  const BM=rig==='bulwark'?require('/home/claude/ostium/art/party/dirAC.js'):require('/home/claude/ostium/art/party/worlds/hero_paths_A.js');
  const base=Object.values(BM).filter(Array.isArray).flat().find(q=>q&&q.key===rig.replace('__','_')).build(),rs=base.runs(),g=x=>svg(base,x.map(r=>r.body).join(''));
  const c=rs.findIndex(r=>r.bone==='forearm_n');
  await shoot(g(rs.slice(0,c)),T+rig+'_a.png');await shoot(g(rs.slice(c).filter(r=>r.bone!=='mace')),T+rig+'_b.png');await shoot(g(rs.filter(r=>r.bone==='mace')),T+rig+'_native.png');
  console.log(rs.map(r=>r.bone).join(' '));
 }
 for(const k of keys){const w=D.heroes.find(q=>q.key===k);if(w&&!process.env.KEEP){const f=w.build();await shoot(svg(f,f.runs().map(r=>r.body).join('')),T+k+'.png')}}
 await br.close();
 const im=n=>`${T}${n}.png`;
 fs.writeFileSync(T+'_c.py',`
from PIL import Image
o=[]
for k in ${JSON.stringify(keys)}:
    b=Image.new('RGBA',(${W*S},${H*S}),(112,111,108,255))
    L=['${rig}_a',k,'${rig}_b'] if k!='native' else ['${rig}_a','${rig}_b','${rig}_native','${rig}_hand']
    if k=='native': L=['${rig}_a','${rig}_native','${rig}_b']
    if '${mode}'=='only': L=[k]
    for n in L: b.alpha_composite(Image.open('${T}'+n+'.png'))
    o.append(b.convert('RGB').crop(${mode==='full'?`(0,80,${W*S},${H*S})`:'(480,180,1180,1000)'}))
q=Image.new('RGB',(sum(i.width for i in o),o[0].height));x=0
for i in o: q.paste(i,(x,0));x+=i.width
q.save('${T}${out}',quality=90);print(q.size)`);
 console.log(require('child_process').execSync('python3 '+T+'_c.py').toString())})();
