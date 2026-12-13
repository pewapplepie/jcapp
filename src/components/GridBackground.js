import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const symbols = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZαβγδεζηθλμπρστφψωΔΣΩ";
const zhuyin = "ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ";
const step = 28;
const maxGlyphs = 68;

// Work in grid coordinates so the waves move through stationary cells.
function paintField(ctx, cells, time, dark) {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.fillStyle = dark ? "#a5dedb" : "#235463";
  ctx.font = "13px ui-monospace, monospace";
  for (const { col, row, seed } of cells) {
    const wave = Math.sin(col * 0.21 + row * 0.13 - time)
      + Math.cos(row * 0.32 - col * 0.09 + time * 0.71)
      + Math.sin(col * 0.11 + time * 0.43);
    const strength = (wave + 1.7 * seed - 1.35) / 3.35;
    if (strength <= 0) continue;
    ctx.globalAlpha = strength * (dark ? 0.34 : 0.25);
    const index = Math.floor(seed * symbols.length + time * 0.45);
    ctx.fillText(symbols[index % symbols.length], (col + 0.5) * step, (row + 0.5) * step);
  }
}

// Scatter upright glyphs around the path, with independent drift and lifetimes.
function scatter(trail, x, y, count, now) {
  for (let i = 0; i < count; i++) {
    const spread = 45 + Math.random() * 125;
    trail.push({
      x: x + (Math.random() - Math.random()) * spread,
      y: y + (Math.random() - Math.random()) * spread,
      dx: (Math.random() - 0.5) * 68,
      dy: 14 - Math.random() * 65,
      born: now,
      life: 520 + Math.random() * 550,
      hue: Math.floor(145 + Math.random() * 190),
      glyph: zhuyin[Math.floor(Math.random() * zhuyin.length)],
    });
  }
  if (trail.length > maxGlyphs) trail.splice(0, trail.length - maxGlyphs);
}

export default function GridBackground() {
  const adminPage = useLocation().pathname === "/admin";
  const field = useRef(null);
  const splash = useRef(null);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const bg = field.current.getContext("2d");
    const fx = splash.current.getContext("2d");
    if (!bg || !fx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // A live collection also handles multiple open editors and lazy loading.
    const editors = document.getElementsByClassName("writing-session");
    const editing = () => adminPage || editors.length > 0;
    const trail = [];
    const dirty = [];
    let cells, timer, frame, lastMove = -Infinity, lastField = -Infinity;
    let x, y;

    function schedule(delay) {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      if (document.hidden || motion.matches) return;
      timer = setTimeout(() => { frame = requestAnimationFrame(draw); }, delay);
    }

    function draw(now) {
      if (now - lastField >= 100) {
        paintField(bg, cells, now / 1800, isDarkMode);
        lastField = now;
      }
      // Erase only the small areas occupied by the previous frame.
      for (const point of dirty) fx.clearRect(point.left - 14, point.top - 14, 28, 28);
      dirty.length = 0;
      if (editing()) {
        trail.length = 0;
        lastMove = -Infinity;
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        const age = Math.max(0, (now - p.born) / p.life);
        if (age >= 1) {
          trail.splice(i, 1);
          continue;
        }
        const drift = age * (2 - age);
        p.left = p.x + p.dx * drift;
        p.top = p.y + p.dy * drift;
        fx.globalAlpha = Math.min(0.8, age * 9, 1 - age);
        fx.fillStyle = `hsl(${p.hue}, 85%, ${isDarkMode ? 71 : 37}%)`;
        fx.fillText(p.glyph, p.left, p.top);
        dirty.push(p);
      }
      schedule(trail.length ? 20 : 100);
    }

    function resize() {
      const { innerWidth: w, innerHeight: h } = window;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      for (const ctx of [bg, fx]) {
        ctx.canvas.width = Math.round(w * ratio);
        ctx.canvas.height = Math.round(h * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
      }
      fx.font = '600 16px "PingFang TC", "Microsoft JhengHei", sans-serif';
      trail.length = 0;
      dirty.length = 0;
      cells = [];
      for (let row = 0; row < h / step; row++) {
        for (let col = 0; col < w / step; col++) {
          if (Math.random() < 0.68) cells.push({ col, row, seed: Math.random() });
        }
      }
      lastMove = -Infinity;
      lastField = -Infinity;
      draw(performance.now());
    }

    let reading = false;
    function pointerOver(event) {
      const overContent = Boolean(event.target.closest?.(
        "header, footer, article, main section, .project-card, .writing, h1, h2, h3, p, li, a, button, label, select, input, textarea"
      ));
      if (overContent === reading) return;
      reading = overContent;
      fx.canvas.style.opacity = reading ? "0.22" : "1";
      lastMove = -Infinity;
    }

    function move(event) {
      if (editing() || motion.matches || event.pointerType === "touch") return;
      const now = performance.now();
      const { clientX, clientY } = event;
      const fresh = now - lastMove > 240;
      const distance = fresh ? 0 : Math.hypot(clientX - x, clientY - y);
      if (!fresh && distance < (reading ? 22 : 9)) return;
      if (!trail.length) schedule(0);
      if (fresh) {
        scatter(trail, clientX, clientY, reading ? 4 : 16, now);
      } else {
        const samples = Math.min(8, Math.ceil(distance / (reading ? 40 : 18)));
        for (let i = 1; i <= samples; i++) {
          const t = i / samples;
          scatter(trail, x + (clientX - x) * t, y + (clientY - y) * t, reading ? 1 : 2, now);
        }
      }
      x = clientX;
      y = clientY;
      lastMove = now;
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerover", pointerOver, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", resize);
    motion.addEventListener("change", resize);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerover", pointerOver);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", resize);
      motion.removeEventListener("change", resize);
    };
  }, [isDarkMode, adminPage]);

  return (
    <div className={`grid-background ${isDarkMode ? "grid-dark" : "grid-light"}`} aria-hidden="true">
      <canvas ref={field} />
      <canvas ref={splash} style={{ position: "absolute", inset: 0 }} />
    </div>
  );
}
