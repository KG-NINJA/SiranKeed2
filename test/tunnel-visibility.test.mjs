import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('    function buildBaseTunnel(');
const end = html.indexOf('\n    function ', start + 1);
const scene = new THREE.Scene();
const stageProps = [];
new Function('THREE', 'scene', 'stageProps',
  html.slice(start, end) + '\nbuildBaseTunnel();')(THREE, scene, stageProps);
scene.updateMatrixWorld(true);

function assertVisible(camera, target) {
  const direction = target.clone().sub(camera);
  const ray = new THREE.Raycaster(camera, direction.clone().normalize(), 0, direction.length());
  assert.equal(ray.intersectObjects(stageProps, true).length, 0,
    `Tunnel blocks line of sight to ${target.toArray()}`);
}

test('opaque tunnel leaves the full player envelope visible at all movement corners', () => {
  for (const x of [-5.8, 5.8]) for (const y of [-3.75, 3.55]) {
    const camera = new THREE.Vector3(x * 0.08, 3.0 + y * 0.08, 15);
    // Include the wings and tail, not just the player's center point.
    for (const dx of [-1.1, 0, 1.1]) for (const dy of [-0.55, 0, 0.55]) {
      assertVisible(camera, new THREE.Vector3(x + dx, y + dy, 4.2));
    }
  }
});

test('turrets and their straight projectiles stay visible along both side lanes', () => {
  for (const side of [-1, 1]) for (const y of [-2.7, 0, 2.7]) {
    for (const z of [-70, -35, 0, 8]) {
      assertVisible(new THREE.Vector3(0, 3, 15), new THREE.Vector3(side * 6.05, y, z));
    }
  }
});
