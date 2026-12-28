import { LOGICAL_HEIGHT, LOGICAL_WIDTH, PALETTE } from "./config.js";

const NEXT_LEVEL_BUTTON = {
  x: LOGICAL_WIDTH / 2 - 115,
  y: 312,
  width: 230,
  height: 48,
};

export function isPointInNextLevelButton(x, y) {
  return (
    x >= NEXT_LEVEL_BUTTON.x &&
    x <= NEXT_LEVEL_BUTTON.x + NEXT_LEVEL_BUTTON.width &&
    y >= NEXT_LEVEL_BUTTON.y &&
    y <= NEXT_LEVEL_BUTTON.y + NEXT_LEVEL_BUTTON.height
  );
}

export function renderCompletionScreen(ctx, state, isHoveringNext) {
  ctx.fillStyle = "rgba(10, 14, 24, 0.78)";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const cardW = 520;
  const cardH = 330;
  const cardX = (LOGICAL_WIDTH - cardW) / 2;
  const cardY = (LOGICAL_HEIGHT - cardH) / 2;

  ctx.fillStyle = "rgba(20, 25, 39, 0.96)";
  ctx.fillRect(cardX, cardY, cardW, cardH);

  ctx.strokeStyle = PALETTE.royalGold;
  ctx.lineWidth = 3;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 1;
  ctx.strokeRect(cardX + 8, cardY + 8, cardW - 16, cardH - 16);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Success header
  ctx.fillStyle = "#52b788";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText(`LEVEL ${state.level} COMPLETE`, LOGICAL_WIDTH / 2, cardY + 42);

  ctx.fillStyle = PALETTE.royalGold;
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText("Royal Shift Accomplished!", LOGICAL_WIDTH / 2, cardY + 84);

  // Stats summary
  const grade =
    state.score >= 800 ? "S" : state.score >= 500 ? "A" : state.score >= 250 ? "B" : "C";
  ctx.fillStyle = PALETTE.textPrimary;
  ctx.font = "18px system-ui, sans-serif";
  ctx.fillText(
    `Deliveries: ${state.deliveriesCompleted}   •   Score: ${state.score}   •   Grade: ${grade}`,
    LOGICAL_WIDTH / 2,
    cardY + 142
  );

  // Next Level Button
  const btnY = NEXT_LEVEL_BUTTON.y + (isHoveringNext ? -2 : 0);
  ctx.fillStyle = isHoveringNext ? "#b83234" : PALETTE.royalCrimson;
  ctx.fillRect(NEXT_LEVEL_BUTTON.x, btnY, NEXT_LEVEL_BUTTON.width, NEXT_LEVEL_BUTTON.height);

  ctx.strokeStyle = isHoveringNext ? PALETTE.torchCore : PALETTE.royalGold;
  ctx.lineWidth = isHoveringNext ? 3 : 2;
  ctx.strokeRect(NEXT_LEVEL_BUTTON.x, btnY, NEXT_LEVEL_BUTTON.width, NEXT_LEVEL_BUTTON.height);

  ctx.fillStyle = PALETTE.textPrimary;
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText(`NEXT LEVEL (LEVEL ${state.level + 1})`, LOGICAL_WIDTH / 2, btnY + NEXT_LEVEL_BUTTON.height / 2);

  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("Press Enter / Space for Next Level  •  Press R to Replay", LOGICAL_WIDTH / 2, cardY + 292);
}
