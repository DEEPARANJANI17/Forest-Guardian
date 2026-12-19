const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudTrees = document.getElementById("hud-trees");
const hudWater = document.getElementById("hud-water");
const hudTime = document.getElementById("hud-time");
const hudLives = document.getElementById("hud-lives");
const hudScore = document.getElementById("hud-score");
const btnRestart = document.getElementById("btn-restart");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const overlayInstructions = document.getElementById("overlay-instructions");
const btnAction = document.getElementById("btn-action");

const W = canvas.width;
const H = canvas.height;

// 6 Levels in Simple English
const LEVELS = [
  {
    name: "Level 1: Training Glade",
    subtitle: "No timer! Restore 2 water springs and plant 3 trees.",
    duration: 0,
    springs: [
      { x: 180, y: 150 },
      { x: 620, y: 150 }
    ],
    trees: [
      { x: 200, y: 380 },
      { x: 400, y: 380 },
      { x: 600, y: 380 }
    ],
    blockers: []
  },
  {
    name: "Level 2: Moving Logs",
    subtitle: "Watch out for moving blockers! Finish before time runs out.",
    duration: 32,
    springs: [
      { x: 140, y: 120 },
      { x: 660, y: 120 }
    ],
    trees: [
      { x: 140, y: 400 },
      { x: 400, y: 120 },
      { x: 400, y: 400 },
      { x: 660, y: 400 }
    ],
    blockers: [
      { x: 260, y: 240, w: 70, h: 26, vx: 150, vy: 0 },
      { x: 480, y: 320, w: 70, h: 26, vx: -150, vy: 0 }
    ]
  },
  {
    name: "Level 3: Dry Riverbed",
    subtitle: "3 water springs and 4 trees! Dodge the falling rocks.",
    duration: 35,
    springs: [
      { x: 130, y: 110 },
      { x: 400, y: 260 },
      { x: 670, y: 110 }
    ],
    trees: [
      { x: 130, y: 410 },
      { x: 310, y: 410 },
      { x: 490, y: 410 },
      { x: 670, y: 410 }
    ],
    blockers: [
      { x: 230, y: 150, w: 28, h: 75, vx: 0, vy: 155 },
      { x: 540, y: 280, w: 28, h: 75, vx: 0, vy: -155 }
    ]
  },
  {
    name: "Level 4: Windy Valley",
    subtitle: "Fast blockers! Restore 3 springs and plant 5 trees.",
    duration: 36,
    springs: [
      { x: 120, y: 260 },
      { x: 400, y: 100 },
      { x: 680, y: 260 }
    ],
    trees: [
      { x: 150, y: 110 },
      { x: 650, y: 110 },
      { x: 150, y: 410 },
      { x: 400, y: 410 },
      { x: 650, y: 410 }
    ],
    blockers: [
      { x: 250, y: 180, w: 75, h: 24, vx: 175, vy: 0 },
      { x: 470, y: 330, w: 75, h: 24, vx: -175, vy: 0 },
      { x: 386, y: 160, w: 26, h: 70, vx: 0, vy: 165 }
    ]
  },
  {
    name: "Level 5: Scorched Ridge",
    subtitle: "4 springs, 5 trees, and 4 moving blockers!",
    duration: 38,
    springs: [
      { x: 120, y: 110 },
      { x: 680, y: 110 },
      { x: 120, y: 410 },
      { x: 680, y: 410 }
    ],
    trees: [
      { x: 400, y: 95 },
      { x: 250, y: 260 },
      { x: 550, y: 260 },
      { x: 250, y: 410 },
      { x: 550, y: 410 }
    ],
    blockers: [
      { x: 200, y: 170, w: 80, h: 24, vx: 185, vy: 0 },
      { x: 520, y: 340, w: 80, h: 24, vx: -185, vy: 0 },
      { x: 180, y: 210, w: 24, h: 70, vx: 0, vy: 175 },
      { x: 596, y: 210, w: 24, h: 70, vx: 0, vy: -175 }
    ]
  },
  {
    name: "Level 6: Heart of the Forest",
    subtitle: "Final challenge! Restore 4 springs and plant 6 trees!",
    duration: 42,
    springs: [
      { x: 115, y: 100 },
      { x: 685, y: 100 },
      { x: 115, y: 420 },
      { x: 685, y: 420 }
    ],
    trees: [
      { x: 280, y: 100 },
      { x: 520, y: 100 },
      { x: 180, y: 260 },
      { x: 620, y: 260 },
      { x: 280, y: 420 },
      { x: 520, y: 420 }
    ],
    blockers: [
      { x: 240, y: 170, w: 85, h: 24, vx: 200, vy: 0 },
      { x: 475, y: 330, w: 85, h: 24, vx: -200, vy: 0 },
      { x: 300, y: 140, w: 24, h: 75, vx: 0, vy: 190 },
      { x: 476, y: 290, w: 24, h: 75, vx: 0, vy: -190 }
    ]
  }
];

