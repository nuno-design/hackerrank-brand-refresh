// The copy must not write foreground depth and occlude the glass that follows.
struct CopyVertexOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};
@vertex
fn vs_main(@builtin(vertex_index) index: u32) -> CopyVertexOut {
  let positions = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  let point = positions[index];
  var out: CopyVertexOut;
  out.position = vec4f(point, 1.0, 1.0);
  out.uv = vec2f(point.x * 0.5 + 0.5, 0.5 - point.y * 0.5);
  return out;
}
// Copy the resolved previous layer before drawing the next multisampled pane.
@group(0) @binding(0) var color_tex: texture_2d<f32>;
@group(0) @binding(1) var color_samp: sampler;
@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  return textureSampleLevel(color_tex, color_samp, uv, 0.0);
}
