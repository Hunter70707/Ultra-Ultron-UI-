import { useEffect, useRef, useState } from 'react';
import type { UltronSettings, UltronState, UltronTheme } from '../types/ultron';
import { computeBlinkAmount, getSceneProfile } from '../scene/animationState';

interface LivingUltronBackdropProps {
  ultronState: UltronState;
  theme: UltronTheme;
  settings: UltronSettings;
  audioLevelRef: React.MutableRefObject<number>;
}

const BACKDROP_SRC = '/src/assets/images/ultron_hero_backdrop_1797853821178.jpg';

// Normalized anchor coordinates inside ultron_hero_backdrop_1797853821178.jpg (1376x768)
const ANCHORS = {
  earth: { x: 0.292, y: 0.525 },
  guardianEyeLeft: { x: 0.484, y: 0.280 },
  guardianEyeRight: { x: 0.518, y: 0.280 },
  eagleEye: { x: 0.676, y: 0.228 },
  chestEmblem: { x: 0.556, y: 0.635 },
  shipTop: { x: 0.875, y: 0.376 },
  shipMid: { x: 0.822, y: 0.506 },
  shipLow: { x: 0.875, y: 0.654 },
  floorCenter: { x: 0.445, y: 0.94 },
};

function getThemeFilter(theme: UltronTheme, ultronState: UltronState): string {
  let hue = 0;
  let sat = 1;
  let bright = 1;
  let contrast = 1;

  switch (theme.family) {
    case 'Blue Holographic':
      break;
    case 'Cyan Neon':
      hue = -24;
      sat = 1.15;
      break;
    case 'Purple Futuristic':
      hue = 58;
      sat = 1.16;
      break;
    case 'Emerald Cyber':
      hue = -74;
      sat = 1.08;
      break;
    case 'Amber Tactical':
      hue = -170;
      sat = 1.18;
      break;
    case 'Crimson Core':
      hue = 148;
      sat = 1.2;
      break;
    case 'Cinematic Sci-Fi':
      hue = -10;
      sat = 1.12;
      contrast = 1.1;
      break;
    case 'Minimalist Dark':
      sat = 0.48;
      bright = 0.85;
      contrast = 1.08;
      break;
    case 'Platinum & Light':
      hue = -8;
      sat = 0.52;
      bright = 1.08;
      break;
  }

  if (theme.mode === 'light') {
    sat = Math.min(sat, 0.72);
    bright = 1.12;
  }

  if (ultronState === 'OFFLINE') {
    sat *= 0.25;
    bright *= 0.68;
  } else if (ultronState === 'LISTENING' || ultronState === 'SPEAKING' || ultronState === 'EXECUTING') {
    bright *= 1.06;
    sat *= 1.08;
  } else if (ultronState === 'ERROR') {
    hue += 135;
    sat *= 1.12;
  } else if (ultronState === 'WAITING_FOR_APPROVAL') {
    hue -= 148;
    sat *= 1.08;
  }

  if (hue === 0 && sat === 1 && bright === 1 && contrast === 1) {
    return 'none';
  }
  return `hue-rotate(${hue}deg) saturate(${sat.toFixed(2)}) brightness(${bright.toFixed(2)}) contrast(${contrast.toFixed(2)})`;
}

