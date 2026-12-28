import { PALETTE } from "./config.js";
import { playJumpSound } from "./audio.js";
import { resolveHorizontalCollisions, resolveVerticalCollisions } from "./obstacles.js";

const GRAVITY = 1100;
const MAX_SPEED = 260;
const GROUND_ACCEL = 2200;
const GROUND_DECEL = 2600;
const AIR_ACCEL = 1500;
const AIR_DECEL = 900;
const JUMP_VELOCITY = -490;
const COYOTE_TIME = 0.1;
const JUMP_BUFFER_TIME = 0.12;

const GROUND_Y = 430;
const GALLERY_Y = 270;
const GALLERY_MIN_X = 150;
const GALLERY_MAX_X = 810;

export function createCourier() {
  return {
    x: 200,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    width: 24,
    height: 36,
    facing: 1,
    onGround: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    jumpHeldLastFrame: false,
    animState: "idle",
    animTime: 0,
  };
}

function approach(current, target, maxDelta) {
  if (current < target) return Math.min(current + maxDelta, target);
  if (current > target) return Math.max(current - maxDelta, target);
  return target;
}

export function updateCourier(courier, keys, dt, level = 1) {
  let moveDir = 0;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) moveDir -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) moveDir += 1;

  if (moveDir !== 0) {
    courier.facing = moveDir;
  }

  // Smooth horizontal acceleration & deceleration
  const targetVx = moveDir * MAX_SPEED;
  const accel = courier.onGround
    ? moveDir !== 0
      ? GROUND_ACCEL
      : GROUND_DECEL
    : moveDir !== 0
      ? AIR_ACCEL
      : AIR_DECEL;
  courier.vx = approach(courier.vx, targetVx, accel * dt);

  // Coyote time & jump buffering
  if (courier.onGround) {
    courier.coyoteTimer = COYOTE_TIME;
  } else {
    courier.coyoteTimer = Math.max(0, courier.coyoteTimer - dt);
  }

  const jumpHeld = keys.has("KeyW") || keys.has("ArrowUp") || keys.has("Space");
  const jumpJustPressed = jumpHeld && !courier.jumpHeldLastFrame;
  courier.jumpHeldLastFrame = jumpHeld;

  if (jumpJustPressed) {
    courier.jumpBufferTimer = JUMP_BUFFER_TIME;
  } else {
    courier.jumpBufferTimer = Math.max(0, courier.jumpBufferTimer - dt);
  }

  if (courier.jumpBufferTimer > 0 && courier.coyoteTimer > 0) {
    courier.vy = JUMP_VELOCITY;
    courier.onGround = false;
    courier.coyoteTimer = 0;
    courier.jumpBufferTimer = 0;
    playJumpSound();
  }

  // Variable jump height when releasing jump early
  if (!jumpHeld && courier.vy < -160) {
    courier.vy *= 0.55;
  }

  // Horizontal movement & collision
  courier.x += courier.vx * dt;
  if (courier.x < 58) {
    courier.x = 58;
    courier.vx = 0;
  } else if (courier.x > 902) {
    courier.x = 902;
    courier.vx = 0;
  }
  resolveHorizontalCollisions(courier, level);

  // Vertical movement & platform/obstacle collision
  const prevY = courier.y;
  courier.vy += GRAVITY * dt;
  courier.y += courier.vy * dt;
  courier.onGround = false;

  const onGalleryX = courier.x >= GALLERY_MIN_X && courier.x <= GALLERY_MAX_X;
  if (onGalleryX && courier.vy >= 0 && prevY <= GALLERY_Y && courier.y >= GALLERY_Y) {
    courier.y = GALLERY_Y;
    courier.vy = 0;
    courier.onGround = true;
  } else if (courier.y >= GROUND_Y) {
    courier.y = GROUND_Y;
    courier.vy = 0;
    courier.onGround = true;
  }

  resolveVerticalCollisions(courier, level);

  // Animation state
  if (!courier.onGround) {
    courier.animState = "jump";
  } else if (Math.abs(courier.vx) > 15) {
    courier.animState = "run";
  } else {
    courier.animState = "idle";
  }
  courier.animTime += dt;
}

export function renderCourier(ctx, courier) {
  ctx.save();
  ctx.translate(Math.round(courier.x), Math.round(courier.y));
  ctx.scale(courier.facing, 1);

  const isRunning = courier.animState === "run";
  const isJumping = courier.animState === "jump";
  const bob = isRunning
    ? Math.abs(Math.sin(courier.animTime * 14)) * -3
    : isJumping
      ? -2
      : Math.sin(courier.animTime * 3) * 1;

  // Ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  const legSwing = isRunning ? Math.sin(courier.animTime * 14) * 6 : isJumping ? 4 : 0;
  ctx.fillStyle = "#2b2d42";
  ctx.fillRect(-6 + legSwing * 0.5, -12, 5, 12);
  ctx.fillRect(1 - legSwing * 0.5, -12, 5, 12);

  // Boots
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(-7 + legSwing * 0.5, -4, 6, 4);
  ctx.fillRect(1 - legSwing * 0.5, -4, 6, 4);

  // Trailing royal cape
  const capeWave = isRunning ? Math.sin(courier.animTime * 16) * 3 : 0;
  ctx.fillStyle = PALETTE.royalCrimson;
  ctx.beginPath();
  ctx.moveTo(-4, -26 + bob);
  ctx.lineTo(-14 - (isRunning ? 4 : 0), -10 + bob + capeWave);
  ctx.lineTo(-6, -10 + bob);
  ctx.closePath();
  ctx.fill();

  // Tunic body
  ctx.fillStyle = PALETTE.royalCrimson;
  ctx.fillRect(-7, -26 + bob, 14, 15);

  // Gold belt
  ctx.fillStyle = PALETTE.royalGold;
  ctx.fillRect(-7, -15 + bob, 14, 3);

  // Parcel satchel
  ctx.fillStyle = "#8d5b4c";
  ctx.fillRect(-10, -21 + bob, 7, 9);
  ctx.fillStyle = PALETTE.royalGold;
  ctx.fillRect(-8, -18 + bob, 3, 3);

  // Head
  ctx.fillStyle = "#f1c27d";
  ctx.fillRect(-5, -35 + bob, 10, 9);

  // Eye
  ctx.fillStyle = "#14161f";
  ctx.fillRect(2, -32 + bob, 2, 2);

  // Courier cap & feather
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(-6, -38 + bob, 12, 4);
  ctx.fillStyle = PALETTE.royalGold;
  ctx.fillRect(-5, -42 + bob, 3, 5);

  ctx.restore();
}
