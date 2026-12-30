// Flags on the hill: one voxel flag for each guestbook entry the owner picked in the admin panel.
// All flags together are a single instanced mesh in a matte version of the desktop icons' material, so the
// sun, sunset and moonlight shade them the same way. The cloth ripples in steps, six times a second.
import * as THREE from 'three';
import { GLYPH, HEART } from './glyphs.js';

const POLE = 15, CLOTH_W = 9, CLOTH_H = 7;
const PER_FLAG = POLE + CLOTH_W * CLOTH_H;
const CLOTHS = [['#d8402d', '#f0e2c4'], ['#3f86e6', '#e4ecf7'], ['#f0c030', '#5a3a12'], ['#8a5bd6', '#f0dc9c'], ['#ebe3cf', '#c8452f'], ['#ee7d34', '#3a1f10'], ['#17a398', '#f0e2c4']];
const hash = (s) => [...s].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const emblem = (name) => GLYPH[(name.normalize('NFKD').match(/[a-z]/i)?.[0] || '').toUpperCase()] || HEART;

/** spots: [{ pos, size }] world position of the pole's foot and the size of one voxel, nearest first */
export function createFlags({ scene, spots, boxGeo, material, shadowTwin, proxyMat, pickLayer, still }) {
  const mesh = new THREE.InstancedMesh(boxGeo, material, spots.length * PER_FLAG);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false; mesh.count = 0; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const shadow = shadowTwin(mesh);
  scene.add(mesh, shadow);
  const hits = spots.map(({ pos, size }) => {
    const box = new THREE.Mesh(boxGeo, proxyMat);
    box.scale.set((CLOTH_W + 3) * size, (POLE + 2) * size, 3 * size);
    box.position.set(pos.x + (CLOTH_W / 2) * size, pos.y + (POLE / 2) * size, pos.z);
    box.layers.set(pickLayer); box.updateMatrixWorld();
    return box;
  });
  let entries = [], visible = true, lastStep = -1;
  const m = new THREE.Matrix4();

  function pose(step) {
    let i = 0;
    entries.forEach((e, f) => {
      const { pos, size } = spots[f];
      const put = (x, y, z) => { m.makeScale(size, size, size * 0.8); m.setPosition(pos.x + x * size, pos.y + y * size, pos.z + z * size); mesh.setMatrixAt(i++, m); };
      for (let y = 0; y < POLE; y++) put(0, y, 0);
      for (let x = 0; x < CLOTH_W; x++) {
        const wave = still ? 0 : Math.round(Math.sin(step * 0.9 - x * 0.75 + f) * 2) / 2 * (x / CLOTH_W);
        for (let y = 0; y < CLOTH_H; y++) put(x + 1, POLE - 1 - y + wave, wave);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  function paint() {
    let i = 0;
    for (const e of entries) {
      const [cloth, ink] = CLOTHS[hash(e.id) % CLOTHS.length].map((c) => new THREE.Color(c));
      const pole = new THREE.Color('#c9b48a'), top = new THREE.Color('#ffd23a'), art = emblem(e.name);
      const left = Math.floor((CLOTH_W - art[0].length) / 2);
      for (let y = 0; y < POLE; y++) mesh.setColorAt(i++, y === POLE - 1 ? top : pole);
      for (let x = 0; x < CLOTH_W; x++) for (let y = 0; y < CLOTH_H; y++) {
        const on = art[y - 1]?.[x - left] === '#';
        mesh.setColorAt(i++, on ? ink : (x + y) % 2 ? cloth : cloth.clone().multiplyScalar(0.92));
      }
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return {
    set(list) {
      entries = list.slice(0, spots.length);
      mesh.count = shadow.count = entries.length * PER_FLAG;
      if (entries.length) { paint(); pose(0); }
    },
    setVisible(on) { visible = on; mesh.visible = shadow.visible = on; },
    update(t) {
      const step = Math.floor(t * 6);
      if (!visible || !entries.length || still || step === lastStep) return;
      lastStep = step; pose(step);
    },
    /** The entry whose flag the ray hits, or null */
    pick(raycaster) {
      if (!visible || !entries.length) return null;
      const hit = raycaster.intersectObjects(hits.slice(0, entries.length), false)[0];
      return hit ? entries[hits.indexOf(hit.object)] : null;
    },
  };
}
