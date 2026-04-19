class AudioManager {
  constructor() {
    console.log("AudioManager: Iniciando...");
    this.ambientMusic = new Audio('public/audio/ambient.mp3');
    this.clickSound = new Audio('public/audio/click.mp3');
    this.errorSound = new Audio('public/audio/error.wav');
    this.winSound = new Audio('public/audio/win.wav');

    // Configuración de audio
    this.ambientMusic.loop = true;
    this.ambientMusic.volume = 0.8;
    this.clickSound.volume = 0.2;   // Subo un poco el volumen para pruebas
    this.errorSound.volume = 0.4;
    this.winSound.volume = 0.7;

    this.isAmbientPlaying = false;

    // Escuchar errores de carga
    [this.ambientMusic, this.clickSound, this.errorSound, this.winSound].forEach(s => {
      s.addEventListener('error', (e) => {
        console.error("AudioManager: Error al cargar archivo", s.src, e);
      });
    });
  }

  playAmbient() {
    if (!this.isAmbientPlaying) {
      console.log("AudioManager: Intentando reproducir ambiente...");
      this.ambientMusic.play().then(() => {
        console.log("AudioManager: Ambiente reproduciéndose.");
        this.isAmbientPlaying = true;
      }).catch(err => {
        console.warn("AudioManager: Error en playAmbient (Autoplay?):", err);
      });
    }
  }

  stopAmbient() {
    if (this.isAmbientPlaying) {
      this.ambientMusic.pause();
      this.ambientMusic.currentTime = 0;
      this.isAmbientPlaying = false;
    }
  }

  playClick() {
    console.log("AudioManager: Play Click");
    const sound = this.clickSound.cloneNode();
    sound.volume = this.clickSound.volume;
    sound.play().catch(err => console.warn("AudioManager: Error en playClick:", err));
  }

  playError() {
    console.log("AudioManager: Play Error");
    const sound = this.errorSound.cloneNode();
    sound.volume = this.errorSound.volume;
    sound.play().catch(err => console.warn("AudioManager: Error en playError:", err));
  }

  playWin() {
    console.log("AudioManager: Play Win");
    const sound = this.winSound.cloneNode();
    sound.volume = this.winSound.volume;
    sound.play().catch(err => console.warn("AudioManager: Error en playWin:", err));
  }
}

export const audioManager = new AudioManager();
