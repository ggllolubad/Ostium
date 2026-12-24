shader_type canvas_item;
render_mode unshaded;
// A thing on the camp's mat: the fire is behind it, so the edge that is turned to the fire is warm and bright (2026-12-24, scripts/camp_thing.gd). Its colour and how it is lit come with modulate.
uniform vec2 to_fire = vec2(0.0, -1.0);      // toward the fire, in this picture's own axes
uniform float edge = 1.0;                    // how strong, with the fire's height
uniform vec3 warm : source_color = vec3(1.0, 0.62, 0.28);
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	vec2 px = TEXTURE_PIXEL_SIZE * to_fire;
	float o1 = 1.0 - textureLod(TEXTURE, UV + px * 5.0, 0.0).a, o2 = 1.0 - textureLod(TEXTURE, UV + px * 13.0, 0.0).a, o3 = 1.0 - textureLod(TEXTURE, UV + px * 26.0, 0.0).a;
	float l = dot(t.rgb, vec3(0.3, 0.59, 0.11));
	vec3 c = t.rgb * tint.rgb;
	c += warm * (0.10 + 1.1 * l) * (0.50 * o1 + 0.32 * o2 + 0.18 * o3) * edge * max(tint.r, 0.2);
	COLOR = vec4(min(c, vec3(1.0)), t.a * tint.a);
}
