// Retour sonore et haptique pour le chronomètre — fonctionne 100% hors ligne
// (bip généré via Web Audio, pas de fichier audio à charger).

export function vibrate(pattern: number | number[] = 200) {
  if ('vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // API indisponible (ex: Safari iOS ne supporte pas toujours vibrate) — ignoré silencieusement.
    }
  }
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function playBeep(durationMs = 250, frequency = 880) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + durationMs / 1000 + 0.02);
}

export function playTimerEndSignal(soundEnabled: boolean, vibrationEnabled: boolean) {
  if (soundEnabled) {
    playBeep(200, 880);
    setTimeout(() => playBeep(250, 1046), 220);
  }
  if (vibrationEnabled) {
    vibrate([150, 80, 150]);
  }
}