function getCoverRect(viewW: number, viewH: number, natW: number, natH: number) {
  const imgAspect = natW / Math.max(1, natH);
  const viewAspect = viewW / Math.max(1, viewH);

  let renderW = viewW;
  let renderH = viewH;
  if (viewAspect > imgAspect) {
    renderW = viewW;
    renderH = viewW / imgAspect;
  } else {
    renderH = viewH;
    renderW = viewH * imgAspect;
  }
  const offsetX = (viewW - renderW) / 2;
  const offsetY = (viewH - renderH) / 2;
  return { renderW, renderH, offsetX, offsetY };
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export function LivingUltronBackdrop({
  ultronState,
  theme,
  settings,
  audioLevelRef,
}: LivingUltronBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const imgSizeRef = useRef({ w: 16, h: 9 });
  const pointerRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const stateRef = useRef(ultronState);
  const settingsRef = useRef(settings);
  const themeRef = useRef(theme);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    stateRef.current = ultronState;
  }, [ultronState]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerRef.current.tx = nx;
      pointerRef.current.ty = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const count =
      settings.particleBudget === 'low' ? 32 : settings.particleBudget === 'high' ? 92 : 58;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -(0.00014 + Math.random() * 0.00038),
      size: 1.0 + (i % 4) * 0.65,
      alpha: 0.25 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let time = 0;

    const drawGlowDot = (
      x: number,
      y: number,
      radius: number,
      coreColor: string,
      haloColor: string,
      intensity: number
    ) => {
      if (intensity <= 0.01) return;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, coreColor);
      grad.addColorStop(0.28, haloColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = Math.min(1, intensity);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const loop = () => {
      const curState = stateRef.current;
      const curSettings = settingsRef.current;
      const curTheme = themeRef.current;
      const profile = getSceneProfile(curState);
      const reduced = prefersReduced || curSettings.reducedEffects;

      const animMult = reduced ? 0 : Math.max(0.2, curTheme.animationSpeed);
      time += 0.016 * animMult;

      // Smooth pointer parallax on the image+canvas wrapper
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.06;
      p.y += (p.ty - p.y) * 0.06;

      if (wrapperRef.current) {
        if (reduced) {
          wrapperRef.current.style.transform = 'scale(1.01)';
        } else {
          const tx = -p.x * 7;
          const ty = -p.y * 4.5;
          const breathe = 1.022 + Math.sin(time * 0.55) * 0.006;
          wrapperRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${breathe.toFixed(4)})`;
        }
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const rect = getCoverRect(w, h, imgSizeRef.current.w, imgSizeRef.current.h);
      const toScreen = (nx: number, ny: number) => ({
        x: rect.offsetX + nx * rect.renderW,
        y: rect.offsetY + ny * rect.renderH,
      });

      const audioBoost = curSettings.audioReactive ? audioLevelRef.current : 0;
      const accentHex =
        curState === 'ERROR'
          ? '#FF4D6A'
          : curState === 'WAITING_FOR_APPROVAL'
            ? '#FFB830'
            : curState === 'OFFLINE'
              ? '#64748B'
              : curTheme.accent || '#00D9FF';
      const primaryHex =
        curState === 'ERROR'
          ? '#DC2626'
          : curState === 'WAITING_FOR_APPROVAL'
            ? '#D97706'
            : curState === 'OFFLINE'
              ? '#334155'
              : curTheme.primary || '#087BFF';

      // 1. Live animated orbital rings around the holographic Earth
      if (curSettings.showEarth && curState !== 'OFFLINE') {
        const earth = toScreen(ANCHORS.earth.x, ANCHORS.earth.y);
        const unit = rect.renderW * 0.072;
        const spin = time * (0.45 + profile.earthSpinSpeed * 0.9);

        ctx.save();
        ctx.translate(earth.x, earth.y);
        ctx.globalCompositeOperation = 'screen';

        // Outer glowing orbital ring 1
        ctx.save();
        ctx.rotate(-0.22 + Math.sin(time * 0.35) * 0.04);
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.48 + audioBoost * 0.35;
        ctx.setLineDash([unit * 0.72, unit * 0.28, unit * 0.24, unit * 0.2]);
        ctx.lineDashOffset = -spin * unit * 0.9;
        ctx.beginPath();
        ctx.ellipse(0, 0, unit * 1.48, unit * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting bright satellite dot on ring 1
        const a1 = spin * 1.15;
        const sx1 = Math.cos(a1) * unit * 1.48;
        const sy1 = Math.sin(a1) * unit * 0.48;
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#E8FCFF';
        ctx.shadowColor = accentHex;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(sx1, sy1, 2.8 + audioBoost * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Counter-rotating orbital ring 2
        ctx.save();
        ctx.rotate(0.46 + Math.cos(time * 0.28) * 0.03);
        ctx.strokeStyle = primaryHex;
        ctx.lineWidth = 1.25;
        ctx.globalAlpha = 0.42 + audioBoost * 0.28;
        ctx.setLineDash([unit * 0.45, unit * 0.3]);
        ctx.lineDashOffset = spin * unit * 0.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, unit * 1.32, unit * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();

        const a2 = -spin * 0.9 + 2.1;
        const sx2 = Math.cos(a2) * unit * 1.32;
        const sy2 = Math.sin(a2) * unit * 0.4;
        ctx.setLineDash([]);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = accentHex;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(sx2, sy2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Soft pulsing aura at Earth core
        const earthPulse = 0.16 + Math.sin(time * 2.1) * 0.05 + audioBoost * 0.22;
        drawGlowDot(0, 0, unit * 1.15, '#A5E8FF', accentHex, earthPulse);

        // Expanding holographic sonar ripple wave around Earth
        if (!reduced) {
          const waveP = (time * 0.32) % 1;
          ctx.save();
          ctx.globalAlpha = (1 - waveP) * (0.34 + audioBoost * 0.25);
          ctx.strokeStyle = accentHex;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, unit * (0.85 + waveP * 0.95), unit * (0.28 + waveP * 0.35), -0.14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
      }

      // 2. Subtle guardian eye flares (responds to blink and state)
      if (curSettings.showGuardian && curState !== 'OFFLINE') {
        const blink = reduced ? 0 : computeBlinkAmount(time, 1.3, profile.blinkIntervalMin);
        const eyeBase = (0.2 + profile.eyeGlow * 0.1 + audioBoost * 0.24) * (1 - blink * 0.85);
        const eyeR = rect.renderW * 0.011;
        const lEye = toScreen(ANCHORS.guardianEyeLeft.x, ANCHORS.guardianEyeLeft.y);
        const rEye = toScreen(ANCHORS.guardianEyeRight.x, ANCHORS.guardianEyeRight.y);
        drawGlowDot(lEye.x, lEye.y, eyeR, '#D8F8FF', accentHex, eyeBase);
        drawGlowDot(rEye.x, rEye.y, eyeR, '#D8F8FF', accentHex, eyeBase);

        // Chest emblem gentle breathing glow
        const emblem = toScreen(ANCHORS.chestEmblem.x, ANCHORS.chestEmblem.y);
        const chestPulse = 0.24 + Math.sin(time * 2.4) * 0.08 + audioBoost * 0.24;
        drawGlowDot(emblem.x, emblem.y, rect.renderW * 0.032, '#B6F0FF', accentHex, chestPulse);
      }

      // 3. Eagle eye cybernetic glint + right-side spaceship thruster pulses
      if (curSettings.showEagle && curState !== 'OFFLINE') {
        const eagle = toScreen(ANCHORS.eagleEye.x, ANCHORS.eagleEye.y);
        const eaglePulse = 0.3 + Math.sin(time * 1.9 + 1.2) * 0.1 + audioBoost * 0.25;
        drawGlowDot(eagle.x, eagle.y, rect.renderW * 0.019, '#E4FAFF', accentHex, eaglePulse);
      }

      if (!reduced && curState !== 'OFFLINE') {
        const ships = [ANCHORS.shipTop, ANCHORS.shipMid, ANCHORS.shipLow];
        ships.forEach((sh, idx) => {
          const sp = toScreen(sh.x, sh.y);
          const pulse = 0.24 + Math.sin(time * 4.2 + idx * 2.1) * 0.12 + audioBoost * 0.18;
          drawGlowDot(sp.x, sp.y, rect.renderW * 0.022, '#E0FAFF', accentHex, pulse);
        });

        // Subtle sweeping holographic floor ring pulse beneath the chat capsule
        const fc = toScreen(ANCHORS.floorCenter.x, ANCHORS.floorCenter.y);
        const fr = rect.renderW * 0.17;
        const arcAngle = time * 0.48;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 2.0;
        ctx.globalAlpha = 0.26 + audioBoost * 0.22;
        ctx.beginPath();
        ctx.ellipse(fc.x, fc.y, fr, fr * 0.22, 0, arcAngle, arcAngle + 1.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(fc.x, fc.y, fr, fr * 0.22, 0, arcAngle + Math.PI, arcAngle + Math.PI + 1.25);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Floating digital neural particles
      if (curSettings.showParticles && !reduced) {
        const speedScale =
          curState === 'OFFLINE'
            ? 0.15
            : curState === 'EXECUTING' || curState === 'THINKING'
              ? 1.9
              : 1.0 + audioBoost * 1.6;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          pt.x += pt.vx * speedScale;
          pt.y += pt.vy * speedScale;
          if (pt.y < -0.02) {
            pt.y = 1.02;
            pt.x = Math.random();
          }
          if (pt.x < -0.02) pt.x = 1.02;
          if (pt.x > 1.02) pt.x = -0.02;

          const twinkle = 0.55 + Math.sin(time * 2.4 + pt.phase) * 0.45;
          const px = pt.x * w;
          const py = pt.y * h;
          ctx.globalAlpha = pt.alpha * twinkle * (curState === 'OFFLINE' ? 0.25 : 0.72);
          ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accentHex : primaryHex;
          ctx.beginPath();
          ctx.arc(px, py, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. Subtle floor scanline sheen when active
      if (!reduced && (curState === 'LISTENING' || curState === 'THINKING' || curState === 'EXECUTING' || curState === 'SPEAKING')) {
        const scanY = h * 0.8 + ((time * 95) % (h * 0.18));
        const scanGrad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12);
        scanGrad.addColorStop(0, 'rgba(0,0,0,0)');
        scanGrad.addColorStop(0.5, accentHex);
        scanGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = 0.08 + audioBoost * 0.12;
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 12, w, 24);
        ctx.restore();
      }

      if (!reduced) {
        raf = requestAnimationFrame(loop);
      }
    };

    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [settings.particleBudget, settings.reducedEffects, audioLevelRef]);

  const filterStr = getThemeFilter(theme, ultronState);

  return (
    <div
      data-testid="ultron-living-backdrop"
      className="fixed inset-0 overflow-hidden select-none pointer-events-none"
      style={{
        background:
          theme.mode === 'light'
            ? `linear-gradient(135deg, ${theme.bg}, ${theme.bgSecondary})`
            : 'radial-gradient(circle at 50% 35%, #0a1f44 0%, #020711 72%)',
      }}
    >
      <div
        ref={wrapperRef}
        className="w-full h-full will-change-transform origin-center"
        style={{ transform: 'scale(1.022)' }}
      >
        {!imgError && (
          <img
            src={BACKDROP_SRC}
            alt="ULTRON AI cybernetic guardian holding holographic Earth with cybernetic eagle"
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              const img = e.currentTarget;
              if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                imgSizeRef.current = { w: img.naturalWidth, h: img.naturalHeight };
              }
            }}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center transition-[filter] duration-500"
            style={{ filter: filterStr }}
          />
        )}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      </div>

      {/* Subtle atmospheric state & theme tint overlay */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            ultronState === 'ERROR'
              ? 'radial-gradient(circle at 50% 42%, rgba(239,68,68,0.16), transparent 65%)'
              : ultronState === 'WAITING_FOR_APPROVAL'
                ? 'radial-gradient(circle at 50% 42%, rgba(245,158,11,0.14), transparent 65%)'
                : theme.mode === 'light'
                  ? 'linear-gradient(180deg, rgba(244,247,251,0.58) 0%, rgba(244,247,251,0.34) 55%, rgba(244,247,251,0.68) 100%)'
                  : 'radial-gradient(ellipse at 48% 46%, transparent 38%, rgba(2,7,17,0.44) 100%)',
        }}
      />
    </div>
  );
}
