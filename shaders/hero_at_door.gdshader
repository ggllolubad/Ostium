shader_type canvas_item;
// A hero standing in the church behind the table, the open door behind them (scripts/setting_out.gd): warm from the table before them, the door's colour along the edge that faces it, dark toward the ground.
uniform vec3 door = vec3(0.4, 0.62, 0.7);
uniform float side = 1.0;                  // 1: the door is on their right as we see it
uniform float feet = 0.93;                 // where the ground is in the picture
uniform vec3 warm = vec3(1.0, 0.74, 0.46);
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	vec3 c = pow(t.rgb / max(t.a, 0.001), vec3(2.2));
	vec2 px = TEXTURE_PIXEL_SIZE;
	float a = 0.0;
	for (int i = 1; i <= 4; i++) { a += textureLod(TEXTURE, UV + vec2(side * px.x * 3.4 * float(i), -px.y * 0.8 * float(i)), 0.0).a; }
	float rim = pow(clamp((1.0 - a * 0.25) * 1.25, 0.0, 1.0), 0.8) * t.a;
	float h = clamp(UV.y / feet, 0.0, 1.0);
	vec3 l = 0.62 * warm * (0.55 + 0.55 * sin(h * 2.83)) + door * rim + 0.55 * vec3(0.30, 0.34, 0.44);
	c = pow(clamp(c * l, 0.0, 1.0), vec3(1.0 / 2.2)) * mix(1.0, 0.62, smoothstep(0.62, 1.0, h));
	COLOR = vec4(c, t.a) * tint;
}
