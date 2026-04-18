/**
 * Lógica del cronómetro de juego
 */

let timerInterval = null;
let secondsElapsed = 0;
let timerElements = [];

export function initGame(timerEls) {
  timerElements = timerEls;
  secondsElapsed = 0;
  updateTimerDisplay();
}

export function startGameTimer() {
  if (timerInterval) clearInterval(timerInterval);
  
  timerInterval = setInterval(() => {
    secondsElapsed++;
    updateTimerDisplay();
  }, 1000);
}

export function stopGameTimer() {
  if (timerInterval) clearInterval(timerInterval);
  return {
    timeInSeconds: secondsElapsed,
    formattedTime: formatTime(secondsElapsed)
  };
}

export function getFormattedTime() {
  return formatTime(secondsElapsed);
}

function updateTimerDisplay() {
  timerElements.forEach(el => {
    if (el) el.textContent = formatTime(secondsElapsed);
  });
}

function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function pad(val) {
  return val.toString().padStart(2, '0');
}
