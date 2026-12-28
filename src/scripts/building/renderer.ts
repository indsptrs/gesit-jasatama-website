import { buildFloors, STRIDE } from './geometry';

// Tiap benda tumbuh dari lantai (grow), lalu benda di luar pilihan diredupkan (dim).
const VERTEX = `
attribute vec3 position, color;
attribute vec2 tag;
uniform vec4 view, place;
uniform vec2 center;
uniform float lift, bias, grow, selected, squash, dim;
varying vec3 tint;
varying float shade;
void main() {
  vec2 q = position.xy - 5. - center;
  float t = clamp(grow * 1.7 - tag.y * .7, 0., 1.) - 1.;
  float rise = 1. + 2.4 * t * t * t + 1.4 * t * t;
  bool on = abs(tag.x - selected) < .5;
  shade = on ? 0. : dim;
  vec2 r = vec2(view.x * q.x - view.y * q.y, view.y * q.x + view.x * q.y);
  float h = (position.z > 0. ? position.z * rise * (on ? squash : 1.) : position.z) + lift;
  gl_Position = vec4(r.x * place.x + place.z, (h * view.w - r.y * view.z) * place.y + place.w,
    -(r.y * view.w + h * view.z) * .012 - bias, 1.);
  tint = color;
}`;
const FRAGMENT = `
precision mediump float;
varying vec3 tint;
varying float shade;
uniform float fade;
void main() { gl_FragColor = vec4(mix(tint, vec3(.067, .067, .075), max(fade, shade)), 1.); }`;

export type FloorState = { lift: number; grow: number; fade: number; selected: number };
export type Camera = {
  yaw: number;
  pitch: number;
  scale: number;
  x: number;
  y: number;
  centerX: number;
  centerY: number;
  squash: number;
  dim: number;
};

/** WebGL murni tanpa library. Mengembalikan null bila WebGL tidak tersedia. */
export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    view: uniform('view'),
    place: uniform('place'),
    center: uniform('center'),
    lift: uniform('lift'),
    bias: uniform('bias'),
    grow: uniform('grow'),
    selected: uniform('selected'),
    squash: uniform('squash'),
    dim: uniform('dim'),
    fade: uniform('fade'),
  };
  const attributes = [
    [gl.getAttribLocation(program, 'position'), 3, 0],
    [gl.getAttribLocation(program, 'color'), 3, 12],
    [gl.getAttribLocation(program, 'tag'), 2, 24],
  ] as const;
  for (const [location] of attributes) gl.enableVertexAttribArray(location);

  const upload = (data: Float32Array<ArrayBuffer>, mode: number, bias: number) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { buffer, mode, bias, count: data.length / STRIDE };
  };
  const floors = buildFloors().map((floor) => [
    upload(floor.triangles, gl.TRIANGLES, 0),
    upload(floor.lines, gl.LINES, 0.0008),
  ]);

  return (camera: Camera, states: FloorState[], width: number, height: number) => {
    const yaw = camera.yaw + Math.PI / 4;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(u.view, Math.cos(yaw), Math.sin(yaw), Math.sin(camera.pitch), Math.cos(camera.pitch));
    gl.uniform4f(u.place, (camera.scale * 2) / width, (camera.scale * 2) / height, camera.x * 2, camera.y);
    gl.uniform2f(u.center, camera.centerX, camera.centerY);
    gl.uniform1f(u.squash, camera.squash);
    gl.uniform1f(u.dim, camera.dim);
    floors.forEach((meshes, k) => {
      const state = states[k]!;
      gl.uniform1f(u.lift, state.lift);
      gl.uniform1f(u.grow, state.grow);
      gl.uniform1f(u.fade, state.fade);
      gl.uniform1f(u.selected, state.selected);
      for (const mesh of meshes) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
        for (const [location, size, offset] of attributes)
          gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE * 4, offset);
        gl.uniform1f(u.bias, mesh.bias);
        gl.drawArrays(mesh.mode, 0, mesh.count);
      }
    });
  };
}
