import { PALETTE } from "./config.js";

const MESSAGE_TITLES = [
  "Royal Decree",
  "King's Seal",
  "Urgent Dispatch",
  "Treaty Scroll",
  "Watchtower Order",
];

const DELIVERY_RADIUS = 38;

export function createRoyalMessage(zones, excludeIndex = -1) {
  let targetIndex = Math.floor(Math.random() * zones.length);
  if (zones.length > 1 && targetIndex === excludeIndex) {
    targetIndex = (targetIndex + 1 + Math.floor(Math.random() * (zones.length - 1))) % zones.length;
  }

  const title = MESSAGE_TITLES[Math.floor(Math.random() * MESSAGE_TITLES.length)];

  return {
    title,
    targetIndex,
    points: 100,
    urgencyTimer: 15,
    delivered: false,
    pickupFlash: 0.4,
  };
}

export function checkMessageDelivery(courier, message, zones) {
  if (!message || message.delivered) {
    return false;
  }

  const target = zones[message.targetIndex];
  const dx = courier.x - target.x;
  const dy = courier.y - target.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= DELIVERY_RADIUS) {
    message.delivered = true;
    return true;
  }

  return false;
}

export function renderRoyalMessage(ctx, courier, message, elapsedTime) {
  if (!message || message.delivered) {
    return;
  }

  const bob = Math.sin(elapsedTime * 6) * 2.5;
  const x = Math.round(courier.x + courier.facing * 14);
  const y = Math.round(courier.y - 26 + bob);

  ctx.save();
  ctx.translate(x, y);

  // Subtle golden aura
  const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 14);
  aura.addColorStop(0, "rgba(224, 159, 62, 0.45)");
  aura.addColorStop(1, "rgba(224, 159, 62, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();

  // Parchment scroll / envelope
  ctx.fillStyle = "#f4e9cd";
  ctx.fillRect(-7, -5, 14, 10);
  ctx.strokeStyle = PALETTE.royalGold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-7, -5, 14, 10);

  // Crimson wax seal
  ctx.fillStyle = PALETTE.royalCrimson;
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
