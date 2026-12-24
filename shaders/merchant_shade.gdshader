shader_type canvas_item;
// The shadow of the merchant's hands on his cloth: the green of fig_f / table_f (tools/art/merchant/man.py).
void fragment() {
	COLOR = vec4(0.02, 0.015, 0.02, texture(TEXTURE, UV).g * 0.92 * COLOR.a);
}
