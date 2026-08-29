/**
 * Unovia AI - Animated Futuristic Glowing AI Orb
 */

import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

interface VoiceOrbProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const VoiceOrb: React.FC<VoiceOrbProps> = ({ state, onClick, size = 'lg' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const sizePixels = {
    sm: 90,
    md: 140,
    lg: 200,
    xl: 260
  }[size];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const baseRadius = sizePixels * 0.32;

      // Color themes based on state - Clean Minimalism Palette
      let colorPrimary = 'rgba(129, 140, 248, ';  // Indigo-400
      let colorSecondary = 'rgba(79, 70, 229, ';  // Indigo-600
      let colorAccent = 'rgba(99, 102, 241, ';    // Indigo-500

      if (state === 'listening') {
        colorPrimary = 'rgba(52, 211, 153, ';   // Emerald
        colorSecondary = 'rgba(99, 102, 241, ';  // Indigo
        colorAccent = 'rgba(129, 140, 248, ';    // Indigo-400
      } else if (state === 'thinking') {
        colorPrimary = 'rgba(168, 85, 247, ';   // Purple
        colorSecondary = 'rgba(99, 102, 241, ';  // Indigo
        colorAccent = 'rgba(192, 132, 252, ';   // Violet
      } else if (state === 'speaking') {
        colorPrimary = 'rgba(99, 102, 241, ';   // Indigo
        colorSecondary = 'rgba(59, 130, 246, ';  // Blue
        colorAccent = 'rgba(129, 140, 248, ';   // Light Indigo
      } else if (state === 'error') {
        colorPrimary = 'rgba(244, 63, 94, ';    // Rose
        colorSecondary = 'rgba(239, 68, 68, ';   // Red
        colorAccent = 'rgba(251, 113, 133, ';
      }

      // Dynamic oscillation speed & amplitude
      const speed = state === 'listening' ? 0.08 : state === 'speaking' ? 0.06 : state === 'thinking' ? 0.12 : 0.025;
      angle += speed;

      // Draw Outer Radiant Waves
      for (let i = 3; i >= 1; i--) {
        const waveRadius = baseRadius + (i * (sizePixels * 0.12)) + Math.sin(angle * 1.5 + i) * 6;
        const opacity = (0.25 / i) * (state === 'idle' ? 0.7 : 1.3);

        const grad = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.5, centerX, centerY, waveRadius);
        grad.addColorStop(0, colorPrimary + '0)');
        grad.addColorStop(0.7, colorSecondary + `${opacity})`);
        grad.addColorStop(1, colorAccent + '0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, waveRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Multi-layered Morphing Energy Rings
      const points = 36;
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        const layerOffset = layer * (Math.PI / 3);
        for (let i = 0; i <= points; i++) {
          const theta = (i / points) * Math.PI * 2;
          const noise = Math.sin(theta * 4 + angle * (layer % 2 === 0 ? 1 : -1) + layerOffset) * (state === 'idle' ? 4 : 12);
          const r = baseRadius + (layer * 4) + noise;
          const x = centerX + Math.cos(theta) * r;
          const y = centerY + Math.sin(theta) * r;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = (layer === 0 ? colorPrimary : layer === 1 ? colorSecondary : colorAccent) + '0.8)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Inner Core Glow
      const coreGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, baseRadius);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.35, colorPrimary + '0.9)');
      coreGrad.addColorStop(0.8, colorSecondary + '0.8)');
      coreGrad.addColorStop(1, colorAccent + '0.4)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Rotating Energy Core Particles
      const particleCount = 12;
      for (let p = 0; p < particleCount; p++) {
        const pTheta = (p / particleCount) * Math.PI * 2 + angle * 0.8;
        const pDist = (baseRadius * 0.55) + Math.cos(angle * 2 + p) * (baseRadius * 0.25);
        const px = centerX + Math.cos(pTheta) * pDist;
        const py = centerY + Math.sin(pTheta) * pDist;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [state, sizePixels]);

  return (
    <div
      id="unovia-voice-orb-container"
      onClick={onClick}
      className={`relative flex items-center justify-center cursor-pointer select-none transition-transform duration-300 hover:scale-105 active:scale-95`}
      style={{ width: sizePixels, height: sizePixels }}
    >
      <canvas
        ref={canvasRef}
        width={sizePixels * 1.5}
        height={sizePixels * 1.5}
        className="pointer-events-none w-full h-full"
      />
      
      {/* Center AI Monogram */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="font-heading font-black text-slate-900 tracking-wider text-xs sm:text-sm drop-shadow-sm opacity-90">
          UNOVIA
        </span>
      </div>

      {/* Pulsing ring indicator */}
      {state === 'listening' && (
        <motion.div
          animate={{ scale: [1, 1.35, 1], opacity: [0.8, 0, 0.8] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full border-2 border-emerald-400 pointer-events-none"
        />
      )}
    </div>
  );
};
