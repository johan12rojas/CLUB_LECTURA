import { getRanking, saveScore } from './storage.js';
import { initGame, startGameTimer, stopGameTimer } from './game.js';

// --- ELEMENTOS DEL DOM ---
const screens = {
  start: document.getElementById('screen-start'),
  game: document.getElementById('screen-game'),
  narrative: document.getElementById('screen-narrative'),
  cardDetail: document.getElementById('screen-card-detail'),
  books: document.getElementById('screen-books'),
  bookPuzzle: document.getElementById('screen-puzzle-l1'),
  dragPuzzle: document.getElementById('screen-drag-puzzle'),
  stats: document.getElementById('screen-stats'),
  winL1: document.getElementById('screen-win-l1'),
  winL2: document.getElementById('screen-win-l2'),
  bookPuzzleL2: document.getElementById('screen-puzzle-l2'),
  bookPuzzleL3: document.getElementById('screen-puzzle-l3'),
  winL3: document.getElementById('screen-win-l3')
};

const modalRegister = document.getElementById('modal-register');
const modalPuzzle = document.getElementById('modal-puzzle');

// Botones y Elementos
const btnShowRegister = document.getElementById('btn-show-register');
const btnShowStats = document.getElementById('btn-show-stats');
const btnBackFromRegister = document.getElementById('btn-back-from-register');
const btnStartGame = document.getElementById('btn-start-game');
const inputPlayerName = document.getElementById('input-player-name');
const btnSolvePuzzle = document.getElementById('btn-solve-puzzle');
const btnAbandon = document.getElementById('btn-abandon');
const btnBackFromStats = document.getElementById('btn-back-from-stats');
const leaderboardBody = document.getElementById('leaderboard-body');
const timerEl = document.getElementById('timer');
const timerBooksEl = document.getElementById('timer-books');
const timerPuzzleEl = document.getElementById('timer-puzzle');
const timerPuzzleL2El = document.getElementById('timer-puzzle-l2');
const timerPuzzleL3El = document.getElementById('timer-puzzle-l3');
const bookTarget = document.getElementById('book-target');
const btnArrowScene = document.getElementById('btn-arrow-scene');

// Elementos Sopa de Letras (Reconstruidos)
const book1 = document.getElementById('book-1');
const btnTriggerKeypad = document.getElementById('btn-trigger-keypad');
const btnGoToDragPuzzle = document.getElementById('btn-go-to-drag-puzzle');
const modalKeypadL1 = document.getElementById('modal-keypad-l1');
const btnCloseKeyL1 = document.getElementById('btn-close-key-l1');
const inputCodeL1 = document.getElementById('input-code-l1');
const btnConfirmCodeL1 = document.getElementById('btn-confirm-code-l1');

// Elementos Puzzle Arrastrar (Recortes)
const btnBackToWordsearch = document.getElementById('btn-back-to-wordsearch');
const alphabetBank = document.getElementById('alphabet-bank');
const placedLettersContainer = document.getElementById('placed-letters-container');

// Elementos Pantalla Victoria L1
const btnWinStart = document.getElementById('btn-win-start');
const book2 = document.getElementById('book-2');

// Elementos Modal Detalles Libro
const modalBookInfo = document.getElementById('modal-book-info');
const btnCloseBookInfo = document.getElementById('btn-close-book-info');

// Elementos Modal Libro 2
const screenPuzzleL2 = document.getElementById('screen-puzzle-l2');
const btnCloseBook2Img = document.getElementById('btn-close-book2-img');
const modalBook2Info = document.getElementById('modal-book2-info');
const btnCloseBook2Info = document.getElementById('btn-close-book2-info');

// Elementos Modal Detalles Libro 3
const modalBook3Info = document.getElementById('modal-book3-info');
const btnCloseBook3Info = document.getElementById('btn-close-book3-info');

// Elementos de la Escena Narrativa
const slidingCard = document.getElementById('sliding-card');
const speechBubble = document.getElementById('speech-bubble');

// Elementos de la Vista en Detalle de la Carta
const openCardTitle = document.getElementById('open-card-title');
const interactiveEnvelope = document.getElementById('interactive-envelope');
const letterOverlay = document.getElementById('letter-overlay');
const btnBackToLibrary = document.getElementById('btn-back-to-library');

