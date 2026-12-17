shader_type canvas_item;
// The album's tab roundels (2026-12-17): a calling's portrait cut to a disc, softened at the rim and warmed a little
// toward the vellum it sits in, so a painted face reads as an inked roundel and not a pasted photo.
uniform float soft = 0.04;
uniform float warm = 0.18;
uniform float dim = 1.0;
uniform vec2 box = vec2(0.0);   // the rect's size: the disc is cut from the rect, not from the texture's UVs (an
                                // AtlasTexture's UVs cover only its region, which left square corners)
varying vec2 local;

void vertex() {
	local = VERTEX;
}

void fragment() {
	vec2 d = (box.x > 0.0 ? local / box : UV) - vec2(0.5);
	float r = length(d) * 2.0;
	float a = 1.0 - smoothstep(1.0 - soft, 1.0, r);
	vec4 c = texture(TEXTURE, UV);
	float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
	vec3 sepia = vec3(lum * 1.05, lum * 0.92, lum * 0.74);
	vec3 rgb = mix(c.rgb, sepia, warm);
	rgb *= mix(1.0, 0.72, smoothstep(0.62, 1.0, r));   // the well's shadow round the rim
	// what the portrait leaves transparent is the vellum of the roundel
	rgb = mix(vec3(0.86, 0.79, 0.64), rgb, c.a);
	COLOR = vec4(rgb * dim, a * COLOR.a);
}
