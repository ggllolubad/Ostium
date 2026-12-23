# pose.py out.jpg key 'bone=deg,bone=deg' ['...' more poses] : rig layers turned about their pivots, as the game does, no Godot
import json,sys,math
from PIL import Image
R='/home/claude/ostium/'
def pose(k,spec,S=2.0):
    d=json.load(open(R+f'data/rigs_li/{k}.json'));B=d['bones'];rot={};sh={}
    for t in filter(None,spec.split(',')):
        b,a=t.split('=');a=[float(v) for v in a.split(':')]+[0,0];rot[b]=a[0];sh[b]=(a[1],a[2])
    def M(b):   # world matrix (a,b,c,d,e,f)
        p=B[b]['parent'];px,py=B[b]['pivot'];dx,dy=sh.get(b,(0,0));t=math.radians(rot.get(b,0));c,s=math.cos(t),math.sin(t);m=(c,-s,px-c*px+s*py+dx,s,c,py-s*px-c*py+dy)
        if p is None:return m
        P=M(p);return (P[0]*m[0]+P[1]*m[3],P[0]*m[1]+P[1]*m[4],P[0]*m[2]+P[1]*m[5]+P[2],P[3]*m[0]+P[4]*m[3],P[3]*m[1]+P[4]*m[4],P[3]*m[2]+P[4]*m[5]+P[5])
    W,H=d['canvas'];pad=140;out=Image.new('RGBA',(int((W+2*pad)*S),int((H+pad+20)*S)),(112,111,108,255))
    for l in sorted(d['layers'],key=lambda l:l['z']):
        b=l['bone'];m=M(b) if b in B else (1,0,0,0,1,0)
        i=Image.open(R+f"assets/art/rigs_li/{k}/{l['name']}.webp").convert('RGBA');sx=l['size'][0]/i.width;sy=l['size'][1]/i.height;x0,y0=l['pos']
        # screen = S*(m*(pos+px*s)) + pad ; invert
        A=(S*m[0]*sx,S*m[1]*sy,S*(m[0]*x0+m[1]*y0+m[2]+pad));C=(S*m[3]*sx,S*m[4]*sy,S*(m[3]*x0+m[4]*y0+m[5]+pad));D=A[0]*C[1]-A[1]*C[0]
        inv=(C[1]/D,-A[1]/D,(A[1]*C[2]-C[1]*A[2])/D,-C[0]/D,A[0]/D,(C[0]*A[2]-A[0]*C[2])/D)
        out.alpha_composite(i.transform(out.size,Image.AFFINE,inv,Image.BILINEAR))
    return out.convert('RGB')
if __name__=='__main__':
    I=[pose(sys.argv[2],s) for s in sys.argv[3:]];w=sum(i.width for i in I);o=Image.new('RGB',(w,I[0].height));x=0
    for i in I:o.paste(i,(x,0));x+=i.width
    o.thumbnail((2400,2400));o.save(sys.argv[1],quality=88);print(o.size)