let currentPlayerName = "";
let isBook1Completed = false;
let isBook2Completed = false; // Estado del progreso Libro 2
let isBook3Completed = false; // Estado del progreso Libro 3

// --- NAVEGACIÓN ---
function showScreen(screenKey) {
  Object.values(screens).forEach(screen => screen.classList.remove('active'));
  if (screens[screenKey]) {
    screens[screenKey].classList.add('active');
  }
}

// Inicializar
showScreen('start');
renderLeaderboard();

// --- EVENTOS PANTALLA INICIO ---
btnShowRegister.addEventListener('click', () => {
  inputPlayerName.value = "";
  btnStartGame.disabled = true;
  modalRegister.classList.add('active'); // Muestra la ventana emergente
});

btnShowStats.addEventListener('click', () => {
  renderLeaderboard();
  showScreen('stats');
});

// --- EVENTOS VENTANA EMERGENTE REGISTRO ---
inputPlayerName.addEventListener('input', (e) => {
  const name = e.target.value.trim();
  btnStartGame.disabled = name.length < 2;
});

btnBackFromRegister.addEventListener('click', () => {
  modalRegister.classList.remove('active'); // Oculta la ventana emergente
});

btnStartGame.addEventListener('click', () => {
  currentPlayerName = inputPlayerName.value.trim();
  if (currentPlayerName) {
    modalRegister.classList.remove('active'); // Cierra emergente
    initGame([timerEl, timerBooksEl, timerPuzzleEl, timerPuzzleL2El, timerPuzzleL3El]);
    startGameTimer();
    showScreen('game');
  }
});

// --- EVENTOS PANTALLA JUEGO ---
btnArrowScene.addEventListener('click', () => {
  showScreen('narrative');
  
  // Reseteamos clases por si se repite
  slidingCard.classList.remove('slide-in', 'glow-active');
  speechBubble.classList.remove('show-bubble');
  
  // Reseteamos la carta de la siguiente vista también por si se vuelve a jugar
  interactiveEnvelope.src = "./IMG/carta2.png";
  interactiveEnvelope.classList.remove('opened');
  interactiveEnvelope.style.pointerEvents = "auto";
  openCardTitle.classList.remove('fade-in-title');
  if(letterOverlay) {
    letterOverlay.classList.remove('show-overlay');
  }

  // Secuencia Narrativa
  // La carta se desliza a los 2.5s mientras el jugador lee el inicio
  setTimeout(() => {
    slidingCard.classList.add('slide-in');
  }, 2500);

  // La carta brilla al tocar el suelo
  setTimeout(() => {
    slidingCard.classList.add('glow-active');
  }, 3700); 

  // Aparece el bocadillo de texto
  setTimeout(() => {
    speechBubble.classList.add('show-bubble');
  }, 4400); 
});

// Transición al Detalle de la Carta (cuando se da click en la carta en el suelo)
slidingCard.addEventListener('click', () => {
  // Aseguramos que la opacidad fluya limpiamente y mostramos la pantalla
  showScreen('cardDetail');
  
  // Reseteamos y lanzamos animación de giro
  interactiveEnvelope.classList.remove('spin-in');
  // Forzamos un reflow rápido para reiniciar la animación
  void interactiveEnvelope.offsetWidth;
  interactiveEnvelope.classList.add('spin-in');

  // Transicionamos el texto "¡Ábrela!" instantes después de que inicia el giro
  setTimeout(() => {
    openCardTitle.classList.add('fade-in-title');
  }, 1000);
});

// Evento al abrir la carta
interactiveEnvelope.addEventListener('click', () => {
  // Cambiamos a la carta abierta
  interactiveEnvelope.src = "./IMG/cartaabierta.png";
  interactiveEnvelope.classList.add('opened'); // Ajusta su posición
  
  // Quitamos texto superior y le quitamos la capacidad de cliquear otra vez
  openCardTitle.classList.remove('fade-in-title');
  interactiveEnvelope.style.pointerEvents = "none";

  // Mostrar el mensaje transparente más rápido
  setTimeout(() => {
    letterOverlay.classList.add('show-overlay');
  }, 500); // Aparece más rápido
});

