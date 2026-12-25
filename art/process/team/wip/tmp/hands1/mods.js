const fs=require('fs'),W='/home/claude/ostium/art/party/worlds/',m={};
for(const f of fs.readdirSync(W).filter(f=>/^world_.*\.js$/.test(f))){let D;try{D=require(W+f)}catch(e){console.error(f,e.message.slice(0,80));continue}for(const h of D.heroes||[])if(!m[h.key]||!/_new|_old/.test(f))m[h.key]=f}
fs.writeFileSync(__dirname+'/mods.json',JSON.stringify(m,null,0));
