// ch.js key...: which bones' drawing differs between before and now
const T='/home/claude/team/tmp/hands2/',fs=require('fs');const K={};for(const l of fs.readFileSync(__dirname+'/hands_keys.txt','utf8').trim().split('\n')){const[k,m,q]=l.split(' ');K[k]=[m.replace('worlds/',''),q];}
const n=s=>s.replace(/id="[^"]+"|url\(#[^)]+\)|href="#[^"]+"/g,'');
for(const key of process.argv.slice(2)){const B=[T+'before/party/worlds/','/home/claude/ostium/art/party/worlds/'].map(r=>require(r+K[key][0]).heroes.find(q=>q.key===K[key][1]).build());
 const seg=B.map(b=>b.marks.map((m,i)=>[JSON.stringify(Object.values(m).filter(v=>typeof v==='string')),b.out.slice(Object.values(m).find(v=>typeof v==='number'),(b.marks[i+1]?Object.values(b.marks[i+1]).find(v=>typeof v==='number'):b.out.length)).map(n).join('')]));
 const old=new Map();seg[0].forEach(q=>old.set(q[0]+q[1],1));console.log(key,'| joints same',JSON.stringify(B[0].joints)===JSON.stringify(B[1].joints),'| pieces',seg[0].length,seg[1].length,'| new or changed:',seg[1].map((s,i)=>old.has(s[0]+s[1])?'':i+s[0]).filter(Boolean).join(' '));}
