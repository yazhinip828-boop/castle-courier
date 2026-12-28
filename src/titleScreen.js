import { LOGICAL_HEIGHT, LOGICAL_WIDTH, PALETTE } from "./config.js";

const PLAY_BUTTON = {
  x: LOGICAL_WIDTH / 2 - 110,
  y: 258,
  width: 220,
  height: 52,
};

export function isPointInPlayButton(x, y) {
  return (
    x >= PLAY_BUTTON.x &&
    x <= PLAY_BUTTON.x + PLAY_BUTTON.width &&
    y >= PLAY_BUTTON.y &&
    y <= PLAY_BUTTON.y + PLAY_BUTTON.height
  );
}

export function renderTitleScreen(ctx, elapsedTime, isHoveringPlay) {
  // Subtle dark vignette over the animated castle background
  ctx.fillStyle = "rgba(10, 14, 24, 0.72)";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const cardWidth = 580;
  const cardHeight = 410;
  const cardX = (LOGICAL_WIDTH - cardWidth) / 2;
  const cardY = (LOGICAL_HEIGHT - cardHeight) / 2;

  // Card background
  ctx.fillStyle = "rgba(20, 25, 39, 0.94)";
  ctx.fillRect(cardX, cardY, cardWidth, cardHeight);

  // Outer & inner royal gold border
  ctx.strokeStyle = PALETTE.royalGold;
  ctx.lineWidth = 3;
  ctx.strokeRect(cardX, cardY, cardWidth, cardHeight);

  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 1;
  ctx.strokeRect(cardX + 8, cardY + 8, cardWidth - 16, cardHeight - 16);

  // Decorative top ribbon
  ctx.fillStyle = PALETTE.royalCrimson;
  ctx.fillRect(LOGICAL_WIDTH / 2 - 140, cardY - 14, 280, 28);
  ctx.strokeStyle = PALETTE.royalGold;
  ctx.lineWidth = 2;
  ctx.strokeRect(LOGICAL_WIDTH / 2 - 140, cardY - 14, 280, 28);

  ctx.fillStyle = PALETTE.torchCore;
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ROYAL DISPATCH SERVICE", LOGICAL_WIDTH / 2, cardY);

  // Game Title
  ctx.fillStyle = PALETTE.royalGold;
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("2D CASTLE COURIER", LOGICAL_WIDTH / 2, cardY + 62);

  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = "italic 15px system-ui, sans-serif";
  ctx.fillText("Deliver royal parcels across the keep before the shift ends", LOGICAL_WIDTH / 2, cardY + 98);

  // Play Button
  const pulse = Math.sin(elapsedTime * 4) * 1.5;
  const btnY = PLAY_BUTTON.y + (isHoveringPlay ? -2 : 0);

  ctx.fillStyle = isHoveringPlay ? "#b83234" : PALETTE.royalCrimson;
  ctx.fillRect(PLAY_BUTTON.x, btnY, PLAY_BUTTON.width, PLAY_BUTTON.height);

  ctx.strokeStyle = isHoveringPlay ? PALETTE.torchCore : PALETTE.royalGold;
  ctx.lineWidth = isHoveringPlay ? 3 : 2;
  ctx.strokeRect(
    PLAY_BUTTON.x - (isHoveringPlay ? 1 : 0),
    btnY - (isHoveringPlay ? 1 : 0),
    PLAY_BUTTON.width + (isHoveringPlay ? 2 : 0),
    PLAY_BUTTON.height + (isHoveringPlay ? 2 : 0)
  );

  ctx.fillStyle = PALETTE.textPrimary;
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.fillText("PLAY", LOGICAL_WIDTH / 2, btnY + PLAY_BUTTON.height / 2 + pulse * 0.2);

  // Instructions Panel
  const instX = cardX + 36;
  const instY = cardY + 266;
  const instW = cardWidth - 72;
  const instH = 118;

  ctx.fillStyle = "rgba(14, 19, 32, 0.75)";
  ctx.fillRect(instX, instY, instW, instH);
  ctx.strokeStyle = PALETTE.stoneMid;
  ctx.lineWidth = 1;
  ctx.strokeRect(instX, instY, instW, instH);

  ctx.fillStyle = PALETTE.royalGold;
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText("INSTRUCTIONS", LOGICAL_WIDTH / 2, instY + 20);

  ctx.fillStyle = PALETTE.textPrimary;
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(
    "Move: A / D or Arrow Keys   •   Jump / Climb: W / Up / Space",
    LOGICAL_WIDTH / 2,
    instY + 48
  );
  ctx.fillText(
    "Pause: P or Esc   •   Restart Shift: R",
    LOGICAL_WIDTH / 2,
    instY + 72
  );

  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText(
    "Click PLAY or press Enter / Space to begin",
    LOGICAL_WIDTH / 2,
    instY + 98
  );
}
