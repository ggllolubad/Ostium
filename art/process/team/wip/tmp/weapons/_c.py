
from PIL import Image
o=[]
for k in ["native","w_rusted_mace","w_templar_hammer","w_gatebreaker"]:
    b=Image.new('RGBA',(1280,1640),(112,111,108,255))
    L=['bulwark_a',k,'bulwark_b'] if k!='native' else ['bulwark_a','bulwark_b','bulwark_native','bulwark_hand']
    if k=='native': L=['bulwark_a','bulwark_native','bulwark_b']
    if 'full'=='only': L=[k]
    for n in L: b.alpha_composite(Image.open('/home/claude/team/tmp/weapons/'+n+'.png'))
    o.append(b.convert('RGB').crop((0,80,1280,1640)))
q=Image.new('RGB',(sum(i.width for i in o),o[0].height));x=0
for i in o: q.paste(i,(x,0));x+=i.width
q.save('/home/claude/team/tmp/weapons/row.jpg',quality=90);print(q.size)