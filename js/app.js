
const MODE = {
  hard: false,
  lives: 3,
  hints: 3,
  skips: 1,
  puzzleSize: 3, 
  puzzleImage: "./assets/img/nosotros.jpeg",
  hardTimerSeconds: 12
};


const QUESTIONS = [
  // NIVEL 1
  {
    level: 1,
    text: "¿Dónde nos conocimos?",
    answers: ["En mi casa cuando estábamos haciendo un trabajo", "En la escuela (en el salón)", "En una fiesta con amigos", "En una cafetería"],
    correct: 0,
    hint: "Pista: hubo tarea de por medio 😅"
  },
  {
    level: 1,
    text: "¿En qué fecha nos hicimos novios?",
    answers: ["10/12/21", "12/10/21", "10/11/21", "11/10/21"],
    correct: 0,
    hint: "Pista: formato día/mes/año 😉"
  },
  {
    level: 1,
    text: "¿Cuántos años llevamos juntos?",
    answers: ["2 años", "3 años", "4 años", "5 años"],
    correct: 2,
    hint: "Pista: ya es bastante… 💘"
  },
  {
    level: 1,
    text: "¿Qué color es mi favorito?",
    answers: ["Azul", "Verde", "Rojo", "Morado"],
    correct: 1,
    hint: "Pista: naturaleza 🌿"
  },

  // NIVEL 2
  {
    level: 2,
    text: "¿Qué flor es mi favorita?",
    answers: ["Rosas", "Tulipanes", "Girasoles", "Orquídeas"],
    correct: 2,
    hint: "Pista: amarilla y gigante ☀️"
  },
  {
    level: 2,
    text: "¿Cómo se llama mi primera mascota?",
    answers: ["Moti", "Moty", "Mochi", "Moby"],
    correct: 1,
    hint: "Pista: suena igual, pero se escribe distinto 😈"
  },
  {
    level: 2,
    text: "¿Qué es lo que más me gusta hacer en mi tiempo libre?",
    answers: ["Escuchar música", "Ver videos", "Dormir", "Las tres 😌"],
    correct: 3,
    hint: "Pista: Tú debes saber😌"
  },
  {
    level: 2,
    text: "¿Qué comida/antojo me gusta más contigo?",
    answers: ["Tacos", "Pizza", "Sushi", "Postre/dulce"],
    correct: 1,
    hint: "Pista: redonda, deliciosa y peligrosa 🤤"
  },

  // NIVEL 3
  {
    level: 3,
    text: "Modo difícil 😈: ¿Cuál es MI combo perfecto un día libre?",
    answers: ["Solo dormir", "Escuchar música + ver videos + dormir", "Salir todo el día", "Ir al gym sin música"],
    correct: 1,
    hint: "Pista: es mi plan top 🔥"
  },
  {
    level: 3,
    text: "Última antes del rompecabezas: ¿Qué me gana siempre? 😌",
    answers: ["Un cumplido bien específico", "Un abrazo largo", "Una pizza sorpresa", "Todas las anteriores 💘"],
    correct: 3,
    hint: "Pista: obvio todas 😌"
  },
];

// Castigos “divertidos”
const PUNISHMENTS = [
  "Reto: mándame un audio diciendo “Te extraño” con voz dramática 🎭",
  "Reto: escribe “Soy oficialmente fan de ti” 😌",
  "Reto: dime 3 cosas que te gustan de mí (sin repetir) 💞",
  "Castigo: la próxima pregunta tendrá 2 segundos menos 😈",
  "Castigo: pierdes tu racha (ouch 💔) y yo gano un punto imaginario 😎",
  "Reto: elige: (A) apodo bonito / (B) cumplido súper específico ✨"
];

// ===========================
// ELEMENTOS
// ===========================
const screens = {
  intro: document.getElementById("screenIntro"),
  quiz: document.getElementById("screenQuiz"),
  puzzle: document.getElementById("screenPuzzle"),
  final: document.getElementById("screenFinal"),
};

const btnStart = document.getElementById("btnStart");
const btnHard = document.getElementById("btnHard");

