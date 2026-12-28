import { PALETTE } from "./config.js";

export const CASTLE_OBSTACLES = [
  // Ground floor obstacles
  { x: 265, y: 394, width: 32, height: 36, type: "crate" },
  { x: 350, y: 368, width: 26, height: 62, type: "pillar" },
  { x: 585, y: 368, width: 26, height: 62, type: "pillar" },
  { x: 665, y: 396, width: 34, height: 34, type: "crate" },

  // Upper gallery obstacles
  { x: 410, y: 234, width: 28, height: 36, type: "barrier" },
  { x: 530, y: 234, width: 28, height: 36, type: "barrier" },
];

const LEVEL_2_OBSTACLES = [
  // Extra challenging ground & elevated obstacles for Level 2+
  { x: 165, y: 382, width: 28, height: 48, type: "pillar" },
  { x: 465, y: 386, width: 32, height: 44, type: "crate" },
  { x: 755, y: 382, width: 28, height: 48, type: "pillar" },
  { x: 320, y: 234, width: 26, height: 36, type: "barrier" },
  { x: 620, y: 234, width: 26, height: 36, type: "barrier" },
];

export function getObstaclesForLevel(level = 1) {
  return level >= 2 ? [...CASTLE_OBSTACLES, ...LEVEL_2_OBSTACLES] : CASTLE_OBSTACLES;
}

function getCourierBox(courier) {
  const halfW = courier.width / 2;
  return {
    left: courier.x - halfW,
    right: courier.x + halfW,
    top: courier.y - courier.height,
    bottom: courier.y,
    halfW,
  };
}

export function resolveHorizontalCollisions(courier, level = 1) {
  for (const obs of getObstaclesForLevel(level)) {
    const box = getCourierBox(courier);
    const obsRight = obs.x + obs.width;
    const obsBottom = obs.y + obs.height;

    if (box.right > obs.x && box.left < obsRight && box.bottom > obs.y && box.top < obsBottom) {
      if (courier.vx > 0) {
        courier.x = obs.x - box.halfW;
        courier.vx = 0;
      } else if (courier.vx < 0) {
        courier.x = obsRight + box.halfW;
        courier.vx = 0;
      }
    }
  }
}

export function resolveVerticalCollisions(courier, level = 1) {
  for (const obs of getObstaclesForLevel(level)) {
    const box = getCourierBox(courier);
    const obsRight = obs.x + obs.width;
    const obsBottom = obs.y + obs.height;

    if (box.right > obs.x && box.left < obsRight && box.bottom > obs.y && box.top < obsBottom) {
      if (courier.vy >= 0) {
        courier.y = obs.y;
        courier.vy = 0;
        courier.onGround = true;
      } else {
        courier.y = obsBottom + courier.height;
        courier.vy = 0;
      }
    }
  }
}

export function renderObstacles(ctx, level = 1) {
  for (const obs of getObstaclesForLevel(level)) {
    if (obs.type === "pillar") {
      ctx.fillStyle = PALETTE.stoneLight;
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.fillStyle = PALETTE.stoneHighlight;
      ctx.fillRect(obs.x - 3, obs.y, obs.width + 6, 8);
      ctx.fillRect(obs.x - 3, obs.y + obs.height - 8, obs.width + 6, 8);
      ctx.strokeStyle = PALETTE.stoneDark;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    } else if (obs.type === "crate") {
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.strokeStyle = PALETTE.woodLight;
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x + 1, obs.y + 1, obs.width - 2, obs.height - 2);
      ctx.beginPath();
      ctx.moveTo(obs.x + 2, obs.y + 2);
      ctx.lineTo(obs.x + obs.width - 2, obs.y + obs.height - 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = PALETTE.stoneMid;
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.fillStyle = PALETTE.royalGold;
      ctx.fillRect(obs.x, obs.y, obs.width, 5);
      ctx.strokeStyle = PALETTE.stoneHighlight;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    }
  }
}
