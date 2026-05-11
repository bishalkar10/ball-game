import * as THREE from "three";
import { state, constants } from "../core/state.js";
import { scene } from "../core/engine.js";

export class Road {
  constructor() {
    this.group = new THREE.Group();
    this.segments = [];
    scene.add(this.group);
    this.init();
  }

  init() {
    for (let i = 0; i < 5; i++) {
      const segment = new THREE.Mesh(
        new THREE.PlaneGeometry(4, constants.segmentLength),
        new THREE.MeshBasicMaterial({ color: 0x228b22, side: THREE.DoubleSide })
      );
      segment.rotation.x = -Math.PI / 2;
      segment.position.y = -0.3;
      segment.position.z = 20 - i * constants.segmentLength;
      this.segments.push(segment);
      this.group.add(segment);
    }
  }

  update() {
    this.group.position.z += state.moveSpeed;

    // Recycle segments
    this.segments.forEach((segment) => {
      // World position check
      if (this.group.position.z + segment.position.z > 25) {
        let minZ = 0;
        this.segments.forEach((s) => {
          if (s.position.z < minZ) minZ = s.position.z;
        });
        segment.position.z = minZ - constants.segmentLength;
      }
    });
  }

  reset() {
    this.group.position.z = 0;
    this.segments.forEach((segment, i) => {
      segment.position.z = 20 - i * constants.segmentLength;
    });
  }
}
