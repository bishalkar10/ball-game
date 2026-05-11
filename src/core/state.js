import { observable } from "./reactivity.js";

export const state = observable({
  status: "start", // "start", "running", "paused", "gameOver"
  score: 0,
  moveSpeed: 0.09,
  targetX: 0,
  isJumping: false,
  velocityY: 0,
  gameOver: false,
});

export const constants = {
  maxSidePosition: 1,
  sideWaysMoveSpeed: 0.05,
  gravity: -0.004,
  jumpStrength: 0.1,
  groundY: 0,
  segmentLength: 40,
  lanePositions: [-1, 0, 1],
};
