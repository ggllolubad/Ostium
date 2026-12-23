"""Struck Shepherd; deaths of the Frozen Halberdier and the Silent Singers (after silence_spire_road)."""
from dsl import *
import copy
# ---- struck_shepherd: both hands on the crook; the iron leads, and what it catches he draws in
key='struck_shepherd'
P=lambda x,y,h:ik(key,'n',[x,y],h)
def hook(d,i,big):return clip(d,i,
   k(.3,'out',pel=(-7*big,4),off=-8*big,lean=-1,torso=-8*big,head=4,w=P(168,250,-52)),k(i-.1,'io',pel=(-8*big,4),off=-8*big,lean=-1,torso=-9*big,head=4,w=P(169,247,-58)),
   k(i,'lin',pel=(13*big,10),off=28*big,lean=2,torso=9*big,head=-5,w=P(116,244,-6)),k(i+.1,'out',pel=(13*big,10),off=28*big,lean=2,torso=11*big,head=-5,w=P(116,252,12)),
   k(i+.26,'io',pel=(-3,6),off=4,torso=-6*big,head=3,w=P(158,262,-14)))
s={'base':'foe_grip_polearm','grips':[{'prop':'crook','side':'f'}],'wrist':80,
 'intents':{'Crook Hook':'strike','Herd the Flock':'protect','Cracked Bell':'rouse','Sling Stone':'heavy'},
 'strike':hook(.9,.46,1),'heavy':hook(1.05,.54,1.25),
 'sweep':clip(1.0,.56,k(.34,'out',pel=(-6,6),off=-8,torso=-10,head=8,w=P(172,262,-84)),k(.46,'io',pel=(-6,6),off=-8,torso=-11,head=8,w=P(173,260,-90)),k(.56,'lin',pel=(11,12),off=22,torso=12,head=-6,w=P(122,268,8)),k(.66,'out',pel=(11,12),off=22,torso=14,head=-6,w=P(124,274,26)),k(.82,'io',pel=(8,10),off=16,torso=9,head=-4,w=P(130,272,16))),
 'hex':clip(1.0,.5,k(.32,'io',torso=-5,head=-10,w=P(158,250,-44)),k(.5,'snap',pel=(4,6),torso=6,head=6,w=P(146,262,-26)),k(.76,'io',pel=(3,5),torso=4,head=4,w=P(147,262,-28)),fx='hex',release=.5),
 'guard':clip(.75,.32,k(.32,'io',pel=(-5,10),off=-8,torso=4,head=6,w=P(158,244,-66)),k(.72,'io',pel=(-4,9),off=-7,torso=3,head=5,w=P(158,246,-64)),fx='ward'),
 'rouse':clip(1.1,.46,k(.18,'io',torso=5,head=4,w=P(154,262,-24)),k(.3,'io',torso=-4,head=-8,w=P(154,244,-52)),k(.42,'io',torso=4,head=2,w=P(154,256,-34)),k(.54,'io',torso=-4,head=-8,w=P(154,244,-52)),k(.66,'io',torso=3,head=0,w=P(154,254,-36)),k(.8,'io',torso=-3,head=-6,w=P(154,248,-46)),fx='buff'),
 'death':death(1.3,k(.14,'snap',pel=(-6,10),lean=-2,torso=-6,head=-12),k(.45,'io',pel=(2,46),torso=12,head=14,w=P(140,276,-10)),k(.8,'in',pel=(5,66),lean=1,sq=.97,torso=31,b={'cape':13},head=26,w=P(136,286,4)),k(1.0,'out',pel=(5,64),lean=1,sq=.975,torso=30,b={'cape':14},head=28,w=P(136,285,3)))}
s['protect']=copy.deepcopy(s['guard']);dump(key,s)
# ---- frozen_halberdier: the foot he has held up since he froze comes down at last, and he goes down over it
h=json.load(open(OUT+'foe_frozen_halberdier.json')) if __import__('os').path.exists(OUT+'foe_frozen_halberdier.json') else {'base':'foe_grip_polearm'}
h['death']=death(1.5,k(.12,'snap',off=-6,torso=-4,head=-8),k(.34,'in',pel=(2,26),torso=4,head=6),k(.42,'out',pel=(2,22),torso=2,head=2),k(.74,'in',pel=(6,84),off=4,lean=2,torso=26,head=24,w=[62,14,-34],o=[70,60]),k(.8,'out',pel=(6,78),off=4,lean=2,torso=24,head=20,w=[62,14,-32],o=[70,60]),k(1.0,'io',pel=(6,86),off=4,lean=3,torso=30,head=30,w=[66,18,-24],o=[76,66]),foot_to={'thigh_n':[0,40]})
dump('frozen_halberdier',h)
# ---- silent_singers: the song stops: the hole between their mouths closes and goes out
s=json.load(open(OUT+'foe_silent_singers.json'))
s['death']=death(1.5,k(.14,'snap',b={'a_torso':-3,'b_torso':3,'a_head':-8,'b_head':8},s={'void':(0,-4)}),k(.45,'io',pel=(0,26),b={'a_torso':4,'b_torso':-4,'a_head':8,'b_head':-8},s={'void':(0,8)}),k(.78,'in',pel=(0,60),b={'a_torso':10,'b_torso':-10,'a_head':22,'b_head':-22},s={'void':(0,60)}),k(1.0,'out',pel=(0,58),b={'a_torso':9,'b_torso':-9,'a_head':26,'b_head':-26},s={'void':(0,58)}),hide=[[.3,1.0,['59_void']]])
dump('silent_singers',s)
