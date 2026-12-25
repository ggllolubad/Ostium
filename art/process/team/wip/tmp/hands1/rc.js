// chance-number check: position of f.r after build, old script against new
const W='/home/claude/ostium/art/party/worlds/',fs=require('fs');const k=process.argv[2];
const run=src=>{const p=W+'__h1_'+k+(src?'o':'n')+'.js';fs.writeFileSync(p,fs.readFileSync(src||W+k+'.js'));try{const D=require(p),f=D.heroes[0].build();return[0,1,2].map(()=>f.r().toFixed(6)).join()}finally{fs.unlinkSync(p)}};
const a=run('/home/claude/team/tmp/hands1/orig/'+k+'.js'),b=run(null);console.log(k,a===b?'same':'DIFFERENT '+a+' '+b);
