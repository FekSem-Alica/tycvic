// Hybrid Audio Engine:
// - Speaks exercise name on exercise change (SK / EN matching UI language)
// - Plays gentle harmonic Web Audio chimes on rest/interval start & end
// - Minimal audio intrusion alongside music (with future native Android AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK in Capacitor)
window.TYCVIC_AUDIO = (() => {
  let ctx = null;
  let cachedVoices = [];

  function setAmbientSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'ambient') {
        navigator.audioSession.type = 'ambient';
      }
    } catch {}
  }

  function refreshVoices() {
    try {
      if ('speechSynthesis' in window) {
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length) cachedVoices = list;
      }
    } catch {}
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    refreshVoices();
    try { window.speechSynthesis.addEventListener('voiceschanged', refreshVoices); } catch {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }

  function ensureCtx() {
    setAmbientSession();
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // Pre-unlock AudioContext on first user gesture (iOS Safari / Android Chrome)
  if (typeof document !== 'undefined') {
    const unlock = () => {
      ensureCtx();
      refreshVoices();
    };
    document.addEventListener('pointerdown', unlock, { once: true, passive: true });
    document.addEventListener('keydown', unlock, { once: true, passive: true });
  }

  function vibrate(pattern, mode) {
    if (mode === 'mute') return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {}
  }

  function playTone(freq, startOffset, duration, gainPeak = 0.14) {
    const audioCtx = ensureCtx();
    if (!audioCtx) return;
    const schedule = () => {
      const now = audioCtx.currentTime + startOffset;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    };
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().then(schedule).catch(() => {});
    } else {
      schedule();
    }
  }

  function chimeRestStart(mode) {
    if (mode === 'mute') return;
    // Soft descending two-note chime (relaxing cue for rest start)
    playTone(587.33, 0, 0.22, 0.12); // D5
    playTone(440.0, 0.14, 0.28, 0.10); // A4
    vibrate(25, mode);
  }

  function chimeRestEnd(mode) {
    if (mode === 'mute') return;
    // Crisp gentle ascending triad (ready to move)
    playTone(523.25, 0, 0.16, 0.13); // C5
    playTone(659.25, 0.12, 0.18, 0.13); // E5
    playTone(783.99, 0.24, 0.30, 0.15); // G5
    vibrate([45, 35, 45], mode);
  }

  function chimeTick(mode) {
    if (mode === 'mute') return;
    playTone(660, 0, 0.09, 0.08);
    vibrate(15, mode);
  }

  function chimeVictory(mode) {
    if (mode === 'mute') return;
    // Bright celebratory fanfare chord (C5 -> E5 -> G5 -> C6)
    playTone(523.25, 0, 0.18, 0.14);
    playTone(659.25, 0.11, 0.20, 0.15);
    playTone(783.99, 0.22, 0.24, 0.16);
    playTone(1046.5, 0.34, 0.55, 0.18);
    vibrate([50, 40, 80], mode);
  }

  function speakExercise(name, mode, lang = 'sk') {
    if (mode !== 'hybrid') return;
    if (!('speechSynthesis' in window)) return;
    setAmbientSession();
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(name);
      utter.lang = lang === 'en' ? 'en-US' : 'sk-SK';
      utter.rate = 1.02;
      utter.pitch = 1.0;
      utter.volume = 0.92;
      refreshVoices();
      const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis.getVoices() || []);
      const prefix = lang === 'en' ? 'en' : 'sk';
      const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix))
        || (lang === 'sk' ? voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('cs')) : null);
      if (match) utter.voice = match;
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  return {
    chimeRestStart,
    chimeRestEnd,
    chimeTick,
    chimeVictory,
    speakExercise
  };
})();
