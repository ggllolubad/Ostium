"""at.py film:col:sec,sec film:col:sec ... : those moments of a close film (column of the foe, from 0) on one sheet -> $DESK/p/at.png. See with your own eyes what the grader names."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
import sys,subprocess,io
from PIL import Image,ImageDraw
S=DESK+'/'; ims=[]
for a in sys.argv[1:]:
    f,c,ts=a.split(':')
    for t in ts.split(','):
        r=subprocess.run(['ffmpeg','-v','error','-ss',t,'-i',f'{S}films/{f}.mp4','-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout
        im=Image.open(io.BytesIO(r)).convert('RGB').crop((int(c)*1000,0,int(c)*1000+1000,640)).resize((640,410)); ImageDraw.Draw(im).text((8,8),f'{f}:{c} {t}',fill=(255,255,0)); ims.append(im)
n=4; W=Image.new('RGB',(640*n,410*((len(ims)+n-1)//n)))
for i,im in enumerate(ims): W.paste(im,((i%n)*640,(i//n)*410))
W.save(S+'p/at.png'); print(W.size)
