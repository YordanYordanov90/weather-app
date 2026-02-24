"use client";

import { useEffect, useRef } from "react";

interface WeatherBackgroundProps {
  weatherId: number; // OpenWeatherMap condition code
  isNight: boolean;
}

// Map weather codes to animation types
function getWeatherType(id: number): "clear" | "clouds" | "rain" | "drizzle" | "snow" | "thunder" | "fog" {
  if (id >= 200 && id < 300) return "thunder";
  if (id >= 300 && id < 400) return "drizzle";
  if (id >= 500 && id < 600) return "rain";
  if (id >= 600 && id < 700) return "snow";
  if (id >= 700 && id < 800) return "fog";
  if (id === 800) return "clear";
  return "clouds";
}

export default function WeatherBackground({ weatherId, isNight }: WeatherBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);

  const weatherType = getWeatherType(weatherId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialize particles based on weather type
    const particles: Particle[] = [];
    const count = getParticleCount(weatherType);
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(canvas.width, canvas.height, weatherType));
    }
    particlesRef.current = particles;

    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particlesRef.current) {
        updateParticle(p, canvas.width, canvas.height, weatherType);
        drawParticle(ctx, p, weatherType, isNight);
      }

      animRef.current = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [weatherType, isNight]);

  return (
    <>
      {/* Gradient overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0 transition-all duration-1000"
        style={{ background: getGradient(weatherType, isNight) }}
      />
      {/* Particle canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
      />
    </>
  );
}

// --- Particle system ---
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
}

function getParticleCount(type: string): number {
  switch (type) {
    case "rain": return 120;
    case "drizzle": return 60;
    case "snow": return 80;
    case "thunder": return 140;
    case "fog": return 30;
    case "clouds": return 20;
    case "clear": return 15;
    default: return 0;
  }
}

function createParticle(w: number, h: number, type: string): Particle {
  const base: Particle = {
    x: Math.random() * w,
    y: Math.random() * h,
    vx: 0,
    vy: 0,
    size: 1,
    opacity: 0.5,
    life: 0,
    maxLife: 1000,
  };

  switch (type) {
    case "rain":
    case "thunder":
      base.vy = 8 + Math.random() * 6;
      base.vx = -1 + Math.random() * 0.5;
      base.size = 1 + Math.random() * 1.5;
      base.opacity = 0.15 + Math.random() * 0.2;
      break;
    case "drizzle":
      base.vy = 3 + Math.random() * 2;
      base.vx = -0.5 + Math.random() * 0.3;
      base.size = 0.8 + Math.random() * 0.8;
      base.opacity = 0.1 + Math.random() * 0.15;
      break;
    case "snow":
      base.vy = 0.5 + Math.random() * 1.5;
      base.vx = -0.5 + Math.random() * 1;
      base.size = 2 + Math.random() * 4;
      base.opacity = 0.2 + Math.random() * 0.4;
      break;
    case "fog":
      base.vx = 0.2 + Math.random() * 0.3;
      base.vy = Math.random() * 0.1;
      base.size = 80 + Math.random() * 120;
      base.opacity = 0.03 + Math.random() * 0.04;
      break;
    case "clouds":
      base.vx = 0.15 + Math.random() * 0.2;
      base.vy = Math.random() * 0.05;
      base.size = 60 + Math.random() * 100;
      base.opacity = 0.02 + Math.random() * 0.03;
      break;
    case "clear":
      // Floating sparkles
      base.vx = -0.1 + Math.random() * 0.2;
      base.vy = -0.1 + Math.random() * 0.2;
      base.size = 1 + Math.random() * 2;
      base.opacity = 0.1 + Math.random() * 0.2;
      base.life = Math.random() * 500;
      base.maxLife = 300 + Math.random() * 400;
      break;
  }

  return base;
}

function updateParticle(p: Particle, w: number, h: number, type: string) {
  p.x += p.vx;
  p.y += p.vy;
  p.life++;

  switch (type) {
    case "rain":
    case "thunder":
    case "drizzle":
      if (p.y > h) {
        p.y = -10;
        p.x = Math.random() * w;
      }
      if (p.x < 0) p.x = w;
      break;
    case "snow":
      p.vx = Math.sin(p.life * 0.01) * 0.5;
      if (p.y > h) {
        p.y = -10;
        p.x = Math.random() * w;
      }
      break;
    case "fog":
    case "clouds":
      if (p.x > w + p.size) {
        p.x = -p.size;
        p.y = Math.random() * h;
      }
      break;
    case "clear":
      if (p.life > p.maxLife) {
        p.life = 0;
        p.x = Math.random() * w;
        p.y = Math.random() * h;
      }
      break;
  }
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle, type: string, isNight: boolean) {
  ctx.save();

  switch (type) {
    case "rain":
    case "thunder":
      ctx.strokeStyle = isNight
        ? `rgba(150, 180, 255, ${p.opacity})`
        : `rgba(120, 160, 220, ${p.opacity})`;
      ctx.lineWidth = p.size * 0.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.vx * 2, p.y + p.vy * 2);
      ctx.stroke();
      break;
    case "drizzle":
      ctx.fillStyle = isNight
        ? `rgba(150, 180, 255, ${p.opacity})`
        : `rgba(120, 160, 220, ${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "snow":
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "fog":
    case "clouds":
      ctx.fillStyle = isNight
        ? `rgba(100, 120, 150, ${p.opacity})`
        : `rgba(180, 200, 220, ${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "clear": {
      const fade = Math.sin((p.life / p.maxLife) * Math.PI);
      const color = isNight
        ? `rgba(200, 220, 255, ${p.opacity * fade})`
        : `rgba(255, 200, 100, ${p.opacity * fade})`;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * fade, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

function getGradient(type: string, isNight: boolean): string {
  if (isNight) {
    switch (type) {
      case "clear":
        return "linear-gradient(180deg, rgba(10, 15, 40, 0.7) 0%, rgba(15, 20, 50, 0.3) 100%)";
      case "clouds":
        return "linear-gradient(180deg, rgba(20, 25, 45, 0.6) 0%, rgba(30, 35, 55, 0.2) 100%)";
      case "rain":
      case "drizzle":
      case "thunder":
        return "linear-gradient(180deg, rgba(10, 15, 35, 0.8) 0%, rgba(20, 30, 60, 0.4) 100%)";
      case "snow":
        return "linear-gradient(180deg, rgba(20, 25, 45, 0.6) 0%, rgba(30, 40, 60, 0.3) 100%)";
      case "fog":
        return "linear-gradient(180deg, rgba(20, 25, 40, 0.7) 0%, rgba(30, 35, 50, 0.4) 100%)";
      default:
        return "linear-gradient(180deg, rgba(15, 20, 40, 0.5) 0%, transparent 100%)";
    }
  }

  switch (type) {
    case "clear":
      return "linear-gradient(180deg, rgba(255, 180, 50, 0.08) 0%, rgba(255, 100, 30, 0.04) 100%)";
    case "clouds":
      return "linear-gradient(180deg, rgba(100, 130, 180, 0.08) 0%, rgba(150, 170, 200, 0.03) 100%)";
    case "rain":
    case "drizzle":
      return "linear-gradient(180deg, rgba(50, 80, 140, 0.12) 0%, rgba(80, 110, 160, 0.05) 100%)";
    case "thunder":
      return "linear-gradient(180deg, rgba(30, 30, 60, 0.15) 0%, rgba(50, 50, 80, 0.05) 100%)";
    case "snow":
      return "linear-gradient(180deg, rgba(180, 200, 230, 0.1) 0%, rgba(200, 220, 240, 0.04) 100%)";
    case "fog":
      return "linear-gradient(180deg, rgba(150, 160, 180, 0.12) 0%, rgba(180, 190, 200, 0.06) 100%)";
    default:
      return "none";
  }
}
