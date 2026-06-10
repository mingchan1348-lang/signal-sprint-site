const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const scoreEl = document.querySelector("#score");
const shardsEl = document.querySelector("#shards");
const statusEl = document.querySelector("#status");
const stageEl = document.querySelector("#stage");
const stageNameEl = document.querySelector("#stage-name");
const stageTipEl = document.querySelector("#stage-tip");
const bestEl = document.querySelector("#best");
const timeEl = document.querySelector("#time");
const restartButton = document.querySelector("#restart");
const installButton = document.querySelector("#install");

const W = canvas.width;
const H = canvas.height;
const gravity = 1850;
const storageKey = "signal-sprint-best";
const stageCount = 4;
const keys = new Set();
const touch = { left: false, right: false };

const stageCatalog = [
  {
    name: "Rooftop Warmup",
    tip: "Clean jumps and short patrols. Learn the route, then race it.",
    sky: ["#1f3658", "#15263a", "#0e141d"],
    accent: "#f4c145",
    start: { x: 64, y: 392 },
    platforms: [
      { x: 0, y: 492, w: 960, h: 48, kind: "solid" },
      { x: 116, y: 402, w: 180, h: 20, kind: "solid" },
      { x: 374, y: 340, w: 160, h: 20, kind: "solid" },
      { x: 626, y: 280, w: 220, h: 20, kind: "solid" },
      { x: 678, y: 430, w: 160, h: 20, kind: "solid" },
    ],
    shards: [
      { x: 178, y: 362 }, { x: 264, y: 362 }, { x: 438, y: 300 }, { x: 502, y: 300 },
      { x: 686, y: 240 }, { x: 812, y: 240 }, { x: 746, y: 390 },
    ],
    hazards: [
      { x: 325, y: 466, min: 308, max: 574, speed: 112, axis: "x" },
      { x: 704, y: 404, min: 690, max: 814, speed: 92, axis: "x" },
    ],
  },
  {
    name: "Signal Drift",
    tip: "The relay pad moves. Ride it, then cut across before the faster bots return.",
    sky: ["#3b2459", "#1f2244", "#10141d"],
    accent: "#8fe8ff",
    start: { x: 70, y: 392 },
    platforms: [
      { x: 0, y: 492, w: 960, h: 48, kind: "solid" },
      { x: 130, y: 410, w: 170, h: 18, kind: "solid" },
      { x: 300, y: 330, w: 140, h: 18, kind: "moving", axis: "x", range: 110, speed: 68 },
      { x: 520, y: 280, w: 150, h: 18, kind: "solid" },
      { x: 720, y: 360, w: 110, h: 18, kind: "solid" },
      { x: 728, y: 220, w: 150, h: 18, kind: "solid" },
    ],
    shards: [
      { x: 182, y: 370 }, { x: 348, y: 290 }, { x: 402, y: 290 }, { x: 580, y: 240 },
      { x: 626, y: 240 }, { x: 770, y: 320 }, { x: 826, y: 180 }, { x: 862, y: 180 },
    ],
    hazards: [
      { x: 252, y: 466, min: 220, max: 510, speed: 136, axis: "x" },
      { x: 604, y: 466, min: 582, max: 880, speed: 156, axis: "x" },
      { x: 736, y: 334, min: 730, max: 810, speed: 90, axis: "y" },
    ],
  },
  {
    name: "Ghost Grid",
    tip: "Fading bridges will betray slow players. Keep moving after every pickup.",
    sky: ["#254b3d", "#19352b", "#08120f"],
    accent: "#d0ff72",
    start: { x: 56, y: 392 },
    platforms: [
      { x: 0, y: 492, w: 960, h: 48, kind: "solid" },
      { x: 100, y: 396, w: 132, h: 16, kind: "blink", period: 2.6, duty: 0.58, phase: 0.2 },
      { x: 260, y: 344, w: 130, h: 16, kind: "solid" },
      { x: 418, y: 300, w: 118, h: 16, kind: "blink", period: 2.1, duty: 0.5, phase: 0.8 },
      { x: 592, y: 264, w: 120, h: 16, kind: "solid" },
      { x: 748, y: 214, w: 128, h: 16, kind: "blink", period: 1.9, duty: 0.46, phase: 0.5 },
      { x: 650, y: 404, w: 98, h: 16, kind: "solid" },
    ],
    shards: [
      { x: 134, y: 358 }, { x: 204, y: 358 }, { x: 304, y: 306 }, { x: 360, y: 306 },
      { x: 470, y: 262 }, { x: 646, y: 226 }, { x: 782, y: 176 }, { x: 848, y: 176 }, { x: 692, y: 366 },
    ],
    hazards: [
      { x: 236, y: 466, min: 202, max: 520, speed: 170, axis: "x" },
      { x: 520, y: 466, min: 492, max: 896, speed: 140, axis: "x" },
      { x: 676, y: 378, min: 662, max: 718, speed: 118, axis: "y" },
    ],
  },
  {
    name: "Moonwire Rush",
    tip: "Finale. Vertical patrols, a moving summit, and the fastest clear bonus.",
    sky: ["#502440", "#251e4d", "#09101a"],
    accent: "#ff7da8",
    start: { x: 58, y: 392 },
    platforms: [
      { x: 0, y: 492, w: 960, h: 48, kind: "solid" },
      { x: 118, y: 414, w: 134, h: 18, kind: "solid" },
      { x: 278, y: 352, w: 126, h: 18, kind: "moving", axis: "y", range: 52, speed: 74 },
      { x: 452, y: 292, w: 124, h: 18, kind: "blink", period: 1.7, duty: 0.5, phase: 0.3 },
      { x: 620, y: 242, w: 128, h: 18, kind: "solid" },
      { x: 760, y: 188, w: 112, h: 18, kind: "moving", axis: "x", range: 62, speed: 92 },
      { x: 686, y: 388, w: 92, h: 18, kind: "solid" },
    ],
    shards: [
      { x: 148, y: 376 }, { x: 220, y: 376 }, { x: 320, y: 316 }, { x: 374, y: 316 },
      { x: 490, y: 254 }, { x: 546, y: 254 }, { x: 662, y: 204 }, { x: 816, y: 148 },
      { x: 848, y: 148 }, { x: 724, y: 350 },
    ],
    hazards: [
      { x: 198, y: 466, min: 172, max: 554, speed: 176, axis: "x" },
      { x: 566, y: 466, min: 534, max: 920, speed: 184, axis: "x" },
      { x: 706, y: 214, min: 174, max: 360, speed: 146, axis: "y" },
      { x: 808, y: 152, min: 144, max: 214, speed: 126, axis: "y" },
    ],
  },
];

