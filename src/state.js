import { CASTLE_ZONES, GAME_STATES, SHIFT_DURATION_SECONDS } from "./config.js";
import { playDeliverySound, playHitSound, startBackgroundMusic } from "./audio.js";
import { createCourier, updateCourier } from "./courier.js";
import { createEffects, spawnDeliveryEffect, spawnHitEffect, updateEffects } from "./effects.js";
import { checkHazardCollision, createHazardsForLevel, updateHazards } from "./hazards.js";
import { checkMessageDelivery, createRoyalMessage } from "./message.js";

export function createInitialState() {
  return {
    mode: GAME_STATES.TITLE,
    level: 1,
    timeRemaining: SHIFT_DURATION_SECONDS,
    elapsedTime: 0,
    score: 0,
    deliveriesCompleted: 0,
    requiredDeliveries: 3,
    streak: 0,
    tutorialStep: 1,
    activeTargets: [0],
    royalMessage: null,
    hazards: [],
    effects: createEffects(),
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
  state.requiredDeliveries = 3;
  state.streak = 0;
  state.tutorialStep = 1;
  state.royalMessage = createRoyalMessage(CASTLE_ZONES);
  state.activeTargets = [state.royalMessage.targetIndex];
  state.hazards = createHazardsForLevel(1);
  state.effects = createEffects();
  state.courier = createCourier();
  startBackgroundMusic();
}

export function startNextLevel(state) {
  state.mode = GAME_STATES.PLAYING;
  state.level += 1;
  state.timeRemaining = SHIFT_DURATION_SECONDS;
  state.deliveriesCompleted = 0;
  state.requiredDeliveries = 3 + (state.level - 1);
  state.streak = 0;
  state.tutorialStep = 0;
  state.royalMessage = createRoyalMessage(CASTLE_ZONES);
  const first = state.royalMessage.targetIndex;
  const second = pickDistinctTarget([first]);
  state.activeTargets = [first, second];
  state.hazards = createHazardsForLevel(state.level);
  state.effects = createEffects();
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
    state.mode =
      state.deliveriesCompleted >= state.requiredDeliveries
        ? GAME_STATES.SHIFT_COMPLETE
        : GAME_STATES.GAME_OVER;
    return;
  }

  updateCourier(state.courier, state.keys, dt, state.level);
  updateHazards(state.hazards, dt);
  updateEffects(state.effects, dt);

  if (state.royalMessage) {
    state.royalMessage.urgencyTimer = Math.max(0, state.royalMessage.urgencyTimer - dt);
  }

  if (state.courier.invulnTimer > 0) {
    state.courier.invulnTimer = Math.max(0, state.courier.invulnTimer - dt);
  } else {
    const hitHazard = checkHazardCollision(state.courier, state.hazards);
    if (hitHazard) {
      state.score = Math.max(0, state.score - 50);
      state.streak = 0;
      state.courier.invulnTimer = 1.2;
      state.courier.vy = -260;
      state.courier.vx = state.courier.x < hitHazard.x ? -220 : 220;
      state.courier.onGround = false;
      playHitSound();
      spawnHitEffect(state.effects, state.courier.x, state.courier.y);
    }
  }

  for (let i = 0; i < state.activeTargets.length; i++) {
    state.royalMessage.targetIndex = state.activeTargets[i];
    state.royalMessage.delivered = false;
    if (checkMessageDelivery(state.courier, state.royalMessage, CASTLE_ZONES)) {
      state.streak += 1;
      const streakBonus = (state.streak - 1) * 25;
      const speedBonus = state.royalMessage.urgencyTimer > 0 ? 50 : 0;
      const gained = state.royalMessage.points + streakBonus + speedBonus;
      state.score += gained;
      state.deliveriesCompleted += 1;
      playDeliverySound();
      const zone = CASTLE_ZONES[state.activeTargets[i]];
      spawnDeliveryEffect(state.effects, zone.x, zone.y, `+${gained}`, zone.color);
      if (state.tutorialStep === 1) {
        state.tutorialStep = 2;
      } else if (state.tutorialStep === 2) {
        state.tutorialStep = 0;
      }
      const nextTarget = pickDistinctTarget(state.activeTargets);
      state.activeTargets[i] = nextTarget;
      state.royalMessage = createRoyalMessage(CASTLE_ZONES);
      state.royalMessage.targetIndex = state.activeTargets[0];
      state.royalMessage.urgencyTimer = Math.max(8, 15 - (state.level - 1) * 2);
      break;
    }
  }
}