const pillLevel = document.getElementById("pillLevel");
const pillScore = document.getElementById("pillScore");
const pillLives = document.getElementById("pillLives");
const pillStreak = document.getElementById("pillStreak");
const pillTimer = document.getElementById("pillTimer");

const progressBar = document.getElementById("progressBar");
const badgeLevel = document.getElementById("badgeLevel");
const badgeQ = document.getElementById("badgeQ");
const questionText = document.getElementById("questionText");
const answersEl = document.getElementById("answers");
const comboText = document.getElementById("comboText");

const btnHint = document.getElementById("btnHint");
const hintCount = document.getElementById("hintCount");
const btnSkip = document.getElementById("btnSkip");
const skipCount = document.getElementById("skipCount");

const puzzleBoard = document.getElementById("puzzleBoard");
const puzzleStats = document.getElementById("puzzleStats");
const btnPuzzleReset = document.getElementById("btnPuzzleReset");
const btnPuzzleGiveUp = document.getElementById("btnPuzzleGiveUp");

const btnYes = document.getElementById("btnYes");
const btnNo = document.getElementById("btnNo");

// ===========================
// AUDIO (opcional)
// ===========================
const SFX = {
  click: safeHowl("./assets/audio/click.mp3", 0.4),
  correct: safeHowl("./assets/audio/correct.mp3", 0.55),
  wrong: safeHowl("./assets/audio/wrong.mp3", 0.55),
  levelup: safeHowl("./assets/audio/levelup.mp3", 0.55),
  win: safeHowl("./assets/audio/win.mp3", 0.6)
};

function safeHowl(src, volume){
  try{
    return new Howl({ src:[src], volume, preload:true });
  }catch{
    return null;
  }
}
function playSfx(key){
  const h = SFX[key];
  if (!h) return;
  try{ h.play(); }catch{}
}

// ===========================
// ESTADO DEL JUEGO
// ===========================
const state = {
  index: 0,
  score: 0,
  lives: MODE.lives,
  hints: MODE.hints,
  skips: MODE.skips,
  streak: 0,
  level: 1,
  achievements: new Set(),
  hardTimer: null,
  timeLeft: MODE.hardTimerSeconds,
  hardPenalty: 0,
};

// ===========================
// UI HELPERS
// ===========================
function showScreen(name){
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");

  gsap.fromTo(`.screen.active .card`,
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" }
  );
}

function updateHUD(){
  pillLevel.textContent = `Nivel: ${state.level}`;
  pillScore.textContent = `Puntos: ${Math.floor(state.score)}`;
  pillLives.textContent = `Vidas: ${state.lives}`;
  pillStreak.textContent = `Racha: ${state.streak}`;

  hintCount.textContent = state.hints;
  skipCount.textContent = state.skips;
}

function levelLabel(level){
  if (level === 1) return "Nivel 1: Recuerdos";
  if (level === 2) return "Nivel 2: Detalles peligrosos";
  return "Nivel 3: Prueba final";
}

function calcLevelByIndex(i){
  if (i <= 3) return 1;
  if (i <= 7) return 2;
  return 3;
}

function confettiBoom(strength=1){
  const particleCount = Math.floor(110 * strength);
  confetti({ particleCount, spread: 70, origin: { y: 0.7 } });
}

function comboMultiplier(){
  if (state.streak >= 4) return 1.6;
  if (state.streak === 3) return 1.4;
  if (state.streak === 2) return 1.2;
  return 1.0;
}

function renderComboText(){
  const s = state.streak;
  if (s >= 4) comboText.textContent = `🔥 FUEGO! x${comboMultiplier().toFixed(1)}`;
  else if (s === 3) comboText.textContent = `⚡ Combo x${comboMultiplier().toFixed(1)}`;
  else if (s === 2) comboText.textContent = `✨ Combo x${comboMultiplier().toFixed(1)}`;
  else comboText.textContent = "";
}

function setProgress(){
  const pct = ((state.index) / QUESTIONS.length) * 100;
  progressBar.style.width = `${pct}%`;
  badgeQ.textContent = `Pregunta ${Math.min(state.index+1, QUESTIONS.length)}/${QUESTIONS.length}`;
  badgeLevel.textContent = levelLabel(state.level);
}

