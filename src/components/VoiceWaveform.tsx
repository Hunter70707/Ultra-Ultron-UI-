import { useEffect, useRef } from 'react';
import type { UltronState } from '../types/ultron';

interface VoiceWaveformProps {
  ultronState: UltronState;
  audioLevelRef?: React.MutableRefObject<number>;
  bars?: number;
  height?: number;
  className?: string;
}

export function VoiceWaveform({
  ultronState,
  audioLevelRef,
  bars = 26,
  height = 36,
  className = '',
}: VoiceWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef(ultronState);

  useEffect(() => {
    stateRef.current = ultronState;
  }, [ultronState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId = 0;
    let phase = 0;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const st = stateRef.current;
      const isOffline = st === 'OFFLINE';
      const isActive = st === 'LISTENING' || st === 'SPEAKING' || st === 'EXECUTING';
      const isThinking = st === 'THINKING' || st === 'UNDERSTANDING' || st === 'PLANNING';
      const audioBoost = audioLevelRef?.current ?? 0;

      const styles = getComputedStyle(document.documentElement);
      const accent =
        st === 'ERROR'
          ? '#EF4444'
          : st === 'WAITING_FOR_APPROVAL'
            ? '#F59E0B'
            : isOffline
              ? '#64748B'
              : styles.getPropertyValue('--ultron-accent').trim() || '#00D9FF';
      const primary =
        st === 'ERROR'
          ? '#991B1B'
          : isOffline
            ? '#334155'
            : styles.getPropertyValue('--ultron-primary').trim() || '#087BFF';

      phase += isActive ? 0.14 : isThinking ? 0.1 : isOffline ? 0.015 : 0.045;
      const step = w / bars;
      const barW = Math.max(2, step * 0.48);

      for (let i = 0; i < bars; i++) {
        const norm = i / (bars - 1);
        const envelope = Math.sin(norm * Math.PI);
        let amp = 0.48;
        if (isOffline) amp = 0.12;
        else if (isActive) amp = 0.68 + Math.min(0.45, audioBoost * 0.9);
        else if (isThinking) amp = 0.56;

        const wave = reduced
          ? 0.6
          : Math.abs(Math.sin(phase + i * 0.48)) * 0.68 + Math.abs(Math.cos(phase * 0.6 + i * 0.23)) * 0.32;

        const barH = Math.max(3, (amp * 0.38 + amp * wave) * envelope * (h - 2));
        const x = i * step + (step - barW) / 2;
        const y = (h - barH) / 2;

        const grad = ctx.createLinearGradient(x, y, x, y + barH);
        grad.addColorStop(0, accent);
        grad.addColorStop(1, primary);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, barW / 2);
        ctx.fill();
      }

      if (!reduced) {
        frameId = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, [bars, audioLevelRef]);

  return (
    <canvas
      ref={canvasRef}
      width={220}
      height={height}
      className={`block w-full ${className}`}
      style={{ height }}
      aria-hidden="true"
    />
  );
}
