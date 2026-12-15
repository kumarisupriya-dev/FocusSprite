import {SpriteCompanion} from "./sprite.js";
import {audio} from "./audio.js";
import {storage} from "./storage.js";

const sprite = new SpriteCompanion();
const timerDisplayEl = document.getElementById('timer-display');
const phaseLabelEl = document.getElementById('phase-label');
const ringProgressEl = document.getElementById('ring-progress');
const startPauseBtn = document.getElementById('start-pause-btn');
const resetBtn = document.getElementById('reset-btn');
const skipPhaseBtn = document.getElementById('skip-phase-btn');
const presetBtns = document.querySelectorAll('.preset-btn');
const sessionsTodayEl = document.getElementById('sessions-today');
const minutesTodayEl = document.getElementById('minutes-today');
const streakCountEl = document.getElementById('streak-count');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const rainToggleBtn = document.getElementById('rain-toggle-btn');
const soundToggleBtn = document.getElementById('sound-toggle-btn');
const soundIconEl = document.getElementById('sound-icon');
const taskForm = document.getElementById('task-form');
const currentTaskInput = document.getElementById('current-task-input');
const winForm = document.getElementById('win-form');
const winInput = document.getElementById('win-input');
const winsListEl = document.getElementById('wins-list');
const winsCountEl = document.getElementById('wins-count');
const RING_RADIUS = 92;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
ringProgressEl.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;
ringProgressEl.style.strokeDashoffset = '0';
const timerState = {
    focusMinutes: 25,
    breakMinutes: 5,
    phase: 'focus',
    secondsLeft: 25 * 60,
    totalSeconds: 25 * 60,
    isRunning: false,
    intervalId: null,
    sessionsToday: 0,
    minutesToday: 0
};
function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
function updateTimerUI() {
    const formatted = formatTime(timerState.secondsLeft);
    timerDisplayEl.textContent = formatted;
    const isBreak = timerState.phase === 'break';
    phaseLabelEl.textContent = isBreak ? 'Short Break' : 'Focus Block';
    ringProgressEl.style.stroke = isBreak ? 'var(--color-sage)' : 'var(--color-indigo)';
    const progress = timerState.secondsLeft / timerState.totalSeconds;
    const offset = RING_CIRCUMFERENCE * (1 - progress);
    ringProgressEl.style.strokeDashoffset = String(offset);
    if (timerState.isRunning) {
        document.title = `[${formatted}] ${isBreak ? 'Break' : 'Focus'} - FocusSprite`;
    } else {
        document.title = 'FocusSprite - Quiet Study Companion';
    }
}
function switchPhase(nextPhase, completedNaturally = false) {
    pauseTimer();
    if (completedNaturally) {
        audio.playBowlChime();
    }
    if (completedNaturally && timerState.phase === 'focus') {
        const taskText = currentTaskInput.value.trim();
        const winLabel = taskText
        ? `Completed ${timerState.focusMinutes}m: ${taskText}`
        : `Completed ${timerState.focusMinutes}m focus block`;
        storage.recordFocusSession(timerState.focusMinutes);
        storage.addWin(winLabel);
        renderStats();
        renderWins();
    }
    timerState.phase = nextPhase;
    const mins = nextPhase === 'focus' ? timerState.focusMinutes : timerState.breakMinutes;
    timerState.totalSeconds = mins * 60;
    timerState.secondsLeft = timerState.totalSeconds;
    if (completedNaturally && nextPhase === 'break') {
        sprite.render('celebrating', timerState.sessionsToday);
    } else {
        sprite.render(nextPhase === 'break' ? 'break' : 'resting', timerState.sessionsToday);
    }
    updateTimerUI();
}
function startTimer() {
    if (timerState.isRunning) return;
    timerState.isRunning = true;
    startPauseBtn.textContent = 'Pause';
    sprite.render(timerState.phase === 'break' ? 'break' : 'focusing', timerState.sessionsToday);
    timerState.intervalId = setInterval(() => {
        if (timerState.secondsLeft > 0) {
            timerState.secondsLeft -= 1;
            updateTimerUI();
        } else {
            const nextPhase = timerState.phase === 'focus' ? 'break' : 'focus';
            switchPhase(nextPhase, true);
        }
    }, 1000);
    updateTimerUI();
}
function pauseTimer() {
    if (timerState.intervalId) {
        clearInterval(timerState.intervalId);
        timerState.intervalId = null;
    }
    timerState.isRunning = false;
    startPauseBtn.textContent = timerState.phase === 'break' ? 'Start Break' : 'Start Focus';
    updateTimerUI();
}
function resetTimer() {
    pauseTimer();
    const mins = timerState.phase === 'focus' ? timerState.focusMinutes : timerState.breakMinutes;
    timerState.totalSeconds = mins * 60;
    timerState.secondsLeft = timerState.totalSeconds;
    sprite.render(timerState.phase === 'break' ? 'break' : 'resting', timerState.sessionsToday);
    updateTimerUI();
}
startPauseBtn.addEventListener('click', () => {
    audio.playTap();
    if (timerState.isRunning) {
        pauseTimer();
        sprite.render('resting', timerState.sessionsToday, 'Timer paused. Pick up whenever you are ready.');
    } else {
        startTimer();
    }
});
resetBtn.addEventListener('click', () => {
    audio.playTap();
    resetTimer();
});
skipPhaseBtn.addEventListener('click', () => {
    audio.playTap();
    const nextPhase = timerState.phase === 'focus' ? 'break' : 'focus';
    switchPhase(nextPhase, false);
});
presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        audio.playTap();
        presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        timerState.focusMinutes = Number(btn.getAttribute('data-focus')) || 25;
        timerState.breakMinutes = Number(btn.getAttribute('data-break')) || 5;
        timerState.phase = 'focus';
        resetTimer();
    });
});
document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.code === 'Space') {
        e.preventDefault();
        startPauseBtn.click();
    } else if (e.key === 'r' || e.key === 'R') {
        resetTimer();
    }
});
const THEME_KEY = 'focussprite_theme';
function applyTheme(theme)  {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggleBtn.classList.add('active');
    } else {
        document.documentElement.removeAttribute('data-theme');
        themeToggleBtn.classList.remove('active');
    }
    localStorage.setItem(THEME_KEY, theme);
}
themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
});
function updateSoundUI() {
    if (audio.isMuted) {
        soundToggleBtn.classList.remove('active');
        soundIconEl.innerHTML = `
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <line x1="23" y1="9" x2="17" y2="15"/>
        <line x1="17" y1="9" x2="23" y2="15"/>
    `;
    } else {
        soundToggleBtn.classList.add('active');
        soundIconEl.innerHTML = `
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path d="M15.54 8.46 a 5 5 0 0 1 0 7.07"/>  
    `;
    }
}
soundToggleBtn.addEventListener('click', () => {
    audio.toggleMute();
    updateSoundUI();
    if (!audio.isMuted) audio.playTap();
});
rainToggleBtn.addEventListener('click', () => {
    const isOn = audio.toggleRain();
    rainToggleBtn.classList.toggle('active', isOn);
});
function renderStats() {
    const data = storage.load();
    timerState.sessionsToday = data.sessionsToday;
    timerState.minutesToday = data.minutesToday;
    sessionsTodayEl.textContent = data.sessionsToday;
    minutesTodayEl.textContent = data.minutesToday;
    streakCountEl.textContent = data.streak;
}
function renderWins() {
    const data = storage.load();
    winsCountEl.textContent = `${data.wins.length} logged`;
    winsListEl.innerHTML = '';
    if (data.wins.length === 0) {
        const emptyItem = document.createElement('li');
        emptyItem.className = 'empty-win';
        emptyItem.textContent = 'Finish a focus block or log a win here.';
        winsListEl.appendChild(emptyItem);
        return;
    }
    data.wins.forEach(win => {
        const li = document.createElement('li');
        li.textContent = `${win.time} - ${win.text}`;
        winsListEl.appendChild(li);
    });
}
taskForm.addEventListener('submit' , (e) => {
    e.preventDefault();
    currentTaskInput.blur();
    audio.playTap();
});
currentTaskInput.addEventListener('input', () => {
    storage.setCurrentTask(currentTaskInput.value);
});
winForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = winInput.value.trim();
    if (!text) return;
    storage.addWin(text);
    winInput.value = '';
    audio.playTap();
    renderWins();
});
const savedState = storage.load();
currentTaskInput.value = savedState.currentTask;
updateSoundUI();
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
renderStats();
renderWins();
sprite.render('resting', timerState.sessionsToday);
updateTimerUI();