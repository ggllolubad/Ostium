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
	float hair = noise(vec2(y * 30.0 + seed, age * 2.0)) * 0.6 + noise(vec2(y * 85.0, age * 5.0 + seed)) * 0.4;
	float wet = smoothstep(0.0, 0.3, age * 1.35 - hair * 0.85 + (y - 0.5) * 0.4);
	float a = wet * smoothstep(0.0, 0.45, y) * (1.0 - smoothstep(0.985, 1.0, y));
	float lip = smoothstep(0.8, 0.93, y);
	vec3 c = mix(body.rgb, core.rgb, clamp(lip * age + 0.25 * hair * age, 0.0, 1.0));
	c = mix(c, ink.rgb, smoothstep(0.62, 0.95, hair) * 0.55 * (1.0 - lip));
	COLOR = vec4(c, a * COLOR.a * mix(0.55, 1.0, lip));
}
