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
  drawSkyAndDistantKeep(ctx);
  drawOuterWallsAndTowers(ctx);
  drawCastleInterior(ctx);
  drawGatesAndPathways(ctx);
  drawDecorativeElements(ctx);
  drawTorches(ctx, elapsedTime);
  drawDeliveryStations(ctx, elapsedTime, activeTargetIndex);
}

function drawSkyAndDistantKeep(ctx) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
  skyGrad.addColorStop(0, PALETTE.skyTop);
  skyGrad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Moon & subtle halo
  const moonGlow = ctx.createRadialGradient(820, 82, 18, 820, 82, 72);
  moonGlow.addColorStop(0, "rgba(244, 233, 205, 0.25)");
  moonGlow.addColorStop(1, "rgba(244, 233, 205, 0)");
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(820, 82, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(820, 82, 28, 0, Math.PI * 2);
  ctx.fill();

  // Distant rolling hills
  ctx.fillStyle = "#111726";
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.quadraticCurveTo(220, 155, 480, 195);
  ctx.quadraticCurveTo(740, 230, LOGICAL_WIDTH, 175);
  ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
  ctx.lineTo(0, LOGICAL_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawOuterWallsAndTowers(ctx) {
  // Left & Right flanking towers
  drawTower(ctx, 18, 92, 68, 398);
  drawTower(ctx, LOGICAL_WIDTH - 86, 92, 68, 398);

  // Curtain wall battlement top
  ctx.fillStyle = PALETTE.distantTower;
  ctx.fillRect(40, 148, LOGICAL_WIDTH - 80, 24);
  for (let x = 44; x < LOGICAL_WIDTH - 52; x += 38) {
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x, 134, 22, 16);
  }
}

function drawTower(ctx, x, y, w, h) {
  // Tower body
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.stoneMid;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  // Conical roof
  ctx.fillStyle = PALETTE.royalCrimson;
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.lineTo(x + w / 2, y - 42);
  ctx.lineTo(x + w + 6, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.royalGold;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Lit arrow-slit windows
  ctx.fillStyle = PALETTE.torchGlow;
  ctx.fillRect(x + w / 2 - 4, y + 36, 8, 18);
  ctx.fillRect(x + w / 2 - 4, y + 105, 8, 18);
}

function drawCastleInterior(ctx) {
  // Main stone back wall
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(40, 170, LOGICAL_WIDTH - 80, 310);

  // Stone masonry courses
  ctx.strokeStyle = PALETTE.stoneMid;
  ctx.lineWidth = 1;
  for (let y = 190; y < 480; y += 28) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(LOGICAL_WIDTH - 40, y);
    ctx.stroke();
  }

  // Upper gallery floor (Library & Watchtower)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(150, 270, 660, 16);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(150, 270, 660, 5);

  // Ground floor base
  ctx.fillStyle = PALETTE.stoneMid;
  ctx.fillRect(40, 430, LOGICAL_WIDTH - 80, 50);
  ctx.fillStyle = PALETTE.stoneLight;
  ctx.fillRect(40, 430, LOGICAL_WIDTH - 80, 6);

  // Wooden staircases connecting ground floor and upper gallery
  drawStaircase(ctx, 150, 270, 80, 430);
  drawStaircase(ctx, 730, 270, 800, 430);
}

function drawGatesAndPathways(ctx) {
  // Grand arched portcullis gate in the Courtyard/Great Hall entrance
  const gateX = 480;
  const gateY = 430;
  ctx.fillStyle = "#121622";
  ctx.beginPath();
  ctx.arc(gateX, gateY - 46, 30, Math.PI, 0);
  ctx.lineTo(gateX + 30, gateY);
  ctx.lineTo(gateX - 30, gateY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = PALETTE.stoneHighlight;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Portcullis iron bars
  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 2;
  for (let bx = gateX - 20; bx <= gateX + 20; bx += 10) {
    ctx.beginPath();
    ctx.moveTo(bx, gateY - 70);
    ctx.lineTo(bx, gateY);
    ctx.stroke();
  }

  // Cobblestone pathway stones along the ground floor
  ctx.fillStyle = PALETTE.stoneHighlight;
  for (let px = 65; px < LOGICAL_WIDTH - 75; px += 34) {
    ctx.fillRect(px, 436, 22, 6);
    ctx.fillRect(px + 12, 446, 18, 5);
  }
}

function drawDecorativeElements(ctx) {
  // Royal banners
  drawBanner(ctx, 480, 195);
  drawBanner(ctx, 180, 195);
  drawBanner(ctx, 780, 195);

  // Decorative crates/barrels near the Armory (right side)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(885, 404, 24, 26);
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 2;
  ctx.strokeRect(885, 404, 24, 26);

  // Courtyard stone planter / shrub (left side)
  ctx.fillStyle = PALETTE.stoneLight;
  ctx.fillRect(58, 414, 28, 16);
  ctx.fillStyle = "#2d6a4f";
  ctx.beginPath();
  ctx.arc(72, 408, 12, 0, Math.PI * 2);
  ctx.fill();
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

    const glow = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 44 + flicker);
    glow.addColorStop(0, "rgba(245, 158, 11, 0.35)");
    glow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 6, 44 + flicker, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 3, y, 6, 16);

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

    ctx.fillStyle = PALETTE.stoneHighlight;
    ctx.fillRect(zone.x - 20, zone.y - 12, 40, 12);

    ctx.fillStyle = isActive ? zone.color : PALETTE.stoneLight;
    ctx.beginPath();
    ctx.arc(zone.x, zone.y - 24 + pulse, isActive ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isActive ? PALETTE.textPrimary : PALETTE.textMuted;
    ctx.font = isActive ? "bold 12px system-ui, sans-serif" : "11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(zone.name, zone.x, zone.y + 8);
  });
}
