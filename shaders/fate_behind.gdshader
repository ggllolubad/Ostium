shader_type canvas_item;
// The screen behind a card that is being struck or made better (scripts/card_fate.gd): out of focus, dark, darkest at the rim.
uniform float deep : hint_range(0.0, 1.0) = 0.0;
void fragment() {
	vec3 c = vec3(0.0);
	float lod = 3.4 * deep;
	vec2 px = TEXTURE_PIXEL_SIZE * exp2(lod);
	for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += textureLod(TEXTURE, UV + vec2(float(i), float(j)) * px * 0.75, lod).rgb;
	c /= 9.0;
	float v = smoothstep(0.95, 0.20, length((UV - vec2(0.5, 0.44)) * vec2(1.35, 1.1)));
	COLOR = vec4(c * mix(1.0, mix(0.10, 0.44, v), deep), 1.0);
}