let player;
let stageIndex = 0;
let stage;
let platforms = [];
let shards = [];
let hazards = [];
let stars = [];
let score = 0;
let elapsed = 0;
let stageElapsed = 0;
let bestScore = Number(localStorage.getItem(storageKey) || 0);
let state = "playing";
let lastTime = performance.now();
let coyote = 0;
let jumpBuffer = 0;
let overlayTimer = 0;
let deferredPrompt = null;

function cloneStage(index) {
  const base = stageCatalog[index];
  return {
    ...base,
    platforms: base.platforms.map((item) => ({
      ...item,
      baseX: item.x,
      baseY: item.y,
      active: true,
    })),
    shards: base.shards.map((item) => ({ ...item, r: 10, got: false })),
    hazards: base.hazards.map((item) => ({
      ...item,
      w: 34,
      h: 26,
      dir: 1,
      baseX: item.x,
      baseY: item.y,
    })),
  };
}

function buildStars() {
  stars = Array.from({ length: 36 }, (_, index) => ({
    x: (index * 113) % W,
    y: 32 + ((index * 47) % 170),
    size: 1 + (index % 3),
  }));
}

function createPlayer(start) {
  return {
    x: start.x,
    y: start.y,
    w: 32,
    h: 42,
    vx: 0,
    vy: 0,
    grounded: false,
    face: 1,
    lastPlatformDx: 0,
    lastPlatformDy: 0,
  };
}

function loadStage(index, keepScore = true) {
  stageIndex = index;
  stage = cloneStage(index);
  platforms = stage.platforms;
  shards = stage.shards;
  hazards = stage.hazards;
  player = createPlayer(stage.start);
  state = "playing";
  stageElapsed = 0;
  coyote = 0;
  jumpBuffer = 0;
  overlayTimer = 2;
  if (!keepScore) score = 0;
  buildStars();
  syncHud();
}

function restartRun() {
  score = 0;
  elapsed = 0;
  loadStage(0, true);
}