// Avanzar hacia la Galería de los 5 libros
btnBackToLibrary.addEventListener('click', () => {
  showScreen('books');
  if(letterOverlay) {
    letterOverlay.classList.remove('show-overlay'); // esconderlo pa la próxima
  }
});

bookTarget.addEventListener('click', () => {
  modalPuzzle.classList.add('active'); // Abre la ventana para resolver/escapar
});

// --- EVENTOS PANTALLA LIBRO 1 (PUZZLE) ---
book1.addEventListener('click', () => {
  if (isBook1Completed) {
    // Si ya se completó, mostrar información detallada
    if (modalBookInfo) modalBookInfo.classList.add('active');
  } else {
    // Si no, abrir el puzzle
    showScreen('bookPuzzle');
    renderWordSearchL1();
  }
});

// Cerrar modal de información
if (btnCloseBookInfo) {
  btnCloseBookInfo.addEventListener('click', () => {
    modalBookInfo.classList.remove('active');
  });
}

// Cerrar modal imagen Libro 2 (ahora pantalla)
if (btnCloseBook2Img) {
  btnCloseBook2Img.addEventListener('click', () => {
    showScreen('books');
  });
}

btnTriggerKeypad.addEventListener('click', (e) => {
  e.stopPropagation(); // No propagar al contenedor padre (que abre el puzzle de arrastre)
  if(modalKeypadL1) modalKeypadL1.classList.add('active');
  if(inputCodeL1) inputCodeL1.focus();
});

btnGoToDragPuzzle.addEventListener('click', () => {
  showScreen('dragPuzzle');
  initDragPuzzle();
});

btnBackToWordsearch.addEventListener('click', () => {
  showScreen('bookPuzzle');
});

btnCloseKeyL1.addEventListener('click', () => {
  if(modalKeypadL1) modalKeypadL1.classList.remove('active');
});

// Cerrar modal al hacer click fuera
window.addEventListener('click', (e) => {
  if (e.target === modalKeypadL1) {
    modalKeypadL1.classList.remove('active');
  }
  if (e.target === modalBookInfo) {
    modalBookInfo.classList.remove('active');
  }
  if (e.target === modalBook2Info) {
    modalBook2Info.classList.remove('active');
  }
});

btnConfirmCodeL1.addEventListener('click', () => {
  const code = inputCodeL1.value.trim();
  if (code === "4225030") {
    if(modalKeypadL1) modalKeypadL1.classList.remove('active');
    triggerWinSequenceL1();
  } else {
    alert("Código incorrecto. Sigue buscando...");
  }
});

function triggerWinSequenceL1() {
  showScreen('winL1');
  // Aquí se podrían añadir sonidos o efectos adicionales
}

// Evento de regreso desde la victoria
btnWinStart.addEventListener('click', () => {
  // 1. Marcar como completado
  isBook1Completed = true;
  
  // 2. Cambiar visual del Libro 1 a su versión con color
  book1.src = "./IMG/LL1.png";
  book1.classList.remove('active-book'); // Ya no necesita el pulso de "pendiente"
  
  // 3. Desbloquear Libro 2
  if (book2) {
    book2.classList.remove('locked-book');
    book2.classList.add('active-book');
    // Hacerlo interactivo
    book2.addEventListener('click', () => {
      if (isBook2Completed) {
        if (modalBook2Info) modalBook2Info.classList.add('active');
      } else {
        if (screenPuzzleL2) showScreen('bookPuzzleL2');
      }
    });
  }

  // 4. Volver a la galería
  showScreen('books');
});



function initDragPuzzle() {
  const alphabet = [
    {l:'A',n:3}, {l:'B',n:2}, {l:'C',n:1}, {l:'D',n:0}, {l:'E',n:5}, {l:'F',n:1}, 
    {l:'G',n:2}, {l:'H',n:9}, {l:'I',n:8}, {l:'J',n:2}, {l:'K',n:8}, {l:'L',n:2}, 
    {l:'M',n:7}, {l:'N',n:2}, {l:'Ñ',n:3}, {l:'O',n:2}, {l:'P',n:2}, {l:'Q',n:5}, 
    {l:'R',n:2}, {l:'S',n:4}, {l:'T',n:9}, {l:'U',n:6}, {l:'V',n:4}, {l:'W',n:2}, 
    {l:'X',n:0}, {l:'Y',n:2}, {l:'Z',n:7}
  ];

  const colors = ['#FFCCCC', '#CCE5FF', '#D5F5E3', '#FCF3CF', '#EBDEF0', '#FAE5D3'];

  alphabetBank.innerHTML = '';
  alphabet.forEach(item => {
    const scrap = createScrapElement(item, colors[Math.floor(Math.random() * colors.length)]);
    alphabetBank.appendChild(scrap);
    
    // Lógica de arrastre
    scrap.addEventListener('mousedown', (e) => startDrag(e, item));
    scrap.addEventListener('touchstart', (e) => startDrag(e, item), { passive: false });
  });
}

