from PIL import Image
T='/home/claude/team/tmp/weapons/'
o=Image.new('RGB',(6*340,2*356))
for k,f in enumerate([4,10,14,18,22,26,30,34,38,44,50,58]):
    o.paste(Image.open(f'{T}fi/span_stirrup_{f:03d}.png').convert('RGB').crop((200,210,860,900)).resize((340,355),Image.LANCZOS),((k%6)*340,k//6*356))
o.save(T+'fi.jpg',quality=90)
for d,r in(('po','vessel'),('po2','vessel__whole')):
    o=Image.new('RGB',(7*300,3*262))
    for j,w in enumerate(['w_tin_ewer','w_chrism_jar','w_empty_monstrance']):
        i=Image.open(f'{T}{d}/{r}_{w}.jpg')
        for k,(c,q) in enumerate([(0,8),(3,0),(3,1),(3,3),(3,5),(3,6),(5,8)]): o.paste(i.crop((c*430+60,q*420+100,c*430+430,q*420+420)).resize((300,260),Image.LANCZOS),(k*300,j*262))
    o.save(f'{T}{d}.jpg',quality=88)
