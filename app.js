const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const restartButton = document.getElementById("restartButton");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;
const PLAYER_WIDTH = 90;
const PLAYER_HEIGHT = 14;
const PLAYER_Y = GAME_HEIGHT - 40;
const SPEED = 6;
const ITEM_SIZE = 22;
const STAR_COLOR = "#ffd166";
const BOMB_COLOR = "#ef476f";

let playerX = (GAME_WIDTH - PLAYER_WIDTH) / 2;
let leftPressed = false;
let rightPressed = false;
let score = 0;
let lives = 3;
let items = [];
let gameOver = false;
let lastSpawn = 0;
let spawnInterval = 900;

function resetGame() {
  playerX = (GAME_WIDTH - PLAYER_WIDTH) / 2;
  leftPressed = false;
  rightPressed = false;
  score = 0;
  lives = 3;
  items = [];
  gameOver = false;
  lastSpawn = performance.now();
  spawnInterval = 900;
  updateHUD();
  requestAnimationFrame(gameLoop);
}

function updateHUD() {
  scoreEl.textContent = `Score: ${score}`;
  livesEl.textContent = `Lives: ${lives}`;
}

function spawnItem() {
  const type = Math.random() < 0.75 ? "star" : "bomb";
  items.push({
    x: Math.random() * (GAME_WIDTH - ITEM_SIZE),
    y: -ITEM_SIZE,
    size: ITEM_SIZE,
    type,
    speed: 2 + Math.random() * 2,
  });
}

function drawPlayer() {
  ctx.fillStyle = "#84dcff";
  ctx.fillRect(playerX, PLAYER_Y, PLAYER_WIDTH, PLAYER_HEIGHT);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.strokeRect(playerX, PLAYER_Y, PLAYER_WIDTH, PLAYER_HEIGHT);
}

function drawItem(item) {
  ctx.beginPath();
  if (item.type === "star") {
    ctx.fillStyle = STAR_COLOR;
    ctx.arc(item.x + item.size / 2, item.y + item.size / 2, item.size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = BOMB_COLOR;
    ctx.arc(item.x + item.size / 2, item.y + item.size / 2, item.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 2;
    ctx.moveTo(item.x + item.size * 0.25, item.y + item.size * 0.45);
    ctx.lineTo(item.x + item.size * 0.75, item.y + item.size * 0.25);
    ctx.moveTo(item.x + item.size * 0.75, item.y + item.size * 0.45);
    ctx.lineTo(item.x + item.size * 0.25, item.y + item.size * 0.25);
    ctx.stroke();
  }
  ctx.closePath();
}

function handleCollisions() {
  items = items.filter((item) => {
    if (
      item.x < playerX + PLAYER_WIDTH &&
      item.x + item.size > playerX &&
      item.y + item.size > PLAYER_Y &&
      item.y < PLAYER_Y + PLAYER_HEIGHT
    ) {
      if (item.type === "star") {
        score += 10;
      } else {
        lives -= 1;
      }
      updateHUD();
      return false;
    }
    return item.y <= GAME_HEIGHT;
  });
}

function updateItems(delta) {
  items.forEach((item) => {
    item.y += item.speed * (delta / 16);
  });
}

function draw() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < 200; i += 30) {
    ctx.fillRect(i, (i * 0.7) % GAME_HEIGHT, 2, 16);
  }
  drawPlayer();
  items.forEach(drawItem);
}

function updatePlayer() {
  if (leftPressed) {
    playerX -= SPEED;
  }
  if (rightPressed) {
    playerX += SPEED;
  }
  playerX = Math.max(0, Math.min(GAME_WIDTH - PLAYER_WIDTH, playerX));
}

let previousTime = performance.now();

function gameLoop(timestamp) {
  if (gameOver) return;
  const delta = timestamp - previousTime;
  previousTime = timestamp;

  if (timestamp - lastSpawn > spawnInterval) {
    spawnItem();
    lastSpawn = timestamp;
    spawnInterval = Math.max(450, spawnInterval - 12);
  }

  updatePlayer();
  updateItems(delta);
  handleCollisions();
  draw();

  if (lives <= 0) {
    gameOver = true;
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Game Over", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 12);
    ctx.font = "20px Arial";
    ctx.fillText(`Final Score: ${score}`, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 24);
    return;
  }

  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "a") {
    leftPressed = true;
  }
  if (event.key === "ArrowRight" || event.key === "d") {
    rightPressed = true;
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft" || event.key === "a") {
    leftPressed = false;
  }
  if (event.key === "ArrowRight" || event.key === "d") {
    rightPressed = false;
  }
});

restartButton.addEventListener("click", resetGame);

resetGame();
