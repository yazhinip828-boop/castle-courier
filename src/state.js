import { CASTLE_ZONES, GAME_STATES, SHIFT_DURATION_SECONDS } from "./config.js";
import { createCourier, updateCourier } from "./courier.js";
import { checkMessageDelivery, createRoyalMessage } from "./message.js";

export function createInitialState() {
  return {
    mode: GAME_STATES.TITLE,
    level: 1,
    timeRemaining: SHIFT_DURATION_SECONDS,
    elapsedTime: 0,
    score: 0,
    deliveriesCompleted: 0,
    tutorialStep: 1,
    activeTargets: [0],
    royalMessage: null,
    courier: createCourier(),
    keys: new Set(),
  };
}

function pickDistinctTarget(excludeIndices) {
  const available = CASTLE_ZONES.map((_, i) => i).filter((i) => !excludeIndices.includes(i));
  return available[Math.floor(Math.random() * available.length)];
}

export function startShift(state) {
  state.mode = GAME_STATES.PLAYING;
  state.level = 1;
  state.timeRemaining = SHIFT_DURATION_SECONDS;
  state.score = 0;
  state.deliveriesCompleted = 0;
  state.tutorialStep = 1;
  state.royalMessage = createRoyalMessage(CASTLE_ZONES);
  state.activeTargets = [state.royalMessage.targetIndex];
  state.courier = createCourier();
}

export function startNextLevel(state) {
  state.mode = GAME_STATES.PLAYING;
  state.level += 1;
  state.timeRemaining = SHIFT_DURATION_SECONDS;
  state.deliveriesCompleted = 0;
  state.tutorialStep = 0;
  state.royalMessage = createRoyalMessage(CASTLE_ZONES);
  const first = state.royalMessage.targetIndex;
  const second = pickDistinctTarget([first]);
  state.activeTargets = [first, second];
  state.courier = createCourier();
}

export function togglePause(state) {
  if (state.mode === GAME_STATES.PLAYING) {
    state.mode = GAME_STATES.PAUSED;
  } else if (state.mode === GAME_STATES.PAUSED) {
    state.mode = GAME_STATES.PLAYING;
  }
}

export function updateGameState(state, dt) {
  state.elapsedTime += dt;

  if (state.mode !== GAME_STATES.PLAYING) {
    return;
  }

  state.timeRemaining = Math.max(0, state.timeRemaining - dt);
  if (state.timeRemaining <= 0) {
    state.mode = GAME_STATES.SHIFT_COMPLETE;
    return;
  }

  updateCourier(state.courier, state.keys, dt, state.level);

  for (let i = 0; i < state.activeTargets.length; i++) {
    state.royalMessage.targetIndex = state.activeTargets[i];
    state.royalMessage.delivered = false;
    if (checkMessageDelivery(state.courier, state.royalMessage, CASTLE_ZONES)) {
      state.score += state.royalMessage.points;
      state.deliveriesCompleted += 1;
      if (state.tutorialStep === 1) {
        state.tutorialStep = 2;
      } else if (state.tutorialStep === 2) {
        state.tutorialStep = 0;
      }
      const nextTarget = pickDistinctTarget(state.activeTargets);
      state.activeTargets[i] = nextTarget;
      state.royalMessage = createRoyalMessage(CASTLE_ZONES);
      state.royalMessage.targetIndex = state.activeTargets[0];
      break;
    }
  }
}
