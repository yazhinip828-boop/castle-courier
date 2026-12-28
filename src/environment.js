import { CASTLE_ZONES, LOGICAL_HEIGHT, LOGICAL_WIDTH, PALETTE } from "./config.js";

const TORCH_POSITIONS = [
  { x: 160, y: 375 },
  { x: 400, y: 375 },
  { x: 560, y: 375 },
  { x: 800, y: 375 },
  { x: 310, y: 215 },
  { x: 650, y: 215 },
];

export function renderCastleEnvironment(ctx, elapsedTime, activeTargetIndex) {
  drawSkyAndBattlements(ctx);
  drawCastleInterior(ctx);
  drawTorches(ctx, elapsedTime);
  drawDeliveryStations(ctx, elapsedTime, activeTargetIndex);
}

function drawSkyAndBattlements(ctx) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
  skyGrad.addColorStop(0, PALETTE.skyTop);
  skyGrad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Moon
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(820, 88, 30, 0, Math.PI * 2);
  ctx.fill();

  // Distant castle silhouette
  ctx.fillStyle = PALETTE.distantTower;
  ctx.fillRect(60, 120, 70, 200);
  ctx.fillRect(830, 110, 80, 210);
  ctx.fillRect(0, 160, LOGICAL_WIDTH, 160);

  // Battlement merlons along the top wall
  for (let x = 20; x < LOGICAL_WIDTH; x += 48) {
    ctx.fillRect(x, 142, 26, 20);
  }
}

function drawCastleInterior(ctx) {
  // Main stone back wall
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(40, 170, LOGICAL_WIDTH - 80, 310);

  // Subtle stone brick lines
  ctx.strokeStyle = PALETTE.stoneMid;
  ctx.lineWidth = 1;
  for (let y = 190; y < 480; y += 28) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(LOGICAL_WIDTH - 40, y);
    ctx.stroke();
  }

  // Royal banners
  drawBanner(ctx, 480, 195);
  drawBanner(ctx, 180, 195);
  drawBanner(ctx, 780, 195);

  // Upper gallery floor (Library & Watchtower)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(150, 270, 660, 16);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(150, 270, 660, 5);

  // Ground floor (Courtyard, Great Hall, Armory)
  ctx.fillStyle = PALETTE.stoneMid;
  ctx.fillRect(40, 430, LOGICAL_WIDTH - 80, 50);
  ctx.fillStyle = PALETTE.stoneLight;
  ctx.fillRect(40, 430, LOGICAL_WIDTH - 80, 6);

  // Wooden staircases connecting ground floor and upper gallery
  drawStaircase(ctx, 150, 270, 80, 430);
  drawStaircase(ctx, 730, 270, 800, 430);
}

function drawBanner(ctx, centerX, topY) {
  ctx.fillStyle = PALETTE.royalCrimson;
  ctx.beginPath();
  ctx.moveTo(centerX - 16, topY);
  ctx.lineTo(centerX + 16, topY);
  ctx.lineTo(centerX + 16, topY + 52);
  ctx.lineTo(centerX, topY + 66);
  ctx.lineTo(centerX - 16, topY + 52);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = PALETTE.royalGold;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawStaircase(ctx, topX, topY, bottomX, bottomY) {
  const steps = 8;
  ctx.fillStyle = PALETTE.woodLight;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const x = topX + (bottomX - topX) * t;
    const y = topY + (bottomY - topY) * t;
    ctx.fillRect(x - 16, y, 32, 6);
  }
}

function drawTorches(ctx, elapsedTime) {
  for (let i = 0; i < TORCH_POSITIONS.length; i++) {
    const { x, y } = TORCH_POSITIONS[i];
    const flicker = Math.sin(elapsedTime * 8 + i * 1.7) * 3;

    // Warm radial glow
    const glow = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 44 + flicker);
    glow.addColorStop(0, "rgba(245, 158, 11, 0.35)");
    glow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 6, 44 + flicker, 0, Math.PI * 2);
    ctx.fill();

    // Torch bracket
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 3, y, 6, 16);

    // Flame
    ctx.fillStyle = PALETTE.torchGlow;
    ctx.beginPath();
    ctx.arc(x, y - 4, 6 + flicker * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.torchCore;
    ctx.beginPath();
    ctx.arc(x, y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDeliveryStations(ctx, elapsedTime, activeTargetIndex) {
  CASTLE_ZONES.forEach((zone, index) => {
    const isActive = index === activeTargetIndex;
    const pulse = isActive ? Math.sin(elapsedTime * 5) * 3 : 0;

    // Pedestal
    ctx.fillStyle = PALETTE.stoneHighlight;
    ctx.fillRect(zone.x - 20, zone.y - 12, 40, 12);

    // Beacon crystal / marker
    ctx.fillStyle = isActive ? zone.color : PALETTE.stoneLight;
    ctx.beginPath();
    ctx.arc(zone.x, zone.y - 24 + pulse, isActive ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();

    // Zone label
    ctx.fillStyle = isActive ? PALETTE.textPrimary : PALETTE.textMuted;
    ctx.font = isActive ? "bold 12px system-ui, sans-serif" : "11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(zone.name, zone.x, zone.y + 8);
  });
}
