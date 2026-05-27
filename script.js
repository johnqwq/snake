const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const tileCount = 24;
const tileSize = canvas.width / tileCount;
const tickMs = 110;

let snake;
let food;
let direction;
let nextDirection;
let score;
let timerId = null;
let state = "ready";

function resetGame() {
  snake = [
    { x: 11, y: 12 },
    { x: 10, y: 12 },
    { x: 9, y: 12 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  state = "ready";
  scoreEl.textContent = score;
  food = createFood();
  stopLoop();
  setOverlay("按空格开始", "方向键 / WASD 控制移动");
  draw();
}

function startGame() {
  if (state === "running") return;
  state = "running";
  overlay.classList.add("hidden");
  stopLoop();
  timerId = window.setInterval(tick, tickMs);
}

function pauseGame() {
  if (state !== "running") return;
  state = "paused";
  stopLoop();
  setOverlay("已暂停", "按空格或点击开始继续");
}

function stopLoop() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function tick() {
  direction = nextDirection;
  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };

  if (isWallHit(nextHead) || isSnakeHit(nextHead)) {
    gameOver();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    food = createFood();
  } else {
    snake.pop();
  }

  draw();
}

function gameOver() {
  state = "over";
  stopLoop();
  setOverlay("游戏结束", "按空格或点击重开再来一局");
}

function setOverlay(title, subtitle) {
  overlay.innerHTML = `<strong>${title}</strong><span>${subtitle}</span>`;
  overlay.classList.remove("hidden");
}

function createFood() {
  let candidate;
  do {
    candidate = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some((part) => part.x === candidate.x && part.y === candidate.y));

  return candidate;
}

function isWallHit(position) {
  return (
    position.x < 0 ||
    position.x >= tileCount ||
    position.y < 0 ||
    position.y >= tileCount
  );
}

function isSnakeHit(position) {
  return snake.some((part) => part.x === position.x && part.y === position.y);
}

function updateDirection(newDirection) {
  if (state === "over") return;

  const isOpposite =
    newDirection.x + direction.x === 0 &&
    newDirection.y + direction.y === 0;

  if (!isOpposite) {
    nextDirection = newDirection;
  }
}

function draw() {
  ctx.fillStyle = "#dbe9df";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();

  ctx.fillStyle = "#d9483b";
  roundedRect(food.x * tileSize + 3, food.y * tileSize + 3, tileSize - 6, tileSize - 6, 6);
  ctx.fill();

  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#1e624e" : "#2f8a68";
    roundedRect(part.x * tileSize + 2, part.y * tileSize + 2, tileSize - 4, tileSize - 4, 5);
    ctx.fill();
  });
}

function drawGrid() {
  ctx.strokeStyle = "rgba(30, 98, 78, 0.08)";
  ctx.lineWidth = 1;

  for (let i = 1; i < tileCount; i += 1) {
    const line = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(line, 0);
    ctx.lineTo(line, canvas.height);
    ctx.moveTo(0, line);
    ctx.lineTo(canvas.width, line);
    ctx.stroke();
  }
}

function roundedRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

document.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: { x: 0, y: -1 },
    KeyW: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    KeyS: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    KeyA: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    KeyD: { x: 1, y: 0 }
  };

  if (event.code === "Space") {
    event.preventDefault();
    if (state === "running") {
      pauseGame();
    } else if (state === "over") {
      resetGame();
      startGame();
    } else {
      startGame();
    }
    return;
  }

  const newDirection = keyMap[event.code];
  if (newDirection) {
    event.preventDefault();
    updateDirection(newDirection);
  }
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", () => {
  resetGame();
  startGame();
});

resetGame();