function createScrapElement(item, color) {
  const styles = [
    { bg: '#E74C3C', color: 'white', font: "'Impact', sans-serif" },
    { bg: '#3498DB', color: 'white', font: "'Georgia', serif" },
    { bg: '#2ECC71', color: '#1A1A1A', font: "'Courier New', monospace" },
    { bg: '#F1C40F', color: '#1A1A1A', font: "'Brush Script MT', cursive" },
    { bg: '#9B59B6', color: 'white', font: "'Verdana', sans-serif" },
    { bg: '#E67E22', color: 'white', font: "'Comic Sans MS', cursive" },
    { bg: '#1ABC9C', color: '#1A1A1A', font: "'Times New Roman', serif" },
    { bg: '#34495E', color: 'white', font: "'Trebuchet MS', sans-serif" }
  ];
  
  const randomStyle = styles[Math.floor(Math.random() * styles.length)];

  const el = document.createElement('div');
  el.className = 'letter-scrap';
  el.style.backgroundColor = randomStyle.bg;
  el.style.color = randomStyle.color;
  el.style.fontFamily = randomStyle.font;
  el.style.transform = `rotate(${Math.floor(Math.random() * 12) - 6}deg)`;
  
  el.innerHTML = `
    <span class="scrap-number" style="color: ${randomStyle.color}; opacity: 0.8;">${item.n}</span>
    ${item.l}
  `;
  return el;
}

let activeClone = null;
let currentItem = null;
let offsetX = 0;
let offsetY = 0;

function startDrag(e, item) {
  e.preventDefault();
  currentItem = item;
  const original = e.currentTarget;
  const rect = original.getBoundingClientRect();
  
  const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
  const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;

  offsetX = clientX - rect.left;
  offsetY = clientY - rect.top;

  // Crear clon para arrastrar
  activeClone = original.cloneNode(true);
  activeClone.classList.add('cloned');
  activeClone.style.left = `${clientX - offsetX}px`;
  activeClone.style.top = `${clientY - offsetY}px`;
  document.body.appendChild(activeClone);

  document.addEventListener('mousemove', moveDrag);
  document.addEventListener('touchmove', moveDrag, { passive: false });
  document.addEventListener('mouseup', endDrag);
  document.addEventListener('touchend', endDrag);
}

function moveDrag(e) {
  if (!activeClone) return;
  const moveX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
  const moveY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;
  activeClone.style.left = `${moveX - offsetX}px`;
  activeClone.style.top = `${moveY - offsetY}px`;
}

function endDrag(e) {
  if (!activeClone) return;

  const dropZone = document.getElementById('drop-zone');
  const rect = dropZone.getBoundingClientRect();

  // Obtenemos el centro del recorte que se está arrastrando
  const cloneRect = activeClone.getBoundingClientRect();
  const centerX = cloneRect.left + cloneRect.width / 2;
  const centerY = cloneRect.top + cloneRect.height / 2;

  // Detección basada en si el CENTRO del recorte cae en la zona blanca
  if (centerX >= rect.left && centerX <= rect.right && 
      centerY >= rect.top && centerY <= rect.bottom) {
    
    const finalScrap = activeClone.cloneNode(true);
    finalScrap.classList.remove('cloned');
    finalScrap.style.position = 'relative';
    finalScrap.style.left = 'auto'; // Resetear posiciones fijas
    finalScrap.style.top = 'auto';
    finalScrap.style.transform = `rotate(${Math.floor(Math.random() * 10) - 5}deg)`;
    finalScrap.dataset.letter = currentItem.l;
    
    finalScrap.addEventListener('click', () => {
      finalScrap.remove();
      checkWordFormed();
    });

    placedLettersContainer.appendChild(finalScrap);
    checkWordFormed();
  }

  activeClone.remove();
  activeClone = null;
  document.removeEventListener('mousemove', moveDrag);
  document.removeEventListener('touchmove', moveDrag);
  document.removeEventListener('mouseup', endDrag);
  document.removeEventListener('touchend', endDrag);
}

