shader_type canvas_item;
// Where a thing touches the table, seen from the door: its shadow as drawn from there (tools/art/items3d/shoot.py, red is the light left), carried a
// little way out from under it, or the thing itself hides all of it and it seems to hang in the air.
void fragment() {
	float d = 0.0;
	for (int i = 0; i < 7; i++) {
		vec2 o = vec2(float(i % 3) - 1.0, -float(i / 3) * 1.6) * 2.4 * TEXTURE_PIXEL_SIZE;
		d += clamp(1.0 - texture(TEXTURE, UV + o).r, 0.0, 1.0);
	}
	d /= 7.0;
	COLOR = vec4(0.03, 0.015, 0.01, smoothstep(0.05, 0.60, d) * 0.86 * COLOR.a);
}
