class_name Strand
extends RefCounted
## A rope, a chain or a rein that is fast at both ends, or at one (2027-01-01). Until then such a drawing could only be turned whole: its other end stood in the air (graders: the Familiar's rope "stiff as a
## rod, tied to nothing", the Destrier's reins beside the bit, the Tub Hurrier's chain short of its hook). The drawing is cut along its middle line (tools/anim/strand.py) into short pieces; each is moved and
## turned whole, none is bent or stretched; they hang by gravity, drag on the floor and follow what they are tied to.
##   "strands": {"<layer>": {"line": [[x, y], ...], "a": {"bone": "neck", "at": [x, y]}, "b": {"bone": "tub", "at": [x, y]} or {"room": [x, y]} (a place on the floor) or nothing (loose), "more": 1.2, "stiff": 0.0}}
## more: so much longer than it is drawn (pieces repeated). Places are rig px as drawn. Steps in the figure's own screen px.
var layer := ""
var spec := {}
var rest := PackedVector2Array()      # the middle line as drawn
var piece := PackedInt32Array()       # which drawn piece each piece of it shows
var p := PackedVector2Array()
var was := PackedVector2Array()
var seg := PackedFloat32Array()       # how long each piece is, rig px
var _fresh := true

func _init(layer_: String, spec_: Dictionary) -> void:
	layer = layer_
	spec = spec_
	for q in spec.line:
		rest.append(Vector2(q[0], q[1]))
	var n := rest.size() - 1
	var total := maxi(n, roundi(n * float(spec.get("more", 1.0))))
	for i in total:      # what is added is taken from its middle, so both ends stay as they are drawn
		var extra := total - n
		var k := i
		if extra > 0:
			var mid := n / 2
			k = i if i < mid else (maxi(1, mid - 1) + (i - mid) % 2 if i < mid + extra else i - extra)
		piece.append(clampi(k, 0, n - 1))
		seg.append(rest[piece[i]].distance_to(rest[piece[i] + 1]))

func _end(rig: BoneRig, e: Dictionary) -> Vector2:
	if e.has("room"):
		return Vector2(rig.base_offset.x, rig.base_offset.y) + Vector2(e.room[0], e.room[1]) * rig.ds
	var b := String(e.get("bone", ""))
	var at := Vector2(e.at[0], e.at[1])
	return rig._root() * (rig.bone_xform(b, {}) * at if rig.bones().has(b) else at)

func step(rig: BoneRig, dt: float) -> void:
	var n := piece.size()
	var a := _end(rig, spec.a)
	var tied := spec.has("b")
	var b := _end(rig, spec.b) if tied else Vector2.ZERO
	var ds := rig.ds
	if tied:      # it is as long as it is: pulled out to its whole length, its far end comes along (the Destrier running on, its reins pulled into dots)
		var long := 0.0
		for q in seg:
			long += q
		b = a + (b - a).limit_length(long * ds * 0.985)
	var floor_ := rig.base_offset.y + (rig.ground() - float(spec.get("thick", 3.0))) * ds
	if _fresh or p.size() != n + 1:
		_fresh = false
		p.resize(n + 1)
		for i in n + 1:
			p[i] = a.lerp(b, float(i) / n) if tied else rig._root() * rest[mini(i, rest.size() - 1)]
		was = p.duplicate()
		for k in 60:
			_once(a, b, tied, 1.0 / 60.0, ds, floor_)
		return
	var h := clampf(dt, 0.0, 0.05)
	if h <= 0.0:
		return
	var m := maxi(1, ceili(h * 90.0))
	for k in m:
		_once(a, b, tied, h / m, ds, floor_)

func _once(a: Vector2, b: Vector2, tied: bool, h: float, ds: float, floor_: float) -> void:
	var n := piece.size()
	var g := Vector2(0, 2300.0 * ds) * h * h
	for i in range(1, n + 1):
		if tied and i == n:
			break
		var v := (p[i] - was[i]) * 0.965
		if p[i].y >= floor_ - 1.0:      # it drags
			v.x *= 0.55
		was[i] = p[i]
		p[i] += v.limit_length(60.0 * ds) + g
	for k in 24:
		p[0] = a
		if tied:
			p[n] = b
		for i in n:
			var d := p[i + 1] - p[i]
			var L := maxf(d.length(), 0.001)
			var off := d * (1.0 - seg[i] * ds / L)
			var wa := 0.0 if i == 0 else 0.5
			var wb := 0.0 if tied and i == n - 1 else 0.5
			if wa + wb <= 0.0:
				continue
			p[i] += off * (wa / (wa + wb))
			p[i + 1] -= off * (wb / (wa + wb))
		for i in n + 1:
			if p[i].y > floor_:
				p[i].y = floor_
	p[0] = a
	if tied:
		p[n] = b
	for i in range(1, n + 1):      # nothing of it flies off
		if p[i].distance_to(was[i]) > 90.0 * ds:
			was[i] = p[i]

## Each piece of the drawing where its piece of the rope lies: a strip across the rope, a little longer than the piece so that no gap opens at a turn.
func draw(rig: BoneRig, lt: Array) -> void:
	if p.size() != piece.size() + 1:
		return
	var w := float(spec.get("wide", 11.0))
	var corner: Vector2 = lt[1]
	var size: Vector2 = lt[2]
	for i in piece.size():
		var r0 := rest[piece[i]]
		var r1 := rest[piece[i] + 1]
		var d := (r1 - r0)
		var L := d.length()
		if L < 0.01:
			continue
		d /= L
		var s := d.orthogonal()
		var lap := 0.8
		var e := (p[i + 1] - p[i]) / rig.ds
		var ang := e.angle() - d.angle()
		var t := Transform2D(ang, Vector2.ONE * rig.ds, 0.0, (p[i] + p[i + 1]) * 0.5)
		var mid := (r0 + r1) * 0.5
		var quad := PackedVector2Array([r0 - d * lap - s * w, r1 + d * lap - s * w, r1 + d * lap + s * w, r0 - d * lap + s * w])
		var uv := PackedVector2Array()
		var at := PackedVector2Array()
		for q in quad:
			uv.append((q - corner) / size)
			at.append(t * (q - mid))
		rig.draw_primitive(at, PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]), uv, lt[0])
