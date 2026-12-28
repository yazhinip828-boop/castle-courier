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

export function resolveObstacleCollisions(courier, prevX, prevY) {
  const halfW = courier.width / 2;
  const height = courier.height;

  for (const obs of CASTLE_OBSTACLES) {
    const left = courier.x - halfW;
    const right = courier.x + halfW;
    const top = courier.y - height;
    const bottom = courier.y;

    const obsRight = obs.x + obs.width;
    const obsBottom = obs.y + obs.height;

    const overlapsX = right > obs.x && left < obsRight;
    const overlapsY = bottom > obs.y && top < obsBottom;

    if (!overlapsX || !overlapsY) {
      continue;
    }

    // Landing on top of obstacle
    if (prevY <= obs.y && courier.vy >= 0) {
      courier.y = obs.y;
      courier.vy = 0;
      courier.onGround = true;
      continue;
    }

    // Hitting underside of obstacle
    if (prevY - height >= obsBottom && courier.vy < 0) {
      courier.y = obsBottom + height;
      courier.vy = 0;
      continue;
    }

    // Horizontal side collision
    if (prevX + halfW <= obs.x) {
      courier.x = obs.x - halfW;
      courier.vx = 0;
    } else if (prevX - halfW >= obsRight) {
      courier.x = obsRight + halfW;
      courier.vx = 0;
    }
  }
}

export function renderObstacles(ctx) {
  for (const obs of CASTLE_OBSTACLES) {
    if (obs.type === "pillar") {
      // Stone pillar with capital & base
      ctx.fillStyle = PALETTE.stoneLight;
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.fillStyle = PALETTE.stoneHighlight;
      ctx.fillRect(obs.x - 3, obs.y, obs.width + 6, 8);
      ctx.fillRect(obs.x - 3, obs.y + obs.height - 8, obs.width + 6, 8);
      ctx.strokeStyle = PALETTE.stoneDark;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    } else if (obs.type === "crate") {
      // Wooden supply crate with diagonal brace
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
      // Castle stone/iron barrier on upper gallery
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
