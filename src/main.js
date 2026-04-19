import { getRanking, saveScore, deleteScore, clearAllScores } from './storage.js';
import { initGame, startGameTimer, stopGameTimer } from './game.js';
import { audioManager } from './audioManager.js';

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
  winL3: document.getElementById('screen-win-l3'),
  bookPuzzleL4: document.getElementById('screen-puzzle-l4'),
  winL4: document.getElementById('screen-win-l4'),
  winL5: document.getElementById('screen-win-l5'),
  gameOver: document.getElementById('screen-game-over')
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
const timerPuzzleL4El = document.getElementById('timer-puzzle-l4');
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
let isBook2Completed = false;
let isBook3Completed = false;
let isBook4Completed = false;
let isBook5Completed = false;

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

// --- SONIDOS GLOBALES ---
document.addEventListener('click', () => {
  audioManager.playAmbient(); // Intenta iniciar el ambiente en la primera interacción global
}, { once: true });

document.addEventListener('click', (e) => {
  // Reproducir sonido si se clickea un botón o un elemento interactivo
  if (
    e.target.closest('button') || 
    e.target.closest('.interactive-envelope') || 
    e.target.closest('.book-item') || 
    e.target.closest('.sliding-card-wrapper') ||
    e.target.closest('.clickable-puzzle-trigger') ||
    e.target.closest('.letter-scrap') ||
    e.target.closest('.pista-image') ||
    e.target.closest('.close-modal-btn')
  ) {
    audioManager.playClick();
  }
});

// --- EVENTOS PANTALLA INICIO ---
btnShowRegister.addEventListener('click', () => {
  audioManager.playAmbient(); // Iniciar música desde el primer click
  inputPlayerName.value = "";
  btnStartGame.disabled = true;
  modalRegister.classList.add('active'); // Muestra la ventana emergente
});

