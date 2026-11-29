(() => {
  const TODAY = new Date().toISOString().slice(0, 10);
  const STORAGE_STREAK = "retodiario_streak";
  const STORAGE_PRO = "retodiario_pro";

  // Deterministic PRNG
  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let isPro = localStorage.getItem(STORAGE_PRO) === "JUEGO2026";

  // Streak management
  function getStreak() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_STREAK)) || { count: 0, lastDate: "" };
    } catch {
      return { count: 0, lastDate: "" };
    }
  }

  function updateStreakUI() {
    const s = getStreak();
    document.getElementById("streak-count").textContent = s.count;
  }

  function recordDailyWin() {
    const s = getStreak();
    if (s.lastDate === TODAY) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    s.count = s.lastDate === yesterday ? s.count + 1 : 1;
    s.lastDate = TODAY;
    localStorage.setItem(STORAGE_STREAK, JSON.stringify(s));
    updateStreakUI();
  }

  function updateProUI() {
    const modePill = document.getElementById("mode-pill");
    const wordleNewBtn = document.getElementById("wordle-new-btn");
    const proStatus = document.getElementById("pro-status");
    if (isPro) {
      modePill.textContent = "♾️ Modo Infinito";
      wordleNewBtn.style.display = "inline-flex";
      proStatus.textContent = "✅ Modo Infinito desbloqueado. ¡Juega sin límites!";
    }
  }

  // Share helper
  function shareWhatsApp(text) {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener");
  }

  function copyText(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.textContent;
      btn.textContent = "✅ ¡Copiado!";
      setTimeout(() => (btn.textContent = orig), 2000);
    });
  }

  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".game-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`panel-${btn.dataset.tab}`).classList.add("active");
    });
  });

  // Unlock Pro
  document.getElementById("unlock-btn").addEventListener("click", () => {
    const code = document.getElementById("license-input").value.trim().toUpperCase();
    const proStatus = document.getElementById("pro-status");
    if (code === "JUEGO2026") {
      isPro = true;
      localStorage.setItem(STORAGE_PRO, "JUEGO2026");
      updateProUI();
    } else {
      proStatus.textContent = "❌ Código inválido. Consigue tu licencia en Gumroad por 1,49 €.";
    }
  });

  // ================= JUEGO 1: WORDLE ESPAÑOL =================
  const WORDS = [
    "CASAS", "PERRO", "GATOS", "LIBRO", "PLAYA", "SOLAR", "MONTE", "FUEGO", "AGUAZ", "VIENTO".slice(0,5),
    "NOCHE", "TARDE", "VERDE", "AZULZ".slice(0,5), "ROJOS", "BLANCO".slice(0,5), "NEGRO", "PLAZA", "CALLE", "CAMPO",
    "ARBOL", "FLORE".slice(0,5), "FRUTA", "CARNE", "LECHE", "QUESO", "PANES", "VINOS", "MESAS", "SILLA",
    "CAMAS", "PUERT".slice(0,5), "VENTA", "TECHO", "SUELO", "PARED", "RELOJ", "LLAVE", "COCHE", "TRENE".slice(0,5),
    "BARCO", "AVION", "VIAJE", "HOTEL", "MUNDO", "CIELO", "NUBES", "LLUVI".slice(0,5), "NIEVE", "HIELO",
    "CALOR", "FRIOS", "VERAN".slice(0,5), "OTONO", "ENERO", "ABRIL", "JUNIO", "JULIO", "LUNES", "MARTES".slice(0,5),
    "AMIGO", "PADRE", "MADRE", "HIJOS", "NINOS", "GENTE", "MUJER", "HOMBR".slice(0,5), "MANOS", "DEDOS",
    "CARAS", "OJOSZ".slice(0,5), "BOCAS", "NARIZ", "OREJA", "PELOS", "CORAZ".slice(0,5), "SALUD", "VIDAS", "SUENO",
    "RISAS", "LLORO", "MIEDO", "AMORE".slice(0,5), "PAZES", "GUERR".slice(0,5), "LEYEN".slice(0,5), "LIBRE", "JUSTO", "FUERT".slice(0,5),
    "DULCE", "AGRIO", "SALAD".slice(0,5), "RICOS", "POBRE", "NUEVO", "VIEJO", "JOVEN", "LARGO", "CORTO",
    "ALTOS", "BAJOS", "ANCHA", "FINOS", "DUROS", "SUAVE", "LENTO", "RAPID".slice(0,5), "CLARO", "OSCUR".slice(0,5),
    "LIMPI".slice(0,5), "SUCIO", "LLENO", "VACIO", "BUENO", "MALOS", "MEJOR", "PEORE".slice(0,5), "GRANDE".slice(0,5), "CHICO",
    "PRIMERO".slice(0,5), "ULTIM".slice(0,5), "UNICO", "TODOS", "NADIE", "ALGUN", "MUCHO", "POCOS", "TANTO", "VARIOS".slice(0,5),
    "COMER", "BEBER", "VIVIR", "MORIR", "NACER", "CRECE".slice(0,5), "ANDAR", "CORRE".slice(0,5), "SALTA", "VOLAR",
    "NADAR", "JUGAR", "REIRZ".slice(0,5), "LLORA", "CANTAR".slice(0,5), "BAILA", "LEERZ".slice(0,5), "ESCRI".slice(0,5), "HABLA", "MIRAR",
    "OIRSE", "SENTI".slice(0,5), "PENSA", "SABER", "PODER", "QUERE", "TENER", "HACER", "DECIR", "VENIR",
    "SALIR", "ENTRA", "SUBIR", "BAJAR", "ABRIR", "CERRA".slice(0,5), "DARSE", "TOMAR", "PONER", "TRAER",
    "LLEVA", "DEJAR", "SEGUI".slice(0,5), "BUSCA", "ENCON".slice(0,5), "PERDE", "GANAR", "PAGAR", "COMPR".slice(0,5), "VENDE",
    "CREAR", "USARZ".slice(0,5), "AYUDA", "CUIDA", "AMARA", "ODIAR", "TEMER", "ESPER".slice(0,5), "SOÑAR", "DESPI".slice(0,5),
    "TIGRE", "LEONA", "OSOSZ".slice(0,5), "LOBOS", "ZORRO", "CABRA", "OVEJA", "VACAS", "TOROS", "CERDO",
    "POLLO", "PATOS", "PECES", "AGUIL".slice(0,5), "PALOM".slice(0,5), "RATON", "CONEJ".slice(0,5), "CABAL".slice(0,5), "BURRO", "MONO",
    "PIANO", "GUITA".slice(0,5), "FLAUT".slice(0,5), "TAMBO".slice(0,5), "RADIO", "CINEZ".slice(0,5), "TEATR".slice(0,5), "MUSEO", "LIBRE", "PAPEL",
    "LAPIZ", "PLUMA", "TINTA", "CARTA", "SOBRE", "SELLO", "FECHA", "HORAS", "MINUT".slice(0,5), "SEGUN".slice(0,5)
  ].filter((w) => /^[A-ZÑ]{5}$/.test(w));

  const KB_ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "⌫"]
  ];

  let targetWord = "";
  let currentRow = 0;
  let currentCol = 0;
  let board = [];
  let wordleOver = false;
  let wordleShareText = "";

  function initWordle(randomMode = false) {
    const rng = randomMode ? Math.random : mulberry32(hashStr("wordle-" + TODAY));
    targetWord = WORDS[Math.floor(rng() * WORDS.length)];
    currentRow = 0;
    currentCol = 0;
    board = Array.from({ length: 6 }, () => Array(5).fill(""));
    wordleOver = false;
    document.getElementById("word-share-bar").style.display = "none";
    document.getElementById("word-status").textContent = "Adivina la palabra española de 5 letras en 6 intentos.";
    renderWordGrid();
    renderKeyboard();
  }

  function renderWordGrid() {
    const grid = document.getElementById("word-grid");
    grid.innerHTML = "";
    for (let r = 0; r < 6; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = "word-row";
      for (let c = 0; c < 5; c++) {
        const tile = document.createElement("div");
        tile.className = "tile";
        tile.id = `tile-${r}-${c}`;
        rowEl.appendChild(tile);
      }
      grid.appendChild(rowEl);
    }
  }

  function renderKeyboard() {
    const kb = document.getElementById("keyboard");
    kb.innerHTML = "";
    KB_ROWS.forEach((row) => {
      const rowEl = document.createElement("div");
      rowEl.className = "kb-row";
      row.forEach((key) => {
        const btn = document.createElement("button");
        btn.className = "kb-key" + (key.length > 1 ? " wide" : "");
        btn.textContent = key;
        btn.dataset.key = key;
        btn.addEventListener("click", () => handleWordleKey(key));
        rowEl.appendChild(btn);
      });
      kb.appendChild(rowEl);
    });
  }

  function handleWordleKey(key) {
    if (wordleOver) return;
    if (key === "⌫" || key === "BACKSPACE") {
      if (currentCol > 0) {
        currentCol--;
        board[currentRow][currentCol] = "";
        const tile = document.getElementById(`tile-${currentRow}-${currentCol}`);
        tile.textContent = "";
        tile.classList.remove("filled");
      }
      return;
    }
    if (key === "ENTER") {
      if (currentCol < 5) {
        document.getElementById("word-status").textContent = "Faltan letras (5 letras necesarias).";
        return;
      }
      submitWordleRow();
      return;
    }
    if (/^[A-ZÑ]$/.test(key) && currentCol < 5) {
      board[currentRow][currentCol] = key;
      const tile = document.getElementById(`tile-${currentRow}-${currentCol}`);
      tile.textContent = key;
      tile.classList.add("filled");
      currentCol++;
    }
  }

  function submitWordleRow() {
    const guess = board[currentRow].join("");
    const targetArr = targetWord.split("");
    const result = Array(5).fill("absent");

    for (let i = 0; i < 5; i++) {
      if (guess[i] === targetArr[i]) {
        result[i] = "correct";
        targetArr[i] = null;
      }
    }
    for (let i = 0; i < 5; i++) {
      if (result[i] === "correct") continue;
      const idx = targetArr.indexOf(guess[i]);
      if (idx !== -1) {
        result[i] = "present";
        targetArr[idx] = null;
      }
    }

    for (let i = 0; i < 5; i++) {
      const tile = document.getElementById(`tile-${currentRow}-${i}`);
      tile.classList.add(result[i]);
      const kbBtn = document.querySelector(`.kb-key[data-key="${guess[i]}"]`);
      if (kbBtn) {
        if (result[i] === "correct") kbBtn.className = "kb-key correct";
        else if (result[i] === "present" && !kbBtn.classList.contains("correct")) kbBtn.className = "kb-key present";
        else if (!kbBtn.classList.contains("correct") && !kbBtn.classList.contains("present")) kbBtn.className = "kb-key absent";
      }
    }

    if (guess === targetWord) {
      wordleOver = true;
      document.getElementById("word-status").textContent = `🎉 ¡Bravo! Adivinaste "${targetWord}" en ${currentRow + 1}/6.`;
      recordDailyWin();
      buildWordleShare(currentRow + 1);
    } else if (currentRow === 5) {
      wordleOver = true;
      document.getElementById("word-status").textContent = `😔 Fin del reto. La palabra era "${targetWord}".`;
      buildWordleShare("X");
    } else {
      currentRow++;
      currentCol = 0;
    }
  }

  function buildWordleShare(attempts) {
    const rows = [];
    const maxR = attempts === "X" ? 6 : attempts;
    for (let r = 0; r < maxR; r++) {
      let line = "";
      for (let c = 0; c < 5; c++) {
        const t = document.getElementById(`tile-${r}-${c}`);
        if (t.classList.contains("correct")) line += "🟩";
        else if (t.classList.contains("present")) line += "🟨";
        else line += "⬛";
      }
      rows.push(line);
    }
    wordleShareText = `RetoDiario.es 🔤 (${TODAY})\nPalabra: ${attempts}/6\n\n${rows.join("\n")}\n\nJuega gratis: https://retodiario-es.workers.dev/`;
    document.getElementById("word-share-bar").style.display = "flex";
  }

  document.getElementById("word-wa-btn").addEventListener("click", () => shareWhatsApp(wordleShareText));
  document.getElementById("word-copy-btn").addEventListener("click", (e) => copyText(wordleShareText, e.target));
  document.getElementById("wordle-new-btn").addEventListener("click", () => initWordle(true));

  document.addEventListener("keydown", (e) => {
    if (!document.getElementById("panel-wordle").classList.contains("active")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (k === "ENTER" || k === "BACKSPACE" || /^[A-ZÑ]$/.test(k)) {
      handleWordleKey(k);
    }
  });

  // ================= JUEGO 2: CÁLCULO MENTAL 60s =================
  let mathTimer = null;
  let mathTime = 60;
  let mathScore = 0;
  let mathAnswer = 0;
  let mathRng = null;
  let mathShareText = "";

  function nextMathQuestion() {
    const ops = ["+", "-", "×"];
    const op = ops[Math.floor(mathRng() * ops.length)];
    let a = Math.floor(mathRng() * 25) + 2;
    let b = Math.floor(mathRng() * 20) + 2;
    if (op === "-" && a < b) [a, b] = [b, a];
    if (op === "×") {
      a = Math.floor(mathRng() * 12) + 2;
      b = Math.floor(mathRng() * 12) + 2;
    }
    mathAnswer = op === "+" ? a + b : op === "-" ? a - b : a * b;
    document.getElementById("math-question").textContent = `${a} ${op} ${b}`;
    const inp = document.getElementById("math-input");
    inp.value = "";
    inp.focus();
  }

  document.getElementById("math-start-btn").addEventListener("click", () => {
    clearInterval(mathTimer);
    mathTime = 60;
    mathScore = 0;
    mathRng = isPro ? Math.random : mulberry32(hashStr("math-" + TODAY));
    document.getElementById("math-time").textContent = mathTime;
    document.getElementById("math-score").textContent = mathScore;
    document.getElementById("math-share-bar").style.display = "none";
    document.getElementById("math-status").textContent = "¡Escribe la respuesta lo más rápido posible!";
    const inp = document.getElementById("math-input");
    inp.disabled = false;
    nextMathQuestion();

    mathTimer = setInterval(() => {
      mathTime--;
      document.getElementById("math-time").textContent = mathTime;
      if (mathTime <= 0) {
        clearInterval(mathTimer);
        inp.disabled = true;
        document.getElementById("math-question").textContent = "¡Tiempo!";
        document.getElementById("math-status").textContent = `🏁 Puntuación final: ${mathScore} aciertos en 60s.`;
        if (mathScore > 0) recordDailyWin();
        mathShareText = `RetoDiario.es ⚡ (${TODAY})\nCálculo Mental 60s: 🏆 ${mathScore} puntos\n\n¿Me superas? https://retodiario-es.workers.dev/`;
        document.getElementById("math-share-bar").style.display = "flex";
      }
    }, 1000);
  });

  document.getElementById("math-input").addEventListener("input", (e) => {
    if (parseInt(e.target.value, 10) === mathAnswer) {
      mathScore++;
      document.getElementById("math-score").textContent = mathScore;
      nextMathQuestion();
    }
  });

  document.getElementById("math-wa-btn").addEventListener("click", () => shareWhatsApp(mathShareText));
  document.getElementById("math-copy-btn").addEventListener("click", (e) => copyText(mathShareText, e.target));

  // ================= JUEGO 3: MEMORIA VISUAL =================
  let memSeq = [];
  let memUserIdx = 0;
  let memLevel = 1;
  let memLocked = true;
  let memShareText = "";

  function renderMemoryGrid() {
    const grid = document.getElementById("memory-grid");
    grid.innerHTML = "";
    for (let i = 0; i < 16; i++) {
      const cell = document.createElement("div");
      cell.className = "mem-cell";
      cell.dataset.idx = i;
      cell.addEventListener("click", () => handleMemClick(i, cell));
      grid.appendChild(cell);
    }
  }

  function startMemoryLevel() {
    memLocked = true;
    memUserIdx = 0;
    document.getElementById("mem-level").textContent = memLevel;
    document.getElementById("mem-share-bar").style.display = "none";
    document.getElementById("mem-status").textContent = "Observa la secuencia...";
    const rng = isPro ? Math.random : mulberry32(hashStr(`mem-${TODAY}-${memLevel}`));
    memSeq = [];
    for (let i = 0; i < memLevel + 2; i++) {
      memSeq.push(Math.floor(rng() * 16));
    }

    const cells = document.querySelectorAll(".mem-cell");
    memSeq.forEach((idx, step) => {
      setTimeout(() => {
        cells[idx].classList.add("lit");
        setTimeout(() => cells[idx].classList.remove("lit"), 380);
        if (step === memSeq.length - 1) {
          setTimeout(() => {
            memLocked = false;
            document.getElementById("mem-status").textContent = "¡Tu turno! Repite el patrón.";
          }, 420);
        }
      }, (step + 1) * 600);
    });
  }

  function handleMemClick(idx, cell) {
    if (memLocked) return;
    if (idx === memSeq[memUserIdx]) {
      cell.classList.add("ok");
      setTimeout(() => cell.classList.remove("ok"), 250);
      memUserIdx++;
      if (memUserIdx === memSeq.length) {
        memLocked = true;
        memLevel++;
        document.getElementById("mem-status").textContent = "✅ ¡Correcto! Pasando al siguiente nivel...";
        recordDailyWin();
        setTimeout(startMemoryLevel, 900);
      }
    } else {
      memLocked = true;
      cell.classList.add("err");
      setTimeout(() => cell.classList.remove("err"), 400);
      const reached = memLevel;
      document.getElementById("mem-status").textContent = `❌ Fallaste en el nivel ${reached}.`;
      memShareText = `RetoDiario.es 🧠 (${TODAY})\nMemoria Visual: Nivel ${reached} alcanzado\n\nJuega gratis: https://retodiario-es.workers.dev/`;
      document.getElementById("mem-share-bar").style.display = "flex";
      memLevel = 1;
    }
  }

  document.getElementById("mem-start-btn").addEventListener("click", () => {
    memLevel = 1;
    startMemoryLevel();
  });
  document.getElementById("mem-wa-btn").addEventListener("click", () => shareWhatsApp(memShareText));
  document.getElementById("mem-copy-btn").addEventListener("click", (e) => copyText(memShareText, e.target));

  // Init
  updateStreakUI();
  updateProUI();
  initWordle(false);
  renderMemoryGrid();
})();
