shader_type canvas_item;
// Where a thing touches the table, seen from the door: from its shadow as drawn from there (tools/art/items3d/shoot.py, red is the light left) only the
// side toward us is used, away from the lamp: darkest where it touches, gone after some 5 stage px. Dark all round, it would lift the thing off the board.
uniform float spx = 1.2;      // sheet px a stage px
float s(sampler2D t, vec2 uv) { return clamp(1.0 - texture(t, uv).r, 0.0, 1.0); }
void fragment() {
	vec2 q = TEXTURE_PIXEL_SIZE * spx;
	float d = 0.0;
	for (int i = 0; i < 5; i++) {
		float k = float(i);
		// something lies k px up from here, and nothing 4 px down: we are just before its near side
		float a = max(s(TEXTURE, UV - vec2(0.0, k) * q), max(s(TEXTURE, UV - vec2(1.0, k) * q), s(TEXTURE, UV - vec2(-1.0, k) * q)));
		d = max(d, smoothstep(0.30, 0.75, a) * (1.0 - k / 5.0));
	}
	COLOR = vec4(0.03, 0.015, 0.01, d * (1.0 - 0.8 * smoothstep(0.25, 0.7, s(TEXTURE, UV + vec2(0.0, 4.0) * q))) * 0.46 * COLOR.a);
}
