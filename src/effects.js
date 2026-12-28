import { PALETTE } from "./config.js";

export function createEffects() {
  return {
    popups: [],
    particles: [],
  };
}

export function spawnDeliveryEffect(effects, x, y, text, color = PALETTE.royalGold) {
  effects.popups.push({
    x,
    y: y - 36,
    text,
    color,
    life: 1.0,
    maxLife: 1.0,
  });

  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14;
    const speed = 50 + Math.random() * 70;
    effects.particles.push({
      x,
      y: y - 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      color,
      size: 3 + Math.random() * 2,
      life: 0.6,
      maxLife: 0.6,
    });
  }
}

export function spawnHitEffect(effects, x, y) {
  effects.popups.push({
    x,
    y: y - 36,
    text: "-50 HIT!",
    color: PALETTE.royalCrimson,
    life: 0.9,
    maxLife: 0.9,
  });

  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * 2 * i) / 10;
    const speed = 40 + Math.random() * 60;
    effects.particles.push({
      x,
      y: y - 16,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: PALETTE.royalCrimson,
      size: 3,
      life: 0.45,
      maxLife: 0.45,
    });
  }
}

export function updateEffects(effects, dt) {
  for (let i = effects.popups.length - 1; i >= 0; i--) {
    const p = effects.popups[i];
    p.y -= 28 * dt;
    p.life -= dt;
    if (p.life <= 0) effects.popups.splice(i, 1);
  }

  for (let i = effects.particles.length - 1; i >= 0; i--) {
    const pt = effects.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 180 * dt;
    pt.life -= dt;
    if (pt.life <= 0) effects.particles.splice(i, 1);
  }
}

export function renderEffects(ctx, effects) {
  for (const pt of effects.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 14px system-ui, sans-serif";
  for (const p of effects.popups) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }

  ctx.globalAlpha = 1;
}
