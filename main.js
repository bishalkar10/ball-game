import * as THREE from "three";
import { state, constants } from "./src/core/state.js";
import { react } from "./src/core/reactivity.js";
import { scene, camera, renderer, controls } from "./src/core/engine.js";
import { Ball } from "./src/entities/Ball.js";
import { Road } from "./src/entities/Road.js";
import { ObstacleManager } from "./src/entities/Obstacles.js";

/** -----------------------------
 *  INITIALIZATION
 * ----------------------------- */
document.getElementById("gameCanvas").appendChild(renderer.domElement);

const ball = new Ball();
const road = new Road();
const obstacleManager = new ObstacleManager(road.group);

/** -----------------------------
 *  REACTIVE UI
 * ----------------------------- */
const screens = {
  start: document.getElementById("startScreen"),
  running: null, // No overlay during play
  paused: document.getElementById("pauseScreen"),
  gameOver: document.getElementById("gameOverScreen"),
};

react(state.$status, () => {
  // Hide all screens
  Object.values(screens).forEach((screen) => screen?.classList.add("hidden"));
  
  // Show active screen
  const activeScreen = screens[state.status];
  if (activeScreen) activeScreen.classList.remove("hidden");

  // Handle Logic transitions
  if (state.status === "running") {
     if (state.gameOver) resetGame();
  }
});

/** -----------------------------
 *  GAME LOGIC
 * ----------------------------- */
function resetGame() {
  state.score = 0;
  state.gameOver = false;
  state.targetX = 0;
  
  ball.reset();
  road.reset();
  obstacleManager.reset();
}

function checkCollisions() {
  const ballBB = ball.BoundingBox;

  for (const obstacle of obstacleManager.obstacles) {
    const obstacleBB = new THREE.Box3().setFromObject(obstacle);
    if (ballBB.intersectsBox(obstacleBB)) {
      state.status = "gameOver";
      state.gameOver = true;
      break;
    }
  }
}

/** -----------------------------
 *  INPUT HANDLING
 * ----------------------------- */
document.addEventListener("keydown", ({ key }) => {
  if (key === " ") {
    if (state.status === "start") {
      state.status = "running";
      resetGame();
    } else if (state.status === "running") {
      state.status = "paused";
    } else if (state.status === "paused") {
      state.status = "running";
    } else if (state.status === "gameOver") {
      state.status = "running";
      resetGame();
    }
    return;
  }

  if (state.status !== "running") return;

  if (key === "ArrowLeft" || key === "a" || key === "A") {
    state.targetX = Math.max(-constants.maxSidePosition, state.targetX - 0.5);
  } else if (key === "ArrowRight" || key === "d" || key === "D") {
    state.targetX = Math.min(constants.maxSidePosition, state.targetX + 0.5);
  } else if (key === "ArrowUp" || key === "w" || key === "W") {
    ball.jump();
  }
});

/** -----------------------------
 *  ANIMATION LOOP
 * ----------------------------- */
function animate() {
  requestAnimationFrame(animate);

  if (state.status === "running" && !state.gameOver) {
    ball.update();
    road.update();
    obstacleManager.update();
    checkCollisions();
  }

  controls.update();
  renderer.render(scene, camera);
}

/** -----------------------------
 *  UI BUTTONS
 * ----------------------------- */
document.getElementById("startButton").addEventListener("click", () => {
  state.status = "running";
  resetGame();
});

document.getElementById("restartButton").addEventListener("click", () => {
  state.status = "running";
  resetGame();
});

/** -----------------------------
 *  SPAWN LOOP
 * ----------------------------- */
setInterval(() => {
  if (state.status === "running" && !state.gameOver) {
    obstacleManager.generate();
  }
}, 1000);

animate();
