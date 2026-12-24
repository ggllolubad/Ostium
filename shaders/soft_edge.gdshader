// A picture with its ink edge, both soft by one pixel of the window, so that they do not go up in steps or break into
// dashes when it lies askew (a texture's own edge has no anti-aliasing under OpenGL).
shader_type canvas_item;
uniform vec2 box = vec2(168.0, 86.0);
uniform vec3 ink : source_color = vec3(0.169, 0.114, 0.071);
varying vec2 at;
void vertex() {
	at = VERTEX;
}
void fragment() {
	float e = min(min(at.x, at.y), min(box.x - at.x, box.y - at.y));
	float px = max(length(vec2(dFdx(at.x), dFdy(at.x))), 0.001);   // one pixel of the window, in the card's own
	float w = max(1.6, 1.5 * px);
	COLOR.rgb = mix(ink, COLOR.rgb, smoothstep(w - 0.5 * px, w + 0.8 * px, e));
	COLOR.a *= smoothstep(0.0, px, e);
}
