R='/home/claude/ostium/'
def sub(f, L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('scripts/table_infirmarium.gd',[
("static func sick() -> Array:",'''static var last := -1        # whose sheet lay here last: it still lies there when the player is back in the room

## Whose sheet lies there: the one laid out last while anything ails them, else the worst off. The room and the table must agree, or it changes as one leans in.
static func whose() -> int:
	if Run.meta.roster.is_empty():
		return -1
	var h := Abbey.hero(last)
	return last if not h.is_empty() and need(h) > 0 else int(sick()[0].id)

func _ready() -> void:
	if focus < 0:
		focus = whose()
	super._ready()

static func sick() -> Array:'''),
('v.get("hero", l[0].id if not l.is_empty() else -1)','v.get("hero", whose())'),
('		sel_hero = int(sick()[0].id)\n','		sel_hero = whose()\n	last = sel_hero\n'),
])
sub('art/abbey_mock/ink3/table_infirmarium.py',[("(.74, .70, .64, 1)","(.64, .60, .54, 1)")])
sub('tests/table_look.gd',[('"infirmarium": ["patient:903",','"infirmarium": ["patient:902", "patient:903",')])
sub('tests/table_shops_test.gd',[('''	ok(String(P.pieces.filter(func(p): return String(p.key).begins_with("patient:"))[0].key) == "patient:%d" % id, "the worst off lies first")''','''	ok(String(P.pieces.filter(func(p): return String(p.key).begins_with("patient:"))[0].key) == "patient:%d" % id and P.sel_hero == id, "the worst off lies first, their sheet laid out")''')])
import numpy as np
from PIL import Image
f=R+'assets/art/hub/tables/infirmarium/items/room_ward.webp'; a=np.asarray(Image.open(f).convert('RGBA'),np.float32)*(.865,.857,.844,1); Image.fromarray(a.astype(np.uint8)).save(f,quality=93,method=6)
