import { garden } from './geometry';
import type { GardenState } from './timeline';

const vertex = `
attribute vec4 positionWidth;
attribute vec4 timing;
attribute vec3 motion;
uniform float wind;
uniform float water;
uniform float progress;
uniform float weight;
varying vec4 ink;
void main(){
 vec2 p=positionWidth.xy;
 float alpha=1.;
 if(timing.z==0. && motion.y>0.){
   float h=clamp((motion.x-p.y)/motion.y,0.,1.);
   float phase=motion.z;
   float wave=wind*6.283185/(6.6+1.4*sin(phase))+phase;
   float amplitude=motion.y>50.?3.:.65;
   p.x+=amplitude*h*h*(sin(wave)+.12*sin(2.*wave+h*3.))*smoothstep(timing.w,timing.w+.08,progress);
 }
 if(timing.z==3.){
   float phase=p.x*motion.y-water*2.25;
   p.y=motion.x+4.*sin(phase);
   // Align the ink width to the moving slope rather than the original mesh.
   vec2 normal=normalize(vec2(-4.*motion.y*cos(phase),1.));
   gl_Position=vec4((p+normal*sign(positionWidth.w)*length(positionWidth.zw)*weight)*vec2(1.,-1.)/300.,0.,1.);
   ink=vec4(timing.xyz,alpha);
   return;
 }
 if(timing.z==2.){
   float t=fract(water/5.+motion.z);
   p*= (3.+46.*t)/length(p);
   alpha=.3*(1.-t)*smoothstep(0.,.14,t)*smoothstep(4.15,4.85,progress);
 }
 ink=vec4(timing.xyz,alpha);
 gl_Position=vec4((p+positionWidth.zw*weight)*vec2(1.,-1.)/300.,0.,1.);
}`;
const fragment = `
precision highp float;
uniform float progress;
uniform float water;
uniform vec3 color;
varying vec4 ink;
void main(){
 float alpha=ink.w;
 if(ink.z==1.){
   float d=mod(ink.y-water*6.,42.);
   alpha*=.55*smoothstep(0.,2.,d)*(1.-smoothstep(17.,19.,d));
 }
 if(ink.z!=2. && ink.x>progress) discard;
 gl_FragColor=vec4(color,alpha);
}`;

// Tessellate once. Interpolated arc length reveals even very long edges continuously.
function mesh() {
  const vertices: number[] = [];
  for (const { points, width, start, end, breeze, layer, ripple, wave } of garden) {
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    let distance = 0;
    lengths.forEach((length, i) => {
      if (!length) return;
      const [x, y] = points[i],
        [u, v] = points[i + 1];
      const nx = ((y - v) * width) / (2 * length),
        ny = ((u - x) * width) / (2 * length);
      for (const corner of [0, 1, 2, 2, 1, 3]) {
        const side = corner % 2 ? 1 : -1;
        const d = distance + (corner >= 2 ? length : 0);
        const pressure =
          wave || layer === 'ripples' || layer === 'flow'
            ? 1
            : 1 + 0.15 * Math.sin(0.077 * d + start * 15) + 0.09 * Math.sin(0.31 * d + start);
        vertices.push(
          ...points[i + (corner >= 2 ? 1 : 0)],
          nx * side * pressure,
          ny * side * pressure,
          start + (d / total) * (end - start),
          d + (layer === 'flow' && (x === -4 || y === -4) ? 18 : 0),
          layer === 'flow' ? 1 : layer === 'ripples' ? 2 : wave ? 3 : 0,
          end,
          breeze?.base ?? wave?.baseline ?? 0,
          breeze?.height ?? wave?.frequency ?? 0,
          breeze?.phase ?? ripple ?? 0,
        );
      }
      distance += length;
    });
  }
  return new Float32Array(vertices);
}

export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: true, depth: false });
  if (!gl) return null;
  const program = gl.createProgram(),
    buffer = gl.createBuffer();
  const dispose = () => {
    gl.useProgram(null);
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
  };
  if (!program || !buffer) {
    dispose();
    return null;
  }
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      dispose();
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }
  gl.useProgram(program);
  const data = mesh();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [i, name] of ['positionWidth', 'timing', 'motion'].entries()) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, i === 2 ? 3 : 4, gl.FLOAT, false, 44, i * 16);
  }
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const progress = uniform('progress'),
    wind = uniform('wind'),
    water = uniform('water'),
    weight = uniform('weight'),
    color = uniform('color');
  return {
    dispose,
    resize() {
      const size = canvas.clientWidth;
      if (!size) return;
      canvas.width = canvas.height = Math.round(size * Math.min(2, devicePixelRatio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(weight, Math.max(1, 450 / size));
      const rgb = getComputedStyle(canvas).color.match(/\d+/g)!.map(Number);
      gl.uniform3f(color, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    },
    draw(state: GardenState) {
      gl.uniform1f(progress, state.progress * 5);
      gl.uniform1f(wind, state.wind);
      gl.uniform1f(water, state.water);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 11);
    },
  };
}
