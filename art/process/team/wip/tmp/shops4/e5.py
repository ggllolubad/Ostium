exec(open('/home/claude/team/tmp/shops4/e1.py').read().split("sub('table_infirmarium_lay.py'")[0])
s=open('table_infirmarium.py').read()
s=s.replace("BL, OC = ('#7d6b50', '#584a36'), ('#6d4a3a', '#4a3127'), ('#857552', '#5e5239')","BL, OC = ('#7b6a4f', '#584a36'), ('#6b5240', '#4a382b'), ('#83744f', '#5e5239')").replace("('#5d3a2e', '#3e2720')","('#5f4535', '#412f24')")
a="ink=0, shine=.02, shadow=False)\n    mark("; assert s.count(a)==1
s=s.replace(a,"ink=0, shine=.02, shadow=False); S.grp[len(S.obj) - 1] = 1\n    import shoot; shoot._now[0] = S; S.grp = {linen: 1}      # one body with the linen: no line round a stain\n    mark(")
a="shine=.02); xa, xb, zf, zb"; assert s.count(a)==1
s=s.replace(a,"shine=.02); linen = len(S.obj) - 1; xa, xb, zf, zb")
open('table_infirmarium.py','w').write(s)
