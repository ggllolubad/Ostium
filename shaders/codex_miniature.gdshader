shader_type canvas_item;
// A limner's small picture on a page of the Codex: a painting of the place thinned until the vellum shows, its edge as the brush left it, a ruled frame round it.
uniform sampler2D noise : repeat_enable, filter_linear_mipmap;
uniform vec4 part = vec4(0.0, 0.0, 1.0, 1.0);     // where in the picture's own sheet it stands: x, y, width, height
uniform vec2 size = vec2(486.0, 244.0);

void fragment() {
	vec2 q = (UV - part.xy) / part.zw;
	vec2 p = q * size;                                       // px of the stage
	vec3 c = texture(TEXTURE, UV).rgb;
	float l = dot(c, vec3(0.30, 0.56, 0.14));
	c = mix(vec3(l), c, 0.80);
	c = pow(c, vec3(0.78)) * 1.18;                           // painted by day
	float n = texture(noise, p / 190.0).r;
	float g = texture(noise, p / 47.0).r;
	c = mix(vec3(0.80, 0.70, 0.50), c, 0.84) * (0.90 + 0.18 * g);
	float d = min(min(p.x, size.x - p.x), min(p.y, size.y - p.y));
	float a = smoothstep(7.6, 9.0, d + (n - 0.5) * 3.0);
	a *= 0.94 - 0.10 * smoothstep(0.60, 0.85, n);
	// two lines ruled round it, red and brown
	float w = (g - 0.5) * 0.8;
	float r1 = 1.0 - smoothstep(0.55, 1.25, abs(d - 5.4 + w));
	float r2 = 1.0 - smoothstep(0.35, 0.95, abs(d - 2.2 - w));
	vec4 o = vec4(c, a);
	o = mix(o, vec4(0.24, 0.13, 0.07, 1.0), r1 * 0.85 * (0.75 + 0.5 * n));
	o = mix(o, vec4(0.56, 0.15, 0.10, 1.0), r2 * 0.80 * (0.75 + 0.5 * n));
	COLOR = o;
}
