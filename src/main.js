const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

if (!ctx) {
  throw new Error("Failed to initialize 2D rendering context.");
}

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 540;

function initCanvas() {
  canvas.width = LOGICAL_WIDTH;
  canvas.height = LOGICAL_HEIGHT;
  ctx.imageSmoothingEnabled = false;
}

let lastTime = 0;

function update(dt) {
  // Game state updates go here (dt in seconds)
  void dt;
}

function render(context) {
  context.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Background
  context.fillStyle = "#1f2433";
  context.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Placeholder status text
  context.fillStyle = "#e6e8f0";
  context.font = "20px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("2D Castle Courier — Canvas Ready", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2);
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  update(dt);
  render(ctx);

  requestAnimationFrame(gameLoop);
}

initCanvas();
requestAnimationFrame(gameLoop);
