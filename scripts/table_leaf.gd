class_name TableLeaf
extends Node2D
## A leaf of an open book on its way over: the page as it was, taken by its edge: it rises, bends, and falls on the other side with its bare back up. Under it the book is
## already as it will be. The Codex and the album of the Scriptorium turn with it.
const T := 0.46
const N := 26
var d := 1                  # 1: from right to left
var t := 0.0
var gone: Texture2D         # the window as it was
var win: Rect2
var vellum: Texture2D
var B: Dictionary
var pic := Rect2(-400, -125, 2400, 1250)   # stage px that the picture of the bare book covers: the still picture of a table
var src := Rect2(0, 0, 1, 1)               # and which part of its texture that is

## `book`: {gutter, x0, x1, y0, y1} in stage px; `bare`: a picture with the empty leaves.
static func taken(h: Control, dir: int, book: Dictionary, bare: Texture2D) -> TableLeaf:
	var img := h.get_viewport().get_texture().get_image()
	if img == null or img.is_empty():
		return null
	var l := TableLeaf.new()
	l.d = dir
	l.gone = ImageTexture.create_from_image(img)
	l.win = Stage.window_in(h)
	l.vellum = bare
	l.B = book
	l.z_index = 4
	return l

func _process(dt: float) -> void:
	t += minf(dt, 0.04) / T
	if t >= 1.45:
		queue_free()
		return
	queue_redraw()

static func _e(x: float) -> float:
	var q := clampf(x, 0.0, 1.0)
	return q * q * (3.0 - 2.0 * q)

func _was(p: Vector2) -> Vector2:
	return (p - win.position) / win.size

func _bare(p: Vector2) -> Vector2:
	return src.position + (p - pic.position) / pic.size * src.size

func _draw() -> void:
	var g := float(B.gutter)
	var y0 := float(B.y0)
	var y1 := float(B.y1)
	var w := (float(B.x1) - g) if d > 0 else (g - float(B.x0))
	var w2 := (g - float(B.x0)) if d > 0 else (float(B.x1) - g)
	var far := g - d * w2       # the edge it falls toward
	if t >= 1.0:                # it lies: bare vellum, on which the writing comes up
		var a := 1.0 - _e((t - 1.0) / 0.45)
		_quad(far, g, y0, y1, vellum, true, Color(1, 1, 1, a))
		return
	# the sheet: hinged at the gutter, its free edge a little behind
	var a0 := PI * _e(t * 1.12)
	var a1 := PI * _e(t * 1.30 - 0.30)
	var X := PackedFloat32Array([0.0])
	var H := PackedFloat32Array([0.0])
	for i in N:
		var a := lerpf(a0, a1, (i + 0.5) / N)
		X.append(X[i] + cos(a) / N)
		H.append(H[i] + sin(a) / N)
	# what the leaf has not yet covered on the far side is still the old page
	var reach := 0.0
	for i in N + 1:
		reach = maxf(reach, -X[i])
	var cut := g - d * minf(reach, 1.0) * w2
	if absf(cut - far) > 1.0:
		_quad(far, cut, y0, y1, gone, false, Color.WHITE)
	# its shadow on both sides
	var tall: float = H[N / 2 + 6]
	for s in [1, -1]:
		var e := 0.0
		for i in N + 1:
			e = maxf(e, X[i] * s)
		if e > 0.01:
			var x: float = g + d * s * e * w
			var o: float = x + d * s * (20.0 + 120.0 * tall)
			var dark := Color(0.05, 0.03, 0.02, 0.42 * minf(1.0, tall * 2.0))
			var none := Color(dark, 0.0)
			var lim: float = g + d * s * (w if s > 0 else w2)
			o = clampf(o, minf(g, lim), maxf(g, lim))
			draw_polygon(PackedVector2Array([Vector2(g, y0), Vector2(x, y0), Vector2(x, y1), Vector2(g, y1)]), PackedColorArray([dark, dark, dark, dark]))
			draw_polygon(PackedVector2Array([Vector2(x, y0), Vector2(o, y0), Vector2(o, y1), Vector2(x, y1)]), PackedColorArray([dark, none, none, dark]))
	for front in [false, true]:
		for i in N:
			if (X[i + 1] > X[i]) != front:
				continue
			var q := PackedVector2Array([_up(g + d * X[i] * w, y0, H[i] * w), _up(g + d * X[i + 1] * w, y0, H[i + 1] * w), _up(g + d * X[i + 1] * w, y1, H[i + 1] * w), _up(g + d * X[i] * w, y1, H[i] * w)])
			var s0 := float(i) / N
			var s1 := float(i + 1) / N
			var c := absf(X[i + 1] - X[i]) * N          # how squarely it faces the lamp
			var lit := lerpf(0.50, 1.0, c) if front else lerpf(0.42, 0.97, c)
			var col := Color(lit, lit * 0.985, lit * 0.96)
			var uv := PackedVector2Array()
			if front:
				for p in [Vector2(g + d * s0 * w, y0), Vector2(g + d * s1 * w, y0), Vector2(g + d * s1 * w, y1), Vector2(g + d * s0 * w, y1)]:
					uv.append(_was(p))
			else:
				for p in [Vector2(g - d * s0 * w2, y0), Vector2(g - d * s1 * w2, y0), Vector2(g - d * s1 * w2, y1), Vector2(g - d * s0 * w2, y1)]:
					uv.append(_bare(p))
			draw_primitive(q, PackedColorArray([col, col, col, col]), uv, gone if front else vellum)
	var e0 := _up(g + d * X[N] * w, y0, H[N] * w)
	var e1 := _up(g + d * X[N] * w, y1, H[N] * w)
	draw_line(e0, e1, Color("2a1c10"), 1.6, true)
	draw_line(_up(g, y0, 0), e0, Color(0.16, 0.10, 0.06, 0.0), 1.0)

## nearer the eye is larger
func _up(x: float, y: float, h: float) -> Vector2:
	var k := 1800.0 / (1800.0 - h)
	return Vector2(800.0 + (x - 800.0) * k, 500.0 + (y - 500.0) * k)

func _quad(xa: float, xb: float, y0: float, y1: float, tx: Texture2D, bare: bool, c: Color) -> void:
	var q := PackedVector2Array([Vector2(xa, y0), Vector2(xb, y0), Vector2(xb, y1), Vector2(xa, y1)])
	var uv := PackedVector2Array()
	for p in q:
		uv.append(_bare(p) if bare else _was(p))
	draw_primitive(q, PackedColorArray([c, c, c, c]), uv, tx)
