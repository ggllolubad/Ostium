"""the pictures for Cole: before | now at the same crop, 1600 wide; the whole room above, the mended places 1:1 below"""
import sys; from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26); T='/home/claude/ostium/assets/art/hub/tables/'
def tag(c,t): d=ImageDraw.Draw(c); w=d.textlength(t,font=F); d.rectangle([0,0,w+18,40],fill='#000'); d.text((9,5),t,font=F,fill='#fff'); return c
def crop(f,b,near=False):
    im=Image.open(f).convert('RGB'); ox,oy,W=(400,125,2400) if near else (160,100,1920); s=im.width/W; return im.crop([round((b[0]+ox)*s),round((b[1]+oy)*s),round((b[2]+ox)*s),round((b[3]+oy)*s)])
def room(r):
    o=Image.new('RGB',(1600,2008),'#fff')
    for i,(f,t) in enumerate(((f'before/now_{r}.jpg','BEFORE'),(f'f_{r}.jpg','NOW'))): o.paste(tag(crop(f,(0,0,1600,1000)).resize((1600,1000),Image.LANCZOS),t),(0,1008*i))
    o.save(f'/home/claude/team/bank/pics/rooms2_{r}_room.jpg',quality=90)
def place(r,n,x,y,w=398,h=300,near=False):      # 398 stage px = 796 picture px: one to one, before | now
    a,b=((f'before/{r}/table.webp',T+r+'/table.webp') if near else (f'before/now_{r}.jpg',f'f_{r}.jpg')); o=Image.new('RGB',(1600,2*h),'#fff')
    for i,(f,t) in enumerate(((a,'BEFORE'),(b,'NOW'))): o.paste(tag(crop(f,(x,y,x+w,y+h),near),t),(804*i,0))
    o.save(f'/home/claude/team/bank/pics/rooms2_{r}_{n}.jpg',quality=92)
for r in 'guesthouse scriptorium sacristy smithy chapter'.split(): room(r)
place('guesthouse','soldier',254,535,h=420); place('guesthouse','sleeper',850,620,h=460); place('guesthouse','woman',480,500); place('guesthouse','pilgrim',800,500)
place('scriptorium','reader',110,560,h=420); place('scriptorium','lucan',600,470); place('scriptorium','writer',890,520,h=280)
place('sacristy','ide',680,440,h=290); place('chapter','candle',790,640,h=240); place('smithy','hands',400,-10,h=200,near=True)
