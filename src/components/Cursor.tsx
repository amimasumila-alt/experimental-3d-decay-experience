import { useEffect, useRef } from "react";

interface Scar {
  x: number;
  y: number;
  life: number;
  r: number;
  hue: number;
}

export default function Cursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scars = useRef<Scar[]>([]);
  const pos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const move = (e: PointerEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (Math.random() < 0.7) {
        scars.current.push({
          x: e.clientX + (Math.random() - 0.5) * 6,
          y: e.clientY + (Math.random() - 0.5) * 6,
          life: 1,
          r: 2 + Math.random() * 5,
          hue: Math.random() < 0.5 ? 0 : 80,
        });
      }
      if (scars.current.length > 400) scars.current.shift();
    };
    window.addEventListener("pointermove", move);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // scars (corrosive trail the world fails to heal)
      for (const s of scars.current) {
        s.life -= 0.012;
        if (s.life <= 0) continue;
        const a = Math.max(0, s.life);
        ctx.beginPath();
        ctx.fillStyle =
          s.hue === 0
            ? `rgba(255,26,26,${a * 0.5})`
            : `rgba(209,255,71,${a * 0.4})`;
        ctx.arc(s.x, s.y, s.r * (0.5 + s.life), 0, Math.PI * 2);
        ctx.fill();
      }
      scars.current = scars.current.filter((s) => s.life > 0);

      // parasitic sigil
      const { x, y } = pos.current;
      const t = performance.now() * 0.01;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 0.3);
      ctx.strokeStyle = `rgba(209,255,71,${0.6 + 0.4 * Math.sin(t)})`;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const r = 7 + i * 5 + Math.sin(t + i) * 2;
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += Math.PI / 3) {
          const px = Math.cos(a + i) * r;
          const py = Math.sin(a + i) * r;
          a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,26,26,0.9)";
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
