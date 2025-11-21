// Game State
const state = {
    score: 50, // Tug of War: 50 = Center, 100 = Win, 0 = Lose
    taScore: 0, // Time Attack Score
    currentAnswer: null,
    playerWins: 0,
    cpuWins: 0,
    isGameOver: false,
    difficulty: 'easy', // 'easy', 'hard', 'expert'
    gameMode: 'tug', // 'tug', 'time'
    cpuTimer: null,
    timerStartTime: 0,
    taTimer: null, // Time Attack Timer
    timeLeft: 90,
    streak: 0,
    multiplier: 1,
    isFever: false
};

// DOM Elements
const elements = {
    gameWrapper: document.getElementById('game-wrapper'),
    homeDashboard: document.getElementById('home-dashboard'),
    modeCards: document.querySelectorAll('.mode-card'),
    gameModeTitle: document.getElementById('game-mode-title'),
    backHomeBtn: document.getElementById('back-home-btn'),

    questionText: document.getElementById('question-text'),
    questionCard: document.querySelector('.question-card'),
    answerInput: document.getElementById('answer-input'),
    pullBtn: document.getElementById('pull-btn'),
    feedbackText: document.getElementById('feedback-text'),

    ropeMarker: document.getElementById('rope-marker'),
    scorePlayer: document.getElementById('score-player'),
    scoreCpu: document.getElementById('score-cpu'),

    modal: document.getElementById('game-over-modal'),
    modalTitle: document.getElementById('modal-title-end'),
    modalMessage: document.getElementById('modal-message'),
    restartBtn: document.getElementById('restart-btn'),
    homeBtn: document.getElementById('home-btn'),

    startScreen: document.getElementById('start-screen'),
    diffButtons: document.querySelectorAll('.diff-btn'),
    cancelGameBtn: document.getElementById('cancel-game-btn'),

    playerChar: document.querySelector('.character.player'),
    cpuChar: document.querySelector('.character.cpu'),
    timerProgress: document.querySelector('.timer-progress'),
    cpuTimerText: document.getElementById('cpu-timer-text'),

    dangerOverlay: document.getElementById('danger-overlay'),
    feverOverlay: document.getElementById('fever-overlay'),

    battleground: document.querySelector('.battleground'),
    timeAttackArena: document.getElementById('time-attack-arena'),
    timeValue: document.getElementById('time-value'),
    taScore: document.getElementById('ta-score'),

    comboContainer: document.getElementById('combo-container'),
    comboCount: document.getElementById('combo-count')
};

// Constants
const WIN_SCORE = 100;
const LOSE_SCORE = 0;
const POINTS_PER_PULL = 3; // Reduced from 5 to extend game
const TA_POINTS_PER_CORRECT = 10;
// CPU_PULL_INTERVAL removed in favor of dynamic calculation
const TIMER_CIRCUMFERENCE = 201;

// Audio System (Simple Synth)
class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }

    playTone(freq, type, duration) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playCorrect(streak) {
        // Pitch increases with streak
        const baseFreq = 600 + (streak * 50);
        this.playTone(baseFreq, 'sine', 0.1);
        setTimeout(() => this.playTone(baseFreq + 200, 'sine', 0.2), 100);
    }

    playWrong() {
        this.playTone(200, 'sawtooth', 0.3);
        setTimeout(() => this.playTone(150, 'sawtooth', 0.3), 150);
    }

    playWin() {
        [400, 500, 600, 800].forEach((f, i) => setTimeout(() => this.playTone(f, 'square', 0.2), i * 150));
    }

    playLose() {
        [300, 250, 200, 150].forEach((f, i) => setTimeout(() => this.playTone(f, 'sawtooth', 0.4), i * 300));
    }
}

const audio = new SoundManager();

// Navigation Logic
function showHome() {
    elements.homeDashboard.classList.remove('hidden');
    elements.gameWrapper.style.display = 'none';
    elements.modal.classList.remove('active');
    elements.startScreen.classList.remove('active');
    resetGame();
}

