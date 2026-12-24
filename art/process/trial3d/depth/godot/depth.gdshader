// The figure's depth as seen from the front (after its turn), for the shadows its parts throw on one another and on the floor.
shader_type canvas_item;
render_mode unshaded, blend_disabled;
#include "res://depth3d/space.gdshaderinc"
varying float vz;
void vertex() {
	vec2 w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy, r = to_rig(w);
	vec3 q = turned(vec3(r, CUSTOM0.x));
	VERTEX += inverse(mat2(MODEL_MATRIX[0].xy, MODEL_MATRIX[1].xy)) * to_canvas(q.xy - r);
	vz = q.z;
}
void fragment() {
	if (texture(TEXTURE, UV).a < 0.5) {
		discard;
	}
	float z = clamp((vz + (texture(NORMAL_TEXTURE, UV).b - 0.5) * 64.0 / 0.6 * 0.6 + Z0) / (2.0 * Z0), 0.0, 1.0) * 255.0;
	COLOR = vec4(floor(z) / 255.0, fract(z), 0.0, 1.0);
}
