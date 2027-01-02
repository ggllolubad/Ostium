## A blade's own show in the air, and nothing else's: no ink line round it, no lumps, no colour of blood. What is seen of a quick blade is where it has just been: a thin crescent of light, bright at the head, gone a
## hand behind it. It is hung on the sword that makes it (2027-01-01: painted strokes set at a spot in the picture were graded as tusks, skewers and whips, and the two guards D).
extends Node2D
const LIT := preload("res://shaders/fx_lit.gdshader")
const STEEL := Color(0.80, 0.84, 0.86)

var arcs: Array = []      # {c: Callable or place, r, a0, a1, dur, wide, late, a, flat, fly: Vector2, tail}
var scars: Array = []     # {on, at (from his core), from, to, late, last}
var t := 0.0

static func on(layer: Node) -> Node2D:
	var n: Node2D = (load("res://scripts/steel_fx.gd") as GDScript).new()
	n.material = RoomLight.material(LIT)
	n.z_index = 3
	layer.add_child(n)
	return n

## The path of the tip about a hand: from angle a0 to a1 in `dur` seconds. o: late, wide, a, flat (1: a circle seen from the front; less: seen from the side), fly (how far it goes on its way), tail (rad)
func arc(c: Variant, r: float, a0: float, a1: float, dur: float, o := {}) -> void:
	arcs.append({"c": c, "r": r, "a0": a0, "a1": a1, "dur": dur, "late": float(o.get("late", 0.0)), "wide": float(o.get("wide", r * 0.22)), "a": float(o.get("a", 0.8)), "flat": float(o.get("flat", 1.0)),
		"fly": o.get("fly", Vector2.ZERO), "tail": float(o.get("tail", 1.1)), "tilt": float(o.get("tilt", 0.0))})

## A scratch on whoever `who` is: thin, dark in the cut and pale on its lower lip, drawn in two frames, and it goes with him.
func scar(who: Variant, from: Vector2, to: Vector2, late := 0.0, last := 1.3) -> void:
	scars.append({"on": who, "from": from, "to": to, "late": late, "last": last, "s": randf() * 9.0})

func _process(delta: float) -> void:
	t += delta
	arcs = arcs.filter(func(q): return t < float(q.late) + float(q.dur) * 1.7)
	scars = scars.filter(func(q): return t < float(q.late) + float(q.last) and is_instance_valid(q.on))
	if arcs.is_empty() and scars.is_empty():
		queue_free()
	queue_redraw()

func _draw() -> void:
	for q in arcs:
		var u := (t - float(q.late)) / float(q.dur)
		if u <= 0.0:
			continue
		var go := 1.0 - pow(1.0 - minf(u, 1.0), 1.8)
		var done := smoothstep(1.0, 1.7, u)
		var head := lerpf(q.a0, q.a1, go)
		var way := signf(float(q.a1) - float(q.a0))
		var tail := minf(float(q.tail), absf(head - float(q.a0))) * (1.0 - 0.8 * done)
		if tail < 0.02:
			continue
		var c: Vector2 = (q.c as Callable).call() if q.c is Callable else q.c
		c += (q.fly as Vector2) * go
		var n := 18
		var P := PackedVector2Array()
		var C := PackedColorArray()
		var I := PackedInt32Array()
		var edge := PackedVector2Array()
		for i in n + 1:
			var k := float(i) / n
			var a := head - way * tail * (1.0 - k)
			var d := (Vector2(cos(a), sin(a) * float(q.flat))).rotated(float(q.tilt))
			var w := float(q.wide) * sin(PI * pow(k, 1.6)) * (0.5 + 0.5 * k)
			var al := float(q.a) * k * k * (1.0 - done)
			P.append(c + d * float(q.r))
			P.append(c + d * (float(q.r) - w))
			C.append(Color(STEEL, al))
			C.append(Color(STEEL, 0.0))
			edge.append(c + d * float(q.r))
			if i < n:
				I.append_array([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2])
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), I, P, C)
		var half := edge.slice(int(n * 0.35))
		Elements.wisp(self, half, 1.5, Color(1.25, 1.25, 1.22, float(q.a) * (1.0 - done)), true)
	for q in scars:
		var u := t - float(q.late)
		if u <= 0.0:
			continue
		var c: Vector2 = q.on.core_point()
		var g := minf(1.0, u / 0.07)
		var left_ := 1.0 - smoothstep(float(q.last) - 0.4, float(q.last), u)
		var a: Vector2 = c + (q.from as Vector2)
		var b: Vector2 = c + (q.from as Vector2).lerp(q.to, g)
		var mid := (a + b) * 0.5 + (b - a).orthogonal() * 0.05 * sin(float(q.s))
		Elements.wisp(self, PackedVector2Array([a + Vector2(0.8, 1.3), mid + Vector2(0.8, 1.3), b + Vector2(0.8, 1.3)]), 2.8, Color(1.0, 1.0, 0.96, 0.70 * left_))
		Elements.wisp(self, PackedVector2Array([a, mid, b]), 3.6, Color(0.035, 0.025, 0.025, 0.92 * left_))
