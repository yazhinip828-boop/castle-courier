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
    activeTargetIndex: 0,
    royalMessage: null,
    courier: createCourier(),
    keys: new Set(),
  };
}

export function startShift(state) {
  state.mode = GAME_STATES.PLAYING;
  state.level = 1;
  state.timeRemaining = SHIFT_DURATION_SECONDS;
  state.score = 0;
  state.deliveriesCompleted = 0;
  state.tutorialStep = 1;
  state.royalMessage = createRoyalMessage(CASTLE_ZONES);
  state.activeTargetIndex = state.royalMessage.targetIndex;
  state.courier = createCourier();
}

export function startNextLevel(state) {
  state.mode = GAME_STATES.PLAYING;
  state.level += 1;
  state.timeRemaining = SHIFT_DURATION_SECONDS;
  state.deliveriesCompleted = 0;
  state.tutorialStep = 0;
  state.royalMessage = createRoyalMessage(CASTLE_ZONES);
  state.activeTargetIndex = state.royalMessage.targetIndex;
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

  updateCourier(state.courier, state.keys, dt);

  if (checkMessageDelivery(state.courier, state.royalMessage, CASTLE_ZONES)) {
    state.score += state.royalMessage.points;
    state.deliveriesCompleted += 1;
    if (state.tutorialStep === 1) {
      state.tutorialStep = 2;
    } else if (state.tutorialStep === 2) {
      state.tutorialStep = 0;
    }
    state.royalMessage = createRoyalMessage(CASTLE_ZONES, state.activeTargetIndex);
    state.activeTargetIndex = state.royalMessage.targetIndex;
  }
}
