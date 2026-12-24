shader_type canvas_item;
// Dust, steam or frost on a stiff map, and the hand that clears it: `when` says at what moment the cloth reaches each place.
uniform sampler2D film : filter_linear_mipmap;
uniform sampler2D when : filter_linear;
uniform vec3 thick : source_color = vec3(0.8);
uniform vec3 thin : source_color = vec3(0.6);
uniform float at = 0.0;       // 0 untouched, 1 all wiped
uniform float left = 1.0;     // what still clings, at the very end
uniform vec4 part = vec4(0.0, 0.0, 1.0, 1.0);   // where film and when lie on the sheet's picture (x y w h of its own size)
void fragment() {
	float a = texture(TEXTURE, UV).a;
	vec2 q = (UV - part.xy) / part.zw;
	float f = texture(film, q).r;
	float w = texture(when, clamp(q, vec2(0.0), vec2(1.0))).r * 1.15;
	float gone = smoothstep(w - 0.004, w + 0.030, at * 1.14);
	float rest = 0.16 * f * step(w, 1.1);               // a smear stays behind the cloth and dries off
	float k = mix(0.93 + 0.07 * f, rest, gone) * left;
	COLOR = vec4(mix(thin, thick, f), smoothstep(0.55, 1.0, a) * k);
}
