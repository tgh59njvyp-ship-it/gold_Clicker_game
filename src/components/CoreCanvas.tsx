import React, { useEffect, useRef } from 'react';
import { ThemeConfig } from '../types';
import { Language, TRANSLATIONS } from '../utils/i18n';

interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  scale: number;
  color: string;
  isCrit: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
  maxLife: number;
  life: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface CoreCanvasProps {
  theme: ThemeConfig;
  comboStreak: number;
  isOverdrive: boolean;
  language?: Language;
  onTapCore: (x: number, y: number) => { amount: number; isCrit: boolean };
}

export const CoreCanvas: React.FC<CoreCanvasProps> = ({
  theme,
  comboStreak,
  isOverdrive,
  language = 'ja',
  onTapCore,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coreScaleRef = useRef(1);

  const floatingTextsRef = useRef<FloatingText[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const orbitAngleRef = useRef(0);

  const t = TRANSLATIONS[language];

  // Responsive Canvas Size with ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const container = canvas.parentElement;
    if (!container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  // Main Render Loop
  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = Math.min(width, height) * 0.22;

      // Smooth core scale bounce relaxation
      coreScaleRef.current += (1 - coreScaleRef.current) * 0.15;
      const currentRadius = baseRadius * coreScaleRef.current;

      // Update Orbit angle (faster when combo/overdrive active)
      const speed = 0.015 + (comboStreak * 0.002) + (isOverdrive ? 0.03 : 0);
      orbitAngleRef.current += speed;

      // 1. Draw Outer Geometric Rings
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(orbitAngleRef.current * 0.5);

      // Ring 1
      ctx.beginPath();
      ctx.arc(0, 0, currentRadius * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = theme.primary;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([12, 18]);
      ctx.stroke();

      // Ring 2 (Counter rotating)
      ctx.rotate(-orbitAngleRef.current * 1.2);
      ctx.beginPath();
      ctx.arc(0, 0, currentRadius * 1.85, 0, Math.PI * 2);
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 2;
      ctx.setLineDash([20, 30, 5, 30]);
      ctx.stroke();
      ctx.restore();

      // 2. Draw Ambient Glowing Orbit Particles around Core
      const orbitParticleCount = isOverdrive ? 36 : 18;
      for (let i = 0; i < orbitParticleCount; i++) {
        const angle = orbitAngleRef.current * (i % 2 === 0 ? 1 : -0.8) + (i * Math.PI * 2) / orbitParticleCount;
        const dist = currentRadius * (1.3 + Math.sin(orbitAngleRef.current * 2 + i) * 0.2);
        const px = centerX + Math.cos(angle) * dist;
        const py = centerY + Math.sin(angle) * dist;

        ctx.beginPath();
        ctx.arc(px, py, isOverdrive ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = theme.particleColors[i % theme.particleColors.length];
        ctx.shadowBlur = 10;
        ctx.shadowColor = theme.primary;
        ctx.globalAlpha = 0.7;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 3. Draw Core Glow & Core Sphere
      const glowGrad = ctx.createRadialGradient(
        centerX, centerY, currentRadius * 0.2,
        centerX, centerY, currentRadius * 1.6
      );
      glowGrad.addColorStop(0, theme.glow);
      glowGrad.addColorStop(0.5, theme.primary + '44');
      glowGrad.addColorStop(1, 'transparent');

      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius * 1.6, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad;
      ctx.fill();

      // Core Solid Orb Gradient
      const coreGrad = ctx.createRadialGradient(
        centerX - currentRadius * 0.3,
        centerY - currentRadius * 0.3,
        currentRadius * 0.1,
        centerX,
        centerY,
        currentRadius
      );
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.4, theme.accent);
      coreGrad.addColorStop(0.8, theme.primary);
      coreGrad.addColorStop(1, theme.secondary);

      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius, 0, Math.PI * 2);
      ctx.fillStyle = coreGrad;
      ctx.shadowBlur = isOverdrive ? 35 : 20;
      ctx.shadowColor = theme.accent;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Core Inner Geometric Detail
      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius * 0.4, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.5 + Math.sin(orbitAngleRef.current * 4) * 0.3;
      ctx.lineWidth = 2;
      ctx.stroke();

      // 4. Render Shockwaves
      for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
        const sw = shockwavesRef.current[i];
        sw.radius += 6;
        sw.alpha -= 0.03;

        if (sw.alpha <= 0) {
          shockwavesRef.current.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // 5. Render Burst Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life += 1;
        p.alpha = 1 - p.life / p.maxLife;

        if (p.life >= p.maxLife || p.alpha <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 6. Render Floating Tap Texts
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = floatingTextsRef.current.length - 1; i >= 0; i--) {
        const ft = floatingTextsRef.current[i];
        ft.x += ft.vx;
        ft.y += ft.vy;
        ft.vy *= 0.98; // gentle float upward
        ft.alpha -= 0.018;
        ft.scale += 0.008;

        if (ft.alpha <= 0) {
          floatingTextsRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(ft.x, ft.y);
        ctx.scale(ft.scale, ft.scale);
        ctx.globalAlpha = Math.max(0, ft.alpha);

        ctx.font = ft.isCrit
          ? 'bold 26px Georgia, serif'
          : 'bold 20px Georgia, serif';

        // Text Outline
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, 0, 0);

        // Text Fill
        ctx.fillStyle = ft.color;
        ctx.shadowBlur = ft.isCrit ? 15 : 8;
        ctx.shadowColor = ft.color;
        ctx.fillText(ft.text, 0, 0);

        ctx.restore();
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, comboStreak, isOverdrive]);

  // Handle Tap Click / Touch
  const handleTap = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const tapX = clientX - rect.left;
    const tapY = clientY - rect.top;

    // Trigger Core scale compression animation
    coreScaleRef.current = 0.88;

    // Trigger Callback to calculate energy gained
    const result = onTapCore(tapX, tapY);

    // Spawn Burst Particles
    const particleCount = result.isCrit ? 22 : 12;
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * (result.isCrit ? 8 : 5);
      particlesRef.current.push({
        x: tapX,
        y: tapY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * (result.isCrit ? 4 : 2.5),
        alpha: 1,
        color: result.isCrit
          ? '#fde047'
          : theme.particleColors[Math.floor(Math.random() * theme.particleColors.length)],
        maxLife: 25 + Math.random() * 20,
        life: 0,
      });
    }

    // Spawn Shockwave
    shockwavesRef.current.push({
      x: tapX,
      y: tapY,
      radius: 5,
      maxRadius: result.isCrit ? 120 : 70,
      alpha: 0.8,
      color: result.isCrit ? '#fde047' : theme.accent,
    });

    // Spawn Floating Number
    const textLabel = result.isCrit
      ? `CRIT! +${result.amount}`
      : `+${result.amount}`;

    floatingTextsRef.current.push({
      id: Date.now() + Math.random(),
      text: textLabel,
      x: tapX + (Math.random() * 20 - 10),
      y: tapY - 15,
      vx: (Math.random() - 0.5) * 2,
      vy: -2 - Math.random() * 2,
      alpha: 1,
      scale: result.isCrit ? 1.2 : 0.9,
      color: result.isCrit ? '#fde047' : '#ffffff',
      isCrit: result.isCrit,
    });
  };

  return (
    <div className="relative w-full flex-1 min-h-[200px] sm:min-h-[280px] max-h-[460px] flex items-center justify-center select-none touch-none h-full">
      <canvas
        ref={canvasRef}
        onClick={handleTap}
        onTouchStart={handleTap}
        className="w-full h-full cursor-pointer active:cursor-grabbing"
      />
      {/* Visual Instruction Overlay if turn 0 */}
      <div className="absolute bottom-2 text-center text-xs tracking-[0.2em] font-serif uppercase text-[#d4af37]/80 pointer-events-none animate-pulse">
        {t.tapInstruction}
      </div>
    </div>
  );
};