function checkWordFormed() {
  const letters = Array.from(placedLettersContainer.children).map(c => c.dataset.letter).join('');
  if (letters.toUpperCase() === "SOLEDAD") {
    console.log("Palabra SOLEDAD formada correctamente.");
    // No mostrar el código automáticamente, dejar que el usuario lo vea en los recortes
  }
}

function renderWordSearchL1() {
  const gridContainer = document.getElementById('grid-l1');
  if (!gridContainer) return;

  const letters = [
    ['A', 'G', 'C', 'I', 'A', 'Z', 'G', 'C', 'I', 'C', 'Z'],
    ['M', 'E', 'C', 'L', 'S', 'P', 'E', 'S', 'A', 'S', 'D'],
    ['I', 'C', 'U', 'E', 'G', 'B', 'C', 'U', 'F', 'O', 'B'],
    ['S', 'R', 'E', 'L', 'A', 'C', 'I', 'Ó', 'N', 'L', 'V'],
    ['T', 'V', 'S', 'T', 'I', 'Q', 'E', 'S', 'F', 'E', 'Q'],
    ['A', 'L', 'S', 'O', 'L', 'K', 'S', 'M', 'O', 'D', 'K'],
    ['D', 'I', 'N', 'O', 'P', 'A', 'R', 'E', 'J', 'A', 'S'],
    ['B', 'C', 'U', 'F', 'G', 'B', 'C', 'U', 'F', 'D', 'B'],
    ['F', 'A', 'M', 'I', 'L', 'I', 'A', 'S', 'U', 'O', 'V'],
    ['Q', 'U', 'S', 'F', 'I', 'Q', 'U', 'S', 'F', 'I', 'Q']
  ];

  const words = [
    { name: 'AMISTAD', cells: [[0,0], [1,0], [2,0], [3,0], [4,0], [5,0], [6,0]] },
    { name: 'RELACIÓN', cells: [[3,1], [3,2], [3,3], [3,4], [3,5], [3,6], [3,7], [3,8]] },
    { name: 'PAREJAS', cells: [[6,4], [6,5], [6,6], [6,7], [6,8], [6,9], [6,10]] },
    { name: 'FAMILIAS', cells: [[8,0], [8,1], [8,2], [8,3], [8,4], [8,5], [8,6], [8,7]] },
    { name: 'SOLEDAD', cells: [[1,9], [2,9], [3,9], [4,9], [5,9], [6,9], [7,9]] }
  ];

  gridContainer.innerHTML = '';
  const cellElements = [];

  letters.forEach((row, rIdx) => {
    row.forEach((char, cIdx) => {
      const cell = document.createElement('div');
      cell.className = 'cell-l1';
      cell.textContent = char;
      cell.dataset.row = rIdx;
      cell.dataset.col = cIdx;
      
      cell.addEventListener('mouseenter', () => {
        const foundWord = words.find(w => w.cells.some(c => c[0] === rIdx && c[1] === cIdx));
        if (foundWord) {
          highlightWordL1(foundWord.cells, true, cellElements);
        }
      });

      cell.addEventListener('mouseleave', () => {
        const foundWord = words.find(w => w.cells.some(c => c[0] === rIdx && c[1] === cIdx));
        if (foundWord) {
          highlightWordL1(foundWord.cells, false, cellElements);
        }
      });

      gridContainer.appendChild(cell);
      cellElements.push(cell);
    });
  });
}

function highlightWordL1(cells, active, cellElements) {
  cells.forEach(coord => {
    const el = cellElements.find(e => parseInt(e.dataset.row) === coord[0] && parseInt(e.dataset.col) === coord[1]);
    if (el) {
      if (active) el.classList.add('hover-highlight');
      else el.classList.remove('hover-highlight');
    }
  });
}

