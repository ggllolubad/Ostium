R='/home/claude/ostium/'
def sub(f, L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('scripts/table_infirmarium.gd',[("		var at := Vector2(B.x + (8 if on else 0) - 1.2 * (i - q0), y)","		var at := Vector2(B.x - 1.2 * (i - q0), y)"),
("## A patient's slip bears their name, and","""## A slip that is pressed stays up under the pointer: the words written on it anew go up to it.
func _dress(p: TablePiece, w: Dictionary) -> void:
	super._dress(p, w)
	if p.lift > 0.0:
		p.pose(u)

## A patient's slip bears their name, and""")])
sub('tests/table_look.gd',[('"infirmarium": ["patient:902",','"infirmarium": ["patient:904",')])
