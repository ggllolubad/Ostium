import sys, runpy
sys.path.insert(0,'/home/claude/ostium/tools/art/items3d')
from kit import *
from geo import *
@model('bedroll', turn=8)
def bedroll(b):
    m = turned([(.0001,-.30),(.085,-.30),(.098,-.285),(.100,-.10),(.096,0),(.101,.12),(.098,.285),(.085,.30),(.0001,.30)], .098, 34); roughen(m,.006,18,3); b.cloth(m,('#6e2f28','#43201c'),stain=.25)
    for s in (-1,1):                       # the roll's end: a spiral
        t=np.linspace(0,1,70); a=t*4.2*2*np.pi; r=.012+.068*t; b.cord(tube(np.stack([0*t+s*.303,.098+np.cos(a)*r,np.sin(a)*r],1),.0042,5),('#4a2620','#2c1714'))
        b.leather(turned([(.102,s*.17-.016),(.110,s*.17-.014),(.110,s*.17+.014),(.102,s*.17+.016)],.098,30),('#5a3a22','#38220f')); b.brass(rbox(.030,.012,.034,.003).move(s*.17,.200,-.035),.2)
@model('anvil', turn=-18)
def anvil(b):
    b.wood(lathe([(.0001,0),(.115,0),(.112,.02),(.104,.13),(.0001,.13)],22),('#6a4a2c','#46301c')); b.dark(lathe([(.108,.02),(.113,.022),(.112,.040),(.107,.042)],24))
    b.iron(rbox(.13,.03,.09,.006).move(0,.145,0),.25); b.iron(rbox(.07,.05,.055,.008).move(0,.18,0),.25); b.iron(rbox(.17,.045,.075,.006).move(-.01,.225,0),.2,bright=.6)
    b.iron(lathe([(.034,0),(.030,.03),(.020,.075),(.0001,.115)],16).rot('z',-90).move(.072,.226,0),.2,bright=.6)
if __name__=='__main__':
    sys.argv[0]='/home/claude/ostium/tools/art/items3d/shoot.py'; runpy.run_path(sys.argv[0],run_name='__main__')
