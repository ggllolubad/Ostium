// Fight room glow (2026-11-29), added over the room behind the figures: a soft halo round each flame and fire that
// breathes with its flicker, a wide haze round the moon, and dusty shafts falling from windows and skylights.
shader_type canvas_item;
render_mode blend_add, unshaded;

uniform vec4 light_pos[24];
uniform vec4 light_col[24];
uniform int light_count = 0;
uniform float glow = 1.0;
uniform float flicker = 0.07;
uniform sampler2D noise : filter_linear, repeat_enable;

varying vec2 world;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}

void fragment() {
	vec3 c = vec3(0.0);
	for (int i = 0; i < light_count; i++) {
		vec2 lp = light_pos[i].xy;
		float rng = max(light_pos[i].z, 1.0);
		float kind = light_pos[i].w;
		vec3 col = light_col[i].rgb;
		float I = light_col[i].w;
		vec2 d = world - lp;
		float fi = float(i);
		float fl = 1.0 + flicker * 1.5 * (sin(TIME * 7.3 + fi * 1.7) * 0.5 + sin(TIME * 13.1 + fi * 2.9) * 0.3);
		if (kind < 1.5) {
			// flame and fire: a hot core and a wider soft bloom
			float r0 = rng * (kind < 0.5 ? 0.035 : 0.06);
			float r1 = rng * (kind < 0.5 ? 0.14 : 0.2);
			float dd = length(d * vec2(1.0, 0.85));
			c += col * min(I, 1.2) * fl * (0.14 * exp(-pow(dd / r0, 2.0)) + 0.035 * exp(-pow(dd / r1, 2.0)));
		} else if (kind < 2.5) {
			// a window: a shaft of dusty light falling and widening below it
			float y = d.y;
			float w = rng * 0.08 + max(y, 0.0) * 0.28;
			float inshaft = (1.0 - smoothstep(w * 0.6, w, abs(d.x - y * 0.12))) * smoothstep(0.0, rng * 0.1, y) * (1.0 - smoothstep(rng * 0.4, rng * 1.2, y));
			float dust = 0.6 + 0.4 * texture(noise, world / 220.0 + vec2(0.0, -TIME * 0.01)).g;
			c += col * I * 0.07 * inshaft * dust;
			c += col * I * 0.2 * exp(-pow(length(d) / (rng * 0.08), 2.0));
		} else if (kind < 3.5) {
			// the moon: a cold haze round it
			c += col * I * 0.1 * exp(-pow(length(d) / (rng * 0.09), 2.0));
		}
	}
	COLOR = vec4(c * glow, 1.0);
}
