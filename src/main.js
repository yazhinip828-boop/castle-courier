import {
  CASTLE_ZONES,
  GAME_STATES,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  PALETTE,
} from "./config.js";
import { renderCastleEnvironment } from "./environment.js";
import { renderCourier } from "./courier.js";
import { renderEffects } from "./effects.js";
import { renderHazards } from "./hazards.js";
import { renderRoyalMessage } from "./message.js";
import { renderObstacles } from "./obstacles.js";
import { createInitialState, startNextLevel, startShift, togglePause, updateGameState } from "./state.js";
import { isPointInPlayButton, renderTitleScreen } from "./titleScreen.js";
import { isPointInNextLevelButton, renderCompletionScreen } from "./completionScreen.js";
import { isPointInRetryButton, renderGameOverScreen } from "./gameOverScreen.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

if (!ctx) {
  throw new Error("Failed to initialize 2D rendering context.");
}

const state = createInitialState();
let lastTime = 0;
let isHoveringPlay = false;
let isHoveringNext = false;
let isHoveringRetry = false;

function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = LOGICAL_WIDTH / rect.width;
  const scaleY = LOGICAL_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const { x, y } = getCanvasCoords(event);
  if (state.mode === GAME_STATES.TITLE) {
    isHoveringPlay = isPointInPlayButton(x, y);
    isHoveringNext = false;
    canvas.style.cursor = isHoveringPlay ? "pointer" : "default";
    return;
  }
  if (state.mode === GAME_STATES.SHIFT_COMPLETE) {
    isHoveringNext = isPointInNextLevelButton(x, y);
    isHoveringPlay = false;
    isHoveringRetry = false;
    canvas.style.cursor = isHoveringNext ? "pointer" : "default";
    return;
  }
  if (state.mode === GAME_STATES.GAME_OVER) {
    isHoveringRetry = isPointInRetryButton(x, y);
    isHoveringPlay = false;
    isHoveringNext = false;
    canvas.style.cursor = isHoveringRetry ? "pointer" : "default";
    return;
  }
  isHoveringPlay = false;
  isHoveringNext = false;
  isHoveringRetry = false;
  canvas.style.cursor = "default";
});

canvas.addEventListener("click", (event) => {
  const { x, y } = getCanvasCoords(event);
  if (state.mode === GAME_STATES.TITLE && isPointInPlayButton(x, y)) {
    canvas.style.cursor = "default";
    startShift(state);
  } else if (state.mode === GAME_STATES.SHIFT_COMPLETE && isPointInNextLevelButton(x, y)) {
    canvas.style.cursor = "default";
    startNextLevel(state);
  } else if (state.mode === GAME_STATES.GAME_OVER && isPointInRetryButton(x, y)) {
    canvas.style.cursor = "default";
    startShift(state);
  }
});

function initCanvas() {
  canvas.width = LOGICAL_WIDTH;
  canvas.height = LOGICAL_HEIGHT;
  ctx.imageSmoothingEnabled = false;
}

window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
    event.preventDefault();
  }
  state.keys.add(event.code);

  if (event.code === "Enter" || event.code === "Space") {
    if (state.mode === GAME_STATES.TITLE || state.mode === GAME_STATES.GAME_OVER) {
      startShift(state);
    } else if (state.mode === GAME_STATES.SHIFT_COMPLETE) {
      startNextLevel(state);
    }
  } else if (event.code === "KeyP" || event.code === "Escape") {
    togglePause(state);
  } else if (
    event.code === "KeyR" &&
    (state.mode === GAME_STATES.PLAYING ||
      state.mode === GAME_STATES.PAUSED ||
      state.mode === GAME_STATES.SHIFT_COMPLETE ||
      state.mode === GAME_STATES.GAME_OVER)
  ) {
    startShift(state);
  }
});

window.addEventListener("keyup", (event) => {
  state.keys.delete(event.code);
});

window.addEventListener("blur", () => {
  state.keys.clear();
});