btnShowStats.addEventListener('click', () => {
  audioManager.playAmbient(); // Iniciar música también si van a ver estadísticas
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
    
    // Aseguramos que suene si por alguna razón no empezó antes
    audioManager.playAmbient();

    initGame([timerEl, timerBooksEl, timerPuzzleEl, timerPuzzleL2El, timerPuzzleL3El, timerPuzzleL4El]);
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
  
  // Hacemos el efecto de máquina de escribir en el panel de texto
  const p1 = document.getElementById('narrative-p1');
  const p2 = document.getElementById('narrative-p2');
  const p3 = document.getElementById('narrative-p3');
  
  const p1Text = "Estás trabajando en el Club de Lectura de UNISIMON. Hoy es un día especial, pues han llegado libros misteriosos para todos los miembros, pero algo raro ocurre.";
  const p2Text = "Al abrir la biblioteca, de repente, una carta deslizada por debajo de la puerta cae a tus pies.";
  const p3Text = "¿Qué contiene esta carta? ¿Es una pista para un nuevo desafío literario?";
  
  if (p1 && p2 && p3) {
    p1.textContent = ''; p2.textContent = ''; p3.textContent = '';
    
    async function typeWriter(el, text, speed) {
      for (let i = 0; i < text.length; i++) {
        el.textContent += text.charAt(i);
        await new Promise(r => setTimeout(r, speed));
      }
    }
    
    // Lo lanzamos ligero de forma aislada
    setTimeout(async () => {
      await typeWriter(p1, p1Text, 15);
      await typeWriter(p2, p2Text, 15);
      await typeWriter(p3, p3Text, 15);
    }, 100);
  }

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
let booksEntered = false;

btnBackToLibrary.addEventListener('click', () => {
  showScreen('books');
  if(letterOverlay) {
    letterOverlay.classList.remove('show-overlay'); // esconderlo pa la próxima
  }
  
  if (!booksEntered) {
    booksEntered = true;
    const books = document.querySelectorAll('.book-item');
    books.forEach((b, idx) => {
      // Evita sobreescribir estilos si no es necesario, pero fuerzales popIn
      b.style.opacity = '0';
      b.style.animation = `popInBook 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards ${idx * 0.15}s`;
      setTimeout(() => {
        b.style.opacity = '';
        b.style.animation = '';
      }, 1000 + (idx * 150));
    });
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
    audioManager.playError();
    alert("Código incorrecto. Sigue buscando...");
  }
});

function triggerWinSequenceL1() {
  audioManager.playWin();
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
    ['F', 'A', 'M', 'I', 'L', 'I', 'A', 'S', 'S', 'U', 'O', 'V'],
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
    leaderboardBody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding: 2rem; color: #a9a9a9;">Los archivos están vacíos... ¡Sé el primero en hacer historia!</td></tr>`;
    return;
  }

  ranking.forEach((score, index) => {
    const tr = document.createElement('tr');
    tr.classList.add('premium-row');
    if (index === 0) tr.classList.add('rank-1');
    else if (index === 1) tr.classList.add('rank-2');
    else if (index === 2) tr.classList.add('rank-3');
    
    let positionText = `#${index + 1}`;
    if (index === 0) positionText = '🥇 1º';
    if (index === 1) positionText = '🥈 2º';
    if (index === 2) positionText = '🥉 3º';

    tr.innerHTML = `
      <td style="text-align: left;">${positionText}</td>
      <td style="text-align: left; font-weight: bold; letter-spacing: 1px;">${score.name}</td>
      <td style="text-align: left; font-family: 'Courier New', monospace;">${score.formattedTime}</td>
    `;
    leaderboardBody.appendChild(tr);
  });
}

// --- LÓGICA OPCIONES ADMINISTRADOR OCULTO ---
const btnAdminHidden = document.getElementById('btn-admin-hidden');
const modalAdmin = document.getElementById('modal-admin');
const adminBody = document.getElementById('admin-body');
const btnAdminClose = document.getElementById('btn-admin-close');
const btnAdminClearAll = document.getElementById('btn-admin-clear-all');

if (btnAdminHidden) {
  btnAdminHidden.addEventListener('click', () => {
    renderAdminTable();
    modalAdmin.classList.add('active');
  });
}

if (btnAdminClose) {
  btnAdminClose.addEventListener('click', () => {
    modalAdmin.classList.remove('active');
  });
}

if (btnAdminClearAll) {
  btnAdminClearAll.addEventListener('click', () => {
    if (confirm('¿Estás seguro de que deseas eliminar TODOS los expedientes? Esto no se puede deshacer.')) {
      clearAllScores();
      renderAdminTable();
      renderLeaderboard(); 
    }
  });
}

function renderAdminTable() {
  const ranking = getRanking();
  adminBody.innerHTML = '';
  
  if (ranking.length === 0) {
    adminBody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding: 1.5rem; color: #a9a9a9;">Directorio vacío.</td></tr>`;
    return;
  }
  
  ranking.forEach((score) => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = "1px solid rgba(212,175,55,0.2)";
    tr.innerHTML = `
      <td style="padding: 1rem; color: #fff; font-family: 'Outfit', sans-serif;">${score.name}</td>
      <td style="padding: 1rem; color: #fff; font-family: 'Courier New', monospace;">${score.formattedTime}</td>
      <td style="padding: 1rem; text-align: center;">
        <button class="btn-delete-record" data-id="${score.id}" style="background-color: rgba(255, 68, 68, 0.8); color: white; border: none; border-radius: 4px; padding: 6px 12px; cursor: pointer; transition: transform 0.2s;">
          Eliminar
        </button>
      </td>
    `;
    adminBody.appendChild(tr);
  });
  
  const deleteBtns = document.querySelectorAll('.btn-delete-record');
  deleteBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.getAttribute('data-id'));
      if (confirm('¿Eliminar este expediente específico?')) {
        deleteScore(id);
        renderAdminTable();
        renderLeaderboard(); 
      }
    });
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
      audioManager.playError();
      errorPasswordL2.textContent = "La contraseña no puede estar vacía";
      errorPasswordL2.style.opacity = '1';
    } else if (password === 'NADA') {
      // ¡Contraseña Correcta!
      audioManager.playWin();
      modalPasswordL2.classList.remove('active');
      showScreen('winL2');
    } else {
      audioManager.playError();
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
        audioManager.playWin();
        showScreen('winL3');
      } else {
        audioManager.playError();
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

// ============================================
// LIBRO 4: RAYUELA - MOVER EN SITIO
// ============================================

function makeL4Draggable(el) {
  let active = false, ox = 0, oy = 0;

  const onDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (active) return;

    const screen = document.getElementById('screen-puzzle-l4');
    if (!screen) return;
    const sRect = screen.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();

    ox = e.clientX - eRect.left;
    oy = e.clientY - eRect.top;

    // Primera vez: sacar del contenedor grid y poner absolute en el section
    if (el.closest('#l4-numbers-container')) {
      el.style.position = 'absolute';
      el.style.width    = eRect.width  + 'px';
      el.style.height   = eRect.height + 'px';
      el.style.left     = (eRect.left - sRect.left) + 'px';
      el.style.top      = (eRect.top  - sRect.top)  + 'px';
      el.style.zIndex   = '500';
      el.style.margin   = '0';
      screen.appendChild(el);
    }

    active = true;
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = '600';
  };

  const onMove = (e) => {
    if (!active) return;
    e.preventDefault();
    const sRect = document.getElementById('screen-puzzle-l4').getBoundingClientRect();
    el.style.left = (e.clientX - sRect.left - ox) + 'px';
    el.style.top  = (e.clientY - sRect.top  - oy) + 'px';
  };

  const onUp = (e) => {
    if (!active) return;
    active = false;
    el.releasePointerCapture(e.pointerId);
    el.style.zIndex = '500';
  };

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup',   onUp);
}

