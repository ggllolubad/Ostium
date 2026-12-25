import sys
P=sys.argv[1]+'/'; which=sys.argv[2:] 
def sub(f,pairs):
    if which and f not in which: return
    s=open(P+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:100]); s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('scripts/ui_unit.gd',[('int(st.get("shot_pierce", 0)) + int(st.get("pierce_plus", 0))','int(st.get("shot_pierce", 0)) + int(st.get("pierce_plus", 0)) + int(st.get("shot_pierce_fight", 0))')])
sub('scripts/bag_view.gd',[
('const OWN_ARM := {"vessel": "bare\\nhands", "billman": "their\\nown bill", "pursuivant": "their\\nown bow"}      # no gear is made for these hands\n',''),
('''		for s in range(fs, least - 1, -1):
			if _wide(q, s, f) <= w:
				return [q, s]
	return [words[-1], least]''','''		if q.length() < 4 and i > 0:        # "Bow" names nothing: rather the word before it, "Witch-Finder's"
			q = words[i - 1]
		for s in range(fs, least - 1, -1):
			if _wide(q, s, f) <= w:
				return [q, s]
	return [words[-1], least]'''),
('"w_brass_alembic", "w_drowned_sceptre", "w_seers_lens", "t_kings_ring", "t_rosary"]','"w_brass_alembic", "w_drowned_sceptre", "w_seers_lens", "w_hedge_bill", "w_long_bill", "w_gate_hook", "w_witch_finders_bow", "w_tin_ewer", "w_empty_monstrance", "t_kings_ring", "t_rosary"]'),
('["draw", "extra draw"], ["energy", "vigour"], ["stress_res", "stress"]]','["draw", "extra draw"], ["energy", "vigour"], ["front_block", "Block in front"], ["spanned", "Spanned"],\n	["shot_pierce", "first Shot\'s Pierce"], ["held", "held"], ["stress_res", "stress"]]'),
('		var none: bool = slot == "weapon" and it.is_empty() and OWN_ARM.has(h.key)\n		var ring: CampThing = null\n		if not none:\n			ring = _lay("nothing", p)\n			ring.shade.texture = null\n','		var ring := _lay("nothing", p)\n		ring.shade.texture = null\n'),
('"ring": ring, "none": none}','"ring": ring}'),
('		elif none:\n			var l := _w(OWN_ARM[h.key], Vector2(p.x, p.y - 24.0), 18, UiStyle.font_it, Color(SOFT, 0.85), HORIZONTAL_ALIGNMENT_CENTER, 150.0)\n			l.add_theme_constant_override("line_spacing", -4)\n',''),
('		if not q.get("none", false):\n			_tell(q.rect, {"weapon"','		_tell(q.rect, {"weapon"'),
])
sub('scripts/bag_view.gd',[('				"dodge": out.append("Dodge")\n','				"dodge": out.append("Dodge")\n				"spanned": out.append("Spanned")\n				"shot_pierce": out.append("first Shot Pierce +%d" % s[w[0]])\n')])
sub('scripts/camp_view.gd',[('	"t_kings_ring": [[0.30, 0.80], [0.80, 0.80]]}','	"t_kings_ring": [[0.30, 0.80], [0.80, 0.80]],\n	"w_long_bill": [[0.489, 0.493, -36.0]], "w_gate_hook": [[0.32, 0.579, -38.0], [0.432, 0.448, -38.0]], "w_horn_bow": [[0.369, 0.62, -36.0]],\n	"w_witch_finders_bow": [[0.271, 0.699, -36.0], [0.447, 0.541, -36.0]], "w_chrism_jar": [[0.76, 0.69, -6.0]], "w_empty_monstrance": [[0.35, 0.905], [0.65, 0.905]]}')])
sub('tests/relics2_test.gd',[('ok(R.size() == 103, "103 relics (24 + 79): %d" % R.size())','ok(R.size() == 107, "107 relics (24 + 79 + the four of 2026-12-24): %d" % R.size())')])
sub('tests/bag_test.gd',[('"bare\\nhands", ','')])
sub('tools/run_tests.sh',[(' held_weapon_test',' held_weapon_test new_gear_test')])
sub('scripts/camp_view.gd',[('\tvar t := put(id, Vector2(x, 322), true, minf(minf(276.0 / e.x, 250.0 / e.y), 1.35), [5.0, -3.0, 4.0, -4.0][Run.SLOTS.find(slot)])\n','\tvar size_ := minf(minf(276.0 / e.x, 250.0 / e.y), 1.35)\n\tvar tall := clampf(-SpoilsThing.mid(it.id) * size_ - 14.0, 0.0, 70.0)        # what stands is seen above its foot: moved down, or it covers the word over it\n\tvar t := put(id, Vector2(x, 322 + tall), true, size_, [5.0, -3.0, 4.0, -4.0][Run.SLOTS.find(slot)])\n')])
sub('scripts/spoils_thing.gd',[('static func known(id: String) -> bool:\n',"## How far its picture's middle lies above (less than 0) or below the place it stands at, at size 1.\nstatic func mid(id: String) -> float:\n\treturn float(_map[id].o[1]) + float(_map[id].w[1]) * 0.5 if known(id) else 0.0\n\nstatic func known(id: String) -> bool:\n")])