function unlockAchievement(key, title, desc){
  if (state.achievements.has(key)) return;
  state.achievements.add(key);

  playSfx("levelup");
  Swal.fire({
    title: `🏆 Logro desbloqueado: ${title}`,
    text: desc,
    background: "#0b0912",
    color: "#fff",
    confirmButtonText: "🔥 Nice",
    confirmButtonColor: "#8b5cff",
  });

  confettiBoom(0.8);
}

// ===========================
// TIMER (modo difícil)
// ===========================
function startHardTimer(){
  if (!MODE.hard) return;
  stopHardTimer();

  state.timeLeft = Math.max(5, MODE.hardTimerSeconds - state.hardPenalty);
  pillTimer.style.display = "inline-flex";
  pillTimer.textContent = `⏳ ${String(state.timeLeft).padStart(2,"0")}`;

  state.hardTimer = setInterval(() => {
    state.timeLeft--;
    pillTimer.textContent = `⏳ ${String(Math.max(0,state.timeLeft)).padStart(2,"0")}`;

    if (state.timeLeft <= 0){
      stopHardTimer();
      forceFailByTimeout();
    }
  }, 1000);
}

function stopHardTimer(){
  if (state.hardTimer){
    clearInterval(state.hardTimer);
    state.hardTimer = null;
  }
  if (!MODE.hard) pillTimer.style.display = "none";
}

async function forceFailByTimeout(){
  await Swal.fire({
    title: "⏰ Se acabó el tiempo",
    text: "Uy… esa cuenta como incorrecta 😈",
    icon: "warning",
    background: "#0b0912",
    color: "#fff",
    confirmButtonColor: "#ff4fd8"
  });
  applyWrongAnswer();
  nextQuestion();
}

// ===========================
// QUIZ FLOW
// ===========================
function loadQuestion(){
  state.level = calcLevelByIndex(state.index);
  updateHUD();
  setProgress();
  renderComboText();

  const q = QUESTIONS[state.index];
  questionText.textContent = q.text;

  answersEl.innerHTML = "";
  q.answers.forEach((ans, i) => {
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.textContent = ans;
    btn.addEventListener("click", () => handleAnswer(i, btn));
    answersEl.appendChild(btn);
  });

  gsap.fromTo("#questionText", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 });
  gsap.fromTo(".answer", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, stagger: 0.05 });

  startHardTimer();
}

async function handleAnswer(choiceIndex, btn){
  stopHardTimer();
  playSfx("click");

  const q = QUESTIONS[state.index];
  const isCorrect = choiceIndex === q.correct;

  Array.from(document.querySelectorAll(".answer")).forEach(b => b.disabled = true);

  if (isCorrect){
    btn.classList.add("correct");
    await onCorrect();
  }else{
    btn.classList.add("wrong");
    const correctBtn = answersEl.children[q.correct];
    if (correctBtn) correctBtn.classList.add("correct");
    await onWrong();
  }

  nextQuestion();
}

async function onCorrect(){
  state.streak++;
  const mult = comboMultiplier();
  const base = 100;
  const bonus = Math.round((base * mult) - base);

  state.score += base * mult;

  if (state.streak === 2) unlockAchievement("combo2", "Combo x2", "Dos aciertos seguidos 😏");
  if (state.streak === 3) unlockAchievement("combo3", "Modo Rápido", "Tres aciertos seguidos 🔥");
  if (state.streak === 4) unlockAchievement("combo4", "Fuego Real", "Cuatro aciertos seguidos 🧨");

  playSfx("correct");
  confettiBoom(mult);

  await Swal.fire({
    title: "✅ Correcto!",
    html: `+${Math.floor(base*mult)} puntos ${bonus ? `<br><small>(bonus por combo: +${bonus})</small>` : ""}`,
    icon: "success",
    background: "#0b0912",
    color: "#fff",
    confirmButtonText: "Siguiente 😈",
    confirmButtonColor: "#8b5cff"
  });

  updateHUD();
}