function syncHud() {
  const collected = shards.filter((item) => item.got).length;
  scoreEl.textContent = score;
  shardsEl.textContent = `${collected}/${shards.length}`;
  statusEl.textContent = state === "won" ? "Clear" : state === "lost" ? "Hit" : state === "campaign-won" ? "Done" : "Run";
  stageEl.textContent = `${stageIndex + 1}/${stageCount}`;
  stageNameEl.textContent = `Stage ${stageIndex + 1}: ${stage.name}`;
  stageTipEl.textContent = state === "campaign-won" ? "Campaign cleared. Press R or Restart to run the whole route again." : stage.tip;
  bestEl.textContent = bestScore;
  timeEl.textContent = `${elapsed.toFixed(1)}s`;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function circleRect(circle, rect) {
  const x = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
  const y = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
  return Math.hypot(circle.x - x, circle.y - y) < circle.r;
}

function wantLeft() {
  return keys.has("ArrowLeft") || keys.has("KeyA") || touch.left;
}

function wantRight() {
  return keys.has("ArrowRight") || keys.has("KeyD") || touch.right;
}

function requestJump() {
  jumpBuffer = 0.12;
}

function isPlatformActive(platform) {
  return platform.kind !== "blink" || platform.active;
}

function updatePlatforms(dt) {
  for (const platform of platforms) {
    platform.prevX = platform.x;
    platform.prevY = platform.y;

    if (platform.kind === "moving") {
      const offset = Math.sin((elapsed + stageIndex) * (platform.speed / 70)) * platform.range;
      if (platform.axis === "y") {
        platform.y = platform.baseY + offset;
      } else {
        platform.x = platform.baseX + offset;
      }
    }

    if (platform.kind === "blink") {
      const step = (elapsed + platform.phase) % platform.period;
      platform.active = step / platform.period < platform.duty;
    }
  }
}

function updateHazards(dt) {
  for (const hazard of hazards) {
    if (hazard.axis === "y") {
      hazard.y += hazard.speed * hazard.dir * dt;
      if (hazard.y < hazard.min || hazard.y + hazard.h > hazard.max) {
        hazard.dir *= -1;
        hazard.y = Math.max(hazard.min, Math.min(hazard.max - hazard.h, hazard.y));
      }
    } else {
      hazard.x += hazard.speed * hazard.dir * dt;
      if (hazard.x < hazard.min || hazard.x + hazard.w > hazard.max) {
        hazard.dir *= -1;
        hazard.x = Math.max(hazard.min, Math.min(hazard.max - hazard.w, hazard.x));
      }
    }
    if (rectsOverlap(player, hazard)) state = "lost";
  }
}

function applyPlatformCarry(platform) {
  const dx = platform.x - platform.prevX;
  const dy = platform.y - platform.prevY;
  player.x += dx;
  player.y += dy;
  player.lastPlatformDx = dx;
  player.lastPlatformDy = dy;
}

function finishStage() {
  const stageBonus = Math.max(180, 900 - Math.round(stageElapsed * 55) - stageIndex * 70);
  score += stageBonus;
  if (stageIndex === stageCount - 1) {
    state = "campaign-won";
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(storageKey, String(bestScore));
    }
  } else {
    loadStage(stageIndex + 1, true);
  }
}

