f='/home/claude/ostium/art/abbey_mock/ink3/table_infirmarium.py'; s=open(f).read()
a="S.meshes[i] = (add([m, S.meshes.pop()[0]]).one(), o, sh, see)"; assert s.count(a)==1
s=s.replace(a,a+"\n    import render; q = S.obj[o]; S.obj[o] = (render.KIND['plaster'], q[1], q[2], (-9., -9., 0, 0), *q[4:])      # the pen lays no stain on 'skin': plaster that never flakes takes the grey of her finger ends")
open(f,'w').write(s)