let state = "start"; // start, playing, paused, level_win, game_win, game_over
let currentLevelIndex = 0;
let score = 0;
let bestScore = Number(localStorage.getItem("forestGuardianBestScore") || 0);
let lives = 3;
let timeLeft = 0;
let invulnTimer = 0;

let player = { x: 400, y: 260, r: 15, speed: 240 };
let springs = [];
let trees = [];
let blockers = [];
const keys = {};

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    e.preventDefault();
  }
  if ((key === "enter" || key === " ") && state !== "playing") {
    btnAction.click();
  }
  if (key === "r" && state === "playing") {
    btnRestart.click();
  }
  if (key === "p" && (state === "playing" || state === "paused")) {
    if (state === "playing") {
      state = "paused";
      showOverlay("Game Paused", "Take a breath!", "Press P or click Resume to keep protecting the forest.", "Resume");
    } else {
      state = "playing";
      overlay.classList.add("hidden");
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

btnRestart.addEventListener("click", () => {
  if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
  }
  startLevel(currentLevelIndex);
});

btnAction.addEventListener("click", () => {
  if (state === "paused") {
    state = "playing";
    overlay.classList.add("hidden");
  } else if (state === "start") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  } else if (state === "level_win") {
    currentLevelIndex++;
    startLevel(currentLevelIndex);
  } else if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  }
});

function startLevel(idx) {
  const cfg = LEVELS[idx];
  state = "playing";
  timeLeft = cfg.duration;
  invulnTimer = 1.0;

  player = { x: 400, y: 260, r: 15, speed: 240 };
  springs = cfg.springs.map((s) => ({ x: s.x, y: s.y, r: 18, restored: false }));
  trees = cfg.trees.map((t) => ({ x: t.x, y: t.y, r: 18, planted: false }));
  blockers = cfg.blockers.map((b) => ({ ...b }));

  overlay.classList.add("hidden");
  updateHUD();
}

function saveBestScore() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("forestGuardianBestScore", String(bestScore));
  }
}

function showOverlay(title, subtitle, instructions, buttonText) {
  overlayTitle.textContent = title;
  overlaySubtitle.textContent = subtitle;
  overlayInstructions.innerHTML = instructions;
  btnAction.textContent = buttonText;
  overlay.classList.remove("hidden");
}

function circleRectCollide(cx, cy, cr, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function update(dt) {
  if (state !== "playing") return;

  const cfg = LEVELS[currentLevelIndex];

  // Countdown timer (only if duration > 0)
  if (cfg.duration > 0) {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      state = "game_over";
      saveBestScore();
      showOverlay(
        "Time Ran Out!",
        `Score: ${score} (Best: ${bestScore})`,
        "You ran out of time before restoring the forest. Try again!",
        "Try Again"
      );
      updateHUD();
      return;
    }
  }

  if (invulnTimer > 0) invulnTimer -= dt;

  // Player aura
  const pGrad = ctx.createRadialGradient(player.x, player.y, 4, player.x, player.y, 55);
  pGrad.addColorStop(0, "rgba(253, 224, 71, 0.25)");
  pGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 55, 0, Math.PI * 2);
  ctx.fill();

  // Player movement
  let mx = 0;
  let my = 0;
  if (keys["w"] || keys["arrowup"]) my -= 1;
  if (keys["s"] || keys["arrowdown"]) my += 1;
  if (keys["a"] || keys["arrowleft"]) mx -= 1;
  if (keys["d"] || keys["arrowright"]) mx += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    player.x += (mx / len) * player.speed * dt;
    player.y += (my / len) * player.speed * dt;
    player.x = Math.max(player.r + 14, Math.min(W - player.r - 14, player.x));
    player.y = Math.max(player.r + 14, Math.min(H - player.r - 14, player.y));
  }

  // Restore water springs
  for (const s of springs) {
    if (!s.restored && Math.hypot(player.x - s.x, player.y - s.y) < player.r + s.r) {
      s.restored = true;
      score += 50;
    }
  }

  // Plant trees
  for (const t of trees) {
    if (!t.planted && Math.hypot(player.x - t.x, player.y - t.y) < player.r + t.r) {
      t.planted = true;
      score += 50;
    }
  }

  // Moving blockers
  for (const b of blockers) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < 16 || b.x + b.w > W - 16) {
      b.vx *= -1;
      b.x = Math.max(16, Math.min(W - 16 - b.w, b.x));
    }
    if (b.y < 16 || b.y + b.h > H - 16) {
      b.vy *= -1;
      b.y = Math.max(16, Math.min(H - 16 - b.h, b.y));
    }

    if (invulnTimer <= 0 && circleRectCollide(player.x, player.y, player.r, b)) {
      lives -= 1;
      invulnTimer = 1.4;
      if (lives <= 0) {
        state = "game_over";
        if (score > bestScore) {
          bestScore = score;
          localStorage.setItem("forestGuardianBestScore", String(bestScore));
        }
        showOverlay(
          "Defeated by Forest Hazards!",
          `Final Score: ${score} (Best: ${bestScore})`,
          "You lost all your lives. Click below to try again from Level 1.",
          "Try Again"
        );
        updateHUD();
        return;
      }
    }
  }

  // Check win condition
  const allWater = springs.every((s) => s.restored);
  const allTrees = trees.every((t) => t.planted);
  if (allWater && allTrees) {
    score += 120 * (currentLevelIndex + 1);
    if (currentLevelIndex + 1 >= LEVELS.length) {
      state = "game_win";
      saveBestScore();
      showOverlay(
        "Forest Saved!",
        `Final Score: ${score} (Best: ${bestScore})`,
        "Amazing! You restored all water springs and planted every tree across all 6 levels.",
        "Play Again"
      );
    } else {
      state = "level_win";
      const nextCfg = LEVELS[currentLevelIndex + 1];
      showOverlay(
        "Area Restored!",
        `Next: ${nextCfg.name}`,
        nextCfg.subtitle,
        "Next Level"
      );
    }
  }

  updateHUD();
}

