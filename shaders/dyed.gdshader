shader_type canvas_item;
// A piece of the laid table (scripts/setting_out.gd). The packs of cards were drawn with a blue cover, the only blue there is on that table: here it takes the hero's own colour.
uniform vec3 dye = vec3(0.0);
uniform float dyed = 0.0;
uniform vec4 region = vec4(0.0, 0.0, 1.0, 1.0);      // the piece's place in its picture: its rim melts into the bare table under it
uniform float melt = 0.0;                             // how wide, as a part of the picture
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float blue = smoothstep(0.02, 0.10, (c.b - max(c.r, c.g * 0.92)) / max(c.b, 0.03)) * smoothstep(0.03, 0.07, c.b);
	float l = dot(c.rgb, vec3(0.2, 0.4, 0.4));
	c.rgb = mix(c.rgb, dye * l * 3.4, blue * dyed);
	if (melt > 0.0) {
		vec2 d = min(UV - region.xy, region.xy + region.zw - UV);
		d.x /= TEXTURE_PIXEL_SIZE.x / TEXTURE_PIXEL_SIZE.y;
		c.a *= smoothstep(0.0, melt, min(d.x, d.y));
	}
	COLOR = c * tint;
}
