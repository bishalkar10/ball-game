import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { state, constants } from "../core/state.js";
import { scene } from "../core/engine.js";

export class Ball {
  constructor() {
    this.mesh = null;
    this.loadModel();
  }

  loadModel() {
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      "ball.gltf",
      (gltf) => {
        this.mesh = gltf.scene;
        const side = 0.008;
        this.mesh.scale.set(side, side, side);
        this.mesh.position.set(0, 0, 1);
        scene.add(this.mesh);
      },
      undefined,
      (error) => console.error("Error loading ball model:", error)
    );
  }

  jump() {
    if (!state.isJumping) {
      state.velocityY = constants.jumpStrength;
      state.isJumping = true;
    }
  }

  update() {
    if (!this.mesh) return;

    // Side movement
    this.mesh.position.x += (state.targetX - this.mesh.position.x) * constants.sideWaysMoveSpeed;
    
    // Rolling animation
    this.mesh.rotation.x -= state.moveSpeed;

    // Jump physics
    if (state.isJumping) {
      this.mesh.position.y += state.velocityY;
      state.velocityY += constants.gravity;

      if (this.mesh.position.y <= constants.groundY) {
        this.mesh.position.y = constants.groundY;
        state.isJumping = false;
        state.velocityY = 0;
      }
    }
  }

  reset() {
    if (this.mesh) {
      this.mesh.position.set(0, constants.groundY, 1);
      this.mesh.rotation.set(0, 0, 0);
    }
  }

  get BoundingBox() {
    if (!this.mesh) return new THREE.Box3();
    return new THREE.Box3().setFromObject(this.mesh);
  }
}