async function onWrong(){
  applyWrongAnswer();
  playSfx("wrong");

  const punishment = PUNISHMENTS[Math.floor(Math.random()*PUNISHMENTS.length)];

  await Swal.fire({
    title: "❌ Incorrecto",
    html: `<div style="line-height:1.5">
      <div>Perdiste 1 vida 💔</div>
      <div style="margin-top:10px; opacity:.9"><b>Castigo:</b> ${punishment}</div>
    </div>`,
    icon: "error",
    background: "#0b0912",
    color: "#fff",
    confirmButtonText: "Ok… 😳",
    confirmButtonColor: "#ff4fd8"
  });

  updateHUD();
}

function applyWrongAnswer(){
  state.lives--;
  state.streak = 0;
  renderComboText();

  const p = PUNISHMENTS[Math.floor(Math.random()*PUNISHMENTS.length)];
  if (p.includes("2 segundos menos")) state.hardPenalty += 2;

  if (state.lives <= 0){
    gameOver();
  }
}

async function gameOver(){
  stopHardTimer();
  await Swal.fire({
    title: "💀 Game Over",
    text: "Te quedaste sin vidas… pero puedes intentar otra vez 😈",
    icon: "warning",
    background: "#0b0912",
    color: "#fff",
    confirmButtonText: "Reiniciar",
    confirmButtonColor: "#8b5cff"
  });

  resetGame();
  showScreen("intro");
}

function nextQuestion(){
  state.index++;

  if (state.index >= QUESTIONS.length){
    stopHardTimer();
    if (state.lives === MODE.lives){
      unlockAchievement("noDamage", "Sin Daño", "Terminaste el quiz sin perder vidas 😳");
    }
    showScreen("puzzle");
    startPuzzle();
    return;
  }

  const newLevel = calcLevelByIndex(state.index);
  if (newLevel !== state.level){
    state.level = newLevel;
    playSfx("levelup");
    Swal.fire({
      title: "⬆️ Nivel nuevo",
      text: levelLabel(state.level),
      icon: "info",
      background: "#0b0912",
      color: "#fff",
      confirmButtonColor: "#8b5cff"
    }).then(loadQuestion);
    return;
  }

  loadQuestion();
}

function resetGame(){
  state.index = 0;
  state.score = 0;
  state.lives = MODE.lives;
  state.hints = MODE.hints;
  state.skips = MODE.skips;
  state.streak = 0;
  state.level = 1;
  state.achievements = new Set();
  state.hardPenalty = 0;
  updateHUD();
  setProgress();
  renderComboText();
}

// ===========================
// PISTAS Y SALTOS
// ===========================
btnHint.addEventListener("click", async () => {
  if (state.hints <= 0) return;

  state.hints--;
  updateHUD();

  const q = QUESTIONS[state.index];
  await Swal.fire({
    title: "💡 Pista",
    text: q.hint || "No hay pista para esta 😈",
    icon: "question",
    background: "#0b0912",
    color: "#fff",
    confirmButtonColor: "#ffd16a"
  });

  unlockAchievement("usedHint", "Con Pistas", "Usaste una pista (vale, pero te vi 👀)");
});

btnSkip.addEventListener("click", async () => {
  if (state.skips <= 0) return;

  state.skips--;
  updateHUD();

  stopHardTimer();
  state.streak = 0;
  renderComboText();

  await Swal.fire({
    title: "⏭️ Saltaste la pregunta",
    text: "No pasa nada… pero yo me acuerdo 😌",
    icon: "info",
    background: "#0b0912",
    color: "#fff",
    confirmButtonColor: "#8b5cff"
  });

  nextQuestion();
});

// ===========================
// INTRO CONTROLS
// ===========================
btnHard.addEventListener("click", () => {
  MODE.hard = !MODE.hard;
  btnHard.textContent = MODE.hard ? "Modo Difícil 🔥 (ON)" : "Modo Difícil 🔥 (OFF)";

  Swal.fire({
    title: MODE.hard ? "🔥 Modo Difícil ACTIVADO" : "😌 Modo Difícil DESACTIVADO",
    text: MODE.hard ? "Timer + castigos con penalización real 😈" : "Más relax (pero igual intenso 💘)",
    background: "#0b0912",
    color: "#fff",
    confirmButtonColor: MODE.hard ? "#ff4fd8" : "#8b5cff"
  });
});