document.querySelectorAll('.l4-num').forEach(makeL4Draggable);

// Botón X → volver al estante
const btnClosePuzzleL4 = document.getElementById('btn-close-puzzle-l4');
if (btnClosePuzzleL4) {
  btnClosePuzzleL4.addEventListener('click', () => showScreen('books'));
}

// Abrir L4 al pulsar Libro 4
const book4El = document.getElementById('book-4');
if (book4El) {
  book4El.addEventListener('click', () => showScreen('bookPuzzleL4'));
}

// Botón Llave → abrir modal de código
const btnKeyL4 = document.getElementById('btn-key-l4');
const modalKeypadL4 = document.getElementById('modal-keypad-l4');
const btnCloseKeyL4 = document.getElementById('btn-close-key-l4');
const inputCodeL4 = document.getElementById('input-code-l4');
const btnConfirmCodeL4 = document.getElementById('btn-confirm-code-l4');
const errorCodeL4 = document.getElementById('error-code-l4');

if (btnKeyL4) {
  btnKeyL4.addEventListener('click', () => {
    if (modalKeypadL4) {
      modalKeypadL4.classList.add('active');
      if (inputCodeL4) { inputCodeL4.value = ''; inputCodeL4.focus(); }
      if (errorCodeL4) errorCodeL4.style.opacity = '0';
    }
  });
}

if (btnCloseKeyL4) {
  btnCloseKeyL4.addEventListener('click', () => {
    if (modalKeypadL4) modalKeypadL4.classList.remove('active');
  });
}

function checkCodeL4() {
  if (!inputCodeL4) return;
  const val = inputCodeL4.value.trim();
  if (val === '156') {
    audioManager.playWin();
    if (modalKeypadL4) modalKeypadL4.classList.remove('active');
    showScreen('winL4');
  } else {
    audioManager.playError();
    if (errorCodeL4) {
      errorCodeL4.textContent = 'Código incorrecto';
      errorCodeL4.style.opacity = '1';
    }
  }
}

if (btnConfirmCodeL4) btnConfirmCodeL4.addEventListener('click', checkCodeL4);
if (inputCodeL4) {
  inputCodeL4.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkCodeL4();
  });
}


// Boton continuar en pantalla de victoria L4
const btnWinStartL4 = document.getElementById('btn-win-start-l4');
const modalBook4Info = document.getElementById('modal-book4-info');
const btnCloseBook4Info = document.getElementById('btn-close-book4-info');

