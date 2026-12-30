// Living weather: a pixel moon at night, petals at sunset, rain or snow on request.
// Each kind is one draw call of small quads that the graphics card moves by itself, so the CPU only passes the time.
// Hidden layers are not drawn. Positions are screen pixels snapped to a 3 px grid, to match the voxel art.
import * as THREE from 'three';
import { mulberry32, preTone } from '../world.js';

export const WEATHER = [['auto', 'Natural'], ['rain', 'Rain'], ['snow', 'Snow']]; // plus the mode 'off'
const PX = 3;
const BEHIND = 0.99999, FRONT = -0.99999; // clip-space depth: behind the grass and icons, or in front of them

const colour = (hex) => { const c = preTone(hex); return `vec3(${[c.r, c.g, c.b].map((v) => v.toFixed(4)).join(',')})`; };

// `move` sets p (top-left based position), size, a (alpha) and col from the instance's random numbers s.xyzw.
// `shape` may change alpha per cell of the quad (cell = 0..n-1 in both directions).
const KINDS = {
  moon: {
    count: 1, depth: BEHIND, order: -8, cells: 18,
    move: `p = uRes * uMoon; size = vec2(18.0 * uPx * uMoonCell); a = 1.0; col = ${colour('#f3f0dc')};`,
    shape: `float d = length(cell - 8.5); if (d > 8.9) discard;
      if (d > 7.1) a *= 0.10; else {
        float dark = step(length(cell - vec2(6.0, 11.0)), 1.6) + step(length(cell - vec2(11.0, 6.5)), 1.3) + step(length(cell - vec2(11.5, 12.0)), 0.8) + step(length(cell - vec2(5.0, 6.0)), 0.6);
        c *= 1.0 - 0.28 * min(dark, 1.0); }`,
  },
  petals: {
    count: 38, depth: FRONT, order: 5,
    move: `float t = floor(uTime * 15.0) / 15.0; float fall = fract(s.y + t * (0.025 + 0.025 * s.w));
      p = vec2(fract(s.x + t * (0.012 + 0.014 * s.z) + fall * 0.18) * (uRes.x + 60.0) - 30.0 + sin(t * 1.3 + s.z * 30.0) * 16.0, fall * (uRes.y + 40.0) - 20.0);
      float turn = fract(t * (0.35 + s.z * 0.4) + s.w); size = uPx * (turn < 0.33 ? vec2(3.0, 2.0) : turn < 0.66 ? vec2(2.0) : vec2(2.0, 3.0));
      a = 0.92; col = s.w > 0.66 ? ${colour('#ffe3ea')} : s.w > 0.33 ? ${colour('#ffb3c8')} : ${colour('#f286a5')};`,
  },
  rain: {
    count: 240, depth: FRONT, order: 6,
    move: `float fall = fract(s.y + uTime * (1.0 + 0.55 * s.z));
      p = vec2(fract(s.x - fall * 0.10) * (uRes.x + 40.0) - 20.0, fall * (uRes.y + 60.0) - 30.0);
      size = uPx * vec2(1.0, 4.0 + floor(s.z * 4.0)) * vec2(0.67, 1.0); a = 0.22 + 0.30 * s.z; col = ${colour('#b9d6ff')};`,
  },
  snow: {
    count: 170, depth: FRONT, order: 6,
    move: `float t = floor(uTime * 20.0) / 20.0; float fall = fract(s.y + t * (0.05 + 0.06 * s.z));
      p = vec2(fract(s.x + sin(t * 0.25) * 0.02) * (uRes.x + 40.0) - 20.0 + sin(t * (0.6 + s.w) + s.x * 50.0) * 14.0, fall * (uRes.y + 30.0) - 15.0);
      size = vec2(uPx) * (s.z > 0.7 ? 2.0 : 1.0); a = 0.75 + 0.25 * s.z; col = ${colour('#dfe8f5')};`,
  },
};

function makeLayer(name, { count, depth, order, move, shape = '', cells = 1 }, shared) {
  const rng = mulberry32([...name].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) >>> 0);
  const quad = new THREE.PlaneGeometry(1, 1);
  const g = new THREE.InstancedBufferGeometry();
  g.index = quad.index; g.attributes.position = quad.attributes.position; g.attributes.uv = quad.attributes.uv;
  g.setAttribute('s', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, rng), 4));
  g.instanceCount = count;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { ...shared, uOpacity: { value: 0 } },
    vertexShader: `attribute vec4 s; uniform float uTime, uPx, uMoonCell; uniform vec2 uRes, uMoon; varying vec3 vCol; varying float vA; varying vec2 vUv;
      void main(){ vec2 p, size; float a; vec3 col; ${move}
        p = floor(p / uPx) * uPx + position.xy * size; vCol = col; vA = a; vUv = uv;
        gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, ${depth}, 1.0); }`,
    fragmentShader: `uniform float uOpacity; varying vec3 vCol; varying float vA; varying vec2 vUv;
      void main(){ vec3 c = vCol; float a = vA * uOpacity; vec2 cell = floor(vUv * ${cells.toFixed(1)}); ${shape} if (a < 0.01) discard; gl_FragColor = vec4(c, a); }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.name = `weather ${name}`; mesh.frustumCulled = false; mesh.renderOrder = order; mesh.visible = false;
  return mesh;
}

export function createWeather({ scene, view, mobile, still }) {
  const shared = { uTime: { value: 0 }, uPx: { value: PX }, uRes: { value: new THREE.Vector2(view.w, view.h) }, uMoon: { value: new THREE.Vector2(...(mobile ? [0.50, 0.075] : [0.50, 0.13])) }, uMoonCell: { value: mobile ? 1 : 1.67 } };
  const layers = {};
  for (const [name, kind] of Object.entries(KINDS)) {
    layers[name] = makeLayer(name, mobile && kind.count > 1 ? { ...kind, count: Math.ceil(kind.count * 0.5) } : kind, shared);
    scene.add(layers[name]);
  }
  let mode = 'auto', time = 'day', onHill = true, last = 0;
  const wanted = (name) => {
    if (name === 'rain' || name === 'snow') return mode === name && !still;
    if (mode !== 'auto') return false;
    if (name === 'petals') return time === 'sunset' && !still;
    return time === 'night' && onHill; // the moon belongs to the hill's own sky
  };
  return {
    setMode(m) { mode = m; },
    setTime(t) { time = t; },
    setHill(on) { onHill = on; },
    update(t) {
      const step = Math.min(0.1, Math.max(0, t - last)) / 1.2; last = t; // fades take 1.2 s
      shared.uTime.value = still ? 0 : t;
      shared.uRes.value.set(view.w, view.h);
      for (const [name, mesh] of Object.entries(layers)) {
        const o = mesh.material.uniforms.uOpacity;
        o.value = Math.min(1, Math.max(0, o.value + (wanted(name) ? step || 1 : -step || -1)));
        mesh.visible = o.value > 0;
      }
    },
  };
}
