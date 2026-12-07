import { useEffect, useRef } from "react";

// Interaktiver Hintergrund: pastellige Orbs, tinte-farbene Punkte und ein
// Cursor-Glow, die auf Maus- und Touch-Bewegung reagieren.

type Orb = {
  x: number;
  y: number;
  r: number;
  dx: number;
  dy: number;
  color: string;
  phase: number;
};

type Dot = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
};

const ORB_COLORS = ["124, 111, 240", "242, 178, 122", "122, 196, 178", "236, 143, 168"];

// Soft, interactive backdrop: drifting pastel orbs, floating ink dots that
// scatter around the cursor and a gentle glow that follows the mouse.
export default function Backdrop({ paused = false }: { paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let time = 0;
    let raf = 0;
    const mouse = { x: -9999, y: -9999, gx: -9999, gy: -9999 };
    const orbs: Orb[] = [];
    const dots: Dot[] = [];

    function seed() {
      orbs.length = 0;
      dots.length = 0;
      const orbCount = width < 640 ? 3 : 5;
      for (let i = 0; i < orbCount; i += 1) {
        orbs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 180 + Math.random() * 240,
          dx: (Math.random() - 0.5) * 0.14,
          dy: (Math.random() - 0.5) * 0.14,
          color: ORB_COLORS[i % ORB_COLORS.length],
          phase: Math.random() * Math.PI * 2,
        });
      }
      const dotCount = Math.min(90, Math.round((width * height) / 16000));
      for (let i = 0; i < dotCount; i += 1) {
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.8 + Math.random() * 1.6,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          a: 0.1 + Math.random() * 0.2,
        });
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function render() {
      ctx!.clearRect(0, 0, width, height);
      for (const orb of orbs) {
        const ddx = orb.x - mouse.gx;
        const ddy = orb.y - mouse.gy;
        const dist = Math.hypot(ddx, ddy) || 1;
        const push = Math.max(0, 1 - dist / 520) * 26;
        const cx = orb.x + (ddx / dist) * push;
        const cy = orb.y + (ddy / dist) * push;
        const gradient = ctx!.createRadialGradient(cx, cy, 0, orb.x, orb.y, orb.r);
        gradient.addColorStop(0, `rgba(${orb.color}, 0.14)`);
        gradient.addColorStop(1, `rgba(${orb.color}, 0)`);
        ctx!.fillStyle = gradient;
        ctx!.beginPath();
        ctx!.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      if (mouse.gx > -1000) {
        const glow = ctx!.createRadialGradient(mouse.gx, mouse.gy, 0, mouse.gx, mouse.gy, 240);
        glow.addColorStop(0, "rgba(124, 111, 240, 0.10)");
        glow.addColorStop(1, "rgba(124, 111, 240, 0)");
        ctx!.fillStyle = glow;
        ctx!.beginPath();
        ctx!.arc(mouse.gx, mouse.gy, 240, 0, Math.PI * 2);
        ctx!.fill();
      }
      for (const dot of dots) {
        ctx!.beginPath();
        ctx!.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(23, 23, 23, ${dot.a})`;
        ctx!.fill();
      }
    }

    function step() {
      // Bei offenem Modal pausieren: spart CPU und macht die Popups flüssiger.
      if (pausedRef.current) {
        raf = requestAnimationFrame(step);
        return;
      }
      time += 0.006;
      mouse.gx += (mouse.x - mouse.gx) * 0.08;
      mouse.gy += (mouse.y - mouse.gy) * 0.08;
      for (const orb of orbs) {
        orb.x += orb.dx + Math.sin(time + orb.phase) * 0.16;
        orb.y += orb.dy + Math.cos(time * 0.8 + orb.phase) * 0.16;
        if (orb.x < -orb.r) orb.x = width + orb.r;
        if (orb.x > width + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = height + orb.r;
        if (orb.y > height + orb.r) orb.y = -orb.r;
      }
      for (const dot of dots) {
        const ddx = dot.x - mouse.gx;
        const ddy = dot.y - mouse.gy;
        const dist = Math.hypot(ddx, ddy);
        if (dist < 130 && dist > 0.01) {
          const force = (1 - dist / 130) * 0.4;
          dot.x += (ddx / dist) * force;
          dot.y += (ddy / dist) * force;
        }
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < -4) dot.x = width + 4;
        if (dot.x > width + 4) dot.x = -4;
        if (dot.y < -4) dot.y = height + 4;
        if (dot.y > height + 4) dot.y = -4;
      }
      render();
      raf = requestAnimationFrame(step);
    }

    function onPointerMove(event: PointerEvent) {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      if (mouse.gx < -1000) {
        mouse.gx = event.clientX;
        mouse.gy = event.clientY;
      }
    }

    resize();
    window.addEventListener("resize", resize);
    if (reduced) {
      render();
    } else {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      raf = requestAnimationFrame(step);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="backdrop" aria-hidden="true" />;
}
