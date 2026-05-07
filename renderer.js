const { ipcRenderer } = require('electron');

const modes = {
  work: { time: 25 * 60, label: '专注', notification: '专注时间结束，该休息一下了！' },
  shortBreak: { time: 5 * 60, label: '短休息', notification: '休息结束，继续专注！' },
  longBreak: { time: 15 * 60, label: '长休息', notification: '长休息结束，开始新一轮专注！' }
};

let currentMode = 'work';
let timeLeft = modes.work.time;
let isRunning = false;
let timer = null;
let completedSessions = 0;

const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const sessionCount = document.getElementById('sessionCount');
const progressBar = document.querySelector('.progress-bar');
const modeBtns = document.querySelectorAll('.mode-btn');

const circumference = 2 * Math.PI * 130;

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(timeLeft);
  const progress = 1 - (timeLeft / modes[currentMode].time);
  progressBar.style.strokeDashoffset = circumference * (1 - progress);
}

function startTimer() {
  if (isRunning) {
    clearInterval(timer);
    isRunning = false;
    startBtn.textContent = '继续';
  } else {
    isRunning = true;
    startBtn.textContent = '暂停';
    timer = setInterval(() => {
      timeLeft--;
      updateDisplay();
      if (timeLeft <= 0) {
        clearInterval(timer);
        isRunning = false;
        startBtn.textContent = '开始';
        onTimerComplete();
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timer);
  isRunning = false;
  startBtn.textContent = '开始';
  timeLeft = modes[currentMode].time;
  updateDisplay();
}

function onTimerComplete() {
  if (currentMode === 'work') {
    completedSessions++;
    sessionCount.textContent = completedSessions;
  }
  const mode = modes[currentMode];
  ipcRenderer.send('show-notification', { title: '番茄钟', body: mode.notification });
}

function switchMode(mode) {
  currentMode = mode;
  clearInterval(timer);
  isRunning = false;
  startBtn.textContent = '开始';
  timeLeft = modes[mode].time;
  updateDisplay();

  modeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);
modeBtns.forEach(btn => {
  btn.addEventListener('click', () => switchMode(btn.dataset.mode));
});

updateDisplay();