function showGameSetup(mode) {
    state.gameMode = mode;
    elements.homeDashboard.classList.add('hidden');
    elements.gameWrapper.style.display = 'flex';
    elements.startScreen.classList.add('active');

    elements.gameModeTitle.textContent = mode === 'tug' ? 'TUG OF WAR' : 'TIME ATTACK';

    if (mode === 'time') {
        elements.battleground.style.display = 'none';
        elements.timeAttackArena.style.display = 'flex';
        elements.scorePlayer.style.display = 'none';
        elements.scoreCpu.style.display = 'none';
    } else {
        elements.battleground.style.display = 'flex';
        elements.timeAttackArena.style.display = 'none';
        elements.scorePlayer.style.display = 'block';
        elements.scoreCpu.style.display = 'block';
    }
}

// Initialize Game
function initGame(difficulty) {
    state.difficulty = difficulty;
    state.isGameOver = false;
    state.streak = 0;
    state.multiplier = 1;
    state.isFever = false;

    elements.feedbackText.textContent = '';
    elements.answerInput.value = '';
    elements.answerInput.focus();

    elements.startScreen.classList.remove('active');
    elements.modal.classList.remove('active');
    elements.dangerOverlay.classList.remove('active');
    elements.feverOverlay.classList.remove('active');
    elements.questionCard.classList.remove('fever-active');

    if (state.gameMode === 'tug') {
        state.score = 50;
        updateVisuals();
        resetCpuTimer();
    } else {
        state.taScore = 0;
        state.timeLeft = 90;
        updateTimeAttackUI();
        startTimeAttackTimer();
    }

    updateComboUI();
    generateQuestion();
}

function resetGame() {
    if (state.cpuTimer) clearInterval(state.cpuTimer);
    if (state.taTimer) clearInterval(state.taTimer);
    state.isGameOver = true;
}

// Helper function to get CPU interval based on difficulty
function getCpuInterval() {
    if (state.difficulty === 'easy') return 5000;
    if (state.difficulty === 'hard') return 4000;
    if (state.difficulty === 'expert') return 3000;
    return 5000;
}

// CPU Timer Logic (Tug of War)
function resetCpuTimer() {
    if (state.cpuTimer) clearInterval(state.cpuTimer);
    if (state.isGameOver || state.gameMode !== 'tug') return;

    state.timerStartTime = Date.now();
    const interval = getCpuInterval();

    // Initial update
    if (elements.cpuTimerText) elements.cpuTimerText.textContent = Math.ceil(interval / 1000);

    state.cpuTimer = setInterval(() => {
        if (state.isGameOver) {
            clearInterval(state.cpuTimer);
            return;
        }

        const elapsed = Date.now() - state.timerStartTime;
        const progress = Math.min(elapsed / interval, 1);
        const remaining = Math.max(0, interval - elapsed);

        // Update Ring (Emptying effect)
        if (elements.timerProgress) {
            elements.timerProgress.style.strokeDashoffset = TIMER_CIRCUMFERENCE * progress;
        }

        // Update Text
        if (elements.cpuTimerText) {
            elements.cpuTimerText.textContent = Math.ceil(remaining / 1000);
        }

        if (elapsed >= interval) {
            cpuPull();
            state.timerStartTime = Date.now(); // Reset loop
            if (elements.cpuTimerText) elements.cpuTimerText.textContent = Math.ceil(interval / 1000);
        }
    }, 50);
}

function cpuPull() {
    if (state.isGameOver) return;

    // Reset player streak
    state.streak = 0;
    updateComboUI();

    // Decrease score (CPU pulls)
    state.score -= POINTS_PER_PULL;
    if (state.score < 0) state.score = 0;

    // Visuals
    triggerAnimation('cpu');
    showFloatingText(elements.cpuChar, `-${POINTS_PER_PULL}`, "wrong");
    triggerShake();
    audio.playWrong();

    updateVisuals();
    checkGameOver();
}

// Time Attack Timer
function startTimeAttackTimer() {
    if (state.taTimer) clearInterval(state.taTimer);

    state.taTimer = setInterval(() => {
        if (state.isGameOver) {
            clearInterval(state.taTimer);
            return;
        }

        state.timeLeft--;
        updateTimeAttackUI();

        if (state.timeLeft <= 0) {
            endGame(true);
        }
    }, 1000);
}

