R='/home/claude/ostium/'
def sub(f, L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
D='art/abbey_mock/ink3/'
sub(D+'table_infirmarium.py',[
("    away = lambda p:","    drop(S, -.62, .62, 3.1, 4.5, RM.RZ - .3, RM.RZ + .3)      # the round window: from this door only two blue slivers of it show between the beams, a pair of eyes\n    away = lambda p:"),
("'water', '#5a2a22', '#33140f'","'water', '#5c4232', '#35241a'"),
("(2, -1.5, 3)[i])); ir(pl(add([ball(","(9, -7, 5)[i])); ir(pl(add([ball("),
(".move(-l + .010 * q, 0, 0) for q in range(3)]), x + 128 + 5 * i, y + dy, (2, -1.5, 3)[i]))",".move(-l + .010 * q, 0, 0) for q in range(3)]), x + 128 + 5 * i, y + dy, (9, -7, 5)[i]))"),
("x + 120, y + 160, -3)); ir(","x + 120, y + 160, -9)); ir("),
("x + 120, y + 160, -3))\n","x + 120, y + 160, -9))\n"),
("    for sx in (x + 70, x + 196):       # the bands that hold them\n        a, b_ = P((sx, y + 74), (sx + 3, y + 178))","    for sx, sl in ((x + 78, -9), (x + 188, 7)):       # the bands that hold them\n        a, b_ = P((sx, y + 72), (sx + sl, y + 180))"),
("if __name__ == '__main__': ts.main(sys.modules[__name__], sys.argv[1:])","""def calm():
    \"\"\"the things as seen from the door are drawn in the table's own lamp, which is low there: they are brought down to the room's light, or the slips glare\"\"\"
    from PIL import Image
    for n in ('ward', 'own', 'theirs'): f = os.path.join(T.out, 'items/room_%s.webp' % n); a = np.asarray(Image.open(f).convert('RGBA'), np.float32); a = a * ((.74, .70, .64, 1) if n == 'ward' else (.84, .81, .76, 1)); Image.fromarray(a.astype(np.uint8)).save(f, quality=93, method=6)


if __name__ == '__main__':
    ts.main(sys.modules[__name__], sys.argv[1:])
    if sys.argv[1] == 'items': calm()"""),
])
sub(D+'table_infirmarium_lay.py',[("k={'hand_duelist': 1.0}","k={'hand_duelist': .9, 'hand_vessel': .80, 'hand_alchemist': .82}"),("text=[x - 150, 865, 300, 48]","text=[x - 160, 865, 320, 48]")])
sub('scripts/table_infirmarium.gd',[('''"id": own_of(l[i]), "at": Vector2(B.own - 1.2 * (i - q0), y)})''','''"id": own_of(l[i]), "at": Vector2(B.own - 1.2 * (i - q0), y + (15.0 if l[i].key in ["vessel", "alchemist"] else 0.0))})      # what stands is placed by its foot'''),
(''', 18, UiStyle.font_it, Color("fbf2dc")''',''', 17, UiStyle.font_it, Color("fbf2dc")''')])