btnStart.addEventListener("click", () => {
  playSfx("click");
  resetGame();
  showScreen("quiz");
  loadQuestion();
});

// ===========================
// PUZZLE (Rompecabezas)
// ===========================
let puzzle = {
  size: MODE.puzzleSize,
  moves: 0,
  timer: null,
  seconds: 0,
  draggingIndex: null
};

btnPuzzleReset.addEventListener("click", () => {
  playSfx("click");
  mixPuzzle(true);
});

btnPuzzleGiveUp.addEventListener("click", async () => {
  playSfx("click");
  await Swal.fire({
    title: "😅 Pista del rompecabezas",
    text: "Empieza por las esquinas y luego los bordes 😈",
    icon: "info",
    background: "#0b0912",
    color: "#fff",
    confirmButtonColor: "#ffd16a"
  });
});

function startPuzzle(){
  puzzle.size = MODE.puzzleSize;
  puzzle.moves = 0;
  puzzle.seconds = 0;
  updatePuzzleStats();

  setupPuzzleGrid();
  mixPuzzle(false);
  startPuzzleTimer();
}

function setupPuzzleGrid(){
  puzzleBoard.innerHTML = "";
  puzzleBoard.style.gridTemplateColumns = `repeat(${puzzle.size}, 1fr)`;
  puzzleBoard.style.gridTemplateRows = `repeat(${puzzle.size}, 1fr)`;

  const total = puzzle.size * puzzle.size;
  const tiles = [];

  for (let i=0; i<total; i++){
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.draggable = true;
    tile.dataset.pos = String(i);
    tile.dataset.i = String(i+1);

    const x = (i % puzzle.size);
    const y = Math.floor(i / puzzle.size);
    tile.style.backgroundImage = `url('${MODE.puzzleImage}')`;
    tile.style.backgroundSize = `${puzzle.size*100}% ${puzzle.size*100}%`;
    tile.style.backgroundPosition = `${(x/(puzzle.size-1))*100}% ${(y/(puzzle.size-1))*100}%`;

    tile.addEventListener("dragstart", (e) => {
      puzzle.draggingIndex = tiles.indexOf(tile);
      tile.style.filter = "brightness(1.15)";
      e.dataTransfer.setData("text/plain", "tile");
    });
    tile.addEventListener("dragend", () => {
      tile.style.filter = "";
      puzzle.draggingIndex = null;
    });

    tile.addEventListener("dragover", (e) => e.preventDefault());
    tile.addEventListener("drop", (e) => {
      e.preventDefault();
      const targetIndex = tiles.indexOf(tile);
      if (puzzle.draggingIndex === null) return;
      if (targetIndex === puzzle.draggingIndex) return;

      swapTiles(tiles, puzzle.draggingIndex, targetIndex);
      puzzle.moves++;
      updatePuzzleStats();

      if (isPuzzleSolved(tiles)){
        finishPuzzle();
      }
    });

    tiles.push(tile);
  }

  tiles.forEach(t => puzzleBoard.appendChild(t));
  puzzle._tiles = tiles;
}

function mixPuzzle(announce){
  const tiles = puzzle._tiles;
  if (!tiles || tiles.length === 0) return;

  puzzle.moves = 0;
  updatePuzzleStats();

  for (let i = tiles.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    swapTiles(tiles, i, j);
  }

  if (isPuzzleSolved(tiles)) swapTiles(tiles, 0, 1);

  if (announce){
    Swal.fire({
      title: "🔄 Mezclado",
      text: "A ver ahora… 👀",
      background: "#0b0912",
      color: "#fff",
      confirmButtonColor: "#8b5cff"
    });
  }
}

function swapTiles(tiles, a, b){
  const tmp = tiles[a];
  tiles[a] = tiles[b];
  tiles[b] = tmp;

  puzzleBoard.innerHTML = "";
  tiles.forEach(t => puzzleBoard.appendChild(t));
}

