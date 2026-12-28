import { PALETTE } from "./config.js";

export function createHazardsForLevel(level = 1) {
  const speedScale = 1 + (level - 1) * 0.15;
  const hazards = [
    {
      x: 420,
      y: 430,
      minX: 390,
      maxX: 560,
      speed: 95 * speedScale,
      dir: 1,
      radius: 13,
    },
  ];

  if (level >= 2) {
    hazards.push(
      {
        x: 720,
        y: 430,
        minX: 620,
        maxX: 820,
        speed: 130 * speedScale,
        dir: -1,
        radius: 13,
      },
      {
        x: 480,
        y: 270,
        minX: 360,
        maxX: 600,
        speed: 115 * speedScale,
        dir: 1,
        radius: 12,
      }
    );
  }

  return hazards;
}

export function updateHazards(hazards, dt) {
  for (const h of hazards) {
    h.x += h.speed * h.dir * dt;
    if (h.x >= h.maxX) {
      h.x = h.maxX;
      h.dir = -1;
    } else if (h.x <= h.minX) {
      h.x = h.minX;
      h.dir = 1;
    }
  }
}

export function checkHazardCollision(courier, hazards) {
  const halfW = courier.width / 2 - 2;
  const cLeft = courier.x - halfW;
  const cRight = courier.x + halfW;
  const cTop = courier.y - courier.height + 4;
  const cBottom = courier.y;

  for (const h of hazards) {
    const hCenterY = h.y - h.radius;
    const closestX = Math.max(cLeft, Math.min(h.x, cRight));
    const closestY = Math.max(cTop, Math.min(hCenterY, cBottom));
    const dx = h.x - closestX;
    const dy = hCenterY - closestY;
    if (dx * dx + dy * dy < h.radius * h.radius) {
      return h;
    }
  }
  return null;
}

export function renderHazards(ctx, hazards, elapsedTime) {
  for (const h of hazards) {
    const cy = Math.round(h.y - h.radius);
    const cx = Math.round(h.x);
    const spin = elapsedTime * 6 * h.dir;

    ctx.save();
    ctx.translate(cx, cy);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, h.radius, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rotating spikes
    ctx.save();
    ctx.rotate(spin);
    ctx.fillStyle = PALETTE.stoneHighlight;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(-3, -h.radius + 2);
      ctx.lineTo(0, -h.radius - 5);
      ctx.lineTo(3, -h.radius + 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Iron core
    ctx.fillStyle = "#2b2d42";
    ctx.beginPath();
    ctx.arc(0, 0, h.radius - 2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing crimson eye
    ctx.fillStyle = PALETTE.royalCrimson;
    ctx.beginPath();
    ctx.arc(h.dir * 3, -1, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
