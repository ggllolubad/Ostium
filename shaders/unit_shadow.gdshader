// A figure's shadows on the floor (2026-11-29): a dark contact patch under the feet, and a soft shadow thrown away
// from each of the two strongest lights near it, long and faint from a distant light, short and dark from a near one.
// One ColorRect centred on the feet; directions and lengths in its local px, set by UiUnit each frame.
shader_type canvas_item;

uniform vec2 box = vec2(900.0, 300.0);
uniform vec2 feet = vec2(450.0, 150.0);
uniform float width = 70.0;          // half the figure's width at the feet
uniform vec4 sh0 = vec4(0.0);        // dir.x, dir.y, length, strength
uniform vec4 sh1 = vec4(0.0);
uniform float contact = 0.55;
uniform float strength = 0.62;

float cast(vec2 p, vec4 s) {
	if (s.w <= 0.0) {
		return 0.0;
	}
	vec2 dir = normalize(s.xy);
	vec2 q = p - feet;
	float along = dot(q, dir);
	float across = dot(q, vec2(-dir.y, dir.x));
	float t = clamp(along / max(s.z, 1.0), 0.0, 1.0);
	// widens and softens with distance from the feet, as a penumbra does
	float w = width * (0.75 + 0.55 * t);
	float soft = 6.0 + 26.0 * t;
	float body = (1.0 - smoothstep(w - soft, w + soft, abs(across))) * smoothstep(-width * 0.4, width * 0.1, along);
	float fade = 1.0 - smoothstep(s.z * 0.55, s.z * 1.05, along);
	return body * fade * s.w * (1.0 - 0.55 * t);
}

void fragment() {
	vec2 p = UV * box;
	vec2 q = (p - feet) / vec2(width * 1.25, width * 0.28);
	float c = (1.0 - smoothstep(0.35, 1.0, length(q))) * contact;
	float a = max(c, max(cast(p, sh0), cast(p, sh1)));
	a = 1.0 - (1.0 - c) * (1.0 - cast(p, sh0)) * (1.0 - cast(p, sh1));
	COLOR = vec4(0.03, 0.02, 0.015, clamp(a, 0.0, 1.0) * strength);
}
