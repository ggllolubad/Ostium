import sys
from PIL import Image, ImageDraw, ImageFont
A='/home/claude/cardart_cm/out/t1/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
def sheet(ids,cols,w,out):
    ims=[Image.open(A+i+'.jpg').convert('RGB') for i in ids]
    h=int(w*ims[0].height/ims[0].width); r=-(-len(ids)//cols)
    S=Image.new('RGB',(cols*(w+8)+8,r*(h+34)+8),(24,22,20)); d=ImageDraw.Draw(S)
    for n,(i,m) in enumerate(zip(ids,ims)):
        x=8+n%cols*(w+8); y=8+n//cols*(h+34); S.paste(m.resize((w,h),3),(x,y)); d.text((x+3,y+h+4),i,font=f,fill=(235,215,160))
    S.save(out,quality=88); print(S.size,ims[0].size)
if __name__=='__main__': sheet(sys.argv[4:],int(sys.argv[1]),int(sys.argv[2]),sys.argv[3])
