extends SceneTree
## The words of every event that is a place (scripts/event_place.gd) stand whole inside the picture, clear of the company's bars and of the way out:
##   godot --headless --path . --script res://tests/event_words_test.gd
const D := "res://assets/art/events/places/"
var bad := 0
func _initialize() -> void:
	await process_frame
	UiStyle.load_fonts()
	var seen := 0
	for e in JSON.parse_string(FileAccess.get_file_as_string("res://data/run.json")).events:
		if not FileAccess.file_exists(D + String(e.id) + "/place.json"):
			continue
		seen += 1
		var p: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(D + String(e.id) + "/place.json"))
		var head := _span(p, "head", UiStyle.font_sc.get_string_size(String(e.title), HORIZONTAL_ALIGNMENT_LEFT, -1, 44).x, 0.0)
		_in(e.id, "title", head)
		for k in p.things:
			var t := String(e.options[int(p.things[k])].label)
			var i := t.find(" (")
			if i > 0 and t.ends_with(")"):
				t = t.left(i)
			_in(e.id, t, _span(p, k, wide().get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 33).x, 27.0))
	print("%d events, %d faults: %s" % [seen, bad, "PASS" if bad == 0 and seen > 0 else "FAIL"])
	quit(1 if bad else 0)

func wide() -> Font:
	return EventPlace.wide()

## where a line of this length begins and ends on the picture (the words lie on a mesh: P.said[k])
func _span(p: Dictionary, k: String, length: float, mark: float) -> Rect2:
	var s: Dictionary = p.said[k]
	var n := int(s.n[0])
	var a := Vector2(s.p[0], s.p[1])
	var b := Vector2(s.p[n * 2], s.p[n * 2 + 1])
	var mid := (a + b) / 2.0
	var u := (b - a) / float(s.flat[2])
	var l := mid - u * (length / 2.0 + mark)
	var r := mid + u * length / 2.0
	return Rect2(l, Vector2.ZERO).expand(r).grow_individual(0, 0, 0, 40)

func _in(id: String, what: String, r: Rect2) -> void:
	var why := ""
	if r.position.x < 8 or r.end.x > 1592 or r.position.y < 0 or r.end.y > 1000:
		why = "runs out of the picture"
	elif r.intersects(Rect2(0, 895, 700, 105)):
		why = "lies on the company's bars"
	elif r.intersects(Rect2(1368, 930, 232, 70)):
		why = "lies on the way out"
	if why != "":
		bad += 1
		print("  %s, \"%s\" %s: %s" % [id, what, why, r])