function isPuzzleSolved(tiles){
  for (let i=0; i<tiles.length; i++){
    if (Number(tiles[i].dataset.pos) !== i) return false;
  }
  return true;
}

function startPuzzleTimer(){
  stopPuzzleTimer();
  puzzle.timer = setInterval(() => {
    puzzle.seconds++;
    updatePuzzleStats();
  }, 1000);
}

function stopPuzzleTimer(){
  if (puzzle.timer){
    clearInterval(puzzle.timer);
    puzzle.timer = null;
  }
}

function updatePuzzleStats(){
  const mm = String(Math.floor(puzzle.seconds / 60)).padStart(2,"0");
  const ss = String(puzzle.seconds % 60).padStart(2,"0");
  puzzleStats.textContent = `Movimientos: ${puzzle.moves} · ⏳ ${mm}:${ss}`;
}

async function finishPuzzle(){
  stopPuzzleTimer();

  if (puzzle.seconds <= 45) unlockAchievement("puzzleFast", "Rompecabezas Master", "Lo armaste rapidísimo 😳");
  unlockAchievement("puzzleDone", "Recuerdo Completo", "Armaste nuestra foto 💘");

  playSfx("win");
  confettiBoom(2);

  await Swal.fire({
    title: "💘 ¡Perfecto!",
    text: "Listo… ahora sí viene lo importante 😈",
    icon: "success",
    background: "#0b0912",
    color: "#fff",
    confirmButtonText: "Continuar…",
    confirmButtonColor: "#ff4fd8"
  });

  showScreen("final");
  setupFinalScene();
}

// ===========================
// FINAL
// ===========================
function setupFinalScene(){
  gsap.fromTo(".finalQuestion", { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease:"back.out(1.6)" });

  btnNo.addEventListener("mouseenter", evadeNoButton);
  btnNo.addEventListener("click", (e) => {
    e.preventDefault();
    evadeNoButton();
  });

  btnYes.addEventListener("click", async () => {
    playSfx("win");
    confettiBoom(3);

    const msg = `Sabía que dirías que sí 😌💘\n\nPuntos: ${Math.floor(state.score)} · Vidas: ${state.lives}`;
    await Swal.fire({
      title: "💝 YAAAAY",
      text: msg,
      icon: "success",
      background: "#0b0912",
      color: "#fff",
      confirmButtonText: "Te quiero 💘",
      confirmButtonColor: "#8b5cff"
    });

    Swal.fire({
      title: "🎉 Certificado Oficial",
      html: `<div style="line-height:1.6">
        <b>Declaración:</b> Acepto ser tu San Valentín 💘<br>
        <b>Fecha:</b> ${new Date().toLocaleDateString()}<br>
        <b>Firmado:</b> (Tu novio) 😎
      </div>`,
      background: "#0b0912",
      color: "#fff",
      confirmButtonText: "Ok 💞",
      confirmButtonColor: "#ff4fd8"
    });

    unlockAchievement("finalYes", "El Sí", "Aceptó 😭💘");
  });
}

function evadeNoButton(){
  const card = document.querySelector(".finale");
  const rect = card.getBoundingClientRect();

  const maxX = rect.width - 140;
  const maxY = rect.height - 80;

  const x = Math.random() * maxX;
  const y = Math.random() * maxY;

  btnNo.style.position = "absolute";
  btnNo.style.left = `${x}px`;
  btnNo.style.top = `${y}px`;

  gsap.fromTo(btnNo, { scale: 0.9 }, { scale: 1, duration: 0.18, ease:"power2.out" });
}

// ===========================
// INIT
// ===========================
(function init(){
  showScreen("intro");
  updateHUD();

  gsap.fromTo(".topbar", { y:-10, opacity:0 }, { y:0, opacity:1, duration:0.6, ease:"power2.out" });
  gsap.fromTo("#screenIntro .card", { y: 18, opacity:0 }, { y:0, opacity:1, duration:0.7, ease:"power2.out" });
  gsap.to(".dot", { scale: 1.35, repeat:-1, yoyo:true, duration:0.9, ease:"sine.inOut" });
})();