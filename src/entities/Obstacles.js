import * as THREE from "three";
import { state, constants } from "../core/state.js";

export class ObstacleManager {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;
    this.obstacles = [];
    this.lastObstacleZ = -20;
    
    this.laneNeglect = [0, 0, 0];
    this.recentPatterns = new Array(10).fill(null);
    this.recentIndex = 0;
    this.recentCount = 0;
  }

  generate() {
    let pattern;
    let lanesToFill = [];
    let tries = 0;
    const MAX_TRIES = 15;

    const shouldForceNeglect = Math.random() < 0.2;
    const maxNeglect = Math.max(...this.laneNeglect);
    const laneToBlock = this.laneNeglect.indexOf(maxNeglect);

    do {
      pattern = Math.floor(Math.random() * 6);
      lanesToFill = this.getLanesFromPattern(pattern);

      const last3 = this.getLastNPatterns(3);
      if (last3.length === 3 && last3.every((p) => p === pattern)) {
        tries++;
        continue;
      }

      if (this.recentCount > 0) {
        const prevFreeLanes = this.getFreeLanesFromPattern(
          this.recentPatterns[(this.recentIndex - 1 + this.recentPatterns.length) % this.recentPatterns.length]
        );
        const currentFreeLanes = [0, 1, 2].filter((l) => !lanesToFill.includes(l));
        if (prevFreeLanes.some((l) => currentFreeLanes.includes(l))) {
          tries++;
          continue;
        }
      }

      if (shouldForceNeglect && !lanesToFill.includes(laneToBlock)) {
        tries++;
        continue;
      }
      break;
    } while (tries < MAX_TRIES);

    lanesToFill.forEach((laneIndex) => {
      const side = 1;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry((side * 70) / 100, side / 2, (side * 70) / 100),
        new THREE.MeshBasicMaterial({ color: 0xe5e5e5 })
      );
      box.position.x = constants.lanePositions[laneIndex];
      box.position.y = 0;
      box.position.z = this.lastObstacleZ - (4 + Math.random() * 5);
      this.parentGroup.add(box);
      this.obstacles.push(box);
    });

    this.lastObstacleZ -= 5;
    this.addPattern(pattern);
    for (let lane = 0; lane < 3; lane++) {
      if (lanesToFill.includes(lane)) this.laneNeglect[lane] = 0;
      else this.laneNeglect[lane]++;
    }
  }

  update() {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      if (this.parentGroup.position.z + obstacle.position.z > 10) {
        this.parentGroup.remove(obstacle);
        this.obstacles.splice(i, 1);
        if (obstacle.geometry) obstacle.geometry.dispose();
        if (obstacle.material) obstacle.material.dispose();
      }
    }
  }

  reset() {
    this.obstacles.forEach((o) => {
      this.parentGroup.remove(o);
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    this.obstacles = [];
    this.lastObstacleZ = -10;
    this.laneNeglect.fill(0);
    this.recentPatterns.fill(null);
    this.recentIndex = 0;
    this.recentCount = 0;

    for (let i = 0; i < 10; i++) this.generate();
  }

  addPattern(pattern) {
    this.recentPatterns[this.recentIndex] = pattern;
    this.recentIndex = (this.recentIndex + 1) % this.recentPatterns.length;
    if (this.recentCount < this.recentPatterns.length) this.recentCount++;
  }

  getLastNPatterns(n) {
    const result = [];
    for (let i = 0; i < Math.min(n, this.recentCount); i++) {
      const idx = (this.recentIndex - 1 - i + this.recentPatterns.length) % this.recentPatterns.length;
      result.push(this.recentPatterns[idx]);
    }
    return result.reverse();
  }

  getLanesFromPattern(pattern) {
    return [[0], [1], [2], [0, 2], [0, 1], [1, 2]][pattern] || [];
  }

  getFreeLanesFromPattern(pattern) {
    const filled = this.getLanesFromPattern(pattern);
    return [0, 1, 2].filter((l) => !filled.includes(l));
  }
}