function renderHUD(context) {
  context.fillStyle = PALETTE.hudBg;
  context.fillRect(16, 14, LOGICAL_WIDTH - 32, 42);
  context.strokeStyle = PALETTE.stoneLight;
  context.lineWidth = 1;
  context.strokeRect(16, 14, LOGICAL_WIDTH - 32, 42);

  const targetNames = state.activeTargets.map((idx) => CASTLE_ZONES[idx].name).join(" & ");
  const firstZone = CASTLE_ZONES[state.activeTargets[0]];

  context.fillStyle = PALETTE.textPrimary;
  context.font = "bold 15px system-ui, sans-serif";
  context.textBaseline = "middle";

  context.textAlign = "left";
  const streakText = state.streak > 1 ? `  |  Streak x${state.streak}` : "";
  context.fillText(`Lv ${state.level}  |  Score: ${state.score}  |  Deliveries: ${state.deliveriesCompleted}${streakText}`, 32, 35);

  context.textAlign = "center";
  context.fillStyle = firstZone.color;
  const msgTitle = state.royalMessage ? state.royalMessage.title : "Royal Message";
  context.fillText(`${msgTitle} → ${targetNames}`, LOGICAL_WIDTH / 2, 35);

  context.textAlign = "right";
  const statusLabel = state.mode === GAME_STATES.PAUSED ? "PAUSED" : "ACTIVE";
  context.fillStyle = state.timeRemaining <= 15 ? PALETTE.royalCrimson : PALETTE.royalGold;
  context.fillText(`[${statusLabel}]  Time: ${Math.ceil(state.timeRemaining)}s`, LOGICAL_WIDTH - 32, 35);
}

function renderTutorialBanner(context) {
  if (state.tutorialStep === 0 || state.mode !== GAME_STATES.PLAYING) {
    return;
  }

  const text =
    state.tutorialStep === 1
      ? "Step 1 of 2: Move (A/D or Arrows) & Jump (W/Space) over crates and pillars"
      : "Step 2 of 2: Reach the glowing beacon to deliver the Royal Message!";

  context.fillStyle = "rgba(14, 19, 32, 0.85)";
  context.fillRect(140, 64, LOGICAL_WIDTH - 280, 30);
  context.strokeStyle = PALETTE.royalGold;
  context.lineWidth = 1;
  context.strokeRect(140, 64, LOGICAL_WIDTH - 280, 30);

  context.fillStyle = PALETTE.torchCore;
  context.font = "bold 13px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, LOGICAL_WIDTH / 2, 79);
}

function renderOverlay(context, title, subtitle) {
  context.fillStyle = "rgba(10, 14, 24, 0.72)";
  context.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  context.textAlign = "center";
  context.textBaseline = "middle";

  context.fillStyle = PALETTE.royalGold;
  context.font = "bold 36px system-ui, sans-serif";
  context.fillText(title, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 24);

  context.fillStyle = PALETTE.textPrimary;
  context.font = "18px system-ui, sans-serif";
  context.fillText(subtitle, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 22);
}

function render(context) {
  context.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  renderCastleEnvironment(context, state.elapsedTime, state.activeTargets);
  renderObstacles(context, state.level);

  if (state.mode === GAME_STATES.PLAYING || state.mode === GAME_STATES.PAUSED) {
    renderHazards(context, state.hazards, state.elapsedTime);
    const blinkHide = state.courier.invulnTimer > 0 && Math.floor(state.elapsedTime * 16) % 2 === 0;
    if (!blinkHide) {
      renderCourier(context, state.courier);
    }
    renderRoyalMessage(context, state.courier, state.royalMessage, state.elapsedTime);
    renderEffects(context, state.effects);
    renderHUD(context);
    renderTutorialBanner(context);
  }

  if (state.mode === GAME_STATES.TITLE) {
    renderTitleScreen(context, state.elapsedTime, isHoveringPlay);
  } else if (state.mode === GAME_STATES.PAUSED) {
    renderOverlay(context, "Paused", "Press P or Esc to resume");
  } else if (state.mode === GAME_STATES.SHIFT_COMPLETE) {
    renderCompletionScreen(context, state, isHoveringNext);
  } else if (state.mode === GAME_STATES.GAME_OVER) {
    renderGameOverScreen(context, state, isHoveringRetry);
  }
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  updateGameState(state, dt);
  render(ctx);

  requestAnimationFrame(gameLoop);
}

initCanvas();
requestAnimationFrame(gameLoop);
