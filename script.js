const startBtn = document.getElementById("startBtn");
const gameArea = document.getElementById("gameArea");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const highscoreEl = document.getElementById("highscore");
const difficultySelect = document.getElementById("difficulty");
const durationSelect = document.getElementById("gameDuration");
const themeSelect = document.getElementById("themeSelect");
const themeBtn = document.getElementById("toggleThemeBtn");
const resetBtn = document.getElementById("resetBtn");
const restartBtn = document.getElementById("restartBtn");
const restartContainer = document.getElementById("restartContainer");
const pauseBtn = document.getElementById("pauseBtn");

const modal = document.getElementById("modal");
const modalMessage = document.getElementById("modalMessage");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const twitterShareBtn = document.getElementById("twitterShareBtn");

let score = 0;
let timeLeft = 30;
let gameInterval;
let countdownInterval;
let spawnRate = 800;
let lifetime = 800;
let isPaused = false;

window.addEventListener("load", () => {
  const savedHighscore = localStorage.getItem("highscore");
  if (savedHighscore) highscoreEl.textContent = savedHighscore;

  const topScores = JSON.parse(localStorage.getItem("topScores")) || [];
  renderTopScores(topScores);

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    document.body.className = "theme-" + savedTheme;
    themeSelect.value = savedTheme;
  }

  const savedDarkMode = localStorage.getItem("darkMode");
  if (savedDarkMode === "true") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Açık Mod";
  }
});

modalCloseBtn.addEventListener("click", () => {
  modal.style.display = "none";
});

twitterShareBtn.addEventListener("click", () => {
  const tweetText = encodeURIComponent(`Ben ${score} puan aldım! Sen de tıklama oyunu oynayıp skorunu paylaş! #TıklamaOyunu`);
  const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;
  window.open(tweetUrl, '_blank');
});

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeBtn.textContent = isDark ? "☀️ Açık Mod" : "🌙 Karanlık Mod";
  localStorage.setItem("darkMode", isDark);
});

themeSelect.addEventListener("change", () => {
  const selectedTheme = themeSelect.value;
  document.body.className = "theme-" + selectedTheme;
  localStorage.setItem("theme", selectedTheme);
});

resetBtn.addEventListener("click", resetGame);

restartBtn.addEventListener("click", () => {
  restartContainer.style.display = "none";
  startGame();
});

startBtn.addEventListener("click", startGame);

pauseBtn.addEventListener("click", () => {
  if (!isPaused) {
    clearInterval(gameInterval);
    clearInterval(countdownInterval);
    isPaused = true;
    pauseBtn.textContent = "▶️ Devam Et";
  } else {
    resumeGame();
    isPaused = false;
    pauseBtn.textContent = "⏸️ Durdur";
  }
});

function startGame() {
  score = 0;
  const selectedDuration = durationSelect.value;

  if (selectedDuration === "infinite") {
    timeLeft = Infinity;
    timeEl.textContent = "∞";
  } else {
    timeLeft = parseInt(selectedDuration);
    timeEl.textContent = timeLeft;
  }

  scoreEl.textContent = score;
  startBtn.disabled = true;
  restartContainer.style.display = "none";
  pauseBtn.style.display = "inline-block";
  pauseBtn.textContent = "⏸️ Durdur";
  isPaused = false;

  const difficulty = difficultySelect.value;
  switch (difficulty) {
    case "easy":
      spawnRate = 1000;
      lifetime = 1000;
      break;
    case "medium":
      spawnRate = 800;
      lifetime = 800;
      break;
    case "hard":
      spawnRate = 600;
      lifetime = 600;
      break;
  }

  gameInterval = setInterval(spawnCircle, spawnRate);

  if (selectedDuration !== "infinite") {
    countdownInterval = setInterval(updateCountdown, 1000);
  } else {
    countdownInterval = setInterval(infiniteDifficultyIncrease, 5000);
  }
}

function updateCountdown() {
  timeLeft--;
  timeEl.textContent = timeLeft;

  if (timeLeft % 5 === 0 && timeLeft !== parseInt(durationSelect.value)) {
    if (spawnRate > 300) spawnRate -= 100;
    if (lifetime > 300) lifetime -= 100;
    restartGameInterval();
  }

  if (timeLeft <= 0) {
    endGame();
  }
}

function infiniteDifficultyIncrease() {
  if (spawnRate > 300) spawnRate -= 50;
  if (lifetime > 300) lifetime -= 50;
  restartGameInterval();
}

function spawnCircle() {
  const circle = document.createElement("div");
  circle.classList.add("circle");

  const x = Math.random() * (gameArea.clientWidth - 60);
  const y = Math.random() * (gameArea.clientHeight - 60);

  circle.style.left = `${x}px`;
  circle.style.top = `${y}px`;
  circle.style.backgroundColor = getRandomColor();

  circle.addEventListener("click", () => {
    score++;
    scoreEl.textContent = score;
    circle.remove();
  });

  gameArea.appendChild(circle);

  setTimeout(() => {
    if (circle.parentNode) {
      circle.remove();
    }
  }, lifetime);
}

function endGame() {
  clearInterval(gameInterval);
  clearInterval(countdownInterval);
  startBtn.disabled = false;
  pauseBtn.style.display = "none";
  gameArea.innerHTML = "";

  const savedHighscore = parseInt(localStorage.getItem("highscore") || 0);
  if (score > savedHighscore) {
    localStorage.setItem("highscore", score);
    highscoreEl.textContent = score;
  }

  updateTopScores(score);

  modalMessage.textContent =
    score > savedHighscore
      ? `Yeni rekor! 🏆 Skorun: ${score}`
      : `Skorun: ${score}`;
  modal.style.display = "flex";

  restartContainer.style.display = "block";
}

function resumeGame() {
  gameInterval = setInterval(spawnCircle, spawnRate);
  countdownInterval = setInterval(updateCountdown, 1000);
}

function restartGameInterval() {
  clearInterval(gameInterval);
  gameInterval = setInterval(spawnCircle, spawnRate);
}

function resetGame() {
  localStorage.removeItem("highscore");
  localStorage.removeItem("topScores");
  highscoreEl.textContent = "0";
  renderTopScores([]);
  alert("Skorlar ve ayarlar sıfırlandı.");
}

function getRandomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

function updateTopScores(newScore) {
  let topScores = JSON.parse(localStorage.getItem("topScores")) || [];
  topScores.push(newScore);
  topScores.sort((a, b) => b - a);
  topScores = topScores.slice(0, 5);
  localStorage.setItem("topScores", JSON.stringify(topScores));
  renderTopScores(topScores);
}

function renderTopScores(scores) {
  const listEl = document.getElementById("topScoresList");
  listEl.innerHTML = "";
  scores.forEach((s, index) => {
    const li = document.createElement("li");
    li.textContent = `${index + 1}. ${s} puan`;
    listEl.appendChild(li);
  });
}
