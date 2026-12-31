extends Button
## A button in the shape of the thing it stands for: only where that thing is seen does it answer (scripts/event_place.gd). `map`: who is seen where, a quarter of the stage; `who`: which of them this is.
var map: Image
var who := 0
var off := Vector2.ZERO

func _has_point(p: Vector2) -> bool:
	if map == null:
		return Rect2(Vector2.ZERO, size).has_point(p)
	var q := Vector2i(((p + off) / 4.0).floor())
	return q.x >= 0 and q.y >= 0 and q.x < map.get_width() and q.y < map.get_height() and roundi(map.get_pixelv(q).r * 255.0) == who
