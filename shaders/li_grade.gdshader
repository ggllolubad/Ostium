shader_type canvas_item;
// The heroes' finish for the Abbey's people (2026-12-02 art review: the keepers and townsfolk read flatter and greyer
// than the company). Drawn as a rect over a figure's own SubViewport, after its rig: it reads the figure back and
//   - widens its value range and lifts its colour a little,
//   - lays a shadow band along the side away from the key light (upper left) and a thin lit rim on the side toward it,
//   - thickens the ink round the whole silhouette (not round each cut-out part).
uniform sampler2D screen_tex : hint_screen_texture, filter_linear_mipmap;
uniform vec2 light_dir = vec2(-0.6, -0.8);   // toward the light, screen space
uniform float contrast = 1.3;
uniform float saturation = 1.12;
uniform float shade_w = 9.0;        // px: depth of the shadow band
uniform float shade = 0.46;         // how dark the band gets
uniform float rim = 0.14;
uniform float ink_w = 1.8;          // px of extra outline
uniform vec4 ink : source_color = vec4(0.07, 0.05, 0.04, 1.0);

float A(vec2 uv) { return texture(screen_tex, uv).a; }

void fragment() {
	vec2 ps = SCREEN_PIXEL_SIZE;
	vec4 c = texture(screen_tex, SCREEN_UV);
	if (c.a < 0.5) {
		float mx = 0.0;
		for (int i = 0; i < 12; i++) {
			float t = 6.2831853 * float(i) / 12.0;
			mx = max(mx, A(SCREEN_UV + vec2(cos(t), sin(t)) * ink_w * ps));
		}
		COLOR = vec4(ink.rgb, smoothstep(0.35, 0.7, mx) * (1.0 - c.a));
	} else {
		vec3 rgb = c.rgb / max(c.a, 0.001);
		float l = dot(rgb, vec3(0.299, 0.587, 0.114));
		rgb = mix(vec3(l), rgb, saturation);
		rgb = (rgb - 0.42) * contrast + 0.42;
		vec2 away = -normalize(light_dir);
		float out_n = 0.0;
		for (int i = 1; i <= 4; i++) {
			out_n += 1.0 - A(SCREEN_UV + away * shade_w * (float(i) / 4.0) * ps);
		}
		out_n /= 4.0;
		float lit = 1.0 - A(SCREEN_UV + normalize(light_dir) * 2.5 * ps);
		rgb *= 1.0 - shade * out_n;
		rgb += rim * lit * vec3(1.0, 0.92, 0.8);
		COLOR = vec4(clamp(rgb, 0.0, 1.0), 1.0);
	}
}
