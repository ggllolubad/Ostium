# gives new table pictures .import files with the options of the smithy's; the game copy then fills in the rest
import os,sys,glob,re
R='/home/claude/ostium/'; shop=sys.argv[1]; D=R+'assets/art/hub/tables/'
def params(like): s=open(D+'smithy/'+like+'.import').read(); return s[s.index('[params]'):]
n=0
for f in glob.glob(D+shop+'/**/*',recursive=True):
    if not f.endswith(('.webp','.png')) or os.path.exists(f+'.import'): continue
    r=os.path.relpath(f,D+shop); d,b=os.path.split(r)
    like={'':'table.webp','items':None,'move':None,'room':b,'room/hover':b}[d]
    if b in ('table.webp','things.webp','things_s.webp') and d=='': like=b
    if d=='items': like='things_s.webp' if b.endswith('_s.webp') else 'things.webp'
    if d=='move': like='move/m01.webp' if b[0]=='m' else 'move/f01.webp'
    if d.startswith('room'): like=r
    p='res://assets/art/hub/tables/%s/%s'%(shop,r)
    open(f+'.import','w').write('[remap]\n\nimporter="texture"\ntype="CompressedTexture2D"\n\n[deps]\n\nsource_file="%s"\n\n'%p+params(like)); n+=1
print(n)