if (btnWinStartL4) {
  btnWinStartL4.addEventListener('click', () => {
    isBook4Completed = true;

    const book4ImgEl = document.getElementById('book-4');
    if (book4ImgEl) {
      book4ImgEl.src = './IMG/LL4.png';
      book4ImgEl.classList.remove('active-book');

      book4ImgEl.addEventListener('click', () => {
        if (isBook4Completed && modalBook4Info) {
          modalBook4Info.classList.add('active');
        }
      });
    }

    // Desbloquear Libro 5 (Libro Secreto)
    const book5ImgEl = document.getElementById('book-5');
    if (book5ImgEl) {
      book5ImgEl.classList.remove('locked-book');
      book5ImgEl.classList.add('active-book');

      book5ImgEl.addEventListener('click', () => {
        if (!isBook5Completed) {
          const mKeyL5 = document.getElementById('modal-keypad-l5');
          const iCodeL5 = document.getElementById('input-code-l5');
          const eCodeL5 = document.getElementById('error-code-l5');
          if (mKeyL5) {
            mKeyL5.classList.add('active');
            if (iCodeL5) { iCodeL5.value = ''; iCodeL5.focus(); }
            if (eCodeL5) eCodeL5.style.opacity = '0';
          }
        }
      });
    }

    showScreen('books');
  });
}

if (btnCloseBook4Info) {
  btnCloseBook4Info.addEventListener('click', () => {
    if (modalBook4Info) modalBook4Info.classList.remove('active');
  });
}

// ============================================
// LIBRO 5: EL LIBRO SECRETO
// ============================================

const modalKeypadL5 = document.getElementById('modal-keypad-l5');
const inputCodeL5 = document.getElementById('input-code-l5');
const btnConfirmCodeL5 = document.getElementById('btn-confirm-code-l5');
const errorCodeL5 = document.getElementById('error-code-l5');
const btnCloseKeyL5 = document.getElementById('btn-close-key-l5');

if (btnCloseKeyL5) {
  btnCloseKeyL5.addEventListener('click', () => {
    if (modalKeypadL5) modalKeypadL5.classList.remove('active');
  });
}

function checkCodeL5() {
  if (!inputCodeL5) return;
  const val = inputCodeL5.value.trim();
  if (val === 'ESPIRITUS') {
    audioManager.playWin();
    if (modalKeypadL5) modalKeypadL5.classList.remove('active');
    showScreen('winL5');
  } else {
    audioManager.playError();
    if (errorCodeL5) {
      errorCodeL5.textContent = 'Código incorrecto';
      errorCodeL5.style.opacity = '1';
    }
  }
}

if (btnConfirmCodeL5) btnConfirmCodeL5.addEventListener('click', checkCodeL5);
if (inputCodeL5) {
  inputCodeL5.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkCodeL5();
  });
}

const btnWinStartL5 = document.getElementById('btn-win-start-l5');
if (btnWinStartL5) {
  btnWinStartL5.addEventListener('click', () => {
    isBook5Completed = true;
    const book5ImgEl = document.getElementById('book-5');
    if (book5ImgEl) {
      book5ImgEl.src = './IMG/LL5.png';
      book5ImgEl.classList.remove('active-book');
    }
    
    // Finalizar juego
    const result = stopGameTimer();
    saveScore(currentPlayerName, result.timeInSeconds, result.formattedTime);
    
    const finalNameEl = document.getElementById('final-player-name');
    if (finalNameEl) finalNameEl.textContent = currentPlayerName;
    
    const finalTimeEl = document.getElementById('final-time');
    if (finalTimeEl) finalTimeEl.textContent = result.formattedTime;
    
    showScreen('gameOver');
    shootFireworks();
  });
}

function shootFireworks() {
  const duration = 5 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // desde la izquierda
    if (window.confetti) {
      window.confetti(Object.assign({}, defaults, { 
        particleCount, 
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } 
      }));
      // desde la derecha
      window.confetti(Object.assign({}, defaults, { 
        particleCount, 
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } 
      }));
    }
  }, 250);
}

const btnPlayAgain = document.getElementById('btn-play-again');
if (btnPlayAgain) {
  btnPlayAgain.addEventListener('click', () => {
    window.location.reload();
  });
}
