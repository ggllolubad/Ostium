shader_type canvas_item;
// A ruler drawn in colour, set down on the map in the map's own hand: the world's ink in three flat tones, and a thick line of it round the whole.
uniform vec3 ink : source_color = vec3(0.17, 0.11, 0.07);
uniform vec3 wash : source_color = vec3(0.72, 0.6, 0.45);
uniform float line = 0.019;      // of the picture's height
uniform float low = 0.13;
uniform float high = 0.34;
void fragment() {
	// a little softened first, so that the tones are patches and not specks
	vec2 e = vec2(TEXTURE_PIXEL_SIZE.x / TEXTURE_PIXEL_SIZE.y, 1.0) * line;
	vec4 c = texture(TEXTURE, UV) * 2.0;
	float round_ = 0.0;
	for (int i = 0; i < 12; i++) {
		float a = float(i) * 0.5236;
		vec2 d = vec2(cos(a), sin(a));
		round_ = max(round_, texture(TEXTURE, UV + d * e).a);
		if (i % 3 == 0) {
			vec4 q = texture(TEXTURE, UV + d * e * 0.4);
			c += vec4(q.rgb * q.a + c.rgb / max(c.a, 0.01) * (1.0 - q.a), 1.0) * 0.5;
		}
	}
	float g = dot(c.rgb / max(c.a, 0.01), vec3(0.3, 0.59, 0.11));
	float s = max(fwidth(g) * 1.2, 0.05);
	vec3 col = mix(ink, mix(ink, wash, 0.5), smoothstep(low - s, low + s, g));
	col = mix(col, wash, smoothstep(high - s, high + s, g));
	float own = smoothstep(0.35, 0.65, texture(TEXTURE, UV).a);
	COLOR = vec4(mix(ink, col, own), max(own, smoothstep(0.2, 0.7, round_)) * COLOR.a);
}
