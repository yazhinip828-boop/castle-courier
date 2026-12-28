import { LOGICAL_HEIGHT, LOGICAL_WIDTH, PALETTE } from "./config.js";

const RETRY_BUTTON = {
  x: LOGICAL_WIDTH / 2 - 110,
  y: 312,
  width: 220,
  height: 48,
};

export function isPointInRetryButton(x, y) {
  return (
    x >= RETRY_BUTTON.x &&
    x <= RETRY_BUTTON.x + RETRY_BUTTON.width &&
    y >= RETRY_BUTTON.y &&
    y <= RETRY_BUTTON.y + RETRY_BUTTON.height
  );
}

export function renderGameOverScreen(ctx, state, isHoveringRetry) {
  ctx.fillStyle = "rgba(10, 14, 24, 0.82)";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const cardW = 520;
  const cardH = 330;
  const cardX = (LOGICAL_WIDTH - cardW) / 2;
  const cardY = (LOGICAL_HEIGHT - cardH) / 2;

  ctx.fillStyle = "rgba(25, 16, 22, 0.96)";
  ctx.fillRect(cardX, cardY, cardW, cardH);

  ctx.strokeStyle = PALETTE.royalCrimson;
  ctx.lineWidth = 3;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 1;
  ctx.strokeRect(cardX + 8, cardY + 8, cardW - 16, cardH - 16);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = PALETTE.royalCrimson;
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText(`LEVEL ${state.level} FAILED`, LOGICAL_WIDTH / 2, cardY + 42);

  ctx.fillStyle = PALETTE.textPrimary;
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("Shift Time Expired!", LOGICAL_WIDTH / 2, cardY + 84);

  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(
    `Completed ${state.deliveriesCompleted} / ${state.requiredDeliveries} required deliveries   •   Score: ${state.score}`,
    LOGICAL_WIDTH / 2,
    cardY + 142
  );

  const btnY = RETRY_BUTTON.y + (isHoveringRetry ? -2 : 0);
  ctx.fillStyle = isHoveringRetry ? "#b83234" : PALETTE.royalCrimson;
  ctx.fillRect(RETRY_BUTTON.x, btnY, RETRY_BUTTON.width, RETRY_BUTTON.height);

  ctx.strokeStyle = isHoveringRetry ? PALETTE.torchCore : PALETTE.royalGold;
  ctx.lineWidth = isHoveringRetry ? 3 : 2;
  ctx.strokeRect(RETRY_BUTTON.x, btnY, RETRY_BUTTON.width, RETRY_BUTTON.height);

  ctx.fillStyle = PALETTE.textPrimary;
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText("TRY AGAIN", LOGICAL_WIDTH / 2, btnY + RETRY_BUTTON.height / 2);

  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("Press Enter, Space, or R to restart", LOGICAL_WIDTH / 2, cardY + 292);
}