// Generate Random Question
function generateQuestion() {
    let maxNum = 30;
    if (state.difficulty === 'hard') maxNum = 100;
    if (state.difficulty === 'expert') maxNum = 50;

    const num1 = Math.floor(Math.random() * maxNum) + 1;
    const num2 = Math.floor(Math.random() * maxNum) + 1;

    let types = ['+', '-'];
    if (state.difficulty === 'expert') types = ['+', '-', '*', '/'];

    const type = types[Math.floor(Math.random() * types.length)];

    if (type === '+') {
        state.currentAnswer = num1 + num2;
        elements.questionText.textContent = `${num1} + ${num2} = ?`;
    } else if (type === '-') {
        const max = Math.max(num1, num2);
        const min = Math.min(num1, num2);
        state.currentAnswer = max - min;
        elements.questionText.textContent = `${max} - ${min} = ?`;
    } else if (type === '*') {
        const n1 = Math.floor(Math.random() * 12) + 1;
        const n2 = Math.floor(Math.random() * 12) + 1;
        state.currentAnswer = n1 * n2;
        elements.questionText.textContent = `${n1} × ${n2} = ?`;
    } else if (type === '/') {
        const n2 = Math.floor(Math.random() * 12) + 1;
        const ans = Math.floor(Math.random() * 12) + 1;
        const n1 = n2 * ans;
        state.currentAnswer = ans;
        elements.questionText.textContent = `${n1} ÷ ${n2} = ?`;
    }
}

// Update UI based on state
function updateVisuals() {
    const leftPos = 100 - state.score;
    elements.ropeMarker.style.left = `${leftPos}%`;

    if (state.score <= 30) {
        elements.dangerOverlay.classList.add('active');
    } else {
        elements.dangerOverlay.classList.remove('active');
    }
}

function updateTimeAttackUI() {
    elements.timeValue.textContent = state.timeLeft;
    elements.taScore.textContent = state.taScore;

    if (state.timeLeft <= 10) {
        elements.timeValue.classList.add('low');
        elements.dangerOverlay.classList.add('active'); // Reuse danger overlay for low time
    } else {
        elements.timeValue.classList.remove('low');
        if (!state.isFever) elements.dangerOverlay.classList.remove('active');
    }
}

function updateComboUI() {
    if (state.streak >= 2) {
        elements.comboContainer.classList.add('active');
        elements.comboCount.textContent = `${state.streak}x`;
    } else {
        elements.comboContainer.classList.remove('active');
    }

    // Fever Mode Logic
    if (state.streak >= 5) {
        if (!state.isFever) {
            state.isFever = true;
            elements.feverOverlay.classList.add('active');
            elements.questionCard.classList.add('fever-active');
        }
    } else {
        if (state.isFever) {
            state.isFever = false;
            elements.feverOverlay.classList.remove('active');
            elements.questionCard.classList.remove('fever-active');
        }
    }
}

// Trigger Character Animation
function triggerAnimation(who) {
    if (who === 'player') {
        elements.playerChar.classList.add('pulling');
        setTimeout(() => elements.playerChar.classList.remove('pulling'), 500);
    } else {
        elements.cpuChar.classList.add('pulling');
        setTimeout(() => elements.cpuChar.classList.remove('pulling'), 500);
    }
}

// Screen Shake
function triggerShake() {
    if (elements.gameWrapper) {
        elements.gameWrapper.classList.add('shake');
        setTimeout(() => elements.gameWrapper.classList.remove('shake'), 500);
    }
}

// Floating Text
function showFloatingText(targetElement, text, type) {
    if (!targetElement) return;
    const rect = targetElement.getBoundingClientRect();
    const floatEl = document.createElement('div');
    floatEl.textContent = text;
    floatEl.className = 'floating-text';
    floatEl.style.color = type === 'correct' ? 'var(--success-color)' : 'var(--danger-color)';

    floatEl.style.left = `${rect.left + rect.width / 2}px`;
    floatEl.style.top = `${rect.top}px`;

    document.body.appendChild(floatEl);

    setTimeout(() => {
        floatEl.remove();
    }, 1000);
}

