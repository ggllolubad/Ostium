// A figure's own shape laid on the ground away from a light (the yard: scripts/yard_life.gd): sharp at the soles, softer and fainter toward the head.
shader_type canvas_item;
render_mode unshaded;

uniform vec4 stage_rect = vec4(0.0, 0.0, 1.0, 1.0);   // the rig's canvas in the picture (UV: offset, size)
uniform float stage_foot = 0.96;
uniform float soft = 0.05;       // how soft the shadow's edge is at the head, in canvas widths

void fragment() {
	float up = clamp((stage_foot - (UV.y - stage_rect.y) / stage_rect.w) / stage_foot, 0.0, 1.0);
	vec2 r = vec2(stage_rect.z, stage_rect.w * 0.75) * soft * (0.12 + up);
	float a = 0.0;
	for (int i = 0; i < 9; i++) {
		float t = float(i) * 2.399963, k = sqrt((float(i) + 0.5) / 9.0);
		a += textureLod(TEXTURE, UV + vec2(cos(t), sin(t)) * k * r, 0.0).a;
	}
	COLOR = vec4(COLOR.rgb, COLOR.a * smoothstep(0.05, 0.85, a / 9.0) * (1.0 - 0.45 * up));
}