function update(dt) {
  overlayTimer = Math.max(0, overlayTimer - dt);
  if (state !== "playing") return;

  jumpBuffer -= dt;
  coyote -= dt;
  elapsed += dt;
  stageElapsed += dt;

  updatePlatforms(dt);

  const move = (wantRight() ? 1 : 0) - (wantLeft() ? 1 : 0);
  if (move !== 0) player.face = move;
  player.vx += move * 2900 * dt;
  player.vx *= player.grounded ? 0.78 : 0.93;
  player.vx = Math.max(-280, Math.min(280, player.vx));

  if (jumpBuffer > 0 && coyote > 0) {
    player.vy = -640;
    player.grounded = false;
    coyote = 0;
    jumpBuffer = 0;
  }

  player.vy += gravity * dt;
  player.x += player.vx * dt;
  player.x = Math.max(8, Math.min(W - player.w - 8, player.x));
  player.y += player.vy * dt;
  player.grounded = false;
  player.lastPlatformDx = 0;
  player.lastPlatformDy = 0;

  for (const platform of platforms) {
    if (!isPlatformActive(platform)) continue;
    const previousBottom = player.y + player.h - player.vy * dt;
    if (rectsOverlap(player, platform) && player.vy >= 0 && previousBottom <= platform.y + 5) {
      player.y = platform.y - player.h;
      player.vy = 0;
      player.grounded = true;
      coyote = 0.11;
      applyPlatformCarry(platform);
    }
  }

  if (player.y > H + 80) state = "lost";
  updateHazards(dt);

  for (const shard of shards) {
    if (!shard.got && circleRect(shard, player)) {
      shard.got = true;
      score += 100;
      player.vy = Math.min(player.vy, -120);
    }
  }

  if (shards.every((item) => item.got)) finishStage();
  if (state === "lost") score = Math.max(0, score - 120);

  syncHud();
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(0.58, stage.sky[1]);
  sky.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#e8f2ff";
  for (const star of stars) {
    ctx.globalAlpha = 0.25 + star.size * 0.12;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgb(65 92 120 / 0.42)";
  for (let i = 0; i < 9; i += 1) {
    const x = i * 128 - 30;
    ctx.fillRect(x, 360 - (i % 3) * 32, 72, 140);
  }

  ctx.fillStyle = stage.accent;
  ctx.beginPath();
  ctx.arc(812, 86, 30, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlatforms() {
  for (const platform of platforms) {
    if (!isPlatformActive(platform)) {
      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = "#7aa89d";
      ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
      ctx.restore();
      continue;
    }

    ctx.fillStyle = platform.kind === "moving" ? "#6d7f93" : "#56645b";
    ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
    ctx.fillStyle = platform.kind === "blink" ? "#d0ff72" : "#7aa89d";
    ctx.fillRect(platform.x, platform.y, platform.w, 5);
  }
}

function drawShards() {
  for (const shard of shards) {
    if (shard.got) continue;
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(performance.now() / 450);
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawHazards() {
  for (const hazard of hazards) {
    ctx.fillStyle = "#e86d5b";
    ctx.fillRect(hazard.x, hazard.y, hazard.w, hazard.h);
    ctx.fillStyle = "#331917";
    ctx.fillRect(hazard.x + 8, hazard.y + 8, 6, 6);
    ctx.fillRect(hazard.x + 21, hazard.y + 8, 6, 6);
  }
}

function drawPlayer() {
  ctx.fillStyle = "#57c4b6";
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = "#f4f0e7";
  ctx.fillRect(player.x + (player.face > 0 ? 20 : 7), player.y + 10, 6, 6);
  ctx.fillStyle = "#1c4744";
  ctx.fillRect(player.x + 4, player.y + player.h - 8, player.w - 8, 5);
}

function drawOverlay() {
  if (overlayTimer > 0 && state === "playing") {
    ctx.save();
    ctx.globalAlpha = Math.min(0.9, overlayTimer / 1.6);
    ctx.fillStyle = "rgb(7 11 17 / 0.55)";
    ctx.fillRect(28, 24, 360, 82);
    ctx.fillStyle = "#f8f1e7";
    ctx.font = "700 26px Trebuchet MS";
    ctx.fillText(`Stage ${stageIndex + 1}: ${stage.name}`, 44, 58);
    ctx.font = "600 16px Trebuchet MS";
    ctx.fillStyle = "#c6d2df";
    ctx.fillText(stage.tip, 44, 86);
    ctx.restore();
  }

  if (state === "lost" || state === "campaign-won") {
    ctx.fillStyle = "rgb(10 14 16 / 0.74)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#f4f0e7";
    ctx.textAlign = "center";
    ctx.font = "700 42px Trebuchet MS";
    ctx.fillText(state === "campaign-won" ? "Campaign Cleared" : "Signal Dropped", W / 2, 232);
    ctx.font = "600 21px Trebuchet MS";
    ctx.fillText(state === "campaign-won" ? "You survived every surprise. Press R to run it back." : "Press R or Restart to try again", W / 2, 272);
    ctx.fillText(`Final score ${score}`, W / 2, 306);
  }
}

function draw() {
  drawBackground();
  drawPlatforms();
  drawShards();
  drawHazards();
  drawPlayer();
  drawOverlay();
}

function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) event.preventDefault();
  keys.add(event.code);
  if (event.code === "ArrowUp" || event.code === "Space" || event.code === "KeyW") requestJump();
  if (event.code === "KeyR") restartRun();
});

window.addEventListener("keyup", (event) => keys.delete(event.code));
restartButton.addEventListener("click", restartRun);

for (const button of document.querySelectorAll(".touch-controls button")) {
  const hold = button.dataset.hold;
  const press = button.dataset.press;
  const set = (value) => {
    if (hold) touch[hold] = value;
    if (press && value) requestJump();
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    set(true);
  });
  button.addEventListener("pointerup", () => set(false));
  button.addEventListener("pointercancel", () => set(false));
}

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js");
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installButton.hidden = true;
});

restartRun();
requestAnimationFrame(frame);
