// The stroke a weapon leaves in the air (scripts/blow_trail.gd): a dry brush pulled along the path the weapon really took. UV.x runs from where the
// weapon was (0) to where it is (1), UV.y from the hand's side (0) to the tip (1).
shader_type canvas_item;
uniform vec4 core : source_color = vec4(1.0, 0.98, 0.93, 1.0);
uniform vec4 body : source_color = vec4(0.72, 0.74, 0.78, 1.0);
uniform vec4 ink : source_color = vec4(0.1, 0.06, 0.05, 1.0);
uniform float seed = 0.0;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void fragment() {
	float age = clamp(UV.x, 0.0, 1.0);
	float y = clamp(UV.y, 0.0, 1.0);
	float hair = noise(vec2(y * 26.0 + seed, age * 1.6)) * 0.5 + noise(vec2(y * 70.0, age * 4.0 + seed)) * 0.3 + noise(vec2(y * 150.0 + seed, age * 9.0)) * 0.2;
	float wet = smoothstep(0.08, 0.4, age * 1.3 - hair * 1.1 + (y - 0.55) * 0.5);
	float rag = 0.955 + 0.045 * noise(vec2(age * 30.0 + seed, 3.0));      // the brush's edge is not a line
	float a = wet * smoothstep(0.05, 0.6, y) * (1.0 - smoothstep(rag - 0.02, rag, y));
	float lip = smoothstep(rag - 0.1, rag - 0.05, y);
	a *= smoothstep(0.0, 0.22, UV.x) * (0.55 + 0.45 * smoothstep(1.0, 0.86, UV.x));      // it thins toward both ends: cut square it was a strip of film
	vec3 c = mix(mix(ink.rgb, body.rgb, 0.62), body.rgb, smoothstep(0.25, 0.70, 1.0 - hair));      // (black hairs beside pale ones were stripes)
	c = mix(c, core.rgb, lip * age * smoothstep(0.35, 0.6, 1.0 - hair + 0.2 * age) * 0.8);
	COLOR = vec4(c, a * COLOR.a * mix(0.34, 0.90, lip));
}
