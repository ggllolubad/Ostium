// The main action buttons (2026-11-28): a slab of red sealing wax with soft relief, drips along its foot and a glossy
// highlight from the key light. Pressing cracks it; hovering warms it; disabled it goes dull.
shader_type canvas_item;

uniform vec2 box = vec2(294.0, 56.0);
uniform float crack = 0.0;
uniform float hover = 0.0;
uniform float dull = 0.0;
uniform vec3 light_dir = vec3(-0.55, -0.62, 0.56);
uniform sampler2D noise : filter_linear, repeat_enable;

float sd_box(vec2 p, vec2 b, float r) {
	vec2 q = abs(p) - b + r;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float shape(vec2 p) {
	vec2 c = box * 0.5;
	float d = sd_box(p - c, c - vec2(3.0, 5.0), 9.0);
	// wobbly outline and drips hanging off the bottom edge
	d += (texture(noise, p / 70.0).g - 0.5) * 4.0;
	float drip = 1e3;
	for (int i = 0; i < 4; i++) {
		float x = box.x * (0.18 + 0.22 * float(i)) + (texture(noise, vec2(float(i) * 0.31, 0.5)).g - 0.5) * 30.0;
		float len = 4.0 + 6.0 * texture(noise, vec2(float(i) * 0.17, 0.2)).g;
		vec2 q = p - vec2(x, box.y - 5.0);
		float cap = length(q - vec2(0.0, len)) - 3.2;
		float stem = max(abs(q.x) - 2.2, abs(q.y - len * 0.5) - len * 0.5);
		drip = min(drip, min(cap, stem));
	}
	return min(d, drip);
}

float height(vec2 p) {
	return smoothstep(0.0, 7.0, -shape(p)) + (texture(noise, p / 30.0).g - 0.5) * 0.18;
}

void fragment() {
	vec2 p = UV * box;
	float d = shape(p);
	float aa = max(fwidth(p.x), 0.5);
	float a = 1.0 - smoothstep(-aa, aa, d);
	float hx = height(p + vec2(0.7, 0.0)) - height(p - vec2(0.7, 0.0));
	float hy = height(p + vec2(0.0, 0.7)) - height(p - vec2(0.0, 0.7));
	vec3 n = normalize(vec3(-hx * 3.0, -hy * 3.0, 1.0));
	vec3 L = normalize(light_dir);
	float df = max(dot(n, L), 0.0);
	float sp = pow(max(dot(n, normalize(L + vec3(0, 0, 1))), 0.0), 28.0);
	vec3 wax = mix(vec3(0.62, 0.13, 0.09), vec3(0.36, 0.05, 0.03), smoothstep(0.0, 1.0, UV.y + (texture(noise, p / 120.0).g - 0.5) * 0.4));
	wax *= 1.0 + hover * 0.18;
	vec3 lit = wax * (0.45 + 0.8 * df) + vec3(1.0, 0.85, 0.75) * sp * (0.9 - dull * 0.7);
	float g = dot(lit, vec3(0.3, 0.59, 0.11));
	lit = mix(lit, vec3(g) * vec3(0.8, 0.7, 0.65), dull * 0.7);
	// cracks from the press point (centre), widening with `crack`
	if (crack > 0.0) {
		vec2 q = (p - box * 0.5) / box.y;
		float ang = atan(q.y, q.x);
		float rad = length(q);
		float k = abs(texture(noise, vec2(ang * 0.25, rad * 0.4)).g - 0.5);
		float line = (1.0 - smoothstep(0.0, 0.025 + 0.01 * crack, k)) * step(rad, crack * 3.0);
		lit = mix(lit, vec3(0.12, 0.02, 0.01), line * 0.9);
	}
	COLOR = vec4(lit, a * COLOR.a);
}
