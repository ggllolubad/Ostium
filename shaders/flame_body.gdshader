// A body of moving fire, or any other course drawn the same way: heat rising (or trailing) through torn noise. "way" is how the tongues lean: 0 up, 1 trailing back along -x.
shader_type canvas_item;
uniform vec4 hot : source_color = vec4(1.0, 0.95, 0.72, 1.0);
uniform vec4 mid : source_color = vec4(1.0, 0.55, 0.14, 1.0);
uniform vec4 cool : source_color = vec4(0.62, 0.12, 0.04, 1.0);
uniform vec4 ink : source_color = vec4(0.13, 0.04, 0.02, 1.0);
uniform float seed = 0.0;
uniform float clock = 0.0;
uniform float fierce = 1.0;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.0 + 5.0) * 0.3 + noise(p * 4.1 + 9.0) * 0.2; }
void fragment() {
	// v runs from the root (0) to the end of the tongue (1), u across it
	float v = 1.0 - UV.y;
	float u = UV.x * 2.0 - 1.0;
	float run = clock * 2.4;
	float lick = (fbm(vec2(u * 1.6 + seed, v * 1.8 - run)) - 0.5) * (0.25 + v) * 1.1;
	float x = u + lick;
	float w = mix(0.78, 0.05, pow(v, 0.75)) * smoothstep(-0.02, 0.14, v);
	float body = 1.0 - abs(x) / max(w, 0.001);
	float tear = fbm(vec2(x * 3.4 + seed * 2.0, v * 3.2 - run * 1.5));
	float d = body - tear * (0.35 + 1.05 * v) + 0.12 * fierce;
	float a = smoothstep(0.0, 0.1, d);
	vec3 c = mix(cool.rgb, mid.rgb, smoothstep(0.08, 0.3, d));
	c = mix(c, hot.rgb, smoothstep(0.34, 0.66, d));
	c = mix(ink.rgb, c, smoothstep(0.0, 0.13, d));
	COLOR = vec4(c, a * COLOR.a);
}