// Handle Answer Submission
function handlePull() {
    if (state.isGameOver) return;

    const playerAnswer = parseInt(elements.answerInput.value);

    if (isNaN(playerAnswer)) {
        showFeedback("Enter a number!", "wrong");
        return;
    }

    if (playerAnswer === state.currentAnswer) {
        // Correct
        state.streak++;

        // Calculate Multiplier
        let multiplier = 1;
        if (state.streak >= 5) multiplier = 3;
        else if (state.streak >= 3) multiplier = 2;

        if (state.gameMode === 'tug') {
            const points = POINTS_PER_PULL * multiplier;
            state.score += points;
            showFloatingText(elements.playerChar, `+${points}`, "correct");
            triggerAnimation('player');
        } else {
            const points = TA_POINTS_PER_CORRECT * multiplier;
            state.taScore += points;
            updateTimeAttackUI();
        }

        showFeedback(state.streak > 2 ? "COMBO!" : "CORRECT!", "correct");
        audio.playCorrect(state.streak); // Dynamic pitch

    } else {
        // Wrong
        state.streak = 0;

        if (state.gameMode === 'tug') {
            state.score -= POINTS_PER_PULL;
            triggerAnimation('cpu');
            showFloatingText(elements.cpuChar, "-5", "wrong");
        }

        showFeedback(`WRONG! Answer was ${state.currentAnswer}`, "wrong");
        triggerShake();
        audio.playWrong();
    }

    // Clamp score (Tug)
    if (state.score < 0) state.score = 0;
    if (state.score > 100) state.score = 100;

    if (state.gameMode === 'tug') {
        updateVisuals();
        checkGameOver();
        resetCpuTimer();
    }

    updateComboUI();

    if (!state.isGameOver) {
        generateQuestion();
        elements.answerInput.value = '';
        elements.answerInput.focus();
        // Force initial visual update
        updateVisuals();
    }
}

function showFeedback(msg, type) {
    elements.feedbackText.textContent = msg;
    elements.feedbackText.className = `feedback-message ${type}`;

    setTimeout(() => {
        if (!state.isGameOver) {
            elements.feedbackText.textContent = '';
        }
    }, 1500);
}

// Check Win/Loss Conditions
function checkGameOver() {
    if (state.gameMode === 'tug') {
        if (state.score >= WIN_SCORE) {
            endGame(true);
        } else if (state.score <= LOSE_SCORE) {
            endGame(false);
        }
    }
}

function endGame(playerWon) {
    state.isGameOver = true;
    if (state.cpuTimer) clearInterval(state.cpuTimer);
    if (state.taTimer) clearInterval(state.taTimer);

    elements.modal.classList.add('active');
    elements.dangerOverlay.classList.remove('active');
    elements.feverOverlay.classList.remove('active');

    if (state.gameMode === 'tug') {
        if (playerWon) {
            elements.modalTitle.textContent = "VICTORY!";
            elements.modalTitle.style.color = "var(--primary-color)";
            elements.modalMessage.textContent = "You overpowered the CPU!";
            state.playerWins++;
            elements.scorePlayer.textContent = `Wins: ${state.playerWins}`;
            audio.playWin();
        } else {
            elements.modalTitle.textContent = "DEFEAT!";
            elements.modalTitle.style.color = "var(--danger-color)";
            elements.modalMessage.textContent = "The CPU dragged you away...";
            state.cpuWins++;
            elements.scoreCpu.textContent = `CPU Wins: ${state.cpuWins}`;
            audio.playLose();
        }
    } else {
        // Time Attack End
        elements.modalTitle.textContent = "TIME'S UP!";
        elements.modalTitle.style.color = "#fff";
        elements.modalMessage.textContent = `Final Score: ${state.taScore}`;
        audio.playWin();
    }
}

// Event Listeners
elements.pullBtn.addEventListener('click', handlePull);

elements.answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handlePull();
    }
});

elements.restartBtn.addEventListener('click', () => {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    initGame(state.difficulty);
});

elements.homeBtn.addEventListener('click', showHome);
elements.backHomeBtn.addEventListener('click', showHome);
elements.cancelGameBtn.addEventListener('click', showHome);

// Mode Selection
elements.modeCards.forEach(card => {
    card.addEventListener('click', () => {
        showGameSetup(card.dataset.mode);
    });
});

// Difficulty Buttons
elements.diffButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const diff = btn.dataset.diff;
        if (audio.ctx.state === 'suspended') audio.ctx.resume();
        initGame(diff);
    });
});
