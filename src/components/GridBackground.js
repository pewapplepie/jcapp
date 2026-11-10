import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

// Draw outside React's render cycle so pointer movement never rerenders content.
const GridBackground = () => {
  const canvasRef = useRef(null);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: fine)");
    const spacing = 28;
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let time = 0;
    let previousTime = 0;
    let active = false;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    const animated = () => !motion.matches && pointer.matches;

    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      const radius = Math.min(260, Math.max(160, width * 0.22));
      for (let row = 0; row < height / spacing; row++) {
        for (let col = 0; col < width / spacing; col++) {
          const left = col * spacing;
          const top = row * spacing;
          const dx = left + spacing / 2 - x;
          const dy = top + spacing / 2 - y;
          const angle = Math.atan2(dy, dx);
          // Several slow waves give the illuminated region an irregular edge.
          const edge = radius * (1 + 0.23 * Math.sin(angle * 3 + time * 0.31)
            + 0.17 * Math.cos(angle * 5 - time * 0.23)
            + 0.09 * Math.sin(angle * 7 + time * 0.17));
          const distance = Math.hypot(dx, dy) / edge;
          if (distance > 1.35) continue;
          const falloff = Math.max(0, 1 - distance / 1.35);
          const texture = 0.7 + 0.3 * Math.sin(col * 0.47 + row * 0.31 + time * 0.35);
          const intensity = falloff * falloff * texture;
          const hue = 168 + 24 * Math.sin(col * 0.065 + row * 0.08 + time * 0.18);
          const lightness = isDarkMode ? 70 : 36;
          const strength = animated() ? 1 : 0.55;
          ctx.strokeStyle = `hsla(${hue}, 28%, ${lightness}%, ${intensity * strength * (isDarkMode ? 0.46 : 0.3)})`;
          ctx.lineWidth = 0.75;
          ctx.strokeRect(left + 0.5, top + 0.5, spacing, spacing);
          ctx.fillStyle = `hsla(${hue}, 30%, ${lightness}%, ${intensity * strength * 0.055})`;
          ctx.fillRect(left + 1, top + 1, spacing - 1, spacing - 1);
        }
      }
    };

    const tick = (now) => {
      if (now - lastFrame >= 1000 / 30) {
        const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.1) : 0;
        time += delta;
        previousTime = now;
        lastFrame = now;
        if (!active) {
          targetX = width * (0.68 + 0.07 * Math.sin(time * 0.13));
          targetY = height * (0.4 + 0.08 * Math.cos(time * 0.17));
        }
        const ease = 1 - Math.exp(-delta * 6);
        x += (targetX - x) * ease;
        y += (targetY - y) * ease;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      previousTime = 0;
      if (document.hidden) return;
      paint();
      if (animated()) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      x = targetX = width * 0.68;
      y = targetY = height * 0.4;
      restart();
    };
    const move = (event) => {
      if (!animated() || event.pointerType === "touch") return;
      active = true;
      targetX = event.clientX;
      targetY = event.clientY;
    };
    const leave = () => { active = false; };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", restart);
    motion.addEventListener("change", restart);
    pointer.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", restart);
      motion.removeEventListener("change", restart);
      pointer.removeEventListener("change", restart);
    };
  }, [isDarkMode]);

  return <div className={`grid-background ${isDarkMode ? "grid-dark" : "grid-light"}`} aria-hidden="true"><canvas ref={canvasRef} /></div>;
};

export default GridBackground;
