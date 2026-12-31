# sheet.py <id> ... : previews side by side, two a row, /tmp/two.jpg
import sys,os; from PIL import Image
ids=[i for i in sys.argv[1:] if os.path.exists(f'/tmp/pv/{i}.jpg')]; W=1000; H=628; o=Image.new('RGB',(W*2,H*((len(ids)+1)//2)))
for n,i in enumerate(ids): o.paste(Image.open(f'/tmp/pv/{i}.jpg').resize((W,H),Image.LANCZOS),(W*(n%2),H*(n//2)))
o.save('/tmp/two.jpg',quality=88); print(ids)
