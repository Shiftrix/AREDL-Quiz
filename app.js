// --- Setup ---
const TOTAL = LEVELS.length;

const listEl  = document.getElementById("list");
const inputEl = document.getElementById("guess");
const foundEl = document.getElementById("found");
const totalEl = document.getElementById("total");
const pctEl   = document.getElementById("pct");
const barEl   = document.getElementById("bar");
const timerEl = document.getElementById("timer");

totalEl.textContent = TOTAL;

// Normalize a guess: lowercase, collapse whitespace, trim
const norm = s => s.toLowerCase().replace(/\s+/g, " ").trim();

// Map normalized name -> index in LEVELS
const lookup = new Map();
LEVELS.forEach((name, i) => lookup.set(norm(name), i));

// --- Render the empty list ---
const rows = [];
const frag = document.createDocumentFragment();

LEVELS.forEach((name, i) => {
    const row = document.createElement("div");
    row.className = "row";

    const rank = document.createElement("span");
    rank.className = "rank";
    rank.textContent = "#" + (i + 1);

    const nm = document.createElement("span");
    nm.className = "name";

    row.appendChild(rank);
    row.appendChild(nm);
    frag.appendChild(row);
    rows[i] = { row, nm };
});

listEl.appendChild(frag);

// --- Timer ---
let timerStart = null;
let timerInterval = null;

function fmt(ms) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function startTimerIfNeeded() {
    if (timerStart !== null) return;
    timerStart = Date.now();
    timerInterval = setInterval(() => {
        timerEl.textContent = fmt(Date.now() - timerStart);
    }, 200);
}

function stopTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
}

// --- Stats ---
const found = new Set();

function updateStats() {
    foundEl.textContent = found.size;
    const pct = Math.round((found.size / TOTAL) * 100);
    pctEl.textContent = pct + "%";
    barEl.style.width = pct + "%";

    if (found.size === TOTAL) {
        stopTimer();
    }
}

// --- Reveal ---
function reveal(index) {
    const { row, nm } = rows[index];
    row.classList.add("found");
    nm.textContent = LEVELS[index];
    found.add(index);
    updateStats();
}

// --- Input feedback flash ---
let fbTimer;
function feedback(cls) {
    inputEl.classList.remove("correct", "wrong");
    void inputEl.offsetWidth;
    inputEl.classList.add(cls);
    clearTimeout(fbTimer);
    fbTimer = setTimeout(() => inputEl.classList.remove(cls), 450);
}

// --- Guess handling ---
inputEl.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;

    const key = norm(inputEl.value);
    if (!key) return;

    if (!lookup.has(key)) {
        feedback("wrong");
        inputEl.value = "";
        return;
    }

    const idx = lookup.get(key);
    if (found.has(idx)) {
        feedback("wrong");
        inputEl.value = "";
        return;
    }

    startTimerIfNeeded();
    reveal(idx);
    feedback("correct");
    inputEl.value = "";
    rows[idx].row.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// Keep focus on the input after clicking anywhere
document.addEventListener("click", () => inputEl.focus());
inputEl.focus();
updateStats();