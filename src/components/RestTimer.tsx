import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { playTimerEndSignal } from '../lib/feedback';
import { Button } from './ui';

interface Props {
  defaultSeconds: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onClose: () => void;
}

export function RestTimer({ defaultSeconds, soundEnabled, vibrationEnabled, onClose }: Props) {
  const [totalSeconds, setTotalSeconds] = useState(defaultSeconds);
  const [remaining, setRemaining] = useState(defaultSeconds);
  const [running, setRunning] = useState(true);
  const intervalRef = useRef<number | null>(null);
  const hasSignaledRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (!hasSignaledRef.current) {
            hasSignaledRef.current = true;
            playTimerEndSignal(soundEnabled, vibrationEnabled);
          }
          setRunning(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running, soundEnabled, vibrationEnabled]);

  function adjust(deltaSeconds: number) {
    setTotalSeconds((t) => Math.max(10, t + deltaSeconds));
    setRemaining((r) => Math.max(0, r + deltaSeconds));
    hasSignaledRef.current = false;
  }

  function reset() {
    setRemaining(totalSeconds);
    setRunning(true);
    hasSignaledRef.current = false;
  }

  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const circumference = 2 * Math.PI * 54;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
      <button onClick={onClose} className="absolute right-5 top-[calc(env(safe-area-inset-top)+16px)]">
        <X size={26} color="var(--text-dim)" />
      </button>
      <p className="mb-6 text-sm font-medium uppercase tracking-wide text-[var(--text-dim)]">
        Récupération
      </p>
      <div className="relative flex h-56 w-56 items-center justify-center">
        <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="var(--border)" strokeWidth="6" />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <span className="text-5xl font-bold tabular-nums">
          {minutes}:{seconds.toString().padStart(2, '0')}
        </span>
      </div>

      <div className="mt-6 flex gap-3">
        <Button variant="secondary" onClick={() => adjust(-15)}>
          -15s
        </Button>
        <Button variant="secondary" onClick={() => adjust(15)}>
          +15s
        </Button>
      </div>

      <div className="mt-6 flex gap-4">
        <Button variant="secondary" onClick={reset} aria-label="Réinitialiser">
          <RotateCcw size={20} />
        </Button>
        <Button onClick={() => setRunning((r) => !r)} aria-label={running ? 'Pause' : 'Reprendre'}>
          {running ? <Pause size={20} /> : <Play size={20} />}
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Passer
        </Button>
      </div>
    </div>
  );
}