function updateHUD() {
  const plantedCount = trees.filter((t) => t.planted).length;
  const restoredCount = springs.filter((s) => s.restored).length;
  hudLevel.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  hudTrees.textContent = `${plantedCount} / ${trees.length}`;
  hudTrees.style.color = plantedCount === trees.length ? "#4ade80" : "#fef08a";
  hudWater.textContent = `${restoredCount} / ${springs.length}`;
  hudWater.style.color = restoredCount === springs.length ? "#38bdf8" : "#fef08a";
  hudTime.textContent = LEVELS[currentLevelIndex].duration > 0 ? `${Math.ceil(timeLeft)}s` : "No Limit";
  hudTime.classList.toggle("low-time", state === "playing" && LEVELS[currentLevelIndex].duration > 0 && timeLeft <= 8);
  hudLives.textContent = `${lives}`;
  hudScore.textContent = `${score}`;
}

function drawSprings() {
  for (const s of springs) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.restored ? "#38bdf8" : "#475569";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = s.restored ? "#bae6fd" : "#94a3b8";
    ctx.stroke();

    // Inner water ripple
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = s.restored ? "#e0f2fe" : "#64748b";
    ctx.fill();
  }
}

function drawTrees() {
  for (const t of trees) {
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fillStyle = t.planted ? "#22c55e" : "#78350f";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = t.planted ? "#bbf7d0" : "#b45309";
    ctx.stroke();

    if (t.planted) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "#dcfce7";
      ctx.fill();
    }
  }
}

function drawBlockers() {
  for (const b of blockers) {
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
  }
}

function drawPlayer() {
  // Player aura
  const pGrad = ctx.createRadialGradient(player.x, player.y, 4, player.x, player.y, 55);
  pGrad.addColorStop(0, "rgba(253, 224, 71, 0.25)");
  pGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 55, 0, Math.PI * 2);
  ctx.fill();

  if (invulnTimer <= 0 || Math.floor(invulnTimer * 10) % 2 === 0) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fef9c3";
    ctx.stroke();
  }
}

function draw() {
  // Forest ground
  ctx.fillStyle = "#0e2215";
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.strokeStyle = "#153220";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Border
  ctx.strokeStyle = "#265438";
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  // Water springs
  drawSprings();

  // Tree spots
  drawTrees();

  // Moving blockers
  drawBlockers();

  // Player aura
  const pGrad = ctx.createRadialGradient(player.x, player.y, 4, player.x, player.y, 55);
  pGrad.addColorStop(0, "rgba(253, 224, 71, 0.25)");
  pGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 55, 0, Math.PI * 2);
  ctx.fill();

  // Player
  if (invulnTimer <= 0 || Math.floor(invulnTimer * 10) % 2 === 0) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fef9c3";
    ctx.stroke();
  }

  // Level banner
  ctx.fillStyle = "rgba(6, 18, 11, 0.75)";
  ctx.fillRect(14, 14, 270, 28);
  ctx.fillStyle = "#86efac";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText(LEVELS[currentLevelIndex].name, 22, 33);
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);

if (bestScore > 0) {
  overlaySubtitle.textContent = `Protect the forest by restoring water and planting trees! (Best: ${bestScore})`;
}
}

requestAnimationFrame(loop);

if (bestScore > 0) {
  overlaySubtitle.textContent = `Protect the forest by restoring water and planting trees! (Best: ${bestScore})`;
}
