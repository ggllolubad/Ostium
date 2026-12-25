from PIL import Image
o=Image.new('RGB',(2000,1200))
for r,d in enumerate(['blow_own','blow']):
    for k,i in enumerate([14,30,32,34]):
        try:c=Image.open(f'{d}/blow_{i:03d}.png').convert('RGB')
        except Exception as e: print(e);continue
        o.paste(c.crop((660,380,1160,980)),(k*500,r*600))
o.save('b2.jpg',quality=88)