btnSolvePuzzle.addEventListener('click', () => {
  const result = stopGameTimer();
  modalPuzzle.classList.remove('active');
  
  // Guardar resultado
  saveScore(currentPlayerName, result.timeInSeconds, result.formattedTime);
  
  alert(`¡Felicidades ${currentPlayerName}! Escapaste en ${result.formattedTime}.`);
  
  // Ir a estadísticas para ver tu posición
  renderLeaderboard();
  showScreen('stats');
});

btnAbandon.addEventListener('click', () => {
  modalPuzzle.classList.remove('active'); // Simplemente vuelve a observar (cierra el modal final)
});

// --- EVENTOS PANTALLA ESTADÍSTICAS ---
btnBackFromStats.addEventListener('click', () => {
  showScreen('start');
});

function renderLeaderboard() {
  const ranking = getRanking();
  leaderboardBody.innerHTML = "";
  
  if (ranking.length === 0) {
    leaderboardBody.innerHTML = `<tr><td colspan="3" style="text-align:center;">No hay registros aún. ¡Sé el primero!</td></tr>`;
    return;
  }

  ranking.forEach((score, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>#${index + 1}</td>
      <td>${score.name}</td>
      <td>${score.formattedTime}</td>
    `;
    leaderboardBody.appendChild(tr);
  });
}

// --- LÓGICA PUZZLE SECUENCIAL LIBRO 2 ---
const seqBubbles = document.querySelectorAll('.seq-bubble');
const keyBtnWrapper = document.getElementById('key-btn-wrapper');

if (seqBubbles.length > 0) {
  seqBubbles.forEach(bubble => {
    bubble.addEventListener('click', () => {
      const currentSeq = parseInt(bubble.getAttribute('data-bubble-seq'));
      
      // Solo actuar si la burbuja actual ya está visible
      if (!bubble.classList.contains('seq-hidden')) {
        const nextSeq = currentSeq + 1;
        
        if (nextSeq <= 8) {
          // Desbloquear siguiente burbuja
          const nextBubble = document.querySelector(`.seq-bubble[data-bubble-seq="${nextSeq}"]`);
          if (nextBubble && nextBubble.classList.contains('seq-hidden')) {
            nextBubble.classList.remove('seq-hidden');
            nextBubble.classList.add('unlocked');
          }
        } else if (currentSeq === 8) {
          // Desbloquear la llave
          if (keyBtnWrapper && keyBtnWrapper.classList.contains('seq-hidden')) {
            keyBtnWrapper.classList.remove('seq-hidden');
            keyBtnWrapper.classList.add('unlocked');
            // Hacer la llave parpadear un poco para que destaque
            keyBtnWrapper.style.animation = "pop-in 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards, blink-glow 2s infinite";
          }
        }
      }
    });
  });
}

// --- LÓGICA MODAL CONTRASEÑA LIBRO 2 ---
const btnFinalKey = document.getElementById('btn-final-key');
const modalPasswordL2 = document.getElementById('modal-password-l2');
const btnClosePasswordL2 = document.getElementById('btn-close-password-l2');
const btnSubmitPasswordL2 = document.getElementById('btn-submit-password-l2');
const inputPasswordL2 = document.getElementById('input-password-l2');
const errorPasswordL2 = document.getElementById('error-password-l2');

if (btnFinalKey) {
  btnFinalKey.addEventListener('click', () => {
    modalPasswordL2.classList.add('active');
    inputPasswordL2.value = '';
    errorPasswordL2.style.opacity = '0';
    inputPasswordL2.focus();
  });
}

if (btnClosePasswordL2) {
  btnClosePasswordL2.addEventListener('click', () => {
    modalPasswordL2.classList.remove('active');
  });
}

// Permitir usar Enter para enviar
if (inputPasswordL2) {
  inputPasswordL2.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      btnSubmitPasswordL2.click();
    }
  });
}

if (btnSubmitPasswordL2) {
  btnSubmitPasswordL2.addEventListener('click', () => {
    const password = inputPasswordL2.value.trim();
    
    if (password === '') {
      errorPasswordL2.textContent = "La contraseña no puede estar vacía";
      errorPasswordL2.style.opacity = '1';
    } else if (password === 'NADA') {
      // ¡Contraseña Correcta!
      modalPasswordL2.classList.remove('active');
      showScreen('winL2');
    } else {
      errorPasswordL2.textContent = "Contraseña incorrecta";
      errorPasswordL2.style.opacity = '1';
    }
  });
}

// Botón de continuar en la pantalla de victoria del Libro 2
const btnWinStartL2 = document.getElementById('btn-win-start-l2');
if (btnWinStartL2) {
  btnWinStartL2.addEventListener('click', () => {
    isBook2Completed = true; // Marcar como completado
    if (book2) {
      book2.src = 'https://img.genially.com/673a19f17f2a360015238652/09b56558-dc87-4290-a47c-43f9a3d943a9.png';
      book2.classList.remove('locked-book', 'active-book');
    }
    const book3 = document.getElementById('book-3');
    if (book3) {
      book3.classList.remove('locked-book');
      book3.classList.add('active-book');
      book3.addEventListener('click', () => {
        if (isBook3Completed) {
          if (modalBook3Info) modalBook3Info.classList.add('active');
        } else {
          showScreen('bookPuzzleL3');
          if (typeof window.initFlashlightPuzzleL3 === 'function') {
            window.initFlashlightPuzzleL3();
          }
        }
      });
    }
    showScreen('books');
  });
}

if (btnCloseBook2Info) {
  btnCloseBook2Info.addEventListener('click', () => {
    modalBook2Info.classList.remove('active');
  });
}

// Cerrar modal de Libro 3
if (btnCloseBook3Info) {
  btnCloseBook3Info.addEventListener('click', () => {
    if (modalBook3Info) modalBook3Info.classList.remove('active');
  });
}

// Escalar Genially automáticamente para cubrir toda la pantalla
function resizeGenially() {
  const slide = document.getElementById('1c4782a1-a68b-4900-8251-2a3873019715');
  if (slide) {
    const scale = Math.max(window.innerWidth / 1200, window.innerHeight / 675);
    slide.style.transform = `scale(${scale})`;
  }
}
window.addEventListener('resize', resizeGenially);
resizeGenially(); // Aplicar al cargar

// --- LÓGICA DE LA LINTERNA (LIBRO 3) ---
const l3GreyContainer = document.getElementById('l3-grey-container');
const l3FlashlightBall = document.getElementById('l3-flashlight-ball');
const l3WordsLayer = document.getElementById('l3-words-layer');

const l3WordsList = [
  "Las trapecistas", "La última niebla", "El cuarto de atrás", "La piel del cielo",
  "Balún Canán", "La nave de los locos", "Arráncame la vida", 
  "La noche de Tlatelolco", "La amortajada", "La mujer rota", 
  "Hasta no verte Jesús mío", "Lo que guarda el río", "Papeles de Pandora", 
  "Delirio", "Yo, la peor", "Isla de pasión", 
  "Estaba la pájara pinta sentada en el verde limón", "Los recuerdos del porvenir", "Sab"
];

let isL3Generated = false;

// Seguimiento del cursor / dedo
if (l3GreyContainer && l3FlashlightBall) {
  const updateLightPosition = (clientX, clientY) => {
    const rect = l3GreyContainer.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    // Solo mostrar la luz si está dentro del contenedor
    if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
      l3FlashlightBall.style.left = `${x}px`;
      l3FlashlightBall.style.top = `${y}px`;
      l3FlashlightBall.style.opacity = '1';
    } else {
      l3FlashlightBall.style.opacity = '0';
    }
  };

  l3GreyContainer.addEventListener('mousemove', (e) => {
    updateLightPosition(e.clientX, e.clientY);
  });

  l3GreyContainer.addEventListener('mouseleave', () => {
    l3FlashlightBall.style.opacity = '0';
  });

  l3GreyContainer.addEventListener('touchmove', (e) => {
    e.preventDefault(); // Prevenir scroll mientras se busca
    updateLightPosition(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });
}

// Función global que será llamada cuando el Libro 3 abra (Reemplacé el listener antiguo en btnWinStartL2)
window.initFlashlightPuzzleL3 = function() {
  if (!l3WordsLayer || isL3Generated) return;
  isL3Generated = true; // Solo generar 1 vez
  
  l3WordsLayer.innerHTML = ''; // Limpiar 
  
  const allWords = [...l3WordsList, "Como agua para chocolate"];
  
  // Posiciones prediseñadas en una cuadrícula (4 columnas, 5 filas) para evitar que se pisen
  const positions = [
    {r: 0, c: 0}, {r: 0, c: 1}, {r: 0, c: 2}, {r: 0, c: 3},
    {r: 1, c: 0}, {r: 1, c: 1}, {r: 1, c: 2}, {r: 1, c: 3},
    {r: 2, c: 0}, {r: 2, c: 1}, {r: 2, c: 2}, {r: 2, c: 3},
    {r: 3, c: 0}, {r: 3, c: 1}, {r: 3, c: 2}, {r: 3, c: 3},
    {r: 4, c: 0}, {r: 4, c: 1}, {r: 4, c: 2}, {r: 4, c: 3}
  ];
  
  // Barajar las posiciones
  positions.sort(() => Math.random() - 0.5);
  
  allWords.forEach((word, index) => {
    const pos = positions[index];
    const span = document.createElement('span');
    span.className = 'l3-word';
    
    // Posicionamiento porcentual: centralizamos el anclaje entre 20% y 80% aprox
    const top = 22 + (pos.r * 14) + (Math.random() * 4 - 2);  // ~22% a ~78%
    let left = 18 + (pos.c * 21) + (Math.random() * 4 - 2);   // ~18% a ~81%
    
    // Tamaños desordenados
    const sizeOpts = [0.7, 0.9, 1.1, 1.3, 1.6];
    const randSize = sizeOpts[Math.floor(Math.random() * sizeOpts.length)];
    span.style.fontSize = `${1.2 * randSize}rem`;

    // Rotaciones locas
    const rotOpts = [0, 0, 90, -90, 180, 15, -15, 45, -45, 10, -10]; 
    const randRot = rotOpts[Math.floor(Math.random() * rotOpts.length)];
    span.style.setProperty('--rot', `${randRot}deg`);

    span.style.top = `${top}%`;
    span.style.left = `${left}%`;
    span.textContent = word;

    const isCorrect = word === "Como agua para chocolate";

    span.addEventListener('click', () => {
      if (isCorrect) {
        showScreen('winL3');
      } else {
        const modalErrorL3 = document.getElementById('modal-error-l3');
        if (modalErrorL3) modalErrorL3.classList.add('active');
      }
    });

    l3WordsLayer.appendChild(span);
  });
  
  // Mostrar y luego desvanecer el letrero de pista
  const hintText = document.getElementById('l3-hint-text');
  if (hintText) {
    hintText.style.opacity = '0.8';
    setTimeout(() => {
      hintText.style.opacity = '0';
    }, 4500); // Se esconde tras 4.5 segundos
  }

  // Asignar el evento para el botón de reintentar solo una vez
  const btnRetryL3 = document.getElementById('btn-retry-l3');
  const modalErrorL3 = document.getElementById('modal-error-l3');
  if (btnRetryL3 && modalErrorL3) {
    btnRetryL3.onclick = () => {
      modalErrorL3.classList.remove('active');
    };
  }
};

// =========================================
// BOTONES DE CIERRE (REGRESO A LIBRERO)
// =========================================
const btnClosePuzzleL1 = document.getElementById('btn-close-puzzle-l1');
if (btnClosePuzzleL1) {
  btnClosePuzzleL1.addEventListener('click', () => {
    showScreen('books');
  });
}

const btnClosePuzzleL3 = document.getElementById('btn-close-puzzle-l3');
if (btnClosePuzzleL3) {
  btnClosePuzzleL3.addEventListener('click', () => {
    showScreen('books');
  });
}

// Botón de continuar en la pantalla de Victoria del Libro 3
const btnWinStartL3 = document.getElementById('btn-win-start-l3');
if (btnWinStartL3) {
  btnWinStartL3.addEventListener('click', () => {
    isBook3Completed = true; // Marcar como completado
    
    // Actualizar imagen Libro 3
    const book3El = document.getElementById('book-3');
    if (book3El) {
      book3El.src = './IMG/LL3.png';
      book3El.classList.remove('active-book'); // Evita que siga parpadeando
    }
    
    // Desbloquear Libro 4
    const book4 = document.getElementById('book-4');
    if (book4) {
      book4.classList.remove('locked-book');
      book4.classList.add('active-book');
    }
    
    showScreen('books');
  });
}
