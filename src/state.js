import { CASTLE_ZONES, GAME_STATES, SHIFT_DURATION_SECONDS } from "./config.js";
import { createCourier, updateCourier } from "./courier.js";

export function createInitialState() {
  return {
    mode: GAME_STATES.TITLE,
    timeRemaining: SHIFT_DURATION_SECONDS,
    elapsedTime: 0,
    score: 0,
    deliveriesCompleted: 0,
    activeTargetIndex: 0,
    courier: createCourier(),
    keys: new Set(),
  };
}

export function startShift(state) {
  state.mode = GAME_STATES.PLAYING;
  state.timeRemaining = SHIFT_DURATION_SECONDS;
  state.score = 0;
  state.deliveriesCompleted = 0;
  state.activeTargetIndex = Math.floor(Math.random() * CASTLE_ZONES.length);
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
}
